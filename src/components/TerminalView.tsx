import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconCopy, IconRefresh, IconX } from "./icons";

export type TerminalLineType = "command" | "output";

export interface TerminalLine {
  type: TerminalLineType;
  /** 支持 ANSI 转义（如 \x1b[32m…\x1b[0m）或简写标记（如 [32m…[0m） */
  text: string;
}

export interface TerminalViewProps {
  title?: string;
  lines?: TerminalLine[];
  /** lines 的别名，二选一 */
  script?: TerminalLine[];
  autoPlay?: boolean;
  onStop?: () => void;
}

const ESC = "\x1b";
const DEFAULT_LINES: TerminalLine[] = [
  { type: "command", text: "cd ~/workspace/mauvi-ui && npx tsc --noEmit" },
  { type: "output", text: `${ESC}[32m✓${ESC}[0m 类型检查通过，0 个错误` },
  { type: "command", text: "pnpm build" },
  { type: "output", text: `${ESC}[36mvite v6.0.7${ESC}[0m building for production…` },
  { type: "output", text: `${ESC}[33m⚠${ESC}[0m chunk 大小超过 500 kB，建议代码分割` },
  { type: "output", text: "dist/assets/index.js  412.38 kB │ gzip: 128.04 kB" },
  { type: "output", text: `${ESC}[32m✓ built in 2.41s${ESC}[0m` },
  { type: "command", text: "git push origin main" },
  { type: "output", text: `${ESC}[34m→${ESC}[0m 已推送到 JZDKG/mauvi-ui（main）` },
  { type: "output", text: `${ESC}[31m✗${ESC}[0m 展示页部署等待 gh-pages 更新…` },
];

const ANSI_COLORS: Record<number, string> = {
  30: "#525252", 31: "#f87171", 32: "#4ade80", 33: "#fbbf24",
  34: "#60a5fa", 35: "#c084fc", 36: "#22d3ee", 37: "#e5e5e5",
  90: "#737373", 91: "#fca5a5", 92: "#86efac", 93: "#fcd34d",
  94: "#93c5fd", 95: "#d8b4fe", 96: "#67e8f9", 97: "#ffffff",
};

const ANSI_RE = /(?:\x1b)?\[([0-9;]*)m/g;

/** 把含 ANSI 转义的文本解析成带颜色的 span 序列 */
function renderAnsi(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let color: string | undefined;
  let bold = false;
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(ANSI_RE)) {
    if (m.index > last) {
      parts.push(
        <span key={key++} style={{ color, fontWeight: bold ? 700 : undefined }}>
          {text.slice(last, m.index)}
        </span>,
      );
    }
    for (const codeStr of (m[1] || "0").split(";")) {
      const code = Number(codeStr);
      if (code === 0) {
        color = undefined;
        bold = false;
      } else if (code === 1) bold = true;
      else if (code === 39) color = undefined;
      else if (ANSI_COLORS[code]) color = ANSI_COLORS[code];
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    parts.push(
      <span key={key++} style={{ color, fontWeight: bold ? 700 : undefined }}>
        {text.slice(last)}
      </span>,
    );
  }
  return parts;
}

const stripAnsi = (text: string) => text.replace(ANSI_RE, "");

type Phase = "idle" | "running" | "done" | "stopped";

export function TerminalView({
  title = "mauvi-ui — zsh",
  lines,
  script,
  autoPlay = true,
  onStop,
}: TerminalViewProps) {
  const source = lines ?? script ?? DEFAULT_LINES;
  const [shown, setShown] = useState<TerminalLine[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [copied, setCopied] = useState(false);
  const [runId, setRunId] = useState(0);
  const tokenRef = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  // 播放：命令逐字打字，输出逐行出现；token 变化即取消
  useEffect(() => {
    if (!autoPlay && runId === 0) return;
    const token = ++tokenRef.current;
    const alive = () => tokenRef.current === token;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    setShown([]);
    setPhase("running");
    (async () => {
      await sleep(350);
      for (const line of source) {
        if (!alive()) return;
        if (line.type === "command") {
          const plain = stripAnsi(line.text);
          for (let i = 1; i <= plain.length; i++) {
            if (!alive()) return;
            const partial = plain.slice(0, i);
            setShown((prev) => {
              const next = [...prev];
              if (next.length && next[next.length - 1].type === "command" && i > 1) {
                next[next.length - 1] = { type: "command", text: partial };
              } else if (i === 1) {
                next.push({ type: "command", text: partial });
              }
              return next;
            });
            await sleep(26);
          }
          await sleep(320);
        } else {
          if (!alive()) return;
          setShown((prev) => [...prev, line]);
          await sleep(190);
        }
      }
      if (alive()) setPhase("done");
    })();

    return () => {
      tokenRef.current++;
    };
    // source 引用变化不重播，仅 runId / autoPlay 触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, autoPlay]);

  // 自动滚到底
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, phase]);

  const stop = () => {
    if (phase !== "running") return;
    tokenRef.current++;
    setPhase("stopped");
    setShown((prev) => [
      ...prev,
      { type: "output", text: `${ESC}[31m^C 已中断${ESC}[0m` },
    ]);
    onStop?.();
  };

  const replay = () => setRunId((id) => id + 1);

  const copyAll = async () => {
    const text = source
      .map((l) => (l.type === "command" ? `$ ${stripAnsi(l.text)}` : stripAnsi(l.text)))
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="mui-anim mui-tv">
      <style>{muiTokens + css}</style>
      <div className="mui-tv-head">
        <span className="mui-tv-dots" aria-hidden>
          <i className="r" />
          <i className="y" />
          <i className="g" />
        </span>
        <span className="mui-tv-title">{title}</span>
        <span className="mui-tv-actions">
          {phase === "running" && (
            <button type="button" className="mui-tv-btn" onClick={stop} title="停止" aria-label="停止">
              <IconX size={13} />
              <span>停止</span>
            </button>
          )}
          <button type="button" className="mui-tv-btn" onClick={replay} title="重播" aria-label="重播">
            <IconRefresh size={13} />
            <span>{phase === "idle" ? "运行" : "重播"}</span>
          </button>
          <button
            type="button"
            className={`mui-tv-btn ${copied ? "is-copied" : ""}`}
            onClick={copyAll}
            title="复制全部输出"
            aria-label="复制全部输出"
          >
            {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
            <span>{copied ? "已复制" : "复制"}</span>
          </button>
        </span>
      </div>

      <div className="mui-tv-body" ref={bodyRef}>
        {phase === "idle" && shown.length === 0 && (
          <div className="mui-tv-line mui-tv-idle">
            <span className="mui-tv-prompt">$</span>
            <span className="mui-tv-cursor" />
            <span className="mui-tv-idle-hint">点击「运行」开始</span>
          </div>
        )}
        {shown.map((line, i) => (
          <div key={i} className={`mui-tv-line ${line.type}`}>
            {line.type === "command" ? (
              <>
                <span className="mui-tv-prompt">$</span>
                <span className="mui-tv-cmd">{renderAnsi(line.text)}</span>
                {phase === "running" && i === shown.length - 1 && (
                  <span className="mui-tv-cursor" />
                )}
              </>
            ) : (
              renderAnsi(line.text)
            )}
          </div>
        ))}
        {phase === "done" && (
          <div className="mui-tv-line">
            <span className="mui-tv-prompt">$</span>
            <span className="mui-tv-cursor" />
          </div>
        )}
      </div>
    </div>
  );
}

const css = `
.mui-tv{border:1px solid #262626;border-radius:16px;background:#111111;box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:#e5e5e5;animation:mui-tv-in .3s ease-out both}
@keyframes mui-tv-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-tv-head{position:relative;display:flex;align-items:center;height:40px;padding:0 12px;background:#1a1a1a;border-bottom:1px solid #262626}
.mui-tv-dots{display:inline-flex;gap:7px;flex:none}
.mui-tv-dots i{width:11px;height:11px;border-radius:50%}
.mui-tv-dots i.r{background:#ff5f57}
.mui-tv-dots i.y{background:#febc2e}
.mui-tv-dots i.g{background:#28c840}
.mui-tv-title{position:absolute;left:50%;transform:translateX(-50%);font-size:12.5px;font-weight:500;color:#a3a3a3;white-space:nowrap;pointer-events:none}
.mui-tv-actions{display:inline-flex;gap:4px;margin-left:auto;flex:none}
.mui-tv-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:#a3a3a3;cursor:pointer;font:inherit;font-size:12px;font-weight:500;transition:background .15s ease-out,color .15s,transform .15s}
.mui-tv-btn:hover{background:#262626;color:#f5f5f5}
.mui-tv-btn:active{transform:scale(.97)}
.mui-tv-btn.is-copied{color:#4ade80}
.mui-tv-body{height:248px;overflow-y:auto;padding:12px 14px;font:12.5px/1.6 var(--mui-mono);scrollbar-width:thin;scrollbar-color:#333 transparent}
.mui-tv-line{white-space:pre-wrap;word-break:break-all;color:#a3a3a3;animation:mui-tv-line-in .18s ease-out both}
@keyframes mui-tv-line-in{from{opacity:0}to{opacity:1}}
.mui-tv-line.command{color:#f5f5f5;margin-top:6px}
.mui-tv-line.command:first-child{margin-top:0}
.mui-tv-prompt{color:#4ade80;font-weight:700;margin-right:8px;user-select:none}
.mui-tv-cmd{color:#f5f5f5}
.mui-tv-cursor{display:inline-block;width:7px;height:14px;margin-left:3px;vertical-align:-2px;background:#e5e5e5;animation:mui-tv-blink 1.05s steps(1) infinite}
@keyframes mui-tv-blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.mui-tv-idle-hint{margin-left:10px;color:#525252}
`;
