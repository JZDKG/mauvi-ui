export const muiTokens = `
:root{
  --mui-bg:#ffffff; --mui-surface:#fbfbfc; --mui-surface-2:#f4f4f6;
  --mui-text:#17171c; --mui-muted:#6b6b76; --mui-faint:#9a9aa5;
  --mui-border:rgba(20,20,30,.09); --mui-border-strong:rgba(20,20,30,.16);
  --mui-accent:#4f46e5; --mui-accent-soft:rgba(79,70,229,.09);
  --mui-green:#16a34a; --mui-green-soft:rgba(22,163,74,.1);
  --mui-red:#dc2626; --mui-red-soft:rgba(220,38,38,.08);
  --mui-amber:#d97706; --mui-amber-soft:rgba(217,119,6,.1);
  --mui-shadow:0 1px 2px rgba(16,16,24,.05),0 8px 24px -12px rgba(16,16,24,.12);
  --mui-radius:14px; --mui-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,monospace;
}
[data-theme="dark"]{
  --mui-bg:#131318; --mui-surface:#1a1a21; --mui-surface-2:#22222b;
  --mui-text:#f2f2f5; --mui-muted:#a3a3ae; --mui-faint:#74747f;
  --mui-border:rgba(255,255,255,.09); --mui-border-strong:rgba(255,255,255,.18);
  --mui-accent:#818cf8; --mui-accent-soft:rgba(129,140,248,.14);
  --mui-green:#4ade80; --mui-green-soft:rgba(74,222,128,.12);
  --mui-red:#f87171; --mui-red-soft:rgba(248,113,113,.12);
  --mui-amber:#fbbf24; --mui-amber-soft:rgba(251,191,36,.12);
  --mui-shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px -12px rgba(0,0,0,.5);
}
@media (prefers-reduced-motion: reduce){
  .mui-anim,.mui-anim *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;
export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
