import{r as s,c as R,u as $,j as a,m as o,e as d,C,f as N,p as F,q as L,A as k,o as M}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const T={groupAria:(t,m)=>`Handoff from ${t} to ${m}`,arrowAcceptedAria:"Handed off to",arrowPendingAria:"Handing off to",goalHeading:"Handoff goal",contextHeading:"Transferred context",filesHeading:"Files",missingHeading:"Not included in handoff",waitingStatus:"Awaiting acceptance…",acceptedStatus:"Accepted — starting execution",simulateAccept:"Simulate accept"},A={name:"—"},c=d.ease.out;function z({agent:t,fallbackColor:m}){return a.jsxs("div",{className:"mui-ah-agent",children:[a.jsx("span",{className:"mui-ah-avatar",style:{background:t.color??m},"aria-hidden":"true",children:t.name.trim().charAt(0).toUpperCase()||"?"}),a.jsxs("span",{className:"mui-ah-agent-text",children:[a.jsx("span",{className:"mui-ah-agent-name",children:t.name}),t.role&&a.jsx("span",{className:"mui-ah-agent-role",children:t.role})]})]})}function q({from:t=A,to:m=A,goal:p,contextItems:h=[],files:x=[],missing:b=[],status:y,onAccept:f,labels:j}){const n=s.useMemo(()=>R(T,j),[j]),i=$(),[H,S]=s.useState("pending"),r=y??H,g=s.useRef(r);g.current=r;const v=s.useRef(null),u=s.useRef(null),w=s.useRef(!1);s.useEffect(()=>()=>{u.current!=null&&cancelAnimationFrame(u.current)},[]);const E=()=>{g.current!=="accepted"&&(w.current=document.activeElement===v.current,y===void 0&&(g.current="accepted",S("accepted")),f==null||f())};return a.jsxs(o.div,{className:`mui-anim mui-ah ${r==="accepted"?"is-accepted":""}`,"data-status":r,role:"group","aria-label":n.groupAria(t.name,m.name),initial:i?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:i?{duration:0}:{duration:.22,ease:c},children:[a.jsx(C,{name:"AgentHandoff",css:U}),a.jsxs("div",{className:"mui-ah-flow",children:[a.jsx(z,{agent:t,fallbackColor:"var(--mui-purple)"}),a.jsxs("span",{className:`mui-ah-arrow ${r==="accepted"?"done":""}`,role:"img","aria-label":r==="accepted"?n.arrowAcceptedAria:n.arrowPendingAria,children:[a.jsxs("span",{className:"mui-ah-arrow-track","aria-hidden":"true",children:[a.jsx("span",{className:"mui-ah-arrow-line"}),a.jsx(o.span,{className:"mui-ah-arrow-fill",initial:!1,animate:{scaleX:r==="accepted"?1:0},transition:i?{duration:0}:{duration:.28,ease:c}})]}),a.jsx("span",{className:"mui-ah-arrow-head","aria-hidden":"true"})]}),a.jsx(z,{agent:m,fallbackColor:"var(--mui-blue)"})]}),(p==null?void 0:p.trim())&&a.jsxs("div",{className:"mui-ah-section",children:[a.jsx("div",{className:"mui-ah-section-title",children:n.goalHeading}),a.jsx("p",{className:"mui-ah-goal",children:p})]}),h.length>0&&a.jsxs("div",{className:"mui-ah-section",children:[a.jsxs("div",{className:"mui-ah-section-title",children:[a.jsx("span",{children:n.contextHeading}),a.jsx("span",{className:"mui-ah-section-count",children:h.length})]}),a.jsx("ul",{className:"mui-ah-context",children:h.map((e,l)=>a.jsxs(o.li,{initial:i?!1:{opacity:0,y:4},animate:{opacity:1,y:0},transition:i?{duration:0}:{duration:.2,delay:Math.min(l,6)*.035,ease:c},children:[a.jsx("span",{className:"mui-ah-check","aria-hidden":"true",children:a.jsx(N,{size:11})}),a.jsx("span",{children:e})]},`${e}-${l}`))})]}),x.length>0&&a.jsxs("div",{className:"mui-ah-section",children:[a.jsxs("div",{className:"mui-ah-section-title",children:[a.jsx("span",{children:n.filesHeading}),a.jsx("span",{className:"mui-ah-section-count",children:x.length})]}),a.jsx("div",{className:"mui-ah-files",children:x.map((e,l)=>a.jsxs("span",{className:"mui-ah-file",children:[a.jsx(F,{size:13}),a.jsx("span",{children:e})]},`${e}-${l}`))})]}),b.length>0&&a.jsxs("div",{className:"mui-ah-missing",role:"note",children:[a.jsx(L,{size:15}),a.jsxs("div",{children:[a.jsx("div",{className:"mui-ah-missing-title",children:n.missingHeading}),a.jsx("ul",{children:b.map((e,l)=>a.jsx("li",{children:e},`${e}-${l}`))})]})]}),a.jsxs("div",{className:"mui-ah-footer",children:[a.jsx("div",{className:"mui-ah-status-wrap",role:"status","aria-live":"polite",children:a.jsx(k,{mode:"wait",initial:!1,children:r==="pending"?a.jsxs(o.span,{className:"mui-ah-status-inner",initial:i?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:i?{opacity:0}:{opacity:0,y:-4},transition:i?{duration:d.duration.instant}:{duration:.18,ease:c},children:[a.jsx(M,{size:16,className:"mui-ah-spinner"}),a.jsx("span",{className:"mui-ah-status-text",children:n.waitingStatus})]},"pending"):a.jsxs(o.span,{className:"mui-ah-status-inner",initial:i?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:i?{opacity:0}:{opacity:0,y:-4},transition:i?{duration:d.duration.instant}:{duration:.18,ease:c},children:[a.jsx(o.span,{className:"mui-ah-accepted-check","aria-hidden":"true",initial:i?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:i?{duration:0}:d.spring.snappy,children:a.jsx(N,{size:12})}),a.jsx("span",{ref:e=>{e&&w.current&&(w.current=!1,u.current!=null&&cancelAnimationFrame(u.current),u.current=requestAnimationFrame(()=>{u.current=null,e.isConnected&&(document.activeElement===document.body||document.activeElement===v.current)&&e.focus({preventScroll:!0})}))},tabIndex:-1,className:"mui-ah-status-text accepted",children:n.acceptedStatus})]},"accepted")})}),a.jsx(k,{initial:!1,children:r==="pending"&&a.jsx(o.button,{ref:v,type:"button",className:"mui-ah-accept",onClick:E,initial:i?{opacity:0}:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:i?{opacity:0}:{opacity:0,scale:.96},transition:i?{duration:d.duration.instant}:{duration:.16,ease:c},children:n.simulateAccept},"accept-btn")})]})]})}const U=`
.mui-ah,.mui-ah *{box-sizing:border-box}
.mui-ah{
  container:mui-ah / inline-size;
  
  --mui-ah-amber-border:color-mix(in srgb,var(--mui-amber) 32%,transparent);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
}
:is(.dark,[data-theme="dark"]) .mui-ah{
  
  --mui-ah-amber-border:color-mix(in srgb,var(--mui-amber) 38%,transparent);
}
.mui-ah-flow{display:flex;align-items:center;gap:12px}
.mui-ah-agent{display:flex;align-items:center;gap:10px;flex:0 1 auto;min-width:0}
.mui-ah-avatar{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:38px;
  height:38px;
  border-radius:11px;
  color:#fff;
  font-size:15px;
  font-weight:var(--mui-weight-strong);
  flex:none;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);
}
.mui-ah-agent-text{display:flex;flex-direction:column;min-width:0}
.mui-ah-agent-name{font-size:13.5px;font-weight:var(--mui-weight-medium);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-agent-role{font-size:12px;color:var(--mui-muted);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-arrow{position:relative;flex:1;min-width:36px;height:14px;display:flex;align-items:center}
.mui-ah-arrow-track{position:relative;flex:1;height:2px;margin-right:2px;border-radius:2px;overflow:hidden}
.mui-ah-arrow-line{
  position:absolute;
  inset:0;
  border-radius:2px;
  background:repeating-linear-gradient(90deg,var(--mui-blue) 0 6px,transparent 6px 12px);
  background-size:12px 2px;
  animation:mui-ah-flow .85s linear infinite;
}
.mui-ah-arrow-fill{
  position:absolute;
  inset:0;
  border-radius:2px;
  background:var(--mui-green);
  transform-origin:left center;
}
@keyframes mui-ah-flow{to{background-position-x:12px}}
.mui-ah-arrow-head{
  position:absolute;
  right:0;
  top:50%;
  width:8px;
  height:8px;
  margin-top:-4px;
  border-top:2px solid var(--mui-blue);
  border-right:2px solid var(--mui-blue);
  transform:rotate(45deg);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
  animation:mui-ah-slide 1.5s var(--mui-ease-out) infinite;
}
@keyframes mui-ah-slide{
  0%,100%{transform:rotate(45deg) translate(0,0)}
  50%{transform:rotate(45deg) translate(1.5px,-1.5px)}
}
.mui-ah-arrow.done .mui-ah-arrow-line{animation:none;opacity:0}
.mui-ah-arrow.done .mui-ah-arrow-head{animation:none;border-color:var(--mui-green)}
.mui-ah-section{margin-top:14px}
.mui-ah-section-title{
  display:flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  margin-bottom:6px;
}
.mui-ah-section-count{
  font-family:var(--mui-mono);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ah-goal{margin:0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}
.mui-ah-context{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-ah-context li{display:flex;align-items:flex-start;gap:8px;font-size:13px;line-height:1.5}
.mui-ah-context li span:last-child{min-width:0;overflow-wrap:anywhere}
.mui-ah-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:17px;
  height:17px;
  margin-top:1px;
  border-radius:50%;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  flex:none;
}
.mui-ah-files{display:flex;flex-wrap:wrap;gap:6px}
.mui-ah-file{
  display:inline-flex;
  align-items:center;
  gap:6px;
  max-width:100%;
  padding:5px 9px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-surface);
  font-family:var(--mui-mono);
  font-size:12px;
  line-height:1.35;
  overflow-wrap:anywhere;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ah-file:hover{border-color:var(--mui-border-strong);background:var(--mui-surface-2)}
.mui-ah-file svg{color:var(--mui-icon);flex:none}
.mui-ah-missing{
  display:flex;
  gap:9px;
  margin-top:14px;
  padding:10px 12px;
  border:1px solid var(--mui-ah-amber-border);
  border-radius:10px;
  background:var(--mui-amber-soft);
  font-size:13px;
}
.mui-ah-missing > div{min-width:0;overflow-wrap:anywhere}
.mui-ah-missing svg{flex:none;margin-top:1px}
.mui-ah-missing-title{font-weight:var(--mui-weight-medium);color:var(--mui-amber)}
.mui-ah-missing ul{margin:3px 0 0;padding-left:16px;color:var(--mui-muted);line-height:1.55}
.mui-ah-footer{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:46px;
  margin-top:16px;
  padding-top:13px;
  border-top:1px solid var(--mui-border);
}
.mui-ah-status-wrap{flex:1;min-width:0;min-height:22px;display:flex;align-items:center}
@container mui-ah (max-width:340px){
  .mui-ah-flow{display:grid;grid-template-columns:minmax(0,1fr) 36px minmax(0,1fr);gap:6px}
  .mui-ah-agent{flex-direction:column;gap:6px;text-align:center}
  .mui-ah-agent-text{max-width:100%}
  .mui-ah-arrow{align-self:start;margin-top:12px}
  .mui-ah-footer{flex-wrap:wrap}
  .mui-ah-status-wrap{flex-basis:150px}
}
.mui-ah-status-inner{display:inline-flex;align-items:center;gap:9px;min-width:0}
.mui-ah-spinner{animation:mui-ah-spin .85s linear infinite;flex:none}
@keyframes mui-ah-spin{to{transform:rotate(360deg)}}
.mui-ah-status-text{min-width:0;font-size:13px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ah-status-text.accepted{color:var(--mui-green-text);font-weight:var(--mui-weight-medium);border-radius:4px}
.mui-ah-status-text.accepted:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ah-accept{
  flex:none;
  white-space:nowrap;
  min-height:30px;
  padding:0 14px;
  border:1px solid var(--mui-primary);
  border-radius:8px;
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ah-accept:hover{opacity:.88}
.mui-ah-accept:active{transform:scale(.97)}
.mui-ah-accept:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ah-accepted-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  border-radius:50%;
  background:var(--mui-green);
  color:var(--mui-primary-text);
  flex:none;
}
@media (prefers-reduced-motion: reduce){
  .mui-ah-arrow-line,.mui-ah-arrow-head,.mui-ah-spinner{animation:none!important}
  .mui-ah-accept,.mui-ah-file{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ah-accept:active{transform:none}
}
`;export{q as AgentHandoff};
