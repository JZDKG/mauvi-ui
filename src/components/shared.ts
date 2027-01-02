import { createElement, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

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
const stylePrefix = "mauvi-ui/0.1.0/";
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
  --mui-bg:#ffffff; --mui-panel:#ffffff; --mui-surface:#fafafa; --mui-surface-2:#f4f4f5;
  --mui-bubble:#f1f1f2; --mui-text:#171717; --mui-muted:#555963; --mui-faint:#626670;
  --mui-icon:#525252; --mui-border:#e5e5e5; --mui-border-strong:#d4d4d4;
  --mui-blue:#205bc4; --mui-blue-soft:#eaf2fb; --mui-rail:#83c7fe;
  --mui-green:#14743a; --mui-green-soft:#e7f6ec; --mui-green-text:#116936;
  --mui-red:#b61e2a; --mui-red-soft:#fef2f2;
  --mui-amber:#925009; --mui-amber-soft:#fffbeb;
  --mui-purple:#6940bf; --mui-purple-soft:rgba(139,92,246,.12);
  --mui-primary:#111111; --mui-primary-text:#ffffff;
  --mui-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.05);
  --mui-radius:14px;
  --mui-font:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  --mui-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
  /* Motion tokens — single source for every component's timing.
     Durations: instant=press feedback, fast=hover/color, base=enter/exit,
     slow=layout/expand, slower=emphasis. Easings: out=decelerate (default),
     in-out=move, spring=overshoot settle. */
  --mui-dur-instant:.1s; --mui-dur-fast:.15s; --mui-dur-base:.2s;
  --mui-dur-slow:.28s; --mui-dur-slower:.4s;
  --mui-ease-out:cubic-bezier(.22,1,.36,1);
  --mui-ease-in-out:cubic-bezier(.65,0,.35,1);
  --mui-ease-spring:cubic-bezier(.34,1.4,.64,1);
  --mui-rise:6px; --mui-blur:4px; --mui-press:.97;
}
[data-theme="dark"]{
  --mui-bg:#171717; --mui-panel:#1c1c1c; --mui-surface:#1f1f1f; --mui-surface-2:#262626;
  --mui-bubble:#262626; --mui-text:#f5f5f5; --mui-muted:#c0c2cb; --mui-faint:#aaaeba;
  --mui-icon:#d4d4d4; --mui-border:#2e2e2e; --mui-border-strong:#404040;
  --mui-blue:#91baff; --mui-blue-soft:rgba(47,124,246,.16); --mui-rail:#2f6fb8;
  --mui-green:#22c55e; --mui-green-soft:rgba(22,163,74,.16); --mui-green-text:#4ade80;
  --mui-red:#ff9696; --mui-red-soft:rgba(220,38,38,.14);
  --mui-amber:#fbbf24; --mui-amber-soft:rgba(245,158,11,.14);
  --mui-purple:#c0abff; --mui-purple-soft:rgba(139,92,246,.2);
  --mui-primary:#f5f5f5; --mui-primary-text:#111111;
  --mui-shadow:0 1px 2px rgba(0,0,0,.35),0 4px 16px rgba(0,0,0,.3);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.35);
}
.mui-anim .mui-action-error{margin:8px 12px;color:var(--mui-red);font-size:13px;overflow-wrap:anywhere}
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
    inOut: [0.65, 0, 0.35, 1] as const,
    spring: [0.34, 1.4, 0.64, 1] as const,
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

// A host command may complete synchronously or return a promise. A rejected
// request or an explicit false keeps the current draft available for retry.
//
// Pass `until` when the host also owns the outcome. A synchronous callback that
// returns nothing, or an "unknown" receipt, is then never read as success: the
// action stays `waiting` until that host state changes.
export function usePendingAction(receipt?: { until: unknown }) {
  const lock = useRef(false);
  const mounted = useRef(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const revision = useRef(0);
  useLayoutEffect(() => {
    revision.current++;
    setWaiting(false);
  }, [receipt?.until]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function run(task: () => unknown, accepted?: () => void) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    setWaiting(false);
    const asked = revision.current;
    let ok = false;
    let unknown = false;
    try {
      const result = task();
      const asynchronous = result && typeof (result as PromiseLike<unknown>).then === "function";
      const value = asynchronous ? await result : result;
      ok = value !== false && value !== "rejected";
      unknown = !!receipt && (value === "unknown" || (value === undefined && !asynchronous));
    } catch {
      // Never expose a host exception (which may contain credentials) in the UI.
    } finally {
      lock.current = false;
    }
    if (!mounted.current) return;
    setBusy(false);
    setFailed(!ok);
    // The host may have answered through its own state before this settled.
    if (unknown) setWaiting(asked === revision.current);
    else if (ok) accepted?.();
  }

  return { busy, failed, waiting, run };
}
