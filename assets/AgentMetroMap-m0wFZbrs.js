import{r as d,a as te,u as ae,j as e,M as re,C as oe,m as E,b as R,A as se,ax as me,ay as ne,I as ue}from"./index-OufRr5Iu.js";import"./react-DMLTzzU2.js";const de={title:"Agent Metro",mapAria:"Multi-agent workflow metro map",linesSummary:(t,o)=>o>0?`${t} ${t===1?"line":"lines"} · ${o} active`:`${t} ${t===1?"line":"lines"}`,statusDone:"Done",approvalsSummary:t=>`${t} pending approval`,statusActive:"Active",statusWaiting:"Waiting",statusQueued:"Queued",statusApproval:"Needs approval",statusFailed:"Failed",sharedTag:"Handoff",approve:"Approve",approveAria:(t,o)=>`Approve ${o} on ${t}`,lineFocusAria:(t,o,l)=>`${t} line, ${o} of ${l} stations done`,stationAria:(t,o,l,r,s)=>`${t} — ${o}: ${l}${r?", shared handoff station":""}${s?` (${s})`:""}`,legendDone:"Done",legendActive:"Active",legendApproval:"Approval",legendQueued:"Queued",legendShared:"Handoff",empty:"No agent lines scheduled",approvalFailed:"Approval failed. Try again.",approvedAnnouncement:(t,o)=>`Approved ${o} on ${t}`},K=["var(--mui-mm-line-0)","var(--mui-mm-line-1)","var(--mui-mm-line-2)","var(--mui-mm-line-3)"],le=[],$=24,N=124,_=4,F=44,w=22,T=8,H=R.ease.out,b=t=>$+t*N+N/2,W=(t,o)=>JSON.stringify([t,o]);function ce(t,o,l){const r=t+(o<t?-1:1)*N/2,s=18,n=l-_-w-10,c=6,y=Math.sign(r-t)*c,v=Math.sign(o-r)*c;return[`M ${t} 0 V ${s-c} Q ${t} ${s} ${t+y} ${s}`,`H ${r-y} Q ${r} ${s} ${r} ${s+c}`,`V ${n-c} Q ${r} ${n} ${r+v} ${n}`,`H ${o-v} Q ${o} ${n} ${o} ${n+c} V ${l}`].join(" ")}function pe({links:t}){const o=d.useRef(null),[l,r]=d.useState(0);return d.useEffect(()=>{const s=o.current;if(typeof ResizeObserver>"u"){r(s.clientHeight);return}const n=new ResizeObserver(([c])=>r(c.contentRect.height));return n.observe(s),()=>n.disconnect()},[]),e.jsx("svg",{ref:o,className:"mui-mm-handoffs",style:{top:_+w},width:"100%",height:"100%","aria-hidden":"true",fill:"none",stroke:"var(--mui-faint)",strokeWidth:1.5,strokeDasharray:"3 4",strokeLinecap:"round",children:l>0&&t.map(({id:s,from:n,to:c})=>e.jsx("path",{className:"mui-mm-transfer",d:ce(n,c,l)},s))})}function xe({line:t,station:o,labels:l,onApprove:r,onAccepted:s}){const{busy:n,failed:c,run:y}=me(),v=ne(),A=d.useRef(v);return d.useEffect(()=>{A.current=v},[v]),e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-mm-approve-btn",disabled:!r||!v,"aria-busy":n,"aria-disabled":n||!r||!v,"aria-label":l.approveAria(t.name,o.label),onClick:f=>{if(!r||n)return;const M=f.currentTarget;y(()=>r(t.id,o.id),()=>{A.current&&s(M)})},children:[e.jsx(ue,{size:11}),e.jsx("span",{children:l.approve})]}),c&&e.jsx("span",{role:"alert",className:"mui-action-error",children:l.approvalFailed})]})}function V(t){return t==="done"||t==="active"||t==="approval"||t==="failed"}function X({size:t=12}){return e.jsxs("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2.1,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"7.5",r:"3.5"}),e.jsx("path",{d:"M5.5 19.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"})]})}function ge({lines:t=le,onApprove:o,labels:l}){const r=d.useMemo(()=>te(de,l),[l]),s=ae(),n=d.useRef(new Map),[c,y]=d.useState(null),[v,A]=d.useState(null),[f,M]=d.useState(null),[Q,I]=d.useState(()=>new Set),[G,J]=d.useState("");d.useEffect(()=>{I(i=>{if(!i.size)return i;const x=new Set;for(const h of t)for(const g of h.stations){const k=W(h.id,g.id);g.status==="approval"&&i.has(k)&&x.add(k)}return x.size===i.size?i:x})},[t]),d.useEffect(()=>{f&&!t.some(i=>i.id===f)&&M(null)},[t,f]);const Y=d.useMemo(()=>({done:r.statusDone,active:r.statusActive,waiting:r.statusWaiting,queued:r.statusQueued,approval:r.statusApproval,failed:r.statusFailed}),[r]),j=d.useMemo(()=>t.map((i,x)=>({...i,resolvedColor:i.color||K[x%K.length],stations:i.stations.map(h=>{const g=W(i.id,h.id),k=h.status==="approval"&&Q.has(g)?"done":h.status;return{...h,effectiveStatus:k}})})),[t,Q]),O=i=>j.reduce((x,h)=>x+h.stations.filter(g=>g.effectiveStatus===i).length,0),B=O("active"),q=O("approval"),Z=d.useMemo(()=>j.reduce((i,x)=>Math.max(i,x.stations.length),0),[j]),D=c??v??f;return e.jsx(re,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-mm",role:"group","aria-label":r.mapAria,children:[e.jsx(oe,{name:"AgentMetroMap",css:he}),e.jsx("span",{className:"mui-mm-sr",role:"status","aria-live":"polite",children:G}),e.jsxs("div",{className:"mui-mm-head",children:[e.jsx("span",{className:"mui-mm-title",children:r.title}),e.jsxs("span",{className:"mui-mm-meta",children:[B>0&&e.jsx("i",{className:"mui-mm-live-dot","aria-hidden":"true"}),e.jsx("span",{children:r.linesSummary(j.length,B)}),q>0&&e.jsxs("span",{children:["· ",r.approvalsSummary(q)]})]})]}),j.length===0?e.jsx("div",{className:"mui-mm-empty",children:r.empty}):e.jsx("div",{className:"mui-mm-scroll",children:e.jsx(E.div,{className:"mui-mm-rows",initial:s?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:s?0:R.duration.slow,ease:H},style:{minWidth:`calc(var(--mui-mm-route-width) + ${$+Math.max(Z,1)*N+16}px)`},children:j.map((i,x)=>{const h=D!==null&&D!==i.id,g=D===i.id,k=i.stations.filter(a=>a.effectiveStatus==="done").length,S=i.stations.length,L=$+Math.max(S,1)*N+16,ee=S>0?b(0):$+32,C=S>0&&V(i.stations[0].effectiveStatus),P=j[x+1],U=i.stations.flatMap((a,m)=>{if(!a.shared||!P)return[];const p=P.stations.findIndex(u=>u.shared&&u.id===a.id);return p<0?[]:[{id:a.id,from:b(m),to:b(p)}]});return e.jsxs("div",{className:`mui-mm-row${h?" is-dim":""}${g?" is-focus":""}`,onMouseEnter:()=>y(i.id),onMouseLeave:()=>y(a=>a===i.id?null:a),onFocusCapture:()=>A(i.id),onBlurCapture:a=>{a.currentTarget.contains(a.relatedTarget)||A(m=>m===i.id?null:m)},children:[e.jsx("div",{className:"mui-mm-line-col",children:e.jsxs("button",{ref:a=>{a?n.current.set(i.id,a):n.current.delete(i.id)},type:"button",className:`mui-mm-route${f===i.id?" is-pinned":""}`,"aria-pressed":f===i.id,"aria-description":r.lineFocusAria(i.name,k,S),onClick:()=>M(a=>a===i.id?null:i.id),children:[e.jsx("span",{className:"mui-mm-route-bar",style:{background:i.resolvedColor},"aria-hidden":"true"}),e.jsxs("span",{className:"mui-mm-route-text",children:[e.jsx("span",{className:"mui-mm-route-name",children:i.name}),e.jsxs("span",{className:"mui-mm-route-count",children:[k,"/",S]})]})]})}),e.jsxs("div",{className:"mui-mm-track-col",style:{width:L,paddingTop:_},children:[U.length>0&&e.jsx(pe,{links:U}),e.jsxs("div",{className:"mui-mm-rail-strip",style:{width:L,height:F},children:[e.jsxs("svg",{className:"mui-mm-svg",width:L,height:F,viewBox:`0 0 ${L} ${F}`,"aria-hidden":"true",children:[e.jsx("circle",{cx:8,cy:8,r:2.5,fill:C?i.resolvedColor:"var(--mui-border-strong)"}),e.jsx("path",{d:`M 8 8 V ${w-T} A ${T} ${T} 0 0 0 ${8+T} ${w} H ${ee}`,fill:"none",stroke:C?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:C?4:2,strokeLinecap:"round",strokeLinejoin:"round",strokeDasharray:C?void 0:"4 4"}),i.stations.map((a,m)=>{const p=i.stations[m+1];if(!p)return null;const u=a.effectiveStatus==="done"&&V(p.effectiveStatus);return e.jsx("line",{x1:b(m),y1:w,x2:b(m+1),y2:w,stroke:u?i.resolvedColor:"var(--mui-border-strong)",strokeWidth:u?4:2,strokeLinecap:"round",strokeDasharray:u?void 0:"4 4"},a.id)})]}),i.stations.map((a,m)=>{if(s||a.effectiveStatus!=="active"||m>0&&i.stations[m-1].effectiveStatus!=="done")return null;const p=m>0?b(m-1)+16:$,u=b(m)-16;return e.jsx("span",{className:"mui-mm-train",style:{top:w,left:p,color:i.resolvedColor,"--mui-mm-travel":`${u-p}px`},"aria-hidden":"true"},`train-${a.id}`)}),i.stations.map((a,m)=>{const p=b(m),u=a.effectiveStatus,z=r.stationAria(i.name,a.label,Y[u],!!a.shared,a.detail);return e.jsxs("div",{className:`mui-mm-node-wrap status-${u}${a.shared?" is-shared":""}`,style:{left:p,top:w,"--mui-mm-color":i.resolvedColor},role:"img","aria-label":z,children:[u==="active"&&!s&&e.jsx(E.span,{className:"mui-mm-pulse","aria-hidden":"true",animate:{scale:[1,1.85,1],opacity:[.5,0,.5]},transition:{duration:1.8,repeat:1/0,ease:"easeOut"}}),a.shared&&e.jsx("span",{className:"mui-mm-shared-ring","aria-hidden":"true"}),e.jsxs(E.span,{layout:!1,className:`mui-mm-dot status-${u}`,initial:s?!1:{scale:.8},animate:{scale:1},transition:{duration:s?0:R.duration.base,ease:H},children:[u==="approval"&&e.jsx(X,{size:12}),u==="failed"&&e.jsx("svg",{width:"8",height:"8",viewBox:"0 0 10 10","aria-hidden":"true",children:e.jsx("path",{d:"M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8",stroke:"#fff",strokeWidth:"1.8",strokeLinecap:"round"})})]},`${a.id}-${u}`)]},a.id)})]}),e.jsx("div",{className:"mui-mm-stations",style:{paddingLeft:$},children:i.stations.map(a=>{const m=a.effectiveStatus;return e.jsxs("div",{className:`mui-mm-station-cell status-${m}`,style:{width:N},children:[e.jsx("span",{className:"mui-mm-st-label",children:a.label}),a.shared&&e.jsx("span",{className:"mui-mm-st-shared",children:r.sharedTag}),a.detail&&e.jsx("span",{className:"mui-mm-st-detail",children:a.detail}),e.jsx(se,{initial:!1,children:m==="approval"&&e.jsx(E.div,{className:"mui-mm-approve-wrap",initial:s?!1:{opacity:0,y:-4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:s?{opacity:0}:{opacity:0,scale:.94,y:-2},transition:{duration:s?0:R.duration.fast,ease:H},children:e.jsx(xe,{line:i,station:a,labels:r,onApprove:o,onAccepted:p=>{var z;const u=W(i.id,a.id);I(ie=>new Set(ie).add(u)),J(r.approvedAnnouncement(i.name,a.label)),document.activeElement===p&&((z=n.current.get(i.id))==null||z.focus({preventScroll:!0}))}})},"approve-wrap")})]},a.id)})})]})]},i.id)})})}),e.jsxs("div",{className:"mui-mm-legend","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot done"}),e.jsx("span",{children:r.legendDone})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot active"}),e.jsx("span",{children:r.legendActive})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot approval",children:e.jsx(X,{size:10})}),e.jsx("span",{children:r.legendApproval})]}),e.jsxs("span",{className:"mui-mm-leg-item",children:[e.jsx("i",{className:"mui-mm-leg-dot queued"}),e.jsx("span",{children:r.legendQueued})]}),e.jsxs("span",{className:"mui-mm-leg-item shared",children:[e.jsx("i",{className:"mui-mm-leg-dot shared-ring"}),e.jsx("span",{children:r.legendShared})]})]})]})})}const he=`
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
`;export{ge as AgentMetroMap};
