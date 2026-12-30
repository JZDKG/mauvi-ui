// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconChevronDown } from "./icons";

export type HealthRunStatus = "success" | "failed" | "retry";

export interface HealthRun {
  status: HealthRunStatus;
  label?: string;
  detail?: string;
}

export interface HealthError {
  title: string;
  time: string;
}

export interface AgentHealthCardLabels {
  defaultName?: string;
  levelHealthy?: string;
  levelDegraded?: string;
  levelCritical?: string;
  runSuccess?: string;
  runFailed?: string;
  runRetry?: string;
  legendSuccess?: string;
  legendRetry?: string;
  legendFailed?: string;
  metricSuccessRate?: string;
  metricAvgResponse?: string;
  metricErrorRate?: string;
  recentRunsHeading?: (count: number) => string;
  recentRunsAria?: (count: number) => string;
  emptyRuns?: string;
  runFallbackLabel?: (index: number) => string;
  runBarAria?: (runLabel: string, statusLabel: string, detail?: string) => string;
  recentErrorsHeading?: string;
}

export interface AgentHealthCardProps {
  name?: string;
  /** 成功率，百分比数值，如 94.6 */
  successRate?: number;
  /** 平均响应文案，如「1.8s」 */
  avgResponse?: string;
  /** 错误率，百分比数值，如 3.2 */
  errorRate?: number;
  runs?: HealthRun[];
  errors?: HealthError[];
  labels?: AgentHealthCardLabels;
}

const DEFAULT_LABELS: Required<AgentHealthCardLabels> = {
  defaultName: "Mauvi Primary Agent",
  levelHealthy: "Healthy",
  levelDegraded: "Degraded",
  levelCritical: "Critical",
  runSuccess: "Succeeded",
  runFailed: "Failed",
  runRetry: "Succeeded on retry",
  legendSuccess: "Success",
  legendRetry: "Retried",
  legendFailed: "Failed",
  metricSuccessRate: "Success rate",
  metricAvgResponse: "Avg response",
  metricErrorRate: "Error rate",
  recentRunsHeading: (count) => `Last ${count} ${count === 1 ? "run" : "runs"}`,
  recentRunsAria: (count) => `Last ${count} run records`,
  emptyRuns: "No run records yet",
  runFallbackLabel: (index) => `Run #${index}`,
  runBarAria: (runLabel, statusLabel, detail) =>
    `${runLabel} ${statusLabel}${detail ? `, ${detail}` : ""}`,
  recentErrorsHeading: "Recent errors",
};

const DEFAULT_RUNS: HealthRun[] = [
  { status: "success", label: "09:02", detail: "Summarized session history · 1.6s" },
  { status: "success", label: "09:14", detail: "Updated demo fixtures · 2.1s" },
  { status: "success", label: "09:31", detail: "Typecheck passed · 0.9s" },
  { status: "retry", label: "09:47", detail: "Transient socket jitter, succeeded on retry" },
  { status: "success", label: "10:05", detail: "Refreshed showcase build · 1.8s" },
  { status: "success", label: "10:22", detail: "Answered quota query · 1.2s" },
  { status: "failed", label: "10:40", detail: "GitHub API timeout (30s)" },
  { status: "success", label: "11:03", detail: "Compiled daily digest · 3.4s" },
  { status: "success", label: "11:19", detail: "Patched ANSI parser · 2.6s" },
  { status: "success", label: "11:36", detail: "Synced barrel exports · 1.1s" },
  { status: "retry", label: "12:02", detail: "HTTP 429 rate limit, succeeded after backoff" },
  { status: "success", label: "12:18", detail: "Reviewed PR #12 · 2.9s" },
  { status: "success", label: "12:41", detail: "Published preview build · 1.7s" },
  { status: "success", label: "13:05", detail: "Sent schedule reminder · 0.8s" },
];

const DEFAULT_ERRORS: HealthError[] = [
  { title: "GitHub API timeout: GET /repos/JZDKG/mauvi-ui", time: "10:40" },
  { title: "HTTP 429 rate limit — automatically retried with backoff", time: "12:02" },
  { title: "Subprocess exited with code 1 (tsc type error)", time: "Yesterday 22:17" },
];

type HealthLevel = "healthy" | "degraded" | "critical";

const EASE_OUT = muiMotion.ease.out;

const clampPct = (v: number) => (Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0);

function healthLevel(successRate: number, errorRate: number): HealthLevel {
  if (successRate >= 95 && errorRate < 2) return "healthy";
  if (successRate >= 85 && errorRate < 8) return "degraded";
  return "critical";
}

function useAnimatedPct(target: number, reduceMotion: boolean | null) {
  const mv = useMotionValue(target);
  const ref = useRef<HTMLSpanElement>(null);
  const initialRef = useRef(`${target.toFixed(1)}%`);

  useEffect(() => {
    const sync = (v: number) => {
      if (ref.current) ref.current.textContent = `${v.toFixed(1)}%`;
    };
    sync(mv.get());
    return mv.on("change", sync);
  }, [mv]);

  useEffect(() => {
    if (reduceMotion) {
      mv.jump(target);
      return;
    }
    const ctrl = animate(mv, target, { duration: 0.45, ease: EASE_OUT });
    return () => ctrl.stop();
  }, [target, reduceMotion, mv]);

  return { ref, initial: initialRef.current };
}

export function AgentHealthCard({
  name: nameProp,
  successRate = 94.6,
  avgResponse = "1.8s",
  errorRate = 3.2,
  runs = DEFAULT_RUNS,
  errors = DEFAULT_ERRORS,
  labels,
}: AgentHealthCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const name = nameProp ?? L.defaultName;
  const runLabels: Record<HealthRunStatus, string> = {
    success: L.runSuccess,
    failed: L.runFailed,
    retry: L.runRetry,
  };
  const levelLabels: Record<HealthLevel, string> = {
    healthy: L.levelHealthy,
    degraded: L.levelDegraded,
    critical: L.levelCritical,
  };
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorsPanelId = useId();
  const tipIdBase = useId();

  const safeSuccess = clampPct(successRate);
  const safeError = clampPct(errorRate);
  const level = healthLevel(safeSuccess, safeError);

  const successNum = useAnimatedPct(safeSuccess, reduceMotion);
  const errorNum = useAnimatedPct(safeError, reduceMotion);

  const cancelHide = () => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const scheduleHide = (idx: number) => {
    cancelHide();
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      setActiveBar((cur) => (cur === idx ? null : cur));
    }, 80);
  };

  useEffect(() => () => cancelHide(), []);

  useEffect(() => {
    if (activeBar === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelHide();
        setActiveBar(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeBar]);

  useEffect(() => {
    setActiveBar((cur) => (cur !== null && cur >= runs.length ? null : cur));
  }, [runs.length]);

  const activeRun = activeBar !== null ? runs[activeBar] : null;
  const activeTipId = activeBar !== null ? `${tipIdBase}-tip-${activeBar}` : undefined;
  const barColor =
    level === "healthy"
      ? "var(--mui-green)"
      : level === "degraded"
        ? "var(--mui-amber)"
        : "var(--mui-red)";

  const tipLeftPct =
    activeBar !== null && runs.length > 0
      ? ((activeBar + 0.5) / runs.length) * 100
      : 50;
  const tipShift =
    activeBar === null || runs.length <= 1
      ? "-50%"
      : activeBar === 0
        ? "0%"
        : activeBar === runs.length - 1
          ? "-100%"
          : "-50%";
  const tipPosLeft =
    activeBar === null || runs.length <= 1
      ? "50%"
      : activeBar === 0
        ? "0%"
        : activeBar === runs.length - 1
          ? "100%"
          : `${tipLeftPct}%`;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-ahc"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      >
        <style>{muiTokens + css}</style>
        <div className="mui-ahc-head">
          <span className="mui-ahc-name">{name}</span>
          <span className={`mui-ahc-level ${level}`}>
            <i className="mui-ahc-level-dot" aria-hidden="true" />
            {levelLabels[level]}
          </span>
        </div>

        <div className="mui-ahc-metrics">
          <div className="mui-ahc-metric">
            <div className="mui-ahc-metric-value">
              <span className="mui-ahc-sr">{safeSuccess.toFixed(1)}%</span>
              <span ref={successNum.ref} aria-hidden="true">{successNum.initial}</span>
            </div>
            <div className="mui-ahc-metric-label">{L.metricSuccessRate}</div>
          </div>
          <div className="mui-ahc-metric">
            <div className="mui-ahc-metric-value">{avgResponse}</div>
            <div className="mui-ahc-metric-label">{L.metricAvgResponse}</div>
          </div>
          <div className="mui-ahc-metric">
            <div className="mui-ahc-metric-value">
              <span className="mui-ahc-sr">{safeError.toFixed(1)}%</span>
              <span ref={errorNum.ref} aria-hidden="true">{errorNum.initial}</span>
            </div>
            <div className="mui-ahc-metric-label">{L.metricErrorRate}</div>
          </div>
        </div>

        <div
          className="mui-ahc-rail"
          role="progressbar"
          aria-label={L.metricSuccessRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(safeSuccess)}
          aria-valuetext={`${safeSuccess.toFixed(1)}%, ${levelLabels[level]}`}
        >
          <motion.span
            className="mui-ahc-rail-fill"
            style={{ backgroundColor: barColor }}
            initial={reduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: safeSuccess / 100 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT }}
          />
        </div>

        <div className="mui-ahc-runs-head">
          <span>{L.recentRunsHeading(runs.length)}</span>
          <span className="mui-ahc-legend">
            <i className="success" aria-hidden="true" />{L.legendSuccess}{" "}
            <i className="retry" aria-hidden="true" />{L.legendRetry}{" "}
            <i className="failed" aria-hidden="true" />{L.legendFailed}
          </span>
        </div>

        {runs.length === 0 ? (
          <div className="mui-ahc-empty">{L.emptyRuns}</div>
        ) : (
          <div
            className="mui-ahc-bars-wrap"
            onMouseLeave={() => {
              if (activeBar !== null) scheduleHide(activeBar);
            }}
          >
            <AnimatePresence>
              {activeRun && activeBar !== null && activeTipId && (
                <motion.span
                  key={activeBar}
                  id={activeTipId}
                  role="tooltip"
                  className="mui-ahc-tooltip"
                  style={{ left: tipPosLeft, x: tipShift }}
                  initial={reduceMotion ? false : { opacity: 0, y: 3, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.97 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                  onMouseEnter={cancelHide}
                  onMouseLeave={() => scheduleHide(activeBar)}
                >
                  <strong>
                    {activeRun.label ? `${activeRun.label} · ` : ""}
                    {runLabels[activeRun.status]}
                  </strong>
                  {activeRun.detail && <span>{activeRun.detail}</span>}
                </motion.span>
              )}
            </AnimatePresence>

            <div className="mui-ahc-bars" role="group" aria-label={L.recentRunsAria(runs.length)}>
              {runs.map((run, i) => {
                const isActive = activeBar === i;
                const dimmed = activeBar !== null && !isActive;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`mui-ahc-bar-btn${dimmed ? " is-dimmed" : ""}`}
                    aria-label={L.runBarAria(run.label ?? L.runFallbackLabel(i + 1), runLabels[run.status], run.detail)}
                    aria-describedby={isActive ? activeTipId : undefined}
                    onMouseEnter={() => { cancelHide(); setActiveBar(i); }}
                    onMouseLeave={() => scheduleHide(i)}
                    onFocus={() => { cancelHide(); setActiveBar(i); }}
                    onBlur={() => scheduleHide(i)}
                  >
                    <motion.span
                      className={`mui-ahc-bar ${run.status}`}
                      aria-hidden="true"
                      initial={reduceMotion ? false : { scaleY: 0, opacity: 0.4 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { duration: 0.26, delay: Math.min(i * 0.02, 0.24), ease: EASE_OUT }
                      }
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {errors.length > 0 && (
          <>
            <button
              type="button"
              className="mui-ahc-errors-toggle"
              aria-expanded={open}
              aria-controls={errorsPanelId}
              onClick={() => setOpen((v) => !v)}
            >
              <span>{L.recentErrorsHeading}</span>
              <span className="mui-ahc-errors-count">{errors.length}</span>
              <motion.span
                className="mui-ahc-chevron-wrap"
                animate={{ rotate: open ? 180 : 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
                aria-hidden="true"
              >
                <IconChevronDown size={15} className="mui-ahc-chevron" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  key="errors-panel"
                  id={errorsPanelId}
                  style={{ overflow: "hidden" }}
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
                >
                  <ul className="mui-ahc-errors" role="list">
                    {errors.map((err, i) => (
                      <li key={i} className="mui-ahc-error">
                        <i className="mui-ahc-error-dot" aria-hidden="true" />
                        <span className="mui-ahc-error-title">{err.title}</span>
                        <span className="mui-ahc-error-time">{err.time}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-ahc{
  --mui-ahc-amber-text:#b45309;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-ahc{--mui-ahc-amber-text:var(--mui-amber)}
.mui-ahc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ahc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-ahc-name{font-size:14px;font-weight:600;color:var(--mui-text)}
.mui-ahc-level{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.mui-ahc-level-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ahc-level.healthy{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ahc-level.healthy .mui-ahc-level-dot{background:var(--mui-green)}
.mui-ahc-level.degraded{background:var(--mui-amber-soft);color:var(--mui-ahc-amber-text)}
.mui-ahc-level.degraded .mui-ahc-level-dot{background:var(--mui-amber)}
.mui-ahc-level.critical{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ahc-level.critical .mui-ahc-level-dot{background:var(--mui-red)}
.mui-ahc-metrics{display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;padding:12px 0;border-top:1px solid var(--mui-border)}
.mui-ahc-metric{padding:0 14px;min-width:0}
.mui-ahc-metric:first-child{padding-left:0}
.mui-ahc-metric + .mui-ahc-metric{border-left:1px solid var(--mui-border)}
.mui-ahc-metric-value{font-size:24px;line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--mui-text)}
.mui-ahc-metric-label{margin-top:2px;font-size:12px;color:var(--mui-muted)}
.mui-ahc-rail{height:4px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-ahc-rail-fill{display:block;width:100%;height:100%;border-radius:inherit;transform-origin:left center}
.mui-ahc-runs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:14px;font-size:12.5px;font-weight:600;color:var(--mui-text)}
.mui-ahc-legend{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:500;color:var(--mui-muted);white-space:nowrap}
.mui-ahc-legend i{width:7px;height:7px;border-radius:2px;margin-left:7px}
.mui-ahc-legend i:first-child{margin-left:0}
.mui-ahc-legend i.success{background:var(--mui-green)}
.mui-ahc-legend i.retry{background:var(--mui-amber)}
.mui-ahc-legend i.failed{background:var(--mui-red)}
.mui-ahc-empty{margin-top:8px;padding:12px;border:1px dashed var(--mui-border-strong);border-radius:10px;font-size:12.5px;color:var(--mui-muted);text-align:center}
.mui-ahc-bars-wrap{position:relative;margin-top:8px}
.mui-ahc-bars{display:flex;align-items:flex-end;gap:4px;min-height:32px}
.mui-ahc-bar-btn{position:relative;flex:1;min-width:0;min-height:32px;display:flex;align-items:flex-end;padding:0;border:0;border-radius:4px;background:transparent;cursor:pointer;transition:opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ahc-bar-btn.is-dimmed{opacity:.42}
.mui-ahc-bar-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-ahc-bar{display:block;width:100%;height:28px;border-radius:4px;transform-origin:bottom center}
.mui-ahc-bar.success{background:var(--mui-green)}
.mui-ahc-bar.retry{background:var(--mui-amber);height:20px}
.mui-ahc-bar.failed{background:var(--mui-red);height:14px}
.mui-ahc-tooltip{position:absolute;bottom:calc(100% + 8px);display:flex;flex-direction:column;gap:1px;width:max-content;max-width:220px;padding:6px 10px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);font:inherit;font-size:11.5px;line-height:1.45;text-align:left;white-space:normal;z-index:10;box-shadow:var(--mui-shadow)}
.mui-ahc-tooltip span{opacity:.8}
.mui-ahc-errors-toggle{display:flex;align-items:center;gap:7px;width:100%;min-height:34px;margin-top:14px;padding:8px 2px 2px;border:0;border-top:1px solid var(--mui-border);background:transparent;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:600;transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-ahc-errors-toggle:hover{color:var(--mui-muted)}
.mui-ahc-errors-toggle:active{transform:scale(.99)}
.mui-ahc-errors-toggle:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;border-radius:6px}
.mui-ahc-errors-count{padding:0 6px;border-radius:99px;background:var(--mui-red-soft);color:var(--mui-red);font-size:11px;font-weight:600;line-height:17px;font-variant-numeric:tabular-nums}
.mui-ahc-chevron-wrap{margin-left:auto;display:inline-flex;align-items:center;color:var(--mui-muted)}
.mui-ahc-chevron{display:block}
.mui-ahc-errors{list-style:none;margin:0;padding:8px 2px 2px;display:flex;flex-direction:column;gap:2px}
.mui-ahc-error{display:flex;align-items:baseline;gap:9px;padding:5px 0;font-size:13px}
.mui-ahc-error-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--mui-red);transform:translateY(-1px)}
.mui-ahc-error-title{flex:1;min-width:0;color:var(--mui-muted);word-break:break-word}
.mui-ahc-error-time{flex:none;color:var(--mui-muted);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
`;
