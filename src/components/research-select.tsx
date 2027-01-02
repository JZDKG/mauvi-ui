"use client";

import { useDismiss } from "./popover.js";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/select-clean.tsx
MIT License

Copyright (c) 2027 Florian Höller (adfects)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
export type SelectOption = {
  value: string;
  label: string;
  /** A quiet second line under the label */
  description?: string;
  /** A 16px icon before the label, e.g. an inline SVG */
  icon?: ReactNode;
  disabled?: boolean;
};

export type SelectProps = {
  options: SelectOption[];
  /** The chosen value – makes it controlled */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string, option: SelectOption) => void;
  /** Shown while nothing is chosen */
  placeholder?: string;
  /** Shown above the field and tied to it */
  label?: ReactNode;
  /** A quiet line under the field – the error takes its place while there is one */
  hint?: ReactNode;
  /** Marks the field invalid and shows this under it, in place of the hint */
  error?: ReactNode;
  /** "Optional" next to the label */
  optional?: boolean;
  /** sm 28 · md 32 · lg 36 high */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Sends the value with a form, through a hidden input */
  name?: string;
  required?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  ref?: Ref<HTMLButtonElement>;
};

export function Select({
  options,
  value: valueProp,
  defaultValue = null,
  onChange,
  placeholder = "Choose…",
  label,
  hint,
  error,
  optional = false,
  size = "md",
  disabled = false,
  name,
  required,
  id,
  className,
  "aria-label": ariaLabel,
  ref,
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-trigger`;
  const listId = `${autoId}-list`;
  const labelId = `${autoId}-label`;
  const messageId = `${autoId}-message`;
  const optionId = (i: number) => `${autoId}-option-${i}`;

  const [own, setOwn] = useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : own;
  const chosen = options.find((o) => o.value === value) ?? null;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [place, setPlace] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    up: boolean;
  } | null>(null);
  const [glow, setGlow] = useState<{ top: number; height: number } | null>(null);

  const trigger = useRef<HTMLButtonElement | null>(null);
  const list = useRef<HTMLDivElement | null>(null);
  const typed = useRef({ text: "", at: 0 });

  const invalid = Boolean(error);
  const message = shows(error) ? error : shows(hint) ? hint : null;
  const scale = SIZES.includes(size) ? size : "md";
  const enabled = (i: number) => i >= 0 && i < options.length && !options[i].disabled;

  const first = () => options.findIndex((o) => !o.disabled);
  const last = () => {
    for (let i = options.length - 1; i >= 0; i--) if (!options[i].disabled) return i;
    return -1;
  };
  const step = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) return i;
    return from;
  };

  const show = (at?: number) => {
    if (disabled || !options.length) return;
    const chosenAt = options.findIndex((o) => o.value === value);
    setActive(at ?? (enabled(chosenAt) ? chosenAt : first()));
    setOpen(true);
  };
  const hide = (focusBack = true) => {
    setOpen(false);
    setGlow(null);
    setPlace(null);
    if (focusBack) trigger.current?.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    if (!enabled(i)) return;
    const o = options[i];
    if (valueProp === undefined) setOwn(o.value);
    if (o.value !== value) onChange?.(o.value, o);
    hide();
  };

  // Where the list goes: under the field, or above it when there is more room there; as wide as the field
  const measure = () => {
    const t = trigger.current;
    if (!t) return;
    const r = t.getBoundingClientRect();
    const gap = 4;
    const edge = 8;
    const below = window.innerHeight - r.bottom - gap - edge;
    const above = r.top - gap - edge;
    const want = Math.min(list.current?.scrollHeight ?? 280, 288);
    const up = below < Math.min(want, 160) && above > below;
    const width = Math.min(window.innerWidth - edge * 2, Math.max(r.width, 180));
    const left = Math.min(Math.max(edge, r.left), window.innerWidth - width - edge);
    setPlace({
      top: up ? r.top - gap : r.bottom + gap,
      left,
      width,
      maxHeight: Math.max(120, Math.min(288, up ? above : below)),
      up,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    const el = list.current;
    // The top layer, so no overflow cuts it and no z-index fights it
    if (el && "showPopover" in el && !el.matches(":popover-open")) el.showPopover();
    measure();
    const update = () => measure();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      if (el && "hidePopover" in el && el.matches(":popover-open")) el.hidePopover();
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useDismiss(open, (reason) => hide(reason === "escape"), {
    inside: () => [list.current],
    trigger: () => trigger.current,
    onFocusOut: true,
  });
  useEffect(() => {
    if (open && (disabled || !options.length)) hide(false);
    else if (open && !enabled(active)) setActive(first());
  }, [open, disabled, options, active]);

  // The highlight glides to the active option, and the list scrolls it into view
  useLayoutEffect(() => {
    if (!open || active < 0) return;
    const row = list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!row) return;
    setGlow({ top: row.offsetTop, height: row.offsetHeight });
    row.scrollIntoView({ block: "nearest" });
  }, [active, open, place]);

  // Typing letters jumps to the next option that starts with them, like a native select
  const typeahead = (key: string) => {
    const now = Date.now();
    typed.current.text = now - typed.current.at > 700 ? key : typed.current.text + key;
    typed.current.at = now;
    const q = typed.current.text.toLowerCase();
    const start = open ? active : options.findIndex((o) => o.value === value);
    const order = [...options.keys()].map(
      (k) => (k + start + (q.length === 1 ? 1 : 0) + options.length) % options.length,
    );
    const hit = order.find((i) => enabled(i) && options[i].label.toLowerCase().startsWith(q));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else pick(hit);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show();
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(e.key);
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => step(a, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => step(a, -1));
        break;
      case "Home":
      case "PageUp":
        e.preventDefault();
        setActive(first());
        break;
      case "End":
      case "PageDown":
        e.preventDefault();
        setActive(last());
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (e.key === " " && Date.now() - typed.current.at < 700) typeahead(" ");
        else pick(active);
        break;
      case "Escape":
        e.preventDefault();
        hide();
        break;
      case "Tab":
        hide(false);
        break;
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(e.key);
    }
  };

  return (
    <div
      className={["mrs-select", className].filter(Boolean).join(" ")}
      data-size={scale}
      data-open={open || undefined}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      <ComponentStyles name="research-select" css={css} />
      {label != null && (
        <div className="mrs-select__head">
          <label className="mrs-select__label" id={labelId} htmlFor={triggerId}>
            {label}
          </label>
          {optional && <span className="mrs-select__optional">Optional</span>}
        </div>
      )}
      <button
        ref={(el) => {
          trigger.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        id={triggerId}
        type="button"
        className="mrs-select__trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : label != null ? `${labelId} ${triggerId}` : undefined}
        aria-describedby={message ? messageId : undefined}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? hide() : show())}
        onKeyDown={onKeyDown}
      >
        {chosen?.icon && (
          <span className="mrs-select__icon" aria-hidden="true">
            {chosen.icon}
          </span>
        )}
        <span className="mrs-select__value" data-empty={chosen ? undefined : ""} title={chosen?.label}>
          {chosen ? chosen.label : placeholder}
        </span>
        <span className="mrs-select__chevron" aria-hidden="true">
          <ChevronIcon />
        </span>
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      {open && (
        <div
          ref={list}
          id={listId}
          className="mrs-select__list"
          role="listbox"
          aria-labelledby={label != null ? labelId : undefined}
          aria-label={label == null ? (ariaLabel ?? placeholder) : undefined}
          popover="manual"
          data-up={place?.up || undefined}
          style={
            place
              ? {
                  top: place.up ? undefined : place.top,
                  bottom: place.up ? window.innerHeight - place.top : undefined,
                  left: place.left,
                  width: place.width,
                  maxHeight: place.maxHeight,
                }
              : undefined
          }
          onPointerLeave={() => setActive(-1)}
        >
          {glow && (
            <span
              className="mrs-select__glow"
              aria-hidden="true"
              style={{ transform: `translateY(${glow.top}px)`, height: glow.height }}
            />
          )}
          {options.map((o, i) => (
            <div
              key={o.value}
              id={optionId(i)}
              className="mrs-select__option"
              role="option"
              data-index={i}
              aria-selected={o.value === value}
              aria-disabled={o.disabled || undefined}
              data-active={i === active || undefined}
              onPointerMove={() => o.disabled || i === active || setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
            >
              {o.icon && (
                <span className="mrs-select__icon" aria-hidden="true">
                  {o.icon}
                </span>
              )}
              <span className="mrs-select__text">
                <span className="mrs-select__option-label">{o.label}</span>
                {o.description && <span className="mrs-select__option-hint">{o.description}</span>}
              </span>
              <span className="mrs-select__check" aria-hidden="true">
                {o.value === value && <CheckIcon />}
              </span>
            </div>
          ))}
        </div>
      )}
      {message && (
        <p
          className="mrs-select__message"
          id={messageId}
          key={shows(error) ? "error" : "hint"}
          aria-live={shows(error) ? "polite" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}

const SIZES = ["sm", "md", "lg"];
/** Text or an element – not true, false, null or an empty string */
const shows = (v: ReactNode) => v != null && typeof v !== "boolean" && v !== "";

/* Icons: Hugeicons Free (MIT) */
function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="mrs-select__tick" d="M5 12.5 9.5 17 19 7" pathLength={1} />
    </svg>
  );
}

const css = /* css */ `
/* Colors and motion as variables – override them on .mrs-select (see Theming in the docs) */
.mrs-select {
  --mrs-select-title: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-select-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-select-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-select-faint: var(--mrs-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrs-select-icon: var(--mrs-theme-muted, rgba(0, 0, 0, 0.447));
  --mrs-select-surface: var(--mrs-theme-surface, #ffffff);
  --mrs-select-menu: var(--mrs-theme-surface, #ffffff);
  --mrs-select-glow: rgba(0, 0, 0, 0.045);
  --mrs-select-readonly: rgba(0, 0, 0, 0.02);
  --mrs-select-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrs-select-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-select-shadow-open: 0 0 0 1px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-select-shadow-menu: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 8px 24px -6px rgba(0, 0, 0, 0.14), 0 2px 6px -2px rgba(0, 0, 0, 0.06);
  --mrs-select-danger: var(--mrs-theme-danger, #c4320a);
  --mrs-select-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #f04438) 55%, transparent);
  --mrs-select-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-select-ease: var(--mui-ease-out);

  --h: 32px;
  --px: 10px;
  --fs: 13px;
  --radius: var(--mrs-theme-radius, 7px);

  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrs-select-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-select[data-size="sm"] { --h: 28px; --px: 8px; --radius: calc(var(--mrs-theme-radius, 7px) - 1px); }
.mrs-select[data-size="lg"] { --h: 36px; --px: 12px; --fs: 14px; --radius: calc(var(--mrs-theme-radius, 7px) + 1px); }
/* Touch screens: a comfortable tap height and 16px text */
@media (pointer: coarse) {
  .mrs-select { --fs: 16px; }
  .mrs-select[data-size="sm"] { --h: 34px; }
  .mrs-select[data-size="md"] { --h: 38px; }
  .mrs-select[data-size="lg"] { --h: 40px; }
}

.mrs-select__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrs-select__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrs-select-title); overflow-wrap: anywhere; cursor: default; }
.mrs-select__optional { flex: none; font-size: 12px; line-height: 16px; color: var(--mrs-select-subtle); }

/* The field: the Text Field's look – white, a hairline edge that firms up on hover and while open */
.mrs-select__trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  height: var(--h);
  min-width: 0;
  margin: 0;
  padding: 0 calc(var(--px) - 2px) 0 var(--px);
  border: 0;
  border-radius: var(--radius);
  background: var(--mrs-select-surface);
  box-shadow: var(--mrs-select-shadow);
  font: inherit;
  font-size: var(--fs);
  color: var(--mrs-select-ink);
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
.mrs-select__trigger:hover { box-shadow: var(--mrs-select-shadow-hover); }
.mrs-select[data-open] .mrs-select__trigger { box-shadow: var(--mrs-select-shadow-open); }
.mrs-select__trigger:focus-visible { outline: 2px solid var(--mrs-select-focus); outline-offset: 2px; }
.mrs-select[data-invalid] .mrs-select__trigger { box-shadow: 0 0 0 1px var(--mrs-select-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-select__trigger:disabled { background: var(--mrs-select-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrs-select[data-disabled] { opacity: 0.55; }

.mrs-select__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mrs-select__value[data-empty] { color: var(--mrs-select-faint); }
.mrs-select__icon { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-icon); }
.mrs-select__icon > svg, .mrs-select__icon > img { display: block; width: 16px; height: 16px; }
.mrs-select__chevron { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-icon); transition: transform 240ms var(--mrs-select-ease); }
.mrs-select[data-open] .mrs-select__chevron { transform: rotate(180deg); }

/* The list: a white card in the top layer, at the field's edge */
.mrs-select__list {
  position: fixed;
  inset: auto;
  z-index: 1000;
  box-sizing: border-box;
  margin: 0;
  padding: 4px;
  border: 0;
  border-radius: 10px;
  background: var(--mrs-select-menu);
  box-shadow: var(--mrs-select-shadow-menu);
  color: var(--mrs-select-ink);
  font: inherit;
  overflow-x: hidden; overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  transform-origin: top center;
  animation: mrs-select-in 200ms var(--mrs-select-ease) both;
}
.mrs-select__list[data-up] { transform-origin: bottom center; }
.mrs-select__list::backdrop { display: none; }

/* One soft highlight that glides between the rows */
.mrs-select__glow {
  position: absolute;
  top: 0;
  left: 4px;
  right: 4px;
  border-radius: 6px;
  background: var(--mrs-select-glow);
  pointer-events: none;
  transition: transform 180ms var(--mrs-select-ease), height 180ms var(--mrs-select-ease);
}

.mrs-select__option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 6px 8px;
  box-sizing: border-box;
  border-radius: 6px;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  user-select: none;
}
.mrs-select__option[aria-disabled] { color: var(--mrs-select-faint); cursor: default; }
.mrs-select__option[aria-disabled] .mrs-select__icon { opacity: 0.5; }
.mrs-select__text { display: grid; flex: 1; min-width: 0; }
.mrs-select__option-label { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mrs-select__option[aria-selected="true"] .mrs-select__option-label { font-weight: var(--mui-weight-medium); }
.mrs-select__option-hint { overflow: hidden; font-size: 12px; line-height: 16px; white-space: nowrap; text-overflow: ellipsis; color: var(--mrs-select-subtle); }
.mrs-select__check { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-ink); }
.mrs-select__tick { stroke-dasharray: 1; animation: mrs-select-draw 280ms 40ms var(--mrs-select-ease) both; }
@media (pointer: coarse) {
  .mrs-select__option { min-height: 40px; font-size: 15px; }
}

.mrs-select__message { margin: 0; font-size: 12px; line-height: 16px; color: var(--mrs-select-subtle); overflow-wrap: anywhere; animation: mrs-select-message 260ms var(--mrs-select-ease); }
.mrs-select[data-invalid] .mrs-select__message { color: var(--mrs-select-danger); }

@keyframes mrs-select-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
}
.mrs-select__list[data-up] { animation-name: mrs-select-in-up; }
@keyframes mrs-select-in-up {
  from { opacity: 0; transform: translateY(4px) scale(0.98); }
}
@keyframes mrs-select-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes mrs-select-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrs-select *, .mrs-select__list { animation-duration: 1ms !important; }
  .mrs-select__glow, .mrs-select__chevron, .mrs-select__trigger { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-select {
  --mrs-select-title: var(--mrs-theme-ink, rgba(255, 255, 255, 0.92));
  --mrs-select-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-select-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-select-faint: var(--mrs-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrs-select-icon: var(--mrs-theme-muted, rgba(255, 255, 255, 0.5));
  --mrs-select-surface: var(--mrs-theme-surface, #1c1c1e);
  --mrs-select-menu: var(--mrs-theme-surface, #1f1f22);
  --mrs-select-glow: rgba(255, 255, 255, 0.07);
  --mrs-select-readonly: rgba(255, 255, 255, 0.03);
  --mrs-select-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-open: 0 0 0 1px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-menu: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 32px -8px rgba(0, 0, 0, 0.6);
  --mrs-select-danger: var(--mrs-theme-danger, #ff8a7a);
  --mrs-select-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #ff6b5f) 50%, transparent);
  --mrs-select-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
.mrs-select:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;
