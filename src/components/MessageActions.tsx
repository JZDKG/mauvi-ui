import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { ComponentStyles, resolveLabels, ActionNote, actionLabels, held, usePendingAction, type ActionLabels } from "./shared.js";
import { useCopy } from "./copy.js";
import {
  IconCheck, IconChevronLeft, IconChevronRight, IconCopy, IconRefresh,
  IconShare, IconThumbDown, IconThumbUp,
} from "./icons";

export interface MessageActionsLabels extends ActionLabels {
  toolbarAria?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  regenerate?: string;
  helpful?: string;
  notHelpful?: string;
  share?: string;
  prevVersion?: string;
  nextVersion?: string;
  sendFeedback?: string;
  feedbackSent?: string;
  feedbackOptions?: string[];
  regeneratingAnnouncement?: string;
  regeneratedAnnouncement?: (current: number, total: number) => string;
  versionAnnouncement?: (current: number, total: number) => string;
}

export interface MessageActionsProps {
  text?: string;
  /** 受控版本总数，由宿主在重新生成成功后更新。省略时，onRegenerate 确认成功后内部递增。 */
  versions?: number;
  feedbackOptions?: string[];
  /** A new version is shown only after a receipt: return true or a promise, or change `text` or `versions`. */
  onRegenerate?: () => unknown;
  /** The vote shows at once. Return false or reject to take it back. */
  onFeedback?: (kind: "up" | "down") => unknown;
  /** Return false or reject to keep the reasons for another try. */
  onFeedbackSubmit?: (reasons: string[]) => unknown;
  onVersionChange?: (index: number) => void;
  onShare?: () => void;
  /** 重生成时父级可据此淡出正文 */
  onRegeneratingChange?: (busy: boolean) => void;
  labels?: MessageActionsLabels;
}

const DEFAULT_LABELS: Required<MessageActionsLabels> = {
  ...actionLabels,
  toolbarAria: "Message actions",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  regenerate: "Regenerate",
  helpful: "Helpful",
  notHelpful: "Not helpful",
  share: "Share",
  prevVersion: "Previous version",
  nextVersion: "Next version",
  sendFeedback: "Send",
  feedbackSent: "Thanks for the feedback",
  feedbackOptions: ["Inaccurate", "Too verbose", "Missed the point", "Formatting issue"],
  regeneratingAnnouncement: "Regenerating response",
  regeneratedAnnouncement: (current, total) => `Generated version ${current} of ${total}`,
  versionAnnouncement: (current, total) => `Version ${current} of ${total}`,
};

function ActionBtn({
  tip, onClick, active, ok, fail, pressed, busy, disabled, expanded, controls, children, label, btnRef, tipHidden, onTipReset, onTipDismiss,
}: {
  tip: string;
  onClick?: () => void;
  active?: boolean;
  ok?: boolean;
  fail?: boolean;
  pressed?: boolean;
  busy?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  controls?: string;
  children: ReactNode;
  label: string;
  btnRef?: Ref<HTMLButtonElement>;
  tipHidden?: boolean;
  onTipReset?: () => void;
  onTipDismiss?: () => void;
}) {
  return (
    <button
      ref={btnRef}
      type="button"
      className={`mui-ma-btn ${active ? "active" : ""} ${ok ? "ok" : ""} ${fail ? "fail" : ""} ${tipHidden ? "tip-hidden" : ""}`}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={onTipReset}
      onMouseLeave={onTipReset}
      onFocus={onTipReset}
      onBlur={onTipReset}
      onKeyDown={(e) => {
        if (e.key === "Escape") onTipDismiss?.();
      }}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
    >
      {children}
      <span className="mui-ma-tip" aria-hidden="true">{tip}</span>
    </button>
  );
}

export function MessageActions({
  text = "", versions,
  feedbackOptions: feedbackOptionsProp,
  onRegenerate, onFeedback, onFeedbackSubmit, onVersionChange, onShare, onRegeneratingChange,
  labels,
}: MessageActionsProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const feedbackOptions = feedbackOptionsProp ?? L.feedbackOptions;
  const safeVersions = versions === undefined ? undefined
    : Math.max(1, Number.isFinite(versions) ? Math.floor(versions) : 1);
  const { state: copyState, copy, message } = useCopy();
  const regeneration = usePendingAction({ until: JSON.stringify([text, versions]) });
  const busy = !!held(regeneration.state);
  const rating = usePendingAction();
  const submission = usePendingAction();
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [showChips, setShowChips] = useState(false);
  const [reasons, setReasons] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [innerTotal, setInnerTotal] = useState(1);
  const total = safeVersions ?? innerTotal;
  const [selected, setVer] = useState(total - 1);
  const ver = Math.min(selected, total - 1);
  const [statusMsg, setStatusMsg] = useState("");
  const [tipHidden, setTipHidden] = useState(false);
  const requestedAt = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const sentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downBtnRef = useRef<HTMLButtonElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const chipsId = useId();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (requestedAt.current !== null && total !== requestedAt.current) {
      const received = total > requestedAt.current && safeVersions !== undefined;
      requestedAt.current = null;
      if (received) {
        setVer(total - 1);
        setStatusMsg(L.regeneratedAnnouncement(total, total));
        onVersionChange?.(total - 1);
        return;
      }
    }
    setVer((v) => Math.min(v, total - 1));
  }, [total, safeVersions, L, onVersionChange]);

  const reported = useRef(false);
  useEffect(() => {
    if (reported.current === busy) return;
    reported.current = busy;
    onRegeneratingChange?.(busy);
    setStatusMsg((message) => busy ? L.regeneratingAnnouncement : message === L.regeneratingAnnouncement ? "" : message);
  }, [busy, L, onRegeneratingChange]);

  const regen = () => {
    if (busy) return;
    if (safeVersions !== undefined) requestedAt.current = total;
    regeneration.run(
      () => onRegenerate?.(),
      () => {
        if (safeVersions !== undefined) return;
        setInnerTotal(total + 1);
        setVer(total);
        setStatusMsg(L.regeneratedAnnouncement(total + 1, total + 1));
        onVersionChange?.(total);
      },
      () => { requestedAt.current = null; },
    );
  };
  const vote = (kind: "up" | "down") => {
    if (rating.busy || submission.busy) return;
    const next = feedback === kind ? null : kind;
    setFeedback(next);
    setShowChips(next === "down");
    if (next !== "down") {
      if (sentTimerRef.current) { clearTimeout(sentTimerRef.current); sentTimerRef.current = null; }
      setReasons([]);
      setSent(false);
    }
    rating.run(() => onFeedback?.(kind), undefined, () => {
      setFeedback(feedback);
      setShowChips(feedback === "down");
    });
  };
  const move = (d: number) => {
    const next = Math.min(total - 1, Math.max(0, ver + d));
    if (next === ver) return;
    setVer(next);
    setStatusMsg(L.versionAnnouncement(next + 1, total));
    onVersionChange?.(next);
  };
  const toggleReason = (r: string) =>
    setReasons((list) => (list.includes(r) ? list.filter((x) => x !== r) : [...list, r]));
  const submit = () =>
    submission.run(() => onFeedbackSubmit?.(reasons.filter((r) => feedbackOptions.includes(r))), showSent);
  const showSent = () => {
    const hadFocus = !!chipsRef.current?.contains(document.activeElement);
    setSent(true);
    setStatusMsg(L.feedbackSent);
    if (hadFocus) downBtnRef.current?.focus();
    if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    sentTimerRef.current = setTimeout(() => {
      sentTimerRef.current = null;
      if (!mountedRef.current) return;
      setShowChips(false);
      setSent(false);
      setReasons([]);
    }, 1200);
  };

  const copyTip = copyState === "copied" ? L.copied : copyState === "failed" ? L.copyFailed : L.copy;
  const tipProps = {
    tipHidden,
    onTipReset: () => setTipHidden(false),
    onTipDismiss: () => setTipHidden(true),
  };

  return (
    <div className="mui-anim mui-ma-wrap">
      <ComponentStyles name="MessageActions" css={css} />
      <div className="mui-ma" role="toolbar" aria-label={L.toolbarAria}>
        <ActionBtn tip={copyTip} label={L.copy} ok={copyState === "copied"} fail={copyState === "failed"} onClick={() => { setStatusMsg(""); void copy(text); }} {...tipProps}>
          {copyState === "copied" ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </ActionBtn>
        <span className="mui-ma-sr" role="status" aria-live="polite">
          {statusMsg || message(L.copied, L.copyFailed)}
        </span>
        <ActionBtn tip={L.regenerate} label={L.regenerate} busy={busy} disabled={!onRegenerate} onClick={regen} {...tipProps}>
          <IconRefresh size={14} className={busy ? "mui-ma-spin" : ""} />
        </ActionBtn>
        <ActionBtn tip={L.helpful} label={L.helpful} active={feedback === "up"} pressed={feedback === "up"} busy={rating.busy} onClick={() => vote("up")} {...tipProps}>
          <IconThumbUp size={14} />
        </ActionBtn>
        <ActionBtn
          btnRef={downBtnRef}
          tip={L.notHelpful}
          label={L.notHelpful}
          active={feedback === "down"}
          pressed={feedback === "down"}
          busy={rating.busy}
          expanded={showChips}
          controls={chipsId}
          onClick={() => vote("down")}
          {...tipProps}
        >
          <IconThumbDown size={14} />
        </ActionBtn>
        <ActionBtn tip={L.share} label={L.share} onClick={onShare} {...tipProps}>
          <IconShare size={14} />
        </ActionBtn>
        {total > 1 && (
          <span className="mui-ma-ver">
            <button type="button" onClick={() => move(-1)} disabled={ver === 0} aria-label={L.prevVersion}>
              <IconChevronLeft size={13} />
            </button>
            <span className="mui-ma-ver-num">{ver + 1}/{total}</span>
            <button type="button" onClick={() => move(1)} disabled={ver === total - 1} aria-label={L.nextVersion}>
              <IconChevronRight size={13} />
            </button>
          </span>
        )}
      </div>
      <ActionNote state={regeneration.state ?? rating.state} labels={L} />
      <div id={chipsId} ref={chipsRef} className={`mui-ma-chips ${showChips ? "open" : ""}`} inert={!showChips}>
        <div className="mui-ma-chips-inner">
          {sent ? (
            <span className="mui-ma-sent" role="status"><IconCheck size={13} /> {L.feedbackSent}</span>
          ) : (
            <>
              {feedbackOptions.map((r, i) => (
                <button
                  key={`${r}-${i}`}
                  type="button"
                  aria-pressed={reasons.includes(r)}
                  className={`mui-ma-chip ${reasons.includes(r) ? "on" : ""}`}
                  onClick={() => toggleReason(r)}
                >
                  {r}
                </button>
              ))}
              <button type="button" className="mui-ma-send" disabled={!onFeedbackSubmit} {...held(submission.state)} onClick={submit}>{L.sendFeedback}</button>
              <ActionNote state={submission.state} labels={L} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-ma-wrap,.mui-ma-wrap *{box-sizing:border-box}
.mui-ma-wrap{font:13px/1.5 var(--mui-font);color:var(--mui-muted)}
.mui-ma{display:flex;align-items:center;gap:6px;height:36px}
.mui-ma-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ma-btn{position:relative;display:grid;place-items:center;min-width:26px;min-height:26px;padding:3px;border:0;border-radius:7px;background:none;color:var(--mui-icon);cursor:pointer;font:inherit;transition:color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
@media (pointer:coarse),(max-width:600px){.mui-ma-btn{min-width:32px;min-height:32px}}
.mui-ma-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ma-btn:active{transform:scale(.97)}
.mui-ma-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ma-btn[aria-disabled="true"]{cursor:default;opacity:.6}
.mui-ma-btn[aria-disabled="true"]:hover{color:var(--mui-icon);background:none}
.mui-ma-btn[aria-disabled="true"]:active{transform:none}
.mui-ma-btn:disabled{cursor:default;opacity:.45}
.mui-ma-btn:disabled:hover{color:var(--mui-icon);background:none}
.mui-ma-btn.active{color:var(--mui-text)}
.mui-ma-btn.active svg{fill:currentColor}
.mui-ma-btn.ok{color:var(--mui-green)}
.mui-ma-btn.fail{color:var(--mui-red)}
.mui-ma-tip{position:absolute;bottom:calc(100% + 7px);left:50%;transform:translate(-50%,2px);padding:3px 8px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow);color:var(--mui-text);font-size:11px;line-height:1.4;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);z-index:5}
.mui-ma-tip::after{content:"";position:absolute;left:0;right:0;top:100%;height:9px}
.mui-ma-btn:not(.tip-hidden):hover .mui-ma-tip,.mui-ma-btn:not(.tip-hidden):focus-visible .mui-ma-tip,.mui-ma-tip:hover{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.mui-ma-btn.tip-hidden .mui-ma-tip{opacity:0;pointer-events:none}
.mui-anim.mui-ma-wrap .mui-action-error{margin:2px 0 4px;font-size:12.5px}
.mui-ma-spin{animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-ma-ver{display:inline-flex;align-items:center;gap:2px;margin-left:4px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ma-ver-num{min-width:26px;text-align:center}
.mui-ma-ver button{display:grid;place-items:center;min-width:24px;min-height:24px;padding:2px;border:0;background:none;color:var(--mui-icon);cursor:pointer;border-radius:6px;transition:color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ma-ver button:hover:not(:disabled){color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ma-ver button:active:not(:disabled){transform:scale(.97)}
.mui-ma-ver button:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-ma-ver button:disabled{opacity:.3;cursor:default}
.mui-ma-chips{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-base) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-ma-chips.open{grid-template-rows:1fr;opacity:1}
.mui-ma-chips-inner{overflow:hidden;min-height:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.mui-ma-chips.open .mui-ma-chips-inner{padding:4px 0 10px}
.mui-ma-chip{height:28px;padding:0 11px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ma-chip:hover{color:var(--mui-text);border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-ma-chip:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-ma-chip:active{transform:scale(.97)}
.mui-ma-chip.on{background:var(--mui-surface-2);color:var(--mui-text);border-color:var(--mui-border-strong);font-weight:var(--mui-weight-medium)}
.mui-ma-send{height:28px;padding:0 14px;border-radius:7px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:var(--mui-weight-medium);transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ma-send:hover{opacity:.88}
.mui-ma-send:active{transform:scale(.97)}
.mui-ma-send:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ma-sent{display:inline-flex;align-items:center;gap:5px;color:var(--mui-green-text);font-size:12.5px;font-weight:var(--mui-weight-medium);animation:mui-ma-in var(--mui-dur-base) var(--mui-ease-out) both}
@keyframes mui-ma-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){
  .mui-ma-spin,.mui-ma-sent{animation:none}
  .mui-ma-chips,.mui-ma-tip,.mui-ma-btn,.mui-ma-chip,.mui-ma-send,.mui-ma-ver button{transition:none}
  .mui-ma-tip{transform:translate(-50%,0)}
}
`;
