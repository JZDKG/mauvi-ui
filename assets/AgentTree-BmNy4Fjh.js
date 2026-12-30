import{r as h,a as S,j as a,C as $,o as A}from"./index-By9J8rpX.js";import"./react-DMLTzzU2.js";const F={statusRunning:"Running",statusDone:"Done",statusFailed:"Failed",statusWaiting:"Waiting",statusIdle:"Idle",subtotalCost:t=>`Subtotal ${t}`,toggleChildrenAria:t=>`${t} sub-agents`,collapsedCount:t=>`${t} ${t===1?"sub-agent":"sub-agents"}`,totalCost:t=>`Total ${t}`},z=["running","done","failed","waiting","idle"];function j(t){return typeof t=="number"&&Number.isFinite(t)&&t>0?t:0}function y(t){const i=j(t);return`$${i.toFixed(i>0&&i<.1?4:2)}`}function R(t){const i=new Map,c=new Map,s=new Map,f=z;let v=0;const n=(r,p)=>{const l={running:0,done:0,failed:0,waiting:0,idle:0};if(p.has(r))return{total:0,counts:l};i.has(r.id)||i.set(r.id,v++);const x=new Set(p);x.add(r);let u=j(r.cost);const m=r.children??[];for(const e of m){if(x.has(e))continue;const g=n(e,x);l[e.status]+=1;for(const b of f)l[b]+=g.counts[b];u+=g.total}const d=Number(u.toFixed(6));return c.set(r.id,d),s.set(r.id,f.map(e=>({s:e,n:l[e]})).filter(e=>e.n>0)),{total:d,counts:l}};return n(t,new Set),{order:i,totals:c,descStats:s}}function C({node:t,meta:i,collapsed:c,onToggle:s,idPrefix:f,ancestors:v,L:n,statusLabels:r,isChild:p,isLast:l}){const x=h.useRef(null),u=new Set(v);u.add(t);const m=(t.children??[]).filter(o=>!u.has(o)),d=m.length>0,e=c.has(t.id),g=i.totals.get(t.id)??j(t.cost),b=i.descStats.get(t.id)??[],N=`${f}-${t.id}`,k=()=>{var o;s(t.id),(o=x.current)==null||o.focus()};return a.jsxs("div",{className:`mui-at-node ${p?"is-child":""} ${l?"is-last":""}`,children:[a.jsx("div",{className:"mui-at-card-slot",children:a.jsxs("div",{className:"mui-at-card",style:{animationDelay:`${Math.min(i.order.get(t.id)??0,12)*40}ms`},children:[a.jsx("span",{className:`mui-at-dot status-${t.status}`,role:"img","aria-label":r[t.status]}),a.jsxs("span",{className:"mui-at-main",children:[a.jsx("span",{className:"mui-at-name",children:t.name}),t.action&&a.jsx("span",{className:"mui-at-action",children:t.action})]}),a.jsxs("span",{className:"mui-at-meta",children:[a.jsxs("span",{className:"mui-at-meta-top",children:[t.elapsedLabel&&a.jsx("span",{className:"mui-at-elapsed",children:t.elapsedLabel}),t.cost!==void 0&&a.jsx("span",{className:"mui-at-cost",children:y(t.cost)})]}),d&&g>0&&a.jsx("span",{className:"mui-at-subcost",children:n.subtotalCost(y(g))})]}),d&&a.jsx("button",{ref:x,type:"button",className:"mui-at-toggle","aria-expanded":!e,"aria-controls":N,"aria-label":n.toggleChildrenAria(t.name),onClick:()=>s(t.id),children:a.jsx(A,{size:15,className:e?"":"open"})})]})}),d&&a.jsxs(a.Fragment,{children:[a.jsx("div",{id:N,className:`mui-at-fold ${e?"closed":""}`,inert:e,children:a.jsx("div",{className:"mui-at-fold-inner",children:a.jsx("div",{className:"mui-at-children",children:m.map((o,w)=>a.jsx(C,{node:o,meta:i,collapsed:c,onToggle:s,idPrefix:f,ancestors:u,L:n,statusLabels:r,isChild:!0,isLast:w===m.length-1},o.id))})})}),a.jsx("div",{className:`mui-at-summary-fold ${e?"open":""}`,inert:!e,children:a.jsx("div",{className:"mui-at-summary-fold-inner",children:a.jsx("div",{className:"mui-at-children",children:a.jsx("div",{className:"mui-at-node is-child is-last",children:a.jsx("div",{className:"mui-at-card-slot",children:a.jsxs("button",{type:"button",className:"mui-at-summary",onClick:k,children:[n.collapsedCount(b.reduce((o,w)=>o+w.n,0)),b.map(({s:o,n:w})=>a.jsxs("span",{className:"mui-at-summary-stat",children:[a.jsx("i",{className:`mui-at-dot small status-${o}`,"aria-hidden":"true"}),r[o]," ",w]},o)),g>0&&a.jsx("span",{className:"mui-at-summary-cost",children:n.totalCost(y(g))})]})})})})})})]})]})}function E({root:t,onToggle:i,labels:c}){const s=h.useMemo(()=>S(F,c),[c]),f=h.useMemo(()=>({running:s.statusRunning,done:s.statusDone,failed:s.statusFailed,waiting:s.statusWaiting,idle:s.statusIdle}),[s]),v=h.useId(),[n,r]=h.useState(()=>new Set),p=h.useRef(n);p.current=n;const l=h.useMemo(()=>R(t),[t]),x=u=>{const m=new Set(p.current),d=!m.has(u);d?m.add(u):m.delete(u),p.current=m,r(m),i==null||i(u,d)};return a.jsxs("div",{className:"mui-anim mui-at",children:[a.jsx($,{name:"AgentTree",css:M}),a.jsx(C,{node:t,meta:l,collapsed:n,onToggle:x,idPrefix:v,ancestors:new Set,L:s,statusLabels:f})]})}const M=`
.mui-at,.mui-at *{box-sizing:border-box}
.mui-at{container:mui-at / inline-size;--mui-at-line:var(--mui-border-strong);font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-at-node{position:relative}
/*
  精确整数连接线几何：
  - 父卡片 border(1px) + padding-left(14px) + 状态点(8px/2) = 19.00px（中心 X）
  - 子容器 margin-left: 32px，主干宽 2px，left: -14px → 父级坐标 18..20px，中心严格等于 19.00px
  - 横枝 width: 14px → 右端严格贴合子卡片外左边框 (32.00px)，任意嵌套层级零偏移、零缝隙
*/
.mui-at-children{margin-left:32px}
.mui-at-node.is-child{padding-top:8px}
.mui-at-card-slot{position:relative}
/* 非末子级：单条无断口竖直主干贯通整行与所有后代 */
.mui-at-node.is-child:not(.is-last)::after{content:"";position:absolute;left:-14px;top:0;bottom:0;width:2px;background:var(--mui-at-line);pointer-events:none}
/* 非末子级肘弯：自 calc(50% - 10px) 切线分出，避免与主干竖线叠画双线或产生缺口 */
.mui-at-node.is-child:not(.is-last)>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:calc(50% - 10px);width:14px;height:11px;border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 末子级（含折叠摘要行）：单条连续圆角 L 形肘弯直达卡片高度 50%，下方绝不过冲 */
.mui-at-node.is-child.is-last>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:-8px;width:14px;height:calc(50% + 9px);border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 卡片仅淡入避免入场时边框与连接线分离 */
.mui-at-card{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-at-in .26s ease-out both;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-at:has(.mui-at-toggle) .mui-at-card{display:grid;grid-template-columns:8px minmax(0,1fr) auto 26px}
@container mui-at (max-width:420px){
  .mui-at:has(.mui-at-toggle) .mui-at-card{grid-template-columns:8px minmax(0,1fr) 26px;row-gap:3px}
  .mui-at-meta{grid-row:2;grid-column:2/-1}
  .mui-at-toggle{grid-row:1;grid-column:3}
}
.mui-at-card:hover{border-color:var(--mui-border-strong)}
@keyframes mui-at-in{from{opacity:0}to{opacity:1}}
.mui-at-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--mui-faint)}
.mui-at-dot.small{width:6px;height:6px}
.mui-at-dot.status-running{background:var(--mui-blue);animation:mui-at-breath 1.6s ease-in-out infinite}
.mui-at-dot.status-done{background:var(--mui-green)}
.mui-at-dot.status-failed{background:var(--mui-red)}
.mui-at-dot.status-waiting{background:var(--mui-amber)}
@keyframes mui-at-breath{0%,100%{box-shadow:0 0 0 0 var(--mui-blue-soft);opacity:1}50%{box-shadow:0 0 0 5px var(--mui-blue-soft);opacity:.75}}
.mui-at-main{display:flex;align-items:baseline;gap:9px;flex:1;min-width:0;overflow:hidden}
.mui-at-name{flex:0 1 auto;min-width:0;max-width:100%;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-at-action{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-at-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.mui-at-meta-top{display:flex;gap:10px;font-family:var(--mui-mono);font-size:12.5px;font-variant-numeric:tabular-nums}
.mui-at-elapsed{color:var(--mui-muted)}
.mui-at-cost{font-weight:600}
.mui-at-subcost{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:focus-visible,.mui-at-summary:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-at-toggle:active{transform:scale(.97)}
.mui-at-toggle svg{transition:transform var(--mui-dur-base) var(--mui-ease-out);transform:rotate(-90deg)}
.mui-at-toggle svg.open{transform:none}
.mui-at-fold{display:grid;grid-template-rows:1fr;opacity:1;transition:grid-template-rows .26s var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-at-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-slow) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-summary-fold.open{grid-template-rows:1fr;opacity:1}
.mui-at-summary-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:fit-content;max-width:100%;padding:8px 13px;border:1px dashed var(--mui-border-strong);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-summary:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-summary:active{transform:scale(.97)}
.mui-at-summary-stat{display:inline-flex;align-items:center;gap:5px}
.mui-at-summary-cost{font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion: reduce){
  .mui-at-card,.mui-at-dot.status-running{animation:none!important}
  .mui-at-fold,.mui-at-summary-fold,.mui-at-toggle svg{transition:none!important}
}
`;export{E as AgentTree};
