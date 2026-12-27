import { useState } from "react";
import { muiTokens } from "./shared";

export interface MessageActionsProps {
  /** 要复制的文本 */
  text?: string;
  /** 版本总数；>1 时显示版本切换 */
  versions?: number;
  onRegenerate?: () => void;
  onFeedback?: (kind: "up" | "down") => void;
  onVersionChange?: (index: number) => void;
}

export function MessageActions({ text = "", versions = 1, onRegenerate, onFeedback, onVersionChange }: MessageActionsProps) {
  const [copied, setCopied] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [ver, setVer] = useState(versions - 1);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* 剪贴板不可用时静默 */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const regen = () => {
    setSpinning(true);
    onRegenerate?.();
    setTimeout(() => setSpinning(false), 900);
  };
  const vote = (kind: "up" | "down") => {
    setFeedback((f) => (f === kind ? null : kind));
    onFeedback?.(kind);
  };
  const move = (d: number) => {
    const next = Math.min(versions - 1, Math.max(0, ver + d));
    setVer(next);
    onVersionChange?.(next);
  };

  return (
    <div className="mui-anim mui-ma">
      <style>{muiTokens + css}</style>
      <button type="button" className={`mui-ma-btn ${copied ? "ok" : ""}`} onClick={copy} title="复制" aria-label="复制">
        {copied ? "✓" : "⧉"}<span className="mui-ma-label">{copied ? "已复制" : "复制"}</span>
      </button>
      <button type="button" className="mui-ma-btn" onClick={regen} title="重新生成" aria-label="重新生成">
        <span className={spinning ? "mui-ma-spin" : ""}>↻</span><span className="mui-ma-label">重试</span>
      </button>
      <button type="button" className={`mui-ma-btn ${feedback === "up" ? "active" : ""}`} onClick={() => vote("up")} aria-label="有帮助">👍</button>
      <button type="button" className={`mui-ma-btn ${feedback === "down" ? "active down" : ""}`} onClick={() => vote("down")} aria-label="没帮助">👎</button>
      {versions > 1 && (
        <span className="mui-ma-ver">
          <button type="button" onClick={() => move(-1)} disabled={ver === 0} aria-label="上一版">‹</button>
          <span>{ver + 1} / {versions}</span>
          <button type="button" onClick={() => move(1)} disabled={ver === versions - 1} aria-label="下一版">›</button>
        </span>
      )}
    </div>
  );
}

const css = `
.mui-ma{display:inline-flex;align-items:center;gap:2px;font:13px/1.4 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-muted)}
.mui-ma-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 8px;border:0;border-radius:8px;background:none;color:inherit;cursor:pointer;font:inherit;transition:background .15s,color .15s,transform .15s}
.mui-ma-btn:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ma-btn:active{transform:scale(.93)}
.mui-ma-btn.ok{color:var(--mui-green)}
.mui-ma-btn.active{background:var(--mui-accent-soft);animation:mui-ma-pop .3s cubic-bezier(.2,1.6,.4,1)}
.mui-ma-btn.active.down{background:var(--mui-red-soft)}
@keyframes mui-ma-pop{0%{transform:scale(.8)}60%{transform:scale(1.18)}100%{transform:scale(1)}}
.mui-ma-label{font-size:12.5px}
.mui-ma-spin{display:inline-block;animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-ma-ver{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding-left:8px;border-left:1px solid var(--mui-border);font-variant-numeric:tabular-nums;font-size:12.5px}
.mui-ma-ver button{border:0;background:none;color:inherit;cursor:pointer;font-size:16px;padding:2px 5px;border-radius:6px;transition:background .15s}
.mui-ma-ver button:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-ma-ver button:disabled{opacity:.3;cursor:default}
`;
