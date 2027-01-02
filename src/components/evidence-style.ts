export const evidenceStyle=`
.mef {
 --ef-card:var(--mui-panel);--ef-btn:var(--ef-card);--ef-num:var(--mui-muted);--ef-muted:var(--mui-muted);
 --ef-code:var(--mui-text);--ef-add:var(--mui-green-text);--ef-del:var(--mui-red);
 --ef-add-bg:color-mix(in srgb,#5fc88a 6%,transparent);--ef-del-bg:color-mix(in srgb,#f04438 5%,transparent);
 --ef-kw:#a3275a;--ef-fn:#863797;--ef-flag:#e8b000;--ef-edge:#f28a2e;--ef-warn:#864600;
 --ef-primary:var(--mui-text);--ef-on:#fcfcfc;--ef-line:var(--mui-fill);
 --ef-pop:0 0 0 .5px rgba(0,0,0,.08),0 12px 28px -10px rgba(0,0,0,.18),0 1px 2px rgba(0,0,0,.05);
 --ef-hover:0 0 0 .5px rgba(0,0,0,.08),0 1px 1px -1px rgba(0,0,0,.12),0 2px 4px rgba(0,0,0,.05);
 width:100%;min-width:0;container:mef / inline-size;background:var(--ef-card);border-radius:12px;box-shadow:var(--mui-shadow-card);
 text-align:left;color:var(--mui-muted);font:var(--mui-weight-regular) 13px/20px var(--mui-reference-font);-webkit-font-smoothing:antialiased
}
[data-agent-tones=reference] .mef{--ef-num:var(--mui-faint);--ef-muted:var(--mui-faint);--ef-kw:color(display-p3 .843 .298 .507);--ef-fn:color(display-p3 .587 .29 .667);--ef-del:#c4320a;--ef-warn:#b25e00}
:where(.dark,[data-theme=dark]) .mef{
 --ef-card:#1c1c1f;--ef-btn:#26262a;--ef-line:rgba(255,255,255,.08);--ef-code:rgba(255,255,255,.88);
 --ef-add-bg:color-mix(in srgb,#7dcf9f 7%,transparent);--ef-del-bg:color-mix(in srgb,#ff6b5f 7%,transparent);
 --ef-kw:color(display-p3 .98 .52 .68);--ef-fn:color(display-p3 .78 .56 .88);--ef-flag:#f2a15c;--ef-edge:#f2a15c;--ef-warn:#ffc88a;
 --ef-primary:rgba(255,255,255,.92);--ef-on:#111113;--ef-pop:0 0 0 .5px rgba(255,255,255,.12),0 12px 28px -10px rgba(0,0,0,.6);
 --ef-hover:0 0 0 .5px rgba(255,255,255,.16),0 1px 3px rgba(0,0,0,.5)
}
:where(.dark,[data-theme=dark]) [data-agent-tones=reference] .mef{--ef-muted:rgba(255,255,255,.45);--ef-num:rgba(255,255,255,.42);--ef-kw:color(display-p3 .98 .52 .68);--ef-fn:color(display-p3 .78 .56 .88);--ef-warn:#ffc88a;--ef-del:#ff8a7a}
:where(.mef) :is(button,textarea,select){appearance:none;border:0;margin:0;padding:0;background:none;font:inherit;color:inherit;letter-spacing:inherit;text-align:inherit}
.mef button{cursor:pointer}
.mef button:disabled{cursor:default;opacity:.45}
.mef :is(button,textarea,select,mark,.mef-diff):focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mef :where(h3,p){margin:0}
.mef-detail{position:relative;background:var(--ef-card)}
.mef>.mef-detail:first-of-type{border-top-left-radius:inherit;border-top-right-radius:inherit}
.mef-detail,.mef-form{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:18px 20px 20px}
.mef h3{color:var(--mui-text);font-size:15px;font-weight:var(--mui-weight-medium);line-height:22px;overflow-wrap:anywhere}
.mef-proposal{position:relative;display:grid;min-width:0;gap:16px;padding-top:2px;animation:mef-arrive 420ms var(--mui-ease-glide) 120ms backwards}
.mef-code{overflow:hidden;border-radius:10px;background:var(--ef-card);box-shadow:var(--mui-shadow-card)}
.mef-file+.mef-file,.mef-diff,.mef-actions,.mef-form{border-top:.5px solid var(--ef-line)}
.mef-file-head{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px 0 15.6px;font-size:13px;line-height:20px}
.mef-path{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--mui-text)}
.mef-dir{color:var(--ef-muted)}
.mef-count-add,.mef-count-del{flex:none;font-size:12px;font-variant-numeric:tabular-nums}
.mef-count-add,.mef-line[data-diff=add] .mef-sign{color:var(--ef-add)}
.mef-count-del,.mef-line[data-diff=del] .mef-sign{color:var(--ef-del)}
.mef-diff{padding:8px 0 2px;overflow-x:auto;font:var(--mui-weight-regular) 13px/20px var(--mui-mono);letter-spacing:normal;white-space:pre;scrollbar-width:thin}
.mef-line{display:flex;min-width:max-content;color:var(--ef-code)}
.mef-line[data-diff=add]{background:var(--ef-add-bg)}
.mef-line[data-diff=del]{background:var(--ef-del-bg)}
.mef-ln{position:relative;flex:none;min-width:calc(2ch + 23.4px);padding:0 7.8px 0 15.6px;color:var(--ef-num);text-align:right;font-variant-numeric:tabular-nums;user-select:none}
.mef-sign{position:absolute;left:4px;font-size:11px}
.mef-src{padding:0 7.8px}
.mef [data-tok=kw]{color:var(--ef-kw)}
.mef [data-tok=fn]{color:var(--ef-fn)}
.mef [data-tok=com]{color:var(--ef-num)}
.mef-flag{padding:1px;margin:0;border-radius:3px;box-decoration-break:clone;-webkit-box-decoration-break:clone;color:var(--ef-warn);cursor:help;background:color-mix(in srgb,var(--ef-flag) 16%,transparent);box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--ef-edge) 55%,transparent);transition:background-color 160ms,box-shadow 160ms}
.mef-flag:is(:hover,[data-on]){background:color-mix(in srgb,var(--ef-flag) 28%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--ef-edge) 55%,transparent)}
.mef-tip{position:absolute;z-index:6;display:grid;gap:2px;width:min(300px,100% - 20px);padding:10px 12px;border-radius:10px;background:var(--ef-card);box-shadow:var(--ef-pop);pointer-events:none;transform-origin:var(--x,50%) top;animation:mef-note 200ms var(--mui-ease-glide) both;overflow-wrap:anywhere}
.mef-tip-head{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:var(--mui-weight-medium);line-height:16px;letter-spacing:.5px;text-transform:uppercase;color:var(--ef-warn)}
:where(.dark,[data-theme=dark]) .mef-tip-head{color:#ffb35c}
.mef-tip-head svg{width:12px;height:12px}
.mef-tip p{color:var(--mui-text);text-wrap:pretty}
.mef-tip-source{justify-self:start;margin-top:4px;padding:0 6px;border-radius:5px;background:var(--ef-line);font-size:12px}
.mef-actions{display:flex;position:relative;align-items:center;gap:12px;min-height:52px;padding:12px 16px;background:var(--ef-card);border-radius:0 0 12px 12px}
.mef-btns,.mef-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
.mef-btns,.mef-notice,.mef-note{animation:mef-swap 220ms var(--mui-ease-glide) both}
.mef-btn,.mef-reason{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 6px;border-radius:6px;background:var(--ef-btn);box-shadow:var(--mui-shadow-card);font-size:13px;font-weight:var(--mui-weight-medium);color:var(--mui-strong);white-space:nowrap;transition:transform 140ms,box-shadow 200ms,background-color 200ms,color 200ms,opacity 200ms}
.mef-btn>svg{color:var(--mui-icon)}
.mef-btn>span{margin-right:2px}
.mef-btn:hover:enabled{box-shadow:var(--ef-hover)}
.mef-kbd{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:4px;background:var(--ef-line);font:var(--mui-weight-medium) 10px/1 var(--mui-reference-font);color:var(--ef-muted);letter-spacing:0}
.mef-btn[data-primary]{background:var(--ef-primary);color:var(--ef-on);box-shadow:0 1px 2px rgba(0,0,0,.16)}
.mef-btn[data-primary]>svg{color:inherit}
.mef-btn[data-primary] .mef-kbd{background:rgba(255,255,255,.16);color:rgba(255,255,255,.72)}
:where(.dark,[data-theme=dark]) .mef-btn[data-primary] .mef-kbd{background:rgba(0,0,0,.1);color:rgba(0,0,0,.55)}
.mef-btn[data-primary]:hover:enabled{background:var(--mui-strong)}
.mef-why-label{margin-right:2px;font-weight:var(--mui-weight-medium);color:var(--mui-strong)}
.mef-reason{padding-right:10px;transition:transform 140ms,box-shadow 160ms,background-color 160ms,color 160ms}
.mef-reason:hover{box-shadow:inset 0 0 0 .5px color-mix(in srgb,#f04438 34%,transparent),0 1px 2px rgba(0,0,0,.05)}
.mef-cancel,.mef-plus{height:28px;padding:0 8px;border-radius:6px;font-size:12px;color:var(--ef-muted)}
.mef-plus{font-size:16px}
.mef-cancel:hover,.mef-plus:hover,.mef button.mef-ln:hover{color:var(--mui-text);background:var(--mui-wash)}
.mef-form{gap:12px;overflow-wrap:anywhere}
.mef-form :is(select,textarea){width:100%;min-width:0;display:block;box-shadow:var(--mui-shadow-card);background:var(--ef-btn);border-radius:7px;color:var(--mui-text);padding:6px 9px}
.mef-form select{appearance:auto;text-overflow:ellipsis}
.mef-form textarea{resize:vertical;min-height:68px}
.mef-note,.mef-fields{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
.mef-fields{grid-template-columns:2fr 1fr}
.mef-tools{justify-content:flex-end}
.mef-tools>span:first-child{margin-right:auto;min-width:0;font-size:12px}
.mef-tools>select{width:auto;font-size:12px}
.mef-notice{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--mui-wash);color:var(--mui-text);padding:8px 10px;border-radius:7px}
.mef [role=alert]{color:var(--mui-red)}
.mef>p{padding:12px 16px}
@keyframes mef-arrive{from{opacity:0;transform:translateY(8px)}}
@keyframes mef-note{from{opacity:0;transform:translateY(4px) scale(.96)}}
@keyframes mef-swap{from{opacity:0;transform:translateY(6px)}}
@container mef (max-width:460px){
.mef-detail,.mef-form{padding:16px 14px 18px}
.mef-fields{grid-template-columns:minmax(0,1fr)}
.mef-actions{flex-wrap:wrap;padding:10px 12px 12px}
.mef-btns{flex:1;flex-wrap:nowrap}
.mef-btns>.mef-btn{flex:1;justify-content:center;padding:0 8px}
.mef-btns .mef-btn .mef-kbd,.mef-btns>.mef-btn>svg{display:none}
.mef-btns[role=group]{flex-wrap:wrap}
.mef-reason{flex:1 1 40%;justify-content:center}
.mef-why-label{width:100%}
}
@container mef (max-width:300px){.mef-btns{flex-wrap:wrap}}
@media(prefers-reduced-motion:reduce){.mef *{transition:none!important;animation:none!important}}
`
