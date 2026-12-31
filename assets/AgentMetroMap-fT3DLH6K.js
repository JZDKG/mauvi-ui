import{r as l,a as te,u as ae,j as e,M as re,C as oe,m as L,b as A,A as se,ax as me,ay as ne,I as de}from"./index-CNnMZKIm.js";import"./react-DMLTzzU2.js";const ue={title:"Agent Metro",mapAria:"Multi-agent workflow metro map",linesSummary:(a,n)=>n>0?`${a} ${a===1?"line":"lines"} · ${n} active`:`${a} ${a===1?"line":"lines"}`,statusDone:"Done",approvalsSummary:a=>`${a} pending approval`,statusActive:"Active",statusWaiting:"Waiting",statusQueued:"Queued",statusApproval:"Needs approval",statusFailed:"Failed",sharedTag:"Handoff",approve:"Approve",approveAria:(a,n)=>`Approve ${n} on ${a}`,lineFocusAria:(a,n,h)=>`${a} line, ${n} of ${h} stations done`,stationAria:(a,n,h,r,d)=>`${a} — ${n}: ${h}${r?", shared handoff station":""}${d?` (${d})`:""}`,legendDone:"Done",legendActive:"Active",legendApproval:"Approval",legendQueued:"Queued",legendShared:"Handoff",empty:"No agent lines scheduled",approvalFailed:"Approval failed. Try again.",approvedAnnouncement:(a,n)=>`Approved ${n} on ${a}`},X=["var(--mui-mm-line-0)","var(--mui-mm-line-1)","var(--mui-mm-line-2)","var(--mui-mm-line-3)"],le=[],C=24,N=124,H=44,b=22,T=8,F=A.ease.out,w=a=>C+a*N+N/2,B=(a,n)=>JSON.stringify([a,n]);function pe({line:a,station:n,labels:h,onApprove:r,onAccepted:d}){const{busy:y,failed:R,run:z}=me(),j=ne(),$=l.useRef(j);return l.useEffect(()=>{$.current=j},[j]),e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-mm-approve-btn",disabled:!r||!j,"aria-busy":y,"aria-disabled":y||!r||!j,"aria-label":h.approveAria(a.name,n.label),onClick:v=>{if(!r||y)return;const E=v.currentTarget;z(()=>r(a.id,n.id),()=>{$.current&&d(E)})},children:[e.jsx(de,{size:11}),e.jsx("span",{children:h.approve})]}),R&&e.jsx("span",{role:"alert",className:"mui-action-error",children:h.approvalFailed})]})}function G(a){return a==="done"||a==="active"||a==="approval"||a==="failed"}function V({size:a=12}){return e.jsxs("svg",{width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"7.5",r:"3.5"}),e.jsx("path",{d:"M5.5 19.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"})]})}function ve({lines:a=le,onApprove:n,labels:h}){const r=l.useMemo(()=>te(ue,h),[h]),d=ae(),y=l.useRef(new Map),[R,z]=l.useState(null),[j,$]=l.useState(null),[v,E]=l.useState(null),[O,q]=l.useState(()=>new Set),[J,Y]=l.useState("");l.useEffect(()=>{q(i=>{if(!i.size)return i;const p=new Set;for(const x of a)for(const g of x.stations){const k=B(x.id,g.id);g.status==="approval"&&i.has(k)&&p.add(k)}return p.size===i.size?i:p})},[a]),l.useEffect(()=>{v&&!a.some(i=>i.id===v)&&E(null)},[a,v]);const Z=l.useMemo(()=>({done:r.statusDone,active:r.statusActive,waiting:r.statusWaiting,queued:r.statusQueued,approval:r.statusApproval,failed:r.statusFailed}),[r]),f=l.useMemo(()=>a.map((i,p)=>({...i,resolvedColor:i.color||X[p%X.length],stations:i.stations.map(x=>{const g=B(i.id,x.id),k=x.status==="approval"&&O.has(g)?"done":x.status;return{...x,effectiveStatus:k}})})),[a,O]),Q=i=>f.reduce((p,x)=>p+x.stations.filter(g=>g.effectiveStatus===i).length,0),U=Q("active"),P=Q("approval"),ee=l.useMemo(()=>f.reduce((i,p)=>Math.max(i,p.stations.length),0),[f]),I=R??j??v;return e.jsx(re,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-mm",role:"group","aria-label":r.mapAria,children:[e.jsx(oe,{name:"AgentMetroMap",css:ce}),e.jsx("span",{className:"mui-mm-sr",role:"status","aria-live":"polite",children:J}),e.jsxs("div",{className:"mui-mm-head",children:[e.jsx("span",{className:"mui-mm-title",children:r.title}),e.jsxs("span",{className:"mui-mm-meta",children:[U>0&&e.jsx("i",{className:"mui-mm-live-dot","aria-hidden":"true"}),e.jsx("span",{children:r.linesSummary(f.length,U)}),P>0&&e.jsxs("span",{children:["· ",r.approvalsSummary(P)]})]})]}),f.length===0?e.jsx("div",{className:"mui-mm-empty",children:r.empty}):e.jsx("div",{className:"mui-mm-scroll",children:e.jsx("div",{className:"mui-mm-rows",style:{minWidth:`calc(var(--mui-mm-route-width) + ${C+Math.max(ee,1)*N+16}px)`},children:f.map((i,p)=>{const x=I!==null&&I!==i.id,g=I===i.id,k=i.stations.filter(t=>t.effectiveStatus==="done").length,S=i.stations.length,W=C+Math.max(S,1)*N+16,ie=S>0?w(0):C+32,D=S>0&&G(i.stations[0].effectiveStatus),_=f[p-1],K=f[p+1];return e.jsxs(L.div,{className:`mui-mm-row${x?" is-dim":""}${g?" is-focus":""}`,initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{opacity:{duration:d?0:A.duration.base,ease:F},y:{duration:d?0:A.duration.slow,delay:d?0:Math.min(p,8)*A.stagger,ease:F}},onMouseEnter:()=>z(i.id),onMouseLeave:()=>z(t=>t===i.id?null:t),onFocusCapture:()=>$(i.id),onBlurCapture:t=>{t.currentTarget.contains(t.relatedTarget)||$(s=>s===i.id?null:s)},children:[e.jsx("div",{className:"mui-mm-line-col",children:e.jsxs("button",{ref:t=>{t?y.current.set(i.id,t):y.current.delete(i.id)},type:"button",className:`mui-mm-route${v===i.id?" is-pinned":""}`,"aria-pressed":v===i.id,"aria-description":r.lineFocusAria(i.name,k,S),onClick:()=>E(t=>t===i.id?null:i.id),children:[e.jsx("span",{className:"mui-mm-route-bar",style:{background:i.resolvedColor},"aria-hidden":"true"}),e.jsxs("span",{className:"mui-mm-route-text",children:[e.jsx("span",{className:"mui-mm-route-name",children:i.name}),e.jsxs("span",{className:"mui-mm-route-count",children:[k,"/",S]})]})]})}),e.jsxs("div",{className:"mui-mm-track-col",style:{width:W},children:[i.stations.map((t,s)=>{if(!t.shared||!K)return null;const c=K.stations.findIndex(M=>M.shared&&M.id===t.id);if(c<0)return null;const o=w(s),u=w(c),m=o+(c<s?-1:1)*N/2;return e.jsxs("span",{className:"mui-mm-transfer","aria-hidden":"true",style:{left:m,top:b+4},children:[e.jsx("span",{style:{left:Math.min(o-m,0),width:N/2,borderLeftWidth:o<m?2:0,borderRightWidth:o>m?2:0}}),e.jsx("span",{style:{left:Math.min(u-m,0),width:Math.abs(u-m),borderLeftWidth:u<m?2:0,borderRightWidth:u>m?2:0}})]},t.id)}),e.jsxs("div",{className:"mui-mm-rail-strip",style:{width:W,height:H},children:[e.jsxs("svg",{className:"mui-mm-svg",width:W,height:H,viewBox:`0 0 ${W} ${H}`,"aria-hidden":"true",children:[e.jsx("circle",{cx:8,cy:8,r:2.5,fill:D?i.resolvedColor:"var(--mui-border-strong)"}),e.jsx("path",{d:`M 8 8 V ${b-T} A ${T} ${T} 0 0 0 ${8+T} ${b} H ${ie}`,fill:"none",stroke:D?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:D?4:2,strokeLinecap:"round",strokeLinejoin:"round",strokeDasharray:D?void 0:"4 4"}),i.stations.map((t,s)=>{const c=w(s),o=i.stations[s+1],u=o?w(s+1):null,m=o!==void 0&&t.effectiveStatus==="done"&&G(o.effectiveStatus);return e.jsxs("g",{children:[t.shared&&(_==null?void 0:_.stations.some(M=>M.shared&&M.id===t.id))&&e.jsx("path",{d:`M ${c} -4 V ${b}`,fill:"none",stroke:"var(--mui-faint)",strokeWidth:2,strokeDasharray:"3 3"}),u!==null&&e.jsx("line",{x1:c,y1:b,x2:u,y2:b,stroke:m?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:m?4:2,strokeLinecap:"round",strokeDasharray:m?void 0:"4 4"})]},t.id)})]}),i.stations.map((t,s)=>{if(d||t.effectiveStatus!=="active")return null;const c=w(s),o=s>0?w(s-1)+16:18,u=c-15,m=Math.max(o,u-38);return e.jsx(L.span,{className:"mui-mm-train",style:{top:b-3,left:0,background:i.resolvedColor,boxShadow:`0 0 0 2px var(--mui-panel), 0 0 10px ${i.resolvedColor}`},"aria-hidden":"true",initial:{x:m,opacity:.35},animate:{x:[m,u-4,m],opacity:[.45,1,.45]},transition:{duration:2.2,repeat:1/0,ease:"easeInOut"}},`train-${t.id}`)}),i.stations.map((t,s)=>{const c=w(s),o=t.effectiveStatus,u=r.stationAria(i.name,t.label,Z[o],!!t.shared,t.detail);return e.jsxs("div",{className:`mui-mm-node-wrap status-${o}${t.shared?" is-shared":""}`,style:{left:c,top:b,"--mui-mm-color":i.resolvedColor},role:"img","aria-label":u,children:[o==="active"&&!d&&e.jsx(L.span,{className:"mui-mm-pulse","aria-hidden":"true",animate:{scale:[1,1.85,1],opacity:[.5,0,.5]},transition:{duration:1.8,repeat:1/0,ease:"easeOut"}}),t.shared&&e.jsx("span",{className:"mui-mm-shared-ring","aria-hidden":"true"}),e.jsxs(L.span,{layout:!1,className:`mui-mm-dot status-${o}`,initial:d?!1:{scale:.8},animate:{scale:1},transition:{duration:d?0:A.duration.base,ease:F},children:[o==="approval"&&e.jsx(V,{size:12}),o==="failed"&&e.jsx("svg",{width:"8",height:"8",viewBox:"0 0 10 10","aria-hidden":"true",children:e.jsx("path",{d:"M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"})})]},`${t.id}-${o}`)]},t.id)})]}),e.jsx("div",{className:"mui-mm-stations",style:{paddingLeft:C},children:i.stations.map(t=>{const s=t.effectiveStatus;return e.jsxs("div",{className:`mui-mm-station-cell status-${s}`,style:{width:N},children:[e.jsx("span",{className:"mui-mm-st-label",children:t.label}),t.shared&&e.jsx("span",{className:"mui-mm-st-shared",children:r.sharedTag}),t.detail&&e.jsx("span",{className:"mui-mm-st-detail",children:t.detail}),e.jsx(se,{initial:!1,children:s==="approval"&&e.jsx(L.div,{className:"mui-mm-approve-wrap",initial:d?!1:{opacity:0,y:-4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.94,y:-2},transition:{duration:d?0:A.duration.fast,ease:F},children:e.jsx(pe,{line:i,station:t,labels:r,onApprove:n,onAccepted:c=>{var u;const o=B(i.id,t.id);q(m=>new Set(m).add(o)),Y(r.approvedAnnouncement(i.name,t.label)),document.activeElement===c&&((u=y.current.get(i.id))==null||u.focus({preventScroll:!0}))}})},"approve-wrap")})]},t.id)})})]})]},i.id)})})}),e.jsxs("div",{className:"mui-mm-legend","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot done"}),e.jsx("span",{children:r.legendDone})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot active"}),e.jsx("span",{children:r.legendActive})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot approval",children:e.jsx(V,{size:10})}),e.jsx("span",{children:r.legendApproval})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot queued"}),e.jsx("span",{children:r.legendQueued})]}),e.jsxs("span",{className:"mui-mm-leg-item shared",children:[e.jsx("i",{className:"mui-mm-leg-dot shared-ring"}),e.jsx("span",{children:r.legendShared})]})]})]})})}const ce=`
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
  display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:11px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mm-title{font-size:13px;font-weight:600}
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
  align-self:stretch;flex:none;width:var(--mui-mm-route-width);padding:5px 10px 5px 14px;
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

@container (max-width:480px){
  .mui-mm-scroll{--mui-mm-route-width:90px}
  .mui-mm-line-col{padding-inline:4px}
  .mui-mm-route{gap:5px;padding-inline:4px}
  .mui-mm-route-name{white-space:normal;overflow-wrap:anywhere}
  .mui-mm-meta{margin-left:0}
}
.mui-mm-track-col{position:relative;align-self:stretch;flex:none;padding:4px 16px 12px 0}
.mui-mm-track-col:has(.mui-mm-transfer){padding-bottom:20px}
.mui-mm-transfer{position:absolute;bottom:9px;pointer-events:none;color:var(--mui-faint)}
.mui-mm-transfer::before{content:"";position:absolute;top:16px;bottom:0;border-left:2px dashed}
.mui-mm-transfer span{position:absolute;border:0 dashed}
.mui-mm-transfer span:first-child{top:0;height:16px;border-bottom-width:2px}
.mui-mm-transfer span:last-child{top:100%;height:10px;border-top-width:2px}
.mui-mm-rail-strip{position:relative}
.mui-mm-svg{overflow:visible;position:absolute;left:0;top:0;display:block;pointer-events:none}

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
  border:2px solid var(--mui-faint);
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
  font-size:11.5px;font-weight:600;color:var(--mui-muted);line-height:1;
}
.mui-mm-st-detail{
  max-width:100%;font-size:12px;line-height:1.3;color:var(--mui-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}

.mui-mm-approve-wrap{margin-top:4px}
.mui-mm-approve-wrap .mui-action-error{display:block;margin:4px 0;font-size:12px}
.mui-mm-approve-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  min-height:30px;padding:0 9px;border-radius:7px;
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
`;export{ve as AgentMetroMap};
