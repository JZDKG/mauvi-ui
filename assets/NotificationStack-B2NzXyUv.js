import{r as i,a as G,u as V,j as n,C as W,A as Y,m as P,b as f,I as J,p as Q,c as Z}from"./index-CJ1VxFDL.js";import"./react-DMLTzzU2.js";const ee={regionAria:"Notifications",empty:"No new notifications",countAria:r=>`${r} ${r===1?"notification":"notifications"} total`,closeAria:r=>`Dismiss notification: ${r}`,dismissedNextAnnouncement:(r,g)=>`Dismissed notification: ${r}. Next: ${g}`,dismissedEmptyAnnouncement:r=>`Dismissed notification: ${r}. No new notifications`},T={info:"var(--mui-blue)",success:"var(--mui-green)",warning:"var(--mui-amber)",error:"var(--mui-red)"},te=f.ease.out,ne=f.spring.gentle;function se({items:r,autoDismissMs:g=0,onDismiss:k,onAction:N,labels:I}){const x=i.useMemo(()=>G(ee,I),[I]),j=i.useRef(x);j.current=x;const h=V(),o=Number.isFinite(g)&&g>0?g:0,[C,L]=i.useState(()=>new Set),[B,M]=i.useState(!1),[K,$]=i.useState(!1),[_,U]=i.useState(""),z=i.useRef(null),D=i.useRef(null),F=i.useRef(null),A=i.useRef(!1),a=i.useRef(null),u=i.useRef({id:null,ms:o,duration:o,startedAt:0});i.useEffect(()=>{const e=new Set(r.map(t=>t.id));L(t=>{let s=!1;const l=new Set(t);for(const c of t)e.has(c)||(l.delete(c),s=!0);return s?l:t})},[r]);const d=i.useMemo(()=>r.filter(e=>!C.has(e.id)),[r,C]),S=d[0]??null,p=(S==null?void 0:S.id)??null,b=B||K,R=b&&d.length>1;i.useEffect(()=>()=>{a.current&&clearTimeout(a.current)},[]);const v=i.useRef(k);i.useEffect(()=>{v.current=k},[k]);const y=i.useCallback(e=>{var s,l;const t=d.find(c=>c.id===e);if(a.current&&(clearTimeout(a.current),a.current=null),A.current=!!((s=z.current)!=null&&s.contains(document.activeElement)),L(c=>{if(c.has(e))return c;const m=new Set(c);return m.add(e),m}),t){const m=d.filter(E=>E.id!==e)[0];U(m?j.current.dismissedNextAnnouncement(t.title,m.title):j.current.dismissedEmptyAnnouncement(t.title))}(l=v.current)==null||l.call(v,e)},[d]);i.useEffect(()=>{A.current&&(A.current=!1,requestAnimationFrame(()=>{var e,t;d.length>0?(e=F.current)==null||e.focus({preventScroll:!0}):(t=D.current)==null||t.focus({preventScroll:!0})}))},[p,d.length]),i.useEffect(()=>{if(a.current&&(clearTimeout(a.current),a.current=null),!o||!p){u.current={id:null,ms:o,duration:o,startedAt:0};return}if((u.current.id!==p||u.current.duration!==o)&&(u.current={id:p,ms:o,duration:o,startedAt:0}),b)return;const e=Math.max(0,u.current.ms);return u.current.startedAt=Date.now(),a.current=setTimeout(()=>{a.current=null,y(p)},e),()=>{if(a.current&&(clearTimeout(a.current),a.current=null),u.current.id===p&&u.current.startedAt>0){const t=Date.now()-u.current.startedAt;u.current.ms=Math.max(0,u.current.ms-t),u.current.startedAt=0}}},[p,o,b,y]);const X=(e,t)=>{e.key==="Escape"&&!e.defaultPrevented&&(e.preventDefault(),e.stopPropagation(),y(t))},O=d.slice(0,3),H=R?13:9,q=R?.025:.035;return n.jsxs("div",{ref:z,className:"mui-anim mui-ns-wrap",role:"region","aria-label":x.regionAria,onMouseEnter:()=>M(!0),onMouseLeave:()=>M(!1),onFocus:()=>$(!0),onBlur:e=>{e.relatedTarget instanceof Node&&e.currentTarget.contains(e.relatedTarget)||$(!1)},children:[n.jsx(W,{name:"NotificationStack",css:ie}),n.jsx("span",{className:"mui-ns-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:_}),n.jsx("div",{className:"mui-ns",children:n.jsx(Y,{initial:!1,mode:"popLayout",children:O.length===0?n.jsxs(P.div,{ref:D,className:"mui-ns-empty",role:"status",tabIndex:-1,initial:h?{opacity:0}:{opacity:0,y:6,scale:.98},animate:{opacity:1,y:0,scale:1},exit:{opacity:0},transition:h?{duration:f.duration.instant}:{duration:f.duration.base,ease:te},children:[n.jsx("span",{className:"mui-ns-empty-check","aria-hidden":"true",children:n.jsx(J,{size:12})}),n.jsx("span",{children:x.empty})]},"empty"):O.map((e,t)=>{const s=t===0,l=e.kind??"info",c=t*H,m=1-t*q,E=s?1:R?1-t*.05:1-t*.08;return n.jsxs(P.article,{layout:!1,className:`mui-ns-card depth-${t}`,style:{zIndex:10-t,transformOrigin:"center bottom"},initial:h?{opacity:0}:{opacity:0,y:c+10,scale:Math.max(.9,m-.02)},animate:{opacity:E,y:c,scale:m},exit:h?{opacity:0,transition:{duration:f.duration.fast}}:{opacity:0,x:56,y:-14,scale:.96,rotate:1.5,transition:{duration:f.duration.slow,ease:[.32,0,.67,0]}},transition:h?{duration:f.duration.fast}:ne,"aria-hidden":!s||void 0,inert:!s,onKeyDown:s?w=>X(w,e.id):void 0,children:[n.jsxs("svg",{className:"mui-ns-deco",width:"150",height:"150",viewBox:"0 0 150 150","aria-hidden":"true",children:[[24,44,64,84].map(w=>n.jsx("circle",{cx:"150",cy:"0",r:w,fill:"none",stroke:"currentColor",strokeWidth:"1"},w)),n.jsx("circle",{cx:"106",cy:"34",r:"3",fill:T[l],stroke:"none"})]}),n.jsxs("div",{className:"mui-ns-meta",children:[e.badge&&n.jsxs("span",{className:"mui-ns-badge",children:[n.jsx("span",{className:"mui-ns-dot",style:{background:T[l]},"aria-hidden":"true"}),e.badge]}),s&&d.length>1&&n.jsxs("span",{className:"mui-ns-count","aria-label":x.countAria(d.length),children:["1/",d.length]})]}),n.jsx("div",{className:"mui-ns-title",children:e.title}),e.detail&&n.jsx("p",{className:"mui-ns-detail",children:e.detail}),e.actionLabel&&n.jsxs("button",{type:"button",className:"mui-ns-action",onClick:()=>N==null?void 0:N(e.id),children:[e.actionLabel,n.jsx(Q,{size:13})]}),s&&n.jsx("button",{ref:F,type:"button",className:"mui-ns-close",onClick:()=>y(e.id),"aria-label":x.closeAria(e.title),children:n.jsx(Z,{size:14})}),s&&o>0&&n.jsx("span",{className:"mui-ns-progress",style:{background:T[l],animationDuration:`${o}ms`,animationPlayState:b?"paused":"running"},"aria-hidden":"true"},`${e.id}-${o}`)]},e.id)})})})]})}const ie=`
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  .mui-ns-action,.mui-ns-close{transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ns-action:active,.mui-ns-close:active{transform:none}
  .mui-ns-progress{animation:none!important;opacity:.35}
}
`;export{se as NotificationStack};
