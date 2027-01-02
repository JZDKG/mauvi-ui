"use client";

import { useId, useRef, type KeyboardEvent } from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/text-field-clean.tsx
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

export function Field({
  label,
  value,
  onChange,
  disabled,
  required,
  maxLength,
  error,
  placeholder,
  clearLabel = "Clear",
  multiline,
  numeric,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  error?: string;
  placeholder?: string;
  clearLabel?: string;
  multiline?: boolean;
  numeric?: boolean;
}) {
  const id = useId(),
    input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const showClear = !!value && !disabled && !multiline;
  function clear() {
    onChange("");
    input.current?.focus();
  }
  const props = {
    id: id + "-input",
    className: "mrs-field__input",
    value,
    maxLength,
    disabled,
    placeholder,
    required,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby":
      [error ? id + "-message" : "", maxLength ? id + "-count" : ""].filter(Boolean).join(" ") || undefined,
    dir: "auto",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.currentTarget.value),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape" && showClear && !e.nativeEvent.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        clear();
      }
    },
    ref: (node: HTMLInputElement | HTMLTextAreaElement | null) => {
      input.current = node;
    },
  };
  return (
    <div
      className="mrs-field"
      data-size="md"
      data-invalid={!!error || undefined}
      data-disabled={disabled || undefined}
    >
      <ComponentStyles name="research-field" css={css} />
      <div className="mrs-field__head">
        <label className="mrs-field__label" htmlFor={props.id}>
          {label}
        </label>
      </div>
      <div
        className="mrs-field__box"
        onPointerDown={(e) => {
          if (e.target !== input.current && !(e.target as HTMLElement).closest("button")) {
            e.preventDefault();
            input.current?.focus();
          }
        }}
      >
        {multiline ? (
          <textarea {...props} rows={2} />
        ) : (
          <input
            {...props}
            type="text"
            autoCapitalize="none"
            spellCheck={false}
            inputMode={numeric ? "numeric" : undefined}
          />
        )}
        {showClear && (
          <button
            type="button"
            className="mrs-field__action"
            aria-label={clearLabel}
            tabIndex={-1}
            onClick={clear}
          >
            <ClearIcon />
          </button>
        )}
      </div>
      {(error || maxLength != null) && (
        <div className="mrs-field__foot">
          <p
            className="mrs-field__message"
            id={id + "-message"}
            dir="auto"
            aria-live={error ? "polite" : undefined}
          >
            {error}
          </p>
          {maxLength != null && (
            <span
              className="mrs-field__count"
              id={id + "-count"}
              data-full={value.length === maxLength || undefined}
              data-over={value.length > maxLength || undefined}
            >
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm3.53 12.22a.75.75 0 1 1-1.06 1.06L12 13.06l-2.47 2.47a.75.75 0 0 1-1.06-1.06L10.94 12 8.47 9.53a.75.75 0 0 1 1.06-1.06L12 10.94l2.47-2.47a.75.75 0 1 1 1.06 1.06L13.06 12l2.47 2.47Z" />
    </svg>
  );
}
const css = /* css */ `
.mrs-field__box:has(textarea){height:auto;min-height:52px;padding-block:6px}
.mrs-field textarea.mrs-field__input{height:auto;resize:vertical;min-height:40px;white-space:pre-wrap}
 /* Colors and motion as variables – override them on .mrs-field (see Theming in the docs) */
.mrs-field {
  --mrs-field-title: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-field-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-field-muted: var(--mrs-theme-muted, rgba(0, 0, 0, 0.61));
  --mrs-field-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-field-faint: var(--mrs-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrs-field-icon: var(--mrs-theme-muted, rgba(0, 0, 0, 0.447));
  --mrs-field-surface: var(--mrs-theme-surface, #ffffff);
  --mrs-field-wash: rgba(0, 0, 0, 0.04);
  --mrs-field-readonly: rgba(0, 0, 0, 0.02);
  --mrs-field-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrs-field-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-field-shadow-focus: 0 0 0 1px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-field-danger: var(--mrs-theme-danger, #c4320a);
  --mrs-field-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #f04438) 55%, transparent);
  --mrs-field-danger-edge-focus: rgba(229, 72, 77, 0.8);
  --mrs-field-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-field-ease: var(--mui-ease-out);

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
  color: var(--mrs-field-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-field[data-size="sm"] { --h: 28px; --px: 8px; --fs: 13px; --radius: calc(var(--mrs-theme-radius, 7px) - 1px); }
.mrs-field[data-size="lg"] { --h: 36px; --px: 12px; --fs: 14px; --radius: calc(var(--mrs-theme-radius, 7px) + 1px); }
/* Touch screens: a comfortable tap height, and 16px text so iOS doesn't zoom in on focus */
@media (pointer: coarse) {
  .mrs-field { --fs: 16px; }
  .mrs-field[data-size="sm"] { --h: 34px; }
  .mrs-field[data-size="md"] { --h: 38px; }
  .mrs-field[data-size="lg"] { --h: 40px; }
}

.mrs-field__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrs-field__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrs-field-title); overflow-wrap: anywhere; cursor: default; }

/* The box: white, a hairline shadow as its edge; hover and focus only make that edge firmer */
.mrs-field__box {
  display: flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: var(--h);
  min-width: 0;
  padding-block: 0;
  padding-inline: var(--px) calc(var(--px) - 4px);
  border-radius: var(--radius);
  background: var(--mrs-field-surface);
  box-shadow: var(--mrs-field-shadow);
  cursor: text;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
/* Without a button at the end, both sides sit at the same distance */
.mrs-field__box:not(:has(.mrs-field__action)) { padding-inline-end: var(--px); }
.mrs-field__box:hover { box-shadow: var(--mrs-field-shadow-hover); }
.mrs-field__box:focus-within { box-shadow: var(--mrs-field-shadow-focus); }
.mrs-field[data-invalid] .mrs-field__box { box-shadow: 0 0 0 1px var(--mrs-field-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-field[data-invalid] .mrs-field__box:focus-within { box-shadow: 0 0 0 1px var(--mrs-field-danger-edge-focus), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-field[data-disabled] .mrs-field__box { background: var(--mrs-field-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrs-field[data-disabled] { opacity: 0.55; }
.mrs-field[data-invalid] .mrs-field__box { animation: mrs-field-nudge 320ms var(--mrs-field-ease); }

.mrs-field__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: var(--fs);
  color: var(--mrs-field-ink);
  text-overflow: ellipsis;
  -webkit-appearance: none;
  appearance: none;
}
.mrs-field__input::placeholder { color: var(--mrs-field-faint); opacity: 1; }
.mrs-field__input:disabled { cursor: not-allowed; }
.mrs-field__action {
  display: grid;
  place-items: center;
  flex: none;
  width: calc(var(--h) - 8px);
  height: calc(var(--h) - 8px);
  position: relative;
  max-width: 26px;
  max-height: 26px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--mrs-field-icon);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
/* Touch screens: bigger buttons and a hit area that reaches past them */
@media (pointer: coarse) {
  .mrs-field__action { width: 32px; height: 32px; max-width: none; max-height: none; }
  .mrs-field__action::before { content: ""; position: absolute; inset: -4px; }
}
.mrs-field__action:hover:not(:disabled) { background: var(--mrs-field-wash); color: var(--mrs-field-ink); }
.mrs-field__action:focus-visible { outline: 2px solid var(--mrs-field-focus); outline-offset: -2px; }
.mrs-field__action:disabled { opacity: 0.4; cursor: default; }
.mrs-field__action svg { display: block; }

/* Under the field: the hint, or the error in its place, and the count */
.mrs-field__foot { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.mrs-field__message {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--mrs-field-subtle);
  overflow-wrap: anywhere;
  animation: mrs-field-message 260ms var(--mrs-field-ease);
}
.mrs-field[data-invalid] .mrs-field__message { color: var(--mrs-field-danger); }
.mrs-field__count { flex: none; margin-left: auto; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mrs-field-faint); transition: color 140ms ease; }
.mrs-field__count[data-over] { color: var(--mrs-field-danger); }
.mrs-field__count[data-full] { color: var(--mrs-field-muted); }

@keyframes mrs-field-nudge {
  30% { transform: translateX(-3px); }
  65% { transform: translateX(2px); }
}
@keyframes mrs-field-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}
@media (prefers-reduced-motion: reduce) {
  .mrs-field *, .mrs-field[data-invalid] .mrs-field__box { animation-duration: 1ms !important; }
  .mrs-field__box { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-field {
  --mrs-field-title: var(--mrs-theme-ink, rgba(255, 255, 255, 0.92));
  --mrs-field-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-field-muted: var(--mrs-theme-muted, rgba(255, 255, 255, 0.62));
  --mrs-field-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-field-faint: var(--mrs-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrs-field-icon: var(--mrs-theme-muted, rgba(255, 255, 255, 0.5));
  --mrs-field-surface: var(--mrs-theme-surface, #1c1c1e);
  --mrs-field-wash: rgba(255, 255, 255, 0.07);
  --mrs-field-readonly: rgba(255, 255, 255, 0.03);
  --mrs-field-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-shadow-focus: 0 0 0 1px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-danger: var(--mrs-theme-danger, #ff8a7a);
  --mrs-field-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #ff6b5f) 50%, transparent);
  --mrs-field-danger-edge-focus: rgba(255, 99, 105, 0.75);
  --mrs-field-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrs-field[data-disabled] .mrs-field__box { box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12); }
.mrs-field__action{font:inherit}
.mrs-field:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;
