import { useEffect, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconRefresh } from "./icons";

export interface StreamingTextProps {
  /** 正文，支持简化 markdown：**粗体** 与 `内联代码` */
  text?: string;
  /** 初始速度（词/秒，中文逐字计一词）；可用下方慢/中/快切换 */
  speed?: number;
  /** 挂载后自动开始流式输出，默认 true */
  autoStart?: boolean;
  /** 全部输出完成时回调一次（重播后再次完成会再回调） */
  onDone?: () => void;
}

const DEFAULT_TEXT =
  "Mauvi 已完成这轮巡检：**3 个执行器全部在线**，队列里没有积压任务。刚才那次构建失败源于 `pnpm-lock.yaml` 与 `package.json` 不一致，重新 install 后已恢复，**无需你手动处理**。";

const SPEEDS = [
  { key: "slow", label: "慢", rate: 8 },
  { key: "normal", label: "中", rate: 20 },
  { key: "fast", label: "快", rate: 48 },
] as const;

interface Token { text: string; bold: boolean; code: boolean }

function normalizeSpeed(speed: number): number {
  return Number.isFinite(speed) && speed > 0 ? Math.max(1, speed) : 20;
}

/** 切分 markdown 段，再逐词分词：中文逐字、英文逐词、标点与空白随前一词 */
function tokenize(text: string): Token[] {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  const tokens: Token[] = [];
  const push = (t: Token) => {
    if (t.text === "\n") {
      tokens.push(t);
      return;
    }
    const prev = tokens[tokens.length - 1];
    const prevIsNewline = prev?.text === "\n";
    const punct = /^[，。！？；：、,.!?;:%)）」』…—·]+$/.test(t.text);
    const space = /^[ \t]+$/.test(t.text);
    const afterOpen = prev !== undefined && !prevIsNewline && /[（「『]$/.test(prev.text);
    if (prev && !prevIsNewline && prev.bold === t.bold && prev.code === t.code && (punct || space || afterOpen)) {
      prev.text += t.text;
    } else if (!space || (prev && !prevIsNewline)) {
      tokens.push(t);
    }
  };
  for (const seg of segments) {
    if (seg.length >= 3 && seg.startsWith("`") && seg.endsWith("`")) {
      // 内联代码整体出现，避免逐字底色断裂
      tokens.push({ text: seg.slice(1, -1), bold: false, code: true });
      continue;
    }
    const bold = seg.length >= 5 && seg.startsWith("**") && seg.endsWith("**");
    const body = bold ? seg.slice(2, -2) : seg;
    for (const w of body.match(/\r?\n|[A-Za-z0-9]+(?:[-_./][A-Za-z0-9]+)*|[ \t]+|./gsu) ?? []) {
      push({ text: w === "\r\n" ? "\n" : w, bold, code: false });
    }
  }
  return tokens;
}

export function StreamingText({
  text = DEFAULT_TEXT,
  speed = 20,
  autoStart = true,
  onDone,
}: StreamingTextProps) {
  const tokens = useMemo(() => tokenize(text), [text]);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(autoStart);
  const [playing, setPlaying] = useState(autoStart);
  const [rate, setRate] = useState(() => normalizeSpeed(speed));
  const [runId, setRunId] = useState(0);
  const [prevSync, setPrevSync] = useState({ text, autoStart });
  const doneRunIdRef = useRef(-1);
  const onDoneRef = useRef(onDone);

  // text / autoStart 变化时在渲染期同步重置，避免旧 count 触发提前完成
  if (prevSync.text !== text || prevSync.autoStart !== autoStart) {
    setPrevSync({ text, autoStart });
    setCount(0);
    setStarted(autoStart);
    setPlaying(autoStart);
    setRunId((r) => r + 1);
  }

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    setRate(normalizeSpeed(speed));
  }, [speed]);

  useEffect(() => {
    if (!playing || tokens.length === 0) return;
    const iv = setInterval(() => {
      setCount((c) => {
        const next = Math.min(tokens.length, c + 1);
        if (next >= tokens.length) clearInterval(iv);
        return next;
      });
    }, Math.max(12, 1000 / rate));
    return () => clearInterval(iv);
  }, [playing, rate, tokens.length]);

  const done = count >= tokens.length && (tokens.length > 0 || started);
  useEffect(() => {
    if (done && started && doneRunIdRef.current !== runId) {
      doneRunIdRef.current = runId;
      setPlaying(false);
      onDoneRef.current?.();
    }
  }, [done, started, runId]);

  const replay = () => {
    setCount(0);
    setStarted(true);
    setPlaying(true);
    setRunId((r) => r + 1);
  };
  const toggle = () => {
    if (!started) { setStarted(true); setPlaying(true); return; }
    setPlaying((p) => !p);
  };

  return (
    <div className="mui-anim mui-st">
      <style>{muiTokens + css}</style>
      <div className="mui-st-head">
        <span className="mui-st-model"><span className="mui-st-dot" />Mauvi · 流式输出</span>
        <span className="mui-st-progress">
          {done ? <span className="mui-st-done"><IconCheck size={12} />已完成</span> : null}
          {count} / {tokens.length}
        </span>
      </div>

      <div className="mui-st-body">
        {tokens.slice(0, count).map((t, i) =>
          t.text === "\n" ? (
            <br key={i} />
          ) : t.code ? (
            <code key={i} className="mui-st-w mui-st-code">{t.text}</code>
          ) : (
            <span key={i} className={`mui-st-w${t.bold ? " mui-st-bold" : ""}`}>{t.text}</span>
          ),
        )}
        {started && !done && <span className="mui-st-cursor" aria-hidden />}
        {!started && <span className="mui-st-hint">点击「开始」查看逐词流式输出</span>}
      </div>

      <div className="mui-st-controls">
        <div className="mui-st-seg" role="group" aria-label="输出速度">
          {SPEEDS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`mui-st-seg-btn${rate === s.rate ? " active" : ""}`}
              aria-pressed={rate === s.rate}
              onClick={() => setRate(s.rate)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="mui-st-rate">{rate} 词/秒</span>
        <span className="mui-st-spacer" />
        <button type="button" className="mui-st-btn" disabled={done} onClick={toggle}>
          {!started ? "开始" : playing ? "暂停" : "继续"}
        </button>
        <button type="button" className="mui-st-btn mui-st-btn-primary" onClick={replay}>
          <IconRefresh size={13} />重播
        </button>
      </div>
    </div>
  );
}

const css = `
.mui-st{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.7 var(--mui-font);color:var(--mui-text);animation:mui-st-in .25s ease-out both}
@keyframes mui-st-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-st-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.mui-st-model{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--mui-muted)}
.mui-st-dot{width:6px;height:6px;border-radius:1.5px;background:#f97316;flex:none}
.mui-st-progress{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-st-done{display:inline-flex;align-items:center;gap:3px;color:var(--mui-green-text);font-weight:600;animation:mui-st-in .25s ease-out both}
.mui-st-body{min-height:69px;white-space:pre-wrap;word-break:break-word}
.mui-st-w{display:inline-block;white-space:pre-wrap;animation:mui-st-word .3s ease-out both}
@keyframes mui-st-word{from{opacity:0;filter:blur(5px);transform:translateY(2px)}to{opacity:1;filter:none;transform:none}}
.mui-st-bold{font-weight:650}
.mui-st-code{padding:1px 6px;margin:0 1px;border:1px solid var(--mui-border);border-radius:6px;background:var(--mui-surface-2);font:12px/1.5 var(--mui-mono);vertical-align:1px}
.mui-st-cursor{display:inline-block;width:7px;height:14px;margin-left:2px;border-radius:1.5px;background:var(--mui-text);vertical-align:-2px;animation:mui-st-blink 1s steps(1) infinite}
@keyframes mui-st-blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.mui-st-hint{color:var(--mui-faint)}
.mui-st-controls{display:flex;align-items:center;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--mui-border)}
.mui-st-seg{display:inline-flex;padding:2px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface)}
.mui-st-seg-btn{padding:3px 12px;border:0;border-radius:6px;background:none;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-st-seg-btn:hover{color:var(--mui-text)}
.mui-st-seg-btn:active{transform:scale(.97)}
.mui-st-seg-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-st-seg-btn.active{background:var(--mui-bg);color:var(--mui-text);font-weight:600;box-shadow:var(--mui-shadow-sm)}
.mui-st-rate{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-st-spacer{flex:1}
.mui-st-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 13px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:500;color:var(--mui-text);cursor:pointer;transition:background .15s ease-out,border-color .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-st-btn:hover:not(:disabled){background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-st-btn:active:not(:disabled){transform:scale(.97)}
.mui-st-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-st-btn:disabled{color:var(--mui-faint);cursor:default}
.mui-st-btn-primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-st-btn-primary:hover:not(:disabled){background:var(--mui-primary);border-color:var(--mui-primary);opacity:.85}
`;
