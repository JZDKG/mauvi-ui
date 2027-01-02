// @dependency motion (motion/react)
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, animate, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconRefresh, IconSearch } from "./icons";

export type BrowserTargetId = "search" | "card-1" | "card-2" | "submit";

export interface BrowserPreviewStep {
  id: string;
  /** Short action description shown in status bar and thumbnail strip */
  label: string;
  /** Cursor X target inside viewport (0–100 percentage) */
  x: number;
  /** Cursor Y target inside viewport (0–100 percentage) */
  y: number;
  /** Optional skeleton element target to highlight when clicked */
  targetId?: BrowserTargetId;
  /** Optional URL displayed in the omnibox at this step */
  url?: string;
  /** Optional text value filled into the search box or badge */
  value?: string;
  /** Optional step timestamp or duration label */
  timeLabel?: string;
}

export interface BrowserPreviewLabels {
  empty?: string;
  secureUrlAria?: (url: string) => string;
  reloadAria?: string;
  replay?: string;
  replayAria?: string;
  playingBadge?: string;
  doneBadge?: string;
  viewportAria?: (title: string) => string;
  stepCounter?: (current: number, total: number) => string;
  thumbnailsAria?: string;
  thumbnailStepAria?: (index: number, label: string) => string;
  cursorAgentBadge?: string;
  skeletonBrand?: string;
  skeletonNavOverview?: string;
  skeletonNavEvents?: string;
  skeletonNavLogs?: string;
  skeletonSearchPlaceholder?: string;
  skeletonCard1Title?: string;
  skeletonCard1Meta?: string;
  skeletonCard2Title?: string;
  skeletonCard2Meta?: string;
  skeletonPrimaryBtn?: string;
  skeletonPrimaryDone?: string;
  replayingAnnouncement?: string;
  stepSelectedAnnouncement?: (index: number, label: string) => string;
  completedAnnouncement?: (total: number) => string;
}

export interface BrowserPreviewProps {
  url?: string;
  title?: string;
  steps?: BrowserPreviewStep[];
  /** Automatically play cursor sequence on mount (ignored when reduced motion is active) */
  autoPlay?: boolean;
  /** Controlled or initial active step index */
  activeStep?: number;
  onStepChange?: (stepIndex: number, step: BrowserPreviewStep) => void;
  onReplay?: () => void;
  labels?: BrowserPreviewLabels;
}

const DEFAULT_LABELS: Required<BrowserPreviewLabels> = {
  empty: "No browser steps",
  secureUrlAria: (url) => `Secure page URL: ${url}`,
  reloadAria: "Reload preview and replay actions",
  replay: "Replay",
  replayAria: "Replay cursor sequence",
  playingBadge: "Live",
  doneBadge: "Done",
  viewportAria: (title) => `Agent browser viewport: ${title}`,
  stepCounter: (current, total) => `Step ${current}/${total}`,
  thumbnailsAria: "Captured step snapshots",
  thumbnailStepAria: (index, label) => `#${index} ${label}`,
  cursorAgentBadge: "Agent",
  skeletonBrand: "Console",
  skeletonNavOverview: "Endpoints",
  skeletonNavEvents: "Deliveries",
  skeletonNavLogs: "Alerts",
  skeletonSearchPlaceholder: "Filter endpoints…",
  skeletonCard1Title: "billing.invoice.paid",
  skeletonCard1Meta: "99.8% · 142 ms avg",
  skeletonCard2Title: "Exponential backoff",
  skeletonCard2Meta: "5 retries · 30s timeout",
  skeletonPrimaryBtn: "Save policy",
  skeletonPrimaryDone: "Saved",
  replayingAnnouncement: "Replaying browser cursor sequence",
  stepSelectedAnnouncement: (index, label) => `Selected step ${index}: ${label}`,
  completedAnnouncement: (total) => `Completed ${total} browser steps`,
};

const NO_STEPS: BrowserPreviewStep[] = [];
const EASE_OUT = muiMotion.ease.out;

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2.5" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const CursorArrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mui-bp-cursor-svg">
    <path
      d="M4.2 3.4 19.6 10.6c.9.4.8 1.7-.1 2l-6.1 1.9-2.4 5.9c-.4.9-1.7.9-2-.1L4.2 3.4Z"
      fill="var(--mui-blue)"
      stroke="#ffffff"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

function clampPct(n: number): number {
  if (!Number.isFinite(n)) return 50;
  return Math.min(96, Math.max(4, n));
}

function inferTarget(step: BrowserPreviewStep): BrowserTargetId | undefined {
  if (step.targetId) return step.targetId;
  if (step.y < 25) return "search";
  if (step.y > 76) return "submit";
  return step.x < 50 ? "card-1" : "card-2";
}

function splitUrl(raw: string): { host: string; rest: string } {
  const cleaned = raw.replace(/^https?:\/\//i, "");
  const slashIdx = cleaned.indexOf("/");
  if (slashIdx < 0) return { host: cleaned, rest: "" };
  return { host: cleaned.slice(0, slashIdx), rest: cleaned.slice(slashIdx) };
}

export function BrowserPreview(props: BrowserPreviewProps) {
  // Timers belong to one sequence. Replacing steps must cancel old callbacks,
  // but a parent creating an equivalent array must not restart the animation.
  const sequence = useMemo(() => JSON.stringify(props.steps), [props.steps]);
  return <BrowserSequence key={sequence} {...props} />;
}

function BrowserSequence({
  url = "",
  title = url,
  steps = NO_STEPS,
  autoPlay = true,
  activeStep: activeStepProp,
  onStepChange,
  onReplay,
  labels,
}: BrowserPreviewProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const lastIdx = Math.max(0, steps.length - 1);
  const hasSteps = steps.length > 0;

  const initialIdx =
    activeStepProp !== undefined
      ? Math.min(lastIdx, Math.max(0, activeStepProp))
      : reduceMotion || !autoPlay
        ? lastIdx
        : 0;

  const [stepIdx, setStepIdx] = useState<number>(initialIdx);
  const [playing, setPlaying] = useState<boolean>(hasSteps && !reduceMotion && autoPlay && activeStepProp === undefined);
  const [rippleSeq, setRippleSeq] = useState<number>(0);
  const [announce, setAnnounce] = useState<string>("");
  const [runId, setRunId] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const onStepChangeRef = useRef(onStepChange);
  onStepChangeRef.current = onStepChange;
  const labelsRef = useRef(L);
  labelsRef.current = L;

  const clearPlayback = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (animRef.current) {
      animRef.current.stop();
      animRef.current = null;
    }
  }, []);

  const toStagePx = useCallback((pctX: number, pctY: number) => {
    const el = stageRef.current;
    const w = el ? el.clientWidth : 480;
    const h = el ? el.clientHeight : 224;
    return {
      x: (clampPct(pctX) / 100) * w,
      y: (clampPct(pctY) / 100) * h,
    };
  }, []);

  const placeCursorStatic = useCallback(
    (idx: number) => {
      const target = steps[Math.min(lastIdx, Math.max(0, idx))];
      if (!target || !cursorRef.current) return;
      const { x, y } = toStagePx(target.x, target.y);
      cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1)`;
    },
    [steps, lastIdx, toStagePx],
  );

  // Sync controlled activeStep prop
  useEffect(() => {
    if (activeStepProp === undefined) return;
    const clamped = Math.min(lastIdx, Math.max(0, activeStepProp));
    clearPlayback();
    setPlaying(false);
    setStepIdx(clamped);
    placeCursorStatic(clamped);
  }, [activeStepProp, lastIdx, clearPlayback, placeCursorStatic]);

  // Keep cursor aligned when container resizes while idle
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!playing) {
        placeCursorStatic(stepIdx);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [playing, stepIdx, placeCursorStatic]);

  // Run Motion keyframe sequence across steps
  useEffect(() => {
    clearPlayback();

    if (reduceMotion) {
      const targetIdx = activeStepProp !== undefined ? Math.min(lastIdx, Math.max(0, activeStepProp)) : lastIdx;
      setPlaying(false);
      setStepIdx(targetIdx);
      placeCursorStatic(targetIdx);
      return;
    }

    if (!playing) {
      placeCursorStatic(stepIdx);
      return;
    }

    const cursorEl = cursorRef.current;
    if (!cursorEl || steps.length === 0) {
      setPlaying(false);
      return;
    }

    // Build Motion keyframe arrays (move -> pause & click press -> next target)
    const xs: number[] = [];
    const ys: number[] = [];
    const scales: number[] = [];
    const times: number[] = [];

    const stepSlotMs = 820;
    const totalMs = Math.max(650, steps.length * stepSlotMs);

    const startOrigin = toStagePx(Math.max(12, steps[0].x - 16), Math.min(88, steps[0].y + 18));
    xs.push(startOrigin.x);
    ys.push(startOrigin.y);
    scales.push(1);
    times.push(0);

    steps.forEach((s, i) => {
      const pt = toStagePx(s.x, s.y);
      const slotStart = i / steps.length;
      const arriveT = slotStart + 0.46 / steps.length;
      const clickDownT = slotStart + 0.62 / steps.length;
      const clickUpT = slotStart + 0.82 / steps.length;
      const holdT = (i + 0.96) / steps.length;

      xs.push(pt.x, pt.x, pt.x, pt.x);
      ys.push(pt.y, pt.y, pt.y, pt.y);
      scales.push(1, 0.86, 1, 1);
      times.push(
        Number(arriveT.toFixed(4)),
        Number(clickDownT.toFixed(4)),
        Number(clickUpT.toFixed(4)),
        Number(Math.min(1, holdT).toFixed(4)),
      );

      const arriveDelay = Math.round(arriveT * totalMs);
      const clickDelay = Math.round(clickDownT * totalMs);

      const t1 = window.setTimeout(() => {
        setStepIdx(i);
        onStepChangeRef.current?.(i, s);
      }, arriveDelay);

      const t2 = window.setTimeout(() => {
        setRippleSeq((r) => r + 1);
      }, clickDelay);

      timersRef.current.push(t1, t2);
    });

    animRef.current = animate(
      cursorEl,
      { x: xs, y: ys, scale: scales },
      {
        duration: totalMs / 1000,
        times,
        ease: "easeInOut",
      },
    );

    const endTimer = window.setTimeout(() => {
      setPlaying(false);
      setAnnounce(labelsRef.current.completedAnnouncement(steps.length));
    }, totalMs + 40);
    timersRef.current.push(endTimer);

    return () => clearPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, reduceMotion]);

  useEffect(() => () => clearPlayback(), [clearPlayback]);

  const selectStep = (idx: number) => {
    const clamped = Math.min(lastIdx, Math.max(0, idx));
    const step = steps[clamped];
    if (!step) return;
    if (activeStepProp !== undefined) {
      onStepChange?.(clamped, step);
      return;
    }
    clearPlayback();
    setPlaying(false);
    setStepIdx(clamped);
    setAnnounce(L.stepSelectedAnnouncement(clamped + 1, step.label));
    onStepChange?.(clamped, step);

    if (reduceMotion || !cursorRef.current) {
      placeCursorStatic(clamped);
      return;
    }

    const pt = toStagePx(step.x, step.y);
    setRippleSeq((r) => r + 1);
    animRef.current = animate(
      cursorRef.current,
      { x: pt.x, y: pt.y, scale: [1, 0.88, 1] },
      { duration: 0.26, ease: EASE_OUT },
    );
  };

  const handleReplay = () => {
    onReplay?.();
    if (activeStepProp !== undefined) return;
    if (reduceMotion) {
      clearPlayback();
      setPlaying(false);
      setStepIdx(lastIdx);
      placeCursorStatic(lastIdx);
      setAnnounce(L.completedAnnouncement(steps.length));
      return;
    }
    setStepIdx(0);
    setPlaying(true);
    setAnnounce(L.replayingAnnouncement);
    setRunId((n) => n + 1);
  };

  const onThumbKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (e.key === "ArrowRight") next = Math.min(lastIdx, idx + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, idx - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = lastIdx;
    else return;
    e.preventDefault();
    thumbRefs.current[next]?.focus();
    selectStep(next);
  };

  const selectedIdx = activeStepProp ?? stepIdx;
  const safeIdx = Number.isFinite(selectedIdx) ? Math.min(lastIdx, Math.max(0, Math.floor(selectedIdx))) : 0;
  const currentStep = steps[safeIdx] ?? steps[0];
  const activeTarget = currentStep ? inferTarget(currentStep) : undefined;
  const activeUrl =
    steps
      .slice(0, safeIdx + 1)
      .reverse()
      .find((s) => s.url)?.url ?? url;
  const secure = /^https:\/\//i.test(activeUrl);
  const { host, rest } = splitUrl(activeUrl);
  const canReplay = hasSteps && (activeStepProp === undefined || onReplay !== undefined);

  const searchValue =
    steps
      .slice(0, safeIdx + 1)
      .reverse()
      .find((s) => inferTarget(s) === "search" && s.value)?.value ?? "";
  const card1Visited = steps.slice(0, safeIdx + 1).some((s) => inferTarget(s) === "card-1");
  const card2Visited = steps.slice(0, safeIdx + 1).some((s) => inferTarget(s) === "card-2");
  const submitVisited = !playing && safeIdx === lastIdx && activeTarget === "submit";

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-bp"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="BrowserPreview" css={css} />
        <span className="mui-bp-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Browser chrome header */}
        <div className="mui-bp-chrome">
          <div className="mui-bp-dots" aria-hidden="true">
            <i className="mui-bp-dot red" />
            <i className="mui-bp-dot amber" />
            <i className="mui-bp-dot green" />
          </div>

          <div className="mui-bp-omnibox" role="group" aria-label={secure ? L.secureUrlAria(activeUrl) : activeUrl || undefined} title={activeUrl}>
            {secure && <span className="mui-bp-lock"><LockIcon /></span>}
            <span className="mui-bp-url">
              <span className="mui-bp-url-host">{secure ? host : activeUrl.slice(0, activeUrl.length - rest.length)}</span>
              {rest && <span className="mui-bp-url-path">{rest}</span>}
            </span>
            <button
              type="button"
              className="mui-bp-reload"
              disabled={!canReplay}
              aria-label={L.reloadAria}
              onClick={handleReplay}
            >
              <IconRefresh size={12} className={playing ? "is-spinning" : undefined} />
            </button>
          </div>

          {hasSteps && <div className="mui-bp-chrome-right">
            <span className={`mui-bp-status ${playing ? "live" : "done"}`}>
              <i className="mui-bp-status-dot" aria-hidden="true" />
              {playing ? L.playingBadge : L.doneBadge}
            </span>
            <button
              type="button"
              className="mui-bp-replay"
              disabled={!canReplay}
              aria-label={L.replayAria}
              onClick={handleReplay}
            >
              <IconRefresh size={12} />
              <span>{L.replay}</span>
            </button>
          </div>}
        </div>

        {!hasSteps && <div className="mui-bp-caption" role="status">{L.empty}</div>}
        {hasSteps && <>
        {/* Simulated browser page viewport */}
        <div
          ref={stageRef}
          className="mui-bp-stage"
          role="img"
          aria-label={L.viewportAria(title)}
        >
          {/* Skeleton mini top navigation */}
          <div className="mui-bp-sk-nav" aria-hidden="true">
            <span className="mui-bp-sk-brand">
              <i className="mui-bp-sk-logo" />
              <span>{L.skeletonBrand}</span>
            </span>
            <span className="mui-bp-sk-links">
              <span className="active">{L.skeletonNavOverview}</span>
              <span>{L.skeletonNavEvents}</span>
              <span>{L.skeletonNavLogs}</span>
            </span>
            <div className={`mui-bp-sk-search ${activeTarget === "search" ? "is-target" : ""}`}>
              <IconSearch size={11} />
              <span className={searchValue ? "has-val" : ""}>
                {searchValue || L.skeletonSearchPlaceholder}
              </span>
            </div>
          </div>

          {/* Skeleton page heading bars */}
          <div className="mui-bp-sk-hero" aria-hidden="true">
            <div className="mui-bp-sk-bar w-38 strong" />
            <div className="mui-bp-sk-bar w-56" />
          </div>

          {/* Skeleton two-column interactive cards */}
          <div className="mui-bp-sk-grid" aria-hidden="true">
            <div
              className={`mui-bp-sk-card ${activeTarget === "card-1" ? "is-target" : ""} ${
                card1Visited ? "is-visited" : ""
              }`}
            >
              <div className="mui-bp-sk-card-head">
                <span className="mui-bp-sk-card-title">{L.skeletonCard1Title}</span>
                <span className={`mui-bp-sk-check ${card1Visited ? "on" : ""}`}>
                  {card1Visited && <IconCheck size={10} />}
                </span>
              </div>
              <div className="mui-bp-sk-card-meta">{L.skeletonCard1Meta}</div>
              <div className="mui-bp-sk-lines">
                <span className="mui-bp-sk-bar w-82" />
                <span className="mui-bp-sk-bar w-60" />
              </div>
            </div>

            <div
              className={`mui-bp-sk-card ${activeTarget === "card-2" ? "is-target" : ""} ${
                card2Visited ? "is-visited" : ""
              }`}
            >
              <div className="mui-bp-sk-card-head">
                <span className="mui-bp-sk-card-title">{L.skeletonCard2Title}</span>
                <span className={`mui-bp-sk-pill ${card2Visited ? "on" : ""}`} />
              </div>
              <div className="mui-bp-sk-card-meta">{L.skeletonCard2Meta}</div>
              <div className="mui-bp-sk-lines">
                <span className="mui-bp-sk-bar w-74" />
                <span className="mui-bp-sk-bar w-50" />
              </div>
            </div>
          </div>

          {/* Skeleton footer CTA bar */}
          <div className="mui-bp-sk-foot" aria-hidden="true">
            <span className="mui-bp-sk-bar w-32" />
            <span
              className={`mui-bp-sk-cta ${activeTarget === "submit" ? "is-target" : ""} ${
                submitVisited ? "is-saved" : ""
              }`}
            >
              {submitVisited && <IconCheck size={11} />}
              <span>{submitVisited ? L.skeletonPrimaryDone : L.skeletonPrimaryBtn}</span>
            </span>
          </div>

          {/* Click ripple highlight at active step coordinates */}
          <AnimatePresence>
            {!reduceMotion && rippleSeq > 0 && currentStep && (
              <motion.span
                key={`${rippleSeq}-${currentStep.id}`}
                className="mui-bp-ripple"
                aria-hidden="true"
                style={{
                  left: `${clampPct(currentStep.x)}%`,
                  top: `${clampPct(currentStep.y)}%`,
                }}
                initial={{ scale: 0.35, opacity: 0.85 }}
                animate={{ scale: 2.25, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: EASE_OUT }}
              />
            )}
          </AnimatePresence>

          {/* Simulated Agent cursor */}
          <div ref={cursorRef} className="mui-bp-cursor" aria-hidden="true">
            <CursorArrow />
            <span className="mui-bp-cursor-tag">{L.cursorAgentBadge}</span>
          </div>
        </div>

        {/* Active step caption bar */}
        <div className="mui-bp-caption">
          <span className="mui-bp-step-badge">{L.stepCounter(safeIdx + 1, steps.length)}</span>
          <span className="mui-bp-step-label">{currentStep?.label}</span>
          {currentStep?.timeLabel && <span className="mui-bp-step-time">{currentStep.timeLabel}</span>}
        </div>

        {/* Bottom screenshot thumbnail strip */}
        <div className="mui-bp-strip" role="group" aria-label={L.thumbnailsAria}>
          {steps.map((step, i) => {
            const active = i === safeIdx;
            return (
              <button
                key={step.id}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                type="button"
                className={`mui-bp-thumb ${active ? "active" : ""}`}
                aria-pressed={active}
                aria-label={L.thumbnailStepAria(i + 1, step.label)}
                onClick={() => selectStep(i)}
                onKeyDown={(e) => onThumbKeyDown(e, i)}
              >
                <span className="mui-bp-thumb-shot" aria-hidden="true">
                  <i className="mui-bp-thumb-nav" />
                  <i className="mui-bp-thumb-col left" />
                  <i className="mui-bp-thumb-col right" />
                  <i
                    className="mui-bp-thumb-pin"
                    style={{
                      left: `${clampPct(step.x)}%`,
                      top: `${clampPct(step.y)}%`,
                    }}
                  />
                </span>
                <span className="mui-bp-thumb-meta">
                  <span className="mui-bp-thumb-idx">#{i + 1}</span>{" "}
                  <span className="mui-bp-thumb-text">{step.label}</span>
                </span>
              </button>
            );
          })}
        </div>
        </>}
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-bp,.mui-bp *{box-sizing:border-box}
.mui-bp{
  container:mui-bp / inline-size;
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-bp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-bp-chrome{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:44px;
  padding:6px 12px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bp-dots{display:inline-flex;align-items:center;gap:6px;flex:none;padding-left:2px}
.mui-bp-dot{width:9.5px;height:9.5px;border-radius:50%;display:block}
.mui-bp-dot.red{background:#ef4444;opacity:.82}
.mui-bp-dot.amber{background:#f59e0b;opacity:.82}
.mui-bp-dot.green{background:#22c55e;opacity:.82}

.mui-bp-omnibox{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  gap:6px;
  min-height:32px;
  padding:0 2px 0 9px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  font:12px/1 var(--mui-mono);
}
.mui-bp-lock{display:inline-flex;color:var(--mui-green);flex:none}
.mui-bp-url{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-bp-url-host{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-bp-url-path{color:var(--mui-muted)}
.mui-bp-reload{
  flex:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-reload:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-bp-reload:focus-visible,.mui-bp-replay:focus-visible,.mui-bp-thumb:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
@media (prefers-reduced-motion: no-preference){
  .mui-bp-reload .is-spinning{animation:mui-bp-spin 1.1s linear infinite}
}
@keyframes mui-bp-spin{to{transform:rotate(360deg)}}

.mui-bp-chrome-right{display:flex;align-items:center;gap:6px;flex:none}
.mui-bp-status{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.04em;
  text-transform:uppercase;
}
.mui-bp-status-dot{width:6px;height:6px;border-radius:50%;display:block}
.mui-bp-status.live{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-bp-status.live .mui-bp-status-dot{background:var(--mui-blue)}
.mui-bp-status.done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-bp-status.done .mui-bp-status-dot{background:var(--mui-green)}

.mui-bp-replay{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-replay:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-bp-replay:active{transform:scale(.97)}

.mui-bp-stage{
  position:relative;
  height:226px;
  padding:12px 14px;
  background:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--mui-border-strong) 45%, transparent) 1px, transparent 0) 0 0 / 16px 16px,
    var(--mui-bg);
  overflow:hidden;
  user-select:none;
}

.mui-bp-sk-nav{
  display:flex;
  align-items:center;
  gap:10px;
  height:32px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-panel);
}
.mui-bp-sk-brand{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:var(--mui-weight-strong);color:var(--mui-text)}
.mui-bp-sk-logo{width:11px;height:11px;border-radius:3px;background:var(--mui-primary);display:block}
.mui-bp-sk-links{display:inline-flex;align-items:center;gap:9px;font-size:11px;color:var(--mui-muted)}
.mui-bp-sk-links .active{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-bp-sk-search{
  margin-left:auto;
  display:inline-flex;
  align-items:center;
  gap:5px;
  width:142px;
  height:22px;
  padding:0 7px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  font-size:11px;
  color:var(--mui-faint);
  white-space:nowrap;
  overflow:hidden;
  transition:border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-search .has-val{color:var(--mui-text);font-family:var(--mui-mono);font-size:11.5px}

.mui-bp-sk-hero{margin-top:11px;display:flex;flex-direction:column;gap:6px;padding:0 2px}
.mui-bp-sk-bar{display:block;height:6px;border-radius:99px;background:var(--mui-surface-2)}
.mui-bp-sk-bar.strong{height:8px;background:var(--mui-border-strong)}
.mui-bp-sk-bar.w-32{width:32%}
.mui-bp-sk-bar.w-38{width:38%}
.mui-bp-sk-bar.w-50{width:50%}
.mui-bp-sk-bar.w-56{width:56%}
.mui-bp-sk-bar.w-60{width:60%}
.mui-bp-sk-bar.w-74{width:74%}
.mui-bp-sk-bar.w-82{width:82%}

.mui-bp-sk-grid{
  margin-top:11px;
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:10px;
}
.mui-bp-sk-card{
  padding:10px 11px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-panel);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-card.is-visited{border-color:color-mix(in srgb,var(--mui-blue) 36%,var(--mui-border))}
.mui-bp-sk-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
.mui-bp-sk-card-title{font-size:11.5px;font-weight:var(--mui-weight-medium);color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-bp-sk-card-meta{margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:11.5px/1.4 var(--mui-mono);color:var(--mui-muted)}
.mui-bp-sk-lines{margin-top:8px;display:flex;flex-direction:column;gap:5px}

.mui-bp-sk-check{
  width:15px;
  height:15px;
  border-radius:4px;
  border:1px solid var(--mui-border-strong);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex:none;
  color:#fff;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-check.on{background:var(--mui-blue);border-color:var(--mui-blue)}

.mui-bp-sk-pill{
  position:relative;
  width:24px;
  height:14px;
  border-radius:99px;
  background:var(--mui-surface-2);
  border:1px solid var(--mui-border-strong);
  flex:none;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-pill::after{
  content:"";
  position:absolute;
  top:2px;
  left:2px;
  width:8px;
  height:8px;
  border-radius:50%;
  background:var(--mui-bg);
  transition:transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-pill.on{background:var(--mui-green);border-color:var(--mui-green)}
.mui-bp-sk-pill.on::after{transform:translateX(10px);background:#fff}

.mui-bp-sk-foot{
  margin-top:11px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:0 2px;
}
.mui-bp-sk-cta{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:25px;
  padding:0 11px;
  border-radius:7px;
  border:1px solid var(--mui-primary);
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-cta.is-saved{
  background:var(--mui-green);
  border-color:var(--mui-green);
  color:var(--mui-primary-text);
}

.mui-bp-sk-search.is-target,
.mui-bp-sk-card.is-target,
.mui-bp-sk-cta.is-target{
  border-color:var(--mui-blue);
  box-shadow:0 0 0 3px var(--mui-blue-soft);
}

.mui-bp-ripple{
  position:absolute;
  width:26px;
  height:26px;
  margin-left:-13px;
  margin-top:-13px;
  border-radius:50%;
  border:2px solid var(--mui-blue);
  background:color-mix(in srgb,var(--mui-blue) 22%,transparent);
  pointer-events:none;
  z-index:4;
}

.mui-bp-cursor{
  position:absolute;
  top:0;
  left:0;
  z-index:5;
  display:inline-flex;
  align-items:flex-start;
  pointer-events:none;
  will-change:transform;
  margin-left:-3px;
  margin-top:-2px;
}
.mui-bp-cursor-svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.22));flex:none}
.mui-bp-cursor-tag{
  margin-top:12px;
  margin-left:-2px;
  padding:1.5px 6px;
  border-radius:99px;
  background:var(--mui-blue);
  color:var(--mui-primary-text);
  font-size:10px;
  font-weight:var(--mui-weight-strong);
  line-height:1.35;
  letter-spacing:.02em;
  box-shadow:0 2px 6px rgba(47,124,246,.32);
  white-space:nowrap;
}

.mui-bp-caption{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:34px;
  padding:6px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  font-size:12.5px;
}
.mui-bp-step-badge{
  flex:none;
  padding:1px 7px;
  border-radius:6px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11px/1.5 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}
.mui-bp-step-label{
  flex:1;
  min-width:0;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}
.mui-bp-step-time{
  flex:none;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-bp-strip{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(112px,1fr));
  gap:6px;
  padding:8px 12px 10px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-panel);
}
.mui-bp-thumb{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:42px;
  padding:5px 7px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  text-align:left;
  font:inherit;
  cursor:pointer;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-thumb:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-bp-thumb:active{transform:scale(.98)}
.mui-bp-thumb.active{
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}

.mui-bp-thumb-shot{
  position:relative;
  flex:none;
  width:38px;
  height:26px;
  border-radius:5px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  overflow:hidden;
}
.mui-bp-thumb-nav{
  position:absolute;
  top:2px;
  left:2px;
  right:2px;
  height:4px;
  border-radius:2px;
  background:var(--mui-surface-2);
}
.mui-bp-thumb-col{
  position:absolute;
  top:8px;
  bottom:3px;
  width:15px;
  border-radius:2px;
  background:var(--mui-surface);
  border:1px solid var(--mui-border);
}
.mui-bp-thumb-col.left{left:2px}
.mui-bp-thumb-col.right{right:2px}
.mui-bp-thumb-pin{
  position:absolute;
  width:5px;
  height:5px;
  margin-left:-2.5px;
  margin-top:-2.5px;
  border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2px color-mix(in srgb,var(--mui-blue) 28%,transparent);
}

.mui-bp-thumb-meta{display:flex;flex-direction:column;min-width:0;flex:1}
.mui-bp-thumb-idx{font:var(--mui-weight-medium) 10px/1.2 var(--mui-mono);color:var(--mui-muted)}
.mui-bp-thumb.active .mui-bp-thumb-idx{color:var(--mui-blue)}
.mui-bp-thumb-text{
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  line-height:1.3;
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

@container mui-bp (max-width:490px){
  .mui-bp-sk-links{display:none}
  .mui-bp-strip{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mui-bp-thumb{min-width:0}
  .mui-bp-cursor-tag{position:absolute;right:100%;margin-right:2px}
}
@container mui-bp (max-width:360px){
  .mui-bp-caption{flex-wrap:wrap;justify-content:space-between;row-gap:4px}
  .mui-bp-step-label{order:1;flex-basis:100%}
  .mui-bp-chrome{flex-wrap:wrap;justify-content:space-between;row-gap:6px}
  .mui-bp-omnibox{order:1;flex-basis:100%}
  .mui-bp-sk-grid{gap:6px}
  .mui-bp-sk-card{padding:10px 7px}
  .mui-bp-thumb{padding-inline:5px;gap:5px}
}
@media (prefers-reduced-motion: reduce){
  .mui-bp-replay:active,.mui-bp-thumb:active{transform:none}
}
`;
