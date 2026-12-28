import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconX } from "./icons";

export type ApprovalRisk = "low" | "medium" | "high";
export interface ApprovalCardProps {
  title: string;
  agent?: string;
  risk: ApprovalRisk;
  /** 等宽预览区内容，如命令 / diff */
  preview?: string;
  previewLabel?: string;
  /** 倒计时秒数，默认 30，0 = 无倒计时 */
  timeoutSec?: number;
  onDecide?: (approved: boolean) => void;
  onUndo?: () => void;
}

const RISK_LABEL: Record<ApprovalRisk, string> = { low: "低风险", medium: "中风险", high: "高风险" };

export function ApprovalCard({
  title, agent, risk, preview, previewLabel, timeoutSec = 30, onDecide, onUndo,
}: ApprovalCardProps) {
  const safeTimeoutSec = Number.isFinite(timeoutSec) && timeoutSec > 0 ? timeoutSec : 0;
  const [decided, setDecided] = useState<boolean | null>(null);
  const [remainMs, setRemainMs] = useState(safeTimeoutSec * 1000);
  const [hover, setHover] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const decidedRef = useRef(decided);
  decidedRef.current = decided;
  const onDecideRef = useRef(onDecide);
  onDecideRef.current = onDecide;
  const rootRef = useRef<HTMLDivElement>(null);
  const approveBtnRef = useRef<HTMLButtonElement>(null);
  const undoBtnRef = useRef<HTMLButtonElement>(null);
  const expiredAnnouncedRef = useRef(false);

  const decide = (approved: boolean) => {
    if (decidedRef.current !== null) return;
    decidedRef.current = approved;
    const hadFocus = !!rootRef.current?.contains(document.activeElement);
    setDecided(approved);
    setStatusMsg(approved ? `已批准：${title}` : `已拒绝：${title}`);
    onDecideRef.current?.(approved);
    if (hadFocus) requestAnimationFrame(() => undoBtnRef.current?.focus());
  };

  const undo = () => {
    const hadFocus = !!rootRef.current?.contains(document.activeElement);
    decidedRef.current = null;
    expiredAnnouncedRef.current = false;
    setDecided(null);
    setRemainMs(safeTimeoutSec * 1000);
    setStatusMsg(`已撤销决定：${title}`);
    onUndo?.();
    if (hadFocus) requestAnimationFrame(() => approveBtnRef.current?.focus());
  };

  // 父级变更 timeoutSec 时重置倒计时
  const prevTimeoutRef = useRef(safeTimeoutSec);
  useEffect(() => {
    if (prevTimeoutRef.current !== safeTimeoutSec) {
      prevTimeoutRef.current = safeTimeoutSec;
      expiredAnnouncedRef.current = false;
      setRemainMs(safeTimeoutSec * 1000);
    }
  }, [safeTimeoutSec]);

  const isExpired = safeTimeoutSec > 0 && remainMs <= 0;

  // 倒计时：hover / 已决定时暂停；用时间戳差值防止节流漂移；超时只变红提示，不自动决定
  useEffect(() => {
    if (safeTimeoutSec <= 0 || hover || decided !== null || isExpired) return;
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      setRemainMs((r) => Math.max(0, r - delta));
    }, 100);
    return () => clearInterval(t);
  }, [safeTimeoutSec, hover, decided, isExpired]);

  useEffect(() => {
    if (isExpired && decided === null && !expiredAnnouncedRef.current) {
      expiredAnnouncedRef.current = true;
      setStatusMsg(`已超时，等待处理：${title}`);
    }
  }, [isExpired, decided, title]);

  // 快捷键：⌘/Ctrl+⏎ 批准，Esc 拒绝；输入框/弹窗/其他审批卡内不触发
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (decidedRef.current !== null || e.defaultPrevented || e.isComposing) return;
      const el = e.target;
      if (el instanceof HTMLElement) {
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable) return;
        if (el.closest('[role="dialog"], [role="alertdialog"]')) return;
        const ownerCard = el.closest(".mui-ac");
        if (ownerCard && ownerCard !== rootRef.current) return;
      }
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        decide(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        decide(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [title]);

  const expired = isExpired && decided === null;
  const pct = safeTimeoutSec > 0 ? Math.min(100, Math.max(0, (remainMs / (safeTimeoutSec * 1000)) * 100)) : 0;

  return (
    <div
      ref={rootRef}
      className="mui-anim mui-ac"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <style>{muiTokens + css}</style>
      <span className="mui-ac-sr" role="status" aria-live="polite">{statusMsg}</span>
      {safeTimeoutSec > 0 && decided === null && (
        <div className="mui-ac-track" aria-hidden>
          <div className={`mui-ac-bar ${expired ? "expired" : ""}`} style={{ width: `${pct}%` }} />
        </div>
      )}

      {/* 待决区：决定后 grid 收缩 */}
      <div className={`mui-ac-fold ${decided !== null ? "closed" : ""}`} inert={decided !== null}>
        <div className="mui-ac-fold-inner">
          <div className="mui-ac-body">
            <div className="mui-ac-head">
              <span className="mui-ac-title">{title}</span>
              <span className={`mui-ac-risk risk-${risk}`}>{RISK_LABEL[risk]}</span>
            </div>
            {agent && <div className="mui-ac-agent">{agent} 请求批准</div>}
            {preview && (
              <>
                {previewLabel && <div className="mui-ac-preview-label">{previewLabel}</div>}
                <pre className="mui-ac-preview">{preview}</pre>
              </>
            )}
            <div className="mui-ac-actions">
              <button ref={approveBtnRef} type="button" className="mui-ac-btn primary" onClick={() => decide(true)}>
                Approve
              </button>
              <button type="button" className="mui-ac-btn" onClick={() => decide(false)}>
                Deny
              </button>
              <span className="mui-ac-keys">
                <kbd>⌘</kbd><kbd>⏎</kbd><span>批准</span><kbd>Esc</kbd><span>拒绝</span>
              </span>
              {safeTimeoutSec > 0 && (
                <span className={`mui-ac-timer ${expired ? "expired" : ""}`}>
                  {expired ? "已超时，等待处理" : `${Math.ceil(remainMs / 1000)}s`}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 已解决行：决定后展开 */}
      <div className={`mui-ac-fold ${decided === null ? "closed" : ""}`} inert={decided === null}>
        <div className="mui-ac-fold-inner">
          <div className="mui-ac-resolved">
            <span className={`mui-ac-resolved-icon ${decided ? "ok" : "no"}`} aria-hidden>
              {decided ? <IconCheck size={12} /> : <IconX size={12} />}
            </span>
            <span className="mui-ac-resolved-text">{decided ? "已批准" : "已拒绝"}</span>
            <span className="mui-ac-resolved-title">{title}</span>
            <button ref={undoBtnRef} type="button" className="mui-ac-undo" onClick={undo}>
              撤销
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-ac,.mui-ac *{box-sizing:border-box}
.mui-ac{--mui-ac-amber-text:#b45309;position:relative;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ac-in .3s ease-out both}
[data-theme="dark"] .mui-ac{--mui-ac-amber-text:var(--mui-amber)}
@keyframes mui-ac-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-ac-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ac-track{position:absolute;top:0;left:0;right:0;height:2.5px;background:var(--mui-surface-2)}
.mui-ac-bar{height:100%;background:var(--mui-blue);transition:width .1s linear,background .2s ease-out}
.mui-ac-bar.expired{background:var(--mui-red)}
.mui-ac-fold{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease-out,opacity .25s ease-out}
.mui-ac-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-ac-fold-inner{overflow:hidden;min-height:0;min-width:0}
.mui-ac-body{padding:16px 18px}
.mui-ac-head{display:flex;align-items:flex-start;gap:10px}
.mui-ac-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.mui-ac-risk{flex:none;height:22px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;line-height:22px;white-space:nowrap}
.mui-ac-risk.risk-low{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ac-risk.risk-medium{background:var(--mui-amber-soft);color:var(--mui-ac-amber-text)}
.mui-ac-risk.risk-high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ac-agent{margin-top:3px;font-size:12.5px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ac-preview-label{margin-top:12px;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--mui-faint)}
.mui-ac-preview{margin:6px 0 0;padding:11px 13px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-surface);font:12.5px/1.6 var(--mui-mono);color:var(--mui-text);white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-all;max-height:180px;overflow:auto}
.mui-ac-actions{display:flex;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap}
.mui-ac-btn{height:30px;padding:0 14px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,opacity .15s,transform .15s}
.mui-ac-btn:hover{background:var(--mui-surface-2)}
.mui-ac-btn:active{transform:scale(.97)}
.mui-ac-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ac-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ac-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-ac-keys{display:inline-flex;align-items:center;gap:4px;margin-left:4px;font-size:12px;color:var(--mui-faint)}
.mui-ac-keys kbd{padding:1px 5px;border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-surface);font:11px var(--mui-mono);color:var(--mui-muted)}
.mui-ac-keys span{margin-right:6px}
.mui-ac-timer{margin-left:auto;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ac-timer.expired{color:var(--mui-red);font-weight:600}
.mui-ac-resolved{display:flex;align-items:center;gap:9px;padding:13px 18px}
.mui-ac-resolved-icon{display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;color:var(--mui-primary-text)}
.mui-ac-resolved-icon.ok{background:var(--mui-green)}
.mui-ac-resolved-icon.no{background:var(--mui-red)}
.mui-ac-resolved-text{flex:none;font-weight:600;white-space:nowrap}
.mui-ac-resolved-title{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted)}
.mui-ac-undo{flex:none;height:26px;padding:0 10px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;transition:background .15s ease-out,transform .15s}
.mui-ac-undo:hover{background:var(--mui-surface-2)}
.mui-ac-undo:active{transform:scale(.97)}
.mui-ac-undo:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
`;
