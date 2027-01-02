import { useId, useRef, useLayoutEffect, useState } from "react";
import { ComponentStyles } from "./shared";
export interface EffortLevel {
  id: string;
  label: string;
  detail?: string;
  disabled?: boolean;
}

export interface EffortSliderLabels {
  title?: string;
  ariaLabel?: string;
}

export interface EffortSliderProps {
  variant?: "slider" | "segmented";
  disabled?: boolean;
  /** 受控：当前档位 id */
  value?: string;
  defaultValue?: string;
  levels?: EffortLevel[];
  onChange?: (id: string, level: EffortLevel) => void;
  labels?: EffortSliderLabels;
}

export function ModelStyles() {
  return <ComponentStyles name="ModelControls" css={css} />;
}
const defaults = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];
export function StandaloneEffort(props: EffortSliderProps) {
  return (
    <>
      <ModelStyles />
      <div className="mmp mmp-standalone">
        <EffortControl {...props} />
      </div>
    </>
  );
}
export function EffortControl({
  value,
  levels = defaults,
  defaultValue,
  disabled,
  onChange,
  labels,
}: EffortSliderProps) {
  const uid = useId(),
    root = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue ?? "medium");
  const level =
    levels.find((x) => x.id === (value ?? inner) && !x.disabled) ?? levels.find((x) => !x.disabled);
  useLayoutEffect(() => {
    const box = root.current!;
    const active = box.querySelector<HTMLButtonElement>("[aria-checked=true]");
    function measure() {
      box.style.setProperty("--x", (active?.offsetLeft ?? 0) + "px");
      box.style.setProperty("--w", (active?.offsetWidth ?? 0) + "px");
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    for (const x of box.querySelectorAll("button")) ro.observe(x);
    return () => ro.disconnect();
  }, [level, levels]);
  function choose(item: EffortLevel) {
    if (disabled || item.disabled || level === item) return;
    if (value === undefined) setInner(item.id);
    onChange?.(item.id, item);
  }
  return (
    <div className="mmp__effort">
      <span id={uid} className="mmp__effort-label">
        {labels?.title ?? "Effort"}
      </span>
      <div
        ref={root}
        className="mmp__segmented"
        role="radiogroup"
        aria-label={labels?.ariaLabel}
        aria-labelledby={labels?.ariaLabel ? undefined : uid}
      >
        <span className="mmp__thumb" aria-hidden />
        {levels.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={level === x}
            disabled={disabled || x.disabled}
            tabIndex={level === x ? 0 : -1}
            data-effort={x.id}
            title={x.detail}
            className="mmp__seg-btn"
            onClick={() => choose(x)}
            onKeyDown={(e) => {
              const step = ["ArrowRight", "ArrowDown"].includes(e.key)
                ? 1
                : ["ArrowLeft", "ArrowUp"].includes(e.key)
                  ? -1
                  : 0;
              if (!step) return;
              e.preventDefault();
              let n = i;
              do {
                n = (n + step + levels.length) % levels.length;
              } while (levels[n].disabled && n !== i);
              root.current?.querySelectorAll("button")[n]?.focus();
              choose(levels[n]);
            }}
          >
            {x.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const css = `.mmp { --mmp-card: #ffffff; --mmp-strong: var(--aui-ink, #000000); --mmp-ink: var(--aui-ink, rgba(0, 0, 0, 0.88)); --mmp-text: var(--aui-muted, rgba(0, 0, 0, 0.61)); --mmp-muted: var(--aui-muted, rgba(0, 0, 0, 0.45)); --mmp-faint: var(--aui-placeholder, rgba(0, 0, 0, 0.27)); --mmp-icon: var(--aui-muted, rgba(0, 0, 0, 0.447)); --mmp-line: var(--aui-border, rgba(0, 0, 0, 0.06)); --mmp-line-strong: rgba(0, 0, 0, 0.1); --mmp-fill: rgba(0, 0, 0, 0.06); --mmp-wash: var(--aui-subtle, rgba(0, 0, 0, 0.03)); --mmp-bar: rgba(0, 0, 0, 0.2); --mmp-bar-off: rgba(0, 0, 0, 0.06); --mmp-switch: rgba(0, 0, 0, 0.1); --mmp-knob: #ffffff; --mmp-accent: rgba(0, 96, 226, 0.765); --mmp-focus: var(--aui-focus, rgba(0, 96, 226, 0.7)); --mmp-shadow-tile: 0 0 0 0.5px rgba(0, 0, 0, 0.1), 0 1px 1px -1px rgba(0, 0, 0, 0.1); --mmp-shadow-pop: var(--aui-shadow-popover, 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05)); --mmp-ease: cubic-bezier(0.32, 0.72, 0.24, 1); position: relative; display: inline-block; max-width: 100%; min-width: 0px; font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mmp-ink); text-align: left; -webkit-font-smoothing: antialiased; }
.mmp *, .mmp ::before, .mmp ::after { box-sizing: border-box; }
:where(.mmp) button { appearance: none; margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.mmp button:focus-visible { outline: 2px solid var(--mmp-focus); outline-offset: 2px; }
.mmp svg { display: block; flex: 0 0 auto; }
.mmp b { font-weight: 500; color: var(--mmp-ink); }
.mmp__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mmp__trigger { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 28px; padding: 0px 6px; border-radius: calc(var(--aui-radius, 7px) - 1px); font-weight: 500; color: var(--mmp-text); white-space: nowrap; transition: background-color 160ms, color 160ms; }
.mmp__trigger:hover, .mmp[data-open] .mmp__trigger { background: var(--mmp-wash); color: var(--mmp-ink); }
.mmp__trigger .mmp__glyph { width: 18px; height: 18px; border-radius: 5px; font-size: 10px; }
.mmp__trigger .mmp__glyph > svg { width: 10px; height: 10px; }
.mmp__name { display: grid; min-width: 0px; }
.mmp__chevron { margin-left: -2px; color: var(--mmp-icon); transition: transform 300ms var(--mmp-ease); }
.mmp[data-open] .mmp__chevron { transform: rotate(180deg); }
.mmp__flag { display: grid; grid-template-columns: 0fr; margin-left: -6px; opacity: 0; color: var(--mmp-accent); transition: grid-template-columns 360ms var(--mmp-ease), margin 360ms var(--mmp-ease), opacity 220ms ease; }
.mmp__flag > span { min-width: 0px; overflow: hidden; }
.mmp__flag[data-on] { grid-template-columns: 1fr; margin-left: -2px; opacity: 1; transition: grid-template-columns 360ms var(--mmp-ease), margin 360ms var(--mmp-ease), opacity 280ms ease 80ms; }
.mmp__glyph { display: grid; flex: 0 0 auto; place-items: center; width: 20px; height: 20px; overflow: hidden; border-radius: 5px; background: var(--mmp-card); box-shadow: var(--mmp-shadow-tile); font-size: 10px; font-weight: 500; line-height: 1; color: var(--mmp-strong); }
.mmp__glyph > svg, .mmp__glyph > img { width: 12px; height: 12px; }
.mmp__pop { position: absolute; z-index: 30; top: calc(100% + 6px); left: 0px; width: min(320px, -32px + 100vw); container-type: inline-size; border-radius: var(--aui-radius-lg, 10px); background: var(--aui-overlay, var(--mmp-card)); box-shadow: var(--mmp-shadow-pop); transform-origin: left top; opacity: 0; visibility: hidden; transform: translateY(-4px) scale(0.96); transition: opacity 160ms ease, transform 220ms var(--mmp-ease), visibility 0s linear 220ms; }
.mmp[data-align="end"] .mmp__pop { left: auto; right: 0px; transform-origin: right top; }
.mmp[data-side="top"] .mmp__pop { top: auto; bottom: calc(100% + 6px); transform-origin: left bottom; transform: translateY(4px) scale(0.96); }
.mmp[data-side="top"][data-align="end"] .mmp__pop { transform-origin: right bottom; }
.mmp[data-open] .mmp__pop { opacity: 1; visibility: visible; transform: none; transition: opacity 200ms ease, transform 320ms var(--mmp-ease), visibility 0s; }
.mmp__card { padding: 4px; }
.mmp__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 28px; padding: 4px 8px 0px; font-size: 10px; font-weight: 500; line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mmp-muted); }
.mmp__cols { display: grid; grid-template-columns: repeat(3, 40px); gap: 8px; }
.mmp__cols > span { display: flex; justify-content: center; white-space: nowrap; }
.mmp__list { display: grid; gap: 0px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); outline: none; position: relative; max-height: min(360px, 50vh); overflow-y: auto; overscroll-behavior: contain; }
.mmp__empty { padding: 14px 8px; font-size: 12px; line-height: 16px; color: var(--mmp-muted); text-align: center; }
.mmp__option { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 8px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); cursor: pointer; transition: background-color 90ms ease-out, opacity 200ms; }
.mmp__list[data-pointing] .mmp__option[data-active] { background: var(--mmp-fill); }
.mmp__list:focus-visible { outline: none; }
.mmp__list:focus-visible .mmp__option[data-active] { background: var(--mmp-fill); outline: 2px solid var(--mmp-focus); outline-offset: -2px; }
.mmp__list[data-pointing] .mmp__option:not([data-active]) { opacity: 0.55; }
.mmp__text { display: grid; flex: 1 1 0%; min-width: 0px; }
.mmp__title { display: flex; align-items: center; gap: 4px; min-width: 0px; font-weight: 500; color: var(--mmp-strong); }
.mmp__title-name { min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mmp__check { color: var(--mmp-accent); animation: mmp-pop 320ms var(--mmp-ease) both; }
.mmp__desc { overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mmp-text); white-space: nowrap; text-overflow: ellipsis; }
.mmp__bars { display: grid; flex: 0 0 auto; grid-template-columns: repeat(3, 40px); gap: 8px; }
.mmp__meter { display: grid; grid-template-columns: repeat(5, 1fr); gap: 2px; height: 4px; }
.mmp__seg { border-radius: 1px; background: var(--mmp-bar-off); transition: background-color 180ms ease, transform 260ms var(--mmp-ease); }
.mmp__seg[data-on] { background: var(--mmp-bar); }
.mmp__option[data-lit] .mmp__seg[data-on] { background: var(--mmp-accent); transition-delay: calc(var(--c) * 70ms + var(--s) * 45ms); animation: mmp-fill 360ms var(--mmp-ease) both; animation-delay: calc(var(--c) * 70ms + var(--s) * 45ms); }
.mmp__varies { flex: 0 0 auto; width: 136px; font-size: 12px; line-height: 16px; color: var(--mmp-muted); text-align: center; }
.mmp__settings { margin: 4px -4px 0px; padding: 4px 4px 0px; border-top: 0.5px solid var(--mmp-line); }
.mmp__toggle { display: flex; align-items: center; gap: 10px; width: 100%; height: 32px; padding: 0px 8px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); color: var(--mmp-ink); transition: background-color 90ms ease-out; }
.mmp__toggle:hover { background: var(--mmp-fill); }
.mmp__toggle-icon { display: grid; flex: 0 0 auto; place-items: center; width: 20px; color: var(--mmp-icon); transition: color 200ms; }
.mmp__toggle[aria-checked="true"] .mmp__toggle-icon { color: var(--mmp-ink); }
.mmp__toggle-label { flex: 1 1 0%; min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mmp__switch { position: relative; flex: 0 0 auto; width: 26px; height: 16px; border-radius: 5px; background: var(--mmp-switch); transition: background-color 220ms; }
.mmp__switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 3.5px; background: var(--mmp-knob); box-shadow: rgba(0, 0, 0, 0.06) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.16) 0px 1px 2px; transition: transform 280ms var(--mmp-ease); }
.mmp__toggle[aria-checked="true"] .mmp__switch { background: var(--mmp-accent); }
.mmp__toggle[aria-checked="true"] .mmp__switch::after { transform: translateX(10px); }
.mmp__fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 420ms var(--mmp-ease), opacity 220ms ease; }
.mmp__fold[data-open] { grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows 420ms var(--mmp-ease), opacity 320ms ease 100ms; }
.mmp__clip { min-height: 0px; overflow: hidden; }
.mmp__effort { display: flex; align-items: center; gap: 10px; padding: 2px 8px 6px 38px; }
.mmp__effort-label { flex: 1 1 0%; min-width: 0px; color: var(--mmp-text); }
.mmp__segmented { position: relative; display: flex; flex: 0 0 auto; gap: 4px; }
.mmp__thumb { position: absolute; top: 0px; bottom: 0px; left: 0px; width: var(--w, 0); border-radius: var(--aui-radius-sm, 5px); background: var(--mmp-fill); transform: translateX(var(--x, 0)); transition: transform 220ms var(--mmp-ease), width 220ms var(--mmp-ease); }
.mmp__seg-btn { position: relative; height: 22px; padding: 0px 7px; border-radius: var(--aui-radius-sm, 5px); box-shadow: inset 0 0 0 0.5px var(--mmp-line); font-size: 12px; font-weight: 500; line-height: 16px; color: var(--mmp-text); transition: color 160ms, background-color 160ms; text-align: center !important; }
.mmp__seg-btn[aria-checked="true"] { color: var(--mmp-ink); }
.mmp__seg-btn[aria-checked="false"]:hover { background: var(--mmp-wash); color: var(--mmp-ink); }
.mmp__foot { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 6px 8px 6px 12px; border-top: 0.5px solid var(--mmp-line); }
.mmp__caption { flex: 1 1 0%; min-width: 0px; overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mmp-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.mmp__dot { color: var(--mmp-faint); }
.mmp__swap { display: grid; min-width: 0px; }
.mmp__swap-item { grid-area: 1 / 1; min-width: 0px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; animation: 320ms ease 0s 1 normal both running mmp-swap-in; }
.mmp__swap-item[data-out] { animation: 220ms ease 0s 1 normal both running mmp-swap-out; }
.mmp__caption .mmp__swap-item { display: -webkit-box; white-space: normal; text-overflow: clip; overflow-wrap: anywhere; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.mmp__keys { display: flex; flex: 0 0 auto; gap: 2px; }
.mmp__keys kbd { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0px 5px; border-radius: var(--aui-radius-sm, 5px); box-shadow: inset 0 0 0 0.5px var(--mmp-line-strong); font-family: inherit; font-size: 11px; font-weight: 500; line-height: 16px; color: var(--mmp-muted); }
@keyframes mmp-swap-in {
  0% { opacity: 0; filter: blur(2px); }
}
@keyframes mmp-swap-out {
  0% { opacity: 1; }
  100% { opacity: 0; filter: blur(2px); }
}
@keyframes mmp-pop {
  0% { opacity: 0; transform: scale(0.6); }
}
@keyframes mmp-fill {
  0% { transform: scaleY(1); }
  45% { transform: scaleY(1.6); }
  100% { transform: scaleY(1); }
}
@container (max-width: 300px) {
  .mmp__option .mmp__glyph { display: none; }
  .mmp__keys { display: none; }
  .mmp__effort { padding-left: 8px; }
}
@media (pointer: coarse) {
  .mmp__trigger { height: 34px; }
  .mmp__option { min-height: 52px; }
  .mmp__toggle { height: 40px; }
  .mmp__seg-btn { height: 30px; padding: 0px 10px; }
  .mmp__keys { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .mmp *, .mmp ::before, .mmp ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mmp { --mmp-card: #1c1c1e; --mmp-strong: var(--aui-ink, #ffffff); --mmp-ink: var(--aui-ink, rgba(255, 255, 255, 0.9)); --mmp-text: var(--aui-muted, rgba(255, 255, 255, 0.62)); --mmp-muted: var(--aui-muted, rgba(255, 255, 255, 0.46)); --mmp-faint: var(--aui-placeholder, rgba(255, 255, 255, 0.3)); --mmp-icon: var(--aui-muted, rgba(255, 255, 255, 0.5)); --mmp-line: var(--aui-border, rgba(255, 255, 255, 0.08)); --mmp-line-strong: rgba(255, 255, 255, 0.12); --mmp-fill: rgba(255, 255, 255, 0.08); --mmp-wash: var(--aui-subtle, rgba(255, 255, 255, 0.04)); --mmp-bar: rgba(255, 255, 255, 0.24); --mmp-bar-off: rgba(255, 255, 255, 0.08); --mmp-switch: rgba(255, 255, 255, 0.14); --mmp-knob: #ffffff; --mmp-accent: var(--aui-blue, #4fb0fe); --mmp-focus: var(--aui-focus, rgba(77, 141, 255, 0.8)); --mmp-shadow-tile: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 1px 2px rgba(0, 0, 0, 0.4); --mmp-shadow-pop: var(--aui-shadow-popover, 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 28px -10px rgba(0, 0, 0, 0.6), 0 1px 2px 0 rgba(0, 0, 0, 0.4)); }
:where(.dark, [data-theme="dark"]) .mmp__glyph { background: rgb(42, 42, 45); }

.mmp button:disabled,.mmp [aria-disabled=true]{opacity:.43;cursor:not-allowed}
.mmp-standalone {display:block;width:100%;background:var(--mmp-card);border-radius:10px;box-shadow:var(--mmp-shadow-pop);padding:6px}
.mmp-standalone .mmp__segmented{max-width:100%;overflow:auto}
.mmp-standalone .mmp__effort{flex-wrap:wrap;gap:6px;height:auto;padding:8px}
`;
