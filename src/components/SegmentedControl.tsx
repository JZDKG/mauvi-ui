import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { muiTokens } from "./shared";

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: string;
  badge?: number | string;
}
export type SegmentedVariant = "pills" | "track" | "underline";
export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  ariaLabel?: string;
  /** pills 独立药丸 / track 轨道滑块 / underline 下划线 */
  variant?: SegmentedVariant;
}

export function SegmentedControl({
  options, value, defaultValue, onChange, ariaLabel = "选项", variant = "track",
}: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const idx = Math.max(0, options.findIndex((o) => o.value === current));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [stretch, setStretch] = useState(1);

  useLayoutEffect(() => {
    const el = refs.current[idx];
    const root = rootRef.current;
    if (!el || !root) return;
    const r = root.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    setThumb({ left: b.left - r.left, width: b.width });
  }, [idx, options, variant]);

  const select = (i: number, focus = false) => {
    const n = (i + options.length) % options.length;
    setInner(options[n].value);
    onChange?.(options[n].value);
    if (focus) refs.current[n]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); select(idx + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); select(idx - 1, true); }
  };

  // 拖动：指针在控件内移动时按位置选段（track / underline）
  const pickFromPointer = (e: PointerEvent) => {
    const root = rootRef.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width));
    const i = Math.floor(ratio * options.length);
    if (i !== idx) { setStretch(1.06); select(i); setTimeout(() => setStretch(1), 120); }
  };
  const onPointerDown = (e: PointerEvent) => {
    if (variant === "pills") return;
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => { if (dragging) pickFromPointer(e); };
  const onPointerUp = () => setDragging(false);

  return (
    <div
      ref={rootRef}
      className={`mui-anim mui-seg mui-seg-${variant} ${dragging ? "dragging" : ""}`}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKey}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <style>{muiTokens + css}</style>
      {variant !== "pills" && thumb && (
        <span
          className="mui-seg-thumb"
          style={{
            left: thumb.left, width: thumb.width,
            transform: `scaleX(${stretch})`,
          }}
          aria-hidden
        />
      )}
      {options.map((opt, i) => (
        <button
          key={opt.value}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="tab"
          aria-selected={i === idx}
          tabIndex={i === idx ? 0 : -1}
          className={`mui-seg-opt ${i === idx ? "active" : ""}`}
          onClick={() => select(i)}
        >
          {opt.icon && <span aria-hidden>{opt.icon}</span>}
          {opt.label}
          {opt.badge != null && <span className="mui-seg-badge">{opt.badge}</span>}
        </button>
      ))}
    </div>
  );
}

const css = `
.mui-seg{position:relative;display:inline-flex;font:13px/1.4 var(--mui-font);color:var(--mui-muted);touch-action:pan-y;user-select:none;-webkit-user-select:none}
.mui-seg-opt{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;color:inherit;cursor:pointer;font:inherit;white-space:nowrap;transition:color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-seg-opt:hover{color:var(--mui-text)}
.mui-seg-opt:active{transform:scale(.97)}
.mui-seg-opt.active{color:var(--mui-text);font-weight:600}
.mui-seg-opt:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-seg-badge{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 5px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-seg-thumb{position:absolute;transition:left .2s ease-out,width .2s ease-out,transform .15s ease-out;pointer-events:none}
.mui-seg.dragging .mui-seg-thumb{transition:transform .15s ease-out}
/* pills：独立药丸 */
.mui-seg-pills{gap:8px}
.mui-seg-pills .mui-seg-opt{height:28px;padding:0 12px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm)}
.mui-seg-pills .mui-seg-opt:hover{border-color:var(--mui-border-strong)}
.mui-seg-pills .mui-seg-opt.active{background:#eeeeee;border-color:var(--mui-border-strong)}
[data-theme="dark"] .mui-seg-pills .mui-seg-opt.active{background:#2e2e2e}
/* track：轨道滑块 */
.mui-seg-track{padding:3px;border-radius:9px;background:#f4f4f4}
[data-theme="dark"] .mui-seg-track{background:#262626}
.mui-seg-track .mui-seg-thumb{top:3px;bottom:3px;border-radius:7px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border)}
.mui-seg-track .mui-seg-opt{height:26px;padding:0 14px;border-radius:7px}
/* underline：下划线 */
.mui-seg-underline{gap:4px;border-bottom:1px solid var(--mui-border)}
.mui-seg-underline .mui-seg-thumb{bottom:-1px;height:1.5px;background:var(--mui-text);border-radius:2px}
.mui-seg-underline .mui-seg-opt{height:32px;padding:0 10px}
`;
