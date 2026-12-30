// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconCopy } from "./icons";

export type ScheduleRunStatus = "success" | "failed" | "running" | "skipped";

export interface ScheduleRunRecord {
  id?: string;
  status: ScheduleRunStatus;
  timeLabel?: string;
  detail?: string;
}

export interface ScheduleCardLabels {
  activeState?: string;
  pausedState?: string;
  toggleAria?: (name: string) => string;
  copyCronAria?: (cron: string) => string;
  copiedCron?: string;
  nextRunHeading?: string;
  pausedCountdown?: string;
  runningNow?: string;
  dueNow?: string;
  recentRunsHeading?: string;
  runNow?: string;
  runningBtn?: string;
  justNowLabel?: string;
  manualDoneDetail?: string;
  statusSuccess?: string;
  statusFailed?: string;
  statusRunning?: string;
  statusSkipped?: string;
  runDotAria?: (statusLabel: string, timeLabel?: string, detail?: string) => string;
  enabledAnnouncement?: (name: string) => string;
  pausedAnnouncement?: (name: string) => string;
  triggeredAnnouncement?: (name: string) => string;
}

export interface ScheduleCardProps {
  name?: string;
  cron?: string;
  /** Human-readable schedule summary, e.g. "Weekdays at 9:00 AM" */
  description?: string;
  /** Controlled enabled state */
  enabled?: boolean;
  /** Initial enabled state when uncontrolled */
  defaultEnabled?: boolean;
  /**
   * Next execution target: Date, epoch ms (> 1e11), remaining seconds (<= 1e11),
   * or ISO timestamp string. Ticks down every second while enabled.
   */
  nextRun?: Date | number | string;
  /** Optional timezone badge, e.g. "UTC" */
  timezone?: string;
  /** Optional executor/agent tag */
  agent?: string;
  /** Recent execution history rendered as interactive status dots */
  recentRuns?: ScheduleRunRecord[];
  onToggle?: (enabled: boolean) => void;
  onRunNow?: () => void;
  labels?: ScheduleCardLabels;
}

const DEFAULT_LABELS: Required<ScheduleCardLabels> = {
  activeState: "Active",
  pausedState: "Paused",
  toggleAria: (name) => `Toggle schedule: ${name}`,
  copyCronAria: (cron) => `Copy cron expression ${cron}`,
  copiedCron: "Copied",
  nextRunHeading: "Next run in",
  pausedCountdown: "Schedule paused — automatic runs suspended",
  runningNow: "Executing scheduled run…",
  dueNow: "Starting momentarily…",
  recentRunsHeading: "Recent runs",
  runNow: "Run now",
  runningBtn: "Running…",
  justNowLabel: "Just now",
  manualDoneDetail: "1.2s · Manual run completed",
  statusSuccess: "Succeeded",
  statusFailed: "Failed",
  statusRunning: "Running",
  statusSkipped: "Skipped",
  runDotAria: (statusLabel, timeLabel, detail) =>
    [timeLabel, statusLabel, detail].filter(Boolean).join(" · "),
  enabledAnnouncement: (name) => `Enabled schedule: ${name}`,
  pausedAnnouncement: (name) => `Paused schedule: ${name}`,
  triggeredAnnouncement: (name) => `Triggered immediate run for ${name}`,
};

const DEFAULT_RECENT_RUNS: ScheduleRunRecord[] = [
  { id: "r1", status: "success", timeLabel: "Mon 09:00", detail: "11.4s · Delivered digest" },
  { id: "r2", status: "success", timeLabel: "Tue 09:00", detail: "9.8s · Delivered digest" },
  { id: "r3", status: "failed", timeLabel: "Wed 09:00", detail: "30.0s · Slack webhook timeout" },
  { id: "r4", status: "success", timeLabel: "Thu 09:00", detail: "12.1s · Recovered & sent" },
  { id: "r5", status: "skipped", timeLabel: "Fri 09:00", detail: "No new commits in window" },
  { id: "r6", status: "success", timeLabel: "Mon 09:00", detail: "10.6s · 4 PRs summarized" },
  { id: "r7", status: "success", timeLabel: "Today 09:00", detail: "8.9s · 6 PRs summarized" },
];

const DEFAULT_OFFSET_MS = (2 * 3600 + 14 * 60 + 38) * 1000;
const EASE_OUT = muiMotion.ease.out;
const SWITCH_SPRING = muiMotion.spring.snappy;

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.2 2" />
  </svg>
);

const PlayIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.5 4.8a1.2 1.2 0 0 1 1.8-1l11.2 7.2a1.2 1.2 0 0 1 0 2L8.3 20.2a1.2 1.2 0 0 1-1.8-1V4.8Z" />
  </svg>
);

function resolveTargetMs(nextRun: Date | number | string | undefined, mountTime: number): { targetMs: number | null; staticText: string | null } {
  if (nextRun === undefined) {
    return { targetMs: mountTime + DEFAULT_OFFSET_MS, staticText: null };
  }
  if (nextRun instanceof Date) {
    const t = nextRun.getTime();
    return Number.isFinite(t) ? { targetMs: t, staticText: null } : { targetMs: mountTime + DEFAULT_OFFSET_MS, staticText: null };
  }
  if (typeof nextRun === "number") {
    if (!Number.isFinite(nextRun) || nextRun <= 0) return { targetMs: mountTime, staticText: null };
    return nextRun > 1e11
      ? { targetMs: nextRun, staticText: null }
      : { targetMs: mountTime + nextRun * 1000, staticText: null };
  }
  const parsed = Date.parse(nextRun);
  if (Number.isFinite(parsed)) {
    return { targetMs: parsed, staticText: null };
  }
  return { targetMs: null, staticText: nextRun };
}

function formatCountdown(remainMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }
  if (hours > 0) {
    return `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }
  return `${pad(mins)}m ${pad(secs)}s`;
}

export function ScheduleCard({
  name = "Morning PR & CI Digest",
  cron = "0 9 * * 1-5",
  description = "Weekdays at 9:00 AM",
  enabled: enabledProp,
  defaultEnabled = true,
  nextRun,
  timezone = "UTC",
  agent = "Reporter",
  recentRuns: recentRunsProp = DEFAULT_RECENT_RUNS,
  onToggle,
  onRunNow,
  labels,
}: ScheduleCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();

  const mountRef = useRef<number>(Date.now());
  const [isEnabled, setIsEnabled] = useState<boolean>(enabledProp ?? defaultEnabled);
  const [now, setNow] = useState<number>(() => Date.now());
  const [runs, setRuns] = useState<ScheduleRunRecord[]>(recentRunsProp);
  const [manualRunning, setManualRunning] = useState<boolean>(false);
  const [selectedRunIdx, setSelectedRunIdx] = useState<number | null>(null);
  const [cronCopied, setCronCopied] = useState<boolean>(false);
  const [announce, setAnnounce] = useState<string>("");

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (enabledProp !== undefined) setIsEnabled(enabledProp);
  }, [enabledProp]);

  useEffect(() => {
    setRuns(recentRunsProp);
  }, [recentRunsProp]);

  useEffect(() => {
    mountRef.current = Date.now();
    setNow(Date.now());
  }, [nextRun]);

  // Live 1s countdown ticker while enabled
  useEffect(() => {
    if (!isEnabled) return;
    setNow(Date.now());
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isEnabled]);

  useEffect(() => () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  const { targetMs, staticText } = useMemo(
    () => resolveTargetMs(nextRun, mountRef.current),
    [nextRun],
  );

  const remainMs = targetMs !== null ? Math.max(0, targetMs - now) : 0;

  const toggleSwitch = () => {
    const next = !isEnabled;
    if (enabledProp === undefined) setIsEnabled(next);
    if (next) {
      setNow(Date.now());
      setAnnounce(L.enabledAnnouncement(name));
    } else {
      setAnnounce(L.pausedAnnouncement(name));
    }
    onToggle?.(next);
  };

  const copyCron = async () => {
    try {
      await navigator.clipboard?.writeText(cron);
    } catch {
      // Clipboard unavailable
    }
    setCronCopied(true);
    scheduleTimer(() => setCronCopied(false), 1400);
  };

  const triggerManualRun = () => {
    if (manualRunning) return;
    setManualRunning(true);
    setAnnounce(L.triggeredAnnouncement(name));
    onRunNow?.();

    const pendingId = `manual-${Date.now()}`;
    setRuns((prev) => [
      ...prev.slice(-7),
      { id: pendingId, status: "running", timeLabel: L.justNowLabel, detail: L.runningNow },
    ]);

    scheduleTimer(() => {
      setManualRunning(false);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === pendingId
            ? { ...r, status: "success", timeLabel: L.justNowLabel, detail: L.manualDoneDetail }
            : r,
        ),
      );
    }, 1250);
  };

  const statusLabels: Record<ScheduleRunStatus, string> = {
    success: L.statusSuccess,
    failed: L.statusFailed,
    running: L.statusRunning,
    skipped: L.statusSkipped,
  };

  const latestRun = runs[runs.length - 1];
  const inspectedRun =
    selectedRunIdx !== null && runs[selectedRunIdx] ? runs[selectedRunIdx] : latestRun;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-sc ${isEnabled ? "is-on" : "is-paused"}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <style>{muiTokens + css}</style>
        <span className="mui-sc-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Top header: task title, agent tag, status label & Motion sliding switch */}
        <div className="mui-sc-head">
          <div className="mui-sc-title-group">
            <div className="mui-sc-title-row">
              <span className="mui-sc-icon">
                <ClockIcon />
              </span>
              <span className="mui-sc-name">{name}</span>
              {agent && <span className="mui-sc-agent">{agent}</span>}
            </div>
            <div className="mui-sc-cron-row">
              <button
                type="button"
                className={`mui-sc-cron ${cronCopied ? "copied" : ""}`}
                aria-label={L.copyCronAria(cron)}
                title={cronCopied ? L.copiedCron : L.copyCronAria(cron)}
                onClick={copyCron}
              >
                <code>{cron}</code>
                {cronCopied ? <IconCheck size={11} /> : <IconCopy size={11} />}
              </button>
              <span className="mui-sc-desc">
                {description}
                {timezone ? ` (${timezone})` : ""}
              </span>
            </div>
          </div>

          <div className="mui-sc-toggle-wrap">
            <span className={`mui-sc-state ${isEnabled ? "on" : ""}`}>
              {isEnabled ? L.activeState : L.pausedState}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isEnabled}
              aria-label={L.toggleAria(name)}
              className={`mui-sc-switch ${isEnabled ? "on" : ""}`}
              onClick={toggleSwitch}
            >
              <motion.i
                aria-hidden="true"
                animate={{ x: isEnabled ? 16 : 0 }}
                transition={reduceMotion ? { duration: 0 } : SWITCH_SPRING}
              />
            </button>
          </div>
        </div>

        {/* Countdown readout strip */}
        <div className="mui-sc-countdown-box">
          <div className="mui-sc-countdown-main">
            <span className="mui-sc-micro">{L.nextRunHeading}</span>
            <AnimatePresence mode="wait" initial={false}>
              {manualRunning ? (
                <motion.div
                  key="running"
                  className="mui-sc-timer running"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                >
                  <i className="mui-sc-live-dot" aria-hidden="true" />
                  <span>{L.runningNow}</span>
                </motion.div>
              ) : isEnabled ? (
                <motion.div
                  key="active"
                  className="mui-sc-timer"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                >
                  {staticText ? (
                    <span>{staticText}</span>
                  ) : remainMs > 0 ? (
                    <span className="mui-sc-digits">{formatCountdown(remainMs)}</span>
                  ) : (
                    <span>{L.dueNow}</span>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="paused"
                  className="mui-sc-timer paused"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                >
                  {L.pausedCountdown}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            className="mui-sc-run-btn"
            disabled={manualRunning}
            onClick={triggerManualRun}
          >
            <PlayIcon />
            <span>{manualRunning ? L.runningBtn : L.runNow}</span>
          </button>
        </div>

        {/* Footer: Recent execution status dots & summary */}
        <div
          className="mui-sc-foot"
          onMouseLeave={() => setSelectedRunIdx(null)}
        >
          <span className="mui-sc-micro">{L.recentRunsHeading}</span>
          <div className="mui-sc-dots" role="group" aria-label={L.recentRunsHeading}>
            {runs.map((r, i) => {
              const sLabel = statusLabels[r.status];
              const isSelected = selectedRunIdx === i;
              return (
                <button
                  key={r.id ?? i}
                  type="button"
                  className={`mui-sc-dot-btn ${r.status} ${isSelected ? "selected" : ""}`}
                  aria-label={L.runDotAria(sLabel, r.timeLabel, r.detail)}
                  onMouseEnter={() => setSelectedRunIdx(i)}
                  onFocus={() => setSelectedRunIdx(i)}
                  onBlur={() => setSelectedRunIdx(null)}
                  onClick={() => setSelectedRunIdx((cur) => (cur === i ? null : i))}
                >
                  <i className={`mui-sc-dot ${r.status}`} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          {inspectedRun && (
            <span className="mui-sc-last">
              <span className={`mui-sc-last-status ${inspectedRun.status}`}>
                {statusLabels[inspectedRun.status]}
              </span>
              {inspectedRun.timeLabel && <span>· {inspectedRun.timeLabel}</span>}
              {inspectedRun.detail && <span className="detail">· {inspectedRun.detail}</span>}
            </span>
          )}
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-sc,.mui-sc *{box-sizing:border-box}
.mui-sc{
  --mui-sc-amber-text:#b45309;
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
[data-theme="dark"] .mui-sc{--mui-sc-amber-text:var(--mui-amber)}
.mui-sc-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-sc-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding:14px 16px 12px;
}
.mui-sc-title-group{flex:1;min-width:0}
.mui-sc-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mui-sc-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-sc.is-paused .mui-sc-icon{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}
.mui-sc-name{font-size:14px;font-weight:600;color:var(--mui-text);min-width:0;overflow-wrap:anywhere}
.mui-sc-agent{
  padding:1px 7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11px;
  font-weight:600;
}

.mui-sc-cron-row{
  margin-top:8px;
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.mui-sc-cron{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:23px;
  padding:0 8px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:550 11.5px/1 var(--mui-mono);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-cron code{font:inherit}
.mui-sc-cron svg{color:var(--mui-faint)}
.mui-sc-cron:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sc-cron:hover svg{color:var(--mui-text)}
.mui-sc-cron.copied{
  border-color:color-mix(in srgb,var(--mui-green) 40%,var(--mui-border));
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-sc-cron.copied svg{color:var(--mui-green)}

.mui-sc-desc{font-size:12.5px;color:var(--mui-muted)}

.mui-sc-toggle-wrap{
  display:inline-flex;
  align-items:center;
  gap:8px;
  flex:none;
  padding-top:2px;
}
.mui-sc-state{
  font-size:12px;
  font-weight:550;
  color:var(--mui-muted);
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-state.on{color:var(--mui-green-text);font-weight:600}

.mui-sc-switch{
  position:relative;
  width:38px;
  height:22px;
  padding:0;
  border:0;
  border-radius:99px;
  background:var(--mui-surface-2);
  box-shadow:inset 0 0 0 1px var(--mui-border-strong);
  cursor:pointer;
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-switch:active{transform:scale(.97)}
.mui-sc-switch i{
  position:absolute;
  top:3px;
  left:3px;
  width:16px;
  height:16px;
  border-radius:50%;
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  display:block;
}
.mui-sc-switch.on{
  background:var(--mui-green);
  box-shadow:inset 0 0 0 1px var(--mui-green);
}
.mui-sc-switch.on i{background:#ffffff}

.mui-sc-countdown-box{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin:0 16px;
  padding:10px 12px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-surface);
}
.mui-sc-countdown-main{display:flex;flex-direction:column;gap:2px;min-width:0}
.mui-sc-micro{
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-sc-timer{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-height:22px;
  font-size:14px;
  font-weight:650;
  color:var(--mui-text);
}
.mui-sc-digits{
  font:650 15px/1.3 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  letter-spacing:-.01em;
}
.mui-sc-timer.paused{
  font-size:12.5px;
  font-weight:500;
  color:var(--mui-muted);
}
.mui-sc-timer.running{
  font-size:13px;
  color:var(--mui-blue);
}
.mui-sc-live-dot{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--mui-blue);
  display:inline-block;
  flex:none;
}
@media (prefers-reduced-motion: no-preference){
  .mui-sc-live-dot{animation:mui-sc-pulse 1.3s ease-in-out infinite}
}
@keyframes mui-sc-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}

.mui-sc-run-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  flex:none;
  min-height:28px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-run-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sc-run-btn:active:not(:disabled){transform:scale(.97)}
.mui-sc-run-btn:disabled{opacity:.55;cursor:not-allowed}

.mui-sc-foot{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:nowrap;
  padding:11px 16px 13px;
}
.mui-sc-micro{flex:none}
.mui-sc-dots{
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-sc-dot-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:16px;
  height:16px;
  padding:0;
  border:0;
  border-radius:50%;
  background:transparent;
  cursor:pointer;
}
.mui-sc-dot{
  width:8px;
  height:8px;
  border-radius:50%;
  display:block;
  transition:transform var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-dot-btn:hover .mui-sc-dot,
.mui-sc-dot-btn.selected .mui-sc-dot{
  transform:scale(1.25);
}
.mui-sc-dot.success{background:var(--mui-green)}
.mui-sc-dot.failed{background:var(--mui-red)}
.mui-sc-dot.running{background:var(--mui-blue)}
.mui-sc-dot.skipped{background:var(--mui-border-strong)}
@media (prefers-reduced-motion: no-preference){
  .mui-sc-dot.running{animation:mui-sc-pulse 1.3s ease-in-out infinite}
}

.mui-sc-last{
  margin-left:auto;
  display:inline-flex;
  align-items:center;
  gap:4px;
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-sc-last-status{font-weight:600}
.mui-sc-last-status.success{color:var(--mui-green-text)}
.mui-sc-last-status.failed{color:var(--mui-red)}
.mui-sc-last-status.running{color:var(--mui-blue)}
.mui-sc-last-status.skipped{color:var(--mui-muted)}
.mui-sc-last .detail{
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-sc-cron:focus-visible,
.mui-sc-switch:focus-visible,
.mui-sc-run-btn:focus-visible,
.mui-sc-dot-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@media (max-width:500px){
  .mui-sc-foot{flex-wrap:wrap}
  .mui-sc-last{margin-left:0;width:100%}
}
@media (prefers-reduced-motion: reduce){
  .mui-sc-switch:active,.mui-sc-run-btn:active:not(:disabled){transform:none}
  .mui-sc-dot-btn:hover .mui-sc-dot,.mui-sc-dot-btn.selected .mui-sc-dot{transform:none}
}
`;
