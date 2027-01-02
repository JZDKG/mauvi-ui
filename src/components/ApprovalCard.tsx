import {
  useState,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { ComponentStyles, resolveLabels, usePendingAction, useHydratedReducedMotion } from "./shared";

export type ApprovalStatus = "pending" | "approved" | "denied";
export type ApprovalField = { key: string; label: string; value: string; multiline?: boolean };
export type ApprovalDecision =
  | { decision: "deny"; reason: "user" | "timeout" }
  | { decision: "approve"; scope: "session" | "always"; editedArgs?: never }
  | { decision: "approve"; scope: "once"; editedArgs?: Record<string, string> };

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
  awaitingConfirmation?: string;
  actionFailed?: string;
  approvedAnnouncement?: (title: string) => string;
  deniedAnnouncement?: (title: string) => string;
  undoneAnnouncement?: (title: string) => string;
  expiredAnnouncement?: (title: string) => string;
}

export interface ApprovalCardProps {
  /** Replace this id whenever the host issues a fresh approval, including after a recheck. */
  requestId?: string;
  title: string;
  risk?: ApprovalRisk;
  agent?: string;
  label?: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
  preview?: ReactNode;
  children?: ReactNode;
  previewLabel?: string;
  details?: readonly { label: string; value: ReactNode }[];
  actions?: "tray" | "card";
  shortcuts?: boolean;
  status?: ApprovalStatus;
  defaultStatus?: ApprovalStatus;
  /** Pausable countdown. Legacy onDecide gets a reminder, onDecision requires recheck. Zero disables it. */
  timeoutSec?: number;
  /** Opt-in countdown with automatic denial. Hover and focus pause this clock only. */
  expiresIn?: number;
  /** Absolute, non-pausable server deadline. Invalid timestamps fail closed. */
  expiresAt?: string | number;
  expired?: boolean;
  onExpire?: () => void;
  /** The host must replace the request on success. A denied result closes it. */
  onRecheck?: () => unknown;
  allowSessionGrant?: boolean;
  allowAlways?: boolean;
  grantLabel?: string;
  editableFields?: readonly ApprovalField[];
  technicalDetails?: ReactNode;
  command?: string;
  receipt?: ReactNode;
  onEdit?: () => void;
  /**
   * Takes precedence over onDecide. Return true, "accepted" or a promise that resolves to confirm.
   * Return false, "rejected" or throw to allow a retry. After "unknown", or a synchronous callback
   * that returns nothing, the card waits for a new `status` or `requestId`.
   */
  onDecision?: (decision: ApprovalDecision) => unknown;
  /** Follows the same receipt rules as onDecision. */
  onDecide?: (approved: boolean) => unknown;
  /** Follows the same receipt rules as onDecision. */
  onUndo?: () => unknown;
  labels?: ApprovalCardLabels;
  locale?: "zh" | "en";
  className?: string;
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
  awaitingConfirmation: "Awaiting confirmation…",
  actionFailed: "Action failed. Please try again.",
  approvedAnnouncement: (title) => `Approved: ${title}`,
  deniedAnnouncement: (title) => `Denied: ${title}`,
  undoneAnnouncement: (title) => `Decision undone: ${title}`,
  expiredAnnouncement: (title) => `Timed out, awaiting decision: ${title}`,
};
function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return true;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}
const chinese: ApprovalCardLabels = {
  riskLow: "低风险",
  riskMedium: "中风险",
  riskHigh: "高风险",
  approve: "批准",
  deny: "拒绝",
  approved: "已批准",
  denied: "已拒绝",
  undo: "撤销",
  awaitingConfirmation: "等待确认…",
  expired: "已超时，等待决定",
  actionFailed: "操作失败，请重试。",
  agentRequest: (a) => a + " 请求批准",
  previewAria: (l) => l || "操作预览",
  approvedAnnouncement: (t) => "已批准：" + t,
  deniedAnnouncement: (t) => "已拒绝：" + t,
  undoneAnnouncement: (t) => "已撤销：" + t,
  expiredAnnouncement: (t) => "已过期：" + t,
};

export function ApprovalCard(props: ApprovalCardProps) {
  const identity =
    props.requestId ??
    JSON.stringify([
      props.title,
      props.risk,
      props.agent,
      typeof props.preview === "string" ? props.preview : null,
      props.previewLabel,
      props.editableFields,
    ]);
  return <Request key={identity} {...props} />;
}

function Spinner() {
  return (
    <svg className="mui-ac-spinner" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
    </svg>
  );
}

function TechnicalDetails({ content, command, zh }: { content: ReactNode; command?: string; zh: boolean }) {
  const [copied, setCopied] = useState<boolean>();
  useEffect(() => {
    if (copied !== undefined) {
      const t = setTimeout(() => setCopied(undefined), 2200);
      return () => clearTimeout(t);
    }
  }, [copied]);
  async function copy() {
    if (!command) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <details className="mui-ac-tech">
      <summary>{zh ? "技术细节" : "Technical details"}</summary>
      {content}
      {command && (
        <>
          <code>{command}</code>
          <button type="button" className="mui-ac-link" onClick={copy}>
            {zh ? "复制命令" : "Copy command"}
          </button>
          <span role="status">
            {copied === true
              ? zh
                ? "已复制"
                : "Copied"
              : copied === false
                ? zh
                  ? "请手动复制"
                  : "Copy manually"
                : ""}
          </span>
        </>
      )}
    </details>
  );
}

function Request(props: ApprovalCardProps) {
  const {
    title,
    risk,
    agent,
    previewLabel,
    details,
    editableFields: fields = [],
    timeoutSec = props.onDecision || props.expiresAt !== undefined ? 0 : 30,
    expiresIn,
    expiresAt,
    actions = "card",
    shortcuts = true,
    onUndo,
    onRecheck,
    onExpire,
    onDecision,
    onDecide,
  } = props;
  const zh = props.locale === "zh";
  const L = resolveLabels(DEFAULT_LABELS, { ...(zh ? chinese : {}), ...props.labels });
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const resolved = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(isApplePlatform()), []);
  const [local, setLocal] = useState<ApprovalStatus>(props.defaultStatus ?? "pending");
  const status = props.status ?? local;
  const pending = status === "pending";
  const approved = status === "approved";
  const [checked, setChecked] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => new Map<string, string>());
  const modified = fields.some((f) => draft.has(f.key) && draft.get(f.key) !== f.value);
  const resetFields = () => {
    setDraft(new Map());
    setChecked(false);
    setEditing(false);
  };
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [reason, setReason] = useState("");
  const [operation, setOperation] = useState<"approve" | "deny" | "undo" | "recheck">();
  const action = usePendingAction({ until: status });
  const { busy, failed, waiting } = action;
  const held = busy || waiting;
  const reduce = useHydratedReducedMotion();
  const duration = expiresIn ?? timeoutSec;
  const period = Number.isFinite(duration) && duration > 0 ? duration * 1000 : 0;
  const deadline =
    expiresAt === undefined ? Infinity : typeof expiresAt === "number" ? expiresAt : Date.parse(expiresAt);
  const [now, setNow] = useState<number>();
  const [remaining, setRemaining] = useState(period);
  const notified = useRef(false);
  const hardExpired = () =>
    props.expired ||
    rejected ||
    (expiresAt !== undefined && (!Number.isFinite(deadline) || Date.now() >= deadline));
  const stale =
    props.expired ||
    rejected ||
    (expiresAt !== undefined && (now === undefined || !Number.isFinite(deadline) || now >= deadline));
  const elapsed = period > 0 && remaining === 0;
  const timedOut = elapsed && expiresIn !== undefined && !onRecheck;
  const expired = stale || (elapsed && (!!onRecheck || (!!onDecision && !timedOut)));
  const locked = held || !pending;
  const paused = hover || focus || held;
  const transfer = useRef(false);
  const [announce, setAnnounce] = useState("");
  const [entering, setEntering] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const previous = useRef(status);
  const height = useRef(0);
  // Capture the real height before swapping panels. The outgoing panel stays inert during the fade.
  useLayoutEffect(() => {
    const el = root.current!;
    const before = height.current;
    const measure = () => {
      if (!el.style.height) height.current = el.offsetHeight;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (previous.current === status) {
      measure();
      return () => observer.disconnect();
    }
    previous.current = status;
    setEntering(pending && !reduce);
    setLeaving(!pending && !reduce);
    if (pending) {
      setAnnounce("");
      resetFields();
      setRemaining(period);
      notified.current = false;
    } else setAnnounce(approved ? L.approvedAnnouncement(title) : L.deniedAnnouncement(title));
    if (
      transfer.current &&
      (!document.activeElement ||
        document.activeElement === document.body ||
        el.contains(document.activeElement))
    ) {
      (pending ? primary.current : resolved.current)?.focus({ preventScroll: true });
    }
    transfer.current = false;
    if (!reduce && before) {
      el.style.transition = "none";
      el.style.height = "";
      const after = el.offsetHeight;
      el.style.height = before + "px";
      void el.offsetHeight;
      el.style.transition = "";
      el.style.height = after + "px";
    }
    const t = setTimeout(
      () => {
        el.style.height = "";
        setEntering(false);
        setLeaving(false);
        measure();
      },
      reduce ? 0 : 560,
    );
    return () => {
      observer.disconnect();
      clearTimeout(t);
      el.style.height = "";
    };
  }, [status]);
  useEffect(() => {
    if (expiresAt === undefined) return;
    let timer: number;
    function check() {
      const time = Date.now();
      setNow(time);
      if (Number.isFinite(deadline) && deadline > time)
        timer = window.setTimeout(check, Math.min(deadline - time, 2147483647));
    }
    check();
    return () => clearTimeout(timer);
  }, [deadline, expiresAt]);
  useEffect(() => {
    setRemaining(period);
    notified.current = false;
  }, [period]);
  useEffect(() => {
    if (!pending || !period || paused || elapsed || stale) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const next = Date.now(),
        delta = next - last;
      last = next;
      setRemaining((v) => Math.max(0, v - delta));
    }, 100);
    return () => clearInterval(timer);
  }, [period, paused, pending, elapsed, stale]);

  const change = (result: ApprovalStatus) => {
    setLocal(result);
    setAnnounce(
      result === "pending"
        ? L.undoneAnnouncement(title)
        : result === "approved"
          ? L.approvedAnnouncement(title)
          : L.deniedAnnouncement(title),
    );
  };
  const decide = (approve: boolean, why: "user" | "timeout" = "user") => {
    if (locked || expired || hardExpired() || (timedOut && why === "user")) return;
    const decision: ApprovalDecision = !approve
      ? { decision: "deny", reason: why }
      : modified
        ? {
            decision: "approve",
            scope: "once",
            editedArgs: Object.fromEntries(fields.map((f) => [f.key, draft.get(f.key) ?? f.value])),
          }
        : {
            decision: "approve",
            scope:
              checked && props.allowSessionGrant
                ? "session"
                : checked && props.allowAlways
                  ? "always"
                  : "once",
          };
    transfer.current = !!root.current?.contains(document.activeElement);
    setOperation(decision.decision);
    void action.run(
      async () => {
        try {
          const answer = onDecision ? onDecision(decision) : onDecide ? onDecide(approve) : true;
          if (answer === undefined) return "unknown";
          const result = await answer;
          if (
            result === "approval_expired" ||
            (result && typeof result === "object" && "status" in result && result.status === "expired")
          ) {
            setRejected(true);
            return false;
          }
          return result;
        } catch (error) {
          if (
            error &&
            typeof error === "object" &&
            (("code" in error && error.code === "approval_expired") ||
              ("message" in error && error.message === "approval_expired"))
          )
            setRejected(true);
          return false;
        }
      },
      () => change(approve ? "approved" : "denied"),
    );
  };
  useEffect(() => {
    if (
      !pending ||
      notified.current ||
      (!elapsed && !stale) ||
      busy ||
      (expiresAt !== undefined && now === undefined)
    )
      return;
    notified.current = true;
    setAnnounce(L.expiredAnnouncement(title));
    onExpire?.();
    if (!stale && expiresIn !== undefined && !onRecheck) decide(false, "timeout");
  }, [elapsed, stale, pending, busy, now]);
  const recheck = () => {
    if (!onRecheck || busy || !expired) return;
    setOperation("recheck");
    void action.run(async () => {
      const result = await onRecheck();
      if (result && typeof result === "object" && "status" in result && result.status === "denied") {
        setReason("reason" in result && typeof result.reason === "string" ? result.reason : "");
        transfer.current = true;
        change("denied");
      }
      return result;
    });
  };
  function keydown(e: KeyboardEvent<HTMLDivElement>) {
    if (
      locked ||
      expired ||
      timedOut ||
      e.repeat ||
      e.defaultPrevented ||
      e.nativeEvent.isComposing ||
      !(e.target instanceof HTMLElement) ||
      e.target.closest(".mui-ac") !== e.currentTarget
    )
      return;
    if (
      e.target.isContentEditable ||
      e.target.closest("textarea,select,input:not([type=checkbox]),[role=combobox]")
    )
      return;
    if (e.key === "Escape" || (e.key === "Enter" && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      decide(e.key === "Enter");
    }
  }
  const preview = props.preview ?? props.children;
  const description = props.description ?? (agent ? L.agentRequest(agent) : null);
  const riskText = risk === "high" ? L.riskHigh : risk === "medium" ? L.riskMedium : L.riskLow;
  const durationSec = Math.ceil(remaining / 1000);
  const grant =
    props.grantLabel ??
    (props.allowSessionGrant
      ? zh
        ? "本会话允许同类"
        : "Allow similar actions this session"
      : zh
        ? "始终允许此操作"
        : "Always allow this action");
  const checkbox = !!onDecision &&
    !modified &&
    !expired &&
    (props.allowAlways || props.allowSessionGrant) && (
      <label className="mui-ac-always">
        <span className="mui-ac-box">
          <input
            type="checkbox"
            checked={checked}
            disabled={held}
            onChange={(e) => setChecked(e.target.checked)}
          />
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 8.3 6.8 11 12 5.2" />
          </svg>
        </span>
        <span className="mui-ac-always-label">{grant}</span>
      </label>
    );
  const edit = fields.length ? !!onDecision : !!props.onEdit;
  const foot = (
    <div className="mui-ac-foot">
      {actions === "card" && checkbox}
      {!!period && !expired && (
        <>
          <span id={id + "-timer"} className="mui-ac-sr">
            {elapsed
              ? L.expired
              : (zh ? `${durationSec} 秒后到期` : `Expires in ${durationSec} seconds`) +
                (paused ? (zh ? "，已暂停" : L.pausedSuffix) : "")}
          </span>
          <span className="mui-ac-expires" data-low={durationSec <= 10 || undefined} aria-hidden="true">
            {elapsed
              ? L.expired
              : (zh ? "剩余 " : "Expires in ") +
                Math.floor(durationSec / 60) +
                ":" +
                String(durationSec % 60).padStart(2, "0")}
          </span>
        </>
      )}
      <div className="mui-ac-actions">
        {timedOut && !expired ? (
          <button
            type="button"
            className="mui-ac-btn quiet"
            disabled={held}
            onClick={() => decide(false, "timeout")}
          >
            {L.deny}
            {busy && <Spinner />}
          </button>
        ) : expired ? (
          <button
            type="button"
            ref={primary}
            className="mui-ac-btn primary"
            disabled={!onRecheck || busy}
            onClick={recheck}
          >
            {zh ? "重新检查" : "Recheck"}
            {busy && <Spinner />}
          </button>
        ) : (
          <>
            {edit && (
              <button
                type="button"
                className="mui-ac-btn ghost"
                disabled={held}
                onClick={() => {
                  if (!fields.length) props.onEdit?.();
                  else if (editing) resetFields();
                  else setEditing(true);
                }}
              >
                {editing ? (zh ? "还原" : "Reset") : zh ? "编辑" : "Edit"}
              </button>
            )}
            <button
              type="button"
              className="mui-ac-btn quiet mui-ac-deny"
              aria-keyshortcuts="Escape"
              aria-disabled={held || undefined}
              onClick={() => decide(false)}
            >
              {L.deny}
              {busy && operation === "deny" ? (
                <Spinner />
              ) : (
                shortcuts && (
                  <kbd className="mui-ac-kbd" aria-hidden="true">
                    Esc
                  </kbd>
                )
              )}
            </button>
            <button
              type="button"
              ref={primary}
              className="mui-ac-btn primary mui-ac-approve"
              aria-keyshortcuts="Meta+Enter Control+Enter"
              aria-disabled={held || undefined}
              onClick={() => decide(true)}
            >
              {modified
                ? zh
                  ? "修改并批准"
                  : "Approve edits"
                : props.allowSessionGrant && !checked
                  ? zh
                    ? "批准一次"
                    : "Approve once"
                  : L.approve}
              {busy && operation === "approve" ? (
                <Spinner />
              ) : (
                shortcuts && (
                  <kbd className="mui-ac-kbd" aria-hidden="true">
                    {mac ? "⌘" : "Ctrl"} ↵
                  </kbd>
                )
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
  return (
    <div
      ref={root}
      className={"mui-ac mui-anim " + (props.className ?? "")}
      role="group"
      data-status={status}
      data-pending={pending}
      data-actions={actions}
      data-busy={busy || undefined}
      data-waiting={(waiting && !expired) || undefined}
      aria-busy={busy || undefined}
      aria-labelledby={id + (pending ? "-title" : "-row")}
      aria-describedby={
        pending
          ? [description ? id + "-desc" : "", period && !expired ? id + "-timer" : ""]
              .filter(Boolean)
              .join(" ") || undefined
          : undefined
      }
      onKeyDown={keydown}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      <ComponentStyles name="ApprovalCard" css={css} />
      {props.label && <div className="mui-ac-label">{props.label}</div>}
      {(pending || leaving || previous.current === "pending") && (
        <div
          className="mui-ac-pending"
          data-leaving={!pending || undefined}
          data-entering={entering || undefined}
          inert={!pending}
          aria-hidden={!pending || undefined}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) {
              setLeaving(false);
              setEntering(false);
            }
          }}
        >
          <div className="mui-ac-card">
            <div className="mui-ac-head">
              <span className="mui-ac-icon" aria-hidden="true">
                {props.icon ?? (
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3 4 6v6q0 5 8 9 8-4 8-9V6Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                )}
              </span>
              <div className="mui-ac-titles">
                <h3 className="mui-ac-title" dir="auto" title={title} id={id + "-title"}>
                  {title}
                </h3>
                {description && (
                  <p
                    className="mui-ac-desc"
                    dir="auto"
                    title={typeof description === "string" ? description : undefined}
                    id={id + "-desc"}
                  >
                    {description}
                  </p>
                )}
              </div>
              {risk && (
                <span className="mui-ac-risk" data-risk={risk}>
                  <span className="mui-ac-risk-dot" aria-hidden="true" />
                  {riskText.replace(/ risk$/, "")}
                  <span className="mui-ac-risk-word">{riskText.endsWith(" risk") ? " risk" : ""}</span>
                </span>
              )}
            </div>
            {(preview || !!fields.length || !!details?.length || props.technicalDetails || props.command) && (
              <div className="mui-ac-preview">
                {(preview || !!fields.length) && (
                  <div className="mui-ac-custom">
                    {fields.length ? (
                      fields.map((field, index) => (
                        <label key={field.key} className="mui-ac-field">
                          {field.label}
                          {editing && !expired ? (
                            field.multiline ? (
                              <textarea
                                {...binding(field, index)}
                                rows={Math.min(
                                  10,
                                  Math.max(3, (draft.get(field.key) ?? field.value).split("\n").length + 1),
                                )}
                              />
                            ) : (
                              <input {...binding(field, index)} />
                            )
                          ) : (
                            <pre>{field.value}</pre>
                          )}
                        </label>
                      ))
                    ) : typeof preview === "string" ? (
                      <>
                        {previewLabel}
                        <pre tabIndex={0} aria-label={L.previewAria(previewLabel)}>
                          {preview}
                        </pre>
                      </>
                    ) : (
                      preview
                    )}
                  </div>
                )}
                {!!details?.length && (
                  <dl className="mui-ac-details">
                    {details.map(({ label, value }, i) => (
                      <div className="mui-ac-detail" key={i}>
                        <dt dir="auto" title={label}>
                          {label}
                        </dt>
                        <dd dir="auto">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {(props.technicalDetails || props.command) && (
                  <TechnicalDetails content={props.technicalDetails} command={props.command} zh={zh} />
                )}
              </div>
            )}
            {expired && (
              <p className="mui-ac-notice" role="status">
                {zh ? "审批已过期，需重新检查后确认。" : "Approval expired. Recheck before deciding."}
              </p>
            )}
            {actions === "card" ? foot : checkbox}
          </div>
          {actions === "tray" && foot}
        </div>
      )}
      {!pending && (
        <div className="mui-ac-card mui-ac-resolved" ref={resolved} tabIndex={-1} data-status={status}>
          <span className="mui-ac-mark" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path
                d={approved ? "M4.2 8.4 6.9 11 11.8 5.6" : "M5.2 5.2 10.8 10.8M10.8 5.2 5.2 10.8"}
                pathLength="1"
              />
            </svg>
          </span>
          <span className="mui-ac-row-title" dir="auto" title={title} id={id + "-row"}>
            {title}
          </span>
          <span className="mui-ac-resolved-text">
            {approved ? L.approved : L.denied}
            <span className="mui-ac-row-time">
              {" · "}
              {zh ? "刚刚" : "just now"}
            </span>
          </span>
          {onUndo && (
            <button
              type="button"
              className="mui-ac-link"
              aria-disabled={held}
              onClick={() => {
                if (!held) {
                  transfer.current = true;
                  setOperation("undo");
                  void action.run(onUndo, () => change("pending"));
                }
              }}
            >
              {L.undo}
            </button>
          )}
        </div>
      )}
      {!pending && (reason || props.receipt) && (
        <div className="mui-ac-notice" role="status">
          {reason || props.receipt}
        </div>
      )}
      {waiting && !(pending && expired) && (
        <div className="mui-ac-notice" role="status">
          {L.awaitingConfirmation}
        </div>
      )}
      {failed && (!rejected || operation === "recheck") && (
        <div role="alert" className="mui-ac-notice">
          {L.actionFailed}
        </div>
      )}
      <span className="mui-ac-sr" role="status" aria-live="polite">
        {announce}
      </span>
    </div>
  );
  function binding(field: ApprovalField, index: number) {
    return {
      value: draft.get(field.key) ?? field.value,
      disabled: held,
      autoFocus: index === 0,
      onChange: (e: { currentTarget: { value: string } }) => {
        const value = e.currentTarget.value;
        setDraft((prev) => new Map(prev).set(field.key, value));
        setChecked(false);
      },
    };
  }
}
const css = `
.mui-ac {
  --ac-tray: #f0f0f0;
  --ac-bg: #ffffff;
  --ac-ink: #171717;
  --ac-text: #6b6b6b;
  --ac-muted: #8a8a8a;
  --ac-line: #ececec;
  --ac-hover: #e4e4e5;
  --ac-primary: #171717;
  --ac-primary-hover: #2e2e2e;
  --ac-primary-ink: #ffffff;
  --ac-primary-kbd: rgba(255, 255, 255, 0.14);
  --ac-primary-kbd-ink: rgba(255, 255, 255, 0.72);
  --ac-kbd: rgba(0, 0, 0, 0.055);
  --ac-box: #d4d4d4;
  --ac-box-hover: #b5b5b5;
  --ac-focus: rgba(0, 96, 226, 0.7);
  --ac-timer-low: #b25e00;
  --ac-low-bg: #f2f2f2;
  --ac-low-ink: #6b6b6b;
  --ac-med-bg: #fbf5e2;
  --ac-med-ink: #8f6c00;
  --ac-high-bg: #fdedeb;
  --ac-high-ink: #c4320a;
  --ac-ok-bg: #e9f6ee;
  --ac-ok-ink: #1e8a4f;
  --ac-no-bg: #f2f2f2;
  --ac-no-ink: #6b6b6b;
  --ac-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: relative; box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; container-type: inline-size; padding: 4px; border-radius: 20px; background: var(--ac-tray); color: var(--ac-text); font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 1.45; letter-spacing: -0.006em; text-align: left; -webkit-font-smoothing: antialiased; transition: height 520ms var(--ac-ease); }
.mui-ac *, .mui-ac ::before, .mui-ac ::after { box-sizing: border-box; }
.mui-ac-card { position: relative; border-radius: 16px; background: var(--ac-bg); box-shadow: 0 0 0 1px var(--ac-line), 0 1px 2px rgba(0, 0, 0, 0.04); }
.mui-ac-pending > .mui-ac-card { padding: 16px; }
.mui-ac-pending[data-leaving] { position: absolute; top: 4px; left: 4px; right: 4px; pointer-events: none; animation: mui-ac-out 280ms var(--ac-ease) both; }
.mui-ac-pending[data-entering] { animation: mui-ac-in 420ms var(--ac-ease) 80ms both; }
.mui-ac[data-busy] .mui-ac-pending { pointer-events: none; }
.mui-ac-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 12px; }
.mui-ac-icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; background: transparent; box-shadow: inset 0 0 0 1px var(--ac-line); color: var(--ac-ink); }
.mui-ac-icon svg { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-titles { min-width: 0; padding-top: 1px; }
.mui-ac-title { margin: 0; overflow: hidden; color: var(--ac-ink); font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.011em; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-desc { margin: 1px 0 0; overflow: hidden; font-size: 13px; line-height: 18px; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-risk { display: inline-flex; align-items: center; gap: 6px; height: 22px; margin-top: 1px; padding: 0 7px; border-radius: 6px; background: var(--ac-low-bg); color: var(--ac-low-ink); font-size: 12px; font-weight: 500; line-height: 1; white-space: nowrap; }
.mui-ac-risk-dot { display: none; }
.mui-ac-risk-word { white-space: pre; }
.mui-ac-risk[data-risk="medium"] { background: var(--ac-med-bg); color: var(--ac-med-ink); }
.mui-ac-risk[data-risk="high"] { background: var(--ac-high-bg); color: var(--ac-high-ink); }
.mui-ac-preview { display: grid; gap: 12px; max-height: 360px; overflow-y: auto; overscroll-behavior: contain; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--ac-line); }
.mui-ac-custom { min-width: 0; }
.mui-ac-custom + .mui-ac-details { padding-top: 2px; }
.mui-ac-details { display: grid; grid-template-columns: fit-content(min(40%, 180px)) minmax(0, 1fr); gap: 6px 16px; margin: 0; }
.mui-ac-detail { display: contents; }
.mui-ac-detail dt { min-width: 0; overflow: hidden; color: var(--ac-muted); overflow-wrap: normal; text-overflow: ellipsis; }
.mui-ac-detail dd { min-width: 0; margin: 0; overflow-x: auto; color: var(--ac-ink); text-align: start; overflow-wrap: anywhere; }
.mui-ac-always { display: flex; width: fit-content; max-width: 100%; margin-top: 14px; align-items: flex-start; gap: 8px; min-width: 0; cursor: pointer; user-select: none; }
.mui-ac-always-label { min-width: 0; overflow-wrap: anywhere; }
.mui-ac-box { position: relative; display: grid; flex: 0 0 auto; margin-top: 1.5px; width: 16px; height: 16px; }
.mui-ac-box input { appearance: none; width: 16px; height: 16px; margin: 0; border-radius: 5px; background: var(--ac-bg); box-shadow: inset 0 0 0 1px var(--ac-box); cursor: pointer; transition: background-color 160ms, box-shadow 160ms; }
.mui-ac-box input:hover { box-shadow: inset 0 0 0 1px var(--ac-box-hover); }
.mui-ac-box input:checked { background: var(--ac-primary); box-shadow: inset 0 0 0 1px var(--ac-primary); }
.mui-ac-box input:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: 2px; }
.mui-ac-box svg { position: absolute; inset: 0; width: 16px; height: 16px; fill: none; stroke: var(--ac-primary-ink); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; opacity: 0; transform: scale(0.6); transition: opacity 160ms ease, transform 260ms var(--ac-ease); pointer-events: none; }
.mui-ac-box input:checked + svg { opacity: 1; transform: none; }
.mui-ac-label { overflow: hidden; padding: 6px 8px 4px; color: var(--ac-muted); font-size: 12.5px; line-height: 16px; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac[data-label] .mui-ac-pending[data-leaving] { top: 30px; }
.mui-ac[data-actions="card"] { padding: 0; border-radius: 16px; background: transparent; }
.mui-ac[data-actions="card"] .mui-ac-card { box-shadow: inset 0 0 0 1px var(--ac-line); }
.mui-ac[data-actions="card"] .mui-ac-pending[data-leaving] { top: 0; left: 0; right: 0; }
.mui-ac[data-actions="card"][data-label] .mui-ac-pending[data-leaving] { top: 26px; }
.mui-ac[data-actions="card"] .mui-ac-label { padding-left: 2px; }
.mui-ac-card > .mui-ac-foot { min-height: 0; margin-top: 16px; padding: 14px 0 0; border-top: 1px solid var(--ac-line); }
.mui-ac-card > .mui-ac-foot .mui-ac-always { margin-top: 0; }
.mui-ac-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; min-height: 44px; padding: 6px 2px 2px 10px; }
.mui-ac-expires { display: inline-flex; align-items: center; gap: 6px; min-width: 0; color: var(--ac-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; transition: color 300ms; }
.mui-ac-expires svg { width: 14px; height: 14px; flex: 0 0 auto; fill: none; stroke: currentcolor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-expires[data-low] { color: var(--ac-timer-low); }
.mui-ac-actions { display: flex; flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; gap: 4px; min-width: 0; margin-left: auto; }
.mui-ac-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 34px; padding: 0 12px; border: 0; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 500; line-height: 1; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms ease, box-shadow 160ms ease, transform 160ms var(--ac-ease), opacity 160ms ease; }
.mui-ac-btn:active, .mui-ac-btn[data-pressed] { transform: scale(0.97); }
.mui-ac-btn:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: 2px; }
.mui-ac-btn.primary { padding-right: 8px; background: var(--ac-primary); color: var(--ac-primary-ink); box-shadow: rgba(0, 0, 0, 0.12) 0 1px 2px; }
.mui-ac-btn.primary:hover, .mui-ac-btn.primary[data-pressed] { background: var(--ac-primary-hover); }
.mui-ac-btn.quiet { padding-right: 8px; background: transparent; color: var(--ac-ink); }
.mui-ac-btn.quiet:hover, .mui-ac-btn.quiet[data-pressed] { background: var(--ac-hover); }
.mui-ac-btn.ghost { background: transparent; color: var(--ac-text); }
.mui-ac-btn.ghost:hover { background: var(--ac-hover); color: var(--ac-ink); }
.mui-ac[data-busy] .mui-ac-btn:not(.mui-ac-approve), .mui-ac[data-busy] .mui-ac-always,
.mui-ac[data-waiting] .mui-ac-btn, .mui-ac[data-waiting] .mui-ac-always { opacity: 0.5; }
.mui-ac[data-busy] .mui-ac-approve { cursor: progress; }
.mui-ac[data-waiting] .mui-ac-btn, .mui-ac[data-waiting] .mui-ac-link { cursor: default; }
.mui-ac-kbd { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 6px; background: var(--ac-kbd); color: var(--ac-muted); font: inherit; font-size: 11px; font-weight: 500; line-height: 1; }
.mui-ac-btn.primary .mui-ac-kbd { background: var(--ac-primary-kbd); color: var(--ac-primary-kbd-ink); }
.mui-ac-spinner { width: 20px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-dasharray: 26, 38; transform-origin: 50% 50%; animation: 800ms linear 0s infinite normal none running mui-ac-spin; }
.mui-ac-resolved { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 14px; outline: none; animation: mui-ac-in 420ms var(--ac-ease) 120ms both; }
.mui-ac-resolved:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: -2px; }
.mui-ac-mark { display: grid; flex: 0 0 auto; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ac-ok-bg); color: var(--ac-ok-ink); animation: mui-ac-pop 460ms var(--ac-ease) 140ms both; }
.mui-ac-resolved[data-status="denied"] .mui-ac-mark { background: var(--ac-no-bg); color: var(--ac-no-ink); }
.mui-ac-mark svg { width: 14px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-mark path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mui-ac-draw 420ms var(--ac-ease) 300ms forwards; }
.mui-ac-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden; color: var(--ac-ink); font-size: 13.5px; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-resolved-text { flex: 0 0 auto; color: var(--ac-muted); white-space: nowrap; }
.mui-ac-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@container (max-width: 400px) {
  .mui-ac-actions { flex: 1 1 100%; margin-left: 0; }
  .mui-ac-foot { padding-left: 2px; }
  .mui-ac-expires { padding-left: 8px; }
  .mui-ac-actions .mui-ac-btn { flex: 1 1 0; padding: 0 10px; }
  .mui-ac-kbd { display: none; }
}
@container (max-width: 340px) {
  .mui-ac-pending > .mui-ac-card { padding: 14px; }
  .mui-ac-head { gap: 10px; }
  .mui-ac-risk-word { display: none; }
  .mui-ac-row-time { display: none; }
  .mui-ac-details { column-gap: 12px; }
}
@media (hover: none) {
  .mui-ac-kbd { display: none; }
}
@keyframes mui-ac-out {
  100% { opacity: 0; transform: translateY(-6px) scale(0.985); filter: blur(2px); }
}
@keyframes mui-ac-in {
  0% { opacity: 0; transform: translateY(4px); filter: blur(2px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes mui-ac-pop {
  0% { opacity: 0; transform: scale(0.5); }
  100% { opacity: 1; transform: none; }
}
@keyframes mui-ac-draw {
  100% { stroke-dashoffset: 0; }
}
@keyframes mui-ac-spin {
  100% { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .mui-ac, .mui-ac *, .mui-ac ::before, .mui-ac ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; }
  .mui-ac-spinner { animation: 1.6s linear 0s infinite normal none running mui-ac-spin !important; }
  .mui-ac-mark path { stroke-dashoffset: 0; }
}
:where(.dark, [data-theme="dark"]) .mui-ac {
  --ac-tray: #111113;
  --ac-bg: #19191b;
  --ac-ink: #ededed;
  --ac-text: #a1a1a1;
  --ac-muted: #8b8b92;
  --ac-line: #2a2a2e;
  --ac-hover: #222225;
  --ac-primary: #ededed;
  --ac-primary-hover: #ffffff;
  --ac-primary-ink: #19191b;
  --ac-primary-kbd: rgba(0, 0, 0, 0.08);
  --ac-primary-kbd-ink: rgba(25, 25, 27, 0.6);
  --ac-kbd: rgba(255, 255, 255, 0.07);
  --ac-box: rgba(255, 255, 255, 0.2);
  --ac-box-hover: rgba(255, 255, 255, 0.32);
  --ac-focus: rgba(77, 141, 255, 0.8);
  --ac-timer-low: #e6c24d;
  --ac-low-bg: rgba(255, 255, 255, 0.07);
  --ac-low-ink: #a1a1a1;
  --ac-med-bg: color-mix(in srgb, #e6c24d 12%, transparent);
  --ac-med-ink: #e6c24d;
  --ac-high-bg: color-mix(in srgb, #ff6b5f 12%, transparent);
  --ac-high-ink: #ff8a7a;
  --ac-ok-bg: color-mix(in srgb, #7dcf9f 13%, transparent);
  --ac-ok-ink: #5fc88a;
  --ac-no-bg: rgba(255, 255, 255, 0.07);
  --ac-no-ink: #a1a1a1; }
.mui-ac-box input { font:inherit; color:inherit; padding:0; border:0 }
.mui-ac-btn:disabled { opacity:.55;cursor:not-allowed }
.mui-ac-field { display:grid; gap:6px; min-width:0 }
.mui-ac-field + .mui-ac-field { margin-top:10px }
.mui-ac-custom pre,.mui-ac-field input,.mui-ac-field textarea,.mui-ac-tech code {
 display:block; width:100%; min-width:0; margin:0; padding:9px 10px; border:0; border-radius:9px;
 background:var(--mui-surface); box-shadow:inset 0 0 0 1px var(--ac-line); color:var(--ac-ink);
 font:12px/1.55 var(--mui-mono); resize:vertical; overflow-wrap:anywhere; white-space:pre-wrap;
}
.mui-ac-field :is(textarea,input):focus,.mui-ac-link:focus-visible,.mui-ac-tech summary:focus-visible { outline:2px solid var(--ac-focus);outline-offset:-2px }
.mui-ac-tech { min-width:0; overflow-wrap:anywhere; font-size:12px }
.mui-ac-tech summary { cursor:pointer; padding:4px 0 }
.mui-ac-tech code { user-select:all; margin:6px 0 }
.mui-ac-link { font:500 12px/1.5 var(--mui-font); color:var(--ac-ink); background:transparent; border:0; padding:3px 6px; border-radius:6px; cursor:pointer }
.mui-ac-link:hover { background:var(--ac-hover) }
.mui-ac-notice { color:var(--mui-muted); font-size:12px; padding:8px 12px; margin:0; overflow-wrap:anywhere }
.mui-ac-notice[role=alert] { color:var(--mui-red) }
.mui-ac:has(>.mui-ac-label) .mui-ac-pending[data-leaving] { top:30px }
.mui-ac[data-actions=card]:has(>.mui-ac-label) .mui-ac-pending[data-leaving] { top:26px }
.mui-ac:not([data-status=pending]) .mui-ac-resolved:has(.mui-ac-link) { flex-wrap:wrap }
.mui-ac-preview { grid-template-columns:minmax(0,1fr) }
.mui-ac-preview:has(.mui-ac-tech[open]) { max-height:480px }
.mui-ac-actions:has(.ghost) .mui-ac-btn { min-width:max-content }
@container (max-width: 340px) {
 .mui-ac-actions:has(.ghost) .mui-ac-btn { flex-basis:auto }
}
.mui-ac-btn.ghost { padding-inline:9px }
@container (max-width: 340px) {
 .mui-ac-actions:has(.ghost) .mui-ac-btn {padding-inline:6px}
}
.mui-ac-box input:disabled {border-color:rgba(118,118,118,.3)}
.mui-ac:not([data-agent-tones=reference] *) {
 --ac-text:var(--mui-muted);--ac-muted:var(--mui-muted);--ac-line:var(--mui-border);--ac-bg:var(--mui-panel);
 --ac-med-ink:var(--mui-amber);--ac-med-bg:var(--mui-amber-soft);--ac-low-ink:var(--mui-muted);
 --ac-ink:var(--mui-text);--ac-timer-low:var(--mui-amber);--ac-primary:var(--mui-primary);
 --ac-primary-ink:var(--mui-primary-text);--ac-primary-kbd-ink:var(--mui-primary-text);
}
`;
