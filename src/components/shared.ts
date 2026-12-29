export const muiTokens = `
:root{
  --mui-bg:#ffffff; --mui-panel:#ffffff; --mui-surface:#fafafa; --mui-surface-2:#f4f4f5;
  --mui-bubble:#f1f1f2; --mui-text:#171717; --mui-muted:#737373; --mui-faint:#a3a3a3;
  --mui-icon:#525252; --mui-border:#e5e5e5; --mui-border-strong:#d4d4d4;
  --mui-blue:#2f7cf6; --mui-blue-soft:#eaf2fb; --mui-rail:#83c7fe;
  --mui-green:#16a34a; --mui-green-soft:#e7f6ec; --mui-green-text:#15803d;
  --mui-red:#dc2626; --mui-red-soft:#fef2f2;
  --mui-amber:#f59e0b; --mui-amber-soft:#fffbeb;
  --mui-purple:#8b5cf6; --mui-purple-soft:rgba(139,92,246,.12);
  --mui-primary:#111111; --mui-primary-text:#ffffff;
  --mui-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.05);
  --mui-radius:14px;
  --mui-font:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  --mui-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
}
[data-theme="dark"]{
  --mui-bg:#171717; --mui-panel:#1c1c1c; --mui-surface:#1f1f1f; --mui-surface-2:#262626;
  --mui-bubble:#262626; --mui-text:#f5f5f5; --mui-muted:#a3a3a3; --mui-faint:#737373;
  --mui-icon:#d4d4d4; --mui-border:#2e2e2e; --mui-border-strong:#404040;
  --mui-blue:#5b9bff; --mui-blue-soft:rgba(47,124,246,.16); --mui-rail:#2f6fb8;
  --mui-green:#22c55e; --mui-green-soft:rgba(22,163,74,.16); --mui-green-text:#4ade80;
  --mui-red:#f87171; --mui-red-soft:rgba(220,38,38,.14);
  --mui-amber:#fbbf24; --mui-amber-soft:rgba(245,158,11,.14);
  --mui-purple:#a78bfa; --mui-purple-soft:rgba(139,92,246,.2);
  --mui-primary:#f5f5f5; --mui-primary-text:#111111;
  --mui-shadow:0 1px 2px rgba(0,0,0,.35),0 4px 16px rgba(0,0,0,.3);
  --mui-shadow-sm:0 1px 2px rgba(0,0,0,.35);
}
.mui-anim,.mui-anim *,.mui-anim *::before,.mui-anim *::after{box-sizing:border-box}
@media (prefers-reduced-motion: reduce){
  .mui-anim,.mui-anim *,.mui-anim *::before,.mui-anim *::after{animation-duration:.01ms!important;animation-delay:0ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0ms!important}
}
`;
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
