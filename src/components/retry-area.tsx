"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/text-area-clean.tsx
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
export type TextAreaProps = Omit<ComponentPropsWithRef<"textarea">, "rows"> & {
  /** Shown above the field and tied to it */
  label?: ReactNode;
  /** A quiet line under the field – the error takes its place while there is one */
  hint?: ReactNode;
  /** Marks the field invalid and shows this under it, in place of the hint */
  error?: ReactNode;
  /** "Optional" next to the label */
  optional?: boolean;
  /** Shows "120/2000" under the field; needs maxLength */
  counter?: boolean;
  /** Validate trimmed feedback without cutting off pasted text. */
  softLimit?: number;
  zh?: boolean;
  /** Height when empty, in lines */
  minRows?: number;
  /** It grows with the text up to this many lines, then scrolls */
  maxRows?: number;
  /** A small button in the corner that gives the field more room (expandedRows) and back */
  expandable?: boolean;
  /** Lines while expanded */
  expandedRows?: number;
  /** Controls the expanded state from outside */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** ⌘/Ctrl+Enter – e.g. save or send without leaving the keyboard */
  onSubmitShortcut?: (value: string) => void;
  /** Extra class on the textarea itself; className goes on the wrapper */
  inputClassName?: string;
};

export function TextArea({
  label,
  hint,
  error,
  optional = false,
  counter = false,
  softLimit,
  zh,
  minRows = 3,
  maxRows = 10,
  expandable = false,
  expandedRows = 16,
  expanded: expandedProp,
  onExpandedChange,
  onSubmitShortcut,
  className,
  inputClassName,
  id,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  disabled,
  readOnly,
  maxLength,
  ref,
  "aria-describedby": describedBy,
  ...rest
}: TextAreaProps) {
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const messageId = `${autoId}-message`;
  const counterId = `${autoId}-count`;
  const area = useRef<HTMLTextAreaElement | null>(null);

  // The current text, for the count and the height – follows value when controlled, the field itself otherwise
  const [own, setOwn] = useState(String(defaultValue ?? ""));
  const text = value !== undefined && value !== null ? String(value) : own;

  const [ownExpanded, setOwnExpanded] = useState(false);
  const expanded = expandable && (expandedProp ?? ownExpanded);
  // The height glides only when the room changes on purpose – never while typing
  const [gliding, setGliding] = useState(false);
  const glideTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(glideTimer.current), []);

  const invalid = Boolean(error) || rest["aria-invalid"] === true || rest["aria-invalid"] === "true";
  const message = shows(error) ? error : shows(hint) ? hint : null;
  const limit = softLimit ?? maxLength;
  const length = softLimit == null ? text.length : text.trim().length;
  const showCount = counter && typeof limit === "number";
  const fallbackName =
    label == null && !rest["aria-label"] && !rest["aria-labelledby"] && typeof rest.placeholder === "string"
      ? rest.placeholder
      : undefined;

  // Fits the height to the text: at least minRows (expandedRows while expanded), at most maxRows, then it scrolls
  const fit = () => {
    const el = area.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 20;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const min = (expanded ? Math.max(expandedRows, minRows) : minRows) * line + pad;
    const max = (expanded ? Math.max(expandedRows, maxRows) : Math.max(maxRows, minRows)) * line + pad;
    const before = el.style.height;
    el.style.height = "auto";
    const needed = el.scrollHeight;
    const next = Math.min(Math.max(needed, min), max);
    // Back to the old height and a read, so a glide starts from there and not from "auto"
    el.style.height = before;
    void el.offsetHeight;
    el.style.height = `${next}px`;
    el.style.overflowY = needed > max + 1 ? "auto" : "hidden";
  };

  useLayoutEffect(fit, [text, expanded, minRows, maxRows, expandedRows]); // eslint-disable-line react-hooks/exhaustive-deps

  // A narrower or wider field wraps differently – measure again
  useEffect(() => {
    const el = area.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fit();
    });
    // A new text size (a touch screen, a zoom) changes the line height too
    const mq = window.matchMedia("(pointer: coarse)");
    mq.addEventListener("change", fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", fit);
    };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // An uncontrolled field follows form.reset(), so the count and the height don't keep the old text
  useEffect(() => {
    const form = area.current?.form;
    if (!form || value !== undefined) return;
    const onReset = () => window.setTimeout(() => setOwn(area.current?.value ?? ""));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [value]);

  const toggle = () => {
    const next = !expanded;
    setGliding(true);
    window.clearTimeout(glideTimer.current);
    glideTimer.current = window.setTimeout(() => setGliding(false), 320);
    if (expandedProp === undefined) setOwnExpanded(next);
    onExpandedChange?.(next);
  };

  return (
    <div
      className={["mrt-area", className].filter(Boolean).join(" ")}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      data-expandable={expandable || undefined}
    >
      <ComponentStyles name="retry-area" css={css} />
      {label != null && (
        <div className="mrt-area__head">
          <label className="mrt-area__label" htmlFor={inputId}>
            {label}
          </label>
          {optional && <span className="mrt-area__optional">{zh ? "选填" : "Optional"}</span>}
        </div>
      )}
      <div className="mrt-area__box">
        <textarea
          {...rest}
          ref={(el) => {
            area.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          id={inputId}
          className={["mrt-area__input", inputClassName].filter(Boolean).join(" ")}
          rows={minRows}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          dir={rest.dir ?? "auto"}
          aria-label={rest["aria-label"] ?? fallbackName}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [describedBy, message ? messageId : null, showCount ? counterId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          aria-keyshortcuts={onSubmitShortcut ? "Meta+Enter Control+Enter" : rest["aria-keyshortcuts"]}
          data-gliding={gliding || undefined}
          onChange={(e) => {
            if (value === undefined) setOwn(e.target.value);
            onChange?.(e);
          }}
          onKeyDown={(e) => {
            if (
              onSubmitShortcut &&
              e.key === "Enter" &&
              (e.metaKey || e.ctrlKey) &&
              !e.nativeEvent.isComposing &&
              e.keyCode !== 229
            ) {
              e.preventDefault();
              onSubmitShortcut(e.currentTarget.value);
            }
            onKeyDown?.(e);
          }}
        />
        {expandable && !disabled && (
          <button
            type="button"
            className="mrt-area__expand"
            aria-label={expanded ? (zh ? "收起输入框" : "Less room") : zh ? "展开输入框" : "More room"}
            aria-pressed={expanded}
            aria-controls={inputId}
            onClick={toggle}
          >
            <span className="mrt-area__swap" key={expanded ? "less" : "more"}>
              {expanded ? <CollapseIcon /> : <ExpandIcon />}
            </span>
          </button>
        )}
      </div>
      {(message || showCount) && (
        <div className="mrt-area__foot">
          {/* The error swaps in where the hint was, so the form below doesn't move */}
          <p
            className="mrt-area__message"
            id={messageId}
            key={shows(error) ? "error" : "hint"}
            dir="auto"
            aria-live={shows(error) ? "polite" : undefined}
          >
            {message}
          </p>
          {showCount && (
            <span
              className="mrt-area__count"
              id={counterId}
              data-full={length === limit || undefined}
              data-over={length > limit || undefined}
            >
              {length.toLocaleString("en-US")}/{limit.toLocaleString("en-US")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/** Text or an element – not true, false, null or an empty string */
const shows = (v: ReactNode) => v != null && typeof v !== "boolean" && v !== "";

/* Icons: Hugeicons Free (MIT), drawn at 16px */
function ExpandIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.5 3h4.5v4.5M21 3l-6 6M7.5 21H3v-4.5M3 21l6-6" />
    </svg>
  );
}
function CollapseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14.5 5v4.5H19M14.5 9.5 20 4M9.5 19v-4.5H5M9.5 14.5 4 20" />
    </svg>
  );
}

const css = /* css */ `
/* Colors and motion as variables – override them on .mrt-area (see Theming in the docs) */
.mrt-area {
  --mrt-area-title: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-area-ink: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-area-muted: var(--mrt-theme-muted, rgba(0, 0, 0, 0.61));
  --mrt-area-subtle: var(--mrt-theme-muted, rgba(0, 0, 0, 0.45));
  --mrt-area-faint: var(--mrt-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrt-area-icon: var(--mrt-theme-muted, rgba(0, 0, 0, 0.447));
  --mrt-area-surface: var(--mrt-theme-surface, #ffffff);
  --mrt-area-wash: rgba(0, 0, 0, 0.04);
  --mrt-area-readonly: rgba(0, 0, 0, 0.02);
  --mrt-area-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrt-area-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrt-area-shadow-focus: 0 0 0 1px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrt-area-danger: var(--mrt-theme-danger, #c4320a);
  --mrt-area-danger-edge: color-mix(in srgb, var(--mrt-theme-red, #f04438) 55%, transparent);
  --mrt-area-danger-edge-focus: rgba(229, 72, 77, 0.8);
  --mrt-area-focus: var(--mrt-theme-focus, rgba(0, 96, 226, 0.7));
  --mrt-area-ease: var(--mui-ease-out);

  --fs: 13px;
  --lh: 20px;

  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrt-area-ink);
  -webkit-font-smoothing: antialiased;
}
/* Touch screens: 16px text, so iOS doesn't zoom in on focus */
@media (pointer: coarse) {
  .mrt-area { --fs: 16px; --lh: 24px; }
}

.mrt-area__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrt-area__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrt-area-title); overflow-wrap: anywhere; cursor: default; }
.mrt-area__optional { flex: none; font-size: 12px; line-height: 16px; color: var(--mrt-area-subtle); }

/* The box: white, a hairline shadow as its edge; hover and focus only make that edge firmer */
.mrt-area__box {
  position: relative;
  display: flex;
  min-width: 0;
  border-radius: var(--mrt-theme-radius, 8px);
  background: var(--mrt-area-surface);
  box-shadow: var(--mrt-area-shadow);
  cursor: text;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
.mrt-area__box:hover { box-shadow: var(--mrt-area-shadow-hover); }
.mrt-area__box:focus-within { box-shadow: var(--mrt-area-shadow-focus); }
.mrt-area[data-invalid] .mrt-area__box { box-shadow: 0 0 0 1px var(--mrt-area-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); animation: mrt-area-nudge 320ms var(--mrt-area-ease); }
.mrt-area[data-invalid] .mrt-area__box:focus-within { box-shadow: 0 0 0 1px var(--mrt-area-danger-edge-focus), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrt-area[data-readonly] .mrt-area__box { background: var(--mrt-area-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.08); cursor: default; }
.mrt-area[data-disabled] .mrt-area__box { background: var(--mrt-area-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrt-area[data-disabled] { opacity: 0.55; }

.mrt-area__input {
  display: block;
  flex: 1;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 7px 10px;
  border: 0;
  border-radius: inherit;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: var(--fs);
  line-height: var(--lh);
  color: var(--mrt-area-ink);
  overflow-wrap: anywhere;
  resize: none;
  overflow-y: hidden;
  scrollbar-width: thin;
  -webkit-appearance: none;
  appearance: none;
}
/* The corner button keeps clear of the text */
.mrt-area[data-expandable] .mrt-area__input { padding-inline-end: 36px; }
.mrt-area__input::placeholder { color: var(--mrt-area-faint); opacity: 1; }
.mrt-area__input:disabled { cursor: not-allowed; }
.mrt-area__input[data-gliding] { transition: height 300ms var(--mrt-area-ease); }

/* More room: a small ghost button in the top corner */
.mrt-area__expand {
  font: inherit;
  position: absolute;
  top: 4px;
  inset-inline-end: 4px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--mrt-area-icon);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.mrt-area__expand:hover { background: var(--mrt-area-wash); color: var(--mrt-area-ink); }
.mrt-area__expand:focus-visible { outline: 2px solid var(--mrt-area-focus); outline-offset: -2px; }
.mrt-area__expand svg { display: block; }
.mrt-area__swap { display: grid; animation: mrt-area-swap 280ms var(--mrt-area-ease); }
@media (pointer: coarse) {
  .mrt-area__expand { width: 32px; height: 32px; }
  .mrt-area__expand::before { content: ""; position: absolute; inset: -4px; }
  .mrt-area[data-expandable] .mrt-area__input { padding-inline-end: 42px; }
}

/* Under the field: the hint, or the error in its place, and the count */
.mrt-area__foot { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.mrt-area__message {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--mrt-area-subtle);
  overflow-wrap: anywhere;
  animation: mrt-area-message 260ms var(--mrt-area-ease);
}
.mrt-area[data-invalid] .mrt-area__message { color: var(--mrt-area-danger); }
.mrt-area__count { flex: none; margin-left: auto; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mrt-area-faint); transition: color 140ms ease; }
.mrt-area__count[data-full] { color: var(--mrt-area-muted); }
.mrt-area__count[data-over] { color: var(--mrt-area-danger); }

@keyframes mrt-area-nudge {
  30% { transform: translateX(-3px); }
  65% { transform: translateX(2px); }
}
@keyframes mrt-area-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}
@keyframes mrt-area-swap {
  from { opacity: 0; transform: scale(0.6); filter: blur(2px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrt-area *, .mrt-area[data-invalid] .mrt-area__box { animation-duration: 1ms !important; }
  .mrt-area__box, .mrt-area__input[data-gliding] { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrt-area {
  --mrt-area-title: var(--mrt-theme-ink, rgba(255, 255, 255, 0.92));
  --mrt-area-ink: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-area-muted: var(--mrt-theme-muted, rgba(255, 255, 255, 0.62));
  --mrt-area-subtle: var(--mrt-theme-muted, rgba(255, 255, 255, 0.46));
  --mrt-area-faint: var(--mrt-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrt-area-icon: var(--mrt-theme-muted, rgba(255, 255, 255, 0.5));
  --mrt-area-surface: var(--mrt-theme-surface, #1c1c1e);
  --mrt-area-wash: rgba(255, 255, 255, 0.07);
  --mrt-area-readonly: rgba(255, 255, 255, 0.03);
  --mrt-area-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-shadow-focus: 0 0 0 1px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-danger: var(--mrt-theme-danger, #ff8a7a);
  --mrt-area-danger-edge: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 50%, transparent);
  --mrt-area-danger-edge-focus: rgba(255, 99, 105, 0.75);
  --mrt-area-focus: var(--mrt-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrt-area[data-readonly] .mrt-area__box,
:where(.dark, [data-theme="dark"]) .mrt-area[data-disabled] .mrt-area__box { box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12); }
.mrt-area:not([data-agent-tones="reference"] *) {
  --mrt-theme-muted:var(--mui-muted); --mrt-theme-placeholder:var(--mui-placeholder);
  --mrt-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;
