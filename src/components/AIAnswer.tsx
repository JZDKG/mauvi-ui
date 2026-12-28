import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconCopy, IconRefresh, IconThumbDown, IconThumbUp } from "./icons";

export interface AnswerSource { title: string; domain: string }
export interface AIAnswerProps {
  /** 正文，[1][2] 会渲染为引用角标（对应 sources 下标+1） */
  text: string;
  sources?: AnswerSource[];
  /** 逐词流式显示；text 变化时重置 */
  streaming?: boolean;
  onRegenerate?: () => void;
  modelLabel?: string;
}

export function AIAnswer({ text, sources = [], streaming, onRegenerate, modelLabel = "Mauvi" }: AIAnswerProps) {
  // 分词：引用角标 / 英文词 / 空白 / 单个汉字或标点（u 标志保护代理对 / emoji）
  const tokens = useMemo(
    () => text.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu) ?? [],
    [text],
  );
  const [count, setCount] = useState(streaming ? 0 : tokens.length);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [spinning, setSpinning] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [dismissedCite, setDismissedCite] = useState<number | null>(null);
  const baseId = useId();
  const mountedRef = useRef(true);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const regenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!streaming || reduced || tokens.length === 0) {
      setCount(tokens.length);
      return;
    }
    setCount(0);
    const step = Math.max(1, Math.ceil(tokens.length / 140));
    const iv = setInterval(() => {
      setCount((c) => {
        const next = Math.min(tokens.length, c + step);
        if (next >= tokens.length) clearInterval(iv);
        return next;
      });
    }, 26);
    return () => clearInterval(iv);
  }, [tokens, streaming]);

  const done = count >= tokens.length;
  const shown = tokens.slice(0, count).join("");

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    if (!mountedRef.current) return;
    setCopyState(ok ? "ok" : "fail");
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      if (mountedRef.current) setCopyState("idle");
    }, 1500);
  };
  const regen = () => {
    if (spinning) return;
    setSpinning(true);
    onRegenerate?.();
    if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
    regenTimerRef.current = setTimeout(() => {
      regenTimerRef.current = null;
      if (mountedRef.current) setSpinning(false);
    }, 800);
  };

  // 把 [n] 渲染为上标蓝 chip，hover / 键盘聚焦显示来源标题
  const renderBody = (): ReactNode[] =>
    shown.split(/(\[[0-9]+\])/g).map((part, i) => {
      const m = /^\[([0-9]+)\]$/.exec(part);
      if (!m) return part;
      const n = Number(m[1]);
      const src = n >= 1 ? sources[n - 1] : undefined;
      if (!src) {
        return (
          <sup key={i} className="mui-aa-cite missing" title="未提供来源" aria-label={`引用 ${n}（未提供来源）`}>
            {n}
          </sup>
        );
      }
      const tipId = `${baseId}-cite-${i}`;
      return (
        <sup
          key={i}
          className={`mui-aa-cite${dismissedCite === i ? " tip-hidden" : ""}`}
          tabIndex={0}
          aria-label={`引用 ${n}：${src.title}`}
          aria-describedby={tipId}
          title={`${src.title} · ${src.domain}`}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              setDismissedCite(i);
            }
          }}
          onBlur={() => setDismissedCite((d) => (d === i ? null : d))}
          onMouseLeave={() => setDismissedCite((d) => (d === i ? null : d))}
        >
          {n}
          <span id={tipId} className="mui-aa-cite-tip" role="tooltip">{src.title}</span>
        </sup>
      );
    });

  return (
    <div className="mui-anim mui-aa">
      <style>{muiTokens + css}</style>
      <div className="mui-aa-model"><span className="mui-aa-dot" />{modelLabel}</div>
      <div className="mui-aa-body">
        {renderBody()}
        {streaming && !done && <span className="mui-aa-cursor" aria-hidden />}
      </div>
      {done && sources.length > 0 && (
        <div className="mui-aa-sources">
          {sources.map((s, i) => (
            <div key={`${s.domain}-${i}`} className="mui-aa-source" title={s.title}>
              <span className="mui-aa-source-title"><span className="mui-aa-source-idx">{i + 1}</span>{s.title}</span>
              <span className="mui-aa-domain">{s.domain}</span>
            </div>
          ))}
        </div>
      )}
      <div className={`mui-aa-actions ${done ? "show" : ""}`} inert={!done}>
        <button
          type="button"
          className={`mui-aa-btn ${copyState === "ok" ? "ok" : ""} ${copyState === "fail" ? "fail" : ""}`}
          aria-label="复制"
          title={copyState === "ok" ? "已复制" : copyState === "fail" ? "复制失败" : "复制"}
          onClick={copy}
        >
          {copyState === "ok" ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </button>
        <span className="mui-aa-sr" role="status">
          {copyState === "ok" ? "已复制" : copyState === "fail" ? "复制失败" : ""}
        </span>
        <button
          type="button"
          className="mui-aa-btn"
          aria-label="重新生成"
          aria-busy={spinning || undefined}
          aria-disabled={spinning || undefined}
          title="重新生成"
          onClick={regen}
        >
          <IconRefresh size={14} className={spinning ? "mui-aa-spin" : ""} />
        </button>
        <button type="button" className={`mui-aa-btn ${vote === "up" ? "active" : ""}`} aria-label="有帮助" aria-pressed={vote === "up"} title="有帮助" onClick={() => setVote(vote === "up" ? null : "up")}>
          <IconThumbUp size={14} />
        </button>
        <button type="button" className={`mui-aa-btn ${vote === "down" ? "active" : ""}`} aria-label="没帮助" aria-pressed={vote === "down"} title="没帮助" onClick={() => setVote(vote === "down" ? null : "down")}>
          <IconThumbDown size={14} />
        </button>
      </div>
    </div>
  );
}

const css = `
.mui-aa{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.65 var(--mui-font);color:var(--mui-text);animation:mui-aa-in .25s ease-out both}
@keyframes mui-aa-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-aa-model{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--mui-muted);margin-bottom:8px}
.mui-aa-dot{width:6px;height:6px;border-radius:1.5px;background:#f97316;flex:none}
.mui-aa-body{white-space:pre-wrap;word-break:break-word}
.mui-aa-cursor{display:inline-block;width:7px;height:14px;margin-left:2px;border-radius:1.5px;background:var(--mui-text);vertical-align:-2px;animation:mui-aa-blink 1s steps(1) infinite}
@keyframes mui-aa-blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.mui-aa-cite{position:relative;display:inline-grid;place-items:center;min-width:15px;height:15px;padding:0 3px;margin:0 1px;border-radius:5px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:10px;font-weight:700;line-height:1;vertical-align:super;cursor:default;transition:background .15s ease-out,color .15s ease-out}
.mui-aa-cite:hover,.mui-aa-cite:focus-visible{background:var(--mui-blue);color:#fff}
.mui-aa-cite:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
[data-theme="dark"] .mui-aa-cite:hover,[data-theme="dark"] .mui-aa-cite:focus-visible{color:#111111}
.mui-aa-cite.missing{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-aa-cite.missing:hover{background:var(--mui-surface-2);color:var(--mui-muted)}
[data-theme="dark"] .mui-aa-cite.missing:hover{color:var(--mui-muted)}
.mui-aa-cite-tip{position:absolute;bottom:calc(100% + 6px);left:50%;transform:translate(-50%,2px);max-width:240px;padding:4px 9px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow);color:var(--mui-text);font-size:11.5px;font-weight:500;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;pointer-events:none;transition:opacity .15s ease-out,transform .15s ease-out;z-index:5}
.mui-aa-cite:hover .mui-aa-cite-tip,.mui-aa-cite:focus-visible .mui-aa-cite-tip{opacity:1;transform:translate(-50%,0)}
.mui-aa-cite.tip-hidden .mui-aa-cite-tip{opacity:0!important}
.mui-aa-sources{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;animation:mui-aa-in .25s ease-out both}
.mui-aa-source{flex:1 1 140px;min-width:0;max-width:220px;padding:9px 11px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-surface);transition:border-color .15s ease-out,background .15s ease-out}
.mui-aa-source:hover{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-aa-source-title{display:block;font-size:12.5px;font-weight:500;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aa-source-idx{display:inline-grid;place-items:center;min-width:15px;height:15px;padding:0 3px;margin-right:6px;border-radius:5px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:10px;font-weight:700;vertical-align:-2px}
.mui-aa-domain{display:inline-block;margin-top:6px;padding:1px 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11px;line-height:1.6}
.mui-aa-actions{display:flex;align-items:center;gap:11px;height:32px;margin-top:8px;opacity:0;transform:translateY(3px);pointer-events:none;transition:opacity .25s ease-out,transform .25s ease-out}
.mui-aa-actions.show{opacity:1;transform:none;pointer-events:auto}
.mui-aa-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-aa-btn{display:grid;place-items:center;min-width:24px;min-height:24px;padding:2px;border:0;border-radius:6px;background:none;color:var(--mui-icon);cursor:pointer;transition:color .15s ease-out,transform .15s ease-out}
.mui-aa-btn:hover{color:var(--mui-text)}
.mui-aa-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-aa-btn:active{transform:scale(.97)}
.mui-aa-btn.active{color:var(--mui-text)}
.mui-aa-btn.active svg{fill:currentColor}
.mui-aa-btn.ok{color:var(--mui-green)}
.mui-aa-btn.fail{color:var(--mui-red)}
.mui-aa-spin{animation:mui-aa-rot .8s linear infinite}
@keyframes mui-aa-rot{to{transform:rotate(360deg)}}
`;
