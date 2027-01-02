// @dependency motion (motion/react)
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

export interface ThinkingLoaderLabels {
  phases?: string[];
  doneText?: string;
}

export interface ThinkingLoaderProps {
  phases?: string[];
  done?: boolean;
  doneText?: string;
  intervalMs?: number;
  phase?: number;
  loop?: boolean;
  size?: "sm" | "md";
  variant?: "pill" | "plain";
  labels?: ThinkingLoaderLabels;
}

const DEFAULT_LABELS: Required<ThinkingLoaderLabels> = {
  phases: ["Thinking", "Reading context", "Planning next step", "Calling tools"],
  doneText: "Done",
};

const EASE_OUT = muiMotion.ease.out;

export function ThinkingLoader({
  phases: phasesProp,
  done = false,
  doneText: doneTextProp,
  intervalMs = 1800,
  phase,
  loop = true,
  size = "md",
  variant = "pill",
  labels,
}: ThinkingLoaderProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const phases = phasesProp ?? L.phases;
  const doneText = doneTextProp ?? L.doneText;
  const reduceMotion = useHydratedReducedMotion();
  const [idx, setIdx] = useState(0);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const measureRef = useRef<HTMLSpanElement>(null);
  const safeIdx = phase !== undefined && Number.isFinite(phase)
    ? Math.max(0, Math.min(Math.trunc(phase), phases.length - 1))
    : idx % Math.max(1, phases.length);
  const label = done ? doneText : phases.length > 0 ? phases[safeIdx] : "";
  const trackKey = done ? `done-${doneText}` : `${safeIdx}-${label}`;
  const safeInterval = Number.isFinite(intervalMs) && intervalMs > 0 ? intervalMs : 1800;

  useEffect(() => {
    if (done) {
      setIdx(0);
      return;
    }
    if (phase !== undefined || phases.length < 2 || (!loop && safeIdx === phases.length - 1)) return;
    const timer = setTimeout(() => setIdx((safeIdx + 1) % phases.length), safeInterval);
    return () => clearTimeout(timer);
  }, [done, phase, phases.length, safeInterval, safeIdx, loop]);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      const w = el.offsetWidth;
      setWidth(w > 0 ? Math.ceil(w) + 1 : 0);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [label]);

  const widthTransition = reduceMotion
    ? { duration: 0 }
    : { duration: muiMotion.duration.slow, ease: EASE_OUT };

  const rollTransition = reduceMotion
    ? { duration: 0 }
    : { duration: muiMotion.duration.base, ease: EASE_OUT };

  return (
    <span
      className={`mui-anim mui-think ${variant} ${size} ${done ? "done" : ""} ${label ? "" : "empty"}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <ComponentStyles name="ThinkingLoader" css={css} />
      <span className="mui-think-sr">{label}</span>
      <span className="mui-think-icon" aria-hidden="true">
        {done ? (
          <svg viewBox="0 0 16 16" width="14" height="14">
            <motion.path
              d="M3 8.5 6.5 12 13 4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.slow, ease: EASE_OUT }}
            />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="14" height="14" className="mui-think-spin">
            {Array.from({ length: 8 }).map((_, i) => (
              <line
                key={i}
                x1="8"
                y1="1.6"
                x2="8"
                y2="4.4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                transform={`rotate(${i * 45} 8 8)`}
                opacity={0.18 + (i / 8) * 0.82}
                style={{ animationDelay: (i - 8) * 100 + "ms" }}
              />
            ))}
          </svg>
        )}
      </span>
      {label && (
        <motion.span
          className="mui-think-viewport"
          aria-hidden="true"
          initial={false}
          animate={width !== undefined ? { width } : undefined}
          transition={widthTransition}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              className="mui-think-track"
              key={trackKey}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={rollTransition}
            >
              <span className="mui-think-text">{label}</span>
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
      <span ref={measureRef} className="mui-think-measure" aria-hidden="true">{label}</span>
    </span>
  );
}

const css = `
.mui-think,.mui-think *{box-sizing:border-box}
.mui-think{position:relative;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px 0 10px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13px/1.4 var(--mui-font);color:var(--mui-muted);transition:color var(--mui-dur-base) var(--mui-ease-out),border-color var(--mui-dur-base) var(--mui-ease-out)}
.mui-think.sm{height:26px;font-size:12px;gap:6px;padding:0 8px}
.mui-think.plain{border:0;padding-inline:0;box-shadow:none;background:transparent}
.mui-think.empty{padding:0 9px}
.mui-think.done{color:var(--mui-green-text)}
.mui-think-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-think-icon{flex:none;display:grid;place-items:center;color:#8aa5c4}
:is(.dark,[data-theme="dark"]) .mui-think-icon{color:#7d94b5}
.mui-think.done .mui-think-icon{color:var(--mui-green)}
@media(prefers-reduced-motion:no-preference){
  .mui-think-spin line{animation:mui-think-ray .8s linear infinite}
}
@keyframes mui-think-ray{from{opacity:1}to{opacity:.14}}
.mui-think-viewport{position:relative;display:inline-flex;align-items:center;justify-content:flex-start;height:18px;overflow:hidden;vertical-align:middle}
.mui-think-track{display:inline-block;white-space:nowrap;line-height:18px}
.mui-think-text{display:block;white-space:nowrap;background:linear-gradient(90deg,var(--mui-muted) 35%,var(--mui-text) 50%,var(--mui-muted) 65%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mui-shine 1.8s linear infinite}
.mui-think.done .mui-think-text{background:none;color:var(--mui-green-text);-webkit-background-clip:initial;background-clip:initial;animation:none}
@keyframes mui-shine{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-think-measure{position:absolute;visibility:hidden;white-space:nowrap;font:inherit;line-height:18px;pointer-events:none;left:0;top:0}
@media (prefers-reduced-motion: reduce){
  .mui-think-spin,.mui-think-text{animation:none}
  .mui-think-text{background:none;color:var(--mui-muted);-webkit-background-clip:initial;background-clip:initial}
  .mui-think.done .mui-think-text{color:var(--mui-green-text)}
}
@media (forced-colors: active){
  .mui-think-text{background:none;color:CanvasText;-webkit-background-clip:initial;background-clip:initial;animation:none}
}
`;
