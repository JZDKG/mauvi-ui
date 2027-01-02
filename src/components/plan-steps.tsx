import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cssEase, ComponentStyles, useHydratedReducedMotion, held, usePendingAction, ActionNote } from "./shared";
import { draftCss } from "./plan-draft-style.js";
export interface DraftStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: "pending" | "active" | "done" | "failed" | "skipped";
  /** Seconds, supplied by the host when available. */
  duration?: number;
  error?: string;
}
export interface DraftStepsProps {
  title?: string;
  estimate?: string;
  steps?: readonly DraftStep[];
  defaultSteps?: readonly DraftStep[];
  status?: "draft" | "running" | "done";
  onChange?: (steps: DraftStep[]) => void;
  onCancel?: () => void;
  /** The host shows that the run started through `phase` and `steps`. Return false or reject to report a failure. */
  onRun?: (steps: DraftStep[]) => unknown;
  onRetry?: (id: string) => unknown;
  locale?: "en" | "zh";
  className?: string;
}
export type EditorCardProps = DraftStepsProps & {
  heading?: ReactNode;
  fields?: (id: string, index: number) => ReactNode;
  tools?: ReactNode;
  locked?: boolean;
  blocked?: boolean;
  onEditing?: (dirty: boolean) => void;
};
function Rays() {
  return (
    <svg className="mpde__spinner" viewBox="0 0 16 16">
      {Array.from({ length: 8 }, (_, i) => (
        <line
          key={i}
          x1="8"
          y1="1.75"
          x2="8"
          y2="4.75"
          transform={`rotate(${i * 45} 8 8)`}
          style={{ animationDelay: (i - 8) * 100 + "ms" }}
        />
      ))}
    </svg>
  );
}
function Replay() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13 8a5 5 0 1 1-1.6-3.7" />
      <path d="M13 3v2.6h-2.6" />
    </svg>
  );
}
export function Marker({ state, n }: { state: DraftStep["status"]; n: number }) {
  if (state === "active") return <Rays />;
  if (state === "done" || state === "failed")
    return (
      <svg viewBox="0 0 16 16" className="mpde__mark">
        {state === "failed" ? (
          <path d="M8 4.2v4.4M8 11.6h.01" />
        ) : (
          <path d="M4.2 8.4 6.8 11l5-5.6" pathLength="1" className="mpde__draw" />
        )}
      </svg>
    );
  return <span className="mpde__num">{n}</span>;
}
const moveItem = (steps: readonly DraftStep[], from: number, to: number) => {
  const next = steps.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
type Drag = {
  id: string;
  pointer: number;
  start: number;
  from: number;
  to: number;
  dy: number;
  boxes: DOMRect[];
};
export function StepCard({
  title,
  estimate,
  steps: controlled,
  defaultSteps = [],
  status = "draft",
  onChange,
  onRun,
  onRetry,
  onCancel,
  locale,
  className,
  heading,
  fields,
  tools,
  locked,
  blocked,
  onEditing,
}: EditorCardProps) {
  const zh = locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const [local, setLocal] = useState(defaultSteps);
  const steps = controlled ?? local;
  const count = steps.length;
  const draft = status === "draft";
  const disabled = !!locked || !draft || (!!controlled && !onChange);
  const request = usePendingAction({ of: status });
  const [announcement, say] = useState("");
  const [edit, setEdit] = useState<{ id: string; value: string }>();
  const [extra, setExtra] = useState("");
  const [enter, setEnter] = useState<string>();
  const [removing, setRemoving] = useState<string>();
  const [drag, setDrag] = useState<Drag>();
  const root = useRef<HTMLOListElement>(null);
  const add = useRef<HTMLInputElement>(null);
  const hint = useId();
  const reduced = useHydratedReducedMotion();
  const rows = () => Array.from(root.current?.children ?? []) as HTMLElement[];
  const change = (next: DraftStep[]) => {
    if (!controlled) setLocal(next);
    onChange?.(next);
  };
  const seq = useRef(0);
  const focus = useRef<string | undefined>(undefined);
  const order = JSON.stringify(steps.map((s) => s.id));
  const layout = useRef(new Map<string, number>());
  const landing = useRef<Map<string, number> | null>(null);
  // Cache the pre-move offset, including any distance travelled by a pointer.
  useLayoutEffect(() => {
    const nodes = rows();
    const before = landing.current ?? layout.current;
    const after = new Map(steps.map((s, i) => [s.id, nodes[i].offsetTop]));
    if (!reduced && after.size === before.size) {
      steps.forEach((s, i) => {
        const delta = (before.get(s.id) ?? 0) - nodes[i].offsetTop;
        if (delta && before.has(s.id))
          nodes[i].animate?.(
            [
              { offset: 0, transform: "translateY(" + delta + "px)" },
              { offset: 1, transform: "none" },
            ],
            { duration: 420, easing: cssEase("out"), fill: "backwards" },
          );
      });
    }
    layout.current = after;
    landing.current = null;
    if (focus.current) {
      nodes[steps.findIndex((s) => s.id === focus.current)]?.focus({ preventScroll: true });
      focus.current = undefined;
    }
  }, [order]);
  useEffect(() => {
    if (disabled) {
      setDrag(undefined);
      setEdit(undefined);
      setRemoving(undefined);
      setExtra("");
    }
  }, [disabled]);
  useEffect(() => {
    if (!enter) return;
    const id = setTimeout(() => setEnter(undefined), reduced ? 0 : 1500);
    return () => clearTimeout(id);
  }, [enter, reduced]);
  const latest = useRef({ steps, change });
  useLayoutEffect(() => {
    latest.current = { steps, change };
  });
  useEffect(() => {
    if (!removing || disabled) return;
    const id = setTimeout(
      () => {
        const current = latest.current;
        setRemoving(undefined);
        if (current.steps.some((s) => s.id === removing))
          current.change(current.steps.filter((s) => s.id !== removing));
      },
      reduced ? 0 : 270,
    );
    return () => clearTimeout(id);
  }, [removing, disabled, reduced]);
  useLayoutEffect(() => {
    onEditing?.(!!edit || !!extra.trim() || !!removing || !!drag);
  }, [edit, extra, removing, drag, onEditing]);
  function remove(i: number) {
    if (disabled || removing || (fields && count === 1)) return;
    const nodes = rows(),
      row = nodes[i];
    row.style.height = row.offsetHeight + "px";
    void row.offsetHeight;
    (nodes[i + 1] ?? nodes[i - 1] ?? add.current)?.focus({ preventScroll: true });
    setEnter(undefined);
    setRemoving(steps[i].id);
    say(t("Removed “" + steps[i].title + "”", "已删除“" + steps[i].title + "”"));
  }
  function move(from: number, to: number, keyboard = true) {
    if (from === to || to < 0 || to >= count || disabled) return;
    const step = steps[from];
    if (keyboard) {
      const nodes = rows();
      layout.current = new Map(steps.map((item, i) => [item.id, nodes[i].offsetTop]));
      focus.current = step.id;
    }
    change(moveItem(steps, from, to));
    say(
      t(
        `Moved “${step.title}” to position ${to + 1} of ${count}`,
        `“${step.title}”已移至第 ${to + 1} 项，共 ${count} 项`,
      ),
    );
  }
  function rename(i: number, save: boolean, refocus: boolean) {
    const title = edit?.value.trim();
    if (!edit) return;
    setEdit(undefined);
    if (save && title && title !== steps[i].title && !disabled) {
      change(steps.map((s, index) => (index === i ? { ...s, title } : s)));
      say(t("Renamed to “" + title + "”", "已改名为“" + title + "”"));
    }
    if (refocus) requestAnimationFrame(() => rows()[i]?.focus({ preventScroll: true }));
  }
  function insert() {
    const title = extra.trim();
    if (!title || disabled) return;
    let id: string;
    do {
      id = hint + "-" + ++seq.current;
    } while (steps.some((s) => s.id === id));
    setExtra("");
    setEnter(id);
    change([...steps, { id, title }]);
    say(t(`Added “${title}” as step ${count + 1}`, `已添加第 ${count + 1} 项“${title}”`));
  }
  function drop(commit: boolean) {
    if (!drag) return;
    const nodes = rows();
    if (commit && steps[drag.from]?.id === drag.id && drag.to !== drag.from) {
      landing.current = new Map(
        steps.map((s, i) => [
          s.id,
          nodes[i].getBoundingClientRect().top - root.current!.getBoundingClientRect().top,
        ]),
      );
      for (const el of nodes) {
        el.style.transition = "none";
        el.style.transform = "";
        void el.offsetHeight;
        el.style.transition = "";
      }
      move(drag.from, drag.to, false);
    }
    setDrag(undefined);
  }
  const failed = steps.findIndex((s) => s.status === "failed");
  const active = steps.findIndex((s) => s.status === "active");
  const phase = draft ? "draft" : failed >= 0 ? "failed" : status;
  const running = phase === "running";
  const index = active >= 0 ? active : steps.findIndex((s) => !s.status || s.status === "pending");
  const [clock, setClock] = useState(0);
  const timing = useRef({ start: 0, resumed: 0, active: "", at: 0, durations: new Map<string, number>() });
  const activeId = steps[active]?.id ?? "";
  useLayoutEffect(() => {
    const time = timing.current,
      now = Date.now();
    if (draft) {
      time.start = 0;
      time.active = "";
      time.durations.clear();
      setClock(0);
      return;
    }
    if (!time.start || (running && prev.current.phase === "done")) {
      time.start = now;
      time.durations.clear();
      say(t("Running plan", "正在运行计划"));
    }
    if (running && (!time.resumed || prev.current.phase !== phase)) time.resumed = now;
    if (activeId !== time.active) {
      if (time.active) time.durations.set(time.active, (now - time.at) / 1000);
      time.at = now;
      time.active = activeId;
    }
    setClock(now);
    if (running) {
      const interval = setInterval(() => setClock(Date.now()), 50);
      return () => clearInterval(interval);
    }
  }, [phase, activeId]);
  // Keep the footer on a common tenth-second cadence across step changes.
  const elapsedClock = running ? clock - ((clock - timing.current.resumed) % 100) : clock;
  const elapsed = Math.max(1, Math.round((elapsedClock - timing.current.start) / 1000)) + "s";
  const prev = useRef({ phase, steps });
  useEffect(() => {
    if (phase === "done" && prev.current.phase !== "done")
      say(t("Plan done in " + elapsed, "计划完成，用时 " + elapsed));
    else if (!draft)
      steps.forEach((s, i) => {
        if (s.status === prev.current.steps.find((x) => x.id === s.id)?.status) return;
        if (s.status === "done") say(t(`Step ${i + 1} done: ${s.title}`, `第 ${i + 1} 步完成，${s.title}`));
        if (s.status === "failed")
          say(
            t(`Step ${i + 1} failed: ${s.title}`, `第 ${i + 1} 步失败，${s.title}`) +
              (s.error ? ". " + s.error : ""),
          );
      });
    prev.current = { phase, steps };
  }, [steps, phase]);
  const label = running
    ? t(
        `Running · ${index < 0 ? count : index + 1} of ${count}`,
        `运行中 · ${index < 0 ? count : index + 1} / ${count}`,
      )
    : failed >= 0
      ? t(`Stopped · step ${failed + 1} failed`, `已停止 · 第 ${failed + 1} 步失败`)
      : t("Done in " + elapsed, "已完成 · " + elapsed);
  return (
    <>
      <ComponentStyles name="plan-draft-editor" css={draftCss} />
      <div
        className={"mpde mui-anim" + (className ? " " + className : "")}
        data-status={status}
        data-dragging={drag ? "" : undefined}
      >
        <div className="mpde__card">
          <div className="mpde__head">
            <div className="mpde__meta">
              <span className="mpde__state">
                <span className="mpde__state-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M6.5 4.5h7M6.5 8h7M6.5 11.5h7" />
                    {[4.5, 8, 11.5].map((y) => (
                      <circle key={y} cx="3.25" cy={y} r=".6" />
                    ))}
                  </svg>
                </span>
                <span className="mpde__state-label">
                  {zh ? "计划 · " : "Plan · "}
                  {count} {zh ? "步" : count === 1 ? "step" : "steps"}
                </span>
              </span>
              {estimate && draft && (
                <span className="mpde__estimate" title={estimate}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <circle cx="8" cy="8" r="6" />
                    <path d="M8 5v3.2l2 1.3" />
                  </svg>
                  <span>
                    <span className="mpde__sr">{t("Estimated time ", "预计用时 ")}</span>
                    {estimate}
                  </span>
                </span>
              )}
            </div>
            {heading ??
              (title && (
                <h3 className="mpde__title" dir="auto">
                  {title}
                </h3>
              ))}
          </div>
          <p id={hint} className="mpde__sr">
            {t(
              "Press Enter to rename, Alt plus arrow keys to move, Delete to remove.",
              "回车重命名，Alt 加方向键移动，Delete 删除。",
            )}
          </p>
          <ol
            ref={root}
            className="mpde__list"
            aria-label={title ? t("Plan: ", "计划，") + title : t("Plan", "计划")}
          >
            {steps.map((s, i) => {
              const state = draft ? undefined : (s.status ?? "pending"),
                n = i + 1;
              const editing = edit?.id === s.id;
              const dragging = drag?.id === s.id;
              const offset =
                drag && drag.boxes.length === count
                  ? dragging
                    ? drag.dy
                    : i > drag.from && i <= drag.to
                      ? -drag.boxes[drag.from].height
                      : i < drag.from && i >= drag.to
                        ? drag.boxes[drag.from].height
                        : 0
                  : 0;
              const duration =
                s.duration ??
                (state === "active"
                  ? clock - timing.current.at < 100
                    ? 0
                    : (clock - timing.current.at) / 1000
                  : timing.current.durations.get(s.id));
              return (
                <li
                  key={s.id}
                  className="mpde__step"
                  tabIndex={disabled || editing ? undefined : 0}
                  aria-describedby={disabled ? undefined : hint}
                  aria-current={state === "active" ? "step" : undefined}
                  data-step={state}
                  data-dragging={dragging ? "" : undefined}
                  data-enter={enter === s.id ? "" : undefined}
                  data-removing={removing === s.id ? "" : undefined}
                  style={offset ? { transform: "translateY(" + offset + "px)" } : undefined}
                  onDoubleClick={(e) => {
                    if (
                      !disabled &&
                      !(e.target as Element).closest("button,input,textarea,select,details,label,.mpde-tools")
                    )
                      setEdit({ id: s.id, value: s.title });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && drag) {
                      drop(false);
                      return;
                    }
                    if (disabled || e.target !== e.currentTarget || e.nativeEvent.isComposing) return;
                    if (e.key === "Enter") setEdit({ id: s.id, value: s.title });
                    else if (e.key === "Delete") remove(i);
                    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      const to = i + (e.key === "ArrowDown" ? 1 : -1);
                      if (e.altKey) move(i, to);
                      else rows()[to]?.focus();
                    } else return;
                    e.preventDefault();
                  }}
                >
                  {!disabled && (
                    <span
                      className="mpde__grip"
                      aria-hidden="true"
                      title={t("Drag to reorder", "拖动排序")}
                      onPointerDown={(e) => {
                        if (e.button !== 0 || !e.isPrimary || removing) return;
                        e.preventDefault();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDrag({
                          id: s.id,
                          pointer: e.pointerId,
                          from: i,
                          to: i,
                          start: e.clientY,
                          dy: 0,
                          boxes: rows().map((x) => x.getBoundingClientRect()),
                        });
                      }}
                      onPointerMove={(e) => {
                        if (!drag || e.pointerId !== drag.pointer || drag.boxes.length !== count) return;
                        const dy = e.clientY - drag.start,
                          box = drag.boxes[drag.from],
                          center = box.top + box.height / 2 + dy;
                        let to = drag.from;
                        drag.boxes.forEach((rect, j) => {
                          const mid = rect.top + rect.height / 2;
                          if (j < drag.from && center < mid) to = Math.min(to, j);
                          if (j > drag.from && center > mid) to = Math.max(to, j);
                        });
                        setDrag({ ...drag, dy, to });
                      }}
                      onPointerUp={() => drop(true)}
                      onPointerCancel={() => drop(false)}
                      onLostPointerCapture={() => drop(false)}
                    >
                      <svg viewBox="0 0 16 16">
                        {[4, 8, 12].map((y) =>
                          [6, 10].map((x) => <circle key={x + "-" + y} cx={x} cy={y} r="1.1" />),
                        )}
                      </svg>
                    </span>
                  )}
                  <span className="mpde__marker" aria-hidden="true">
                    <Marker key={state} state={state} n={n} />
                  </span>
                  <div className="mpde__main">
                    {editing ? (
                      <input
                        className="mpde__edit"
                        dir="auto"
                        aria-label={t("Rename step " + n, "重命名第 " + n + " 步")}
                        autoFocus
                        onFocus={(e) => e.target.select()}
                        value={edit.value}
                        onChange={(e) => setEdit({ ...edit, value: e.target.value })}
                        onBlur={() => rename(i, true, false)}
                        onKeyDown={(e) => {
                          if (e.nativeEvent.isComposing) return;
                          if (e.key === "Enter" || e.key === "Escape") {
                            e.preventDefault();
                            rename(i, e.key === "Enter", true);
                          }
                        }}
                      />
                    ) : (
                      <span className="mpde__name" dir="auto">
                        {s.title}
                      </span>
                    )}
                    {(s.detail || s.tool) && (
                      <span className="mpde__sub">
                        {s.detail && (
                          <span className="mpde__detail" dir="auto">
                            {s.detail}
                          </span>
                        )}
                        {s.tool && (
                          <code className="mpde__tool" title={s.tool}>
                            {s.tool}
                          </code>
                        )}
                      </span>
                    )}
                    {fields?.(s.id, i)}
                    {state && (
                      <span className="mpde__sr">
                        {", " +
                          {
                            done: t("Done", "完成"),
                            active: t("In progress", "执行中"),
                            failed: t("Failed", "失败"),
                            skipped: t("Skipped", "已跳过"),
                            pending: t("Pending", "等待中"),
                          }[state]}
                      </span>
                    )}
                    {state === "failed" && (
                      <span className="mpde__fail">
                        {s.error && (
                          <span className="mpde__error" dir="auto">
                            {s.error}
                          </span>
                        )}
                        {onRetry && (
                          <button type="button" className="mpde__retry" {...held(request.state)} onClick={() => request.run(() => onRetry(s.id))}>
                            <Replay />
                            {t("Retry from here", "从这里重试")}
                          </button>
                        )}
                      </span>
                    )}
                  </div>
                  <span className="mpde__aside">
                    {!disabled && (!fields || count > 1) && (
                      <button
                        type="button"
                        className="mpde__remove"
                        aria-label={t("Remove step " + n + ": ", "删除第 " + n + " 步，") + s.title}
                        onClick={() => remove(i)}
                      >
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                        </svg>
                      </button>
                    )}
                    {state === "active" && (
                      <span key="active" className="mpde__time" aria-hidden="true">
                        {duration?.toFixed(1) + "s"}
                      </span>
                    )}
                    {state === "done" && duration != null && (
                      <span key="done" className="mpde__time">
                        <span className="mpde__sr">{t("took ", "用时 ")}</span>
                        {duration.toFixed(1) + "s"}
                      </span>
                    )}
                  </span>
                  {n < count && <span className="mpde__rail" aria-hidden="true" />}
                </li>
              );
            })}
          </ol>
          <div className="mpde__tail" inert={disabled}>
            <div className="mpde__tail-inner">
              <label className="mpde__add">
                <span className="mpde__add-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M8 4.5v7M4.5 8h7" />
                  </svg>
                </span>
                <input
                  ref={add}
                  placeholder={t("Add step", "添加步骤")}
                  aria-label={t("Add a step at the end", "在末尾添加步骤")}
                  enterKeyHint="done"
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === "Enter") {
                      e.preventDefault();
                      insert();
                    }
                    if (e.key === "Escape") setExtra("");
                  }}
                />
              </label>
            </div>
          </div>
          {tools}
          <ActionNote
            state={request.state}
            labels={{
              actionFailed: t("Action failed. Please try again.", "操作失败，请重试。"),
              awaitingConfirmation: t("Awaiting confirmation…", "等待确认…"),
            }}
          />
          <div key={phase} className="mpde__foot" data-phase={phase}>
            {draft ? (
              <span className="mpde__hint" aria-hidden="true">
                {t("Drag to reorder · double-click to rename", "拖动排序 · 双击重命名")}
              </span>
            ) : (
              <span className="mpde__status">
                <span className="mpde__status-icon" aria-hidden="true">
                  {running ? (
                    <Rays />
                  ) : (
                    <svg viewBox="0 0 16 16" className="mpde__badge">
                      <circle cx="8" cy="8" r="7" />
                      {failed >= 0 ? (
                        <path d="M8 4.8v3.8M8 11.2h.01" />
                      ) : (
                        <path d="M5.2 8.2 7.1 10l3.7-4" pathLength="1" className="mpde__draw" />
                      )}
                    </svg>
                  )}
                </span>
                <span className={"mpde__status-label" + (running ? " mpde__shimmer" : "")} data-text={label}>
                  {label}
                </span>
              </span>
            )}
            {running && (
              <span className="mpde__elapsed" aria-hidden="true">
                {elapsed}
              </span>
            )}
            {draft ? (
              <span className="mpde__actions">
                {onCancel && (
                  <button type="button" className="mpde__btn mpde__btn--secondary" onClick={() => onCancel()}>
                    {t("Cancel", "取消")}
                  </button>
                )}
                {onRun && (
                  <button
                    type="button"
                    className="mpde__btn mpde__btn--primary"
                    disabled={!!locked || !!blocked || !count || !!extra.trim()}
                    {...held(request.state)}
                    onClick={() => request.run(() => onRun(steps.filter((s) => s.id !== removing)))}
                  >
                    {fields ? t("Confirm and run", "确认并执行") : t("Run plan", "运行计划")}
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M5.5 3.8v8.4L12 8z" />
                    </svg>
                  </button>
                )}
              </span>
            ) : phase === "done" && onRun ? (
              <span className="mpde__actions">
                <button
                  type="button"
                  className="mpde__btn mpde__btn--secondary mpde__again"
                  {...held(request.state)}
                  onClick={() => request.run(() => onRun(steps.slice()))}
                >
                  <Replay />
                  {t("Run again", "再次运行")}
                </button>
              </span>
            ) : null}
          </div>
        </div>
        <p className="mpde__sr" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  );
}
