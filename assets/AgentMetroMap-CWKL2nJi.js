import{r as m,a as ee,u as ie,j as e,M as ae,C as te,m as M,b as N,A as re,ax as se,ay as oe,I as me}from"./index-CJ1VxFDL.js";import"./react-DMLTzzU2.js";const ne={title:"Agent Metro",mapAria:"Multi-agent workflow metro map",linesSummary:(t,o)=>o>0?`${t} ${t===1?"line":"lines"} · ${o} active`:`${t} ${t===1?"line":"lines"}`,statusDone:"Done",statusActive:"Active",statusWaiting:"Waiting",statusQueued:"Queued",statusApproval:"Needs approval",statusFailed:"Failed",sharedTag:"Handoff",approve:"Approve",approveAria:(t,o)=>`Approve ${o} on ${t}`,lineFocusAria:(t,o,v)=>`${t} line, ${o} of ${v} stations done`,stationAria:(t,o,v,r,s)=>`${t} — ${o}: ${v}${r?", shared handoff station":""}${s?` (${s})`:""}`,legendDone:"Done",legendActive:"Active",legendApproval:"Approval",legendQueued:"Queued",legendShared:"Handoff",empty:"No agent lines scheduled",approvalFailed:"Approval failed. Try again.",approvedAnnouncement:(t,o)=>`Approved ${o} on ${t}`},Q=["var(--mui-mm-line-0)","var(--mui-mm-line-1)","var(--mui-mm-line-2)","var(--mui-mm-line-3)"],de=[],L=24,C=124,F=44,f=22,x=8,W=N.ease.out,$=t=>L+t*C+C/2,H=(t,o)=>JSON.stringify([t,o]);function ue({line:t,station:o,labels:v,onApprove:r,onAccepted:s}){const{busy:y,failed:I,run:z}=se(),j=oe(),A=m.useRef(j);return m.useEffect(()=>{A.current=j},[j]),e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-mm-approve-btn",disabled:!r||!j,"aria-busy":y,"aria-disabled":y||!r||!j,"aria-label":v.approveAria(t.name,o.label),onClick:b=>{if(!r||y)return;const E=b.currentTarget;z(()=>r(t.id,o.id),()=>{A.current&&s(E)})},children:[e.jsx(me,{size:11}),e.jsx("span",{children:v.approve})]}),I&&e.jsx("span",{role:"alert",className:"mui-action-error",children:v.approvalFailed})]})}function U(t){return t==="done"||t==="active"||t==="approval"||t==="failed"}function P({size:t=12}){return e.jsxs("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"7.5",r:"3.5"}),e.jsx("path",{d:"M5.5 19.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"})]})}function xe({lines:t=de,onApprove:o,labels:v}){const r=m.useMemo(()=>ee(ne,v),[v]),s=ie(),y=m.useRef(new Map),[I,z]=m.useState(null),[j,A]=m.useState(null),[b,E]=m.useState(null),[_,B]=m.useState(()=>new Set),[K,V]=m.useState("");m.useEffect(()=>{B(i=>{if(!i.size)return i;const n=new Set;for(const d of t)for(const w of d.stations){const k=H(d.id,w.id);w.status==="approval"&&i.has(k)&&n.add(k)}return n.size===i.size?i:n})},[t]),m.useEffect(()=>{b&&!t.some(i=>i.id===b)&&E(null)},[t,b]);const X=m.useMemo(()=>({done:r.statusDone,active:r.statusActive,waiting:r.statusWaiting,queued:r.statusQueued,approval:r.statusApproval,failed:r.statusFailed}),[r]),h=m.useMemo(()=>t.map((i,n)=>({...i,resolvedColor:i.color||Q[n%Q.length],stations:i.stations.map(d=>{const w=H(i.id,d.id),k=d.status==="approval"&&_.has(w)?"done":d.status;return{...d,effectiveStatus:k}})})),[t,_]),O=m.useMemo(()=>{const i=[];return h.forEach((n,d)=>{n.stations.some(w=>w.shared)&&i.push(d)}),i},[h]),q=m.useMemo(()=>h.reduce((i,n)=>i+n.stations.filter(d=>d.effectiveStatus==="active"||d.effectiveStatus==="approval").length,0),[h]),G=m.useMemo(()=>h.reduce((i,n)=>Math.max(i,n.stations.length),0),[h]),R=I??j??b;return e.jsx(ae,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-mm",role:"group","aria-label":r.mapAria,children:[e.jsx(te,{name:"AgentMetroMap",css:le}),e.jsx("span",{className:"mui-mm-sr",role:"status","aria-live":"polite",children:K}),e.jsxs("div",{className:"mui-mm-head",children:[e.jsx("span",{className:"mui-mm-title",children:r.title}),e.jsxs("span",{className:"mui-mm-meta",children:[q>0&&e.jsx("i",{className:"mui-mm-live-dot","aria-hidden":"true"}),e.jsx("span",{children:r.linesSummary(h.length,q)})]})]}),h.length===0?e.jsx("div",{className:"mui-mm-empty",children:r.empty}):e.jsx("div",{className:"mui-mm-scroll",children:e.jsx("div",{className:"mui-mm-rows",style:{minWidth:136+L+Math.max(G,1)*C+20},children:h.map((i,n)=>{const d=R!==null&&R!==i.id,w=R===i.id,k=i.stations.filter(a=>a.effectiveStatus==="done").length,S=i.stations.length,D=L+Math.max(S,1)*C+16,J=S>0?$(0):L+32,T=S>0&&U(i.stations[0].effectiveStatus),Y=O.some(a=>a<n),Z=O.some(a=>a>n);return e.jsxs(M.div,{className:`mui-mm-row${d?" is-dim":""}${w?" is-focus":""}`,initial:s?!1:{opacity:0,y:6},animate:{opacity:d?.36:1,y:0},transition:{opacity:{duration:s?0:N.duration.base,ease:W},y:{duration:s?0:N.duration.slow,delay:s?0:Math.min(n,8)*N.stagger,ease:W}},onMouseEnter:()=>z(i.id),onMouseLeave:()=>z(a=>a===i.id?null:a),onFocusCapture:()=>A(i.id),onBlurCapture:a=>{a.currentTarget.contains(a.relatedTarget)||A(u=>u===i.id?null:u)},children:[e.jsx("div",{className:"mui-mm-line-col",children:e.jsxs("button",{ref:a=>{a?y.current.set(i.id,a):y.current.delete(i.id)},type:"button",className:`mui-mm-route${b===i.id?" is-pinned":""}`,"aria-pressed":b===i.id,"aria-description":r.lineFocusAria(i.name,k,S),onClick:()=>E(a=>a===i.id?null:i.id),children:[e.jsx("span",{className:"mui-mm-route-bar",style:{background:i.resolvedColor},"aria-hidden":"true"}),e.jsxs("span",{className:"mui-mm-route-text",children:[e.jsx("span",{className:"mui-mm-route-name",children:i.name}),e.jsxs("span",{className:"mui-mm-route-count",children:[k,"/",S]})]})]})}),e.jsxs("div",{className:"mui-mm-track-col",style:{width:D},children:[e.jsxs("div",{className:"mui-mm-rail-strip",style:{width:D,height:F},children:[e.jsxs("svg",{className:"mui-mm-svg",width:D,height:F,viewBox:`0 0 ${D} ${F}`,"aria-hidden":"true",children:[e.jsx("circle",{cx:8,cy:8,r:2.5,fill:T?i.resolvedColor:"var(--mui-border-strong)"}),e.jsx("path",{d:`M 8 8 V ${f-x} A ${x} ${x} 0 0 0 ${8+x} ${f} H ${J}`,fill:"none",stroke:T?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:T?4:2,strokeLinecap:"round",strokeLinejoin:"round",strokeDasharray:T?void 0:"4 4"}),i.stations.map((a,u)=>{const c=$(u),l=i.stations[u+1],p=l?$(u+1):null,g=l!==void 0&&a.effectiveStatus==="done"&&U(l.effectiveStatus);return e.jsxs("g",{children:[a.shared&&Y&&e.jsx("path",{d:`M ${c-16} 0 V ${f-x} A ${x} ${x} 0 0 0 ${c-16+x} ${f} H ${c}`,fill:"none",stroke:"var(--mui-border-strong)",strokeWidth:2,strokeDasharray:"3 3"}),a.shared&&(Z||h.length===1)&&e.jsx("path",{d:`M ${c} ${f} H ${c+16-x} A ${x} ${x} 0 0 1 ${c+16} ${f+x} V ${h.length===1?38:F}`,fill:"none",stroke:"var(--mui-border-strong)",strokeWidth:2,strokeDasharray:"3 3"}),p!==null&&e.jsx("line",{x1:c,y1:f,x2:p,y2:f,stroke:g?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:g?4:2,strokeLinecap:"round",strokeDasharray:g?void 0:"4 4"})]},a.id)})]}),i.stations.map((a,u)=>{if(a.effectiveStatus!=="active")return null;const c=$(u),l=u>0?$(u-1)+16:18,p=c-15,g=Math.max(l,p-38);return e.jsx(M.span,{className:"mui-mm-train",style:{top:f-3,left:0,background:i.resolvedColor,boxShadow:`0 0 0 2px var(--mui-panel), 0 0 10px ${i.resolvedColor}`},"aria-hidden":"true",initial:{x:s?p-5:g,opacity:s?1:.35},animate:s?{x:p-5,opacity:1}:{x:[g,p-4,g],opacity:[.45,1,.45]},transition:s?{duration:0}:{duration:2.2,repeat:1/0,ease:"easeInOut"}},`train-${a.id}`)}),i.stations.map((a,u)=>{const c=$(u),l=a.effectiveStatus,p=r.stationAria(i.name,a.label,X[l],!!a.shared,a.detail);return e.jsxs("div",{className:`mui-mm-node-wrap status-${l}${a.shared?" is-shared":""}`,style:{left:c,top:f,"--mui-mm-color":i.resolvedColor},role:"img","aria-label":p,children:[l==="active"&&!s&&e.jsx(M.span,{className:"mui-mm-pulse","aria-hidden":"true",animate:{scale:[1,1.85,1],opacity:[.5,0,.5]},transition:{duration:1.8,repeat:1/0,ease:"easeOut"}}),a.shared&&e.jsx("span",{className:"mui-mm-shared-ring","aria-hidden":"true"}),e.jsxs(M.span,{layout:!1,className:`mui-mm-dot status-${l}`,initial:s?!1:{scale:.8},animate:{scale:1},transition:{duration:s?0:N.duration.base,ease:W},children:[l==="approval"&&e.jsx(P,{size:12}),l==="failed"&&e.jsx("svg",{width:"8",height:"8",viewBox:"0 0 10 10","aria-hidden":"true",children:e.jsx("path",{d:"M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"})})]},`${a.id}-${l}`)]},a.id)})]}),e.jsx("div",{className:"mui-mm-stations",style:{paddingLeft:L},children:i.stations.map(a=>{const u=a.effectiveStatus;return e.jsxs("div",{className:`mui-mm-station-cell status-${u}`,style:{width:C},children:[e.jsx("span",{className:"mui-mm-st-label",children:a.label}),a.shared&&e.jsx("span",{className:"mui-mm-st-shared",children:r.sharedTag}),a.detail&&e.jsx("span",{className:"mui-mm-st-detail",children:a.detail}),e.jsx(re,{initial:!1,children:u==="approval"&&e.jsx(M.div,{className:"mui-mm-approve-wrap",initial:s?!1:{opacity:0,y:-4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:s?{opacity:0}:{opacity:0,scale:.94,y:-2},transition:{duration:s?0:N.duration.fast,ease:W},children:e.jsx(ue,{line:i,station:a,labels:r,onApprove:o,onAccepted:c=>{var p;const l=H(i.id,a.id);B(g=>new Set(g).add(l)),V(r.approvedAnnouncement(i.name,a.label)),document.activeElement===c&&((p=y.current.get(i.id))==null||p.focus({preventScroll:!0}))}})},"approve-wrap")})]},a.id)})})]})]},i.id)})})}),e.jsxs("div",{className:"mui-mm-legend","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot done"}),e.jsx("span",{children:r.legendDone})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot active"}),e.jsx("span",{children:r.legendActive})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot approval",children:e.jsx(P,{size:10})}),e.jsx("span",{children:r.legendApproval})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot queued"}),e.jsx("span",{children:r.legendQueued})]}),e.jsxs("span",{className:"mui-mm-leg-item shared",children:[e.jsx("i",{className:"mui-mm-leg-dot shared-ring"}),e.jsx("span",{children:r.legendShared})]})]})]})})}const le=`
.mui-mm,.mui-mm *{box-sizing:border-box}
.mui-mm{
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
[data-theme="dark"] .mui-mm{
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
  display:flex;align-items:center;gap:8px;padding:11px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mm-title{font-size:13px;font-weight:600}
.mui-mm-meta{
  margin-left:auto;display:inline-flex;align-items:center;gap:6px;
  font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;
}
.mui-mm-live-dot{
  width:6px;height:6px;border-radius:50%;background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-live-dot{animation:mui-mm-blink 1.5s ease-in-out infinite}
}
@keyframes mui-mm-blink{0%,100%{opacity:1}50%{opacity:.35}}

.mui-mm-empty{padding:24px 16px;text-align:center;color:var(--mui-faint);font-size:12.5px}

.mui-mm-scroll{
  overflow-x:auto;
  overscroll-behavior-x:contain;
  -webkit-overflow-scrolling:touch;
  scrollbar-width:thin;
}
.mui-mm-rows{display:flex;flex-direction:column}

.mui-mm-row{
  display:flex;align-items:flex-start;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-panel);
  transition:filter var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mm-row:last-child{border-bottom:0}
.mui-mm-row.is-dim{filter:grayscale(.82)}
.mui-mm-row.is-focus{background:var(--mui-surface)}

.mui-mm-line-col{
  position:sticky;left:0;z-index:3;
  flex:none;width:136px;padding:11px 10px 11px 14px;
  background:inherit;
}
.mui-mm-route{
  display:flex;align-items:center;gap:8px;width:100%;min-height:32px;
  padding:5px 8px;border:1px solid transparent;border-radius:9px;
  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast);
}
.mui-mm-route:hover{background:var(--mui-surface-2)}
.mui-mm-route.is-pinned{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mm-route:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:-2px;
}
.mui-mm-route-bar{
  flex:none;width:4px;height:18px;border-radius:99px;
}
.mui-mm-route-text{
  min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;
}
.mui-mm-route-name{
  font-size:12.5px;font-weight:600;line-height:1.2;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-route-count{
  font:500 11px/1.2 var(--mui-mono);color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-mm-track-col{flex:none;padding:4px 16px 12px 0}
.mui-mm-rail-strip{position:relative}
.mui-mm-svg{position:absolute;left:0;top:0;display:block;pointer-events:none}

.mui-mm-train{
  position:absolute;z-index:1;width:10px;height:6px;border-radius:99px;
  pointer-events:none;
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
  background:var(--mui-amber-soft);
}
.mui-mm-dot.status-queued{
  border:2px solid var(--mui-border-strong);
  background:var(--mui-panel);
}
.mui-mm-dot.status-approval{
  width:22px;height:22px;
  border:1.5px solid var(--mui-amber);
  background:var(--mui-amber-soft);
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
  max-width:100%;font-size:12px;font-weight:550;line-height:1.3;
  color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-station-cell.status-queued .mui-mm-st-label,
.mui-mm-station-cell.status-waiting .mui-mm-st-label{
  color:var(--mui-muted);font-weight:500;
}
.mui-mm-station-cell.status-approval .mui-mm-st-label{
  color:var(--mui-text);font-weight:600;
}
.mui-mm-station-cell.status-failed .mui-mm-st-label{
  color:var(--mui-red);font-weight:600;
}
.mui-mm-st-shared{
  display:inline-flex;align-items:center;height:16px;padding:0 6px;
  border-radius:99px;background:var(--mui-surface-2);
  border:1px solid var(--mui-border);
  font-size:10px;font-weight:600;color:var(--mui-muted);line-height:1;
}
.mui-mm-st-detail{
  max-width:100%;font-size:11px;line-height:1.3;color:var(--mui-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}

.mui-mm-approve-wrap{margin-top:4px}
.mui-mm-approve-wrap .mui-action-error{display:block;margin:4px 0;font-size:12px}
.mui-mm-approve-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  min-height:24px;padding:0 9px;border-radius:7px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 48%,var(--mui-border));
  background:var(--mui-amber-soft);color:var(--mui-text);
  font:600 11.5px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-mm-approve-btn svg{color:var(--mui-amber);flex:none}
.mui-mm-approve-btn:hover:not(:disabled){
  background:color-mix(in srgb,var(--mui-amber) 22%,var(--mui-amber-soft));
  border-color:var(--mui-amber);
}
.mui-mm-approve-btn:active:not(:disabled){transform:scale(var(--mui-press))}
.mui-mm-approve-btn[aria-busy="true"]{opacity:.7;cursor:progress}
.mui-mm-approve-btn:disabled{opacity:.55;cursor:default}
.mui-mm-approve-btn:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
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
  border:1.8px solid var(--mui-border-strong);background:var(--mui-panel);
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
`;export{xe as AgentMetroMap};
