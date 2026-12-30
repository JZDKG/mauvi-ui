// @dependency motion (motion/react)
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconX } from "./icons";

export type ApprovalRisk = "low" | "medium" | "high";

export interface ApprovalCardLabels {
  riskLow?: string;
  riskMedium?: string;
  riskHigh?: string;
  agentRequest?: (agent: string) => string;
  previewAria?: (previewLabel?: string) => string;
  approve?: string;
  deny?: string;
  keyApprove?: string;
  keyDeny?: string;
  expired?: string;
  pausedSuffix?: string;
  approved?: string;
  denied?: string;
  undo?: string;
  actionFailed?: string;
  approvedAnnouncement?: (title: string) => string;
  deniedAnnouncement?: (title: string) => string;
  undoneAnnouncement?: (title: string) => string;
  expiredAnnouncement?: (title: string) => string;
}

export interface ApprovalCardProps {
  /** 每次审批请求使用唯一标识。省略时根据动作内容识别请求。 */
  requestId?: string;
  title: string;
  agent?: string;
  risk: ApprovalRisk;
  /** 等宽预览区内容，如命令 / diff */
  preview?: string;
  previewLabel?: string;
  /** 倒计时秒数，默认 30，0 = 无倒计时 */
  timeoutSec?: number;
  /** 同步完成或等待 Promise。返回 false 或抛错时保留待决状态。 */
  onDecide?: (approved: boolean) => unknown;
  /** 仅在宿主支持撤销时提供。返回 false 或拒绝 Promise 时保留原决定。 */
  onUndo?: () => unknown;
  labels?: ApprovalCardLabels;
}

const DEFAULT_LABELS: Required<ApprovalCardLabels> = {
  riskLow: "Low risk",
  riskMedium: "Medium risk",
  riskHigh: "High risk",
  agentRequest: (agent) => `${agent} requests approval`,
  previewAria: (previewLabel) => (previewLabel ? `${previewLabel} preview` : "Action preview"),
  approve: "Approve",
  deny: "Deny",
  keyApprove: "approve",
  keyDeny: "deny",
  expired: "Timed out — awaiting decision",
  pausedSuffix: " · Paused",
  approved: "Approved",
  denied: "Denied",
  undo: "Undo",
  actionFailed: "Action failed. Please try again.",
  approvedAnnouncement: (title) => `Approved: ${title}`,
  deniedAnnouncement: (title) => `Denied: ${title}`,
  undoneAnnouncement: (title) => `Decision undone: ${title}`,
  expiredAnnouncement: (title) => `Timed out, awaiting decision: ${title}`,
};

const RISK_DOT: Record<ApprovalRisk, string> = {
  low: "var(--mui-green)",
  medium: "var(--mui-amber)",
  high: "var(--mui-red)",
};
const EASE_OUT = muiMotion.ease.out;

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return true;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

export function ApprovalCard(props: ApprovalCardProps) {
  const identity = props.requestId ?? JSON.stringify([props.agent, props.title, props.risk, props.preview, props.previewLabel]);
  return <ApprovalRequest key={identity} {...props} />;
}

function ApprovalRequest({
  title,
  agent,
  risk,
  preview,
  previewLabel,
  timeoutSec = 30,
  onDecide,
  onUndo,
  labels,
}: ApprovalCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const labelsRef = useRef(L);
  labelsRef.current = L;
  const riskLabel = risk === "low" ? L.riskLow : risk === "medium" ? L.riskMedium : L.riskHigh;
  const reduceMotion = useHydratedReducedMotion();
  const safeTimeoutSec = Number.isFinite(timeoutSec) && timeoutSec > 0 ? timeoutSec : 0;
  const [decided, setDecided] = useState<boolean | null>(null);
  const [remainMs, setRemainMs] = useState(safeTimeoutSec * 1000);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [isMac, setIsMac] = useState(false);
  useEffect(() => { setIsMac(isApplePlatform()); }, []);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // 同步锁同时覆盖连续按键、异步回执以及 AnimatePresence 保留的旧按钮。
  const locked = useRef(false);
  const decidedRef = useRef<boolean | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<"approve" | "undo" | null>(null);
  const expiredAnnouncedRef = useRef(false);

  const approveBtnRef = useCallback((el: HTMLButtonElement | null) => {
    if (!el || pendingFocusRef.current !== "approve") return;
    pendingFocusRef.current = null;
    const active = document.activeElement;
    if (!active || active === document.body || rootRef.current?.contains(active)) {
      el.focus({ preventScroll: true });
    }
  }, []);

  const resolvedRef = useCallback((el: HTMLElement | null) => {
    if (!el || pendingFocusRef.current !== "undo") return;
    pendingFocusRef.current = null;
    const active = document.activeElement;
    if (!active || active === document.body || rootRef.current?.contains(active)) {
      el.focus({ preventScroll: true });
    }
  }, []);

  const submit = async (next: boolean | null) => {
    const undoing = next === null;
    if (locked.current || (undoing ? !onUndo || decidedRef.current === null : decidedRef.current !== null)) return;
    locked.current = true;
    setBusy(true);
    setFailed(false);
    const hadFocus = rootRef.current?.contains(document.activeElement);
    try {
      const result = await (undoing ? onUndo?.() : onDecide?.(next));
      if (result === false) {
        setFailed(true);
        return;
      }
      pendingFocusRef.current = hadFocus ? (undoing ? "approve" : "undo") : null;
      decidedRef.current = next;
      setDecided(next);
      if (undoing) {
        expiredAnnouncedRef.current = false;
        setRemainMs(safeTimeoutSec * 1000);
        setStatusMsg(labelsRef.current.undoneAnnouncement(title));
      } else {
        setStatusMsg(next ? labelsRef.current.approvedAnnouncement(title) : labelsRef.current.deniedAnnouncement(title));
      }
    } catch {
      setFailed(true);
    } finally {
      locked.current = false;
      setBusy(false);
    }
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
  const paused = hover || focused || busy;

  // 倒计时：hover / focus / 已决定时暂停；用时间戳差值防止节流漂移；超时只变红提示，不自动决定
  useEffect(() => {
    if (safeTimeoutSec <= 0 || paused || decided !== null || isExpired) return;
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      setRemainMs((r) => Math.max(0, r - delta));
    }, 100);
    return () => clearInterval(t);
  }, [safeTimeoutSec, paused, decided, isExpired]);

  useEffect(() => {
    if (isExpired && decided === null && !expiredAnnouncedRef.current) {
      expiredAnnouncedRef.current = true;
      setStatusMsg(labelsRef.current.expiredAnnouncement(title));
    }
  }, [isExpired, decided, title]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (decided !== null || e.defaultPrevented || e.nativeEvent.isComposing || e.repeat) return;
    if (!(e.target instanceof HTMLElement) || e.target.closest(".mui-ac") !== e.currentTarget) return;
    if (e.target.isContentEditable || e.target.closest("input,textarea,select,[role=combobox]")) return;
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void submit(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      void submit(false);
    }
  };

  const expired = isExpired && decided === null;
  const pct = safeTimeoutSec > 0 ? Math.min(100, Math.max(0, (remainMs / (safeTimeoutSec * 1000)) * 100)) : 0;
  const barState = expired ? "expired" : pct < 25 ? "warn" : "active";

  const foldTransition = reduceMotion
    ? { duration: 0.12 }
    : { duration: 0.24, ease: EASE_OUT };

  return (
    <motion.div
      ref={rootRef}
      onKeyDown={onKey}
      aria-busy={busy}
      className={`mui-anim mui-ac ${decided !== null ? "resolved" : ""}`}
      data-pending={decided === null ? "true" : "false"}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) {
          setFocused(false);
        }
      }}
    >
      <ComponentStyles name="ApprovalCard" css={css} />
      {failed && <div className="mui-ac-failed" role="alert">{L.actionFailed}</div>}
      <span className="mui-ac-sr" role="status" aria-live="polite">{statusMsg}</span>
      {safeTimeoutSec > 0 && decided === null && (
        <div className="mui-ac-track" aria-hidden="true">
          <div
            className={`mui-ac-bar ${barState}`}
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {decided === null ? (
          <motion.div
            key="pending"
            className="mui-ac-fold"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={foldTransition}
            style={{ overflow: "hidden" }}
          >
            <div className="mui-ac-body">
              <div className="mui-ac-head">
                <span className="mui-ac-title">{title}</span>
                <span className={`mui-ac-risk risk-${risk}`}>
                  <span className="mui-ac-risk-dot" style={{ background: RISK_DOT[risk] }} aria-hidden="true" />
                  {riskLabel}
                </span>
              </div>
              {agent && <div className="mui-ac-agent">{L.agentRequest(agent)}</div>}
              {preview && (
                <>
                  {previewLabel && <div className="mui-ac-preview-label">{previewLabel}</div>}
                  <pre className="mui-ac-preview" tabIndex={0} aria-label={L.previewAria(previewLabel)}>{preview}</pre>
                </>
              )}
              <div className="mui-ac-actions">
                <button ref={approveBtnRef} type="button" className="mui-ac-btn primary" aria-disabled={busy} aria-keyshortcuts="Control+Enter Meta+Enter" onClick={() => submit(true)}>
                  {L.approve}
                </button>
                <button type="button" className="mui-ac-btn" aria-disabled={busy} aria-keyshortcuts="Escape" onClick={() => submit(false)}>
                  {L.deny}
                </button>
                <span className="mui-ac-keys" aria-hidden="true">
                  <kbd>{isMac ? "⌘" : "Ctrl"}</kbd>
                  <kbd>⏎</kbd>
                  <span>{L.keyApprove}</span>
                  <kbd>Esc</kbd>
                  <span>{L.keyDeny}</span>
                </span>
                {safeTimeoutSec > 0 && (
                  <span className={`mui-ac-timer ${barState}`}>
                    {expired ? L.expired : `${Math.ceil(remainMs / 1000)}s${paused ? L.pausedSuffix : ""}`}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="resolved"
            className="mui-ac-fold"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={foldTransition}
            style={{ overflow: "hidden" }}
          >
            <div className="mui-ac-resolved" ref={!onUndo ? resolvedRef : undefined} tabIndex={-1}>
              <motion.span
                className={`mui-ac-resolved-icon ${decided ? "ok" : "no"}`}
                aria-hidden="true"
                initial={reduceMotion ? false : { scale: 0.72, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={reduceMotion ? { duration: 0 } : muiMotion.spring.snappy}
              >
                {decided ? <IconCheck size={12} /> : <IconX size={12} />}
              </motion.span>
              <span className="mui-ac-resolved-text">{decided ? L.approved : L.denied}</span>
              <span className="mui-ac-resolved-title">{title}</span>
              {onUndo && (
                <button ref={resolvedRef} type="button" className="mui-ac-undo" aria-disabled={busy} onClick={() => submit(null)}>
                  {L.undo}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const css = `
.mui-ac,.mui-ac *{box-sizing:border-box}
.mui-ac{
  --mui-ac-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ac.resolved{border-color:var(--mui-border)}
[data-theme="dark"] .mui-ac{--mui-ac-amber-text:var(--mui-amber)}
.mui-ac-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ac-track{position:absolute;top:0;left:0;right:0;height:2.5px;background:var(--mui-surface-2);overflow:hidden}
.mui-ac-bar{
  height:100%;
  width:100%;
  transform-origin:left;
  background:var(--mui-blue);
  transition:transform var(--mui-dur-instant) linear,background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ac-bar.warn{background:var(--mui-amber)}
.mui-ac-bar.expired{background:var(--mui-red)}
.mui-ac-fold{min-width:0}
.mui-ac-failed{padding:12px 18px 0;color:var(--mui-red)}
.mui-ac button[aria-disabled=true]{cursor:wait}
.mui-ac-body{padding:16px 18px}
.mui-ac-head{display:flex;align-items:flex-start;gap:10px}
.mui-ac-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.mui-ac-risk{
  flex:none;
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 9px;
  border-radius:99px;
  font-size:11.5px;
  font-weight:600;
  line-height:22px;
  white-space:nowrap;
}
.mui-ac-risk-dot{width:6px;height:6px;border-radius:50%;flex:none}
.mui-ac-risk.risk-low{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ac-risk.risk-medium{background:var(--mui-amber-soft);color:var(--mui-ac-amber-text)}
.mui-ac-risk.risk-high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ac-agent{margin-top:3px;font-size:12.5px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ac-preview-label{
  margin-top:12px;
  font-size:11px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-ac-preview{
  margin:6px 0 0;
  padding:11px 13px;
  border:1px solid var(--mui-border);
  border-radius:12px;
  background:var(--mui-surface);
  font:12.5px/1.6 var(--mui-mono);
  color:var(--mui-text);
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  word-break:break-word;
  max-height:180px;
  overflow:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-ac-preview:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-ac-preview::-webkit-scrollbar{width:6px;height:6px}
.mui-ac-preview::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-ac-actions{display:flex;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap}
.mui-ac-btn{
  min-height:30px;
  padding:0 14px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  font-weight:500;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ac-btn:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ac-btn:active{transform:scale(.97)}
.mui-ac-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ac-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ac-btn.primary:hover{opacity:.88;background:var(--mui-primary);border-color:var(--mui-primary)}
.mui-ac-keys{
  display:inline-flex;
  align-items:center;
  gap:4px;
  margin-left:4px;
  font-size:12px;
  color:var(--mui-muted);
}
.mui-ac-keys kbd{
  padding:1px 5px;
  border:1px solid var(--mui-border);
  border-bottom-width:2px;
  border-radius:5px;
  background:var(--mui-surface);
  font:11px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-ac-keys span{margin-right:6px}
.mui-ac-timer{
  margin-left:auto;
  font-size:12px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-ac-timer.warn{color:var(--mui-ac-amber-text);font-weight:500}
.mui-ac-timer.expired{color:var(--mui-red);font-weight:600}
.mui-ac-resolved{display:flex;align-items:center;gap:9px;padding:13px 18px}
.mui-ac-resolved-icon{
  display:grid;
  place-items:center;
  flex:none;
  width:22px;
  height:22px;
  border-radius:50%;
  color:var(--mui-primary-text);
}
.mui-ac-resolved-icon.ok{background:var(--mui-green)}
.mui-ac-resolved-icon.no{background:var(--mui-red)}
.mui-ac-resolved-text{flex:none;font-weight:600;white-space:nowrap}
.mui-ac-resolved-title{
  flex:1;
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  color:var(--mui-muted);
}
.mui-ac-undo{
  flex:none;
  min-height:26px;
  padding:0 10px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:500;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ac-undo:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ac-undo:active{transform:scale(.97)}
.mui-ac-undo:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-ac,.mui-ac-bar{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ac-btn,.mui-ac-undo{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ac-btn:active,.mui-ac-undo:active{transform:none}
}
`;
