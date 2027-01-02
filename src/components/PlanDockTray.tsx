import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ComponentStyles } from "./shared";

export interface DockTask {
  id: string;
  title: string;
  step: string;
  state: "running" | "paused" | "needs-you" | "done";
  done: number;
  total: number;
}
export interface DockPlanItem {
  id: string;
  ticketId?: string;
  attentionKind?: string;
  waitReason?: string;
  overallPhase?: string;
  mergeStatus?: string;
  verifyStatus?: string;
  blockedReason?: string;
}
export interface DockPlan {
  id: string;
  title: string;
  status: "draft" | "running" | "paused" | "partial_failed" | "completed" | "cancelled";
  progress?: {
    done: number;
    total: number;
    activePhase?: "review_running" | "verify_running";
    needsAcceptance?: boolean;
  };
  items: readonly DockPlanItem[];
}
export interface DockTicket {
  id: string;
  assignments?: readonly { seq: number; state: string }[];
}
export interface DockTarget {
  planId: string;
  itemId?: string;
  ticketId?: string;
}
type Command = (id: string, signal: AbortSignal) => void | Promise<void>;
interface CommonProps {
  locale?: "zh" | "en";
  className?: string;
  acting?: boolean;
  onPause?: Command;
  onResume?: Command;
}
export interface PlanTrayProps extends CommonProps {
  mode?: "plan";
  plan: DockPlan;
  tickets?: readonly DockTicket[];
  onOpenPlanPanel?: (target: DockTarget) => void;
  /** Optional composer slot. Its controls remain separate from the task buttons. */
  children?: ReactNode;
}
export interface TaskTrayProps extends CommonProps {
  mode: "tasks";
  tasks: readonly DockTask[];
  onOpen?: (id: string) => void;
  onOpenAll?: () => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
}
export type PlanDockTrayProps = PlanTrayProps | TaskTrayProps;

function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className={name === "down" || name === "right" ? "mpdt__chev" : undefined}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
function Progress({
  done,
  total,
  state,
}: {
  done: number;
  total: number;
  state: DockTask["state"] | "cancelled" | "draft" | "failed";
}) {
  const pct = state === "done" ? 1 : total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const tone =
    state === "paused" || state === "draft" || state === "cancelled"
      ? "muted"
      : state === "failed"
        ? "error"
        : state === "done"
          ? "blue"
          : state === "needs-you"
            ? "amber"
            : pct < 0.3
              ? "orange"
              : pct < 0.6
                ? "amber"
                : "teal";
  return (
    <svg
      className="mpdt__mark"
      viewBox="0 0 14 14"
      width="14"
      height="14"
      aria-hidden="true"
      style={{ color: "var(--mpdt-" + tone + ")" }}
    >
      <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle
        className="mpdt__pie"
        cx="7"
        cy="7"
        r="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        transform="rotate(-90 7 7)"
        style={{ strokeDasharray: [pct * Math.PI * 4, Math.PI * 4].join(", ") }}
      />
    </svg>
  );
}
function Swap({ name, value }: { name: string; value: string }) {
  const [entry, change] = useState<{ text: string; old?: string; fresh?: boolean }>({ text: value });
  if (entry.text !== value) change({ text: value, old: entry.text, fresh: true });
  useEffect(() => {
    if (entry.old === undefined) return;
    const timer = setTimeout(() => change({ ...entry, old: undefined }), 360);
    return () => clearTimeout(timer);
  }, [entry]);
  return (
    <span className={"mpdt__swap mpdt__" + name}>
      <span key={entry.text} data-fresh={entry.fresh} dir="auto" title={entry.text}>
        {entry.text}
      </span>
      {entry.old !== undefined && (
        <span key={entry.old} data-out="true" aria-hidden="true" dir="auto">
          {entry.old}
        </span>
      )}
    </span>
  );
}
function useDispatch(props: CommonProps, hasCurrent: (id: string, action: "pause" | "resume") => boolean) {
  const [pending, setPending] = useState<string>();
  const [failure, setFailure] = useState<{ id: string; action: "pause" | "resume"; message: string }>();
  const ref = useRef<{ id: string; action: "pause" | "resume"; controller: AbortController } | null>(null);
  const allowed = (id: string, action: "pause" | "resume") =>
    !!(action === "pause" ? props.onPause : props.onResume) && hasCurrent(id, action);
  useLayoutEffect(() => {
    const current = ref.current;
    if (current && !allowed(current.id, current.action)) {
      current.controller.abort();
      ref.current = null;
      setPending(undefined);
    }
    if (failure && !allowed(failure.id, failure.action)) setFailure(undefined);
  });
  useEffect(() => () => ref.current?.controller.abort(), []);
  async function send(id: string, action: "pause" | "resume") {
    const fn = action === "pause" ? props.onPause : props.onResume;
    if (!fn || props.acting || ref.current || !allowed(id, action)) return;
    const controller = new AbortController();
    ref.current = { id, action, controller };
    setFailure(undefined);
    setPending(id);
    try {
      await fn(id, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted)
        setFailure({
          id,
          action,
          message:
            error instanceof Error && error.message
              ? error.message
              : props.locale === "zh"
                ? "操作失败，请重试"
                : "Action failed. Try again.",
        });
    } finally {
      if (ref.current?.controller === controller) {
        ref.current = null;
        setPending(undefined);
      }
    }
  }
  return { send, locked: props.acting || pending !== undefined, error: failure?.message };
}

function TaskMenu(p: TaskTrayProps) {
  const { tasks, onOpen, onOpenAll } = p;
  const zh = p.locale === "zh";
  const id = useId();
  const [uncontrolled, setOpen] = useState(!!p.defaultOpen);
  const open = p.open ?? uncontrolled;
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const focusIndex = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [offset, position] = useState(0);
  useLayoutEffect(() => {
    const anchor = root.current,
      flyout = panel.current;
    if (!open || !anchor || !flyout) return;
    function measure() {
      if (!anchor || !flyout) return;
      // Use unscaled dimensions even while the entry animation is in progress.
      const rect = anchor.getBoundingClientRect();
      const width = flyout.offsetWidth;
      const rtl = getComputedStyle(anchor).direction === "rtl";
      const left = (p.align === "start") !== rtl ? rect.left : rect.right - width;
      const limit = document.documentElement.clientWidth - width - 16;
      position(Math.round(Math.max(16, Math.min(left, limit)) - left));
    }
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    observer?.observe(anchor);
    observer?.observe(flyout);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [open, p.align]);
  const [announcement, announce] = useState("");
  const previous = useRef(tasks);
  const { locked, send, error } = useDispatch(p, (id, action) =>
    tasks.some((t) => t.id === id && t.state === (action === "pause" ? "running" : "paused")),
  );
  useEffect(() => {
    const done = tasks.find(
      (t) => t.state === "done" && previous.current.some((x) => x.id === t.id && x.state !== "done"),
    );
    if (done) announce(done.title + (zh ? "已完成" : ": done"));
    previous.current = tasks;
  }, [tasks, zh]);
  const count = (state: DockTask["state"]) => tasks.filter((x) => x.state === state).length;
  const running = count("running"),
    needs = count("needs-you"),
    paused = count("paused");
  const label = zh ? "后台任务" : "Background tasks";
  const number = running || (!needs ? paused : 0);
  const word = running ? (zh ? "执行中" : "running") : zh ? "已暂停" : "paused";
  const wait = zh ? "待你处理" : needs === 1 ? "needs you" : "need you";
  const idle = zh ? "没有运行中的任务" : "No tasks running";
  const summary =
    [number && number + " " + word, needs && needs + " " + wait].filter(Boolean).join(", ") || idle;
  function toggle(next: boolean) {
    if (next === open) return;
    if (p.open === undefined) setOpen(next);
    p.onOpenChange?.(next);
  }
  function focusRow(index: number) {
    const rows = root.current?.querySelectorAll<HTMLButtonElement>(".mpdt__main");
    if (rows?.length) rows[(index + rows.length) % rows.length].focus();
    else root.current?.querySelector<HTMLElement>("[role=dialog]")?.focus();
  }
  useLayoutEffect(() => {
    if (open && focusIndex.current !== null) {
      focusRow(focusIndex.current);
      focusIndex.current = null;
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (root.current && !root.current.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  });
  function keys(e: KeyboardEvent) {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const k = e.key;
    if (k === "Escape" && open) {
      e.stopPropagation();
      e.preventDefault();
      toggle(false);
      trigger.current?.focus();
      return;
    }
    const fromTrigger = e.target === trigger.current;
    if (fromTrigger && (k === "Enter" || k === " ")) {
      e.preventDefault();
      if (!open) focusIndex.current = 0;
      toggle(!open);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(k) || (!open && !fromTrigger)) return;
    e.preventDefault();
    const row = (e.target as HTMLElement).closest("li");
    const index = row ? Array.from(row.parentElement!.children).indexOf(row) : -1;
    const next =
      k === "Home" ? 0 : k === "End" ? -1 : k === "ArrowDown" ? index + 1 : index < 0 ? -1 : index - 1;
    if (open) focusRow(next);
    else {
      focusIndex.current = next;
      toggle(true);
    }
  }
  return (
    <div
      ref={root}
      className={["mpdt", p.className].filter(Boolean).join(" ")}
      data-align={p.align ?? "end"}
      data-open={open || undefined}
      data-both={!!(number && needs) || undefined}
      data-long={summary.length > 26 || undefined}
      onKeyDown={keys}
    >
      <button
        ref={trigger}
        type="button"
        className="mpdt__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label + (zh ? "，" : ": ") + summary}
        onClick={() => toggle(!open)}
      >
        {number > 0 && (
          <span className="mpdt__part">
            <span className="mpdt__ring" data-idle={!running || undefined} aria-hidden="true" />
            <Swap name="n" value={String(number)} />
            <span className="mpdt__word">{word}</span>
          </span>
        )}
        {!!(number && needs) && (
          <span className="mpdt__sep" aria-hidden="true">
            ·
          </span>
        )}
        {needs > 0 && (
          <span className="mpdt__part">
            <span className="mpdt__dot" aria-hidden="true" />
            <Swap name="n" value={String(needs)} />
            <span className="mpdt__word">{wait}</span>
          </span>
        )}
        {!number && !needs && (
          <span className="mpdt__part">
            <span className="mpdt__ring" data-idle="true" aria-hidden="true" />
            {idle}
          </span>
        )}
        <Icon name="down" />
      </button>
      <div
        ref={panel}
        style={offset ? { translate: offset + "px" } : undefined}
        id={id}
        className="mpdt__panel"
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        hidden={!open}
      >
        <div className="mpdt__head">
          <span className="mpdt__label">{label}</span>
          <span className="mpdt__count">{tasks.length}</span>
        </div>
        <div className="mpdt__body">
          {tasks.length ? (
            <ul className="mpdt__list">
              {tasks.map((task) => {
                const { id, title, state, step, done, total } = task;
                const waiting = state === "needs-you",
                  finished = state === "done",
                  held = state === "paused";
                const badge = zh ? "待你处理" : "Needs you";
                const status = waiting
                  ? badge
                  : finished
                    ? zh
                      ? "已完成"
                      : "Done"
                    : held
                      ? zh
                        ? "已暂停"
                        : "Paused"
                      : zh
                        ? "执行中"
                        : "running";
                const action = held ? "resume" : "pause";
                const name = held ? (zh ? "恢复" : "Resume") : zh ? "暂停" : "Pause";
                return (
                  <li key={id} className="mpdt__row" data-state={state} data-id={id}>
                    <button
                      type="button"
                      className="mpdt__main"
                      aria-label={
                        zh
                          ? [title, status, !finished && step, done + "/" + total].filter(Boolean).join("，")
                          : title +
                            " – " +
                            status +
                            ". " +
                            (finished ? "" : step + ". ") +
                            done +
                            " of " +
                            total +
                            " steps"
                      }
                      onClick={() => onOpen?.(id)}
                    >
                      <Progress {...task} />
                      <span className="mpdt__text">
                        <span className="mpdt__title" dir="auto" title={title}>
                          {title}
                        </span>
                        <Swap name="step" value={finished ? status : held ? status + " · " + step : step} />
                      </span>
                      {waiting ? (
                        <span className="mpdt__badge">{badge}</span>
                      ) : (
                        <span className="mpdt__steps">
                          {done}/{total}
                        </span>
                      )}
                    </button>
                    <span className="mpdt__act">
                      {finished ? (
                        <span className="mpdt__btn" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      ) : waiting ? (
                        onOpen && (
                          <button
                            className="mpdt__btn mpdt__btn--text"
                            type="button"
                            aria-label={zh ? "打开" + title : "Open " + title + " – needs you"}
                            onClick={() => onOpen(id)}
                          >
                            {zh ? "打开" : "Open"}
                          </button>
                        )
                      ) : (
                        (held ? p.onResume : p.onPause) && (
                          <button
                            className="mpdt__btn"
                            type="button"
                            aria-label={name + " " + title}
                            title={name}
                            disabled={locked}
                            onClick={() => void send(id, action)}
                          >
                            <Icon name={action} />
                          </button>
                        )
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mpdt__empty">{idle}</p>
          )}
        </div>
        {error && (
          <div className="mpdt__error" role="alert">
            {error}
          </div>
        )}
        {onOpenAll && (
          <div className="mpdt__foot">
            <button type="button" className="mpdt__all" onClick={() => onOpenAll()}>
              <Icon name="tasks" />
              <span>{zh ? "打开任务" : "Open Tasks"}</span>
              <Icon name="right" />
            </button>
          </div>
        )}
      </div>
      <span className="mpdt__sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
export function PlanDockTray(props: PlanDockTrayProps) {
  return (
    <>
      <ComponentStyles name="plan-dock-tray" css={css} />
      {props.mode === "tasks" ? <TaskMenu {...props} /> : <PlanStrip {...props} />}
    </>
  );
}
const paths = {
  down: ["M18 9C18 9 13.58 15 12 15C10.42 15 6 9 6 9"],
  right: ["M9 6C9 6 15 10.42 15 12C15 13.58 9 18 9 18"],
  tasks: [
    "M13.5 2H8.5C7.67 2 7 2.67 7 3.5C7 4.33 7.67 5 8.5 5H13.5C14.33 5 15 4.33 15 3.5C15 2.67 14.33 2 13.5 2Z",
    "M7 15H10.43M7 11H15",
    "M19 13.5V9.48C19 6.65 19 5.24 18.12 4.36C17.48 3.72 16.55 3.55 15 3.5M12 22L9 22C6.17 22 4.76 22 3.88 21.12C3 20.24 3 18.83 3 16L3 9.48C3 6.65 3 5.24 3.88 4.36C4.52 3.72 5.44 3.55 7 3.5",
    "M14 20C14 20 15 20 16 22C16 22 18.17 17 21 16",
  ],
  pause: [
    "M4 7C4 5.59 4 4.88 4.44 4.44C4.88 4 5.59 4 7 4C8.41 4 9.12 4 9.56 4.44C10 4.88 10 5.59 10 7V17C10 18.41 10 19.12 9.56 19.56C9.12 20 8.41 20 7 20C5.59 20 4.88 20 4.44 19.56C4 19.12 4 18.41 4 17V7Z",
    "M14 7C14 5.59 14 4.88 14.44 4.44C14.88 4 15.59 4 17 4C18.41 4 19.12 4 19.56 4.44C20 4.88 20 5.59 20 7V17C20 18.41 20 19.12 19.56 19.56C19.12 20 18.41 20 17 20C15.59 20 14.88 20 14.44 19.56C14 19.12 14 18.41 14 17V7Z",
  ],
  resume: [
    "M18.89 12.85C18.54 14.19 16.87 15.14 13.53 17.04C10.3 18.87 8.68 19.79 7.38 19.42C6.84 19.27 6.35 18.98 5.96 18.58C5 17.61 5 15.74 5 12C5 8.26 5 6.39 5.96 5.42C6.35 5.02 6.84 4.73 7.38 4.58C8.68 4.21 10.3 5.13 13.53 6.96C16.87 8.86 18.54 9.81 18.89 11.15C19.04 11.71 19.04 12.29 18.89 12.85Z",
  ],
  check: ["M5 14L8.5 17.5L19 6.5"],
};
const css = `
.mpdt{--mpdt-error:#c03420}
.mpdt-dock{width:100%;min-width:0;box-sizing:border-box;padding:4px;border-radius:10px;background:color-mix(in srgb,rgba(0,0,0,.88) 4%,#fff);container-type:inline-size}
.mpdt.mpdt--plan{display:block;width:100%;padding:2px 4px 4px}
.mpdt__strip{display:flex;align-items:center;gap:2px;min-height:30px;padding-inline:0 2px;animation:mpdt-rise 360ms var(--mpdt-ease) both}
.mpdt__strip .mpdt__summary{display:flex;align-items:center;gap:8px;min-width:0;flex:1;height:30px;padding:0 4px 0 8px;border-radius:6px;font-size:12.5px;line-height:18px;transition:background-color 140ms}
.mpdt__goal{min-width:0;flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mpdt__phase{font-size:12px;line-height:16px;color:var(--mpdt-text)}
.mpdt__total{flex:none;font-size:11.5px;color:var(--mpdt-text);font-variant-numeric:tabular-nums}
.mpdt__strip .mpdt__btn{flex:none}
.mpdt__strip button.mpdt__summary:hover{background:var(--mpdt-hover)}
.mpdt__strip .mpdt__btn:last-child .mpdt__chev{transition:translate 200ms var(--mpdt-ease)}
.mpdt__strip .mpdt__btn:hover .mpdt__chev{translate:2px}
.mpdt__strip .mpdt__btn:dir(rtl) .mpdt__chev{scale:-1 1}
.mpdt__btn:disabled{opacity:.5;cursor:default}
.mpdt__error{font-size:12px;line-height:16px;color:var(--mpdt-error);padding:4px 8px;overflow-wrap:anywhere}
.mpdt[data-state=partial_failed] .mpdt__phase{color:var(--mpdt-error)}
:where(.dark,[data-theme=dark]) .mpdt{--mpdt-error:#ff8979}
:where(.dark,[data-theme=dark]) .mpdt-dock{background:color-mix(in srgb,rgba(255,255,255,.9) 5%,#1c1c1e)}
@container (max-width:350px){
 .mpdt__strip .mpdt__summary{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:0 7px;height:auto;min-height:44px}
 .mpdt__summary .mpdt__mark,.mpdt__total{grid-row:1/3}
 .mpdt__total{grid-column:3}
 .mpdt__goal,.mpdt__phase{grid-column:2}
 .mpdt__goal{align-self:end}
 .mpdt__phase{align-self:start}
}
@keyframes mpdt-rise{from{opacity:0;transform:translateY(6px);filter:blur(2px)}}

.mpdt {
  --mpdt-card: #ffffff;
  --mpdt-strong: var(--mui-plan-ink, #000000);
  --mpdt-ink: var(--mui-plan-ink, rgba(0, 0, 0, 0.88));
  --mpdt-text: var(--mui-plan-muted, rgba(0, 0, 0, 0.61));
  --mpdt-muted: var(--mui-plan-muted, rgba(0, 0, 0, 0.45));
  --mpdt-faint: var(--mui-reference-faint);
  --mpdt-icon: var(--mui-plan-muted, rgba(0, 0, 0, 0.447));
  --mpdt-line: var(--mui-plan-border, rgba(0, 0, 0, 0.06));
  --mpdt-hover: var(--mui-plan-subtle, rgba(0, 0, 0, 0.04));
  --mpdt-press: rgba(0, 0, 0, 0.07);
  --mpdt-focus: var(--mui-plan-focus, rgba(0, 96, 226, 0.7));
  --mpdt-teal: var(--mui-plan-teal, #13b3a0);
  --mpdt-amber: var(--mui-plan-amber, #e8b000);
  --mpdt-orange: var(--mui-plan-orange, #f28a2e);
  --mpdt-blue: var(--mui-plan-blue, #0190fe);
  --mpdt-badge: #8f6c00;
  --mpdt-badge-wash: color-mix(in srgb, var(--mui-plan-amber, #e8b000) 14%, transparent);
  --mpdt-shadow: var(--mui-plan-shadow-card, 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  --mpdt-pop: var(--mui-plan-shadow-popover, 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  --mpdt-ease: var(--mui-plan-ease, var(--mui-ease-out));
  --mpdt-w: 340px;
  --mpdt-row: 52px;
  position: relative; display: inline-block; flex: 0 0 auto; box-sizing: border-box; max-width: 100%; font-family: var(--mui-plan-font, var(--mui-reference-font)); font-size: 13px; line-height: 20px; font-weight:var(--mui-weight-regular); color: var(--mpdt-ink); text-align: start; -webkit-font-smoothing: antialiased; }
.mpdt *, .mpdt ::before, .mpdt ::after { box-sizing: border-box; }
:where(.mpdt) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.mpdt button:focus-visible { outline: 2px solid var(--mpdt-focus); outline-offset: 2px; }
.mpdt :is(p, ul) { margin: 0px; padding: 0px; list-style: none; }
.mpdt svg { display: block; flex: 0 0 auto; }
.mpdt__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mpdt__trigger { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; height: 28px; padding: 0px 8px 0px 10px; border-radius: calc(var(--mui-plan-radius, 7px) - 1px); background: var(--mui-plan-surface, var(--mpdt-card)); box-shadow: var(--mpdt-shadow); font-size: 12px; line-height: 16px; color: var(--mpdt-text); white-space: nowrap; transition: background-color 140ms; }
.mpdt__trigger:hover { background: color-mix(in srgb, var(--mpdt-card), #000 2%); }
.mpdt__part { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 4px; }
.mpdt__n { flex: 0 0 auto; font-weight:var(--mui-weight-medium); color: var(--mpdt-ink); font-variant-numeric: tabular-nums; }
.mpdt__sep { flex: 0 0 auto; color: var(--mui-plan-placeholder, var(--mpdt-faint)); }
.mpdt__ring { flex: 0 0 auto; width: 8px; height: 8px; margin-right: 2px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--mpdt-teal); }
.mpdt__ring[data-idle] { box-shadow: inset 0 0 0 1.5px var(--mpdt-faint); }
.mpdt__dot { flex: 0 0 auto; width: 6px; height: 6px; margin: 0px 3px 0px 1px; border-radius: 50%; background: var(--mpdt-amber); }
.mpdt__trigger > .mpdt__chev { width: 12px; height: 12px; margin-left: -2px; color: var(--mpdt-icon); transition: rotate 200ms var(--mpdt-ease); }
.mpdt[data-open] .mpdt__trigger > .mpdt__chev { rotate: 180deg; }
.mpdt__panel { position: absolute; top: calc(100% + 6px); inset-inline-end: 0px; z-index: 50; width: min(var(--mpdt-w), calc(100vw - 32px)); padding: 4px; border-radius: var(--mui-plan-radius-lg, 10px); background: var(--mui-plan-overlay, var(--mpdt-card)); box-shadow: var(--mpdt-pop); transform-origin: right top; animation: mpdt-pop 180ms var(--mpdt-ease) both; }
.mpdt[data-align="start"] .mpdt__panel { inset-inline: 0px auto; transform-origin: left top; }
.mpdt:dir(rtl) .mpdt__panel { transform-origin: left top; }
.mpdt[data-align="start"]:dir(rtl) .mpdt__panel { transform-origin: right top; }
.mpdt__panel[hidden] { display: none; }
.mpdt__panel:focus { outline: none; }
.mpdt__head { display: flex; align-items: center; gap: 6px; height: 28px; padding: 0px 8px; }
.mpdt__label { font-size: 10px; font-weight:var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mpdt-muted); }
.mpdt__count { font-size: 10px; font-weight:var(--mui-weight-medium); line-height: 16px; color: var(--mui-plan-placeholder, var(--mpdt-faint)); font-variant-numeric: tabular-nums; }
.mpdt__body { display: grid; grid-template-columns: minmax(0px, 1fr); }
.mpdt__list { display: grid; grid-template-columns: minmax(0px, 1fr); max-height: min(calc(var(--mpdt-row) * 5.5), max(calc(var(--mpdt-row) * 2.5), calc(100dvh - 200px))); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.mpdt__empty { padding: 14px 8px 16px; font-size: 12px; line-height: 16px; color: var(--mpdt-muted); }
.mpdt__row { position: relative; display: flex; align-items: center; flex: 0 0 auto; height: var(--mpdt-row); border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); transition: background-color 140ms; }
.mpdt__row:hover { background: var(--mpdt-hover); }
.mpdt__main { display: flex; flex: 1 1 0%; align-items: center; gap: 10px; min-width: 0px; height: 100%; padding: 0px 6px 0px 9px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); }
.mpdt__main:focus-visible { background: var(--mpdt-hover); outline: 2px solid var(--mpdt-focus); outline-offset: -2px; }
.mpdt__mark { flex: 0 0 auto; transition: color 400ms; }
.mpdt__pie { transition: stroke-dasharray 700ms var(--mpdt-ease); }
.mpdt__text { display: grid; flex: 1 1 0%; min-width: 0px; }
.mpdt__title { overflow: hidden; font-weight:var(--mui-weight-medium); color: var(--mpdt-ink); white-space: nowrap; text-overflow: ellipsis; }
.mpdt__step { font-size: 12px; line-height: 16px; color: var(--mpdt-muted); }
.mpdt__row[data-state="done"] .mpdt__title { color: var(--mpdt-text); }
.mpdt__steps { flex: 0 0 auto; font-size: 12px; line-height: 16px; color: var(--mpdt-muted); font-variant-numeric: tabular-nums; }
.mpdt__badge { flex: 0 0 auto; height: 18px; padding: 0px 6px; border-radius: var(--mui-plan-radius-sm, 5px); background: var(--mpdt-badge-wash); font-size: 11px; font-weight:var(--mui-weight-medium); line-height: 18px; color: var(--mpdt-badge); white-space: nowrap; animation: mpdt-in 260ms var(--mpdt-ease) both; }
.mpdt__act { display: flex; flex: 0 0 auto; justify-content: flex-end; min-width: 40px; padding-right: 6px; }
.mpdt__btn { display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); color: var(--mpdt-icon); transition: background-color 140ms, color 140ms; }
.mpdt__btn svg { width: 14px; height: 14px; }
button.mpdt__btn:hover { background: var(--mpdt-press); color: var(--mpdt-ink); }
span.mpdt__btn { color: var(--mpdt-blue); }
.mpdt__btn--text { width: auto; padding: 0px 8px; background: var(--mui-plan-surface, var(--mpdt-card)); box-shadow: var(--mpdt-shadow); font-size: 12px; font-weight:var(--mui-weight-medium); line-height: 16px; color: var(--mpdt-ink); animation: mpdt-in 260ms var(--mpdt-ease) both; }
button.mpdt__btn--text:hover { background: color-mix(in srgb, var(--mpdt-card), #000 3%); }
.mpdt__swap { display: inline-grid; min-width: 0px; overflow: hidden; }
.mpdt__swap > * { grid-area: 1 / 1; min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mpdt__swap > [data-fresh] { animation: mpdt-swap-in 340ms var(--mpdt-ease) both; }
.mpdt__swap > [data-out] { animation: mpdt-swap-out 340ms var(--mpdt-ease) both; }
.mpdt__foot { margin: 4px -4px -4px; padding: 4px; border-top: 0.5px solid var(--mpdt-line); }
.mpdt__all { display: flex; align-items: center; gap: 8px; width: 100%; height: 32px; padding: 0px 8px 0px 9px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); color: var(--mpdt-ink); transition: background-color 140ms; }
.mpdt__all:hover { background: var(--mpdt-hover); }
.mpdt__all > svg:first-child { width: 14px; height: 14px; color: var(--mpdt-icon); }
.mpdt__all > span { flex: 1 1 0%; }
.mpdt__all > .mpdt__chev { width: 12px; height: 12px; color: var(--mpdt-icon); transition: translate 200ms var(--mpdt-ease); }
.mpdt__all:hover > .mpdt__chev { translate: 2px; }
.mpdt:dir(rtl) .mpdt__all > .mpdt__chev { scale: -1 1; }
.mpdt:dir(rtl) .mpdt__all:hover > .mpdt__chev { translate: -2px; }
@keyframes mpdt-pop { 
  0% { opacity: 0; transform: translateY(-4px) scale(0.98); }
}
@keyframes mpdt-in { 
  0% { opacity: 0; transform: scale(0.92); }
}
@keyframes mpdt-swap-in { 
  0% { opacity: 0; transform: translateY(60%); }
}
@keyframes mpdt-swap-out { 
  100% { opacity: 0; transform: translateY(-60%); }
}
@media (max-width: 359px) {
  .mpdt[data-both] .mpdt__word { display: none; }
}
@media (max-width: 419px) {
  .mpdt[data-both][data-long] .mpdt__word { display: none; }
}
@media (hover: none) and (pointer: coarse) {
  .mpdt__trigger { height: 36px; }
  .mpdt {
  --mpdt-row: 56px; }
  .mpdt__btn { width: 36px; height: 36px; }
  .mpdt__btn--text { width: auto; }
  .mpdt__all { height: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .mpdt *, .mpdt ::before, .mpdt ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
  .mpdt__swap > [data-out] { visibility: hidden; }
}
:where(.dark, [data-theme="dark"]) .mpdt {
  --mpdt-card: #1c1c1e;
  --mpdt-strong: var(--mui-plan-ink, #ffffff);
  --mpdt-ink: var(--mui-plan-ink, rgba(255, 255, 255, 0.9));
  --mpdt-text: var(--mui-plan-muted, rgba(255, 255, 255, 0.62));
  --mpdt-muted: var(--mui-plan-muted, rgba(255, 255, 255, 0.46));
  --mpdt-faint: rgba(255, 255, 255, 0.3);
  --mpdt-icon: var(--mui-plan-muted, rgba(255, 255, 255, 0.46));
  --mpdt-line: var(--mui-plan-border, rgba(255, 255, 255, 0.08));
  --mpdt-hover: var(--mui-plan-subtle, rgba(255, 255, 255, 0.05));
  --mpdt-press: rgba(255, 255, 255, 0.09);
  --mpdt-focus: var(--mui-plan-focus, rgba(77, 141, 255, 0.8));
  --mpdt-teal: var(--mui-plan-teal, #4fc3b4);
  --mpdt-amber: var(--mui-plan-amber, #e6c24d);
  --mpdt-orange: var(--mui-plan-orange, #f2a15c);
  --mpdt-blue: var(--mui-plan-blue, #4fb0fe);
  --mpdt-badge: var(--mui-plan-amber, #e6c24d);
  --mpdt-badge-wash: color-mix(in srgb, var(--mui-plan-amber, #e6c24d) 16%, transparent);
  --mpdt-shadow: var(--mui-plan-shadow-card, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4));
  --mpdt-pop: var(--mui-plan-shadow-popover, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 16px 32px -12px rgba(0, 0, 0, 0.7)); }
:where(.dark, [data-theme="dark"]) .mpdt__trigger:hover { background: color-mix(in srgb, var(--mpdt-card), #fff 4%); }
:where(.dark, [data-theme="dark"]) button.mpdt__btn--text:hover { background: color-mix(in srgb, var(--mpdt-card), #fff 5%); }
.mpdt:not([data-agent-tones=reference] *){--mpdt-muted:var(--mui-muted);--mpdt-icon:var(--mui-muted);--mpdt-faint:var(--mui-muted)}
`;

function progress(plan: DockPlan, tickets: readonly DockTicket[]) {
  if (plan.progress) return plan.progress;
  const latest = new Map<string, { state: string; seq: number }>();
  for (const ticket of tickets) {
    for (const a of ticket.assignments ?? []) {
      const prev = latest.get(ticket.id);
      if (!prev || a.seq > prev.seq) latest.set(ticket.id, a);
    }
  }
  const done = plan.items.filter(
    (item) =>
      item.mergeStatus === "merged" ||
      item.mergeStatus === "discarded" ||
      (item.ticketId &&
        latest.get(item.ticketId)?.state === "completed" &&
        item.verifyStatus !== "failed" &&
        !item.blockedReason),
  ).length;
  return { done, total: plan.items.length };
}
const statusWords = {
  draft: ["Draft", "草稿"],
  running: ["Running", "执行中"],
  paused: ["Paused", "已暂停"],
  partial_failed: ["Partially failed", "部分失败"],
  completed: ["Completed", "已完成"],
  cancelled: ["Cancelled", "已取消"],
  approval: ["Awaiting approval", "待审批"],
  question: ["Awaiting input", "待回答"],
  attention: ["Needs you", "待你处理"],
  verify_running: ["Verifying", "验证中"],
  review_running: ["In review", "审阅中"],
};
function summarize(plan: DockPlan) {
  const { items, status } = plan;
  const approval =
    status === "running"
      ? (items.find((i) => i.attentionKind === "approval" && i.waitReason !== "user_input") ??
        items.find((i) => i.attentionKind === "approval"))
      : undefined;
  const phase =
    plan.progress?.activePhase ??
    items.find((i) => i.overallPhase === "verify_running")?.overallPhase ??
    items.find((i) => i.overallPhase === "review_running")?.overallPhase;
  const attention = items.find((i) => i.attentionKind !== undefined);
  const key: keyof typeof statusWords = approval
    ? approval.waitReason === "user_input"
      ? "question"
      : "approval"
    : phase === "verify_running" || phase === "review_running"
      ? phase
      : status === "completed" && (plan.progress?.needsAcceptance || attention)
        ? "attention"
        : status;
  const target =
    approval ??
    (phase ? items.find((i) => i.overallPhase === phase) : undefined) ??
    attention ??
    items.find((i) => i.overallPhase === "awaiting_acceptance" || i.overallPhase === "waiting_user") ??
    items.find((i) => i.overallPhase?.endsWith("failed") || i.overallPhase === "blocked") ??
    items.find((i) => i.overallPhase === "running");
  return { key, target };
}
function PlanStrip(p: PlanTrayProps) {
  const { plan, onOpenPlanPanel, children } = p;
  const zh = p.locale === "zh",
    { status, id, title } = plan;
  const { done, total } = progress(plan, p.tickets ?? []);
  const { key, target } = summarize(plan);
  const label = statusWords[key][zh ? 1 : 0];
  const count =
    status === "draft"
      ? zh
        ? plan.items.length + " 项"
        : plan.items.length + (plan.items.length === 1 ? " item" : " items")
      : done + "/" + total;
  const state =
    key === "completed"
      ? "done"
      : key === "partial_failed"
        ? "failed"
        : key === "approval" || key === "attention" || key === "question"
          ? "needs-you"
          : key === "paused" || key === "draft" || key === "cancelled"
            ? key
            : "running";
  const { send, locked, error } = useDispatch(
    p,
    (planId, action) => id === planId && status === (action === "pause" ? "running" : "paused"),
  );
  const action =
    status === "running" && p.onPause ? "pause" : status === "paused" && p.onResume ? "resume" : undefined;
  const name =
    action === "pause" ? (zh ? "暂停派发" : "Pause dispatch") : zh ? "恢复派发" : "Resume dispatch";
  const hint = zh ? "已运行的任务会继续执行" : "Active tasks will continue";
  const details = zh ? "展开任务计划详情" : "Open plan details";
  const open = () => onOpenPlanPanel?.({ planId: id, itemId: target?.id, ticketId: target?.ticketId });
  const tipId = useId();
  const info = (
    <>
      <Progress done={status === "draft" ? 0 : done} total={total} state={state} />
      <span className="mpdt__goal" dir="auto" title={title}>
        {title}
      </span>
      <Swap name="phase" value={label} />
      <span className="mpdt__total">{count}</span>
    </>
  );
  return (
    <div className={["mpdt-dock", p.className].filter(Boolean).join(" ")}>
      <div className="mpdt mpdt--plan" data-state={key}>
        <div className="mpdt__strip">
          {onOpenPlanPanel ? (
            <button type="button" className="mpdt__summary" onClick={open} title={details}>
              {info}
            </button>
          ) : (
            <div className="mpdt__summary">{info}</div>
          )}
          {action && (
            <button
              type="button"
              className="mpdt__btn"
              title={action === "pause" ? name + " · " + hint : name}
              aria-label={name}
              aria-describedby={action === "pause" ? tipId : undefined}
              disabled={locked}
              onClick={() => void send(id, action)}
            >
              <Icon name={action} />
            </button>
          )}
          {onOpenPlanPanel && (
            <button
              type="button"
              className="mpdt__btn"
              onClick={open}
              aria-label={zh ? "展开详情" : "Show details"}
              title={details}
            >
              <Icon name="right" />
            </button>
          )}
        </div>
        <span className="mpdt__sr" id={tipId}>
          {hint}
        </span>
        <span className="mpdt__sr" role="status" aria-atomic="true">
          {title} · {label} · {count}
          {status === "paused" ? " · " + hint : ""}
        </span>
        {error && (
          <div role="alert" className="mpdt__error">
            {error}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
