"use client";

/* Adapted from flohoeller/affectui (MIT).
MIT License

Copyright (c) 2026 Florian Höller (adfects)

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

import { useId, useEffect, useLayoutEffect, useRef, useState } from "react";

/*
 * Notification Stack (clean style) – notices stacked behind each other, in a single self-contained file.
 * One white card per notice with hairline shadows instead of borders, Inter at 13/15px, quiet line art.
 * Only the front card can be read; the others peek out below it. Dismissing the front card slides it away and
 * the next one moves up – one notice at a time.
 * The styles are injected below, so no extra files are needed.
 */

export type NoticePattern = "orbit" | "grid" | "rays";

import type { NotificationStackProps } from "./NotificationStack.js";

const PEEK = 12; // how far each card behind peeks out below the one in front, in px

export function NoticeCards({
  items,
  onDismiss,
  onAction,
  labels,
  autoDismissMs = 0,
}: NotificationStackProps) {
  const uid = useId();
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [leaving, setLeaving] = useState<Set<string>>(new Set());
  const timers = useRef(new Map<string, number>());
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const refocus = useRef(false);
  const notices = items.filter((n) => !removed.has(n.id));
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((t) => clearTimeout(t));
      pending.clear();
    };
  }, []);
  // An id may be reused once it leaves the parent's list.
  useEffect(() => {
    const ids = new Set(items.map((n) => n.id));
    for (const [id, t] of timers.current) {
      if (!ids.has(id)) {
        clearTimeout(t);
        timers.current.delete(id);
      }
    }
    const keep = (old: Set<string>) =>
      [...old].some((id) => !ids.has(id)) ? new Set([...old].filter((id) => ids.has(id))) : old;
    setLeaving(keep);
    setRemoved(keep);
  }, [items]);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const refs = useRef(new Map<string, HTMLElement>());

  const visible = notices.filter((n) => !leaving.has(n.id));
  const behind = Math.min(visible.length - 1, 2);

  // The front card's height sets the height of the stack
  useLayoutEffect(() => {
    const measure = () => {
      const next: Record<string, number> = Object.create(null);
      // The full height, also for a card behind that is cut to the front card's height
      refs.current.forEach((el, id) => (next[id] = el.scrollHeight + el.offsetHeight - el.clientHeight));
      setHeights(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    refs.current.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [items, removed, leaving]);

  const current = visible[0]?.id;
  const dismiss = (id: string) => {
    if (timers.current.has(id)) return;
    setLeaving((s) => new Set(s).add(id));
    timers.current.set(
      id,
      window.setTimeout(() => {
        timers.current.delete(id);
        setRemoved((s) => new Set(s).add(id));
        setLeaving((s) => {
          const next = new Set(s);
          next.delete(id);
          return next;
        });
      }, 320),
    );
    onDismiss?.(id);
  };
  const latest = useRef(dismiss);
  useLayoutEffect(() => {
    latest.current = dismiss;
    if (refocus.current) {
      refocus.current = false;
      if (current !== undefined)
        refs.current.get(current)?.querySelector("button")?.focus({ preventScroll: true });
    }
  });
  useEffect(() => {
    if (current === undefined || hover || focus || !Number.isFinite(autoDismissMs) || autoDismissMs <= 0)
      return;
    const t = window.setTimeout(() => latest.current(current), autoDismissMs);
    return () => clearTimeout(t);
  }, [current, hover, focus, autoDismissMs]);

  const front = visible[0] ? (heights[visible[0].id] ?? 0) : 0;

  return (
    <>
      <style href="mauvi-notification-stack-clean" precedence="default">
        {css}
      </style>
      <section
        className="mui-nsc"
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
        }}
        aria-label={labels?.regionAria ?? "Notifications"}
        style={{ height: visible.length ? front + behind * PEEK : 0 }}
      >
        {notices.map((notice) => {
          const i = visible.findIndex((n) => n.id === notice.id);
          const gone = i === -1;
          const depth = Math.max(0, i);
          // Only the cards that can show are rendered – a long list stays light
          if (!gone && depth > 3) return null;
          const isBehind = !gone && depth > 0;
          // Cards behind are lined up on the front card's bottom edge, a little lower and smaller each
          // A card behind that is taller than the front one is cut to its height, so it never peeks out above
          const y =
            gone || depth === 0
              ? 0
              : front - Math.min(heights[notice.id] ?? front, front) + Math.min(depth, 2) * PEEK;
          const scale = gone ? 1 : 1 - Math.min(depth, 2) * 0.05;
          return (
            <article
              key={notice.id}
              ref={(el) => {
                if (el) refs.current.set(notice.id, el);
                else refs.current.delete(notice.id);
              }}
              className="mui-nsc__card"
              data-depth={gone ? undefined : depth}
              data-leaving={gone || undefined}
              aria-labelledby={`${uid}-${notice.id}-title`}
              aria-hidden={isBehind || undefined}
              inert={isBehind || gone}
              style={{
                zIndex: gone ? 10 : 10 - depth,
                transform: gone ? undefined : `translateY(${y}px) scale(${scale})`,
                opacity: depth > 2 ? 0 : undefined,
                maxHeight: isBehind && front ? front : undefined,
              }}
            >
              <Pattern kind={notice.pattern ?? "orbit"} />
              <div className="mui-nsc__body">
                <div className="mui-nsc__top">
                  {notice.badge ? (
                    <span className="mui-nsc__badge" dir="auto" title={notice.badge}>
                      {notice.badge}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    className="mui-nsc__close"
                    aria-label={labels?.closeAria?.(notice.title) ?? `Dismiss ${notice.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      refocus.current = e.detail === 0;
                      dismiss(notice.id);
                    }}
                  >
                    <CloseIcon />
                  </button>
                </div>
                <h3 id={`${uid}-${notice.id}-title`} className="mui-nsc__title" dir="auto">
                  {notice.title}
                </h3>
                <p className="mui-nsc__text" dir="auto">
                  {notice.detail}
                </p>
                {notice.actionLabel &&
                  (notice.href ? (
                    <a
                      className="mui-nsc__btn"
                      dir="auto"
                      href={notice.href}
                      onClick={() => onAction?.(notice.id)}
                      {...(notice.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {notice.actionLabel}
                      {notice.external && <ArrowIcon />}
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="mui-nsc__btn"
                      dir="auto"
                      onClick={() => onAction?.(notice.id)}
                    >
                      {notice.actionLabel}
                    </button>
                  ))}
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}

/** Quiet line art for the top-right corner – fades out towards the text */
function Pattern({ kind }: { kind: NoticePattern }) {
  return (
    <svg className="mui-nsc__pattern" viewBox="0 0 220 160" fill="none" aria-hidden="true">
      {kind === "orbit" && (
        <>
          <circle cx="190" cy="10" r="46" />
          <circle cx="190" cy="10" r="86" />
          <circle cx="190" cy="10" r="128" />
          <path d="M60 160 220 0M0 58h220M150 0v160" />
          <circle cx="150" cy="58" r="3.5" className="mui-nsc__dot" />
        </>
      )}
      {kind === "grid" && (
        <>
          {[30, 60, 90, 120, 150, 180, 210].map((x) => (
            <path key={`x${x}`} d={`M${x} 0v160`} />
          ))}
          {[20, 50, 80, 110, 140].map((y) => (
            <path key={`y${y}`} d={`M0 ${y}h220`} />
          ))}
          <rect x="150" y="50" width="30" height="30" className="mui-nsc__fill" />
          <circle cx="180" cy="50" r="3.5" className="mui-nsc__dot" />
        </>
      )}
      {kind === "rays" && (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path
              key={i}
              d={`M210 6 L${210 - Math.cos((i * Math.PI) / 16) * 230} ${6 + Math.sin((i * Math.PI) / 16) * 230}`}
            />
          ))}
          <path d="M120 6a90 90 0 0 0 90 90" />
          <circle cx="146" cy="70" r="3.5" className="mui-nsc__dot" />
        </>
      )}
    </svg>
  );
}

const CloseIcon = () => (
  <svg
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.1"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);

const ArrowIcon = () => (
  <svg
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

/* ---------- Styles ---------- */

const css = /* css */ `
/* Colors and motion as variables – override them on .mui-nsc */
.mui-nsc {
  --mui-nsc-card: var(--aui-surface, #ffffff);
  --mui-nsc-strong: var(--aui-ink, #000000);
  --mui-nsc-ink: var(--aui-ink, rgba(0, 0, 0, 0.88));
  --mui-nsc-text: var(--aui-muted, rgba(0, 0, 0, 0.61));
  --mui-nsc-icon: var(--aui-muted, rgba(0, 0, 0, 0.447));
  --mui-nsc-line: var(--aui-border, rgba(0, 0, 0, 0.06));
  --mui-nsc-wash: var(--aui-subtle, rgba(0, 0, 0, 0.03));
  --mui-nsc-fill: var(--aui-subtle, rgba(0, 0, 0, 0.06));
  --mui-nsc-art: rgba(0, 0, 0, 0.07);
  --mui-nsc-accent: rgba(0, 96, 226, 0.765);
  --mui-nsc-accent-bg: rgba(0, 96, 226, 0.05);
  --mui-nsc-focus: var(--aui-focus, rgba(0, 96, 226, 0.7));
  /* Strokes are shadows: a 0.5px hairline plus a soft lift */
  --mui-nsc-shadow: 0 0 0 0.5px var(--aui-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-nsc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(0, 0, 0, 0.1)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.07);
  --mui-nsc-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1));
  position: relative;
  box-sizing: border-box;
  container-type: inline-size;
  width: 100%;
  max-width: 380px;
  font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--mui-nsc-ink);
  text-align: left;
  -webkit-font-smoothing: antialiased;
  transition: height 460ms var(--mui-nsc-ease);
}
.mui-nsc *, .mui-nsc *::before, .mui-nsc *::after { box-sizing: border-box; }
:where(.mui-nsc) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
:where(.mui-nsc) svg { flex: none; }
.mui-nsc button:focus-visible,
.mui-nsc a:focus-visible { outline: 2px solid var(--mui-nsc-focus); outline-offset: 2px; }

/* One white card per notice – the edge is a shadow, not a border */
.mui-nsc__card {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  overflow: hidden;
  border-radius: var(--aui-radius-lg, 10px);
  background: var(--mui-nsc-card);
  box-shadow: var(--aui-shadow-card, var(--mui-nsc-shadow));
  transform-origin: 50% 100%;
  transition:
    transform 460ms var(--mui-nsc-ease),
    opacity 300ms ease,
    box-shadow 300ms ease;
}
/* Cards behind show only their edge */
.mui-nsc__card > * { transition: opacity 260ms ease; }
.mui-nsc__card:not([data-depth="0"]) > * { opacity: 0; }
.mui-nsc__card[data-leaving] {
  opacity: 0;
  transform: translateX(40px) scale(0.98) !important;
  transition: transform 320ms var(--mui-nsc-ease), opacity 240ms ease;
}

/* Quiet hairline art in the top-right corner, with one blue mark */
.mui-nsc__pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: 220px;
  height: 160px;
  stroke: var(--mui-nsc-art);
  stroke-width: 0.75;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(120% 110% at 100% 0%, #000 20%, transparent 70%);
  mask-image: radial-gradient(120% 110% at 100% 0%, #000 20%, transparent 70%);
}
.mui-nsc__dot { fill: var(--mui-nsc-accent); stroke: none; }
.mui-nsc__fill { fill: var(--mui-nsc-accent-bg); }

.mui-nsc__body {
  position: relative;
  padding: 12px 12px 16px 16px;
}
.mui-nsc__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 28px;
  margin-bottom: 8px;
}
/* Tiny label: tinted fill, 10px uppercase */
.mui-nsc__badge {
  padding: 2px 6px;
  border-radius: var(--aui-radius-sm, 5px);
  background: var(--mui-nsc-fill);
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--mui-nsc-text);
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* Ghost icon button */
.mui-nsc__close {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: calc(var(--aui-radius-sm, 5px) + 1px);
  transition: background-color 140ms ease, color 140ms ease;
}
:where(.mui-nsc) .mui-nsc__close { color: var(--mui-nsc-icon); }
.mui-nsc__close:hover { background: var(--mui-nsc-wash); color: var(--mui-nsc-ink); }
.mui-nsc__title {
  margin: 0;
  padding-right: 4px;
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
  color: var(--mui-nsc-strong);
  text-align: start;
  overflow-wrap: anywhere;
}
.mui-nsc__text {
  margin: 2px 0 0;
  padding-right: 4px;
  max-width: 38ch;
  font-size: 13px;
  line-height: 20px;
  color: var(--mui-nsc-text);
  text-align: start;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
/* Secondary button: white with the card's hairline shadow */
.mui-nsc__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  /* Grows with a long label instead of leaving the card */
  min-height: 28px;
  max-width: 100%;
  margin-top: 12px;
  padding: 4px 10px;
  border-radius: calc(var(--aui-radius, 7px) - 1px);
  text-align: start;
  overflow-wrap: anywhere;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-decoration: none;
  transition: background-color 140ms ease, box-shadow 140ms ease, transform 160ms var(--mui-nsc-ease);
}
:where(.mui-nsc) .mui-nsc__btn { background: var(--mui-nsc-card); box-shadow: var(--mui-nsc-shadow); color: var(--mui-nsc-strong); }
.mui-nsc__btn:has(svg) { padding: 4px 8px 4px 10px; }
.mui-nsc__btn:hover { box-shadow: var(--mui-nsc-shadow-hover); }
.mui-nsc__btn:active { transform: scale(0.97); }
.mui-nsc__btn svg { color: var(--mui-nsc-icon); }

/* Narrow stacks (phones) */
@container (max-width: 340px) {
  .mui-nsc__body { padding: 10px 10px 14px 14px; }
  .mui-nsc__text { max-width: none; }
}
/* Touch screens: bigger tap targets */
@media (pointer: coarse) {
  .mui-nsc__close { width: 36px; height: 36px; margin: -4px -4px -4px 0; }
  .mui-nsc__btn { min-height: 36px; padding: 8px 14px; }
  .mui-nsc__btn:has(svg) { padding: 8px 12px 8px 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .mui-nsc, .mui-nsc__card, .mui-nsc__card > * { transition: none; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mui-nsc {
  --mui-nsc-card: var(--aui-surface, #1c1c1e);
  --mui-nsc-strong: var(--aui-ink, #ffffff);
  --mui-nsc-ink: var(--aui-ink, rgba(255, 255, 255, 0.9));
  --mui-nsc-text: var(--aui-muted, rgba(255, 255, 255, 0.62));
  --mui-nsc-icon: var(--aui-muted, rgba(255, 255, 255, 0.46));
  --mui-nsc-line: var(--aui-border, rgba(255, 255, 255, 0.08));
  --mui-nsc-wash: var(--aui-subtle, rgba(255, 255, 255, 0.04));
  --mui-nsc-fill: var(--aui-subtle, rgba(255, 255, 255, 0.08));
  --mui-nsc-art: rgba(255, 255, 255, 0.07);
  --mui-nsc-accent: var(--aui-blue, #4fb0fe);
  --mui-nsc-accent-bg: rgba(77, 141, 255, 0.1);
  --mui-nsc-focus: var(--aui-focus, rgba(77, 141, 255, 0.8));
  --mui-nsc-shadow: 0 0 0 0.5px var(--aui-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mui-nsc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(255, 255, 255, 0.16)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
}
:where(.dark, [data-theme="dark"]) .mui-nsc .mui-nsc__btn { background: rgba(255, 255, 255, 0.04); }
`;
