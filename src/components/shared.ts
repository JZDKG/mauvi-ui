import { createElement, useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";

const motionQuery = "(prefers-reduced-motion: reduce)";
let motionPreference: MediaQueryList | undefined;
function getMotionPreference() {
  return (motionPreference ??= typeof window === "undefined" ? undefined : window.matchMedia?.(motionQuery));
}

function subscribeMotion(notify: () => void) {
  const media = getMotionPreference();
  media?.addEventListener?.("change", notify);
  return () => media?.removeEventListener?.("change", notify);
}

// Keep the first client render identical to the server, then follow live OS changes.
export function useHydratedReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => getMotionPreference()?.matches ?? false,
    () => false,
  );
}

// React 19 hoists and deduplicates styles by href, including during streaming SSR.
// Change this whenever a token is added, so an older copy on the page cannot win the dedupe.
const stylePrefix = "mauvi-ui/0.2.2/";
export function ComponentStyles({ name, css }: { name: string; css: string }) {
  return [
    createElement(
      "style",
      { key: "tokens", href: stylePrefix + "tokens", precedence: "mauvi-ui" },
      muiTokens,
    ),
    createElement("style", { key: name, href: stylePrefix + name, precedence: "mauvi-ui" }, css),
  ];
}

export const muiTokens = `
:root{
  /* Surfaces */
  --mui-bg:#ffffff; --mui-panel:#ffffff; --mui-surface:#fafafa; --mui-surface-2:#f5f5f5; --mui-bubble:#f1f1f2;
  /* Text, strongest first. Muted and faint keep 4.5:1 on every surface above. */
  --mui-strong:#000000; --mui-text:rgba(0,0,0,.88); --mui-muted:rgba(0,0,0,.61);
  --mui-faint:rgba(0,0,0,.55); --mui-placeholder:rgba(0,0,0,.55); --mui-icon:rgba(0,0,0,.447);
  /* Lines and fills: translucent, so they sit on any surface. Border is the opaque 1px version. */
  --mui-line:rgba(0,0,0,.06); --mui-line-strong:rgba(0,0,0,.1);
  --mui-wash-soft:rgba(0,0,0,.015); --mui-wash:rgba(0,0,0,.03); --mui-fill:rgba(0,0,0,.06);
  --mui-border:#e5e5e5; --mui-border-strong:#d4d4d4;
  /* Tones. Plain names are safe for text; accent, danger and warning are for marks and fills. */
  --mui-blue:#205bc4; --mui-blue-soft:#eaf2fb; --mui-rail:#83c7fe;
  --mui-green:#14743a; --mui-green-soft:#e7f6ec; --mui-green-text:#116936;
  --mui-red:#b61e2a; --mui-red-soft:#fef2f2;
  --mui-amber:#925009; --mui-amber-soft:#fffbeb;
  --mui-purple:#6940bf; --mui-purple-soft:rgba(139,92,246,.12);
  --mui-accent:rgba(0,96,226,.765); --mui-danger:#f04438; --mui-warning:#e8b000;
  --mui-focus:rgba(0,96,226,.7);
  --mui-primary:#1c1c1e; --mui-primary-text:#ffffff;
  /* Elevation: card and pop draw their own hairline, so they need no border. */
  --mui-shadow-card:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
  --mui-shadow-pop:0 0 0 .5px rgba(0,0,0,.08),0 12px 28px -10px rgba(0,0,0,.16),0 1px 2px rgba(0,0,0,.05);
  --mui-shadow-modal:0 18px 48px rgba(0,0,0,.16),0 4px 16px rgba(0,0,0,.04); --mui-scrim:rgba(0,0,0,.4);
  --mui-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.05);
  --mui-radius:14px;
  /* Exact demo tones and metrics, opt-in via data-agent-tones. */
  --mui-reference-font:"Inter","InterVariable",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --mui-reference-faint:rgba(0,0,0,.27);
  --mui-font:Inter,InterVariable,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  --mui-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
  /* Weights: regular=body, medium=titles, labels and buttons, strong=key figures. */
  --mui-weight-regular:400; --mui-weight-medium:500; --mui-weight-strong:600;
  /* Motion tokens — single source for every component's timing.
     Durations: instant=press feedback, fast=hover/color, base=enter/exit,
     slow=layout/expand, slower=emphasis. Easings: out=enter/exit (default),
     glide=expand, collapse and slide, in-out=move between two places,
     spring=overshoot settle. */
  --mui-dur-instant:.1s; --mui-dur-fast:.15s; --mui-dur-base:.2s;
  --mui-dur-slow:.28s; --mui-dur-slower:.4s;
  --mui-ease-out:cubic-bezier(.22,1,.36,1);
  --mui-ease-glide:cubic-bezier(.32,.72,.24,1);
  --mui-ease-in-out:cubic-bezier(.4,0,.2,1);
  --mui-ease-spring:cubic-bezier(.34,1.56,.64,1);
  --mui-rise:6px; --mui-blur:4px; --mui-press:.97;
}
.dark,[data-theme="dark"]{
  --mui-bg:#171717; --mui-panel:#1c1c1e; --mui-surface:#1f1f1f; --mui-surface-2:#262626; --mui-bubble:#262626;
  --mui-strong:#ffffff; --mui-text:rgba(255,255,255,.9); --mui-muted:rgba(255,255,255,.62);
  --mui-faint:rgba(255,255,255,.55); --mui-placeholder:rgba(255,255,255,.55); --mui-icon:rgba(255,255,255,.5);
  --mui-line:rgba(255,255,255,.08); --mui-line-strong:rgba(255,255,255,.12);
  --mui-wash-soft:rgba(255,255,255,.025); --mui-wash:rgba(255,255,255,.04); --mui-fill:rgba(255,255,255,.08);
  --mui-border:#2e2e2e; --mui-border-strong:#404040;
  --mui-blue:#91baff; --mui-blue-soft:rgba(47,124,246,.16); --mui-rail:#2f6fb8;
  --mui-green:#22c55e; --mui-green-soft:rgba(22,163,74,.16); --mui-green-text:#4ade80;
  --mui-red:#ff9696; --mui-red-soft:rgba(220,38,38,.14);
  --mui-amber:#fbbf24; --mui-amber-soft:rgba(245,158,11,.14);
  --mui-purple:#c0abff; --mui-purple-soft:rgba(139,92,246,.2);
  --mui-accent:#4fb0fe; --mui-danger:#ff6b5f; --mui-warning:#e6c24d;
  --mui-focus:rgba(77,141,255,.8);
  --mui-primary:#ededed; --mui-primary-text:#161618;
  --mui-shadow-card:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4);
  --mui-shadow-pop:0 0 0 .5px rgba(255,255,255,.12),0 12px 28px -10px rgba(0,0,0,.6);
  --mui-shadow-modal:0 20px 52px rgba(0,0,0,.5),0 4px 16px rgba(0,0,0,.3); --mui-scrim:rgba(0,0,0,.6);
  --mui-shadow:0 1px 2px rgba(0,0,0,.35),0 4px 16px rgba(0,0,0,.3);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.35);
}
/* Opt-in lighter tones: secondary text drops below 4.5:1, so they are not the default. */
[data-agent-tones="reference"]{
  --mui-faint:rgba(0,0,0,.45); --mui-placeholder:rgba(0,0,0,.27);
  --mui-blue:rgba(0,96,226,.765); --mui-blue-soft:rgba(0,96,226,.08);
  --mui-green-text:#1e8a4f; --mui-red:#d92d20; --mui-red-soft:rgba(240,68,56,.08);
  --mui-amber:#b25e00; --mui-amber-soft:rgba(255,156,0,.16); --mui-purple:#a651f0;
}
:is(.dark,[data-theme="dark"]) [data-agent-tones="reference"],
[data-agent-tones="reference"]:is(.dark,[data-theme="dark"]){
  --mui-faint:rgba(255,255,255,.46); --mui-placeholder:rgba(255,255,255,.3);
  --mui-blue:#4fb0fe; --mui-blue-soft:rgba(77,141,255,.14);
  --mui-green-text:#5fc88a; --mui-red:#ff8a7a; --mui-red-soft:rgba(255,107,95,.14);
  --mui-amber:#ffb35c; --mui-amber-soft:rgba(251,106,0,.15); --mui-purple:#b98af0;
}
.mui-anim .mui-action-error{margin:8px 12px;color:var(--mui-red);font-size:13px;overflow-wrap:anywhere}
.mui-anim .mui-action-error[data-flush]{margin-inline:0}
.mui-anim .mui-action-error[data-waiting]{color:var(--mui-muted)}
.mui-anim [data-held]{opacity:.5!important;cursor:default}
.mui-anim,.mui-anim *,.mui-anim *::before,.mui-anim *::after{box-sizing:border-box}
@media (prefers-reduced-motion: reduce){
  .mui-anim,.mui-anim *,.mui-anim *::before,.mui-anim *::after{animation-duration:.01ms!important;animation-delay:0ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0ms!important}
}
`;
/**
 * Motion tokens (JS mirror of the --mui-dur-* / --mui-ease-* CSS variables).
 * Use these instead of ad-hoc numbers so the whole library moves as one:
 *   transition={{ duration: muiMotion.duration.base, ease: muiMotion.ease.out }}
 *   transition={muiMotion.spring.snappy}
 * Springs: snappy = small UI (pills, toggles), gentle = cards/layout,
 * settle = stacked/emphasis entrances. stagger = per-item delay step.
 */
export const muiMotion = {
  duration: { instant: 0.1, fast: 0.15, base: 0.2, slow: 0.28, slower: 0.4 },
  ease: {
    out: [0.22, 1, 0.36, 1] as const,
    glide: [0.32, 0.72, 0.24, 1] as const,
    inOut: [0.4, 0, 0.2, 1] as const,
    spring: [0.34, 1.56, 0.64, 1] as const,
  },
  spring: {
    snappy: { type: "spring", stiffness: 500, damping: 36, mass: 0.8 },
    gentle: { type: "spring", stiffness: 320, damping: 30, mass: 0.9 },
    settle: { type: "spring", stiffness: 260, damping: 26, mass: 1 },
  },
  stagger: 0.04,
  rise: 6,
  blur: 4,
  press: 0.97,
} as const;

/** An easing token for Element.animate(), which cannot read CSS variables. */
export function cssEase(name: keyof typeof muiMotion.ease) {
  return `cubic-bezier(${muiMotion.ease[name].join()})`;
}

export function formatMs(ms: number): string {
  const safe = !Number.isFinite(ms) || ms < 0 ? 0 : ms;
  const rounded = Math.round(safe);
  if (rounded < 1000) return `${rounded}ms`;
  return `${(safe / 1000).toFixed(1)}s`;
}

export function resolveLabels<T extends object>(defaults: T, overrides?: Partial<T>): T {
  if (!overrides) return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(overrides) as (keyof T)[]) {
    const val = overrides[key];
    if (val !== undefined) {
      out[key] = val as T[keyof T];
    }
  }
  return out;
}

/** A request the host has not settled: still running, refused, or never answered. */
export type PendingState = "busy" | "failed" | "waiting";

// Runs a host command. An explicit false, "rejected", a throw and a rejected
// promise all mean failure. "unknown", or a synchronous return of nothing, means
// the host has not said, which is reported as undefined and never as success.
// Host exceptions may contain credentials, so they are dropped here, not shown.
export function ask(task: () => unknown, settle: (ok: boolean | undefined) => void) {
  const read = (value: unknown, silent?: boolean) =>
    value === false || value === "rejected" ? false : value === "unknown" || silent ? undefined : true;
  let result: unknown;
  try {
    result = task();
  } catch {
    return settle(false);
  }
  if (typeof (result as PromiseLike<unknown> | undefined)?.then === "function")
    void (result as PromiseLike<unknown>).then((value) => settle(read(value)), () => settle(false));
  else settle(read(result, result === undefined));
}

// The same reading for a component that runs its own cancellable request: throws when
// refused, and resolves to false when the host has not said. A refusal carries no message,
// so the component shows its own.
export async function receipt(answer: unknown) {
  const silent = answer === undefined;
  const value = await answer;
  if (value === false || value === "rejected") throw new Error();
  return !silent && value !== "unknown";
}

// One host request at a time. A failed request leaves the current draft for retry.
//
// `until`: the host state that answers the request. A request without a receipt is
//   then never read as success: it stays `waiting` until that state changes.
// `of`: the record the request belongs to. Changing it drops the request, so a late
//   answer cannot land on the next record.
// `again`: the component itself offers a next step while waiting, such as Retry or
//   Recheck. Otherwise a request without an answer also blocks the next one.
export function usePendingAction(receipt?: { until?: unknown; of?: unknown; again?: boolean }) {
  const current = useRef<symbol>(undefined);
  const [state, setState] = useState<PendingState>();
  const revision = useRef(0);
  const confirms = !!receipt && "until" in receipt;
  useLayoutEffect(() => {
    revision.current++;
    setState((s) => (s === "waiting" ? undefined : s));
  }, [receipt?.until]);
  useLayoutEffect(() => {
    setState(undefined);
    return () => { current.current = undefined; };
  }, [receipt?.of]);

  function run(task: () => unknown, accepted?: () => void, rejected?: () => void) {
    if (current.current || (state === "waiting" && !receipt?.again)) return;
    const request = (current.current = Symbol());
    const asked = revision.current;
    setState("busy");
    ask(task, (ok) => {
      if (current.current !== request) return;
      current.current = undefined;
      if (ok === undefined && confirms) {
        // The host may have answered through its own state before this settled.
        setState(asked === revision.current ? "waiting" : undefined);
        return;
      }
      setState(ok === false ? "failed" : undefined);
      if (ok === false) rejected?.();
      else accepted?.();
    });
  }

  return { state, busy: state === "busy", failed: state === "failed", waiting: state === "waiting", run };
}

// The same rules for a list: every row has its own request. `revision` is the part
// of a row whose change means the host has answered. A row that changed or went away
// drops its request, and a late answer never marks the row that took its place.
export function usePendingRows<T extends { id: string }>(rows: readonly T[], revision: (row: T) => unknown) {
  const entries = useRef(
    new Map<string, { state: PendingState; at: unknown; accepted?: (here: boolean) => void }>(),
  ).current;
  const latest = useRef(new Map<string, unknown>());
  const [, render] = useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    latest.current = new Map(rows.map((row) => [row.id, revision(row)]));
    for (const [id, entry] of entries)
      if (entry.state !== "busy" && !isCurrent(id, entry.at)) {
        entries.delete(id);
        if (entry.state === "waiting" && !latest.current.has(id)) entry.accepted?.(true);
      }
  });
  useEffect(() => () => entries.clear(), [entries]);

  const isCurrent = (id: string, at: unknown) => latest.current.has(id) && Object.is(latest.current.get(id), at);
  const of = (row: T) => {
    const entry = entries.get(row.id);
    return entry && Object.is(entry.at, revision(row)) ? entry.state : undefined;
  };
  // A row that goes away while `waiting` was answered by the host, so it counts as accepted.
  // `here` is false when the row changed or went away before the answer arrived.
  function run(row: T, task: () => unknown, accepted?: (here: boolean) => void, rejected?: (here: boolean) => void) {
    if (isHeld(of(row))) return;
    const entry = { state: "busy" as PendingState, at: revision(row), accepted };
    entries.set(row.id, entry);
    render();
    ask(task, (ok) => {
      if (entries.get(row.id) !== entry) return;
      const here = isCurrent(row.id, entry.at);
      if (ok === false) entry.state = "failed";
      else if (ok === undefined && here) entry.state = "waiting";
      else entries.delete(row.id);
      render();
      if (ok === false) rejected?.(here);
      else if (ok) accepted?.(here);
    });
  }
  return { of, run };
}

const isHeld = (state?: PendingState) => state === "busy" || state === "waiting";

/** Props for a button whose request is on its way. Unlike `disabled`, this keeps keyboard focus. */
export const held = (state?: PendingState) =>
  isHeld(state) ? { "aria-disabled": true, "aria-busy": state === "busy" || undefined, "data-held": "" } : undefined;

export interface ActionLabels {
  actionFailed?: string;
  awaitingConfirmation?: string;
}
export const actionLabels: Required<ActionLabels> = {
  actionFailed: "Action failed. Please try again.",
  awaitingConfirmation: "Awaiting confirmation…",
};
/** What the user reads after a request failed, or while the host has not confirmed it. */
export function ActionNote({ state, labels, flush }: {
  state?: PendingState;
  labels: Required<ActionLabels>;
  /** For a container that already has its own side padding. */
  flush?: boolean;
}) {
  if (state !== "failed" && state !== "waiting") return null;
  const failed = state === "failed";
  return createElement(
    "p",
    { className: "mui-action-error", role: failed ? "alert" : "status", "data-waiting": failed ? undefined : "", "data-flush": flush ? "" : undefined },
    failed ? labels.actionFailed : labels.awaitingConfirmation,
  );
}
