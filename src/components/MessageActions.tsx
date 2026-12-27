import { useEffect, useRef, useState, type ReactNode } from "react";
import { muiTokens } from "./shared";
import {
  IconCheck, IconChevronLeft, IconChevronRight, IconCopy, IconRefresh,
  IconShare, IconThumbDown, IconThumbUp,
} from "./icons";

export interface MessageActionsProps {
  text?: string;
  /** 版本总数；重生成后内部递增 */
  versions?: number;
  feedbackOptions?: string[];
  onRegenerate?: () => void;
  onFeedback?: (kind: "up" | "down") => void;
  onFeedbackSubmit?: (reasons: string[]) => void;
  onVersionChange?: (index: number) => void;
  onShare?: () => void;
  /** 重生成时父级可据此淡出正文 */
  onRegeneratingChange?: (busy: boolean) => void;
}

function ActionBtn({ tip, onClick, active, ok, children, label }: {
  tip: string; onClick?: () => void; active?: boolean; ok?: boolean; children: ReactNode; label: string;
}) {
  return (
    <button type="button" className={`mui-ma-btn ${active ? "active" : ""} ${ok ? "ok" : ""}`} onClick={onClick} aria-label={label}>
      {children}
      <span className="mui-ma-tip" role="tooltip">{tip}</span>
    </button>
  );
}

export function MessageActions({
  text = "", versions = 1,
  feedbackOptions = ["不准确", "太啰嗦", "没答到点上", "格式不好"],
  onRegenerate, onFeedback, onFeedbackSubmit, onVersionChange, onShare, onRegeneratingChange,
}: MessageActionsProps) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [showChips, setShowChips] = useState(false);
  const [reasons, setReasons] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [total, setTotal] = useState(versions);
  const [ver, setVer] = useState(versions - 1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* 静默 */ }
    setCopied(true);
    timers.current.push(setTimeout(() => setCopied(false), 1500));
  };
  const regen = () => {
    if (busy) return;
    setBusy(true);
    onRegeneratingChange?.(true);
    onRegenerate?.();
    timers.current.push(setTimeout(() => {
      setBusy(false);
      onRegeneratingChange?.(false);
      setTotal((t) => { setVer(t); return t + 1; });
    }, 1100));
  };
  const vote = (kind: "up" | "down") => {
    const next = feedback === kind ? null : kind;
    setFeedback(next);
    setShowChips(next === "down");
    if (next !== "down") { setReasons([]); setSent(false); }
    onFeedback?.(kind);
  };
  const move = (d: number) => {
    const next = Math.min(total - 1, Math.max(0, ver + d));
    setVer(next);
    onVersionChange?.(next);
  };
  const toggleReason = (r: string) =>
    setReasons((list) => (list.includes(r) ? list.filter((x) => x !== r) : [...list, r]));
  const submit = () => {
    onFeedbackSubmit?.(reasons);
    setSent(true);
    timers.current.push(setTimeout(() => { setShowChips(false); setSent(false); setReasons([]); }, 1200));
  };

  return (
    <div className="mui-anim mui-ma-wrap">
      <style>{muiTokens + css}</style>
      <div className="mui-ma">
        <ActionBtn tip={copied ? "已复制" : "复制"} label="复制" ok={copied} onClick={copy}>
          {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </ActionBtn>
        <ActionBtn tip="重新生成" label="重新生成" onClick={regen}>
          <IconRefresh size={14} className={busy ? "mui-ma-spin" : ""} />
        </ActionBtn>
        <ActionBtn tip="有帮助" label="有帮助" active={feedback === "up"} onClick={() => vote("up")}>
          <IconThumbUp size={14} />
        </ActionBtn>
        <ActionBtn tip="没帮助" label="没帮助" active={feedback === "down"} onClick={() => vote("down")}>
          <IconThumbDown size={14} />
        </ActionBtn>
        <ActionBtn tip="分享" label="分享" onClick={onShare}>
          <IconShare size={14} />
        </ActionBtn>
        {total > 1 && (
          <span className="mui-ma-ver">
            <button type="button" onClick={() => move(-1)} disabled={ver === 0} aria-label="上一版"><IconChevronLeft size={13} /></button>
            <span>{ver + 1}/{total}</span>
            <button type="button" onClick={() => move(1)} disabled={ver === total - 1} aria-label="下一版"><IconChevronRight size={13} /></button>
          </span>
        )}
      </div>
      <div className={`mui-ma-chips ${showChips ? "open" : ""}`}>
        <div className="mui-ma-chips-inner">
          {sent ? (
            <span className="mui-ma-sent"><IconCheck size={13} /> 谢谢反馈</span>
          ) : (
            <>
              {feedbackOptions.map((r) => (
                <button key={r} type="button" className={`mui-ma-chip ${reasons.includes(r) ? "on" : ""}`} onClick={() => toggleReason(r)}>{r}</button>
              ))}
              <button type="button" className="mui-ma-send" onClick={submit}>Send</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-ma-wrap{font:13px/1.5 var(--mui-font);color:var(--mui-muted)}
.mui-ma{display:flex;align-items:center;gap:17px;height:36px}
.mui-ma-btn{position:relative;display:grid;place-items:center;padding:2px;border:0;background:none;color:var(--mui-icon);cursor:pointer;transition:color .15s ease-out,transform .15s ease-out}
.mui-ma-btn:hover{color:var(--mui-text)}
.mui-ma-btn:active{transform:scale(.97)}
.mui-ma-btn.active{color:var(--mui-text)}
.mui-ma-btn.active svg{fill:currentColor}
.mui-ma-btn.ok{color:var(--mui-green)}
.mui-ma-tip{position:absolute;bottom:calc(100% + 7px);left:50%;transform:translate(-50%,2px);padding:3px 8px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow);color:var(--mui-text);font-size:11px;line-height:1.4;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s ease-out,transform .15s ease-out;z-index:5}
.mui-ma-btn:hover .mui-ma-tip,.mui-ma-btn:focus-visible .mui-ma-tip{opacity:1;transform:translate(-50%,0)}
.mui-ma-spin{animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-ma-ver{display:inline-flex;align-items:center;gap:2px;margin-left:2px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ma-ver button{display:grid;place-items:center;padding:2px;border:0;background:none;color:var(--mui-icon);cursor:pointer;border-radius:6px;transition:color .15s,background .15s}
.mui-ma-ver button:hover:not(:disabled){color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ma-ver button:disabled{opacity:.3;cursor:default}
.mui-ma-chips{display:grid;grid-template-rows:0fr;transition:grid-template-rows .25s ease-out}
.mui-ma-chips.open{grid-template-rows:1fr}
.mui-ma-chips-inner{overflow:hidden;min-height:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.mui-ma-chips.open .mui-ma-chips-inner{padding:4px 0 10px}
.mui-ma-chip{height:28px;padding:0 11px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;transition:background .15s,color .15s,border-color .15s,transform .15s}
.mui-ma-chip:hover{color:var(--mui-text);border-color:var(--mui-border-strong)}
.mui-ma-chip:active{transform:scale(.97)}
.mui-ma-chip.on{background:var(--mui-surface-2);color:var(--mui-text);border-color:var(--mui-border-strong);font-weight:600}
.mui-ma-send{height:28px;padding:0 14px;border-radius:7px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;transition:opacity .15s,transform .15s}
.mui-ma-send:hover{opacity:.88} .mui-ma-send:active{transform:scale(.97)}
.mui-ma-sent{display:inline-flex;align-items:center;gap:5px;color:var(--mui-green-text);font-size:12.5px;font-weight:600;animation:mui-ma-in .2s ease-out both}
@keyframes mui-ma-in{from{opacity:0;transform:translateY(3px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
`;
