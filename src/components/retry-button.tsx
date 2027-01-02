"use client";

import {
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type SyntheticEvent,
  type ReactNode,
} from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/button-clean.tsx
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
import { morphEase } from "./retry-motion.js";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  /** primary: a dark chip · secondary: white with a hairline shadow · ghost: text only · destructive: a light red fill, for deleting */
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
  /** Shows a shimmer over the label and blocks clicks */
  loading?: boolean;
  /** Icon before the label, e.g. an inline SVG */
  icon?: ReactNode;
  /** Icon after the label */
  iconRight?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconRight,
  children,
  className,
  disabled,
  onClick,
  onPointerEnter,
  type = "button",
  ref,
  ...rest
}: ButtonProps) {
  // The shimmer copies the label, so it only works on plain text
  const text = typeof children === "string" ? children : undefined;
  // An empty string or false is no label – the icon stays centered
  const hasLabel = children != null && children !== false && children !== "";
  const iconOnly = !hasLabel && Boolean(icon || iconRight);
  // Unknown values fall back to the defaults instead of an unstyled button
  const tone = VARIANTS.includes(variant) ? variant : "primary";
  const scale = SIZES.includes(size) ? size : "md";

  // Morph: when label or icon change, the width glides to its new size and the new content blurs in.
  // Nothing animates on the first render.
  const inner = useRef<HTMLButtonElement | null>(null);
  const lastWidth = useRef(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const labelKey = text ?? "label";
  const iconKey = loading && icon ? "spinner" : contentKey(icon);
  const iconRightKey = contentKey(iconRight);

  const content = `${labelKey}|${iconKey}|${iconRightKey}`;
  const lastContent = useRef(content);

  // Runs after every render, so the remembered width is always current
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const width = el.getBoundingClientRect().width;
    const from = lastWidth.current;
    const changed = lastContent.current !== content;
    lastWidth.current = width;
    lastContent.current = content;
    if (!changed || !from || Math.abs(from - width) < 0.5) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ width: `${from}px` }, { width: `${width}px` }], {
      duration: 480,
      easing: morphEase,
    });
  });

  return (
    <>
      <ComponentStyles name="retry-button" css={css} />
      <button
        type={type}
        className={["mrt-button", className].filter(Boolean).join(" ")}
        data-variant={tone}
        data-size={scale}
        data-loading={loading || undefined}
        data-icon-only={iconOnly || undefined}
        data-icon-left={(!iconOnly && Boolean(icon)) || undefined}
        data-icon-right={(!iconOnly && Boolean(iconRight)) || undefined}
        data-ready={ready || undefined}
        ref={(el) => {
          inner.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        disabled={disabled}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        onClick={(event) => {
          if (loading) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        onPointerEnter={(event) => {
          // A label cut short shows its full text on hover
          const label = event.currentTarget.querySelector<HTMLElement>(".mrt-button__label");
          if (label && text && !rest.title)
            label.title = label.scrollWidth > label.clientWidth + 1 ? text : "";
          onPointerEnter?.(event);
        }}
        {...rest}
      >
        {/* New keys remount the parts that changed, which replays their enter animation */}
        {icon && (
          <span
            className="mrt-button__icon"
            aria-hidden="true"
            key={`icon-${iconKey}`}
            onErrorCapture={hideBroken}
          >
            {loading ? <Spinner /> : icon}
          </span>
        )}
        {hasLabel && (
          <span className="mrt-button__label" data-text={text} dir="auto" key={`label-${labelKey}`}>
            {children}
          </span>
        )}
        {iconRight && (
          <span
            className="mrt-button__icon"
            aria-hidden="true"
            key={`icon-right-${iconRightKey}`}
            onErrorCapture={hideBroken}
          >
            {iconRight}
          </span>
        )}
      </button>
    </>
  );
}

const VARIANTS = ["primary", "secondary", "ghost", "destructive"];
const SIZES = ["sm", "md", "lg"];

/** An icon image that fails to load leaves an empty slot instead of a broken-image glyph */
const hideBroken = (event: SyntheticEvent<HTMLElement>) => {
  if (event.target instanceof HTMLImageElement) event.target.style.visibility = "hidden";
};

/** Shown in place of the left icon while loading */
const Spinner = () => (
  <svg
    className="mrt-button__spinner"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <circle cx="12" cy="12" r="8.5" opacity={0.2} />
    <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" />
  </svg>
);

/** A stable id per icon component, so swapping e.g. <CopyIcon /> for <CheckIcon /> counts as a change */
const ids = new WeakMap<object, number>();
let nextId = 1;
function contentKey(node: ReactNode) {
  if (!isValidElement(node) || typeof node.type === "string") return 0;
  const type = node.type as object;
  if (!ids.has(type)) ids.set(type, nextId++);
  return ids.get(type)!;
}

/* ---------- Styles ---------- */

const css = /* css */ `
/* Colors and motion as variables – override them on .mrt-button (see Theming in the docs) */
.mrt-button {
  --mrt-btn-title: var(--mrt-theme-ink, #000);
  --mrt-btn-ink: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-btn-muted: var(--mrt-theme-muted, rgba(0, 0, 0, 0.61));
  --mrt-btn-icon: var(--mrt-theme-muted, rgba(0, 0, 0, 0.447));
  --mrt-btn-solid: var(--mrt-theme-primary, rgba(0, 0, 0, 0.88));
  --mrt-btn-solid-hover: rgba(0, 0, 0, 0.8);
  --mrt-btn-on-solid: var(--mrt-theme-on-primary, #fcfcfc);
  --mrt-btn-surface: var(--mrt-theme-surface, #ffffff);
  --mrt-btn-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrt-btn-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.1)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.07);
  --mrt-btn-wash: var(--mui-wash);
  --mrt-btn-danger: var(--mrt-theme-danger, #c4320a);
  --mrt-btn-danger-bg: color-mix(in srgb, var(--mrt-theme-red, #f04438) 8%, transparent);
  --mrt-btn-danger-bg-hover: color-mix(in srgb, var(--mrt-theme-red, #f04438) 12%, transparent);
  --mrt-btn-shine: rgba(255, 255, 255, 0.82);
  --mrt-btn-shine-on-solid: #ffffff;
  --mrt-btn-focus: var(--mrt-theme-focus, rgba(0, 96, 226, 0.7));
  --mrt-btn-ease: var(--mui-ease-out);
  --mrt-btn-load: 650ms;

  --h: 28px;
  --px: 10px;
  --gap: 6px;
  --fs: 13px;
  --lh: 20px;
  --icon: 16px;
  --radius: var(--mrt-theme-radius, 6px);

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gap);
  box-sizing: border-box;
  height: var(--h);
  padding: 0 var(--px);
  margin: 0;
  border: 0;
  border-radius: var(--radius);
  font-family: var(--mui-reference-font);
  font-size: var(--fs);
  font-weight: var(--mui-weight-medium);
  line-height: var(--lh);
  letter-spacing: 0;
  max-width: 100%;
  min-width: 0;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-font-smoothing: antialiased;
  transition:
    background-color 140ms ease,
    color 140ms ease,
    box-shadow 140ms ease,
    transform 160ms var(--mrt-btn-ease),
    opacity 140ms ease;
}

/* Sizes: 24 · 28 · 32 high (taller on touch screens, see below) */
.mrt-button[data-size="sm"] {
  --h: 24px;
  --px: 8px;
  --gap: 4px;
  --fs: 12px;
  --lh: 16px;
  --icon: 14px;
  --radius: var(--mrt-theme-radius, 6px);
}
.mrt-button[data-size="lg"] {
  --h: 32px;
  --px: 12px;
  --gap: 6px;
  --fs: 13px;
  --icon: 16px;
  --radius: var(--mrt-theme-radius, 6px);
}
/* Touch screens: every size grows to a comfortable tap height – 32 · 34 · 36 – the look stays the same */
@media (pointer: coarse) {
  .mrt-button[data-size="sm"] { --h: 32px; }
  .mrt-button[data-size="md"] { --h: 34px; }
  .mrt-button[data-size="lg"] { --h: 36px; }
}
/* An icon sits closer to the edge than the text, so both look evenly spaced */
.mrt-button[data-icon-left] {
  padding-left: calc(var(--px) - 2px);
}
.mrt-button[data-icon-right] {
  padding-right: calc(var(--px) - 2px);
}
.mrt-button[data-icon-only] {
  width: var(--h);
  padding: 0;
}

/* primary: a dark chip */
.mrt-button[data-variant="primary"] {
  background: var(--mrt-btn-solid);
  color: var(--mrt-btn-on-solid);
}
.mrt-button[data-variant="primary"]:hover:not(:disabled) {
  background: var(--mrt-btn-solid-hover);
}

/* secondary: white with the card's hairline shadow */
.mrt-button[data-variant="secondary"] {
  background: var(--mrt-btn-surface);
  color: var(--mrt-btn-title);
  box-shadow: var(--mrt-btn-shadow);
}
.mrt-button[data-variant="secondary"] .mrt-button__icon {
  color: var(--mrt-btn-icon);
}
.mrt-button[data-variant="secondary"]:hover:not(:disabled) {
  box-shadow: var(--mrt-btn-shadow-hover);
}

/* ghost: a muted label, a soft wash appears on hover */
.mrt-button[data-variant="ghost"] {
  background: transparent;
  color: var(--mrt-btn-muted);
}
.mrt-button[data-variant="ghost"] .mrt-button__icon {
  color: var(--mrt-btn-icon);
}
.mrt-button[data-variant="ghost"]:hover:not(:disabled) {
  background: var(--mrt-btn-wash);
  color: var(--mrt-btn-ink);
}
.mrt-button[data-variant="ghost"]:hover:not(:disabled) .mrt-button__icon {
  color: var(--mrt-btn-ink);
}

/* destructive: red label on a minimal red fill, no stroke */
.mrt-button[data-variant="destructive"] {
  background: var(--mrt-btn-danger-bg);
  color: var(--mrt-btn-danger);
}
.mrt-button[data-variant="destructive"]:hover:not(:disabled) {
  background: var(--mrt-btn-danger-bg-hover);
}

.mrt-button .mrt-button__icon {
  transition: color 140ms ease;
}
.mrt-button:active:not(:disabled):not([data-loading]) {
  transform: scale(0.97);
}
.mrt-button:focus-visible {
  outline: 2px solid var(--mrt-btn-focus);
  outline-offset: 2px;
}
.mrt-button:disabled {
  opacity: 0.4;
  cursor: default;
}
.mrt-button[data-loading] {
  cursor: default;
}

.mrt-button__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--icon);
  height: var(--icon);
}
.mrt-button__icon {
  overflow: hidden;
}
.mrt-button__icon > svg,
.mrt-button__icon > img {
  display: block;
  width: 100%;
  height: 100%;
}
.mrt-button__icon > img {
  object-fit: contain;
}

/* Morph: the button clips while its width glides; changed parts blur in */
.mrt-button {
  overflow: clip;
}
.mrt-button[data-ready] .mrt-button__label {
  animation: mrt-button-label-in 480ms ${morphEase} both;
}
.mrt-button[data-ready] .mrt-button__icon {
  animation: mrt-button-icon-in 520ms ${morphEase} both;
}

/* Loading: a light band sweeps across a copy of the dimmed label */
/* A label too long for its parent ends in "…" – the full text shows on hover */
.mrt-button__label {
  position: relative;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mrt-button__label::after {
  content: attr(data-text);
  content: attr(data-text) / "";
  position: absolute;
  inset: 0;
  white-space: nowrap;
  color: transparent;
  background: linear-gradient(90deg, transparent 38%, var(--mrt-btn-shine) 50%, transparent 62%) 100% 0 / 300% 100%
    no-repeat;
  -webkit-background-clip: text;
  background-clip: text;
  opacity: 0;
  pointer-events: none;
}
.mrt-button[data-variant="primary"] .mrt-button__label::after {
  --mrt-btn-shine: var(--mrt-btn-shine-on-solid);
}
.mrt-button[data-loading] .mrt-button__label {
  color: color-mix(in srgb, currentColor 50%, transparent);
}
.mrt-button[data-loading] .mrt-button__label::after {
  opacity: 1;
  animation: mrt-button-sweep calc(var(--mrt-btn-load) * 1.6) linear infinite;
}
.mrt-button__spinner {
  animation: mrt-button-spin 900ms linear infinite;
}

@keyframes mrt-button-label-in {
  from {
    opacity: 0;
    filter: blur(3px);
    transform: translateY(25%);
  }
}
@keyframes mrt-button-icon-in {
  from {
    opacity: 0;
    filter: blur(2px);
    transform: scale(0.7);
  }
}

@keyframes mrt-button-spin {
  to {
    transform: rotate(1turn);
  }
}

@keyframes mrt-button-sweep {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: 0% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mrt-button[data-ready] .mrt-button__label,
  .mrt-button[data-ready] .mrt-button__icon {
    animation: none;
  }
  .mrt-button {
    transition-duration: 1ms;
  }
  .mrt-button[data-loading] .mrt-button__label::after {
    animation: none;
    opacity: 0;
  }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrt-button {
  /* primary inverts: a light chip with dark text */
  --mrt-btn-solid: var(--mrt-theme-primary, rgba(255, 255, 255, 0.9));
  --mrt-btn-solid-hover: rgba(255, 255, 255, 0.82);
  --mrt-btn-on-solid: var(--mrt-theme-on-primary, #161618);
  --mrt-btn-shine-on-solid: #ffffff;

  --mrt-btn-title: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-btn-ink: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-btn-muted: var(--mrt-theme-muted, rgba(255, 255, 255, 0.62));
  --mrt-btn-icon: var(--mrt-theme-muted, rgba(255, 255, 255, 0.5));
  --mrt-btn-surface: var(--mrt-theme-surface, #1c1c1e);
  --mrt-btn-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-btn-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.16)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-btn-wash: rgba(255, 255, 255, 0.06);
  --mrt-btn-danger: var(--mrt-theme-danger, #ff8a7a);
  --mrt-btn-danger-bg: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 14%, transparent);
  --mrt-btn-danger-bg-hover: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 20%, transparent);
  --mrt-btn-shine: #ffffff;
  --mrt-btn-focus: var(--mrt-theme-focus, rgba(77, 141, 255, 0.8));
}

/* Hover of the primary button follows its fill – also a brand color from --mrt-theme-primary. Browsers without
   color-mix() (Safari before 16.2) keep the fixed hover above */
@supports (color: color-mix(in srgb, red 50%, transparent)) {
  .mrt-button {
    --mrt-btn-solid-hover: color-mix(in srgb, var(--mrt-btn-solid) 91%, transparent);
  }
}
.mrt-button:not([data-agent-tones="reference"] *) {
  --mrt-theme-muted:var(--mui-muted); --mrt-theme-placeholder:var(--mui-placeholder);
  --mrt-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;
