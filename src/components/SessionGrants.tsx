import {
  useState,
  useRef,
  useId,
  useEffect,
  useLayoutEffect,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { ComponentStyles, useHydratedReducedMotion, usePendingAction } from "./shared";

export type PermissionScope = "once" | "timed" | "always";
export type PermissionDecision = { allow: boolean; scope: PermissionScope; at: number; until?: number };
export interface PermissionRequestProps {
  requestId?: string;
  agent: { name: string; avatar?: ReactNode };
  action: string;
  target?: string;
  toolIcon?: ReactNode;
  risk?: "safe" | "risky" | "destructive";
  reason?: string;
  preview?: readonly { id: string; label: string; meta?: ReactNode; icon?: ReactNode }[];
  previewTitle?: string;
  previewLimit?: number;
  scopes?: readonly PermissionScope[];
  scope?: PermissionScope;
  defaultScope?: PermissionScope;
  /** Duration of timed access in minutes. Defaults to 60. */
  duration?: number;
  onScopeChange?: (scope: PermissionScope) => void;
  decision?: PermissionDecision | null;
  defaultDecision?: PermissionDecision | null;
  /**
   * Return true, "accepted" or a promise that resolves to confirm. Return false, "rejected" or throw
   * to allow a retry. After "unknown", or a synchronous callback that returns nothing, the request
   * waits for a new `decision`.
   */
  onDecisionChange?: (decision: PermissionDecision | null) => unknown;
  /** Epoch milliseconds. Omit to follow the system clock. */
  now?: number;
  locale?: "zh" | "en";
  className?: string;
}

function clock(ms: number, zh: boolean) {
  return new Date(ms).toLocaleTimeString(zh ? "zh-CN" : "en-US", { hour: "2-digit", minute: "2-digit" });
}

function ResultIcon({ kind }: { kind: "allowed" | "denied" | "expired" }) {
  return (
    <span className="msc-result-icon">
      {kind === "allowed" ? <AllowedIcon /> : kind === "expired" ? <ExpiredIcon /> : <DeniedIcon />}
    </span>
  );
}

export function PermissionRequest(props: PermissionRequestProps) {
  return (
    <Request
      key={props.requestId ?? JSON.stringify([props.agent.name, props.action, props.target, props.risk])}
      {...props}
    />
  );
}

function Request(props: PermissionRequestProps) {
  const {
    risk = "risky",
    agent,
    action,
    target,
    reason,
    toolIcon,
    preview = [],
    previewLimit = 3,
    now,
    onDecisionChange,
  } = props;
  const zh = props.locale === "zh";
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useHydratedReducedMotion();
  const [choice, setChoice] = useState<PermissionScope>(props.defaultScope ?? "once");
  const [saved, setSaved] = useState(props.defaultDecision ?? null);
  const decision = props.decision === undefined ? saved : props.decision;
  const pending = decision == null;
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<number>();
  const { run, busy, failed, waiting } = usePendingAction({ until: pending });
  const held = busy || waiting;
  const duration =
    props.duration && Number.isFinite(props.duration) && props.duration > 0 ? props.duration : 60;
  const period = duration * 60000;
  const allowed: PermissionScope[] = ["once", "timed", "always"];
  const scopes = Array.from(new Set(props.scopes ?? allowed)).filter(
    (s) => allowed.includes(s) && !(risk === "destructive" && s === "always"),
  );
  if (!scopes.length) scopes.push("once");
  const preferred = props.scope ?? choice;
  const scope = scopes.includes(preferred) ? preferred : scopes[0];
  const timed = decision?.allow && decision.scope === "timed";
  const until = timed ? decision.until : undefined;
  const time = now ?? current ?? decision?.at ?? 0;
  const left = until === undefined ? 0 : Math.max(0, until - time);
  const expired = timed && (!left || !Number.isFinite(left));
  const kind = expired ? "expired" : decision?.allow ? "allowed" : "denied";
  const minutes = Math.ceil(left / 60000);
  const limit = Math.max(1, Math.floor(previewLimit));
  const howLong =
    duration % 60 === 0
      ? zh
        ? duration / 60 + " 小时"
        : duration / 60 + (duration === 60 ? " hour" : " hours")
      : duration + (zh ? " 分钟" : " min");
  const labels = { once: zh ? "仅本次" : "Just once", timed: howLong, always: zh ? "始终允许" : "Always" };
  const allowText = {
    once: zh ? "允许一次" : "Allow once",
    timed: zh ? "允许 " + howLong : "Allow for " + howLong,
    always: zh ? "始终允许" : "Always allow",
  };
  const head = expired
    ? zh
      ? "授权已过期"
      : "Access expired"
    : !decision?.allow
      ? zh
        ? "已拒绝"
        : "Denied"
      : decision.scope === "once"
        ? zh
          ? "已允许一次"
          : "Allowed once"
        : timed
          ? zh
            ? "已允许 " + howLong
            : "Allowed for " + howLong
          : zh
            ? "已始终允许"
            : "Always allowed";
  const remaining =
    minutes % 60 === 0 ? minutes / 60 + (zh ? " 小时" : " h") : minutes + (zh ? " 分钟" : " min");
  const note = !decision
    ? ""
    : expired
      ? zh
        ? agent.name + " 将重新申请"
        : agent.name + " will ask again"
      : !decision.allow
        ? zh
          ? agent.name + " 已收到通知，不会执行"
          : agent.name + " was told and won't do it"
        : timed
          ? zh
            ? "剩余 " + remaining + " · 至 " + clock(until!, zh)
            : remaining + " left · until " + clock(until!, zh)
          : decision.scope === "once"
            ? zh
              ? clock(decision.at, true) + " · 仅本次有效"
              : "At " + clock(decision.at, false) + " · it won't carry over"
            : zh
              ? agent.name + " 将不再询问"
              : agent.name + " won't ask for this again";
  const revoke = decision?.allow && decision.scope !== "once";
  const previousHeight = useRef(0);
  const motion = useRef<Animation | null>(null);
  // Measure CSS pixels before and after the change, independently of demo zoom.
  useLayoutEffect(() => {
    const node = panel.current!;
    motion.current?.cancel();
    const before = previousHeight.current,
      after = node.offsetHeight;
    previousHeight.current = after;
    if (before && before !== after && !reduced && node.animate) {
      motion.current = node.animate([{ height: before + "px" }, { height: after + "px" }], {
        duration: 380,
        easing: "cubic-bezier(.4,0,.2,1)",
      });
    }
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (motion.current?.playState !== "running") previousHeight.current = node.offsetHeight;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [pending, open, reduced, failed, waiting]);
  useEffect(() => {
    if (now !== undefined || until === undefined || !Number.isFinite(until)) return;
    let timer: number;
    function update() {
      const next = Date.now();
      setCurrent(next);
      if (next < until!) timer = window.setTimeout(update, Math.min(1000, until! - next));
    }
    update();
    return () => clearTimeout(timer);
  }, [until, now]);
  function select(value: PermissionScope) {
    if (held || value === scope) return;
    setChoice(value);
    props.onScopeChange?.(value);
  }
  function submit(allow: boolean | null) {
    if (held) return;
    const at = now ?? Date.now();
    const result =
      allow === null
        ? null
        : { allow, scope, at, ...(allow && scope === "timed" ? { until: at + period } : {}) };
    void run(
      () => (onDecisionChange ? onDecisionChange(result) : true),
      () => {
        setSaved(result);
        setOpen(false);
      },
    );
  }
  function keydown(e: KeyboardEvent<HTMLDivElement>) {
    if (
      !pending ||
      held ||
      e.defaultPrevented ||
      e.repeat ||
      e.nativeEvent.isComposing ||
      !(e.target instanceof HTMLElement) ||
      e.target.closest(".msc") !== e.currentTarget ||
      e.target.closest("input,textarea,select,[contenteditable=true]")
    )
      return;
    if (e.key === "Escape") {
      e.preventDefault();
      submit(false);
    } else if (e.key === "Enter" && !e.target.closest("button")) {
      e.preventDefault();
      submit(true);
    } else if (
      e.target.getAttribute("role") === "radio" &&
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)
    ) {
      e.preventDefault();
      const step = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
      const i =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? scopes.length - 1
            : (scopes.indexOf(scope) + scopes.length + step) % scopes.length;
      select(scopes[i]);
      panel.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[i]?.focus();
    }
  }
  return (
    <div
      className={"msc mui-anim " + (props.className ?? "")}
      data-risk={risk}
      data-state={pending ? "pending" : kind}
      data-waiting={waiting || undefined}
      onKeyDown={keydown}
    >
      <ComponentStyles name="SessionGrants" css={css} />
      <div
        ref={panel}
        className="msc-card"
        role={pending ? "dialog" : undefined}
        aria-labelledby={pending ? id + "-title" : undefined}
        aria-describedby={pending && reason ? id + "-why" : undefined}
        aria-busy={busy || undefined}
      >
        {pending ? (
          <div key="ask" className="msc-ask">
            <div className="msc-body">
              <header className="msc-head">
                <span className="msc-avatar" data-logo={agent.avatar ? "" : undefined}>
                  {agent.avatar ?? agent.name.slice(0, 2)}
                </span>
                <span className="msc-heading">
                  <span className="msc-title" id={id + "-title"}>
                    <b dir="auto">{agent.name}</b>
                    {zh ? " 请求 " : " wants to "}
                    <b dir="auto">{action}</b>
                  </span>
                  {target && (
                    <span className="msc-sub" title={target}>
                      {toolIcon && <span className="msc-tool">{toolIcon}</span>}
                      <span className="msc-sub-text" dir="auto">
                        {target}
                      </span>
                    </span>
                  )}
                </span>
                {risk !== "safe" && (
                  <span className="msc-risk" data-risk={risk}>
                    {risk === "destructive" ? <DestructiveIcon /> : <RiskIcon />}
                    {risk === "destructive" ? (zh ? "破坏性" : "Destructive") : zh ? "有风险" : "Risky"}
                  </span>
                )}
              </header>
              {reason && (
                <p className="msc-why" id={id + "-why"} dir="auto">
                  {reason}
                </p>
              )}
              {preview.length > 0 && (
                <section
                  className="msc-preview"
                  aria-labelledby={id + "-what"}
                  data-open={open ? "" : undefined}
                >
                  <h4 className="msc-label" id={id + "-what"}>
                    <span className="msc-label-text" dir="auto">
                      {props.previewTitle ?? (zh ? "操作内容" : "What will happen")}
                    </span>
                    <span className="msc-count">{preview.length}</span>
                  </h4>
                  <ul className="msc-list">
                    {preview.slice(0, open ? undefined : limit).map((item, i) => (
                      <li
                        key={item.id}
                        className="msc-item"
                        style={{ animationDelay: Math.min(i, 12) * 40 + "ms" }}
                      >
                        {item.icon && <span className="msc-item-icon">{item.icon}</span>}
                        <span className="msc-item-label" dir="auto" title={item.label}>
                          {item.label}
                        </span>
                        {item.meta != null && <span className="msc-item-meta">{item.meta}</span>}
                      </li>
                    ))}
                  </ul>
                  {preview.length > limit && (
                    <button
                      type="button"
                      className="msc-more"
                      aria-expanded={open}
                      disabled={busy}
                      onClick={() => setOpen(!open)}
                    >
                      {open
                        ? zh
                          ? "收起"
                          : "Show less"
                        : zh
                          ? "另有 " + (preview.length - limit) + " 项"
                          : preview.length - limit + " more"}
                    </button>
                  )}
                </section>
              )}
            </div>
            <div className="msc-answer">
              {scopes.length > 1 && (
                <div className="msc-scopes" role="radiogroup" aria-label={zh ? "授权期限" : "How long"}>
                  {scopes.map((s) => (
                    <button
                      type="button"
                      key={s}
                      role="radio"
                      aria-checked={scope === s}
                      className="msc-scope"
                      data-scope={s}
                      tabIndex={scope === s ? 0 : -1}
                      aria-disabled={held || undefined}
                      onClick={() => select(s)}
                    >
                      {labels[s]}
                    </button>
                  ))}
                </div>
              )}
              {risk === "destructive" && (
                <span className="msc-hint">
                  {zh ? "破坏性操作无法设置为始终允许" : "Destructive actions can't be allowed for always"}
                </span>
              )}
              <div className="msc-buttons">
                <button
                  type="button"
                  className="msc-btn"
                  onClick={() => submit(false)}
                  aria-disabled={held || undefined}
                  aria-keyshortcuts="Escape"
                >
                  {zh ? "拒绝" : "Deny"}
                  <kbd className="msc-kbd" aria-hidden="true">
                    Esc
                  </kbd>
                </button>
                <button
                  type="button"
                  className="msc-btn msc-btn--primary"
                  onClick={() => submit(true)}
                  aria-disabled={held || undefined}
                >
                  <span key={scope} className="msc-btn-label">
                    {allowText[scope]}
                  </span>
                  <kbd className="msc-kbd" aria-hidden="true">
                    ↵
                  </kbd>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div key="result" className="msc-result" data-kind={kind} role="status">
            <ResultIcon kind={kind} />
            <span className="msc-result-text">
              <span className="msc-result-head" title={head + " · " + action}>
                {head}
                <span className="msc-result-action">
                  {" · "}
                  <span dir="auto">{action}</span>
                </span>
              </span>
              <span className="msc-result-note" title={note}>
                {note}
              </span>
            </span>
            <button
              type="button"
              className="msc-ghost"
              onClick={() => submit(null)}
              aria-disabled={held || undefined}
            >
              {expired
                ? zh
                  ? "重新申请"
                  : "Ask again"
                : revoke
                  ? zh
                    ? "撤销"
                    : "Revoke"
                  : zh
                    ? "更改"
                    : "Change"}
            </button>
            {timed && !expired && (
              <span className="msc-drain" aria-hidden="true">
                <span style={{ transform: "scaleX(" + Math.min(1, left / period) + ")" }} />
              </span>
            )}
          </div>
        )}
        {waiting && (
          <p role="status" className="msc-error msc-waiting">
            {zh ? "等待确认…" : "Awaiting confirmation…"}
          </p>
        )}
        {failed && (
          <p role="alert" className="msc-error">
            {zh ? "操作失败，请重试。" : "Action failed. Please try again."}
          </p>
        )}
      </div>
    </div>
  );
}

/** A display-only projection. Never pass secrets or authorization tokens. */
export interface SessionGrant {
  id: string;
  grantKey: string;
  label: string;
  tool?: string;
  createdAt?: string;
  threadId?: string;
  sessionId?: string;
}
export interface SessionGrantsProps {
  grants: readonly SessionGrant[];
  threadId?: string;
  locale?: "zh" | "en";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Only confirmed revocations hide a row: return true, "accepted" or a promise that resolves.
   * After anything else, including a synchronous callback that returns nothing, the grant stays
   * listed with a retry until the host removes it from `grants`.
   */
  onRevoke?: (grantKey: string) => unknown;
  onChanged?: () => void;
  className?: string;
}
export function SessionGrants(props: SessionGrantsProps) {
  return <GrantList key={props.threadId} {...props} />;
}

function identity(grant: SessionGrant) {
  return JSON.stringify([grant.id, grant.grantKey]);
}

function GrantList({
  grants,
  threadId,
  locale,
  open,
  defaultOpen = false,
  onOpenChange,
  onRevoke,
  onChanged,
  className,
}: SessionGrantsProps) {
  const zh = locale === "zh";
  const id = useId();
  const summary = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [visible, toggle] = useState(defaultOpen);
  const expanded = open ?? visible;
  const [target, select] = useState<string>();
  const [removed, hide] = useState<string[]>([]);
  const { run, busy, failed, waiting } = usePendingAction({ until: target });
  const rows = grants.filter(
    (g) => (!threadId || !g.threadId || g.threadId === threadId) && !removed.includes(identity(g)),
  );
  // Keep successful removals hidden until the host refreshes the list.
  useEffect(() => {
    if (!removed.length) return;
    const incoming = new Set(grants.map(identity));
    const stale = removed.filter((key) => incoming.has(key));
    if (stale.length !== removed.length) hide(stale);
  }, [grants, removed]);
  const active = rows.some((g) => identity(g) === target);
  useEffect(() => {
    if (busy || (active && expanded && onRevoke)) return;
    // Removing the focused row drops focus on the page. Return it to the list heading.
    if (target && !active && document.activeElement === document.body) restore.current = target;
    select(undefined);
  }, [active, busy, expanded, onRevoke, target]);
  const [errorKey, setError] = useState<string>();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const restore = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    if (!expanded || busy) return;
    if (restore.current) {
      (buttons.current.get(restore.current) ?? summary.current)?.focus({ preventScroll: true });
      restore.current = undefined;
    }
  }, [expanded, busy, target]);
  function cancel() {
    if (busy) return;
    restore.current = target;
    select(undefined);
    setError(undefined);
  }
  function revoke(grant: SessionGrant) {
    if (!onRevoke || busy || identity(grant) !== target) return;
    const key = identity(grant);
    setError(key);
    void run(
      async () => {
        const answer = onRevoke(grant.grantKey);
        if (answer === undefined) return "unknown";
        const result = await answer;
        if (
          result &&
          typeof result === "object" &&
          (("ok" in result && result.ok === false) || ("revoked" in result && result.revoked === false))
        )
          return false;
        return result;
      },
      () => {
        if (list.current?.contains(document.activeElement)) summary.current?.focus({ preventScroll: true });
        hide((prev) => [...prev, key]);
        select(undefined);
        setError(undefined);
        onChanged?.();
      },
    );
  }
  if (!rows.length) return null;
  return (
    <section className={"msc msc-grants mui-anim " + (className ?? "")} aria-labelledby={id + "-title"}>
      <ComponentStyles name="SessionGrants" css={css} />
      <div className="msc-card">
        <button
          type="button"
          id={id + "-title"}
          className="msc-summary"
          ref={summary}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => {
            toggle(!expanded);
            onOpenChange?.(!expanded);
          }}
        >
          {zh ? "本会话已授权" : "Session grants"}
          <span className="msc-count">{rows.length}</span>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="msc-fold" data-open={expanded} inert={!expanded} id={id}>
          <ul
            ref={list}
            onKeyDown={(e) => {
              if (e.key === "Escape" && target && !busy) {
                e.preventDefault();
                e.stopPropagation();
                cancel();
              }
            }}
          >
            {rows.map((g) => {
              const key = identity(g);
              const selected = key === target;
              const error = selected && failed && errorKey === key;
              const unconfirmed = selected && waiting;
              const label = g.label || g.tool || g.grantKey;
              const action = selected
                ? busy
                  ? zh
                    ? "撤销中…"
                    : "Revoking…"
                  : error || unconfirmed
                    ? zh
                      ? "重试"
                      : "Retry"
                    : zh
                      ? "确认撤销"
                      : "Confirm revoke"
                : zh
                  ? "撤销"
                  : "Revoke";
              return (
                <li
                  className="msc-result"
                  key={key}
                  data-kind="allowed"
                  aria-busy={(selected && busy) || undefined}
                >
                  <ResultIcon kind="allowed" />
                  <span className="msc-result-text">
                    <span className="msc-result-head" dir="auto">
                      {label}
                    </span>
                    <code className="msc-result-note" dir="ltr">
                      {g.grantKey}
                    </code>
                    {unconfirmed && (
                      <span role="status" className="msc-error msc-waiting">
                        {zh ? "尚未确认，授权可能仍有效。" : "Not confirmed. Access may still be active."}
                      </span>
                    )}
                    {error && (
                      <span role="alert" className="msc-error">
                        {zh ? "撤销失败，授权仍保留。" : "Revoke failed. Access is unchanged."}
                      </span>
                    )}
                  </span>
                  {onRevoke && (
                    <span className="msc-actions">
                      {selected && !busy && (
                        <button type="button" className="msc-ghost" onClick={cancel}>
                          {zh ? "取消" : "Cancel"}
                        </button>
                      )}
                      <button
                        type="button"
                        ref={(node) => {
                          if (node) buttons.current.set(key, node);
                          else buttons.current.delete(key);
                        }}
                        className="msc-ghost"
                        data-confirm={selected || undefined}
                        aria-label={action + " · " + label}
                        aria-disabled={busy || undefined}
                        disabled={busy && !selected}
                        onClick={() => {
                          if (busy) return;
                          if (selected) revoke(g);
                          else {
                            select(key);
                            setError(undefined);
                          }
                        }}
                      >
                        {action}
                      </button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Outline icons: Hugeicons Free (MIT, © Hugeicons, hugeicons.com).
function RiskIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12 9V13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function DestructiveIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5.92089 5.92089C8.15836 3.68342 9.2771 2.56468 10.5857 2.19562C11.5105 1.93479 12.4895 1.93479 13.4143 2.19562C14.7229 2.56468 15.8416 3.68342 18.0791 5.92089C20.3166 8.15836 21.4353 9.2771 21.8044 10.5857C22.0652 11.5105 22.0652 12.4895 21.8044 13.4143C21.4353 14.7229 20.3166 15.8416 18.0791 18.0791C15.8416 20.3166 14.7229 21.4353 13.4143 21.8044C12.4895 22.0652 11.5105 22.0652 10.5857 21.8044C9.2771 21.4353 8.15836 20.3166 5.92089 18.0791C3.68342 15.8416 2.56468 14.7229 2.19562 13.4143C1.93479 12.4895 1.93479 11.5105 2.19562 10.5857C2.56468 9.2771 3.68342 8.15836 5.92089 5.92089Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12 8V12"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function AllowedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      ></path>
      <path
        d="M8 12.5L10.5 15L16 9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function DeniedIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      ></path>
      <path
        d="M14.9994 15L9 9M9.00064 15L15 9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function ExpiredIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12 8V12L14 14"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
const css = `
.msc {
  --msc-card: #ffffff;
  --msc-strong: #000000;
  --msc-ink: rgba(0, 0, 0, 0.88);
  --msc-text: rgba(0, 0, 0, 0.61);
  --msc-muted: rgba(0, 0, 0, 0.45);
  --msc-faint: rgba(0, 0, 0, 0.27);
  --msc-icon: rgba(0, 0, 0, 0.447);
  --msc-line: rgba(0, 0, 0, 0.06);
  --msc-wash: rgba(0, 0, 0, 0.03);
  --msc-fill: rgba(0, 0, 0, 0.06);
  --msc-accent: rgba(0, 96, 226, 0.765);
  --msc-ok-bg: #00a43319;
  --msc-ok-fg: #007d2ee0;
  --msc-warn-bg: #ff9c0029;
  --msc-warn-fg: #b25e00;
  --msc-danger-bg: #f52b0018;
  --msc-danger-fg: #d72400da;
  --msc-primary: #171717;
  --msc-on-primary: #ffffff;
  --msc-focus: rgba(0, 96, 226, 0.7);
  --msc-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --msc-ease: cubic-bezier(0.32, 0.72, 0.24, 1); position: relative; box-sizing: border-box; width: 100%; max-width: 400px; container-type: inline-size; font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; font-weight: 400; line-height: 20px; color: var(--msc-text); text-align: left; -webkit-font-smoothing: antialiased; }
.msc *, .msc ::before, .msc ::after { box-sizing: border-box; }
:where(.msc) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.msc button:focus-visible { outline: 2px solid var(--msc-focus); outline-offset: 2px; }
.msc ul { margin: 0; padding: 0; list-style: none; }
.msc h4, .msc p { margin: 0; }
.msc svg { display: block; flex: 0 0 auto; }
.msc-card { overflow: hidden; border-radius: 10px; background: var(--msc-card); box-shadow: var(--msc-shadow); }
.msc-card:focus-within { outline: none; }
.msc-ask { animation: msc-in 260ms var(--msc-ease) both; }
.msc-head { display: flex; align-items: center; gap: 10px; padding: 14px 14px 0 16px; }
.msc-avatar { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--msc-card); box-shadow: var(--msc-shadow); font-size: 11px; font-weight: 500; color: var(--msc-text); overflow: hidden; }
.msc-avatar[data-logo] > svg { width: 16px; height: 16px; }
.msc-heading { display: grid; flex: 1 1 0%; grid-template-columns: minmax(0, 1fr); min-width: 0; }
.msc-title { color: var(--msc-text); overflow-wrap: anywhere; }
.msc-title b { font-weight: 500; color: var(--msc-strong); }
.msc-sub { display: flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; font-size: 12px; line-height: 16px; color: var(--msc-muted); white-space: nowrap; text-overflow: ellipsis; }
.msc-tool { display: grid; flex: 0 0 auto; place-items: center; width: 12px; height: 12px; overflow: hidden; }
.msc-sub-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.msc-tool > img { width: 12px; height: 12px; object-fit: contain; }
.msc-avatar > img { width: 16px; height: 16px; object-fit: contain; }
.msc-item-icon > img { width: 16px; height: 16px; object-fit: contain; }
.msc-tool > svg { width: 12px; height: 12px; }
.msc-risk { display: inline-flex; flex: 0 0 auto; align-self: start; align-items: center; gap: 3px; height: 18px; margin-top: 1px; padding: 0 6px 0 4px; border-radius: 4px; background: var(--msc-warn-bg); font-size: 11px; font-weight: 500; line-height: 16px; color: var(--msc-warn-fg); }
.msc-risk[data-risk="destructive"] { background: var(--msc-danger-bg); color: var(--msc-danger-fg); }
.msc-why { padding-left: 10px; border-left: 2px solid var(--msc-fill); font-size: 12px; line-height: 18px; color: var(--msc-text); white-space: pre-line; overflow-wrap: anywhere; margin: 12px 16px 0 54px !important; }
.msc-preview { margin-top: 14px; padding: 12px 10px 4px; border-top: 0.5px solid var(--msc-line); }
.msc-label { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 400; line-height: 16px; color: var(--msc-muted); margin: 0 6px 4px !important; }
.msc-count { display: grid; flex: 0 0 auto; place-items: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 4px; background: var(--msc-card); box-shadow: var(--msc-shadow); font-size: 10px; font-weight: 500; line-height: 16px; color: var(--msc-text); font-variant-numeric: tabular-nums; }
.msc-label-text { min-width: 0; overflow-wrap: anywhere; }
.msc-preview[data-open] .msc-list { max-height: 320px; overflow-y: auto; overscroll-behavior: contain; }
.msc-list { display: grid; grid-template-columns: minmax(0, 1fr); }
.msc-item { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 0 6px; border-radius: 6px; animation: msc-in 260ms var(--msc-ease) both; }
.msc-item-icon { display: grid; flex: 0 0 auto; place-items: center; width: 16px; height: 16px; color: var(--msc-icon); overflow: hidden; }
.msc-item-icon > svg { width: 16px; height: 16px; }
.msc-item-label { flex: 1 1 0%; min-width: 0; overflow: hidden; color: var(--msc-ink); white-space: nowrap; text-overflow: ellipsis; }
.msc-item-meta { flex: 0 0 auto; font-size: 12px; color: var(--msc-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.msc-more { margin: 0 0 4px 32px; padding: 2px 0; font-size: 12px; line-height: 16px; color: var(--msc-muted); transition: color 160ms; }
.msc-more:hover { color: var(--msc-ink); }
.msc-answer { display: grid; gap: 12px; padding: 12px 16px 16px; border-top: 0.5px solid var(--msc-line); }
.msc-body:not(:has(.msc-preview)) { padding-bottom: 14px; }
.msc-scopes { display: flex; gap: 8px; }
.msc-scope { flex: 1 1 0%; padding: 3px 8px; border-radius: 6px; background: var(--msc-fill); font-size: 12px; font-weight: 500; line-height: 18px; color: var(--msc-text); white-space: nowrap; transition: color 180ms, background-color 180ms, box-shadow 180ms; text-align: center !important; }
.msc-scope[aria-checked="true"] { background: var(--msc-card); box-shadow: var(--msc-shadow); color: var(--msc-strong); }
.msc-scope[aria-checked="false"]:hover { background: rgba(0, 0, 0, 0.08); color: var(--msc-ink); }
.msc-hint { margin-top: -6px; font-size: 11px; line-height: 16px; color: var(--msc-muted); }
.msc-buttons { display: flex; justify-content: flex-end; gap: 8px; }
.msc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border-radius: 6px; background: var(--msc-card); box-shadow: var(--msc-shadow); font-size: 13px; font-weight: 500; color: var(--msc-ink); white-space: nowrap; transition: background-color 160ms, transform 120ms; }
.msc-btn:hover { background: var(--msc-wash); }
.msc-btn:active { transform: scale(0.98); }
.msc-btn--primary { background: var(--msc-primary); box-shadow: none; color: var(--msc-on-primary); }
.msc-btn--primary:hover { background: var(--msc-primary); opacity: 0.88; }
.msc[data-risk="destructive"] .msc-btn--primary { background: var(--msc-danger-fg); }
.msc-btn-label { animation: msc-swap 220ms var(--msc-ease) both; }
.msc-kbd { display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 4px; background: var(--msc-fill); font-family: inherit; font-size: 10px; font-weight: 500; line-height: 16px; color: var(--msc-muted); }
.msc-btn--primary .msc-kbd { background: rgba(255, 255, 255, 0.16); color: rgba(255, 255, 255, 0.72); }
.msc-result { position: relative; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 10px 10px 16px; animation: msc-in 300ms var(--msc-ease) both; }
.msc-result-icon { display: grid; flex: 0 0 auto; place-items: center; width: 16px; height: 16px; animation: msc-pop 360ms var(--msc-ease) both; }
.msc-result[data-kind="allowed"] .msc-result-icon { color: var(--msc-ok-fg); }
.msc-result[data-kind="denied"] .msc-result-icon { color: var(--msc-danger-fg); }
.msc-result[data-kind="expired"] .msc-result-icon { color: var(--msc-muted); }
.msc-result-text { display: grid; flex: 1 1 0%; min-width: 0; }
.msc-result-head { overflow: hidden; font-weight: 500; color: var(--msc-strong); white-space: nowrap; text-overflow: ellipsis; }
.msc-result-action { font-weight: 400; color: var(--msc-muted); }
.msc-result-note { overflow: hidden; font-size: 12px; line-height: 16px; color: var(--msc-muted); white-space: nowrap; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.msc-ghost { flex: 0 0 auto; height: 28px; padding: 0 10px; border-radius: 6px; font-size: 12px; font-weight: 500; color: var(--msc-text); transition: background-color 160ms, color 160ms; }
.msc-ghost:hover { background: var(--msc-fill); color: var(--msc-ink); }
.msc-drain { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; background: var(--msc-wash); }
.msc-drain > span { display: block; height: 100%; background: var(--msc-ok-fg); opacity: 0.7; transform-origin: left center; transition: transform 900ms linear; }
@keyframes msc-in {
  0% { opacity: 0; transform: translateY(3px); }
}
@keyframes msc-swap {
  0% { opacity: 0; transform: translateY(2px); }
}
@keyframes msc-pop {
  0% { opacity: 0; transform: scale(0.5); }
  60% { opacity: 1; transform: scale(1.12); }
}
@container (max-width: 340px) {
  .msc-why { margin-left: 16px !important; }
  .msc-scopes { gap: 4px; }
  .msc-scope { padding: 4px; }
  .msc-buttons > .msc-btn { flex: 1 1 0%; }
  .msc-kbd { display: none; }
}
@media (hover: none) {
  .msc-kbd { display: none; }
}
@media (pointer: coarse) {
  .msc-scope { padding: 8px 10px; }
  .msc-btn, .msc-ghost { height: 40px; }
  .msc-btn { padding: 0 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .msc *, .msc ::before, .msc ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .msc-scope[aria-checked="false"]:hover { background: rgba(255, 255, 255, 0.11); }
:where(.dark, [data-theme="dark"]) .msc-btn--primary .msc-kbd { background: rgba(0, 0, 0, 0.1); color: rgba(0, 0, 0, 0.55); }
:where(.dark, [data-theme="dark"]) .msc[data-risk="destructive"] .msc-btn--primary { background: #f04438; color: rgb(255, 255, 255); }
:where(.dark, [data-theme="dark"]) .msc[data-risk="destructive"] .msc-btn--primary .msc-kbd { background: rgba(255, 255, 255, 0.18); color: rgba(255, 255, 255, 0.75); }
:where(.dark, [data-theme="dark"]) .msc {
  --msc-card: #1c1c1f;
  --msc-strong: #ffffff;
  --msc-ink: rgba(255, 255, 255, 0.9);
  --msc-text: rgba(255, 255, 255, 0.62);
  --msc-muted: rgba(255, 255, 255, 0.45);
  --msc-faint: rgba(255, 255, 255, 0.28);
  --msc-icon: rgba(255, 255, 255, 0.5);
  --msc-line: rgba(255, 255, 255, 0.08);
  --msc-wash: rgba(255, 255, 255, 0.04);
  --msc-fill: rgba(255, 255, 255, 0.08);
  --msc-accent: #4fb0fe;
  --msc-ok-bg: #00f04a1f;
  --msc-ok-fg: #5fc88a;
  --msc-warn-bg: #fb6a0025;
  --msc-warn-fg: #ffb35c;
  --msc-danger-bg: #ff35232b;
  --msc-danger-fg: #ff8a7a;
  --msc-primary: #ededed;
  --msc-on-primary: #111113;
  --msc-focus: rgba(77, 141, 255, 0.8);
  --msc-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); }
.msc:not([data-agent-tones=reference] *) {
 --msc-text:var(--mui-muted);--msc-muted:var(--mui-muted);--msc-line:var(--mui-border);
 --msc-warn-fg:var(--mui-amber);--msc-warn-bg:var(--mui-amber-soft);--msc-ok-fg:var(--mui-green-text);
 --msc-danger-fg:var(--mui-red);--msc-danger-bg:var(--mui-red-soft)
}
.msc-grants{max-width:480px;--msc-muted:var(--mui-muted)}
.msc-grants .msc-result-note{background:none;padding:0;border:0}
.msc-summary{display:flex;width:100%;align-items:center;gap:6px;min-height:42px;padding:10px 16px;font-weight:500;color:var(--msc-strong)}
.msc-summary:hover{background:var(--msc-wash)}
.msc .msc-summary:focus-visible{outline-offset:-3px;border-radius:10px}
.msc-summary svg{margin-left:auto;color:var(--msc-text);transition:transform 220ms var(--msc-ease)}
.msc-summary[aria-expanded=true] svg{transform:rotate(180deg)}
.msc-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows 380ms cubic-bezier(.4,0,.2,1)}
.msc-fold[data-open=true]{grid-template-rows:1fr}
.msc-fold>ul{overflow:hidden;min-height:0}
.msc-grants .msc-result{border-top:0.5px solid var(--msc-line)}
.msc-grants .msc-result-head,.msc-grants .msc-result-note{white-space:normal;overflow-wrap:anywhere}
.msc-grants .msc-result-note{font-family:var(--mui-mono);font-size:11px}
.msc-actions{display:flex;align-items:center;gap:2px}
.msc-actions [data-confirm]{color:var(--msc-danger-fg);background:var(--msc-danger-bg)}
.msc-actions [aria-disabled=true]{cursor:wait}
.msc-actions button:disabled{opacity:.55}
.msc .msc-error{font:400 12px/18px var(--mui-font);color:var(--mui-red)}
.msc .msc-waiting{color:var(--mui-muted)}
.msc[data-waiting] :is(.msc-answer,.msc-ghost){opacity:.5}
.msc p.msc-error{padding:0 16px 12px}
@container (max-width:380px){
 .msc-grants .msc-result{flex-wrap:wrap}
 .msc-grants .msc-result-text{flex-basis:calc(100% - 26px)}
 .msc-actions{margin-left:auto}
}
`;
