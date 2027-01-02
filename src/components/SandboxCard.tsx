// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconFile, IconRefresh, IconTerminal } from "./icons";

export type SandboxStatus = "running" | "stopped" | "starting";

export interface SandboxFileChange {
  path: string;
  additions: number;
  deletions: number;
}

export interface SandboxCardLabels {
  pending?: string;
  actionFailed?: string;
  statusRunning?: string;
  statusStopped?: string;
  statusStarting?: string;
  cpuLabel?: string;
  memoryLabel?: string;
  cpuMeterAria?: (pct: number) => string;
  memoryMeterAria?: (pct: number) => string;
  filesHeading?: (count: number) => string;
  fileDiffAria?: (path: string, add: number, del: number) => string;
  terminalHeading?: string;
  stop?: string;
  restart?: string;
  startingBtn?: string;
  stoppedLogLine?: string;
  restartedLogLine?: string;
  stoppedAnnouncement?: (name: string) => string;
  restartedAnnouncement?: (name: string) => string;
}

export interface SandboxCardProps {
  name?: string;
  /** Optional container runtime label, e.g. "node:22-slim" */
  image?: string;
  /** Controlled sandbox status */
  status?: SandboxStatus;
  /** Initial status when uncontrolled */
  defaultStatus?: SandboxStatus;
  /** CPU utilization percentage (0–100) */
  cpu?: number;
  /** Memory utilization percentage (0–100) */
  memory?: number;
  /** Optional human-readable memory detail, e.g. "384 / 512 MB" */
  memoryDetail?: string;
  /** Initial uptime in seconds (ticks every second while running) */
  uptimeSec?: number;
  /** Modified workspace files with +/- line counters */
  files?: SandboxFileChange[];
  /** Terminal stdout lines streamed into the console snippet */
  logs?: string[];
  /** Return true or a resolving Promise to confirm, false or a rejection to retry.
   * A notification without confirmation waits for a controlled status update. */
  onStop?: () => unknown;
  onRestart?: () => unknown;
  labels?: SandboxCardLabels;
}

const DEFAULT_LABELS: Required<SandboxCardLabels> = {
  pending: "Waiting for confirmation…",
  actionFailed: "Action failed",
  statusRunning: "Running",
  statusStopped: "Stopped",
  statusStarting: "Starting",
  cpuLabel: "CPU",
  memoryLabel: "Memory",
  cpuMeterAria: (pct) => `CPU usage ${pct}%`,
  memoryMeterAria: (pct) => `Memory usage ${pct}%`,
  filesHeading: (count) => `Modified files (${count})`,
  fileDiffAria: (path, add, del) => `${path}: +${add} additions, -${del} deletions`,
  terminalHeading: "Sandbox stdout",
  stop: "Stop",
  restart: "Restart",
  startingBtn: "Starting…",
  stoppedLogLine: "[sandbox] Container stopped (SIGTERM)",
  restartedLogLine: "[sandbox] Container restarted — clean overlay mounted",
  stoppedAnnouncement: (name) => `Stopped sandbox ${name}`,
  restartedAnnouncement: (name) => `Restarted sandbox ${name}`,
};

const EASE_OUT = muiMotion.ease.out;

const BoxCubeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
  </svg>
);

const StopIcon = () => (
  <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
  </svg>
);

function clampPct(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.min(100, Math.max(0, Math.round(v)));
}

function formatUptime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 0) return `${hrs}h ${pad(mins)}m ${pad(secs)}s`;
  return `${pad(mins)}m ${pad(secs)}s`;
}

export function SandboxCard({
  name = "",
  image,
  status: statusProp,
  defaultStatus = "running",
  cpu,
  memory,
  memoryDetail,
  uptimeSec,
  files = [],
  logs = [],
  onStop,
  onRestart,
  labels,
}: SandboxCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();

  const [localStatus, setStatus] = useState<SandboxStatus>(defaultStatus);
  const status = statusProp ?? localStatus;
  const [uptime, setUptime] = useState(Number.isFinite(uptimeSec) ? uptimeSec ?? 0 : 0);
  const [action, setAction] = useState<"idle" | "pending" | "failed">("idle");
  const requestRef = useRef(0);
  const busyRef = useRef(false);
  const termBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    busyRef.current = false;
    setAction("idle");
    return () => { requestRef.current++; };
  }, [name, statusProp]);

  // Append live lines immediately. A simulated interval would restart on
  // every new array and prevent streaming when updates arrive quickly.
  useEffect(() => {
    const el = termBoxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs.length, logs.at(-1)]);

  useEffect(() => {
    setUptime(Number.isFinite(uptimeSec) ? uptimeSec ?? 0 : 0);
  }, [name, uptimeSec]);
  useEffect(() => {
    if (status !== "running" || uptimeSec === undefined) return;
    const id = window.setInterval(() => setUptime((u) => u + 1), 1000);
    return () => window.clearInterval(id);
  }, [status, uptimeSec]);

  const requestAction = async (next: "running" | "stopped") => {
    if (busyRef.current || status === "starting") return;
    const handler = next === "running" ? onRestart : onStop;
    if (!handler && statusProp !== undefined) return;
    const request = ++requestRef.current;
    busyRef.current = true;
    setAction("pending");
    try {
      if (handler) {
        const result = handler();
        const asyncResult = result && typeof result === "object" && "then" in result;
        if (!asyncResult && typeof result !== "boolean") return;
        if ((await result) === false) throw new Error("Operation declined");
      }
      if (request !== requestRef.current) return;
      if (statusProp === undefined) {
        setStatus(next);
        if (next === "running") setUptime(0);
      }
      setAction("idle");
    } catch {
      if (request === requestRef.current) setAction("failed");
    }
    if (request === requestRef.current) busyRef.current = false;
  };

  const activeCpu = clampPct(cpu ?? 0);
  const activeMem = clampPct(memory ?? 0);
  const statusLabel =
    status === "running"
      ? L.statusRunning
      : status === "starting"
        ? L.statusStarting
        : L.statusStopped;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-sb is-${status}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="SandboxCard" css={css} />
        <span role="status" aria-live="polite" className={action === "idle" ? "mui-sb-sr" : "mui-sb-feedback"}>
          {action === "pending" ? L.pending : action === "failed" ? L.actionFailed : ""}
        </span>

        {/* Header: environment name, runtime tag, status badge, uptime, Stop/Restart */}
        <div className="mui-sb-head">
          <div className="mui-sb-id">
            <span className="mui-sb-icon">
              <BoxCubeIcon />
            </span>
            <span className="mui-sb-name">{name}</span>
            {image && <span className="mui-sb-image">{image}</span>}
            <span className={`mui-sb-status ${status}`}>
              <i className="mui-sb-dot" aria-hidden="true" />
              {statusLabel}
            </span>
          </div>

          <div className="mui-sb-actions">
            {uptimeSec !== undefined && <span className="mui-sb-uptime">{formatUptime(uptime)}</span>}
            {status === "running" && (statusProp === undefined || onStop) && (
              <button type="button" className="mui-sb-btn danger" disabled={action === "pending"} onClick={() => requestAction("stopped")}>
                <StopIcon />
                <span>{L.stop}</span>
              </button>
            )}
            {(statusProp === undefined || onRestart) && <button
              type="button"
              className={`mui-sb-btn ${status === "stopped" ? "primary" : ""}`}
              disabled={action === "pending" || status === "starting"}
              onClick={() => requestAction("running")}
            >
              <IconRefresh size={12} className={status === "starting" ? "spin" : undefined} />
              <span>{status === "starting" ? L.startingBtn : L.restart}</span>
            </button>}
          </div>
        </div>

        {/* Resource utilization meters: CPU & Memory */}
        {(cpu !== undefined || memory !== undefined || memoryDetail) && <div className="mui-sb-metrics">
          {cpu !== undefined && <div className="mui-sb-meter-card">
            <div className="mui-sb-meter-top">
              <span className="mui-sb-micro">{L.cpuLabel}</span>
              <span className="mui-sb-meter-val">{activeCpu}%</span>
            </div>
            <div
              className="mui-sb-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={activeCpu}
              aria-label={L.cpuMeterAria(activeCpu)}
            >
              <motion.span
                className={`mui-sb-fill ${activeCpu >= 85 ? "warn" : "cpu"}`}
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: activeCpu / 100 }}
                transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASE_OUT }}
              />
            </div>
          </div>}

          {(memory !== undefined || memoryDetail) && <div className="mui-sb-meter-card">
            <div className="mui-sb-meter-top">
              <span className="mui-sb-micro">{L.memoryLabel}</span>
              <span className="mui-sb-meter-val">
                {memoryDetail}
                {memoryDetail && memory !== undefined && " · "}
                {memory !== undefined && <>{activeMem}%</>}
              </span>
            </div>
            {memory !== undefined && <div
              className="mui-sb-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={activeMem}
              aria-label={L.memoryMeterAria(activeMem)}
            >
              <motion.span
                className={`mui-sb-fill ${activeMem >= 85 ? "warn" : "mem"}`}
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: activeMem / 100 }}
                transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASE_OUT }}
              />
            </div>}
          </div>}
        </div>}

        {/* File change summary list */}
        {files.length > 0 && (
          <div className="mui-sb-files">
            <div className="mui-sb-micro">{L.filesHeading(files.length)}</div>
            <ul className="mui-sb-file-list">
              {files.map((f) => (
                <li
                  key={f.path}
                  className="mui-sb-file-row"
                  aria-label={L.fileDiffAria(f.path, f.additions, f.deletions)}
                >
                  <IconFile size={13} className="mui-sb-file-icon" />
                  <span className="mui-sb-file-path" title={f.path}><bdi dir="ltr">{f.path}</bdi></span>
                  <span className="mui-sb-diff-pills" aria-hidden="true">
                    <span className="mui-sb-add">+{f.additions}</span>
                    <span className="mui-sb-del">−{f.deletions}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Streaming terminal output snippet */}
        {logs.length > 0 && <div className="mui-sb-term-wrap">
          <div className="mui-sb-term-head">
            <IconTerminal size={12} />
            <span>{L.terminalHeading}</span>
          </div>
          <div ref={termBoxRef} className="mui-sb-term" tabIndex={0} aria-label={L.terminalHeading}>
            <AnimatePresence initial={false}>
              {logs.map((line, i) => {
                const isCmd = line.trimStart().startsWith("$");
                const isPass = line.trimStart().startsWith("✓");
                const isSys = line.trimStart().startsWith("[sandbox]");
                return (
                  <motion.div
                    key={`${i}-${line}`}
                    className={`mui-sb-line ${
                      isCmd ? "cmd" : isPass ? "pass" : isSys ? "sys" : ""
                    }`}
                    initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                  >
                    {line}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>}
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-sb,.mui-sb *{box-sizing:border-box}
.mui-sb{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-sb-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-sb-feedback{display:block;padding:8px 15px;color:var(--mui-text)}
.mui-sb-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:nowrap;
  padding:12px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-sb-id{
  display:flex;
  align-items:center;
  gap:7px;
  min-width:0;
}
.mui-sb-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  flex:none;
}
.mui-sb.is-stopped .mui-sb-icon{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}
.mui-sb-name{
  font:var(--mui-weight-medium) 13.5px/1.3 var(--mui-mono);
  color:var(--mui-text);
}
.mui-sb-image{
  padding:1px 7px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:11px/1.4 var(--mui-mono);
}

.mui-sb-status{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:21px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
}
.mui-sb-dot{width:6px;height:6px;border-radius:50%;display:inline-block}
.mui-sb-status.running{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-sb-status.running .mui-sb-dot{background:var(--mui-green)}
@media (prefers-reduced-motion: no-preference){
  .mui-sb-status.running .mui-sb-dot{animation:mui-sb-pulse 1.6s ease-in-out infinite}
  .mui-sb-btn .spin{animation:mui-sb-spin .9s linear infinite}
}
@keyframes mui-sb-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.82)}}
@keyframes mui-sb-spin{to{transform:rotate(360deg)}}

.mui-sb-status.starting{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-sb-status.starting .mui-sb-dot{background:var(--mui-blue)}
.mui-sb-status.stopped{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-sb-status.stopped .mui-sb-dot{background:var(--mui-faint)}

.mui-sb-actions{
  display:inline-flex;
  align-items:center;
  gap:6px;
  margin-left:auto;
}
.mui-sb-uptime{
  margin-right:2px;
  font:var(--mui-weight-medium) 12px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-sb-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:27px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sb-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sb-btn:active:not(:disabled){transform:scale(.97)}
.mui-sb-btn:disabled{opacity:.5;cursor:not-allowed}
.mui-sb-btn.danger:hover:not(:disabled){
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 36%,var(--mui-border));
  color:var(--mui-red);
}
.mui-sb-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-sb-btn.primary:hover:not(:disabled){opacity:.9;background:var(--mui-primary)}

.mui-sb-micro{
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

.mui-sb-metrics{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
  padding:12px 15px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-sb-meter-card{
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-sb-meter-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
}
.mui-sb-meter-val{
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-text);
}
.mui-sb-track{
  height:6px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-sb-fill{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
}
.mui-sb-fill.cpu{background:var(--mui-blue)}
.mui-sb-fill.mem{background:var(--mui-purple)}
.mui-sb-fill.warn{background:var(--mui-amber)}

.mui-sb-files{
  padding:11px 15px 10px;
  border-bottom:1px solid var(--mui-border);
}
.mui-sb-file-list{
  margin:7px 0 0;
  padding:0;
  list-style:none;
  display:flex;
  flex-direction:column;
  gap:5px;
}
.mui-sb-file-row{
  display:flex;
  align-items:center;
  gap:7px;
  padding:4px 7px;
  border-radius:7px;
  background:var(--mui-surface);
}
.mui-sb-file-icon{flex:none;color:var(--mui-muted)}
.mui-sb-file-path{
  direction:rtl;
  text-align:left;
  flex:1;
  min-width:0;
  font:12px/1.4 var(--mui-mono);
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-sb-diff-pills{
  display:inline-flex;
  align-items:center;
  gap:4px;
  flex:none;
  font:var(--mui-weight-medium) 11px/1.35 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}
.mui-sb-add{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-sb-del{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-red-soft);
  color:var(--mui-red);
}

.mui-sb-term-wrap{
  margin:12px 15px 14px;
  border:1px solid #262626;
  border-radius:11px;
  background:#141415;
  overflow:hidden;
}
.mui-sb-term-head{
  display:flex;
  align-items:center;
  gap:6px;
  height:28px;
  padding:0 11px;
  border-bottom:1px solid #242426;
  background:#1b1b1d;
  color:#a3a3a3;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
}
.mui-sb-term{
  max-height:112px;
  overflow-y:auto;
  padding:9px 12px;
  font:12px/1.62 var(--mui-mono);
  color:#d4d4d8;
  scrollbar-width:thin;
  scrollbar-color:#3f3f46 transparent;
}
.mui-sb-line{white-space:pre-wrap;overflow-wrap:anywhere}
.mui-sb-line.cmd{color:#f4f4f5;font-weight:var(--mui-weight-medium)}
.mui-sb-line.pass{color:#4ade80}
.mui-sb-line.sys{color:#fbbf24}

.mui-sb-btn:focus-visible,
.mui-sb-term:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-sb-term:focus-visible{outline-offset:-2px}

@media (max-width:540px){
  .mui-sb-head,.mui-sb-id{flex-wrap:wrap}
}
@media (max-width:480px){
  .mui-sb-metrics{grid-template-columns:1fr}
}
@media (prefers-reduced-motion: reduce){
  .mui-sb-btn:active:not(:disabled){transform:none}
}
`;
