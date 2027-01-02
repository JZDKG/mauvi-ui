// @dependency motion (motion/react)
import { StandaloneEffort } from "./effort-control.js";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

import type { EffortLevel, EffortSliderProps, EffortSliderLabels } from "./effort-control.js";
export type { EffortLevel, EffortSliderProps, EffortSliderLabels } from "./effort-control.js";
const DEFAULT_LABELS: Required<EffortSliderLabels> = {
  title: "Effort",
  ariaLabel: "Model effort",
};

const DEFAULT_LEVELS: EffortLevel[] = [
  { id: "low", label: "Low", detail: "Fastest and cheapest — minimal reasoning, best for simple edits." },
  { id: "medium", label: "Medium", detail: "Balanced speed and depth — the default for everyday tasks." },
  { id: "high", label: "High", detail: "Deeper reasoning — more tokens, noticeably slower responses." },
  { id: "xhigh", label: "XHigh", detail: "Maximum effort — highest token spend, for hard multi-step problems." },
];

const DOTS_PER_SEG = 7;
const THUMB = 20;

export function EffortSlider(props: EffortSliderProps) {
  return props.variant === "segmented" ? <StandaloneEffort {...props} /> : <LegacyEffortSlider {...props} />;
}

function LegacyEffortSlider({
  value,
  defaultValue,
  levels: levelsProp = DEFAULT_LEVELS,
  onChange,
  labels,
}: EffortSliderProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduce = useHydratedReducedMotion();
  const uid = useId();
  const levels = levelsProp.length ? levelsProp : DEFAULT_LEVELS;
  const max = levels.length - 1;
  const [inner, setInner] = useState(() =>
    levels.find((l) => l.id === defaultValue)?.id ?? levels[Math.min(1, max)].id,
  );
  const controlled = value !== undefined;
  const idx = Math.max(0, levels.findIndex((l) => l.id === (controlled ? value : inner)));
  const thumbRef = useRef<HTMLDivElement>(null);
  const current = levels[idx];
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const select = useCallback(
    (i: number) => {
      const n = Math.min(max, Math.max(0, i));
      if (n === idx) return;
      if (!controlled) setInner(levels[n].id);
      onChange?.(levels[n].id, levels[n]);
    },
    [controlled, idx, levels, max, onChange],
  );

  const fromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el || max <= 0) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    select(Math.round(ratio * max));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowUp") select(idx + 1);
    else if (k === "ArrowLeft" || k === "ArrowDown") select(idx - 1);
    else if (k === "Home") select(0);
    else if (k === "End") select(max);
    else return;
    e.preventDefault();
  };

  // 点阵：每段 DOTS_PER_SEG 个点 + 末尾一个，总共 max*DOTS_PER_SEG+1
  const total = max * DOTS_PER_SEG + 1;
  const litUpTo = idx * DOTS_PER_SEG;
  const pos = max > 0 ? (idx / max) * 100 : 0;

  return (
    <section className="mui-anim mui-effort" aria-labelledby={`${uid}-t`}>
      <ComponentStyles name="EffortSlider" css={css} />
      <div className="mui-effort-head">
        <span id={`${uid}-t`} className="mui-effort-title">{L.title}</span>
        <span className="mui-effort-cur" aria-hidden="true">{current.label}</span>
      </div>

      <div
        className={`mui-effort-track-wrap${dragging ? " drag" : ""}`}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.preventDefault();
          thumbRef.current?.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging && e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onLostPointerCapture={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <div className="mui-effort-track" ref={trackRef}>
          {Array.from({ length: total }, (_, d) => {
            const lit = d <= litUpTo;
            const major = d % DOTS_PER_SEG === 0;
            // 点亮自左向右逐点 stagger；熄灭则自右向左
            const step = d % DOTS_PER_SEG;
            const delay = reduce ? 0 : (lit ? step : DOTS_PER_SEG - 1 - step) * muiMotion.stagger;
            return (
              <motion.span
                key={d}
                className={`mui-effort-dot${major ? " major" : ""}`}
                aria-hidden="true"
                style={{ left: `${(d / (total - 1 || 1)) * 100}%` }}
                animate={{
                  backgroundColor: lit ? "var(--mui-primary)" : "var(--mui-border-strong)",
                  scale: lit ? 1 : 0.8,
                }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: muiMotion.duration.base, ease: muiMotion.ease.out, delay }
                }
              />
            );
          })}
          <motion.div
            className="mui-effort-thumb"
            role="slider"
            ref={thumbRef}
            tabIndex={0}
            aria-label={L.ariaLabel}
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={idx}
            aria-valuetext={current.detail ? `${current.label} — ${current.detail}` : current.label}
            onKeyDown={onKeyDown}
            initial={false}
            animate={{ left: `${pos}%`, scale: dragging ? 1.12 : 1 }}
            transition={reduce ? { duration: 0 } : muiMotion.spring.snappy}
            style={{ width: THUMB, height: THUMB, marginLeft: -THUMB / 2 }}
          />
        </div>

        <div className="mui-effort-ticks">
          {levels.map((l, i) => (
            <button
              key={l.id}
              type="button"
              tabIndex={-1}
              className={`mui-effort-tick${i === idx ? " on" : ""}`}
              style={{
                left: `${max > 0 ? (i / max) * 100 : 0}%`,
                // Stop each hit area at the midpoint to the next tick.
                width: !max ? "100%" : i === 0 || i === max ? `calc(${50 / max}% + 10px)` : `${100 / max}%`,
              }}
              onPointerDown={(e) => e.stopPropagation()}
              title={l.label}
              onClick={() => {
                thumbRef.current?.focus({ preventScroll: true });
                select(i);
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mui-effort-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current.id}
            className="mui-effort-desc"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: muiMotion.rise, filter: `blur(${muiMotion.blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -muiMotion.rise, filter: `blur(${muiMotion.blur}px)` }}
            transition={{ duration: reduce ? 0 : muiMotion.duration.base, ease: muiMotion.ease.out }}
          >
            <strong>{current.label}</strong>
            {current.detail ? <span> — {current.detail}</span> : null}
          </motion.p>
        </AnimatePresence>
      </div>
    </section>
  );
}

const css = `
.mui-effort{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:16px 18px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-effort-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.mui-effort-title{font-weight:var(--mui-weight-medium)}
.mui-effort-cur{max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--mui-muted);padding:1px 9px;border-radius:99px;background:var(--mui-surface-2)}
.mui-effort-track-wrap{padding:6px 10px 36px;cursor:pointer;touch-action:none;user-select:none;position:relative}
.mui-effort-track{position:relative;height:20px}
.mui-effort-dot{position:absolute;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:var(--mui-border-strong)}
.mui-effort-dot.major{width:6px;height:6px;margin:-3px 0 0 -3px}
.mui-effort-thumb{position:absolute;top:0;border-radius:50%;background:var(--mui-panel);border:2px solid var(--mui-primary);box-shadow:var(--mui-shadow-sm);cursor:grab;outline:none}
.mui-effort-track-wrap.drag .mui-effort-thumb{cursor:grabbing}
.mui-effort-thumb:focus-visible{outline:2px solid var(--mui-focus);outline-offset:3px}
.mui-effort-ticks{position:absolute;left:10px;right:10px;bottom:4px;height:28px}
.mui-effort-tick{position:absolute;height:28px;overflow:hidden;text-overflow:ellipsis;transform:translateX(-50%);border:0;background:none;padding:2px 3px;border-radius:6px;font:var(--mui-weight-medium) 12px var(--mui-font);color:var(--mui-muted);cursor:pointer;white-space:nowrap;transition:color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-effort-tick:first-child{transform:translateX(-10px);text-align:left}
.mui-effort-tick:last-child:not(:only-child){transform:translateX(calc(10px - 100%));text-align:right}
.mui-effort-tick:hover{color:var(--mui-text)}
.mui-effort-tick.on{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-effort-detail{min-height:42px;border-top:1px solid var(--mui-border);padding-top:12px}
.mui-effort-desc{margin:0;overflow-wrap:anywhere;color:var(--mui-muted);font-size:13px}
.mui-effort-desc strong{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
`;
