import { useRef, useState, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";

export interface SegmentedOption { value: string; label: string; icon?: string }
export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  ariaLabel?: string;
}

export function SegmentedControl({ options, value, defaultValue, onChange, ariaLabel = "选项" }: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const idx = Math.max(0, options.findIndex((o) => o.value === current));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number, focus = false) => {
    const opt = options[(i + options.length) % options.length];
    setInner(opt.value);
    onChange?.(opt.value);
    if (focus) refs.current[(i + options.length) % options.length]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); select(idx + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); select(idx - 1, true); }
  };

  return (
    <div className="mui-anim mui-seg" role="tablist" aria-label={ariaLabel} onKeyDown={onKey}>
      <style>{muiTokens + css}</style>
      <span
        className="mui-seg-thumb"
        style={{ width: `calc(${100 / options.length}% - 4px)`, transform: `translateX(calc(${idx * 100}% + ${idx * 4}px))` }}
        aria-hidden
      />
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
          {opt.icon && <span aria-hidden>{opt.icon}</span>}{opt.label}
        </button>
      ))}
    </div>
  );
}

const css = `
.mui-seg{position:relative;display:inline-flex;padding:3px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-surface-2);font:13.5px/1.4 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-muted)}
.mui-seg-thumb{position:absolute;top:3px;left:3px;bottom:3px;border-radius:9px;background:var(--mui-bg);box-shadow:0 1px 4px rgba(16,16,24,.14),0 0 0 1px var(--mui-border);transition:transform .38s cubic-bezier(.3,1.25,.4,1)}
.mui-seg-opt{position:relative;z-index:1;flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 18px;border:0;background:none;color:inherit;cursor:pointer;font:inherit;font-weight:550;white-space:nowrap;transition:color .25s}
.mui-seg-opt:hover{color:var(--mui-text)}
.mui-seg-opt.active{color:var(--mui-text);font-weight:650}
.mui-seg-opt:focus-visible{outline:2px solid var(--mui-accent);outline-offset:2px;border-radius:9px}
`;
