import{j as e,r as d,c as b,C as y}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";function w({title:s,text:i,action:o,icon:a=C,bare:n,tall:l,className:m,...t}){return e.jsxs(e.Fragment,{children:[e.jsx("style",{href:"mauvi-empty-state-clean",precedence:"default",children:T}),e.jsxs("div",{className:["mui-estc",m].filter(Boolean).join(" "),"data-bare":n||void 0,"data-tall":l||void 0,...t,children:[a!=null&&a!==!1&&e.jsx("span",{className:"mui-estc__icon","aria-hidden":"true",children:e.jsx(N,{icon:a})}),e.jsx("p",{className:"mui-estc__title",children:s}),i!=null&&i!==!1&&e.jsx("p",{className:"mui-estc__text",children:i}),o!=null&&o!==!1&&e.jsx("div",{className:"mui-estc__action",children:o})]})]})}const j=s=>Array.isArray(s)&&s.length>0&&s.every(i=>Array.isArray(i)&&typeof i[0]=="string");function N({icon:s}){return j(s)?e.jsx("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:s.map(([i,{key:o,...a}],n)=>d.createElement(i,{...a,key:String(o??n),..."strokeWidth"in a?{strokeWidth:_}:null}))}):e.jsx(e.Fragment,{children:s})}const _=1.9,h={stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.5"},C=[["path",{d:"M8 17H16",...h}],["path",{d:"M8 13H12",...h}],["path",{d:"M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",...h}]],T=`
/* Colors as variables – override them on .mui-estc (see Theming in the docs) */
.mui-estc {
  --mui-estc-title:var(--mui-strong);
  --mui-estc-text:var(--mui-faint);
  --mui-estc-icon:var(--mui-icon);
  --mui-estc-tile:var(--mui-fill);
  --mui-estc-frame:var(--mui-wash-soft);
  --mui-estc-line:var(--mui-line);

  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  padding: 48px 24px 52px;
  border-radius: calc(10px + 2px);
  background: var(--mui-estc-frame);
  box-shadow: inset 0 0 0 0.5px var(--mui-estc-line);
  font-family: var(--mui-font);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
  -webkit-font-smoothing: antialiased;
}
/* bare: no frame – the panel or page around it is the frame */
.mui-estc[data-bare] {
  padding: 0;
  background: none;
  box-shadow: none;
}
/* tall: fills its parent's height, the content in the middle */
.mui-estc[data-tall] {
  justify-content: center;
  min-height: 100%;
}

.mui-estc__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: var(--mui-estc-tile);
  color: var(--mui-estc-icon);
}
.mui-estc__icon > svg,
.mui-estc__icon > img {
  display: block;
  width: 18px;
  height: 18px;
}
.mui-estc__title {
  max-width: 100%;
  margin: 0;
  font-weight: var(--mui-weight-medium);
  color: var(--mui-estc-title);
  overflow-wrap: anywhere;
}
.mui-estc__icon + .mui-estc__title { margin-top: 16px; }
.mui-estc__text {
  max-width: 430px;
  margin: 4px 0 0;
  color: var(--mui-estc-text);
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.mui-estc__action {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
}

/* Small screens: a tighter frame */
@media (max-width: 560px) {
  .mui-estc:not([data-bare]) {
    padding: 36px 18px 40px;
  }
}
`;function M({width:s="100%",height:i=12,radius:o,line:a,className:n,style:l,...m}){const t=e.jsx("span",{...a?{}:m,className:["mui-sklc",a?null:n].filter(Boolean).join(" "),style:{width:s,height:i,borderRadius:o,...a?null:l},"aria-hidden":"true"});return e.jsxs(e.Fragment,{children:[e.jsx("style",{href:"mauvi-skeleton-clean",precedence:"default",children:v}),a?e.jsx("span",{...m,className:["mui-sklc__line",n].filter(Boolean).join(" "),style:{height:a===!0?"1lh":a,...l},"aria-hidden":"true",children:t}):t]})}function W({label:s="Loading",className:i,children:o,...a}){return e.jsxs("div",{...a,className:["mui-sklc-loading",i].filter(Boolean).join(" "),role:"status","aria-busy":"true","aria-label":s,children:[e.jsx("style",{href:"mauvi-skeleton-clean",precedence:"default",children:v}),o??e.jsx(M,{line:!0})]})}const v=`
/* Colors and motion as variables – override them on .mui-sklc (see Theming in the docs) */
.mui-sklc {
  --mui-sklc-fill: var(--mui-fill);
  --mui-sklc-sheen: rgba(255, 255, 255, 0.7);
  --mui-sklc-speed: 1.6s;
  --mui-sklc-ease: var(--mui-ease-out);

  position: relative;
  display: block;
  flex: none;
  box-sizing: border-box;
  max-width: 100%;
  overflow: hidden;
  border-radius: 6px;
  background: var(--mui-sklc-fill);
}
/* The sheen: every skeleton sweeps at the same time, so a whole list breathes as one */
.mui-sklc::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, var(--mui-sklc-sheen), transparent);
  translate: -100% 0;
  animation: mui-sklc-sweep var(--mui-sklc-speed) var(--mui-sklc-ease) infinite;
}
@keyframes mui-sklc-sweep { 60%, 100% { translate: 100% 0; } }

/* line: a box one text line tall, the shape centered in it */
.mui-sklc__line { display: flex; align-items: center; min-width: 0; max-width: 100%; }

/* The wrapper fades in a beat late – a load under 150ms never shows the skeletons at all */
.mui-sklc-loading { --mui-sklc-delay: 150ms; animation: mui-sklc-in 300ms ease var(--mui-sklc-delay) both; }
@keyframes mui-sklc-in { from { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .mui-sklc::after { display: none; }
  .mui-sklc-loading { animation: none; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mui-sklc {
  --mui-sklc-sheen: rgba(255, 255, 255, 0.06);
}
`,A={switcherAria:"Empty state preset",switcherNoTasks:"No tasks",switcherNoResults:"No results",switcherError:"Error",noTasksTitle:"No active tasks",noTasksDesc:"The queue is clear. Assign a task and an available executor will pick it up right away.",noTasksAction:"New task",noResultsTitle:"No matching results",noResultsDesc:"Try a different keyword or broaden your active filters.",noResultsAction:"Clear filters",errorTitle:"Connection interrupted",errorDesc:"Lost connection to the local executor daemon. Your workspace state is safe.",errorAction:"Reconnect"},r=s=>({animationDelay:`${s}ms`});function E({variant:s}){const i={fill:"none",strokeLinecap:"round",strokeLinejoin:"round",pathLength:100};return e.jsxs("svg",{className:"mui-es-art",viewBox:"0 0 120 96",width:"132",height:"106","aria-hidden":!0,children:[e.jsx("circle",{cx:"60",cy:"48",r:"40",className:`mui-es-halo mui-es-halo-${s}`}),s==="no-tasks"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("circle",{cx:"60",cy:"30",r:"12",className:"mui-es-draw",style:r(0),...i}),e.jsx("path",{d:"M54 30h12",className:"mui-es-draw mui-es-faint",style:r(250),...i}),e.jsx("path",{d:"M26 52h17l6 9h22l6-9h17v24a7 7 0 0 1-7 7H33a7 7 0 0 1-7-7Z",className:"mui-es-draw",style:r(120),...i}),e.jsx("path",{d:"M26 52v-4a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7v4",className:"mui-es-draw mui-es-faint",style:r(320),...i}),e.jsx("circle",{cx:"60",cy:"30",r:"2.4",fill:"var(--mui-blue)",stroke:"none",className:"mui-es-pop",style:r(550)})]}),s==="no-results"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("circle",{cx:"52",cy:"42",r:"23",strokeDasharray:"5 6",className:"mui-es-dashed",style:r(0),...i}),e.jsx("path",{d:"M69 59 88 78",strokeWidth:"3.2",className:"mui-es-draw",style:r(200),...i}),e.jsx("path",{d:"M44 42h16M52 34v16",className:"mui-es-draw mui-es-faint",style:r(350),...i}),e.jsx("path",{d:"M92 24v10M87 29h10",stroke:"var(--mui-purple)",className:"mui-es-draw",style:r(500),...i}),e.jsx("circle",{cx:"28",cy:"72",r:"2.2",fill:"var(--mui-purple)",stroke:"none",className:"mui-es-pop",style:r(600)})]}),s==="error"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("path",{d:"M60 18 88 66a5 5 0 0 1-4.4 7.5H36.4A5 5 0 0 1 32 66Z",className:"mui-es-draw",style:r(0),...i}),e.jsx("path",{d:"M60 40v14",stroke:"var(--mui-amber)",strokeWidth:"3",className:"mui-es-draw",style:r(300),...i}),e.jsx("circle",{cx:"60",cy:"62",r:"2.6",fill:"var(--mui-amber)",stroke:"none",className:"mui-es-pop",style:r(550)}),e.jsx("path",{d:"M24 86h22M74 86h22",className:"mui-es-draw mui-es-faint",style:r(420),...i}),e.jsx("path",{d:"M52 82l5 8M68 82l-5 8",stroke:"var(--mui-red)",className:"mui-es-draw",style:r(520),...i})]})]})}function B(s){if(s.variant==="panel"){const{variant:i,detail:o,...a}=s;return e.jsx(w,{...a,text:o})}return e.jsx(L,{...s})}function L({variant:s="no-tasks",title:i,desc:o,actionLabel:a,onAction:n,showSwitcher:l=!1,labels:m}){const t=d.useMemo(()=>b(A,m),[m]),[u,x]=d.useState(s);d.useEffect(()=>x(s),[s]);const k={"no-tasks":{title:t.noTasksTitle,desc:t.noTasksDesc,action:t.noTasksAction},"no-results":{title:t.noResultsTitle,desc:t.noResultsDesc,action:t.noResultsAction},error:{title:t.errorTitle,desc:t.errorDesc,action:t.errorAction}},g=[{key:"no-tasks",label:t.switcherNoTasks},{key:"no-results",label:t.switcherNoResults},{key:"error",label:t.switcherError}],p=k[u],f=a??p.action;return e.jsxs("div",{className:"mui-anim mui-es",children:[e.jsx(y,{name:"EmptyState",css:R}),l&&e.jsx("div",{className:"mui-es-seg",role:"group","aria-label":t.switcherAria,children:g.map(c=>e.jsx("button",{type:"button",className:`mui-es-seg-btn${u===c.key?" active":""}`,"aria-pressed":u===c.key,onClick:()=>x(c.key),children:c.label},c.key))}),e.jsxs("div",{className:"mui-es-content",children:[e.jsx("div",{className:"mui-es-frame","aria-hidden":"true",children:e.jsx(E,{variant:u})}),e.jsx("h3",{className:"mui-es-title",children:i??p.title}),e.jsx("p",{className:"mui-es-desc",children:o??p.desc}),f.trim()!==""&&e.jsx("button",{type:"button",className:"mui-es-action",onClick:n,children:f})]},u)]})}const R=`
.mui-es{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:28px 24px 32px;font:13.5px/1.55 var(--mui-font);color:var(--mui-text);text-align:center;animation:mui-es-in var(--mui-dur-base) var(--mui-ease-out) both}
@keyframes mui-es-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mui-es-seg{display:inline-flex;padding:3px;margin-bottom:12px;border:1px solid var(--mui-border);border-radius:9px;background:var(--mui-surface)}
.mui-es-seg-btn{min-height:26px;padding:0 13px;border:0;border-radius:6px;background:none;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-es-seg-btn:hover{color:var(--mui-text)}
.mui-es-seg-btn:active{transform:scale(.97)}
.mui-es-seg-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-es-seg-btn.active{background:var(--mui-bg);color:var(--mui-text);font-weight:var(--mui-weight-medium);box-shadow:var(--mui-shadow-sm)}
.mui-es-content{animation:mui-es-content-in var(--mui-dur-base) var(--mui-ease-out) both}
@keyframes mui-es-content-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.mui-es-frame{display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;border-radius:14px;background:var(--mui-surface);border:1px solid color-mix(in srgb,var(--mui-border) 70%,transparent);margin-bottom:4px}
.mui-es-art{display:block;margin:0 auto}
.mui-es-halo{stroke:none;transform-origin:60px 48px}
.mui-es-halo-no-tasks{fill:var(--mui-blue-soft)}
.mui-es-halo-no-results{fill:var(--mui-purple-soft)}
.mui-es-halo-error{fill:var(--mui-amber-soft)}
.mui-es-draw{stroke-dasharray:100;stroke-dashoffset:0}
.mui-es-dashed,.mui-es-pop{opacity:1}
.mui-es-faint{stroke:var(--mui-faint)}
@media (prefers-reduced-motion: no-preference){
  .mui-es-halo{animation:mui-es-halo-in .35s var(--mui-ease-out) both}
  .mui-es-draw{animation:mui-es-stroke .7s var(--mui-ease-out) both}
  .mui-es-dashed{animation:mui-es-pop-in var(--mui-dur-slower) var(--mui-ease-out) both}
  .mui-es-pop{animation:mui-es-pop-in var(--mui-dur-slow) var(--mui-ease-out) both}
}
@keyframes mui-es-halo-in{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
@keyframes mui-es-stroke{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes mui-es-pop-in{from{opacity:0}to{opacity:1}}
.mui-es-title{margin:12px 0 0;font-size:15px;font-weight:var(--mui-weight-medium);letter-spacing:-.01em;color:var(--mui-text)}
.mui-es-desc{max-width:340px;margin:6px auto 0;font-size:13px;line-height:1.55;color:var(--mui-muted)}
.mui-es-action{display:inline-flex;align-items:center;justify-content:center;min-height:34px;margin-top:16px;padding:0 18px;border:1px solid var(--mui-primary);border-radius:8px;background:var(--mui-primary);font:13px var(--mui-font);font-weight:var(--mui-weight-medium);color:var(--mui-primary-text);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-es-action:hover{background:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg));border-color:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg))}
.mui-es-action:active{transform:scale(.97)}
.mui-es-action:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-es,.mui-es-content{animation:none!important}
  .mui-es-seg-btn,.mui-es-action{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-es-seg-btn:active,.mui-es-action:active{transform:none}
}
`;export{B as EmptyState,W as LoadingState,M as Skeleton};
