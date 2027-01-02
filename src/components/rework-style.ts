// Diff Timeline measurements. Reference contrast is opt-in, as elsewhere in the gallery.
export const reworkStyle = `
.mrw {
  --rw-muted:var(--mui-muted);--rw-faint:var(--mui-faint);--rw-paper:var(--mui-panel);--rw-pop:var(--mui-bg);
  --rw-grid:#ebebeb;--rw-rule:#dedede;--rw-net:#b2b2b2;--rw-rule-soft:rgba(0,0,0,.08);
  --rw-add:#5fc88a;--rw-del:#f04438;--rw-positive:var(--mui-green-text);--rw-negative:var(--mui-red);
  --rw-plus:rgba(95,200,138,.14);--rw-minus:rgba(240,68,56,.10);
  --rw-blue:#0190fe;--rw-pink:#ee3e9e;--rw-mark:rgba(0,96,226,.78);
  --rw-area:20%;--rw-area-del:14%;
  --rw-shadow:0 0 0 .5px rgba(0,0,0,.08),0 8px 24px -6px rgba(0,0,0,.14),0 2px 6px -2px rgba(0,0,0,.06);
  --rw-mono:ui-monospace,"SF Mono",Menlo,monospace;
  --rw-h:30px;
  width:100%;min-width:0;box-sizing:border-box;container:mrw / inline-size;
  background:var(--rw-paper);box-shadow:var(--mui-shadow-card);border-radius:10px;
  font-size:13px;line-height:20px;font-family:var(--mui-reference-font);font-variant-numeric:tabular-nums;
  color:var(--mui-text);text-align:start;-webkit-font-smoothing:antialiased
}
[data-agent-tones="reference"] .mrw {--rw-muted:var(--mui-faint);--rw-faint:rgba(0,0,0,.3);--rw-positive:#1e8a4f;--rw-negative:#c4320a}
:where(.dark,[data-theme="dark"]) .mrw {
  --rw-grid:#3c3c3e;--rw-rule:#49494b;--rw-net:#606062;--rw-pop:#1f1f22;--rw-rule-soft:rgba(255,255,255,.14);
  --rw-add:#7dcf9f;--rw-del:#ff6b5f;--rw-plus:rgba(125,207,159,.14);--rw-minus:rgba(255,107,95,.14);
  --rw-blue:#4fb0fe;--rw-pink:#f06db5;--rw-mark:rgba(77,141,255,.85);
  --rw-area:22%;--rw-area-del:18%;--rw-shadow:0 0 0 .5px rgba(255,255,255,.12),0 12px 32px -8px rgba(0,0,0,.6)
}
:where(.dark,[data-theme="dark"]) [data-agent-tones="reference"] .mrw{--rw-faint:rgba(255,255,255,.3);--rw-positive:#7dcf9f;--rw-negative:#ff8a7a}
.mrw :where(h3,p,ul,dl,dd,pre){margin:0;padding:0}
.mrw-head{display:flex;align-items:center;gap:10px;padding:14px 16px 0}
.mrw-tile{display:grid;place-items:center;width:16px;height:32px;flex:none}
.mrw-mark{width:16px;height:16px;display:grid;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;place-content:center;gap:1.5px;flex:none}
.mrw-mark i{border-radius:.75px;background:var(--rw-mark);opacity:0;transition:opacity 240ms}
.mrw-mark i[data-on]{opacity:1}
.mrw-mark[data-busy] i{animation:mrw-pixel 1.2s ease-in-out infinite both}
.mrw-mark[data-busy] i:not([data-on]){opacity:.16}
.mrw-heading{min-width:0;flex:1}
.mrw-title{overflow:hidden;font-size:13px;font-weight:var(--mui-weight-medium);line-height:18px;white-space:nowrap;text-overflow:ellipsis}
.mrw-name,.mrw-file{color:var(--mui-text)}
.mrw-context{color:var(--rw-muted);font-weight:var(--mui-weight-regular)}
.mrw-status,.mrw-path,.mrw-tip-path{display:flex;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.mrw-status{color:var(--rw-muted);font-size:12px;line-height:16px}
.mrw-editing{flex:none;margin-right:.3em}
.mrw-dir,.mrw-file{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:2em;flex:0 1 auto}
.mrw-dir{color:var(--rw-faint);min-width:0;flex-shrink:1000}
.mrw-dir:not(:empty){min-width:1.5em}
.mrw-totals{display:flex;align-items:center;flex:none;gap:6px;font-size:12px;line-height:16px;color:var(--rw-muted);white-space:nowrap}
.mrw-add,.mrw-del{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:5px;font-weight:var(--mui-weight-medium)}
.mrw-add{background:var(--rw-plus);color:var(--rw-positive)}
.mrw-del{background:var(--rw-minus);color:var(--rw-negative)}
.mrw-across{margin-left:2px}
.mrw-body{display:grid;grid-template-columns:40px minmax(0,1fr);padding:22px 16px 6px 0}
.mrw-scale,.mrw-chart{position:relative;height:156px}
.mrw-scale span,.mrw-axis span{position:absolute;font-size:11px;line-height:16px;color:var(--rw-faint)}
.mrw-scale span{right:10px;margin-top:-8px}
.mrw-main{position:relative;min-width:0;border-radius:4px;outline:none;cursor:crosshair;touch-action:pan-y}
.mrw :is(.mrw-main,.mrw-scroll,button,a,pre):focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mrw-svg{position:absolute;inset:0;overflow:visible}
.mrw-stop-add{stop-color:color-mix(in srgb,var(--rw-add) var(--rw-area),transparent)}
.mrw-stop-del{stop-color:color-mix(in srgb,var(--rw-del) var(--rw-area-del),transparent)}
.mrw-grid{stroke:var(--rw-grid);stroke-width:1;stroke-dasharray:2 4}
.mrw-base,.mrw-now{stroke:var(--rw-rule);stroke-width:1}
.mrw-now{stroke-dasharray:2 3}
.mrw-line{fill:none;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round;stroke:var(--rw-add)}
.mrw-line[data-kind=del]{stroke:var(--rw-del)}
.mrw-line[data-kind=net]{stroke:var(--rw-net);stroke-width:1;stroke-dasharray:3 3}
.mrw-dot,.mrw-pin{position:absolute;pointer-events:none;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;box-shadow:0 0 0 1.5px var(--rw-paper);background:var(--rw-add)}
.mrw-dot{z-index:1}
:is(.mrw-dot,.mrw-pin)[data-kind=del]{background:var(--rw-del)}
.mrw-dot[data-kind=net]{width:5px;height:5px;margin:-2.5px 0 0 -2.5px;background:var(--rw-net)}
.mrw-dot[data-glow]{color:var(--rw-add)}
.mrw-dot[data-glow][data-kind=del]{color:var(--rw-del)}
.mrw-dot[data-glow]::after{content:"";position:absolute;inset:-4px;border-radius:50%;background:currentColor;opacity:0;animation:mrw-glow 1.6s ease-out infinite}
.mrw-dot[data-kind=del]::after{animation-delay:.4s}
.mrw-pin{bottom:-2.5px;width:5px;height:5px;margin:0 0 0 -2.5px;box-shadow:0 0 0 2px var(--rw-paper);animation:mrw-fade 200ms ease both}
.mrw-pin[data-kind=bin]{background:var(--rw-faint)}
.mrw-axis{position:relative;height:24px}
.mrw-axis span{top:6px;transform:translateX(-50%)}
.mrw-axis [data-edge=start]{transform:none}
.mrw-axis [data-edge=end]{transform:translateX(-100%)}
.mrw-guide{position:absolute;top:0;bottom:24px;width:0;margin-left:-.5px;border-left:1px solid var(--rw-rule);pointer-events:none;transition:left 90ms ease-out}
.mrw-tip{position:absolute;top:-10px;z-index:3;width:236px;max-width:calc(100cqw - 16px);padding:8px 10px 10px;border-radius:10px;background:var(--rw-pop);box-shadow:var(--rw-shadow);pointer-events:none;opacity:0;transform:scale(.98);transform-origin:center top;transition:left 90ms ease-out,opacity 140ms ease,transform 180ms var(--mui-ease-out)}
.mrw-tip[data-open]{opacity:1;transform:none}
.mrw-tip-head{display:flex;align-items:baseline;gap:8px;font-size:12px;line-height:18px}
.mrw-tip-path{flex:1;font-weight:var(--mui-weight-medium)}
.mrw-tip-time{flex:none;color:var(--rw-muted)}
.mrw-tip-rows{display:grid;gap:4px;margin-top:6px;padding-top:6px;border-top:.5px solid var(--rw-rule-soft)}
.mrw-tip-rows>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:8px;padding-left:9px;box-shadow:inset 2px 0 0 var(--rw-add)}
.mrw-tip-rows>[data-kind=del]{box-shadow:inset 2px 0 0 var(--rw-del)}
.mrw-tip-rows dt,.mrw-tip-note{font-size:12px;line-height:18px;color:var(--rw-muted)}
.mrw-tip-rows dd{display:contents}
.mrw-tip-rows dd b{grid-row:2;font-size:13px;line-height:18px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mrw-tip-rows dd span{grid-area:2 / 2;font-size:12px;line-height:18px;font-weight:var(--mui-weight-medium);color:var(--rw-positive)}
.mrw-tip-rows [data-kind=del] dd span{color:var(--rw-negative)}
.mrw-tip-note{margin-top:8px;font-size:11.5px;line-height:16px}
.mrw-diff{display:grid;margin-top:8px;overflow:hidden;border-radius:5px;background:var(--mui-wash);box-shadow:inset 0 0 0 .5px var(--rw-rule-soft);font-size:10.5px;line-height:18px;font-family:var(--rw-mono);color:var(--rw-muted)}
.mrw-diff code{display:block;overflow:hidden;padding-right:8px;font:inherit;white-space:pre;text-overflow:ellipsis}
.mrw-diff code span{display:inline-block;width:18px;text-align:center;color:var(--rw-faint)}
.mrw-diff code[data-kind=add]{background:var(--rw-plus);color:var(--mui-text)}
.mrw-diff code[data-kind=del]{background:var(--rw-minus);color:var(--mui-text)}
.mrw-diff code[data-kind=add] span{color:var(--rw-positive)}
.mrw-diff code[data-kind=del] span{color:var(--rw-negative)}
.mrw-files{position:relative;margin:2px 8px 8px}
.mrw-scroll{position:relative;max-height:calc(var(--rw-h)*var(--rw-rows));overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:inherit}
.mrw-scroll[data-more]{mask:linear-gradient(#000 calc(100% - 20px),transparent);padding-bottom:12px;max-height:calc(var(--rw-h)*var(--rw-rows) - 4px)}
.mrw-files ul{position:relative;display:grid;grid-auto-rows:var(--rw-h);min-height:calc(var(--rw-h)*var(--rw-rows));list-style:none}
.mrw-current{position:absolute;inset:0 0 auto;height:var(--rw-h);border-radius:7px;background:var(--mui-wash);transition:transform 420ms var(--mui-ease-out);animation:mrw-fade 300ms ease both}
.mrw-row{display:grid;grid-template-columns:16px minmax(0,.9fr) minmax(0,1fr) var(--rw-count);align-items:center;column-gap:8px;padding:0 8px;border-radius:7px;transition:opacity 200ms}
.mrw-row[data-in]{animation:mrw-rise 520ms var(--mui-ease-out) both}
.mrw-files[data-hover] .mrw-row[data-in]:not([data-on]){opacity:.4}
.mrw-glyph{display:block;margin:1px;color:var(--rw-blue)}
.mrw-glyph[data-type=image]{color:var(--rw-pink)}
.mrw-glyph[data-type=sheet]{color:var(--rw-add)}
.mrw-path{font-size:12.5px;line-height:18px}
.mrw-track{display:flex;align-items:center;height:100%;min-width:0}
.mrw-bar{display:flex;gap:2px;height:6px;min-width:6px;transition:width 600ms var(--mui-ease-out);animation:mrw-grow 700ms var(--mui-ease-out) both;transform-origin:left center}
.mrw-edit{display:flex;min-width:3px;overflow:hidden;border-radius:2px;transition:flex-grow 600ms var(--mui-ease-out),opacity 200ms ease;animation:mrw-piece 600ms var(--mui-ease-out) both}
.mrw-piece{display:block;min-width:1px;height:100%;background:color-mix(in srgb,var(--rw-add) 75%,transparent)}
.mrw-piece[data-kind=del]{background:color-mix(in srgb,var(--rw-del) 75%,transparent)}
.mrw-piece[data-kind=bin]{flex:none;width:6px;border-radius:2px;background:var(--rw-faint);animation:mrw-fade 400ms ease both}
.mrw-row[data-on] .mrw-bar:has([data-on])>:not([data-on]){opacity:.3}
.mrw-count{display:flex;justify-content:flex-end;gap:6px;font-size:12px;line-height:16px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mrw-count [data-kind=add]{color:var(--rw-positive)}
.mrw-count [data-kind=del]{color:var(--rw-negative)}
.mrw-count [data-kind][data-zero]{color:var(--rw-faint)}
.mrw-bin{color:var(--rw-muted);font-weight:var(--mui-weight-regular)}
.mrw-brief{display:none}
.mrw-foot{display:flex;align-items:center;gap:16px;padding:6px 16px 14px;font-size:12px;line-height:16px;color:var(--rw-muted)}
.mrw-key{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.mrw-key::before{content:"";width:12px;height:2px;border-radius:1px;background:var(--rw-add)}
.mrw-key[data-kind=del]::before{background:var(--rw-del)}
.mrw-key[data-kind=net]::before{height:0;border-top:1px dashed var(--rw-net);background:none}
.mrw-key b{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
@keyframes mrw-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mrw-glow{from{opacity:.35;transform:scale(.4)}to{opacity:0;transform:scale(1.3)}}
@keyframes mrw-rise{from{opacity:0;transform:translateY(6px);filter:blur(3px)}}
@keyframes mrw-grow{from{transform:scaleX(0)}}
@keyframes mrw-piece{from{flex-grow:0;opacity:0}}
@keyframes mrw-fade{from{opacity:0}}
.mrw-evidence{display:grid;gap:10px;padding:12px 16px 16px;font-size:12.5px;line-height:18px;overflow-wrap:anywhere}
.mrw-foot+.mrw-evidence{border-top:1px solid var(--rw-rule-soft)}
.mrw-toolbar,.mrw-result{display:flex;align-items:center;gap:8px;color:var(--mui-muted);font-size:12px}
.mrw-toolbar h3{margin-right:auto;color:var(--mui-text)}
.mrw-evidence :is(button,a){display:inline-flex;align-items:center;justify-content:center;border:none;background:none;border-radius:6px;min-height:26px;padding:2px 6px;color:var(--mui-text);font:inherit;font-size:12px;cursor:pointer;text-decoration:none;transition:background 140ms ease}
.mrw-evidence :is(button,a):hover{background:var(--mui-fill)}
.mrw-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-block:1px solid var(--rw-rule-soft);padding-block:12px}
.mrw-pair>div{display:grid;grid-template-rows:18px 16px 20px 1fr;gap:5px;align-items:start;justify-items:start;min-width:0;color:var(--mui-muted)}
.mrw-pair>div:first-child{padding-right:12px}
.mrw-pair>div+div{padding-left:12px;border-left:1px solid var(--rw-rule-soft)}
.mrw-pair :is(button,a){grid-row:5;margin-left:-6px}
.mrw-version,.mrw-pair time{display:block;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mrw-version{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mrw-pair time{font-size:11px;line-height:16px}
.mrw-notice,.mrw-transition{border-radius:6px;background:var(--mui-wash);padding:6px 8px}
.mrw-result{display:block}
.mrw-result>div>button{margin-left:-6px}
.mrw-changes{animation:mrw-rise 240ms var(--mui-ease-out) both}
.mrw-changes .mrw-diff{max-height:240px;overflow:auto;grid-template-columns:minmax(max-content,1fr);font-size:12px;line-height:20px;color:var(--mui-muted)}
.mrw-changes .mrw-diff code{overflow:visible}
@container mrw (max-width:440px){
.mrw-path .mrw-dir,.mrw-count .mrw-full,.mrw-across{display:none}
.mrw-row{grid-template-columns:16px minmax(0,1fr) minmax(0,.7fr) 7ch}
.mrw-count .mrw-brief{display:inline}
.mrw-head{flex-wrap:wrap}
.mrw-totals{order:3;width:100%;padding-left:26px}
.mrw-foot{gap:12px}
}
@media(prefers-reduced-motion:reduce){.mrw *,.mrw ::before,.mrw ::after{animation:none!important;transition:none!important}}
`;
