import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ComponentStyles, useHydratedReducedMotion } from "./shared";

export interface ActualStep {
  id: string;
  title: string;
  /** Milliseconds. Dependencies precede their consumers in the array. */
  plan: number;
  deps?: readonly string[];
  start?: number;
  end?: number;
  cost?: number;
  icon?: ReactNode;
}
export interface ActualProps {
  mode: "actual";
  steps: readonly ActualStep[];
  now: number;
  task?: string;
  budget?: number;
  title?: string;
  className?: string;
  locale?: "en" | "zh";
  formatTime?: (ms: number) => string;
  formatCost?: (amount: number) => string;
}

function clock(ms: number) {
  const seconds = Math.round(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
function dollars(amount: number) {
  return amount > 0 && amount < 0.005 ? "<$0.01" : "$" + amount.toFixed(2);
}
function vars(styles: Record<string, number>): CSSProperties {
  return styles as CSSProperties;
}
const flag = (value: boolean) => (value ? "" : undefined);
function duration(start: number, end: number) {
  return vars({ "--s": start, "--d": end - start });
}

function schedule(steps: readonly ActualStep[], now: number) {
  const ends = new Map<string, { plan: number; eta: number }>();
  return steps.map((step, index) => {
    const deps = step.deps ?? [];
    const base = Math.max(0, ...deps.map((id) => ends.get(id)?.plan ?? 0));
    const plan = base + step.plan;
    const start = step.start ?? Math.max(now, ...deps.map((id) => ends.get(id)?.eta ?? 0));
    const status = step.start == null ? "waiting" : step.end == null ? "running" : "done";
    const elapsed = status === "waiting" ? 0 : Math.max(0, (step.end ?? now) - start);
    const eta = start + (status === "done" ? elapsed : Math.max(step.plan, elapsed));
    ends.set(step.id, { plan, eta });
    return { ...step, index, deps, base, plannedEnd: plan, start, elapsed, status, eta };
  });
}

// Ease only forecasts. The running edge always follows the host clock.
function useForecast(rows: ReturnType<typeof schedule>, now: number, finish: number) {
  const reduced = useHydratedReducedMotion();
  const previous = useRef<{ time: number; now: number; values: Map<string, number>; finish: number } | null>(
    null,
  );
  const origin = useRef<typeof previous.current>(null);
  const [frame, paint] = useState(0);
  const [view, setView] = useState<{ values: Map<string, number>; finish: number }>();
  const signature = JSON.stringify([now, finish, rows.map((r) => [r.id, r.start, r.status])]);
  useLayoutEffect(() => {
    const time = performance.now();
    if (previous.current?.time !== time) origin.current = previous.current;
    const old = origin.current;
    const factor = !old || reduced || old.now > now ? 1 : 1 - Math.exp(-Math.min(64, time - old.time) / 110);
    let active = false;
    function glide(from: number | undefined, to: number) {
      if (from === undefined || factor === 1 || Math.abs(to - from) < 1) return to;
      active = true;
      return from + (to - from) * factor;
    }
    const values = new Map(
      rows.filter((r) => r.status === "waiting").map((r) => [r.id, glide(old?.values.get(r.id), r.start)]),
    );
    const next = { values, finish: glide(old?.finish, finish), time, now };
    previous.current = next;
    setView(next);
    if (active) {
      const id = requestAnimationFrame(() => paint((v) => v + 1));
      return () => cancelAnimationFrame(id);
    }
  }, [signature, frame, reduced]);
  return view;
}
function StateIcon({ status }: { status: string }) {
  const running = status === "running";
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={running ? "mpch__spin" : undefined}
    >
      {running ? (
        <>
          <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.22" />
          <path d="M7 2a5 5 0 0 1 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : status === "waiting" ? (
        <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      ) : (
        <path
          d="M3 7.4 5.7 10 11 4.2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function ActualChart({
  steps,
  now,
  budget,
  task,
  locale,
  title,
  className,
  formatTime: fmt = clock,
  formatCost: money = dollars,
}: ActualProps) {
  const zh = locale === "zh",
    heading = title ?? (zh ? "计划与实际" : "Plan vs actual");
  const id = useId();
  const [hover, setHover] = useState<string>(),
    [focus, setFocus] = useState<string>();
  const layer = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  useLayoutEffect(() => {
    const el = layer.current;
    if (!el) return;
    const measure = () => setTrackWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scheduleRows = schedule(steps, now);
  const planned = Math.max(0, ...scheduleRows.map((r) => r.plannedEnd));
  const finish = Math.max(0, ...scheduleRows.map((r) => r.eta));
  const done = scheduleRows.every((r) => r.status === "done");
  const spent = steps.reduce((sum, s) => sum + (s.cost ?? 0), 0);
  const view = useForecast(scheduleRows, now, finish);
  const eta = view?.finish ?? finish;
  const rows = scheduleRows.map((r) => {
    const start = r.status === "waiting" ? (view?.values.get(r.id) ?? r.start) : r.start;
    return { ...r, start, end: start + (r.eta - r.start) };
  });
  const selected = rows.find((r) => r.id === (hover ?? focus));
  const edges = selected
    ? [
        ...selected.deps.flatMap((id) => {
          const from = rows.find((r) => r.id === id);
          return from ? [[from, selected]] : [];
        }),
        ...rows.filter((r) => r.deps.includes(selected.id)).map((r) => [selected, r]),
      ]
    : [];
  const delta = Math.round((finish - planned) / 1000);
  const state = delta < 0 ? "early" : delta > 0 ? "late" : "on";
  const early = delta < 0;
  const verdict =
    delta === 0
      ? zh
        ? "按计划"
        : "On plan"
      : zh
        ? (early ? "提前" : "延迟") + Math.abs(delta) + " 秒"
        : early
          ? -delta + "s " + (done ? "early" : "ahead")
          : "+" + delta + "s " + (done ? "late" : "behind");
  const limit = Math.max(1000, planned, finish);
  const unit =
    [1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000, 600000, 1800000, 3600000].find(
      (u) => limit <= u * 7.5,
    ) ?? Math.ceil(limit / 7);
  const range = Math.ceil((limit * 1.23) / unit) * unit;
  function stat(label: string, value: string, goal?: string, over = false) {
    return (
      <div className="mpch__stat" data-over={flag(over)}>
        <dt>{label}</dt>
        <dd>
          <b className="mpch__live" data-live={flag(!done)}>
            {value}
          </b>
          {goal && <span> / {goal}</span>}
        </dd>
      </div>
    );
  }
  return (
    <>
      <ComponentStyles name="plan-actual" css={chartCss} />
      <div
        className={["mpch mui-anim", className].filter(Boolean).join(" ")}
        style={vars({ "--mpch-range": range, "--mpch-rows": steps.length })}
      >
        <header className="mpch__head">
          <span className="mpch__mark">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1.5" y="2.5" width="7" height="3" rx="1.5" fill="currentColor" />
              <rect x="5" y="6.5" width="8" height="3" rx="1.5" fill="currentColor" opacity="0.6" />
              <rect x="8.5" y="10.5" width="6" height="3" rx="1.5" fill="currentColor" opacity="0.32" />
            </svg>
          </span>
          <span className="mpch__title" id={id} dir="auto" title={heading}>
            {heading}
          </span>
          <span className="mpch__task" dir="auto" title={task}>
            {task}
          </span>
          <dl className="mpch__stats">
            {stat(zh ? "用时" : "Time", fmt(done ? finish : now), fmt(planned))}
            {(budget != null || steps.some((s) => s.cost != null)) &&
              stat(
                zh ? "费用" : "Cost",
                money(spent),
                budget != null ? money(budget) : undefined,
                budget != null && spent > budget,
              )}
          </dl>
          <span className="mpch__verdict" data-state={state}>
            {verdict}
          </span>
        </header>
        <div className="mpch__body" role="list" aria-labelledby={id} data-focus={flag(!!selected)}>
          <div ref={layer} className="mpch__layer" aria-hidden="true">
            {Array.from({ length: range / unit - 1 }, (_, i) => (
              <span
                key={(i + 1) * unit}
                className="mpch__tick"
                data-flip={flag(trackWidth > 0 && ((range - (i + 1) * unit) * trackWidth) / range < 40)}
                style={vars({ "--v": (i + 1) * unit })}
              >
                <span>{fmt((i + 1) * unit)}</span>
              </span>
            ))}
            {delta !== 0 && (
              <span
                className="mpch__gap"
                data-state={state}
                style={duration(Math.min(eta, planned), Math.max(eta, planned))}
              />
            )}
            <span
              className="mpch__finish"
              data-kind="plan"
              data-side={early ? "right" : "left"}
              style={vars({ "--v": planned })}
            >
              <span>
                {zh ? "计划 " : "Plan "}
                {fmt(planned)}
              </span>
            </span>
            <span
              className="mpch__finish"
              data-kind="eta"
              data-side={early ? "left" : "right"}
              data-state={state}
              data-hidden={flag(!delta)}
              style={vars({ "--v": eta })}
            >
              <span>
                {done ? (zh ? "完成" : "Done") : zh ? "预计" : "ETA"} {fmt(finish)}
              </span>
            </span>
            {!done && <span className="mpch__now" style={vars({ "--v": now })} />}
          </div>
          <div className="mpch__axis" aria-hidden="true">
            {zh ? "步骤" : "Step"}
          </div>
          {rows.map((r) => {
            const { status, start, end, elapsed, plan } = r;
            const waiting = status === "waiting",
              running = status === "running",
              hot = selected === r;
            const cost = r.cost == null || waiting ? null : money(r.cost);
            const diff = Math.round((elapsed - plan) / 1000);
            const over = elapsed > plan;
            const showDiff = !waiting && Math.abs(diff) >= 2 && (!running || over);
            const tag = Math.max(end, r.plannedEnd);
            const width =
              36 + (showDiff ? 27 + 7 * String(Math.abs(diff)).length : 0) + (hot && cost ? 45 : 0);
            const before =
              trackWidth > 0 &&
              (1 - tag / range) * trackWidth < width + 3 &&
              Math.min(start, r.base) > range - tag;
            const delay = fmt(Math.max(0, start - now));
            const info = zh
              ? waiting
                ? "约 " + delay + " 后开始"
                : (running ? "已运行 " : "用时 ") + fmt(elapsed) + "，计划 " + fmt(plan)
              : waiting
                ? "starts in about " + delay
                : running
                  ? "running for " + fmt(elapsed) + " of " + fmt(plan) + " planned"
                  : "took " + fmt(elapsed) + ", planned " + fmt(plan);
            return (
              <div
                className="mpch__row"
                key={r.id}
                role="listitem"
                tabIndex={0}
                aria-label={r.title + (zh ? "，" : ": ") + info + (cost ? ", " + cost : "")}
                data-status={status}
                data-focus={flag(hot)}
                data-lit={flag(hot || edges.some((pair) => pair.includes(r)))}
                onPointerEnter={() => setHover(r.id)}
                onPointerLeave={() => setHover(undefined)}
                onFocus={() => setFocus(r.id)}
                onBlur={() => setFocus(undefined)}
              >
                <span className="mpch__name">
                  <span className="mpch__state" data-status={status}>
                    <StateIcon key={String(running)} status={status} />
                  </span>
                  {r.icon && <span className="mpch__icon">{r.icon}</span>}
                  <span className="mpch__label" dir="auto" title={r.title}>
                    {r.title}
                  </span>
                </span>
                <span className="mpch__track">
                  {(waiting || (running && elapsed < plan)) && (
                    <span
                      className="mpch__bar"
                      data-kind="forecast"
                      data-rest={flag(running)}
                      style={duration(start + elapsed, end)}
                    />
                  )}
                  {!waiting && (
                    <span
                      className="mpch__bar"
                      data-kind="actual"
                      data-status={status}
                      data-over={flag(over)}
                      style={duration(start, start + elapsed)}
                    />
                  )}
                  {over && (
                    <span
                      className="mpch__bar"
                      data-kind="over"
                      data-status={status}
                      style={duration(start + plan, end)}
                    />
                  )}
                  <span className="mpch__ghost" style={duration(r.base, r.plannedEnd)} />
                  <span
                    className="mpch__tag"
                    data-side={before ? "before" : "after"}
                    data-status={status}
                    style={vars({ "--s": before ? Math.min(start, r.base) : tag, "--tw": width })}
                  >
                    {waiting ? fmt(plan) : <span className="mpch__took">{fmt(elapsed)}</span>}
                    {showDiff && (
                      <span className="mpch__diff" data-late={flag(over)}>
                        {(over ? "+" : "−") + Math.abs(diff) + (zh ? "秒" : "s")}
                      </span>
                    )}
                    {hot && cost && <span className="mpch__cost">{cost}</span>}
                  </span>
                </span>
              </div>
            );
          })}
          <div className="mpch__links" aria-hidden="true">
            {edges.map(([a, b]) => (
              <span
                key={a.id + "-" + b.id}
                className="mpch__link"
                style={vars({
                  "--a0": a.start,
                  "--a1": a.end,
                  "--b0": b.start,
                  "--from": a.index,
                  "--to": b.index,
                })}
              />
            ))}
          </div>
          <div className="mpch__foot" aria-hidden="true">
            <span className="mpch__key" data-kind="plan">
              {zh ? "计划" : "Plan"}
            </span>
            <span className="mpch__key" data-kind="actual">
              {zh ? "实际" : "Actual"}
            </span>
            <span className="mpch__key" data-kind="over">
              {zh ? "超时" : "Over plan"}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
const chartCss = `
@property --mpch-range { syntax: "<number>"; inherits: true; initial-value: 60000; }
.mpch {
  --mpch-card: #ffffff;
  --mpch-strong: var(--mui-plan-ink, #000000);
  --mpch-ink: var(--mui-plan-ink, rgba(0, 0, 0, 0.88));
  --mpch-text: var(--mui-plan-muted, rgba(0, 0, 0, 0.61));
  --mpch-muted: var(--mui-plan-muted, rgba(0, 0, 0, 0.45));
  --mpch-faint: var(--mui-plan-placeholder, rgba(0, 0, 0, 0.27));
  --mpch-line: var(--mui-plan-border, rgba(0, 0, 0, 0.06));
  --mpch-grid: rgba(0, 0, 0, 0.04);
  --mpch-hover: var(--mui-plan-subtle, rgba(0, 0, 0, 0.018));
  --mpch-accent: var(--mui-accent);
  --mpch-now: rgba(0, 96, 226, 0.4);
  --mpch-ghost: rgba(0, 0, 0, 0.26);
  --mpch-link: color-mix(in srgb, #000000 50%, var(--mpch-card));
  --mpch-actual-bg: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 10%, transparent);
  --mpch-actual-edge: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 30%, transparent);
  --mpch-actual-mark: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 72%, transparent);
  --mpch-over-bg: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 15%, transparent);
  --mpch-over-edge: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 42%, transparent);
  --mpch-over-ink: var(--mui-plan-warning, #b25e00);
  --mpch-forecast-bg: rgba(0, 0, 0, 0.035);
  --mpch-forecast-edge: rgba(0, 0, 0, 0.07);
  --mpch-early-ink: #007d2ee0;
  --mpch-early-fill: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 10%, transparent);
  --mpch-shine: rgba(0, 0, 0, 0.1);
  --mpch-late-bg: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 7%, transparent);
  --mpch-early-bg: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 6%, transparent);
  --mpch-focus: var(--mui-plan-focus, rgba(0, 96, 226, 0.7));
  --mpch-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mpch-row: 32px;
  --mpch-bar: 14px;
  --mpch-axis: 30px;
  --mpch-foot: 40px;
  --mpch-name: 188px;
  --mpch-pad: 16px;
  --mpch-gap: 14px;
  --mpch-end: 16px;
  --mpch-ease: var(--mui-ease-glide);
  position: relative;
  box-sizing: border-box;
  width: 100%;
  border-radius: calc(var(--mui-plan-radius-lg, 10px) + 2px);
  background: var(--mui-plan-surface, var(--mpch-card));
  box-shadow: var(--mui-plan-shadow-card, var(--mpch-shadow));
  container: mpch / inline-size;
  font-family: var(--mui-plan-font, var(--mui-reference-font));
  font-size: 13px;
  font-weight: var(--mui-weight-regular);
  line-height: 20px;
  color: var(--mpch-text);
  text-align: left;
  -webkit-font-smoothing: antialiased;
  transition: --mpch-range 700ms var(--mpch-ease);
  }
.mpch *, .mpch ::before, .mpch ::after { box-sizing: border-box; }
.mpch svg { display: block; flex: 0 0 auto; }
.mpch__head { display: flex; align-items: center; gap: 8px; min-width: 0px; padding: 12px 14px 12px 16px; border-bottom: 0.5px solid var(--mpch-line); }
.mpch__mark { display: grid; flex: 0 0 auto; place-items: center; width: 16px; color: var(--mpch-accent); }
.mpch__title { flex: 0 1 auto; min-width: 0px; overflow: hidden; font-weight: var(--mui-weight-medium); color: var(--mpch-strong); white-space: nowrap; text-overflow: ellipsis; }
.mpch__task { flex: 1 1 0%; min-width: 0px; overflow: hidden; color: var(--mpch-muted); white-space: nowrap; text-overflow: ellipsis; }
.mpch__stats { display: flex; flex: 0 0 auto; align-items: center; gap: 14px; margin: 0px 4px 0px 0px; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mpch__stat { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.mpch__stat dt { color: var(--mpch-muted); }
.mpch__stat dd { margin: 0px; font-weight: var(--mui-weight-medium); color: var(--mpch-ink); transition: color 300ms; }
.mpch__stat dd > span { font-weight: var(--mui-weight-regular); color: var(--mpch-muted); }
.mpch__stat[data-over] dd { color: var(--mpch-over-ink); }
.mpch__live { font-weight: inherit; }
.mpch__live[data-live] { background: linear-gradient(90deg,currentColor 0%,currentColor 38%,var(--mpch-shine) 50%,currentColor 62%,currentColor 100%) 0 0 / 300% 100%; background-clip: text; -webkit-text-fill-color: transparent; animation: 900ms linear 0s infinite normal none running mpch-shine; }
.mpch__verdict { flex: 0 0 auto; min-width: 92px; height: 22px; padding: 0px 8px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); background: var(--mui-plan-subtle, rgba(0, 0, 0, 0.045)); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 22px; color: var(--mpch-text); text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap; transition: background-color 300ms, color 300ms; }
.mpch__verdict[data-state="late"] { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__verdict[data-state="early"] { background: var(--mpch-early-fill); color: var(--mpch-early-ink); }
.mpch__body { position: relative; padding-bottom: 0px; }
.mpch__layer { position: absolute; top: 0px; bottom: 0px; left: calc(var(--mpch-pad) + var(--mpch-name) + var(--mpch-gap)); right: var(--mpch-end); pointer-events: none; }
.mpch__tick { position: absolute; top: 0px; bottom: var(--mpch-foot); left: calc(var(--v) * 100% / var(--mpch-range)); width: 0.5px; background: var(--mpch-grid); animation: 420ms ease 0s 1 normal both running mpch-fade; }
.mpch__tick[data-flip] > span { left: auto; right: 6px; }
.mpch__tick > span { position: absolute; top: 7px; left: 6px; font-size: 12px; line-height: 16px; color: var(--mpch-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.mpch__now { position: absolute; top: var(--mpch-axis); bottom: var(--mpch-foot); left: calc(var(--v) * 100% / var(--mpch-range)); width: 1px; background: var(--mpch-now); }
.mpch__now::before { content: ""; position: absolute; top: -2.5px; left: -2px; width: 5px; height: 5px; border-radius: 50%; background: var(--mpch-accent); box-shadow: 0 0 0 3px var(--mui-plan-surface, var(--mpch-card)); }
.mpch__gap { position: absolute; top: var(--mpch-axis); bottom: calc(var(--mpch-foot) - 1px); left: calc(var(--s) * 100% / var(--mpch-range)); width: calc(var(--d) * 100% / var(--mpch-range)); background: var(--mpch-late-bg); animation: 300ms ease 0s 1 normal both running mpch-fade; }
.mpch__gap[data-state="early"] { background: var(--mpch-early-bg); }
.mpch__finish { position: absolute; top: var(--mpch-axis); bottom: calc(var(--mpch-foot) - 6px); left: calc(var(--v) * 100% / var(--mpch-range)); width: 0px; border-left: 1px dashed var(--mpch-ghost); }
.mpch__finish[data-kind="eta"] { border-left: 1px solid var(--mpch-over-edge); }
.mpch__finish[data-kind="eta"][data-state="early"] { border-left-color: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 45%, transparent); }
.mpch__finish[data-kind="eta"][data-hidden] { opacity: 0; }
.mpch__finish > span { position: absolute; top: calc(100% + 2px); height: 20px; padding: 0px 6px; border-radius: var(--mui-plan-radius-sm, 5px); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 20px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.mpch__finish[data-side="left"] > span { right: -1px; border-top-right-radius: 0px; }
.mpch__finish[data-side="right"] > span { left: -1px; border-top-left-radius: 0px; }
.mpch__finish[data-kind="plan"] > span { background: var(--mui-plan-subtle, rgba(0, 0, 0, 0.045)); color: var(--mpch-text); }
.mpch__finish[data-kind="eta"] > span { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__finish[data-kind="eta"][data-state="early"] > span { background: var(--mpch-early-fill); color: var(--mpch-early-ink); }
.mpch__finish[data-kind="plan"]:has(~ .mpch__finish[data-hidden]) > span { right: auto; left: 50%; transform: translateX(-50%); border-radius: var(--mui-plan-radius-sm, 5px); }
.mpch__links { position: absolute; top: 0px; bottom: 0px; z-index: 1; left: calc(var(--mpch-pad) + var(--mpch-name) + var(--mpch-gap)); right: var(--mpch-end); pointer-events: none; }
.mpch__link { position: absolute; top: calc(var(--mpch-axis) + var(--from) * var(--mpch-row) + var(--mpch-row) / 2 + var(--mpch-bar) / 2); --x0: max(calc(var(--a0) * 100% / var(--mpch-range) + 3px), min(calc(var(--a1) * 100% / var(--mpch-range)), calc(var(--b0) * 100% / var(--mpch-range) - 12px))); left: calc(var(--x0) - 0.5px); width: calc(var(--b0) * 100% / var(--mpch-range) - var(--x0) + 0.5px); height: calc((var(--to) - var(--from)) * var(--mpch-row) - var(--mpch-bar) / 2); border-bottom-left-radius: 5px; border-left: 1px solid var(--mpch-link); border-bottom: 1px solid var(--mpch-link); animation: mpch-draw 260ms var(--mpch-ease) both; }
.mpch__link::before, .mpch__link::after { content: ""; position: absolute; width: 5px; height: 5px; border: 1px solid var(--mpch-link); border-radius: 1px; background: var(--mui-plan-surface, var(--mpch-card)); }
.mpch__link::before { top: -2.5px; left: -3px; }
.mpch__link::after { right: -2.5px; bottom: -3px; background: var(--mpch-link); }
.mpch__axis { display: flex; align-items: center; height: var(--mpch-axis); padding-left: var(--mpch-pad); border-bottom: 0.5px solid var(--mpch-line); font-size: 10px; font-weight: var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mpch-muted); }
.mpch__row { position: relative; display: grid; grid-template-columns: var(--mpch-name) minmax(0, 1fr); column-gap: var(--mpch-gap); height: var(--mpch-row); padding: 0 var(--mpch-end) 0 var(--mpch-pad); outline: none; transition: background-color 140ms, opacity 200ms; }
.mpch__row:hover, .mpch__row[data-focus] { background: var(--mpch-hover); }
.mpch__row:focus-visible { border-radius:6px; outline: 2px solid var(--mpch-focus); outline-offset: -2px; }
.mpch__body[data-focus] .mpch__row:not([data-lit]) { opacity: 0.45; }
.mpch__name { display: flex; align-items: center; gap: 8px; min-width: 0px; }
.mpch__state { display: grid; flex: 0 0 auto; place-items: center; width: 16px; color: var(--mpch-faint); transition: color 240ms; }
.mpch__state[data-status="running"] { color: var(--mpch-accent); }
.mpch__state[data-status="done"] { color: var(--mpch-muted); }
.mpch__state > svg { animation: mpch-pop 240ms var(--mpch-ease) both; }
.mpch__spin { animation: 900ms linear 0s infinite normal none running mpch-spin !important; }
.mpch__icon { display: grid; flex: 0 0 auto; place-items: center; width: 20px; height: 20px; border-radius: 5px; background: var(--mpch-card); box-shadow: var(--mpch-shadow); }
.mpch__icon > :is(svg, img) { width: 12px; height: 12px; object-fit: contain; }
.mpch__label { min-width: 0px; overflow: hidden; color: var(--mpch-ink); text-align: start; white-space: nowrap; text-overflow: ellipsis; transition: color 240ms; }
.mpch__row[data-status="waiting"] .mpch__label { color: var(--mpch-text); }
.mpch__track { position: relative; min-width: 0px; height: var(--mpch-row); }
.mpch__bar, .mpch__ghost { position: absolute; top: calc(50% - var(--mpch-bar) / 2); left: calc(var(--s) * 100% / var(--mpch-range)); width: max(2px, calc(var(--d) * 100% / var(--mpch-range))); height: var(--mpch-bar); border-radius: 4px; }
.mpch__bar { overflow: hidden; background: var(--k-bg); box-shadow: inset 0 0 0 0.5px var(--k-edge); }
.mpch__bar[data-kind="actual"] { --k-bg: var(--mpch-actual-bg); --k-edge: var(--mpch-actual-edge); }
.mpch__row:is(:hover, [data-focus]) .mpch__bar[data-kind="actual"] { box-shadow: inset 0 0 0 1px var(--mpch-actual-mark); }
.mpch__bar[data-kind="over"] { --k-bg: var(--mpch-over-bg); --k-edge: var(--mpch-over-edge); border-top-left-radius: 0px; border-bottom-left-radius: 0px; background: linear-gradient(var(--k-bg), var(--k-bg)), var(--mui-plan-surface, var(--mpch-card)); animation: 200ms ease 0s 1 normal both running mpch-fade; }
.mpch__bar[data-kind="forecast"] { --k-bg: var(--mpch-forecast-bg); --k-edge: var(--mpch-forecast-edge); animation: 320ms ease 0s 1 normal both running mpch-fade; }
.mpch__bar[data-rest] { border-top-left-radius: 0px; border-bottom-left-radius: 0px; animation: none; }
.mpch__bar[data-status="running"]:not([data-over])::before, .mpch__bar[data-kind="over"][data-status="running"]::before { content: ""; position: absolute; inset: 0px; background: linear-gradient(90deg, transparent, var(--mpch-card), transparent) -60px 0 / 60px 100% no-repeat; opacity: 0.7; animation: 1500ms linear 0s infinite normal none running mpch-sweep; }
.mpch__bar[data-status="running"]:not([data-over])::after, .mpch__bar[data-kind="over"][data-status="running"]::after { content: ""; position: absolute; top: 0px; right: 0px; bottom: 0px; width: min(28px, 100%); background: linear-gradient(90deg, transparent, var(--k-edge)); animation: 1100ms ease-in-out 0s infinite alternate none running mpch-glow; }
.mpch__ghost { border: 1px dashed var(--mpch-ghost); pointer-events: none; }
.mpch__tag { position: absolute; top: calc(50% - 9px); display: flex; align-items: center; gap: 5px; height: 18px; padding: 0px 4px; border-radius: calc(var(--mui-plan-radius-sm, 5px) - 1px); background: var(--mui-plan-surface, var(--mpch-card)); font-size: 12px; line-height: 16px; color: var(--mpch-text); white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }
.mpch__tag[data-side="after"] { left: max(0px, min(calc(var(--s) * 100% / var(--mpch-range) + 3px), calc(100% - var(--tw) * 1px))); }
.mpch__tag[data-side="before"] { right: max(0px, min(calc(100% - var(--s) * 100% / var(--mpch-range) + 3px), calc(100% - var(--tw) * 1px))); }
.mpch__tag[data-status="waiting"] { color: var(--mpch-faint); }
.mpch__cost { color: var(--mpch-text); animation: mpch-pop 180ms var(--mpch-ease) both; }
.mpch__cost::before { content: "·"; margin-right: 5px; color: var(--mpch-faint); }
.mpch__row:is(:hover, [data-focus]) .mpch__tag { background: none; }
.mpch__took { color: var(--mpch-ink); }
.mpch__diff { height: 16px; padding: 0px 4px; border-radius: calc(var(--mui-plan-radius-sm, 5px) - 1px); background: var(--mpch-early-fill); font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mpch-early-ink); animation: mpch-pop 220ms var(--mpch-ease) both; }
.mpch__diff[data-late] { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__foot { display: flex; align-items: center; gap: 14px; height: var(--mpch-foot); margin-top: 4px; padding-left: var(--mpch-pad); border-top: 0.5px solid var(--mpch-line); font-size: 12px; line-height: 16px; color: var(--mpch-muted); }
.mpch__key { display: flex; align-items: center; gap: 6px; }
.mpch__key::before { content: ""; width: 14px; height: 8px; border-radius: 2.5px; }
.mpch__key[data-kind="plan"]::before { border: 1px dashed var(--mpch-ghost); }
.mpch__key[data-kind="actual"]::before { background: var(--mpch-actual-bg); box-shadow: inset 0 0 0 0.5px var(--mpch-actual-edge); }
.mpch__key[data-kind="over"]::before { background: var(--mpch-over-bg); box-shadow: inset 0 0 0 0.5px var(--mpch-over-edge); }
@container mpch (max-width: 560px) {
  .mpch__body { --mpch-name: 120px; --mpch-pad: 12px; --mpch-gap: 10px; --mpch-end: 12px; --mpch-foot: 14px; }
  .mpch__finish > span, .mpch__foot { visibility: hidden; }
  .mpch__head { padding: 10px 12px; }
  .mpch__task { display: none; }
  .mpch__head { flex-wrap: wrap; row-gap: 6px; }
  .mpch__verdict { margin-left: auto; }
  .mpch__stats { order: 3; flex-basis: 100%; flex-wrap: wrap; gap: 4px 16px; margin: 0px; }
  .mpch__icon { display: none; }
  .mpch__foot .mpch__key { display: none; }
  .mpch__tick:nth-child(2n) > span { display: none; }
}
/* Keep hidden finish labels inside small cards. Thin the axis before adjacent times collide. */
@container mpch (max-width: 350px) {
  .mpch__body { overflow: clip; }
  .mpch__tick:not(:nth-child(4n+1)) > span { display: none; }
}
@container mpch (max-width: 465px) {
  .mpch:not([data-agent-tones=reference] *) .mpch__tick[data-flip] > span { display:none; }
}
@keyframes mpch-fade {
  0% { opacity: 0; }
}
@keyframes mpch-pop {
  0% { opacity: 0; transform: scale(0.85); }
}
@keyframes mpch-draw {
  0% { opacity: 0; clip-path: inset(0px 100% 0px 0px); }
  100% { opacity: 1; clip-path: inset(-4px); }
}
@keyframes mpch-sweep {
  100% { background-position: calc(100% + 60px) 0px; }
}
@keyframes mpch-glow {
  0% { opacity: 0.45; }
  100% { opacity: 1; }
}
@keyframes mpch-spin {
  100% { transform: rotate(360deg); }
}
@keyframes mpch-shine {
  0% { background-position: 100% 0px; }
  100% { background-position: 0px 0px; }
}
@media (prefers-reduced-motion: reduce) {
  .mpch { transition: none; }
  .mpch *, .mpch ::before, .mpch ::after { animation: none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mpch {
  --mpch-card: #1c1c1f;
  --mpch-strong: var(--mui-plan-ink, #ffffff);
  --mpch-ink: var(--mui-plan-ink, rgba(255, 255, 255, 0.9));
  --mpch-text: var(--mui-plan-muted, rgba(255, 255, 255, 0.62));
  --mpch-muted: var(--mui-plan-muted, rgba(255, 255, 255, 0.45));
  --mpch-faint: var(--mui-plan-placeholder, rgba(255, 255, 255, 0.28));
  --mpch-line: var(--mui-plan-border, rgba(255, 255, 255, 0.08));
  --mpch-grid: rgba(255, 255, 255, 0.05);
  --mpch-hover: var(--mui-plan-subtle, rgba(255, 255, 255, 0.025));
  --mpch-accent: var(--mui-plan-blue, #4fb0fe);
  --mpch-now: color-mix(in srgb, var(--mui-plan-blue, #4fb0fe) 55%, transparent);
  --mpch-ghost: rgba(255, 255, 255, 0.3);
  --mpch-link: color-mix(in srgb, #ffffff 55%, var(--mpch-card));
  --mpch-actual-bg: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 16%, transparent);
  --mpch-actual-edge: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 38%, transparent);
  --mpch-actual-mark: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 80%, transparent);
  --mpch-over-bg: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 18%, transparent);
  --mpch-over-edge: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 45%, transparent);
  --mpch-over-ink: var(--mui-plan-warning, #ffb35c);
  --mpch-forecast-bg: rgba(255, 255, 255, 0.05);
  --mpch-forecast-edge: rgba(255, 255, 255, 0.09);
  --mpch-early-ink: var(--mui-plan-green, #5fc88a);
  --mpch-early-fill: color-mix(in srgb, var(--mui-plan-green, #7dcf9f) 14%, transparent);
  --mpch-shine: rgba(255, 255, 255, 0.4);
  --mpch-late-bg: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 7%, transparent);
  --mpch-early-bg: color-mix(in srgb, var(--mui-plan-green, #7dcf9f) 6%, transparent);
  --mpch-focus: var(--mui-plan-focus, rgba(77, 141, 255, 0.8));
  --mpch-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  }
:where(.dark, [data-theme="dark"]) .mpch :is(.mpch__verdict, .mpch__finish[data-kind="plan"] > span) { background: var(--mui-plan-subtle, rgba(255, 255, 255, 0.07)); }
.mpch:not([data-agent-tones=reference] *) {
  --mpch-strong:var(--mui-strong);
  --mpch-ink:var(--mui-text);
  --mpch-text:var(--mui-muted);
  --mpch-muted:var(--mui-muted);
  --mpch-faint:var(--mui-faint);
  --mpch-card:var(--mui-panel);
  --mpch-over-ink:var(--mui-amber);
  --mpch-early-ink:var(--mui-green-text);
  --mpch-shadow:var(--mui-shadow-card);
  font-family:var(--mui-font);
}
.mpch:not([data-agent-tones=reference] *) .mpch__live { -webkit-text-fill-color:currentColor; background:none; animation:none; }
`;
