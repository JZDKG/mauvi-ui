import{r as s,a as M,u as T,j as e,m as l,C as H,L as P,A as _}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const U={title:"Autonomy Level",levelFullLabel:"Full auto",levelFullDesc:"Mauvi runs most actions directly, stopping only before irreversible steps like payments or deletions.",levelApproveLabel:"Ask on impact",levelApproveDesc:"Routine reads and edits proceed automatically; side-effect actions like shell commands or git push require your approval.",levelStepLabel:"Confirm every step",levelStepDesc:"Except for read-only inspection, every action pauses for your confirmation before continuing.",autoColumnHeading:"Runs automatically",askColumnHeading:"Asks first",emptyColumn:"None",alwaysAskTag:"Always ask",lockedActionAria:t=>`${t} Always ask, locked`,levelChangedAnnouncement:(t,c)=>`${t} switched to ${c}`,lockedNudgeAnnouncement:t=>`"${t}" is locked and always asks for confirmation regardless of autonomy level`},G=[{id:"read",label:"Read files",autoFrom:2},{id:"search",label:"Search code",autoFrom:2},{id:"edit",label:"Edit files",autoFrom:1},{id:"test",label:"Run tests",autoFrom:1},{id:"shell",label:"Run shell",autoFrom:0},{id:"push",label:"git push",autoFrom:0},{id:"delete",label:"Delete files",autoFrom:0,locked:!0},{id:"pay",label:"Payments",autoFrom:0,locked:!0}],F=[.22,1,.36,1],B={type:"spring",stiffness:420,damping:34,mass:.8},K={type:"spring",stiffness:380,damping:32,mass:.85},O=()=>e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2"}),e.jsx("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]});function S(t){return t===0||t===1||t===2?t:1}function Y({value:t,onChange:c,actions:m=G,title:R,labels:v}){const o=s.useMemo(()=>M(U,v),[v]),x=R??o.title,p=[{label:o.levelFullLabel,desc:o.levelFullDesc},{label:o.levelApproveLabel,desc:o.levelApproveDesc},{label:o.levelStepLabel,desc:o.levelStepDesc}],d=T(),h=s.useId(),[n,y]=s.useState(()=>S(t??1)),[z,k]=s.useState(null),[D,w]=s.useState(""),j=s.useRef([]),u=s.useRef(null);s.useEffect(()=>{t!==void 0&&y(S(t))},[t]),s.useEffect(()=>()=>{u.current&&clearTimeout(u.current)},[]);const N=i=>{i!==n&&(y(i),w(o.levelChangedAnnouncement(x,p[i].label)),c==null||c(i))},E=i=>{var r;let a;if(i.key==="ArrowRight"||i.key==="ArrowDown")a=(n+1)%3;else if(i.key==="ArrowLeft"||i.key==="ArrowUp")a=(n+2)%3;else if(i.key==="Home")a=0;else if(i.key==="End")a=2;else return;i.preventDefault(),N(a),(r=j.current[a])==null||r.focus()},I=i=>{k(i.id),w(o.lockedNudgeAnnouncement(i.label)),u.current&&clearTimeout(u.current),u.current=setTimeout(()=>{u.current=null,k(null)},1800)},A=(i,a)=>!i.locked&&a<=i.autoFrom,g=m.filter(i=>A(i,n)),b=m.filter(i=>!A(i,n)),$=s.useMemo(()=>{let i=1;for(const a of[0,1,2]){const r=m.filter(C=>!C.locked&&a<=C.autoFrom).length,f=m.length-r;i=Math.max(i,r,f)}return i*35+Math.max(0,i-1)*6},[m]),L=i=>{const a=z===i.id,r=d?{duration:0}:K;return i.locked?e.jsxs(l.button,{type:"button",layout:"position",layoutId:`${h}-chip-${i.id}`,transition:r,animate:a&&!d?{x:[0,-3,3,-2,1,0]}:{x:0},className:`mui-ad-chip locked${a?" nudged":""}`,"aria-label":o.lockedActionAria(i.label),onClick:()=>I(i),children:[e.jsx("span",{className:"mui-ad-chip-lock","aria-hidden":"true",children:e.jsx(O,{})}),e.jsx("span",{className:"mui-ad-chip-label",children:i.label})," ",e.jsx("span",{className:"mui-ad-lock-tag",children:o.alwaysAskTag})]},i.id):e.jsx(l.div,{layout:"position",layoutId:`${h}-chip-${i.id}`,transition:r,className:"mui-ad-chip",children:e.jsx("span",{className:"mui-ad-chip-label",children:i.label})},i.id)};return e.jsxs(l.div,{className:"mui-anim mui-ad",initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:d?{duration:0}:{duration:.22,ease:F},children:[e.jsx(H,{name:"AutonomyDial",css:q}),e.jsx("span",{className:"mui-ad-sr",role:"status","aria-live":"polite",children:D}),e.jsxs("div",{className:"mui-ad-head",children:[e.jsx("span",{className:"mui-ad-title",children:x}),e.jsx("span",{className:"mui-ad-current",children:p[n].label})]}),e.jsxs(P,{id:h,children:[e.jsx("div",{className:"mui-ad-track",role:"radiogroup","aria-label":x,onKeyDown:E,children:p.map((i,a)=>{const r=n===a;return e.jsxs("button",{ref:f=>{j.current[a]=f},type:"button",role:"radio","aria-checked":r,tabIndex:r?0:-1,className:`mui-ad-seg${r?" active":""}`,onClick:()=>N(a),children:[r&&e.jsx(l.span,{layoutId:`${h}-thumb`,className:"mui-ad-thumb","aria-hidden":"true",transition:d?{duration:0}:B}),e.jsxs("span",{className:"mui-ad-seg-inner",children:[e.jsx("span",{className:"mui-ad-tick","aria-hidden":"true"}),e.jsx("span",{className:"mui-ad-seg-text",children:i.label})]})]},a)})}),e.jsx("div",{className:"mui-ad-desc-wrap",children:e.jsx(_,{mode:"wait",initial:!1,children:e.jsx(l.p,{className:"mui-ad-desc",initial:d?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,y:-3},transition:d?{duration:.1}:{duration:.16,ease:F},children:p[n].desc},n)})}),e.jsxs("div",{className:"mui-ad-cols",style:{"--mui-ad-reserved":`${$}px`},children:[e.jsxs("div",{className:"mui-ad-col",children:[e.jsxs("div",{className:"mui-ad-col-head",children:[e.jsx("span",{className:"mui-ad-dot green","aria-hidden":"true"}),e.jsx("span",{children:o.autoColumnHeading}),e.jsx("span",{className:"mui-ad-col-count",children:g.length})]}),e.jsx("div",{className:"mui-ad-chips",children:g.length>0?g.map(L):e.jsx(l.span,{initial:{opacity:0},animate:{opacity:1},transition:{duration:.16},className:"mui-ad-empty",children:o.emptyColumn},"auto-empty")})]}),e.jsxs("div",{className:"mui-ad-col",children:[e.jsxs("div",{className:"mui-ad-col-head",children:[e.jsx("span",{className:"mui-ad-dot amber","aria-hidden":"true"}),e.jsx("span",{children:o.askColumnHeading}),e.jsx("span",{className:"mui-ad-col-count",children:b.length})]}),e.jsx("div",{className:"mui-ad-chips",children:b.length>0?b.map(L):e.jsx(l.span,{initial:{opacity:0},animate:{opacity:1},transition:{duration:.16},className:"mui-ad-empty",children:o.emptyColumn},"ask-empty")})]})]})]})]})}const q=`
.mui-ad{
  container:mui-ad / inline-size;
  --mui-ad-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-ad{--mui-ad-amber-text:var(--mui-amber)}
.mui-ad-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ad-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.mui-ad-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}
.mui-ad-current{
  flex:none;
  white-space:nowrap;
  padding:2px 9px;
  border-radius:99px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-size:11.5px;
  font-weight:600;
}
.mui-ad-track{
  position:relative;
  display:grid;
  grid-template-columns:repeat(3,1fr);
  padding:3px;
  border-radius:11px;
  background:var(--mui-surface-2);
  border:1px solid transparent;
}
.mui-ad-seg{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:0;
  height:32px;
  padding:0 6px;
  border:0;
  border-radius:8px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  transition:color .15s ease-out;
}
.mui-ad-seg:hover{color:var(--mui-text)}
.mui-ad-seg.active{color:var(--mui-text);font-weight:600}
.mui-ad-seg:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-ad-thumb{
  position:absolute;
  inset:0;
  border-radius:8px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);
  pointer-events:none;
  z-index:0;
}
.mui-ad-seg-inner{
  position:relative;
  z-index:1;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-width:0;
  transition:transform .15s ease-out;
}
.mui-ad-seg:active .mui-ad-seg-inner{transform:scale(.97)}
.mui-ad-seg-text{
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ad-tick{
  flex:none;
  width:5px;
  height:5px;
  border-radius:50%;
  background:var(--mui-border-strong);
  transition:background-color .18s ease-out;
}
.mui-ad-seg.active .mui-ad-tick{background:var(--mui-blue)}
.mui-ad-desc-wrap{min-height:42px;margin:10px 2px 0;display:flex;align-items:flex-start}
.mui-ad-desc{margin:0;font-size:12.5px;color:var(--mui-muted);line-height:1.55}
.mui-ad-cols{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:12px;
  margin-top:12px;
  padding-top:14px;
  border-top:1px solid var(--mui-border);
}
.mui-ad-col{min-width:0}
.mui-ad-col-head{
  display:flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:600;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-ad-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ad-dot.green{background:var(--mui-green)}
.mui-ad-dot.amber{background:var(--mui-amber)}
.mui-ad-col-count{
  margin-left:auto;
  font-family:var(--mui-mono);
  font-size:11.5px;
  font-weight:500;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ad-chips{min-height:var(--mui-ad-reserved);display:flex;flex-direction:column;gap:6px;min-width:0}
.mui-ad-chip{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  min-height:35px;
  padding:7px 10px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  font-size:12.5px;
  font-weight:500;
  text-align:left;
  transition:border-color .15s ease-out,background-color .15s ease-out;
}
.mui-ad-chip:hover{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-ad-chip-label{flex:1;min-width:0;overflow-wrap:anywhere}
.mui-ad-chip.locked{
  color:var(--mui-muted);
  background:var(--mui-surface-2);
  border-style:dashed;
  cursor:pointer;
}
.mui-ad-chip.locked:hover{
  color:var(--mui-text);
  border-color:var(--mui-border-strong);
  background:var(--mui-surface-2);
}
.mui-ad-chip.locked.nudged{
  border-color:var(--mui-amber);
  background:var(--mui-amber-soft);
  color:var(--mui-ad-amber-text);
}
.mui-ad-chip.locked:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ad-chip.locked:active .mui-ad-chip-label{transform:scale(.98)}
.mui-ad-chip-lock{display:inline-flex;flex:none;color:var(--mui-faint)}
.mui-ad-chip.locked.nudged .mui-ad-chip-lock{color:var(--mui-ad-amber-text)}
.mui-ad-lock-tag{
  flex:none;
  line-height:15px;
  padding:1px 6px;
  border-radius:99px;
  background:var(--mui-panel);
  border:1px solid var(--mui-border);
  font-size:10.5px;
  font-weight:600;
  color:var(--mui-muted);
  white-space:nowrap;
  transition:color .15s ease-out,border-color .15s ease-out,background-color .15s ease-out;
}
.mui-ad-chip.locked.nudged .mui-ad-lock-tag{
  border-color:var(--mui-amber);
  color:var(--mui-ad-amber-text);
}
.mui-ad-empty{
  padding:8px 10px;
  border:1px dashed var(--mui-border);
  border-radius:9px;
  color:var(--mui-faint);
  font-size:12.5px;
  text-align:center;
}
@container mui-ad (max-width:390px){
  .mui-ad-cols{grid-template-columns:1fr}
  .mui-ad-chips{min-height:0}
}
@container mui-ad (max-width:310px){
  .mui-ad-track{align-items:stretch}
  .mui-ad-seg{height:auto;min-height:32px;padding:5px 3px}
  .mui-ad-seg-text{white-space:normal;overflow-wrap:anywhere;line-height:1.25}
  .mui-ad-tick{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-ad-seg:active .mui-ad-seg-inner,.mui-ad-chip.locked:active .mui-ad-chip-label{transform:none}
  .mui-ad-seg,.mui-ad-chip,.mui-ad-tick,.mui-ad-lock-tag{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out!important}
}
`;export{Y as AutonomyDial};
