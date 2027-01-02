// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: string;
  badge?: number | string;
  /** 是否禁用该选项，默认 false */
  disabled?: boolean;
}
export type SegmentedVariant = "pills" | "track" | "underline";

export interface SegmentedControlLabels {
  ariaLabel?: string;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  ariaLabel?: string;
  /** pills 独立药丸 / track 轨道滑块 / underline 下划线 */
  variant?: SegmentedVariant;
  labels?: SegmentedControlLabels;
}

const DEFAULT_LABELS: Required<SegmentedControlLabels> = {
  ariaLabel: "Options",
};

const SLIDE_SPRING = muiMotion.spring.snappy;
const DRAG_SPRING = muiMotion.spring.snappy;

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  ariaLabel: ariaLabelProp,
  variant = "track",
  labels,
}: SegmentedControlProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const ariaLabel = ariaLabelProp ?? L.ariaLabel;
  const reduceMotion = useHydratedReducedMotion();
  const groupId = useId();
  const firstEnabledIdx = options.findIndex((o) => !o.disabled);
  const [inner, setInner] = useState(
    () => defaultValue ?? options.find((o) => !o.disabled)?.value,
  );
  const current = value ?? inner;
  const matchedIdx = options.findIndex((o) => o.value === current);
  const idx =
    options.length === 0
      ? -1
      : matchedIdx >= 0 && !options[matchedIdx]?.disabled
        ? matchedIdx
        : firstEnabledIdx;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const stretchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerRef = useRef<{ id: number; startX: number; active: boolean; dragging: boolean }>({
    id: -1,
    startX: 0,
    active: false,
    dragging: false,
  });
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [stretch, setStretch] = useState(1);

  useEffect(() => {
    refs.current.length = options.length;
  }, [options.length]);

  useEffect(() => () => {
    if (stretchTimerRef.current) clearTimeout(stretchTimerRef.current);
  }, []);

  const select = (i: number, focus = false) => {
    if (options.length === 0) return;
    const n = ((i % options.length) + options.length) % options.length;
    if (options[n]?.disabled) return;
    if (value === undefined) setInner(options[n].value);
    onChange?.(options[n].value);
    if (focus) refs.current[n]?.focus();
  };

  const findEnabledFrom = (start: number, step: 1 | -1): number => {
    const len = options.length;
    for (let offset = 0; offset < len; offset++) {
      const candidate = (((start + offset * step) % len) + len) % len;
      if (!options[candidate]?.disabled) return candidate;
    }
    return -1;
  };

  const onKey = (e: KeyboardEvent) => {
    if (options.length === 0 || firstEnabledIdx < 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = findEnabledFrom(idx >= 0 ? idx + 1 : 0, 1);
      if (next >= 0) select(next, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const next = findEnabledFrom(idx >= 0 ? idx - 1 : options.length - 1, -1);
      if (next >= 0) select(next, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      const next = findEnabledFrom(0, 1);
      if (next >= 0) select(next, true);
    } else if (e.key === "End") {
      e.preventDefault();
      const next = findEnabledFrom(options.length - 1, -1);
      if (next >= 0) select(next, true);
    }
  };

  const pickIndexFromClientX = (clientX: number): number => {
    let closest = -1;
    let minDist = Infinity;
    for (let i = 0; i < options.length; i++) {
      const el = refs.current[i];
      if (!el) continue;
      const b = el.getBoundingClientRect();
      if (clientX >= b.left && clientX <= b.right) {
        return options[i]?.disabled ? idx : i;
      }
      const center = (b.left + b.right) / 2;
      const dist = Math.abs(clientX - center);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    if (closest < 0 || options[closest]?.disabled) return idx;
    return closest;
  };

  const pickFromPointer = (e: PointerEvent) => {
    if (options.length === 0) return;
    const i = pickIndexFromClientX(e.clientX);
    if (i >= 0 && i !== idx && !options[i]?.disabled) {
      if (!reduceMotion) {
        setStretch(1.06);
        if (stretchTimerRef.current) clearTimeout(stretchTimerRef.current);
        stretchTimerRef.current = setTimeout(() => setStretch(1), 110);
      }
      select(i);
    }
  };

  const endDrag = () => {
    const wasDragging = pointerRef.current.dragging;
    pointerRef.current.active = false;
    pointerRef.current.dragging = false;
    pointerRef.current.id = -1;
    setDragging(false);
    setStretch(1);
    if (wasDragging) {
      suppressClickRef.current = true;
      requestAnimationFrame(() => {
        suppressClickRef.current = false;
      });
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (variant === "pills" || options.length === 0 || firstEnabledIdx < 0) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as Element | null)?.closest?.("button:disabled")) return;
    suppressClickRef.current = false;
    pointerRef.current = { id: e.pointerId, startX: e.clientX, active: true, dragging: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const state = pointerRef.current;
    if (!state.active || e.pointerId !== state.id) return;
    if (!state.dragging) {
      if (Math.abs(e.clientX - state.startX) < 3) return;
      state.dragging = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // 指针已失效时忽略
      }
    }
    pickFromPointer(e);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerRef.current.id) return;
    endDrag();
  };

  if (options.length === 0) {
    return (
      <div
        className={`mui-anim mui-seg mui-seg-${variant}`}
        role="tablist"
        aria-label={ariaLabel}
      >
        <ComponentStyles name="SegmentedControl" css={css} />
      </div>
    );
  }

  const indicatorTransition = reduceMotion
    ? { duration: 0 }
    : dragging
      ? DRAG_SPRING
      : SLIDE_SPRING;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={groupId}>
        <div
          className={`mui-anim mui-seg mui-seg-${variant} ${dragging ? "dragging" : ""}`}
          role="tablist"
          aria-label={ariaLabel}
          onKeyDown={onKey}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          <ComponentStyles name="SegmentedControl" css={css} />
          {options.map((opt, i) => {
            const isDisabled = Boolean(opt.disabled);
            const active = !isDisabled && i === idx;
            return (
              <button
                key={opt.value}
                ref={(el) => { refs.current[i] = el; }}
                type="button"
                role="tab"
                disabled={isDisabled}
                aria-disabled={isDisabled || undefined}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                className={`mui-seg-opt ${active ? "active" : ""} ${isDisabled ? "disabled" : ""}`}
                onClick={() => {
                  if (suppressClickRef.current) {
                    suppressClickRef.current = false;
                    return;
                  }
                  if (isDisabled) return;
                  select(i);
                }}
              >
                {variant !== "pills" && active && (
                  <motion.span
                    layoutId={`${groupId}-thumb`}
                    className="mui-seg-thumb"
                    style={variant === "track" ? { borderRadius: 7 } : { borderRadius: 2 }}
                    animate={reduceMotion ? undefined : { scaleX: stretch }}
                    transition={indicatorTransition}
                    aria-hidden="true"
                  />
                )}
                <span className="mui-seg-content">
                  {opt.icon && <span className="mui-seg-ico" aria-hidden="true">{opt.icon}</span>}
                  <span>{opt.label}</span>
                  {opt.badge != null && <span className="mui-seg-badge">{opt.badge}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-seg{
  position:relative;
  display:inline-flex;
  align-items:center;
  font:13px/1.4 var(--mui-font);
  color:var(--mui-muted);
  touch-action:pan-y;
  user-select:none;
  -webkit-user-select:none;
}
.mui-seg-opt{
  position:relative;
  z-index:1;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  border:0;
  background:none;
  color:inherit;
  cursor:pointer;
  font:inherit;
  white-space:nowrap;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-seg-opt:hover:not(:disabled){color:var(--mui-text)}
.mui-seg-opt.active{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-seg-opt:disabled{color:var(--mui-faint);opacity:.6;cursor:not-allowed}
.mui-seg-opt:focus-visible{
  z-index:2;
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-seg-content{
  min-width:0;
  position:relative;
  z-index:1;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  transition:transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-seg-opt:active:not(:disabled) .mui-seg-content{transform:scale(.97)}
.mui-seg-ico{display:inline-flex;align-items:center}
.mui-seg-badge{
  display:inline-grid;
  place-items:center;
  min-width:17px;
  height:17px;
  padding:0 5px;
  border-radius:99px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  line-height:1;
  font-variant-numeric:tabular-nums;
}
.mui-seg-opt:disabled .mui-seg-badge{
  background:var(--mui-surface-2);
  color:var(--mui-faint);
}
.mui-seg-thumb{
  position:absolute;
  pointer-events:none;
  z-index:0;
}
/* pills：独立药丸 */
.mui-seg-pills{gap:8px;flex-wrap:wrap}
.mui-seg-pills .mui-seg-opt{
  min-height:28px;
  padding:0 12px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
}
.mui-seg-pills .mui-seg-opt:hover:not(:disabled){border-color:var(--mui-border-strong)}
.mui-seg-pills .mui-seg-opt:disabled{
  background:var(--mui-surface);
  box-shadow:none;
}
.mui-seg-pills .mui-seg-opt.active{
  background:#efefef;
  border-color:var(--mui-border-strong);
}
:is(.dark,[data-theme="dark"]) .mui-seg-pills .mui-seg-opt.active{
  background:#2e2e2e;
  border-color:var(--mui-border-strong);
}
/* track：轨道滑块 */
.mui-seg-track,.mui-seg-underline{max-width:100%;align-items:stretch}
.mui-seg-track .mui-seg-opt,.mui-seg-underline .mui-seg-opt{min-width:0;white-space:normal}
.mui-seg-content>span{overflow-wrap:anywhere}
.mui-seg-badge,.mui-seg-ico{flex:none}
.mui-seg-track{
  padding:3px;
  border-radius:10px;
  background:#f4f4f5;
  border:1px solid var(--mui-border);
}
:is(.dark,[data-theme="dark"]) .mui-seg-track{
  background:#262626;
  border-color:var(--mui-border);
}
.mui-seg-track .mui-seg-thumb{
  inset:0;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);
}
:is(.dark,[data-theme="dark"]) .mui-seg-track .mui-seg-thumb{
  background:#171717;
  box-shadow:0 1px 2px rgba(0,0,0,.4),0 0 0 1px var(--mui-border-strong);
}
.mui-seg-track .mui-seg-opt{
  min-height:26px;
  padding:3px clamp(4px,calc(10vw - 28px),14px);
  border-radius:7px;
}
/* underline：下划线 */
.mui-seg-underline{
  gap:4px;
  border-bottom:1px solid var(--mui-border);
}
.mui-seg-underline .mui-seg-thumb{
  left:0;
  right:0;
  bottom:-1px;
  height:2px;
  background:var(--mui-text);
}
@media (forced-colors: active){
  .mui-seg-underline .mui-seg-thumb{background:CanvasText}
}
.mui-seg-underline .mui-seg-opt{
  min-height:32px;
  padding:3px clamp(3px,calc(8vw - 22px),10px);
  border-radius:6px 6px 0 0;
}
@media (prefers-reduced-motion: reduce){
  .mui-seg-opt{transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-seg-content{transition:none!important}
  .mui-seg-opt:active:not(:disabled) .mui-seg-content{transform:none}
}
`;
