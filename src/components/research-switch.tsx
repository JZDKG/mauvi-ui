"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/switch-clean.tsx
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
export type SwitchProps = Omit<ComponentPropsWithRef<"input">, "type" | "size" | "role"> & {
  /** Shown next to the switch; clicking it toggles */
  label?: ReactNode;
  /** A quiet second line under the label */
  description?: ReactNode;
  /** start: the switch before the text · end: after it, across the row – the settings look */
  placement?: "start" | "end";
  /** sm 16 · md 20 high */
  size?: "sm" | "md";
};

export function Switch({
  label,
  description,
  placement = "start",
  size = "md",
  className,
  id,
  disabled,
  ref,
  "aria-describedby": describedBy,
  ...rest
}: SwitchProps) {
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const descId = `${autoId}-desc`;

  return (
    <div
      className={["mrs-switch", className].filter(Boolean).join(" ")}
      data-placement={placement === "end" ? "end" : "start"}
      data-size={size === "sm" ? "sm" : "md"}
      data-disabled={disabled || undefined}
    >
      <ComponentStyles name="research-switch" css={css} />
      <label className="mrs-switch__row" htmlFor={inputId}>
        <span className="mrs-switch__control">
          <input
            {...rest}
            ref={ref}
            id={inputId}
            type="checkbox"
            role="switch"
            className="mrs-switch__input"
            disabled={disabled}
            aria-describedby={
              [describedBy, description ? descId : null].filter(Boolean).join(" ") || undefined
            }
          />
          <span className="mrs-switch__track" aria-hidden="true">
            <span className="mrs-switch__thumb" />
          </span>
        </span>
        {(label != null || description != null) && (
          <span className="mrs-switch__text">
            {label != null && <span className="mrs-switch__label">{label}</span>}
            {description != null && (
              <span className="mrs-switch__desc" id={descId}>
                {description}
              </span>
            )}
          </span>
        )}
      </label>
    </div>
  );
}

const css = /* css */ `
/* Colors and motion as variables – override them on .mrs-switch (see Theming in the docs) */
.mrs-switch {
  --mrs-switch-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-switch-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-switch-off: rgba(0, 0, 0, 0.12);
  --mrs-switch-off-hover: rgba(0, 0, 0, 0.18);
  --mrs-switch-on: var(--mrs-theme-primary, rgba(0, 0, 0, 0.88));
  --mrs-switch-on-hover: rgba(0, 0, 0, 0.78);
  --mrs-switch-thumb: #ffffff;
  --mrs-switch-thumb-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
  --mrs-switch-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-switch-ease: var(--mui-ease-out);

  /* The track: --w × --h, the thumb --h minus 4px */
  --w: 32px;
  --h: 20px;

  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrs-switch-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-switch[data-size="sm"] { --w: 26px; --h: 16px; }

.mrs-switch__row { display: flex; align-items: flex-start; gap: 10px; min-width: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
/* At the end: the text first, the switch on the far right */
.mrs-switch[data-placement="end"] .mrs-switch__row { flex-direction: row-reverse; justify-content: space-between; gap: 16px; }
.mrs-switch[data-disabled] .mrs-switch__row { cursor: not-allowed; opacity: 0.5; }

/* The switch sits on the first line of the label, centered on it */
.mrs-switch__control { position: relative; display: grid; flex: none; place-items: center; height: max(var(--h), 20px); }
.mrs-switch__input { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); margin: 0; opacity: 0; cursor: inherit; }
.mrs-switch__track {
  position: relative;
  display: block;
  width: var(--w);
  height: var(--h);
  border-radius: 999px;
  background: var(--mrs-switch-off);
  pointer-events: none;
  transition: background-color 200ms ease;
}
.mrs-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: calc(var(--h) - 4px);
  height: calc(var(--h) - 4px);
  border-radius: 999px;
  background: var(--mrs-switch-thumb);
  box-shadow: var(--mrs-switch-thumb-shadow);
  transition: transform 260ms var(--mrs-switch-ease), width 160ms var(--mrs-switch-ease);
}
.mrs-switch__row:hover .mrs-switch__input:not(:disabled):not(:checked) + .mrs-switch__track { background: var(--mrs-switch-off-hover); }
.mrs-switch__input:checked + .mrs-switch__track { background: var(--mrs-switch-on); }
.mrs-switch__row:hover .mrs-switch__input:not(:disabled):checked + .mrs-switch__track { background: var(--mrs-switch-on-hover); }
.mrs-switch__input:checked + .mrs-switch__track .mrs-switch__thumb { transform: translateX(calc(var(--w) - var(--h))); }
/* Pressed: the thumb stretches toward where it's going */
.mrs-switch__input:active:not(:disabled) + .mrs-switch__track .mrs-switch__thumb { width: calc(var(--h) + 1px); }
.mrs-switch__input:active:not(:disabled):checked + .mrs-switch__track .mrs-switch__thumb { transform: translateX(calc(var(--w) - var(--h) - 5px)); }
.mrs-switch__input:focus-visible + .mrs-switch__track { outline: 2px solid var(--mrs-switch-focus); outline-offset: 2px; }

.mrs-switch__text { display: grid; flex: 1; min-width: 0; }
.mrs-switch__label { color: var(--mrs-switch-ink); overflow-wrap: anywhere; }
.mrs-switch__desc { font-size: 12px; line-height: 16px; color: var(--mrs-switch-subtle); overflow-wrap: anywhere; }

/* Touch screens: a bigger switch and 15px text */
@media (pointer: coarse) {
  .mrs-switch { --w: 40px; --h: 24px; font-size: 15px; line-height: 22px; }
  .mrs-switch[data-size="sm"] { --w: 34px; --h: 20px; }
  .mrs-switch__control { height: max(var(--h), 22px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrs-switch__track, .mrs-switch__thumb { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-switch {
  --mrs-switch-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-switch-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-switch-off: rgba(255, 255, 255, 0.16);
  --mrs-switch-off-hover: rgba(255, 255, 255, 0.22);
  --mrs-switch-on: var(--mrs-theme-primary, rgba(255, 255, 255, 0.9));
  --mrs-switch-on-hover: rgba(255, 255, 255, 0.8);
  --mrs-switch-thumb: #ffffff;
  --mrs-switch-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrs-switch__input:checked + .mrs-switch__track .mrs-switch__thumb { background: #161618; box-shadow: none; }
.mrs-switch__input:focus-visible{outline:2px solid #a1a1a6;outline-offset:2px}
:where(.dark,[data-theme="dark"]) .mrs-switch__input:focus-visible{outline-color:#6b6b70}
.mrs-switch__input{font:inherit;color:inherit}
.mrs-switch:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;
