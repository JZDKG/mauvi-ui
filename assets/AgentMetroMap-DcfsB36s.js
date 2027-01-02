import{j as e,r as v,C as ae,f as re,u as ne,M as me,m as B,h as V,A as le,V as de,e as se,a6 as ue,I as ce}from"./index-DFn4PPT9.js";import{A as pe,c as X,I as he}from"./agent-ui-Br7uFNrq.js";import"./react-XC8JrA8A.js";const xe={title:"Agent Metro",mapAria:"Multi-agent workflow metro map",linesSummary:(n,c)=>c>0?`${n} ${n===1?"line":"lines"} · ${c} active`:`${n} ${n===1?"line":"lines"}`,statusDone:"Done",approvalsSummary:n=>`${n} pending approval`,statusActive:"Active",statusWaiting:"Waiting",statusQueued:"Queued",statusApproval:"Needs approval",statusFailed:"Failed",sharedTag:"Handoff",approve:"Approve",approveAria:(n,c)=>`Approve ${c} on ${n}`,lineFocusAria:(n,c,x)=>`${n} line, ${c} of ${x} stations done`,stationAria:(n,c,x,s,m)=>`${n} — ${c}: ${x}${s?", shared handoff station":""}${m?` (${m})`:""}`,legendDone:"Done",legendActive:"Active",legendApproval:"Approval",legendQueued:"Queued",legendShared:"Handoff",empty:"No agent lines scheduled",approvalWaiting:"Awaiting confirmation…",approvalFailed:"Approval failed. Try again.",approvedAnnouncement:(n,c)=>`Approved ${c} on ${n}`},Z=["var(--mui-mm-line-0)","var(--mui-mm-line-1)","var(--mui-mm-line-2)","var(--mui-mm-line-3)"],ge=[],H=24,Q=124,J=4,K=44,q=22,U=8,G=V.ease.out,W=n=>H+n*Q+Q/2,Y=(n,c)=>JSON.stringify([n,c]);function fe(n,c,x){const s=n+(c<n?-1:1)*Q/2,m=18,y=x-J-q-10,w=6,C=Math.sign(s-n)*w,D=Math.sign(c-s)*w;return[`M ${n} 0 V ${m-w} Q ${n} ${m} ${n+C} ${m}`,`H ${s-C} Q ${s} ${m} ${s} ${m+w}`,`V ${y-w} Q ${s} ${y} ${s+D} ${y}`,`H ${c-D} Q ${c} ${y} ${c} ${y+w} V ${x}`].join(" ")}function ve({links:n}){const c=v.useRef(null),[x,s]=v.useState(0);return v.useEffect(()=>{const m=c.current;if(typeof ResizeObserver>"u"){s(m.clientHeight);return}const y=new ResizeObserver(([w])=>s(w.contentRect.height));return y.observe(m),()=>y.disconnect()},[]),e.jsx("svg",{ref:c,className:"mui-mm-handoffs",style:{top:J+q},width:"100%",height:"100%","aria-hidden":"true",fill:"none",stroke:"var(--mui-faint)",strokeWidth:1.5,strokeDasharray:"3 4",strokeLinecap:"round",children:x>0&&n.map(({id:m,from:y,to:w})=>e.jsx("path",{className:"mui-mm-transfer",d:fe(y,w,x)},m))})}function be({line:n,station:c,labels:x,onApprove:s,onAccepted:m}){const{busy:y,failed:w,waiting:C,run:D}=se({until:c.status}),p=y||C,A=ue(),E=v.useRef(A);return v.useEffect(()=>{E.current=A},[A]),e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-mm-approve-btn",disabled:!s||!A,"aria-busy":y,"aria-disabled":p||!s||!A,"aria-label":x.approveAria(n.name,c.label),onClick:S=>{if(!s||p)return;const F=S.currentTarget;D(()=>s(n.id,c.id),()=>{E.current&&m(F)})},children:[e.jsx(ce,{size:11}),e.jsx("span",{children:x.approve})]}),C&&e.jsx("span",{role:"status",className:"mui-mm-approve-note",children:x.approvalWaiting}),w&&e.jsx("span",{role:"alert",className:"mui-action-error",children:x.approvalFailed})]})}function ee(n){return n==="done"||n==="active"||n==="approval"||n==="failed"}function te({size:n=12}){return e.jsxs("svg",{width:n,height:n,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"7.5",r:"3.5"}),e.jsx("path",{d:"M5.5 19.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"})]})}function ye({lines:n=ge,onApprove:c,labels:x}){const s=v.useMemo(()=>re(xe,x),[x]),m=ne(),y=v.useRef(new Map),[w,C]=v.useState(null),[D,p]=v.useState(null),[A,E]=v.useState(null),[S,F]=v.useState(()=>new Set),[h,i]=v.useState("");v.useEffect(()=>{F(a=>{if(!a.size)return a;const $=new Set;for(const t of n)for(const r of t.stations){const u=Y(t.id,r.id);r.status==="approval"&&a.has(u)&&$.add(u)}return $.size===a.size?a:$})},[n]),v.useEffect(()=>{A&&!n.some(a=>a.id===A)&&E(null)},[n,A]);const l=v.useMemo(()=>({done:s.statusDone,active:s.statusActive,waiting:s.statusWaiting,queued:s.statusQueued,approval:s.statusApproval,failed:s.statusFailed}),[s]),d=v.useMemo(()=>n.map((a,$)=>({...a,resolvedColor:a.color||Z[$%Z.length],stations:a.stations.map(t=>{const r=Y(a.id,t.id),u=t.status==="approval"&&S.has(r)?"done":t.status;return{...t,effectiveStatus:u}})})),[n,S]),N=a=>d.reduce(($,t)=>$+t.stations.filter(r=>r.effectiveStatus===a).length,0),M=N("active"),j=N("approval"),f=v.useMemo(()=>d.reduce((a,$)=>Math.max(a,$.stations.length),0),[d]),k=w??D??A;return e.jsx(me,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-mm",role:"group","aria-label":s.mapAria,children:[e.jsx(ae,{name:"AgentMetroMap",css:we}),e.jsx("span",{className:"mui-mm-sr",role:"status","aria-live":"polite",children:h}),e.jsxs("div",{className:"mui-mm-head",children:[e.jsx("span",{className:"mui-mm-title",children:s.title}),e.jsxs("span",{className:"mui-mm-meta",children:[M>0&&e.jsx("i",{className:"mui-mm-live-dot","aria-hidden":"true"}),e.jsx("span",{children:s.linesSummary(d.length,M)}),j>0&&e.jsxs("span",{children:["· ",s.approvalsSummary(j)]})]})]}),d.length===0?e.jsx("div",{className:"mui-mm-empty",children:s.empty}):e.jsx("div",{className:"mui-mm-scroll",children:e.jsx(B.div,{className:"mui-mm-rows",initial:m?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:m?0:V.duration.slow,ease:G},style:{minWidth:`calc(var(--mui-mm-route-width) + ${H+Math.max(f,1)*Q+16}px)`},children:d.map((a,$)=>{const t=k!==null&&k!==a.id,r=k===a.id,u=a.stations.filter(o=>o.effectiveStatus==="done").length,g=a.stations.length,z=H+Math.max(g,1)*Q+16,O=g>0?W(0):H+32,I=g>0&&ee(a.stations[0].effectiveStatus),R=d[$+1],P=a.stations.flatMap((o,b)=>{if(!o.shared||!R)return[];const L=R.stations.findIndex(T=>T.shared&&T.id===o.id);return L<0?[]:[{id:o.id,from:W(b),to:W(L)}]});return e.jsxs("div",{className:`mui-mm-row${t?" is-dim":""}${r?" is-focus":""}`,onMouseEnter:()=>C(a.id),onMouseLeave:()=>C(o=>o===a.id?null:o),onFocusCapture:()=>p(a.id),onBlurCapture:o=>{o.currentTarget.contains(o.relatedTarget)||p(b=>b===a.id?null:b)},children:[e.jsx("div",{className:"mui-mm-line-col",children:e.jsxs("button",{ref:o=>{o?y.current.set(a.id,o):y.current.delete(a.id)},type:"button",className:`mui-mm-route${A===a.id?" is-pinned":""}`,"aria-pressed":A===a.id,"aria-description":s.lineFocusAria(a.name,u,g),onClick:()=>E(o=>o===a.id?null:a.id),children:[e.jsx("span",{className:"mui-mm-route-bar",style:{background:a.resolvedColor},"aria-hidden":"true"}),e.jsxs("span",{className:"mui-mm-route-text",children:[e.jsx("span",{className:"mui-mm-route-name",children:a.name}),e.jsxs("span",{className:"mui-mm-route-count",children:[u,"/",g]})]})]})}),e.jsxs("div",{className:"mui-mm-track-col",style:{width:z,paddingTop:J},children:[P.length>0&&e.jsx(ve,{links:P}),e.jsxs("div",{className:"mui-mm-rail-strip",style:{width:z,height:K},children:[e.jsxs("svg",{className:"mui-mm-svg",width:z,height:K,viewBox:`0 0 ${z} ${K}`,"aria-hidden":"true",children:[e.jsx("circle",{cx:8,cy:8,r:2.5,fill:I?a.resolvedColor:"var(--mui-border-strong)"}),e.jsx("path",{d:`M 8 8 V ${q-U} A ${U} ${U} 0 0 0 ${8+U} ${q} H ${O}`,fill:"none",stroke:I?a.resolvedColor:"var(--mui-border-strong)",strokeWidth:I?4:2,strokeLinecap:"round",strokeLinejoin:"round",strokeDasharray:I?void 0:"4 4"}),a.stations.map((o,b)=>{const L=a.stations[b+1];if(!L)return null;const T=o.effectiveStatus==="done"&&ee(L.effectiveStatus);return e.jsx("line",{x1:W(b),y1:q,x2:W(b+1),y2:q,stroke:T?a.resolvedColor:"var(--mui-border-strong)",strokeWidth:T?4:2,strokeLinecap:"round",strokeDasharray:T?void 0:"4 4"},o.id)})]}),a.stations.map((o,b)=>{if(m||o.effectiveStatus!=="active"||b>0&&a.stations[b-1].effectiveStatus!=="done")return null;const L=b>0?W(b-1)+16:H,T=W(b)-16;return e.jsx("span",{className:"mui-mm-train",style:{top:q,left:L,color:a.resolvedColor,"--mui-mm-travel":`${T-L}px`},"aria-hidden":"true"},`train-${o.id}`)}),a.stations.map((o,b)=>{const L=W(b),T=o.effectiveStatus,_=s.stationAria(a.name,o.label,l[T],!!o.shared,o.detail);return e.jsxs("div",{className:`mui-mm-node-wrap status-${T}${o.shared?" is-shared":""}`,style:{left:L,top:q,"--mui-mm-color":a.resolvedColor},role:"img","aria-label":_,children:[T==="active"&&!m&&e.jsx(B.span,{className:"mui-mm-pulse","aria-hidden":"true",animate:{scale:[1,1.85,1],opacity:[.5,0,.5]},transition:{duration:1.8,repeat:1/0,ease:"easeOut"}}),o.shared&&e.jsx("span",{className:"mui-mm-shared-ring","aria-hidden":"true"}),e.jsxs(B.span,{layout:!1,className:`mui-mm-dot status-${T}`,initial:m?!1:{scale:.8},animate:{scale:1},transition:{duration:m?0:V.duration.base,ease:G},children:[T==="approval"&&e.jsx(te,{size:12}),T==="failed"&&e.jsx("svg",{width:"8",height:"8",viewBox:"0 0 10 10","aria-hidden":"true",children:e.jsx("path",{d:"M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"})})]},`${o.id}-${T}`)]},o.id)})]}),e.jsx("div",{className:"mui-mm-stations",style:{paddingLeft:H},children:a.stations.map(o=>{const b=o.effectiveStatus;return e.jsxs("div",{className:`mui-mm-station-cell status-${b}`,style:{width:Q},children:[e.jsx("span",{className:"mui-mm-st-label",children:o.label}),o.shared&&e.jsx("span",{className:"mui-mm-st-shared",children:s.sharedTag}),o.detail&&e.jsx("span",{className:"mui-mm-st-detail",children:o.detail}),e.jsx(le,{initial:!1,children:b==="approval"&&e.jsx(B.div,{className:"mui-mm-approve-wrap",initial:m?!1:{opacity:0,y:-4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:m?{opacity:0}:{opacity:0,scale:.94,y:-2},transition:{duration:m?0:V.duration.fast,ease:G},children:e.jsx(be,{line:a,station:o,labels:s,onApprove:c,onAccepted:L=>{var _;const T=Y(a.id,o.id);F(oe=>new Set(oe).add(T)),i(s.approvedAnnouncement(a.name,o.label)),document.activeElement===L&&((_=y.current.get(a.id))==null||_.focus({preventScroll:!0}))}})},"approve-wrap")})]},o.id)})})]})]},a.id)})})}),e.jsxs("div",{className:"mui-mm-legend","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot done"}),e.jsx("span",{children:s.legendDone})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot active"}),e.jsx("span",{children:s.legendActive})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot approval",children:e.jsx(te,{size:10})}),e.jsx("span",{children:s.legendApproval})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot queued"}),e.jsx("span",{children:s.legendQueued})]}),e.jsxs("span",{className:"mui-mm-leg-item shared",children:[e.jsx("i",{className:"mui-mm-leg-dot shared-ring"}),e.jsx("span",{children:s.legendShared})]})]})]})})}const we=`
.mui-mm,.mui-mm *{box-sizing:border-box}
.mui-mm{
  container-type:inline-size;
  --mui-mm-line-0:#2f7cf6;
  --mui-mm-line-1:#8b5cf6;
  --mui-mm-line-2:#0891b2;
  --mui-mm-line-3:#db2777;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13px/1.45 var(--mui-font);
  color:var(--mui-text);
  overflow:hidden;
}
:is(.dark,[data-theme="dark"]) .mui-mm{
  --mui-mm-line-0:#5b9bff;
  --mui-mm-line-1:#a78bfa;
  --mui-mm-line-2:#22d3ee;
  --mui-mm-line-3:#f472b6;
}
.mui-mm-sr{
  position:absolute;width:1px;height:1px;margin:-1px;padding:0;
  overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;
}

.mui-mm-head{
  display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:11px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mm-title{font-size:13px;font-weight:var(--mui-weight-medium)}
.mui-mm-meta{
  margin-left:auto;display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px 6px;
  font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;
}
.mui-mm-live-dot{
  width:6px;height:6px;border-radius:50%;background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-live-dot{animation:mui-mm-blink 1.6s ease-in-out infinite}
}
@keyframes mui-mm-blink{0%,100%{opacity:1}50%{opacity:.35}}

.mui-mm-empty{padding:24px 16px;text-align:center;color:var(--mui-faint);font-size:12.5px}

.mui-mm-scroll{
  --mui-mm-route-width:136px;
  scroll-padding-inline-start:var(--mui-mm-route-width);
  overflow-x:auto;
  overscroll-behavior-x:contain;
  -webkit-overflow-scrolling:touch;
  scrollbar-width:thin;
}
.mui-mm-rows{display:flex;flex-direction:column;isolation:isolate}

.mui-mm-row{
  display:flex;align-items:flex-start;
  background:var(--mui-panel);
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mm-row:not(:last-child),.mui-mm-row:not(:last-child) .mui-mm-line-col{
  box-shadow:inset 0 -1px var(--mui-border);
}
.mui-mm-row.is-dim .mui-mm-rail-strip,.mui-mm-row.is-dim .mui-mm-route{filter:grayscale(.82)}
.mui-mm-row.is-focus{background:var(--mui-surface)}

.mui-mm-line-col{
  position:sticky;left:0;z-index:3;
  align-self:stretch;flex:none;width:var(--mui-mm-route-width);padding:5px 10px 5px 14px;
  background:inherit;
}
.mui-mm-route{
  display:flex;align-items:center;gap:8px;width:100%;min-height:32px;
  padding:5px 8px;border:1px solid transparent;border-radius:9px;
  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),filter var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mm-route:hover{background:var(--mui-surface-2)}
.mui-mm-route.is-pinned{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mm-route:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:-2px;
}
.mui-mm-route-bar{
  flex:none;width:4px;height:18px;border-radius:99px;
}
.mui-mm-route-text{
  min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;
}
.mui-mm-route-name{
  font-size:12.5px;font-weight:var(--mui-weight-medium);line-height:1.2;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-route-count{
  font:var(--mui-weight-medium) 11px/1.2 var(--mui-mono);color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

@container (max-width:480px){
  .mui-mm-scroll{--mui-mm-route-width:90px}
  .mui-mm-line-col{padding-inline:4px}
  .mui-mm-route{gap:5px;padding-inline:4px}
  .mui-mm-route-name{white-space:normal;overflow-wrap:anywhere}
  .mui-mm-meta{margin-left:0}
}
.mui-mm-track-col{position:relative;align-self:stretch;flex:none;padding:0 16px 12px 0}
.mui-mm-track-col:has(.mui-mm-handoffs){padding-bottom:20px}
.mui-mm-handoffs{position:absolute;left:0;overflow:visible;pointer-events:none;z-index:1}
.mui-mm-rail-strip{position:relative;z-index:2;transition:filter var(--mui-dur-base) var(--mui-ease-out)}
.mui-mm-svg{overflow:visible;position:absolute;left:0;top:0;display:block;pointer-events:none}

.mui-mm-train{
  position:absolute;z-index:1;width:8px;height:8px;margin:-4px 0 0 -4px;
  border-radius:50%;border:2px solid currentColor;background:#fff;
  box-shadow:0 0 0 1px var(--mui-panel),0 0 8px currentColor;
  pointer-events:none;opacity:0;
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-train{animation:mui-mm-travel 1.8s linear infinite}
}
@keyframes mui-mm-travel{
  0%{transform:translateX(0);opacity:0}
  12%,82%{opacity:1}
  95%,100%{opacity:0}
  100%{transform:translateX(var(--mui-mm-travel))}
}

.mui-mm-node-wrap{
  position:absolute;z-index:2;width:0;height:0;
  display:flex;align-items:center;justify-content:center;
}
.mui-mm-pulse{
  position:absolute;width:16px;height:16px;border-radius:50%;
  background:var(--mui-mm-color);pointer-events:none;
}
.mui-mm-shared-ring{
  position:absolute;width:22px;height:22px;border-radius:50%;
  background:var(--mui-panel);
  border:2px solid var(--mui-text);
  box-shadow:0 0 0 2px var(--mui-panel);
  pointer-events:none;
}
.mui-mm-node-wrap.status-queued .mui-mm-shared-ring,
.mui-mm-node-wrap.status-waiting .mui-mm-shared-ring{
  border-color:var(--mui-border-strong);
}
.mui-mm-node-wrap.status-approval.is-shared .mui-mm-shared-ring{
  width:28px;height:28px;border-color:var(--mui-amber);
}

.mui-mm-dot{
  flex:none;position:relative;display:inline-flex;align-items:center;justify-content:center;
  width:12px;height:12px;border-radius:50%;
  background:var(--mui-panel);
  box-shadow:0 0 0 2px var(--mui-panel);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot{
  width:10px;height:10px;box-shadow:none;
}
.mui-mm-dot.status-done{
  background:var(--mui-mm-color);
}
.mui-mm-dot.status-active{
  width:14px;height:14px;
  background:var(--mui-mm-color);
  border:2.5px solid var(--mui-panel);
  box-shadow:0 0 0 2px var(--mui-mm-color);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot.status-active{
  width:10px;height:10px;border:0;box-shadow:none;
}
.mui-mm-dot.status-waiting{
  border:2px dashed var(--mui-amber);
}
.mui-mm-dot.status-queued{
  border:2px solid var(--mui-faint);
  background:var(--mui-panel);
}
.mui-mm-dot.status-waiting,.mui-mm-dot.status-approval{
  background:linear-gradient(var(--mui-amber-soft),var(--mui-amber-soft)),var(--mui-panel);
}
.mui-mm-dot.status-approval{
  width:22px;height:22px;
  border:1.5px solid var(--mui-amber);
  color:var(--mui-amber);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot.status-approval{
  width:20px;height:20px;
}
.mui-mm-dot.status-failed{
  width:15px;height:15px;
  background:var(--mui-red);
  color:#fff;
}

.mui-mm-stations{display:flex;align-items:flex-start}
.mui-mm-station-cell{
  flex:none;padding:0 8px;display:flex;flex-direction:column;
  align-items:center;text-align:center;gap:2px;
}
.mui-mm-st-label{
  max-width:100%;font-size:12px;font-weight:var(--mui-weight-medium);line-height:1.3;
  color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-station-cell.status-queued .mui-mm-st-label,
.mui-mm-station-cell.status-waiting .mui-mm-st-label{
  color:var(--mui-muted);font-weight:var(--mui-weight-medium);
}
.mui-mm-station-cell.status-approval .mui-mm-st-label{
  color:var(--mui-text);font-weight:var(--mui-weight-medium);
}
.mui-mm-station-cell.status-failed .mui-mm-st-label{
  color:var(--mui-red);font-weight:var(--mui-weight-medium);
}
.mui-mm-st-shared{
  display:inline-flex;align-items:center;height:16px;padding:0 6px;
  border-radius:99px;background:var(--mui-surface-2);
  border:1px solid var(--mui-border);
  font-size:11.5px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);line-height:1;
}
.mui-mm-st-detail{
  max-width:100%;font-size:12px;line-height:1.3;color:var(--mui-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}

.mui-mm-approve-wrap{margin-top:4px}
.mui-mm-approve-wrap .mui-action-error,.mui-mm-approve-note{display:block;margin:4px 0;font-size:12px}
.mui-mm-approve-note{color:var(--mui-muted)}
.mui-mm-approve-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  min-height:30px;padding:0 9px;border-radius:7px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 48%,var(--mui-border));
  background:var(--mui-amber-soft);color:var(--mui-text);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-mm-approve-btn svg{color:var(--mui-amber);flex:none}
.mui-mm-approve-btn:hover:not(:disabled){
  background:color-mix(in srgb,var(--mui-amber) 22%,var(--mui-amber-soft));
  border-color:var(--mui-amber);
}
.mui-mm-approve-btn:active:not(:disabled){transform:scale(var(--mui-press))}
.mui-mm-approve-btn[aria-busy="true"]{opacity:.7;cursor:progress}
.mui-mm-approve-btn[aria-disabled="true"]:not(:disabled,[aria-busy="true"]){opacity:.55;cursor:default}
.mui-mm-approve-btn:disabled{opacity:.55;cursor:default}
.mui-mm-approve-btn:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:2px;
}

.mui-mm-legend{
  display:flex;align-items:center;gap:14px;flex-wrap:wrap;
  padding:9px 16px;border-top:1px solid var(--mui-border);
  background:var(--mui-surface);font-size:11.5px;color:var(--mui-muted);
}
.mui-mm-leg-item{display:inline-flex;align-items:center;gap:6px}
.mui-mm-leg-item.shared{margin-left:auto}
.mui-mm-leg-dot{
  display:inline-flex;align-items:center;justify-content:center;
  width:9px;height:9px;border-radius:50%;flex:none;
}
.mui-mm-leg-dot.done{background:var(--mui-blue)}
.mui-mm-leg-dot.active{
  background:var(--mui-blue);
  box-shadow:0 0 0 2.5px var(--mui-blue-soft);
}
.mui-mm-leg-dot.approval{
  width:15px;height:15px;border:1.5px solid var(--mui-amber);
  background:var(--mui-amber-soft);color:var(--mui-amber);
}
.mui-mm-leg-dot.queued{
  border:1.8px solid var(--mui-faint);background:var(--mui-panel);
}
.mui-mm-leg-dot.shared-ring{
  width:13px;height:13px;border:1.6px solid var(--mui-text);
  background:var(--mui-panel);position:relative;
}
.mui-mm-leg-dot.shared-ring::after{
  content:"";width:5px;height:5px;border-radius:50%;background:var(--mui-text);
}

@media (prefers-reduced-motion: reduce){
  .mui-mm-approve-btn:active:not(:disabled){transform:none}
}
`;function Ce(n){return"stations"in n?e.jsx(Ne,{...n}):e.jsx(ye,{...n})}const ie=["rgb(0 96 226 / 85%)","#a651f0","#14b3a0","#f28a2e","#ee3e9e","#5e6ad2"];function je(n,c){const x=new Map;for(const i of n)Number.isFinite(i.col)&&Number.isFinite(i.row)&&!x.has(i.id)&&x.set(i.id,{...i,x:0,y:0});const s=Array.from(x.values()),m=Math.min(...s.map(i=>i.col)),y=Math.min(...s.map(i=>i.row));for(const i of s)i.x=34+Math.round((i.col-m)*(692/9)),i.y=52+(i.row-y)*88;const w=Math.max(140,...s.map(i=>i.x+34)),C=Math.max(110,...s.map(i=>i.y+52)),D=new Set,p=[];for(const i of c){if(D.has(i.id))continue;D.add(i.id);const l=[...new Set(i.stations)].map(d=>x.get(d)).filter(d=>!!d);l.length&&p.push({line:i,stops:l,index:i.status==="done"?l.length-1:Math.max(0,l.findIndex(d=>d.id===i.at)),color:i.color??ie[p.length%ie.length],distances:[0],d:""})}const A=new Map,E=(i,l)=>JSON.stringify([i.id,l.id].sort());for(const i of p)i.stops.slice(1).forEach((l,d)=>{const N=E(i.stops[d],l);A.set(N,[...A.get(N)??[],i])});const S=new Map(s.map(i=>[i,new Set]));for(const i of p){let l=function(M,j){N+=Math.hypot(d.x-M,d.y-j),i.d+=" L "+M+" "+j,d={...d,x:M,y:j}},d=i.stops[0],N=0;i.d="M "+d.x+" "+d.y+" l0 0";for(let M=1;M<i.stops.length;M++){const j=i.stops[M-1],f=i.stops[M],k=f.x-j.x,a=f.y-j.y,$=A.get(E(j,f)),t=($.indexOf(i)-($.length-1)/2)*4*(j.id>f.id?-1:1),r=Math.round(Math.atan2(a,k)*4/Math.PI);if(S.get(j).add((r+8)%8),S.get(f).add((r+4)%8),t){const u=Math.hypot(k,a)||1;l(j.x+k*.12-t*a/u,j.y+a*.12+t*k/u),l(f.x-k*.12-t*a/u,f.y-a*.12+t*k/u)}else if(k&&a&&Math.abs(Math.abs(k)-Math.abs(a))>14){const u=Math.min(Math.abs(k),Math.abs(a)),g={x:j.x+Math.sign(k)*u,y:j.y+Math.sign(a)*u},z=Math.min(10,u/2,Math.hypot(f.x-g.x,f.y-g.y)/2);if(z){l(g.x-Math.sign(k)*z/Math.SQRT2,g.y-Math.sign(a)*z/Math.SQRT2);const O=g.x+Math.sign(f.x-g.x)*z,I=g.y+Math.sign(f.y-g.y)*z,R=d,P=i.d;for(let o=1;o<=8;o++){const b=o/8,L=1-b;l(R.x*L*L+2*g.x*b*L+O*b*b,R.y*L*L+2*g.y*b*L+I*b*b)}i.d=P+" Q "+g.x+" "+g.y+" "+O+" "+I}}l(f.x,f.y),i.distances.push(N)}}const F=s.map(i=>({x:i.x-9,y:i.y-9,w:18,h:18})),h=s.map(i=>{const l=Math.min(92,Array.from(i.label).reduce((N,M)=>N+(/[^\x00-\xff]/.test(M)?12:6.4),6)),d={above:6,below:2,right:0,left:4}[i.labelSide??"below"];if(i.labelSide==="left"&&S.get(i).has(4))return{x:i.x-l/2-6,y:i.y-16};if(i.labelSide==="right")return{x:i.x+l/2+(S.get(i).has(0)?6:14),y:i.y-(S.get(i).has(0)?16:0)};for(const N of[d,2,6,0,4,1,7,3,5,-1]){const M=N===4?-1:[0,1,7].includes(N)?1:[3,5].includes(N)?-1:0,j=[5,6,7].includes(N)?-1:[1,2,3,-1].includes(N)?1:0,f=Math.max(0,Math.min(w-l+1,i.x+(l/2+16)*M-l/2)),k=i.y+20*j-8;if(!(N!==-1&&(S.get(i).has(N)||F.some(a=>f<a.x+a.w&&f+l>a.x&&k<a.y+a.h&&k+16>a.y))))return F.push({x:f,y:k,w:l,h:16}),{x:f+l/2,y:k+8}}return{x:i.x,y:i.y+20}});return{stops:s,routes:p,labels:h,width:w,height:C}}function ke({route:n,fade:c,i:x,trainId:s}){const{line:m,color:y,d:w,index:C,distances:D}=n,p=v.useRef(null),A=v.useRef(null),E=v.useRef(null),S=m.status==="idle"?0:D[C],F=v.useRef(S),h=ne();v.useLayoutEffect(()=>{var $;const l=A.current,d=l.getTotalLength(),N=t=>{var u;F.current=t;const r=l.getPointAtLength(Math.min(d,t));(u=p.current)==null||u.setAttribute("transform","translate("+r.x+","+r.y+")"),l.setAttribute("stroke-dasharray",t+" "+(d+1))};if(h||F.current===S){N(S);return}const M=F.current;N(M);const j=performance.now();let f;function k(t){const r=Math.max(0,Math.min(1,(t-j)/1100)),u=r<.5?4*r**3:1-4*(1-r)**3;N(M+(S-M)*u),r<1&&(f=requestAnimationFrame(k))}f=requestAnimationFrame(k);const a=Array.from((($=E.current)==null?void 0:$.querySelectorAll("path"))??[]).map((t,r)=>{const u=8*(r+1);return t.setAttribute("stroke-dasharray",u+" "+(d+128)),t.animate([{strokeDashoffset:String(u-M)},{strokeDashoffset:String(-S)}],{duration:1300,easing:de("inOut")})});return()=>{cancelAnimationFrame(f),a.forEach(t=>t.cancel())}},[S,w,h]);const i=m.status!=="idle"&&m.status!=="done";return e.jsxs("g",{className:"nm-rail",opacity:c?.22:1,"aria-hidden":"true",color:y,children:[e.jsxs("g",{className:"nm-fade",style:{animationDelay:80+x*90+"ms"},stroke:"currentColor",strokeWidth:"2.25",strokeLinejoin:"round",fill:"none",children:[e.jsx("path",{d:w,stroke:"color-mix(in srgb,currentColor 24%,var(--mui-panel))"}),e.jsx("path",{ref:A,d:w,opacity:m.status==="idle"?0:1}),!h&&e.jsx("g",{ref:E,stroke:"white",opacity:".7",children:Array.from({length:8},(l,d)=>e.jsx("path",{d:w,strokeDasharray:"0 99999",opacity:.18-d*.02},d))})]}),e.jsx("defs",{children:e.jsxs("g",{ref:p,id:s,color:y,opacity:i?1:0,style:{transitionDelay:m.status==="done"&&!h?"1.1s":"0s"},children:[e.jsx("rect",{width:20,height:20,x:-10,y:-10,rx:6,fill:"var(--mui-panel)"}),e.jsx("rect",{width:20,height:20,x:-10,y:-10,rx:6,fill:"currentColor",fillOpacity:".085",stroke:"currentColor",strokeOpacity:".38"}),Array.from({length:9},(l,d)=>e.jsx("rect",{x:-5.5+d%3*4,y:-5.5+Math.floor(d/3)*4,width:2.5,height:2.5,rx:".75",fill:"currentColor",style:{animation:"nmPixel 1.2s ease-in-out infinite both",animationDelay:(d%3+Math.floor(d/3))*120+"ms"}},d))]})})]})}function Ne(n){var $;const c=v.useId()+"-train-",x=n.locale==="zh",s=(t,r)=>x?r:t,{routes:m,stops:y,labels:w,width:C,height:D}=v.useMemo(()=>je(n.stations,n.lines),[n.stations,n.lines]),[p,A]=v.useState(null),[E,S]=v.useState(null),F=v.useRef(new Map),h=(p==null?void 0:p.type)==="station"?y.find(t=>t.id===p.id):void 0,i=(p==null?void 0:p.type)==="line"?m.find(t=>t.line.id===p.id):void 0,l=p??E,d=m.filter(t=>h&&t.stops.includes(h)),N=d.some(t=>t.line.status!=="idle"&&t.stops.indexOf(h)<=t.index),M=d.some(t=>t.line.status==="running"&&t.stops[t.index]===h);function j(t){return!l||(l.type==="line"?l.id===t.line.id:t.stops.some(r=>r.id===l.id))}function f(t=!1){var r,u;t&&p&&((r=F.current.get(p.type+p.id))==null||r.focus({preventScroll:!0})),A(null),(u=n.onSelect)==null||u.call(n,null)}function k(t,r){const u=(p==null?void 0:p.type)===t&&p.id===r;return{type:"button","aria-expanded":u,ref:g=>{g?F.current.set(t+r,g):F.current.delete(t+r)},onMouseEnter:()=>S({type:t,id:r}),onMouseLeave:()=>S(null),onClick:()=>{var g;if(u){f();return}A({type:t,id:r}),(g=n.onSelect)==null||g.call(n,t==="station"?{station:n.stations.find(z=>z.id===r)}:{line:m.find(z=>z.line.id===r).line})}}}const a=n.title??s("Agent map","智能体线路");return e.jsxs("section",{className:"mui-anim mu-live mu-paper nm-map "+(n.className??""),"aria-label":a,children:[e.jsx(pe,{}),e.jsx(ae,{name:"GridMetro",css:Ae}),e.jsx("strong",{children:a}),e.jsx("div",{className:"nm-legend",children:m.map(t=>v.createElement("button",{...k("line",t.line.id),key:t.line.id,style:{opacity:j(t)?1:"var(--legend-dim,.72)"},"aria-label":[t.line.name+s(" line"," 线路"),t.line.model,t.line.status==="idle"?s("Idle","未出发"):t.stops[t.index].label,(t.line.status==="done"?t.stops.length:t.index)+"/"+t.stops.length].join(", ")},e.jsx("i",{style:{background:t.color}}),e.jsx("span",{children:t.line.name}),(t.line.model||t.line.logo)&&e.jsx("span",{className:"mu-icon",children:t.line.logo??e.jsx(X,{name:t.line.model??"star",size:11})})))}),e.jsxs("div",{className:"nm-canvas",style:{maxWidth:C,aspectRatio:C+"/"+D},children:[e.jsxs("svg",{viewBox:"0 0 "+C+" "+D,"aria-hidden":"true",children:[m.map((t,r)=>e.jsx(ke,{trainId:c+r,route:t,fade:!j(t),i:r},t.line.id)),y.map((t,r)=>{var I;const u=m.filter(R=>R.stops.includes(t)),g=u.some(R=>R.line.status!=="idle"&&R.stops.indexOf(t)<=R.index),z=u.some(R=>R.line.status!=="idle"&&R.line.status!=="done"&&R.stops[R.index]===t),O=t.status==="waiting"?"#e7a127":t.status==="failed"?"#ef4444":u.length>1?"var(--nm-hub,#bbb)":((I=u[0])==null?void 0:I.color)??"#aaa";return e.jsx("g",{opacity:!l||(l.type==="station"?l.id===t.id:u.some(j))?1:.35,children:e.jsxs("g",{className:"nm-fade",style:{animationDuration:".4s",animationDelay:".3s"},children:[!z&&t.status==="waiting"&&e.jsx("circle",{cx:t.x,cy:t.y,r:"14",fill:"#fbb71e",style:{animation:"muPulse 1.6s ease infinite"},fillOpacity:".24"}),(!z||t.status==="failed")&&e.jsx("circle",{cx:t.x,cy:t.y,r:t.status?6:5,className:"nm-ring","data-open":(l==null?void 0:l.type)==="station"&&l.id===t.id,strokeWidth:"2",fill:"var(--mui-panel)",stroke:g||t.status?O:`color-mix(in srgb, ${O} 30%, var(--mui-panel))`})]})},t.id)}),m.map((t,r)=>e.jsx("use",{href:"#"+c+r,opacity:j(t)?1:.35},t.line.id))]}),y.map((t,r)=>{const u=m.filter(o=>o.stops.includes(t)),g=u.filter(o=>o.line.status!=="idle"&&o.stops[o.index]===t),z=g.some(o=>o.line.status==="running"),O=u.some(o=>o.line.status!=="idle"&&o.stops.indexOf(t)<=o.index),I=t.labelSide==="right"?"0":t.labelSide==="left"?"-100%":"-50%",R=t.labelSide==="right"?w[r].y===t.y?14:6:t.labelSide==="left"?-6:w[r].x-t.x,P=[t.label,u.length>1?s("interchange","换乘站"):"",u.map(o=>o.line.name).join(", "),t.status==="waiting"?s("Needs approval","待审批"):t.status==="failed"?s("Failed","失败"):g.length?s("Train here","列车到站"):""].filter(Boolean).join(", ");return e.jsx("button",{...k("station",t.id),className:"nm-stop","data-here":z,"data-hub":u.length>1,"aria-label":P,style:{left:t.x/C*100+"%",top:t.y/D*100+"%"},children:e.jsx("span",{"aria-hidden":!0,style:{left:"calc(50% + "+R/C*100+"cqw)",top:"calc(50% + "+(w[r].y-t.y)/C*100+"cqw)",transform:"translate("+I+", -50%)",color:t.status==="waiting"?"var(--mui-amber)":z?"var(--mu-black)":O?"var(--mui-text)":"var(--sub)",opacity:!l||(l.type==="station"?l.id===t.id:u.some(j))?1:.35},children:t.label})},t.id)})]}),p&&(h||i)&&e.jsxs(he,{anchor:F.current.get(p.type+p.id)??null,label:(h==null?void 0:h.label)??i.line.name,close:()=>f(),closeLabel:s("Close","关闭"),children:[i&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"mu-head",children:[e.jsx("span",{className:"nm-pixels",style:{color:i.color}}),e.jsx("strong",{children:i.line.name})]}),i.line.model&&e.jsxs("div",{className:"nm-model",children:[e.jsx("span",{className:"mu-icon",children:i.line.logo??e.jsx(X,{name:i.line.model,size:12})}),i.line.model]}),e.jsx("div",{className:"nm-section",children:i.stops.map((t,r)=>e.jsxs("div",{className:"nm-list","data-passed":i.line.status!=="idle"&&r<=i.index,style:{"--rail":i.color},children:[e.jsx("i",{}),t.label,r===i.index&&i.line.status==="running"&&e.jsx("span",{className:"mu-pill",children:s("Now","当前")})]},t.id))})]}),h&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"nm-tags",children:[e.jsx("span",{children:d.length>1?s("Interchange","换乘站"):s("Station","站点")}),e.jsx("span",{"data-state":h.status??(M?"running":N?"done":"idle"),children:h.status==="waiting"?s("Waiting for you","待审批"):h.status==="failed"?s("Failed","失败"):M?s("Train here","列车到站"):N?s("Passed","已通过"):s("Not reached","未到达")}),h.duration!=null&&e.jsx("small",{children:typeof h.duration=="number"?h.duration+"ms":h.duration})]}),e.jsx("div",{className:"mu-head",children:e.jsx("strong",{children:h.label})}),h.detail&&e.jsx("div",{children:h.detail}),e.jsx("div",{className:"nm-section",children:d.map(t=>e.jsxs("div",{className:"nm-detail",children:[e.jsx("i",{style:{background:t.color}}),t.line.name,e.jsx("span",{className:"mu-small mu-space",children:x?"第 "+(t.stops.indexOf(h)+1)+" / "+t.stops.length+" 站":"stop "+(t.stops.indexOf(h)+1)+" of "+t.stops.length})]},t.line.id))}),!!(($=h.tools)!=null&&$.length)&&e.jsx("div",{className:"nm-section",children:h.tools.map((t,r)=>e.jsxs("div",{className:"nm-tool",children:[typeof t=="string"&&e.jsx("span",{className:"mu-icon",children:e.jsx(X,{name:t.split(" ")[0],size:11})}),t]},r))}),h.status==="waiting"&&e.jsx(Me,{p:n,station:n.stations.find(t=>t.id===h.id),close:()=>f(!0)}),h.status==="failed"&&e.jsx("span",{className:"mu-danger",children:s("Failed","失败")})]})]},p.type+p.id)]})}function Me({p:n,station:c,close:x}){const s=se(),m=n.locale==="zh";return e.jsxs(e.Fragment,{children:[s.failed&&e.jsx("div",{role:"alert",children:m?"操作失败，请重试":"Action failed. Try again."}),e.jsxs("div",{className:"mu-actions",children:[n.onReject&&e.jsx("button",{type:"button",disabled:s.busy,onClick:()=>s.run(()=>n.onReject(c),x),children:m?"拒绝":"Reject"}),n.onApprove&&e.jsx("button",{"data-primary":!0,type:"button",disabled:s.busy,onClick:()=>s.run(()=>n.onApprove(c),x),children:m?"批准":"Approve"})]})]})}const Ae=`
.nm-map.mu-live{letter-spacing:-.15px;padding:20px 22px 18px;border-radius:14px}
.nm-legend{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0 16px}
.nm-map .nm-legend button{box-shadow:var(--elev);height:28px;padding:0 8px 0 9px;gap:7px;letter-spacing:inherit;font-size:12px;font-weight:var(--mui-weight-medium);transition:box-shadow .2s,opacity .26s}
.nm-legend button[aria-expanded=true]{background:var(--soft)}
.nm-legend .mu-icon{box-shadow:var(--mu-tile,var(--elev));border-radius:5px;width:18px;height:18px}
.nm-legend i,.nm-detail i{height:3px;width:12px;border-radius:2px}
.nm-canvas{margin:auto;position:relative;width:100%;container-type:inline-size}
.nm-canvas>svg{width:100%;height:100%;overflow:visible}
.nm-canvas g,.nm-canvas use{transition:opacity .26s}
.nm-map .nm-stop{animation:nmIn .4s ease .3s backwards;position:absolute;transform:translate(-50%,-50%);width:clamp(20px,5cqw,30px);height:clamp(20px,5cqw,30px);border-radius:50%;background:none}
.nm-map .nm-stop:is(:hover,[aria-expanded=true]){background:#3088ff14}
.nm-stop span{position:absolute;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;max-width:12.5cqw;letter-spacing:-.15px;border-radius:4px;padding:0 3px;background:var(--mui-panel);font-weight:var(--mui-weight-medium);font-size:1.579cqw;line-height:2.1053cqw;transition:color .26s,opacity .26s}
.nm-fade{animation:nmIn .5s ease both}
.nm-map .mu-inspector{width:min(256px,100%);padding:11px 10px;animation:nmPop .18s var(--mu-ease) both;border-radius:8px}
.nm-map .mu-head{line-height:18px;gap:6px;margin:0 0 8px}
.nm-map .mu-inspector .mu-icon{width:18px;height:18px;border-radius:5px}
.nm-map .mu-inspector .mu-dismiss{top:9px;right:6px;width:22px;height:22px;border-radius:5px}
.nm-map .mu-inspector .mu-dismiss:focus{outline:2px solid var(--mu-focus,var(--mui-blue));outline-offset:2px}
.nm-ring{transform-box:fill-box;transform-origin:center;transition:transform .2s var(--mu-ease),stroke .2s,opacity .26s}
.nm-ring[data-open=true]{transform:scale(1.15)}
.nm-section{margin-top:8px;border-top:1px solid var(--line);padding-top:7px}
.nm-model,.nm-tool,.nm-list{display:flex;align-items:center;gap:6px;line-height:18px}
.nm-model{color:var(--sub)}
.nm-tool{color:var(--mui-text);margin-top:4px}
.nm-list{height:22px;position:relative;color:var(--sub);gap:9px;padding-left:2px}
.nm-list[data-passed=true]{color:var(--mui-text)}
.nm-list i{height:11px;width:11px;border-radius:50%;border:2.5px solid var(--rail);position:relative}
.nm-list:not(:last-child) i:after{content:"";position:absolute;width:2.5px;top:8.5px;height:11px;background:var(--rail);left:50%;transform:translateX(-50%)}
.nm-list[data-passed=false] i{opacity:.32}
.nm-tags{display:flex;gap:4px;margin-bottom:9px}
.nm-tags~.nm-section{padding-top:8px}
.nm-tags~.nm-section:has(.nm-tool){padding-top:4px}
.nm-tags span[data-state=done]{background:var(--mui-green-soft);color:var(--mui-green-text)}
.nm-tags span[data-state=running]{background:var(--mui-blue-soft);color:var(--mui-blue)}
.nm-detail .mu-small,.nm-tags small{font-variant-numeric:tabular-nums}
.nm-tags~.nm-section:has(.nm-tool){padding-bottom:0}
.nm-tags~.nm-section .mu-small{font-weight:var(--mui-weight-regular)}
.nm-map .nm-tags~.mu-actions{padding-top:8px;margin-top:8px}
.nm-map .mu-actions button[data-primary]{box-shadow:none;background:var(--mu-black);color:var(--mui-panel)}
.nm-tags span{border-radius:5px;line-height:16px;background:var(--nm-tag,var(--soft));font-size:11px;padding:1px 6px;overflow:hidden}
.nm-tags span[data-state=waiting]{background:var(--mui-amber-soft);color:var(--mui-amber)}
.nm-tags small{color:var(--sub);font-size:12px;line-height:16px;align-self:center}
.nm-map .mu-actions{gap:6px;margin-top:7px;padding-top:7px;border-top:1px solid var(--line)}
.nm-map .mu-actions button{font-size:13px;line-height:16px;color:var(--mu-black)}
.nm-pixels{width:12px;height:12px;background:radial-gradient(currentColor 1.4px,transparent 1.6px) 0 0/4px 4px}
.nm-map .nm-stop[data-here=true]:is(:hover,[aria-expanded=true]){background:none;box-shadow:none}
.nm-map .nm-stop:not([data-here=true]):is(:hover,[aria-expanded=true]){background:none}
@keyframes nmPop{from{opacity:0;transform:translateY(-3px) scale(.98)}}
@keyframes nmPixel{50%{opacity:.2}}
.nm-detail+.nm-detail{margin-top:4px}.nm-detail{display:flex;gap:6px;align-items:center;flex-wrap:wrap;line-height:16px;color:var(--mui-text);font-weight:var(--mui-weight-medium)}
@keyframes nmIn{from{opacity:0}}
`;export{Ce as AgentMetroMap};
