// @dependency motion (motion/react)
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";

export interface EffortLevel {
  id: string;
  label: string;
  detail?: string;
}

export interface EffortSliderLabels {
  title?: string;
  ariaLabel?: string;
}

export interface EffortSliderProps {
  /** 受控：当前档位 id */
  value?: string;
  defaultValue?: string;
  levels?: EffortLevel[];
  onChange?: (id: string, level: EffortLevel) => void;
  labels?: EffortSliderLabels;
}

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

export function EffortSlider({
  value,
  defaultValue,
  levels: levelsProp = DEFAULT_LEVELS,
  onChange,
  labels,
}: EffortSliderProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduce = useReducedMotion();
  const uid = useId();
  const levels = levelsProp.length ? levelsProp : DEFAULT_LEVELS;
  const max = levels.length - 1;
  const [inner, setInner] = useState(() => {
    const i = levels.findIndex((l) => l.id === defaultValue);
    return i >= 0 ? i : Math.min(1, max);
  });
  const controlled = value !== undefined;
  const ctrlIdx = controlled ? levels.findIndex((l) => l.id === value) : -1;
  const idx = controlled ? (ctrlIdx >= 0 ? ctrlIdx : 0) : Math.min(inner, max);
  const current = levels[idx];
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const select = useCallback(
    (i: number) => {
      const n = Math.min(max, Math.max(0, i));
      if (n === idx) return;
      if (!controlled) setInner(n);
      onChange?.(levels[n].id, levels[n]);
    },
    [controlled, idx, levels, max, onChange],
  );

  const fromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el || max <= 0) return;
    const r = el.getBoundingClientRect();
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
    <section className="mui-anim mui-es" aria-labelledby={`${uid}-t`}>
      <style>{muiTokens + css}</style>
      <div className="mui-es-head">
        <span id={`${uid}-t`} className="mui-es-title">{L.title}</span>
        <span className="mui-es-cur" aria-hidden="true">{current.label}</span>
      </div>

      <div
        className={`mui-es-track-wrap${dragging ? " drag" : ""}`}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          setDragging(true);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging && fromPointer(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <div className="mui-es-track" ref={trackRef}>
          {Array.from({ length: total }, (_, d) => {
            const lit = d <= litUpTo;
            const major = d % DOTS_PER_SEG === 0;
            // 点亮自左向右逐点 stagger；熄灭则自右向左
            const step = d % DOTS_PER_SEG;
            const delay = reduce ? 0 : (lit ? step : DOTS_PER_SEG - 1 - step) * muiMotion.stagger;
            return (
              <motion.span
                key={d}
                className={`mui-es-dot${major ? " major" : ""}`}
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
            className="mui-es-thumb"
            role="slider"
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

        <div className="mui-es-ticks">
          {levels.map((l, i) => (
            <button
              key={l.id}
              type="button"
              tabIndex={-1}
              className={`mui-es-tick${i === idx ? " on" : ""}`}
              style={{ left: `${max > 0 ? (i / max) * 100 : 0}%` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => select(i)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mui-es-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current.id}
            className="mui-es-desc"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: muiMotion.rise, filter: `blur(${muiMotion.blur}px)` }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -muiMotion.rise, filter: `blur(${muiMotion.blur}px)` }}
            transition={{ duration: muiMotion.duration.base, ease: muiMotion.ease.out }}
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
.mui-es{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:16px 18px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-es-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.mui-es-title{font-weight:600}
.mui-es-cur{font-size:12px;color:var(--mui-muted);padding:1px 9px;border-radius:99px;background:var(--mui-surface-2)}
.mui-es-track-wrap{padding:6px 10px 30px;cursor:pointer;touch-action:none;user-select:none;position:relative}
.mui-es-track{position:relative;height:20px}
.mui-es-dot{position:absolute;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:var(--mui-border-strong)}
.mui-es-dot.major{width:6px;height:6px;margin:-3px 0 0 -3px}
.mui-es-thumb{position:absolute;top:0;border-radius:50%;background:var(--mui-panel);border:2px solid var(--mui-primary);box-shadow:var(--mui-shadow-sm);cursor:grab;outline:none}
.mui-es-track-wrap.drag .mui-es-thumb{cursor:grabbing}
.mui-es-thumb:focus-visible{outline:2px solid var(--mui-blue);outline-offset:3px}
.mui-es-ticks{position:absolute;left:10px;right:10px;bottom:4px;height:20px}
.mui-es-tick{position:absolute;transform:translateX(-50%);border:0;background:none;padding:2px 6px;border-radius:6px;font:500 12px var(--mui-font);color:var(--mui-muted);cursor:pointer;white-space:nowrap;transition:color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-es-tick:first-child{transform:translateX(-30%)}
.mui-es-tick:last-child{transform:translateX(-70%)}
.mui-es-tick:hover{color:var(--mui-text)}
.mui-es-tick.on{color:var(--mui-text);font-weight:600}
.mui-es-detail{min-height:42px;border-top:1px solid var(--mui-border);padding-top:12px}
.mui-es-desc{margin:0;color:var(--mui-muted);font-size:13px}
.mui-es-desc strong{color:var(--mui-text);font-weight:600}
`;
