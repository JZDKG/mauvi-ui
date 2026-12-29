import{r as m,a as k,j as e,C as y}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const v={switcherAria:"Empty state preset",switcherNoTasks:"No tasks",switcherNoResults:"No results",switcherError:"Error",noTasksTitle:"No active tasks",noTasksDesc:"The queue is clear. Assign a task and an available executor will pick it up right away.",noTasksAction:"New task",noResultsTitle:"No matching results",noResultsDesc:"Try a different keyword or broaden your active filters.",noResultsAction:"Clear filters",errorTitle:"Connection interrupted",errorDesc:"Lost connection to the local executor daemon. Your workspace state is safe.",errorAction:"Reconnect"},s=i=>({animationDelay:`${i}ms`});function g({variant:i}){const t={fill:"none",strokeLinecap:"round",strokeLinejoin:"round",pathLength:100};return e.jsxs("svg",{className:"mui-es-art",viewBox:"0 0 120 96",width:"132",height:"106","aria-hidden":!0,children:[e.jsx("circle",{cx:"60",cy:"48",r:"40",className:`mui-es-halo mui-es-halo-${i}`}),i==="no-tasks"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("circle",{cx:"60",cy:"30",r:"12",className:"mui-es-draw",style:s(0),...t}),e.jsx("path",{d:"M54 30h12",className:"mui-es-draw mui-es-faint",style:s(250),...t}),e.jsx("path",{d:"M26 52h17l6 9h22l6-9h17v24a7 7 0 0 1-7 7H33a7 7 0 0 1-7-7Z",className:"mui-es-draw",style:s(120),...t}),e.jsx("path",{d:"M26 52v-4a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7v4",className:"mui-es-draw mui-es-faint",style:s(320),...t}),e.jsx("circle",{cx:"60",cy:"30",r:"2.4",fill:"var(--mui-blue)",stroke:"none",className:"mui-es-pop",style:s(550)})]}),i==="no-results"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("circle",{cx:"52",cy:"42",r:"23",strokeDasharray:"5 6",className:"mui-es-dashed",style:s(0),...t}),e.jsx("path",{d:"M69 59 88 78",strokeWidth:"3.2",className:"mui-es-draw",style:s(200),...t}),e.jsx("path",{d:"M44 42h16M52 34v16",className:"mui-es-draw mui-es-faint",style:s(350),...t}),e.jsx("path",{d:"M92 24v10M87 29h10",stroke:"var(--mui-purple)",className:"mui-es-draw",style:s(500),...t}),e.jsx("circle",{cx:"28",cy:"72",r:"2.2",fill:"var(--mui-purple)",stroke:"none",className:"mui-es-pop",style:s(600)})]}),i==="error"&&e.jsxs("g",{stroke:"var(--mui-icon)",strokeWidth:"2",children:[e.jsx("path",{d:"M60 18 88 66a5 5 0 0 1-4.4 7.5H36.4A5 5 0 0 1 32 66Z",className:"mui-es-draw",style:s(0),...t}),e.jsx("path",{d:"M60 40v14",stroke:"var(--mui-amber)",strokeWidth:"3",className:"mui-es-draw",style:s(300),...t}),e.jsx("circle",{cx:"60",cy:"62",r:"2.6",fill:"var(--mui-amber)",stroke:"none",className:"mui-es-pop",style:s(550)}),e.jsx("path",{d:"M24 86h22M74 86h22",className:"mui-es-draw mui-es-faint",style:s(420),...t}),e.jsx("path",{d:"M52 82l5 8M68 82l-5 8",stroke:"var(--mui-red)",className:"mui-es-draw",style:s(520),...t})]})]})}function T({variant:i="no-tasks",title:t,desc:d,actionLabel:p,onAction:h,showSwitcher:x=!1,labels:u}){const r=m.useMemo(()=>k(v,u),[u]),[a,c]=m.useState(i);m.useEffect(()=>c(i),[i]);const f={"no-tasks":{title:r.noTasksTitle,desc:r.noTasksDesc,action:r.noTasksAction},"no-results":{title:r.noResultsTitle,desc:r.noResultsDesc,action:r.noResultsAction},error:{title:r.errorTitle,desc:r.errorDesc,action:r.errorAction}},b=[{key:"no-tasks",label:r.switcherNoTasks},{key:"no-results",label:r.switcherNoResults},{key:"error",label:r.switcherError}],n=f[a],l=p??n.action;return e.jsxs("div",{className:"mui-anim mui-es",children:[e.jsx(y,{name:"EmptyState",css:w}),x&&e.jsx("div",{className:"mui-es-seg",role:"group","aria-label":r.switcherAria,children:b.map(o=>e.jsx("button",{type:"button",className:`mui-es-seg-btn${a===o.key?" active":""}`,"aria-pressed":a===o.key,onClick:()=>c(o.key),children:o.label},o.key))}),e.jsxs("div",{className:"mui-es-content",children:[e.jsx("div",{className:"mui-es-frame","aria-hidden":"true",children:e.jsx(g,{variant:a})}),e.jsx("h3",{className:"mui-es-title",children:t??n.title}),e.jsx("p",{className:"mui-es-desc",children:d??n.desc}),l.trim()!==""&&e.jsx("button",{type:"button",className:"mui-es-action",onClick:h,children:l})]},a)]})}const w=`
.mui-es{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:28px 24px 32px;font:13.5px/1.55 var(--mui-font);color:var(--mui-text);text-align:center;animation:mui-es-in .2s ease-out both}
@keyframes mui-es-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mui-es-seg{display:inline-flex;padding:3px;margin-bottom:12px;border:1px solid var(--mui-border);border-radius:9px;background:var(--mui-surface)}
.mui-es-seg-btn{min-height:26px;padding:0 13px;border:0;border-radius:6px;background:none;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:background-color .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-es-seg-btn:hover{color:var(--mui-text)}
.mui-es-seg-btn:active{transform:scale(.97)}
.mui-es-seg-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-es-seg-btn.active{background:var(--mui-bg);color:var(--mui-text);font-weight:600;box-shadow:var(--mui-shadow-sm)}
.mui-es-content{animation:mui-es-content-in .22s ease-out both}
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
  .mui-es-halo{animation:mui-es-halo-in .35s ease-out both}
  .mui-es-draw{animation:mui-es-stroke .7s ease-out both}
  .mui-es-dashed{animation:mui-es-pop-in .4s ease-out both}
  .mui-es-pop{animation:mui-es-pop-in .28s ease-out both}
}
@keyframes mui-es-halo-in{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
@keyframes mui-es-stroke{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
@keyframes mui-es-pop-in{from{opacity:0}to{opacity:1}}
.mui-es-title{margin:12px 0 0;font-size:15px;font-weight:600;letter-spacing:-.01em;color:var(--mui-text)}
.mui-es-desc{max-width:340px;margin:6px auto 0;font-size:13px;line-height:1.55;color:var(--mui-muted)}
.mui-es-action{display:inline-flex;align-items:center;justify-content:center;min-height:34px;margin-top:16px;padding:0 18px;border:1px solid var(--mui-primary);border-radius:8px;background:var(--mui-primary);font:13px var(--mui-font);font-weight:600;color:var(--mui-primary-text);cursor:pointer;transition:background-color .15s ease-out,border-color .15s ease-out,transform .15s ease-out}
.mui-es-action:hover{background:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg));border-color:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg))}
.mui-es-action:active{transform:scale(.97)}
.mui-es-action:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-es,.mui-es-content{animation:none!important}
  .mui-es-seg-btn,.mui-es-action{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out!important}
  .mui-es-seg-btn:active,.mui-es-action:active{transform:none}
}
`;export{T as EmptyState};
