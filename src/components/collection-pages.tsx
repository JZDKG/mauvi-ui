"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
} from "react";

import { ComponentStyles } from "./shared";
/* Adapted from Affect UI components/pagination-clean.tsx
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
export type PaginationProps = Omit<ComponentPropsWithRef<"nav">, "children" | "onChange"> & {
  /** The page shown, from 1 */
  zh?: boolean;
  cursor?: boolean;
  page: number;
  onPageChange: (page: number) => void;
  /** All rows – shows the range ("1–20 of 1,284") and works out the pages */
  total?: number;
  /** Rows on a page */
  pageSize?: number;
  /** The number of pages, when you don't know the total rows */
  pageCount?: number;
  /** Shows a rows-per-page choice with these sizes, e.g. [10, 20, 50] */
  pageSizes?: number[];
  /** A new size; the page that holds the first row you saw is passed to onPageChange as well */
  onPageSizeChange?: (pageSize: number) => void;
  /** Page numbers on each side of the current one */
  siblings?: number;
  /** Only the range and the arrows – no page numbers, e.g. under a small table */
  compact?: boolean;
  /** While rows load: shown, but nothing can be pressed */
  disabled?: boolean;
};

const fmt = new Intl.NumberFormat("en-US");

export function Pagination({
  zh = false,
  cursor = false,
  page: pageProp,
  onPageChange,
  total,
  pageSize = 20,
  pageCount,
  pageSizes,
  onPageSizeChange,
  siblings = 1,
  compact = false,
  disabled = false,
  className,
  "aria-label": ariaLabel = zh ? "分页" : "Pagination",
  ref,
  ...rest
}: PaginationProps) {
  const uid = useId();
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const rows = total != null && Number.isFinite(total) ? Math.max(0, Math.floor(total)) : null;
  const count = Math.max(1, rows != null ? Math.ceil(rows / size) : Math.floor(pageCount ?? 1) || 1);
  const page = Math.min(count, Math.max(1, Math.floor(pageProp) || 1));
  const sib = Math.max(0, Math.floor(siblings) || 0);

  // Too narrow for the numbers: only the range and the arrows (checked before paint, again when it gets wider)
  const nav = useRef<HTMLElement | null>(null);
  const [tight, setTight] = useState(false);
  const tightAt = useRef(0);
  // More pages (wider numbers) or other slots: measure again
  const sig = `${count}|${sib}|${compact}`;
  const [seen, setSeen] = useState(sig);
  if (seen !== sig) {
    setSeen(sig);
    setTight(false);
  }
  useLayoutEffect(() => {
    const el = nav.current;
    if (!el || tight || compact) return;
    if (el.scrollWidth > el.clientWidth + 1) {
      tightAt.current = el.clientWidth;
      setTight(true);
    }
  });
  useEffect(() => {
    const el = nav.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > tightAt.current + 1) setTight(false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // After a number is pressed, the focus follows the page to its new slot
  const follow = useRef(false);
  useLayoutEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    nav.current?.querySelector<HTMLElement>(`[data-page="${page}"]`)?.focus({ preventScroll: true });
  }, [page]);

  const go = (to: number, fromNumber = false) => {
    if (disabled) return;
    const next = Math.min(count, Math.max(1, to));
    if (next === page) return;
    follow.current = fromNumber && !!nav.current?.contains(document.activeElement);
    onPageChange(next);
  };

  const first = rows === 0 ? 0 : (page - 1) * size + 1;
  const last = rows == null ? 0 : Math.min(page * size, rows);
  const numbers = !compact && !tight;
  const sizes = pageSizes?.length
    ? [...new Set([...pageSizes, size])].filter((s) => s > 0).sort((a, b) => a - b)
    : null;

  return (
    <nav
      {...rest}
      ref={(el) => {
        nav.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      aria-label={ariaLabel}
      className={["mui-pages", className].filter(Boolean).join(" ")}
      data-disabled={disabled || undefined}
      style={{ ...rest.style, "--mui-pages-digits": fmt.format(count).length } as CSSProperties}
    >
      <ComponentStyles name="CollectionPages" css={css} />

      <div className="mui-pages__info">
        {sizes && (
          <label className="mui-pages__size">
            <span className="mui-pages__size-label">{zh ? "每页条数" : "Rows per page"}</span>
            <span className="mui-pages__select">
              <select
                id={`${uid}-size`}
                value={size}
                disabled={disabled}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  onPageSizeChange?.(next);
                  // Keep the first row you saw on screen
                  const keep = Math.floor(((page - 1) * size) / next) + 1;
                  if (keep !== page) onPageChange(keep);
                }}
              >
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    {fmt.format(s)}
                  </option>
                ))}
              </select>
              <ChevronDownIcon />
            </span>
          </label>
        )}
        <span className="mui-pages__range" aria-live="polite" aria-atomic="true">
          {cursor ? (
            zh ? (
              `第 ${page} 页`
            ) : (
              `Page ${page}`
            )
          ) : zh ? (
            rows == null ? (
              `第 ${page} / ${count} 页`
            ) : (
              `${fmt.format(first)}–${fmt.format(last)} / ${fmt.format(rows)}`
            )
          ) : rows != null ? (
            rows === 0 ? (
              "0 of 0"
            ) : (
              <>
                {fmt.format(first)}–{fmt.format(last)} <span className="mui-pages__of">of</span>{" "}
                {fmt.format(rows)}
              </>
            )
          ) : (
            <>
              Page {fmt.format(page)} <span className="mui-pages__of">of</span> {fmt.format(count)}
            </>
          )}
        </span>
      </div>

      <ul className="mui-pages__pages">
        <li>
          <button
            type="button"
            className="mui-pages__step"
            aria-label={zh ? "上一页" : "Previous page"}
            aria-disabled={disabled || page <= 1 || undefined}
            onClick={() => go(page - 1)}
          >
            <ChevronIcon dir="left" />
          </button>
        </li>
        {numbers &&
          slots(page, count, sib).map((p, i) =>
            p === 0 ? (
              <li key={i} className="mui-pages__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={i}>
                <button
                  type="button"
                  className="mui-pages__num"
                  data-page={p}
                  aria-label={zh ? `第 ${fmt.format(p)} 页` : `Page ${fmt.format(p)}`}
                  aria-current={p === page ? "page" : undefined}
                  aria-disabled={disabled || undefined}
                  onClick={() => go(p, true)}
                >
                  {fmt.format(p)}
                </button>
              </li>
            ),
          )}
        <li>
          <button
            type="button"
            className="mui-pages__step"
            aria-label={zh ? "下一页" : "Next page"}
            aria-disabled={disabled || page >= count || undefined}
            onClick={() => go(page + 1)}
          >
            <ChevronIcon dir="right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

/**
 * The page numbers – always the same number of slots once there are more pages than fit (first, last, the current
 * with its siblings and a … on either side), so the row never changes width. 0 stands for …
 */
function slots(page: number, count: number, sib: number): number[] {
  const n = 2 * sib + 5;
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= n) return run(1, count);
  if (page - sib <= 3) return [...run(1, n - 2), 0, count];
  if (page + sib >= count - 2) return [1, 0, ...run(count - (n - 3), count)];
  return [1, 0, ...run(page - sib, page + sib), 0, count];
}

/* Icons: Hugeicons Free (MIT, © Hugeicons, hugeicons.com) */
function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden="true"
    >
      <path d={dir === "left" ? "M15 6s-6 4.42-6 6 6 6 6 6" : "M9 6s6 4.42 6 6-6 6-6 6"} />
    </svg>
  );
}
function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M18 9s-4.42 6-6 6-6-6-6-6" />
    </svg>
  );
}

/* ---------- Styles ---------- */

const css = /* css */ `
/* Colors as variables – override them on .mui-pages (see Theming in the docs) */
.mui-pages {
  --mui-pages-ink: var(--mcp-theme-ink, rgba(0, 0, 0, 0.88));
  --mui-pages-text: var(--mui-muted);
  --mui-pages-muted: var(--mcp-theme-muted, rgba(0, 0, 0, 0.45));
  --mui-pages-faint: var(--mcp-theme-placeholder, rgba(0, 0, 0, 0.27));
  --mui-pages-wash: rgba(0, 0, 0, 0.04);
  --mui-pages-active: var(--mcp-theme-subtle, rgba(0, 0, 0, 0.06));
  --mui-pages-surface: var(--mcp-theme-surface, #ffffff);
  --mui-pages-shadow: 0 0 0 0.5px var(--mcp-theme-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-pages-shadow-hover: 0 0 0 0.5px var(--mcp-theme-border-strong, rgba(0, 0, 0, 0.1)), 0 2px 6px -1px rgba(0, 0, 0, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-pages-focus: var(--mcp-theme-focus, rgba(0, 96, 226, 0.7));
  --mui-pages-radius: var(--mcp-theme-radius, 6px);
  --mui-pages-h: 28px;

  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  font-weight: var(--mui-weight-regular);
  font-variant-numeric: tabular-nums;
  color: var(--mui-pages-muted);
  white-space: nowrap;
  -webkit-font-smoothing: antialiased;
}
.mui-pages *, .mui-pages *::before, .mui-pages *::after { box-sizing: border-box; }
.mui-pages svg { display: block; flex: none; }

.mui-pages__info { display: flex; align-items: center; gap: 16px; min-width: 0; }
.mui-pages__range { color: var(--mui-pages-text); }
.mui-pages__of { color: var(--mui-pages-muted); }

/* Rows per page: a quiet label and a small white field – the browser's own list opens from it */
.mui-pages__size { display: inline-flex; align-items: center; gap: 8px; cursor: default; }
.mui-pages__select { position: relative; display: inline-flex; align-items: center; }
.mui-pages__select > select {
  appearance: none;
  height: var(--mui-pages-h);
  margin: 0;
  padding: 0 26px 0 10px;
  border: 0;
  border-radius: var(--mui-pages-radius);
  background: var(--mui-pages-surface);
  box-shadow: var(--mui-pages-shadow);
  font: inherit;
  font-weight: var(--mui-weight-medium);
  color: var(--mui-pages-ink);
  cursor: pointer;
  transition: box-shadow 140ms ease;
}
.mui-pages__select > select:hover:not(:disabled) { box-shadow: var(--mui-pages-shadow-hover); }
.mui-pages__select > svg { position: absolute; right: 8px; width: 12px; height: 12px; color: var(--mui-pages-muted); pointer-events: none; }
.mui-pages__select > select:dir(rtl) { padding: 0 10px 0 26px; }
.mui-pages__select > select:dir(rtl) + svg { right: auto; left: 8px; }

/* The arrows and the numbers: one row, every number as wide as the longest */
.mui-pages__pages { display: flex; align-items: center; gap: 2px; margin: 0 0 0 auto; padding: 0; list-style: none; }
.mui-pages__pages > li { display: flex; }
.mui-pages__num,
.mui-pages__step {
  position: relative;
  display: inline-grid;
  place-items: center;
  height: var(--mui-pages-h);
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--mui-pages-radius);
  background: none;
  font: inherit;
  color: var(--mui-pages-text);
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 120ms ease, color 120ms ease;
}
.mui-pages__num { min-width: max(var(--mui-pages-h), calc(var(--mui-pages-digits, 1) * 1ch + 14px)); padding: 0 7px; }
.mui-pages__step { width: var(--mui-pages-h); color: var(--mui-pages-muted); }
.mui-pages__step > svg { width: 14px; height: 14px; }
.mui-pages__step > svg:dir(rtl) { transform: scaleX(-1); }
.mui-pages__num:hover:not([aria-disabled]),
.mui-pages__step:hover:not([aria-disabled]) { background: var(--mui-pages-wash); color: var(--mui-pages-ink); }
/* The page you're on: a gray fill, like an active tab */
.mui-pages__num[aria-current="page"],
.mui-pages__num[aria-current="page"]:hover { background: var(--mui-pages-active); color: var(--mui-pages-ink); font-weight: var(--mui-weight-medium); cursor: default; }
.mui-pages__step[aria-disabled] { opacity: 0.4; cursor: default; }
.mui-pages__num:focus-visible,
.mui-pages__step:focus-visible,
.mui-pages__select > select:focus-visible { outline: 2px solid var(--mui-pages-focus); outline-offset: 2px; }
.mui-pages__select > select:focus:not(:focus-visible) { outline: none; }
.mui-pages__gap { display: grid; place-items: center; min-width: 20px; height: var(--mui-pages-h); color: var(--mui-pages-faint); user-select: none; }

/* While rows load: everything stays, nothing can be pressed */
.mui-pages[data-disabled] .mui-pages__pages,
.mui-pages[data-disabled] .mui-pages__size { opacity: 0.5; }
.mui-pages[data-disabled] button { cursor: default; }
.mui-pages[data-disabled] .mui-pages__num[aria-current="page"] { background: var(--mui-pages-active); }

/* Touch screens: every number and arrow a finger can hit */
@media (pointer: coarse) {
  .mui-pages { --mui-pages-h: 36px; font-size: 15px; }
}

@media (prefers-reduced-motion: reduce) {
  .mui-pages__num, .mui-pages__step, .mui-pages__select > select { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mui-pages {
  --mui-pages-ink: var(--mcp-theme-ink, rgba(255, 255, 255, 0.9));
  --mui-pages-text: var(--mui-muted);
  --mui-pages-muted: var(--mcp-theme-muted, rgba(255, 255, 255, 0.45));
  --mui-pages-faint: var(--mcp-theme-placeholder, rgba(255, 255, 255, 0.28));
  --mui-pages-wash: var(--mcp-theme-wash,rgba(255,255,255,.06));
  --mui-pages-active: var(--mcp-theme-subtle, rgba(255, 255, 255, 0.09));
  --mui-pages-surface: var(--mcp-theme-surface, #1b1b1e);
  --mui-pages-shadow: 0 0 0 0.5px var(--mcp-theme-border, rgba(255, 255, 255, 0.1)), 0 1px 2px rgba(0, 0, 0, 0.4);
  --mui-pages-shadow-hover: 0 0 0 0.5px var(--mcp-theme-border-strong, rgba(255, 255, 255, 0.16)), 0 2px 6px rgba(0, 0, 0, 0.4);
  --mui-pages-focus: var(--mcp-theme-focus, rgba(77, 141, 255, 0.8));
  color-scheme: dark;
}
.mui-pages:not([data-agent-tones="reference"] *){--mcp-theme-muted:var(--mui-muted);--mcp-theme-placeholder:var(--mui-faint)}
`;
