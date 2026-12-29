import{r as i,a as q,u as G,j as n,C as V,A as W,m as O,I as Y,o as J,b as Q}from"./index-Cz45gOwv.js";import"./react-DMLTzzU2.js";const Z={regionAria:"Notifications",empty:"No new notifications",countAria:s=>`${s} ${s===1?"notification":"notifications"} total`,closeAria:s=>`Dismiss notification: ${s}`,dismissedNextAnnouncement:(s,x)=>`Dismissed notification: ${s}. Next: ${x}`,dismissedEmptyAnnouncement:s=>`Dismissed notification: ${s}. No new notifications`},E={info:"var(--mui-blue)",success:"var(--mui-green)",warning:"var(--mui-amber)",error:"var(--mui-red)"},ee=[.22,1,.36,1],te={type:"spring",stiffness:380,damping:32,mass:.85};function re({items:s,autoDismissMs:x=0,onDismiss:w,onAction:k,labels:T}){const f=i.useMemo(()=>q(Z,T),[T]),N=i.useRef(f);N.current=f;const g=G(),o=Number.isFinite(x)&&x>0?x:0,[I,C]=i.useState(()=>new Set),[P,L]=i.useState(!1),[B,$]=i.useState(!1),[K,_]=i.useState(""),z=i.useRef(null),M=i.useRef(null),D=i.useRef(null),j=i.useRef(!1),r=i.useRef(null),c=i.useRef({id:null,ms:o,duration:o,startedAt:0});i.useEffect(()=>{const e=new Set(s.map(t=>t.id));C(t=>{let a=!1;const d=new Set(t);for(const u of t)e.has(u)||(d.delete(u),a=!0);return a?d:t})},[s]);const l=i.useMemo(()=>s.filter(e=>!I.has(e.id)),[s,I]),A=l[0]??null,p=(A==null?void 0:A.id)??null,h=P||B,S=h&&l.length>1;i.useEffect(()=>()=>{r.current&&clearTimeout(r.current)},[]);const b=i.useRef(w);i.useEffect(()=>{b.current=w},[w]);const v=i.useCallback(e=>{var a,d;const t=l.find(u=>u.id===e);if(r.current&&(clearTimeout(r.current),r.current=null),j.current=!!((a=z.current)!=null&&a.contains(document.activeElement)),C(u=>{if(u.has(e))return u;const m=new Set(u);return m.add(e),m}),t){const m=l.filter(R=>R.id!==e)[0];_(m?N.current.dismissedNextAnnouncement(t.title,m.title):N.current.dismissedEmptyAnnouncement(t.title))}(d=b.current)==null||d.call(b,e)},[l]);i.useEffect(()=>{j.current&&(j.current=!1,requestAnimationFrame(()=>{var e,t;l.length>0?(e=D.current)==null||e.focus({preventScroll:!0}):(t=M.current)==null||t.focus({preventScroll:!0})}))},[p,l.length]),i.useEffect(()=>{if(r.current&&(clearTimeout(r.current),r.current=null),!o||!p){c.current={id:null,ms:o,duration:o,startedAt:0};return}if((c.current.id!==p||c.current.duration!==o)&&(c.current={id:p,ms:o,duration:o,startedAt:0}),h)return;const e=Math.max(0,c.current.ms);return c.current.startedAt=Date.now(),r.current=setTimeout(()=>{r.current=null,v(p)},e),()=>{if(r.current&&(clearTimeout(r.current),r.current=null),c.current.id===p&&c.current.startedAt>0){const t=Date.now()-c.current.startedAt;c.current.ms=Math.max(0,c.current.ms-t),c.current.startedAt=0}}},[p,o,h,v]);const U=(e,t)=>{e.key==="Escape"&&!e.defaultPrevented&&(e.preventDefault(),e.stopPropagation(),v(t))},F=l.slice(0,3),X=S?13:9,H=S?.025:.035;return n.jsxs("div",{ref:z,className:"mui-anim mui-ns-wrap",role:"region","aria-label":f.regionAria,onMouseEnter:()=>L(!0),onMouseLeave:()=>L(!1),onFocus:()=>$(!0),onBlur:e=>{e.relatedTarget instanceof Node&&e.currentTarget.contains(e.relatedTarget)||$(!1)},children:[n.jsx(V,{name:"NotificationStack",css:ne}),n.jsx("span",{className:"mui-ns-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:K}),n.jsx("div",{className:"mui-ns",children:n.jsx(W,{initial:!1,mode:"popLayout",children:F.length===0?n.jsxs(O.div,{ref:M,className:"mui-ns-empty",role:"status",tabIndex:-1,initial:g?{opacity:0}:{opacity:0,y:6,scale:.98},animate:{opacity:1,y:0,scale:1},exit:{opacity:0},transition:g?{duration:.12}:{duration:.22,ease:ee},children:[n.jsx("span",{className:"mui-ns-empty-check","aria-hidden":"true",children:n.jsx(Y,{size:12})}),n.jsx("span",{children:f.empty})]},"empty"):F.map((e,t)=>{const a=t===0,d=e.kind??"info",u=t*X,m=1-t*H,R=a?1:S?1-t*.05:1-t*.08;return n.jsxs(O.article,{layout:!1,className:`mui-ns-card depth-${t}`,style:{zIndex:10-t,transformOrigin:"center bottom"},initial:g?{opacity:0}:{opacity:0,y:u+10,scale:Math.max(.9,m-.02)},animate:{opacity:R,y:u,scale:m},exit:g?{opacity:0,transition:{duration:.14}}:{opacity:0,x:56,y:-14,scale:.96,rotate:1.5,transition:{duration:.24,ease:[.32,0,.67,0]}},transition:g?{duration:.14}:te,"aria-hidden":!a||void 0,inert:!a,onKeyDown:a?y=>U(y,e.id):void 0,children:[n.jsxs("svg",{className:"mui-ns-deco",width:"150",height:"150",viewBox:"0 0 150 150","aria-hidden":"true",children:[[24,44,64,84].map(y=>n.jsx("circle",{cx:"150",cy:"0",r:y,fill:"none",stroke:"currentColor",strokeWidth:"1"},y)),n.jsx("circle",{cx:"106",cy:"34",r:"3",fill:E[d],stroke:"none"})]}),n.jsxs("div",{className:"mui-ns-meta",children:[e.badge&&n.jsxs("span",{className:"mui-ns-badge",children:[n.jsx("span",{className:"mui-ns-dot",style:{background:E[d]},"aria-hidden":"true"}),e.badge]}),a&&l.length>1&&n.jsxs("span",{className:"mui-ns-count","aria-label":f.countAria(l.length),children:["1/",l.length]})]}),n.jsx("div",{className:"mui-ns-title",children:e.title}),e.detail&&n.jsx("p",{className:"mui-ns-detail",children:e.detail}),e.actionLabel&&n.jsxs("button",{type:"button",className:"mui-ns-action",onClick:()=>k==null?void 0:k(e.id),children:[e.actionLabel,n.jsx(J,{size:13})]}),a&&n.jsx("button",{ref:D,type:"button",className:"mui-ns-close",onClick:()=>v(e.id),"aria-label":f.closeAria(e.title),children:n.jsx(Q,{size:14})}),a&&o>0&&n.jsx("span",{className:"mui-ns-progress",style:{background:E[d],animationDuration:`${o}ms`,animationPlayState:h?"paused":"running"},"aria-hidden":"true"},`${e.id}-${o}`)]},e.id)})})})]})}const ne=`
.mui-ns-wrap{position:relative;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ns{position:relative;min-height:198px}
.mui-ns-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ns-card{
  position:absolute;
  inset:0 0 auto 0;
  min-height:172px;
  padding:18px;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}
.mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.06)}
.mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}
[data-theme="dark"] .mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.36)}
[data-theme="dark"] .mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.45),0 12px 32px rgba(0,0,0,.42)}
.mui-ns-deco{position:absolute;top:0;right:0;color:var(--mui-border);opacity:.6;pointer-events:none}
.mui-ns-meta{
  position:relative;
  display:flex;
  align-items:center;
  gap:8px;
  padding-right:30px;
}
.mui-ns-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  padding:2px 8px;
  border-radius:6px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.06em;
  text-transform:uppercase;
}
.mui-ns-dot{width:6px;height:6px;border-radius:50%;flex:none}
.mui-ns-count{
  font-size:11px;
  font-weight:600;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ns-title{
  position:relative;
  margin:10px 0 0;
  font-size:15px;
  font-weight:600;
  line-height:1.4;
  padding-right:26px;
  overflow-wrap:anywhere;
}
.mui-ns-detail{
  position:relative;
  margin:5px 0 0;
  font-size:13.5px;
  line-height:20px;
  color:var(--mui-muted);
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.mui-ns-action{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  margin-top:14px;
  padding:0 12px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  font-weight:500;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .15s ease-out;
}
.mui-ns-action:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ns-action:active{transform:scale(.97)}
.mui-ns-action:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-close{
  position:absolute;
  top:12px;
  right:12px;
  display:grid;
  place-items:center;
  min-width:26px;
  min-height:26px;
  border:0;
  border-radius:7px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  transition:color .15s ease-out,background-color .15s ease-out,transform .15s ease-out;
}
.mui-ns-close:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ns-close:active{transform:scale(.97)}
.mui-ns-close:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-progress{
  position:absolute;
  left:0;
  bottom:0;
  height:2px;
  width:100%;
  transform-origin:left;
  opacity:.65;
  animation:mui-ns-bar linear forwards;
}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-empty{
  position:absolute;
  inset:0 0 auto 0;
  display:flex;
  align-items:center;
  gap:9px;
  min-height:172px;
  justify-content:center;
  border:1px dashed var(--mui-border-strong);
  border-radius:16px;
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:13.5px/1.5 var(--mui-font);
  outline:none;
}
.mui-ns-empty:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-empty-check{
  display:grid;
  place-items:center;
  width:22px;
  height:22px;
  border-radius:50%;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
@media (prefers-reduced-motion: reduce){
  .mui-ns-action,.mui-ns-close{transition:color .15s ease-out,background-color .15s ease-out!important}
  .mui-ns-action:active,.mui-ns-close:active{transform:none}
  .mui-ns-progress{animation:none!important;opacity:.35}
}
`;export{re as NotificationStack};
