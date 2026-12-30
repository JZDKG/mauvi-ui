// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconArcSpinner, IconCheck, IconRefresh, IconTerminal, IconX } from "./icons";

export type ExecutorState =
  | "ready"
  | "not-installed"
  | "not-logged-in"
  | "disabled"
  | "error";

export interface ExecutorInfo {
  id: string;
  label: string;
  path?: string;
  version?: string;
  state: ExecutorState;
  model?: string;
  sandboxAvailable?: boolean;
  errorReason?: string;
}

export interface ExecutorSelfTestResult {
  ok: boolean;
  detail: string;
}

export interface ExecutorCardLabels {
  stateReady?: string;
  stateNotInstalled?: string;
  stateNotLoggedIn?: string;
  stateDisabled?: string;
  stateError?: string;
  enabledLabel?: string;
  disabledLabel?: string;
  toggleAria?: (label: string) => string;
  pathLabel?: string;
  pathUnset?: string;
  versionLabel?: string;
  versionUnset?: string;
  modelLabel?: string;
  sandboxAvailable?: string;
  sandboxUnavailable?: string;
  sandboxUnknown?: string;
  probe?: string;
  probing?: string;
  selfTest?: string;
  selfTesting?: string;
  selfTestPassed?: string;
  selfTestFailed?: string;
  defaultPassDetail?: (label: string) => string;
  defaultFailDetail?: (label: string, state: ExecutorState) => string;
  announceEnabled?: (label: string) => string;
  announceDisabled?: (label: string) => string;
  announceProbed?: (label: string) => string;
  announceSelfTest?: (label: string, ok: boolean, detail: string) => string;
}

export interface ExecutorCardProps {
  executor: ExecutorInfo;
  onProbe?: (id: string) => void | Promise<unknown>;
  onSelfTest?: (id: string) => void | Promise<ExecutorSelfTestResult | void>;
  onToggleEnabled?: (id: string, enabled: boolean) => void;
  selfTestResult?: ExecutorSelfTestResult;
  probing?: boolean;
  labels?: ExecutorCardLabels;
}

const DEFAULT_LABELS: Required<ExecutorCardLabels> = {
  stateReady: "Ready",
  stateNotInstalled: "Not installed",
  stateNotLoggedIn: "Not logged in",
  stateDisabled: "Disabled",
  stateError: "Error",
  enabledLabel: "Enabled",
  disabledLabel: "Disabled",
  toggleAria: (label) => `Enable executor ${label}`,
  pathLabel: "Path",
  pathUnset: "Not found in $PATH",
  versionLabel: "Version",
  versionUnset: "—",
  modelLabel: "Model",
  sandboxAvailable: "Sandbox ready",
  sandboxUnavailable: "No sandbox",
  sandboxUnknown: "Sandbox unverified",
  probe: "Probe",
  probing: "Probing…",
  selfTest: "Self-test",
  selfTesting: "Testing…",
  selfTestPassed: "Self-test passed",
  selfTestFailed: "Self-test failed",
  defaultPassDetail: (label) => `${label} CLI responded in 42ms · auth & stdio verified`,
  defaultFailDetail: (label, state) =>
    state === "not-logged-in"
      ? `${label} session missing — run login in your terminal`
      : state === "not-installed"
        ? `${label} binary could not be located on PATH`
        : `${label} exited with non-zero health check status`,
  announceEnabled: (label) => `Enabled executor ${label}`,
  announceDisabled: (label) => `Disabled executor ${label}`,
  announceProbed: (label) => `Probed executor ${label}`,
  announceSelfTest: (label, ok, detail) =>
    `${label} self-test ${ok ? "passed" : "failed"}: ${detail}`,
};

const EASE_OUT = muiMotion.ease.out;
const SWITCH_SPRING = muiMotion.spring.snappy;

function ShieldIcon({ off }: { off?: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Z" />
      {off ? <path d="m9.5 9.5 5 5M14.5 9.5l-5 5" /> : <path d="m9 12 2 2 4-4" />}
    </svg>
  );
}

function StateGlyph({ state }: { state: ExecutorState }) {
  if (state === "ready") {
    return <IconCheck size={11.5} />;
  }
  if (state === "error") {
    return <IconX size={11.5} />;
  }
  if (state === "not-logged-in") {
    return (
      <svg
        width="11.5"
        height="11.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="8.5" cy="15.5" r="4.5" />
        <path d="m11.7 12.3 8.3-8.3M17 7l2.5 2.5" />
      </svg>
    );
  }
  if (state === "not-installed") {
    return (
      <svg
        width="11.5"
        height="11.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
      </svg>
    );
  }
  return (
    <svg
      width="11.5"
      height="11.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12h7" />
    </svg>
  );
}

function PulseCheckIcon() {
  return (
    <svg
      width="12.5"
      height="12.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12h4l2.5-6 5 12 2.5-6H21" />
    </svg>
  );
}

function isPromiseLike<T>(v: unknown): v is PromiseLike<T> {
  return typeof v === "object" && v !== null && typeof (v as PromiseLike<T>).then === "function";
}

export function ExecutorCard({
  executor,
  onProbe,
  onSelfTest,
  onToggleEnabled,
  selfTestResult,
  probing = false,
  labels,
}: ExecutorCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();

  const [innerState, setInnerState] = useState<ExecutorState>(executor.state);
  const lastActiveStateRef = useRef<ExecutorState>(
    executor.state === "disabled" ? "ready" : executor.state,
  );
  const [localProbing, setLocalProbing] = useState(false);
  const [selfTesting, setSelfTesting] = useState(false);
  const [innerTestResult, setInnerTestResult] = useState<ExecutorSelfTestResult | undefined>(
    undefined,
  );
  const [announce, setAnnounce] = useState("");

  const mountedRef = useRef(true);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    setInnerState(executor.state);
    if (executor.state !== "disabled") {
      lastActiveStateRef.current = executor.state;
    }
  }, [executor.id, executor.state]);

  // Clear local test result if executor id changes
  useEffect(() => {
    setInnerTestResult(undefined);
  }, [executor.id]);

  // If controlled selfTestResult updates while local spinner is active, settle immediately
  useEffect(() => {
    if (selfTestResult !== undefined) {
      setSelfTesting(false);
    }
  }, [selfTestResult]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  };

  const effectiveState = innerState;
  const isEnabled = effectiveState !== "disabled";
  const isProbing = Boolean(probing || localProbing);
  const displayedResult = selfTestResult ?? innerTestResult;

  const stateLabels: Record<ExecutorState, string> = {
    ready: L.stateReady,
    "not-installed": L.stateNotInstalled,
    "not-logged-in": L.stateNotLoggedIn,
    disabled: L.stateDisabled,
    error: L.stateError,
  };

  const handleToggle = () => {
    const nextEnabled = !isEnabled;
    if (!onToggleEnabled) {
      const nextState = nextEnabled ? lastActiveStateRef.current : "disabled";
      setInnerState(nextState);
    } else {
      const optimisticState = nextEnabled ? lastActiveStateRef.current : "disabled";
      setInnerState(optimisticState);
      onToggleEnabled(executor.id, nextEnabled);
    }
    setAnnounce(
      nextEnabled ? L.announceEnabled(executor.label) : L.announceDisabled(executor.label),
    );
  };

  const handleProbe = async () => {
    if (isProbing) return;
    const ret = onProbe?.(executor.id);
    if (isPromiseLike(ret)) {
      setLocalProbing(true);
      try {
        await ret;
      } finally {
        if (mountedRef.current) {
          setLocalProbing(false);
          setAnnounce(L.announceProbed(executor.label));
        }
      }
      return;
    }
    if (!probing) {
      setLocalProbing(true);
      scheduleTimer(() => {
        setLocalProbing(false);
        setAnnounce(L.announceProbed(executor.label));
      }, reduceMotion ? 80 : 480);
    }
  };

  const handleSelfTest = async () => {
    if (selfTesting || isProbing || !isEnabled) return;
    setSelfTesting(true);

    if (onSelfTest) {
      const ret = onSelfTest(executor.id);
      if (isPromiseLike<ExecutorSelfTestResult | void>(ret)) {
        try {
          const resolved = await ret;
          if (mountedRef.current && resolved && typeof resolved.ok === "boolean") {
            setInnerTestResult(resolved);
            setAnnounce(L.announceSelfTest(executor.label, resolved.ok, resolved.detail));
          }
        } finally {
          if (mountedRef.current) setSelfTesting(false);
        }
        return;
      }
      scheduleTimer(() => {
        setSelfTesting(false);
      }, reduceMotion ? 80 : 420);
      return;
    }

    // Uncontrolled fallback simulation
    scheduleTimer(() => {
      const ok = effectiveState === "ready";
      const detail = ok
        ? L.defaultPassDetail(executor.label)
        : executor.errorReason || L.defaultFailDetail(executor.label, effectiveState);
      const next = { ok, detail };
      setInnerTestResult(next);
      setSelfTesting(false);
      setAnnounce(L.announceSelfTest(executor.label, ok, detail));
    }, reduceMotion ? 80 : 540);
  };

  const sandboxKind =
    executor.sandboxAvailable === true
      ? "ok"
      : executor.sandboxAvailable === false
        ? "off"
        : "unknown";
  const sandboxText =
    executor.sandboxAvailable === true
      ? L.sandboxAvailable
      : executor.sandboxAvailable === false
        ? L.sandboxUnavailable
        : L.sandboxUnknown;

  const showErrorBanner =
    Boolean(executor.errorReason) &&
    effectiveState !== "ready" &&
    effectiveState !== "disabled";

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-ex is-${effectiveState}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <style>{muiTokens + css}</style>
        <span className="mui-ex-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Header: CLI icon, label + id, animated state pill, enable switch */}
        <div className="mui-ex-head">
          <div className="mui-ex-id">
            <span className={`mui-ex-icon s-${effectiveState}`}>
              <IconTerminal size={14} />
            </span>
            <div className="mui-ex-title-wrap">
              <div className="mui-ex-title-line">
                <span className="mui-ex-label">{executor.label}</span>
                <span className="mui-ex-slug">{executor.id}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={effectiveState}
                    className={`mui-ex-pill s-${effectiveState}`}
                    initial={reduceMotion ? false : { opacity: 0, y: -3, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
                    transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                  >
                    <StateGlyph state={effectiveState} />
                    <span>{stateLabels[effectiveState]}</span>
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="mui-ex-toggle">
            <span className={`mui-ex-toggle-text ${isEnabled ? "on" : ""}`}>
              {isEnabled ? L.enabledLabel : L.disabledLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isEnabled}
              aria-label={L.toggleAria(executor.label)}
              className={`mui-ex-switch ${isEnabled ? "on" : ""}`}
              onClick={handleToggle}
            >
              <motion.i
                aria-hidden="true"
                animate={{ x: isEnabled ? 16 : 0 }}
                transition={reduceMotion ? { duration: 0 } : SWITCH_SPRING}
              />
            </button>
          </div>
        </div>

        {/* Metadata rows: monospace path, version, model & sandbox chip */}
        <div className="mui-ex-meta">
          <div className="mui-ex-row">
            <span className="mui-ex-key">{L.pathLabel}</span>
            <code
              className={`mui-ex-val ${executor.path ? "" : "muted"}`}
              title={executor.path || L.pathUnset}
            >
              {executor.path || L.pathUnset}
            </code>
          </div>

          <div className="mui-ex-row">
            <span className="mui-ex-key">{L.versionLabel}</span>
            <div className="mui-ex-row-main">
              <code className={`mui-ex-val ${executor.version ? "" : "muted"}`}>
                {executor.version || L.versionUnset}
              </code>

              <div className="mui-ex-chips">
                {executor.model && (
                  <span className="mui-ex-chip model" title={`${L.modelLabel}: ${executor.model}`}>
                    {executor.model}
                  </span>
                )}
                <span className={`mui-ex-chip sbx-${sandboxKind}`}>
                  <ShieldIcon off={sandboxKind === "off"} />
                  <span>{sandboxText}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Animated error reason banner */}
        <AnimatePresence initial={false}>
          {showErrorBanner && (
            <motion.div
              key="error-reason"
              className={`mui-ex-banner ${effectiveState === "not-logged-in" ? "warn" : "err"}`}
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-ex-banner-inner">
                <StateGlyph state={effectiveState === "not-logged-in" ? "not-logged-in" : "error"} />
                <span>{executor.errorReason}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated self-test result row */}
        <AnimatePresence initial={false}>
          {displayedResult && (
            <motion.div
              key="selftest-result"
              className={`mui-ex-result ${displayedResult.ok ? "ok" : "fail"}`}
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-ex-result-inner">
                <span className="mui-ex-result-badge">
                  {displayedResult.ok ? <IconCheck size={12} /> : <IconX size={12} />}
                  <span>{displayedResult.ok ? L.selfTestPassed : L.selfTestFailed}</span>
                </span>
                <span className="mui-ex-result-detail">{displayedResult.detail}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action footer: Probe & Self-test buttons with spinners */}
        <div className="mui-ex-foot">
          <button
            type="button"
            className="mui-ex-btn"
            disabled={isProbing}
            aria-busy={isProbing || undefined}
            onClick={handleProbe}
          >
            <IconRefresh size={12.5} className={isProbing ? "spin" : undefined} />
            <span>{isProbing ? L.probing : L.probe}</span>
          </button>

          <button
            type="button"
            className={`mui-ex-btn ${effectiveState === "ready" ? "primary" : ""}`}
            disabled={selfTesting || isProbing || !isEnabled}
            aria-busy={selfTesting || undefined}
            onClick={handleSelfTest}
          >
            {selfTesting ? (
              <IconArcSpinner size={13} className="spin" />
            ) : (
              <PulseCheckIcon />
            )}
            <span>{selfTesting ? L.selfTesting : L.selfTest}</span>
          </button>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-ex,.mui-ex *{box-sizing:border-box}
.mui-ex{
  --mui-ex-amber-text:#b45309;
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
[data-theme="dark"] .mui-ex{--mui-ex-amber-text:var(--mui-amber)}
.mui-ex.is-error{border-color:color-mix(in srgb,var(--mui-red) 34%,var(--mui-border))}
.mui-ex-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-ex-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-id{
  display:flex;
  align-items:center;
  gap:10px;
  min-width:0;
  flex:1;
}
.mui-ex-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ex-icon.s-ready{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ex-icon.s-not-logged-in{background:var(--mui-amber-soft);color:var(--mui-ex-amber-text)}
.mui-ex-icon.s-error{background:var(--mui-red-soft);color:var(--mui-red)}

.mui-ex-title-wrap{min-width:0;flex:1}
.mui-ex-title-line{
  display:flex;
  align-items:center;
  gap:7px;
  flex-wrap:wrap;
}
.mui-ex-label{
  font-size:14px;
  font-weight:650;
  color:var(--mui-text);
}
.mui-ex-slug{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:500 11px/1.4 var(--mui-mono);
}

.mui-ex-pill{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  height:22px;
  padding:0 8.5px;
  border-radius:99px;
  font-size:11px;
  font-weight:600;
  white-space:nowrap;
}
.mui-ex-pill.s-ready{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-pill.s-not-logged-in{
  background:var(--mui-amber-soft);
  color:var(--mui-ex-amber-text);
}
.mui-ex-pill.s-error{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-pill.s-not-installed,
.mui-ex-pill.s-disabled{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-ex-toggle{
  display:inline-flex;
  align-items:center;
  gap:8px;
  flex:none;
}
.mui-ex-toggle-text{
  font-size:12px;
  font-weight:550;
  color:var(--mui-muted);
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ex-toggle-text.on{
  color:var(--mui-text);
  font-weight:600;
}
.mui-ex-switch{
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
.mui-ex-switch:active{transform:scale(.97)}
.mui-ex-switch i{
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
.mui-ex-switch.on{
  background:var(--mui-green);
  box-shadow:inset 0 0 0 1px var(--mui-green);
}
.mui-ex-switch.on i{background:#ffffff}

.mui-ex-meta{
  display:flex;
  flex-direction:column;
  background:var(--mui-surface);
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-row{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:38px;
  padding:7px 15px;
}
.mui-ex-row + .mui-ex-row{
  border-top:1px solid var(--mui-border);
}
.mui-ex-key{
  width:68px;
  flex:none;
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-ex-row-main{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  flex:1;
  min-width:0;
  flex-wrap:wrap;
}
.mui-ex-val{
  min-width:0;
  font:500 12.5px/1.4 var(--mui-mono);
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ex-val.muted{
  color:var(--mui-faint);
}

.mui-ex-chips{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex-wrap:wrap;
  margin-left:auto;
}
.mui-ex-chip{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  height:22px;
  padding:0 8px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-panel);
  font-size:11px;
  font-weight:550;
  color:var(--mui-muted);
  white-space:nowrap;
}
.mui-ex-chip.model{
  font-family:var(--mui-mono);
  color:var(--mui-text);
}
.mui-ex-chip.sbx-ok{
  border-color:color-mix(in srgb,var(--mui-green) 32%,var(--mui-border));
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-chip.sbx-off{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-ex-banner{
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-banner.err{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-banner.warn{
  background:var(--mui-amber-soft);
  color:var(--mui-ex-amber-text);
}
.mui-ex-banner-inner{
  display:flex;
  align-items:flex-start;
  gap:7px;
  padding:9px 15px;
  font-size:12.5px;
  line-height:1.45;
}
.mui-ex-banner-inner svg{
  flex:none;
  margin-top:3px;
}

.mui-ex-result{
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-result.ok{
  background:color-mix(in srgb,var(--mui-green-soft) 55%,var(--mui-panel));
}
.mui-ex-result.fail{
  background:color-mix(in srgb,var(--mui-red-soft) 55%,var(--mui-panel));
}
.mui-ex-result-inner{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  padding:9px 15px;
}
.mui-ex-result-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:21px;
  padding:0 7.5px;
  border-radius:6px;
  font-size:11px;
  font-weight:650;
  flex:none;
}
.mui-ex-result.ok .mui-ex-result-badge{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-result.fail .mui-ex-result-badge{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-result-detail{
  flex:1;
  min-width:180px;
  font:12px/1.45 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}

.mui-ex-foot{
  display:flex;
  align-items:center;
  justify-content:flex-end;
  gap:8px;
  padding:11px 15px;
}
.mui-ex-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:30px;
  padding:0 12px;
  border:1px solid var(--mui-border);
  border-radius:8.5px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:600 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ex-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-ex-btn:active:not(:disabled){transform:scale(.97)}
.mui-ex-btn:disabled{opacity:.48;cursor:not-allowed}
.mui-ex-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-ex-btn.primary:hover:not(:disabled){
  background:var(--mui-primary);
  opacity:.9;
}

@media (prefers-reduced-motion: no-preference){
  .mui-ex-btn .spin{animation:mui-ex-spin .85s linear infinite}
}
@keyframes mui-ex-spin{to{transform:rotate(360deg)}}

.mui-ex-switch:focus-visible,
.mui-ex-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@media (max-width:480px){
  .mui-ex-head{flex-wrap:wrap}
  .mui-ex-toggle{margin-left:auto}
  .mui-ex-chips{margin-left:0}
}
@media (prefers-reduced-motion: reduce){
  .mui-ex-switch:active,
  .mui-ex-btn:active:not(:disabled){transform:none}
}
`;
