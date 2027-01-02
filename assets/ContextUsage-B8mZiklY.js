import{r,d as oe,e as ce,u as me,c as le,z as de,B as pe,g as S,j as e,m as F,C as xe,A as X,h as fe,x as he,o as Z,q as ge}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const ve={...ce,title:"Context Window",usageValueText:(t,a,m)=>`${t} of ${a} used (${m}%)`,progressAria:t=>`${t} usage`,compressed:"Context compacted",warnDanger:"Context window is almost full — continuing may truncate earlier turns.",warnHigh:"Context usage is high — consider compacting before continuing.",compressing:"Compacting…",compress:"Compact context",quotaTitle:"Usage limit",quotaReset:t=>`resets in ${t}`,quotaResetAt:t=>`resets ${t}`,quotaAria:t=>`${t} usage`};function be(t){const a=Math.max(0,Math.ceil(t/6e4)),m=Math.floor(a/1440),p=Math.floor(a%1440/60),n=a%60;return m>0?`${m}d ${p}h`:p>0?`${p}h ${n}m`:`${n}m`}function we(t){const[a,m]=r.useState(null);return r.useEffect(()=>{if(!Number.isFinite(t))return;let p;function n(){const y=Date.now();m(y),y<t&&(p=setTimeout(n,Math.min(6e4,t-y)))}return n(),()=>clearTimeout(p)},[t]),a}const ee=["var(--mui-purple)","var(--mui-blue)","var(--mui-green)","var(--mui-amber)","var(--mui-faint)","var(--mui-red)"],ye=[],z=S.ease.out;function d(t){const a=Number.isFinite(t)&&t>0?t:0;if(a<1e3)return`${Math.round(a)}`;const m=a/1e3;return`${Number.isInteger(m)?m:m.toFixed(1)}k`}function ie(t){return t.map(a=>({...a,tokens:Number.isFinite(a.tokens)&&a.tokens>0?a.tokens:0}))}function je(t){return t.map(a=>`${a.id}\0${a.label}\0${a.tokens}\0${a.color??""}`).join(`
`)}function Me({segments:t=ye,limit:a=2e5,title:m,onCompress:p,quota:n,labels:y}){const s=r.useMemo(()=>oe(ve,y),[y]),H=m??s.title,u=me(),T=je(t),[j,L]=r.useState(()=>ie(t)),[q,v]=r.useState(null),[te,V]=r.useState(!1),[ae,_]=r.useState(!1),R=le({until:T}),C=r.useRef(!1),b=r.useRef(null),k=n&&Number.isFinite(n.limit)&&n.limit>0?n.limit:0,D=k&&(n!=null&&n.resetsAt)?new Date(n.resetsAt).getTime():NaN,U=we(D),O=r.useRef(T),c=Number.isFinite(a)&&a>0?a:0,f=j.reduce((i,o)=>i+o.tokens,0),N=c>0?f/c*100:0,G=Math.max(c,f),$=N>=95?"danger":N>=80?"warn":"ok",K=(i,o)=>i.color??ee[o%ee.length],g=de(f),I=r.useRef(null),E=r.useRef(null),ne=r.useRef(d(f)),re=r.useRef(`${N.toFixed(0)}%`),W=r.useRef(c);W.current=c,r.useEffect(()=>{const i=o=>{if(I.current&&(I.current.textContent=d(o)),E.current){const x=W.current,h=x>0?o/x*100:0;E.current.textContent=`${h.toFixed(0)}%`}};return i(g.get()),g.on("change",i)},[g]),r.useEffect(()=>{if(u){g.jump(f);return}const i=pe(g,f,{duration:.34,ease:z});return()=>i.stop()},[f,u,g]),r.useEffect(()=>{if(E.current){const i=c>0?g.get()/c*100:0;E.current.textContent=`${i.toFixed(0)}%`}},[c,g]),r.useEffect(()=>()=>{b.current&&clearTimeout(b.current)},[]),r.useEffect(()=>{if(u){V(!0);return}const i=requestAnimationFrame(()=>V(!0));return()=>cancelAnimationFrame(i)},[u]),r.useEffect(()=>{if(O.current===T)return;O.current=T,b.current&&(clearTimeout(b.current),b.current=null);const i=ie(t);if(v(null),!C.current){L(i),_(!1);return}C.current=!1;const o=l=>l.reduce((w,se)=>w+se.tokens,0),x=j.filter(l=>!i.some(w=>w.id===l.id)),h=i.filter(l=>!j.some(w=>w.id===l.id));if(u||!o(x)||!h.length){L(i);return}const A=o(h)/o(x);L(j.map(l=>i.find(w=>w.id===l.id)??{...l,tokens:Math.round(l.tokens*A)})),b.current=setTimeout(()=>{b.current=null,L(i)},340)},[T,t]);const ue=()=>{Z(R.state)||(C.current=!0,R.run(()=>p==null?void 0:p(),()=>_(!0),()=>{C.current=!1}))},P=n&&Number.isFinite(n.used)&&n.used>0?n.used:0,M=k>0?P/k*100:0,Y=M>=95?"danger":M>=80?"warn":"ok",J=(n==null?void 0:n.label)??s.quotaTitle;let B=null;if(U!==null&&D>U){const i=D-U;B=i<=48*36e5?s.quotaReset(be(i)):s.quotaResetAt(new Date(D).toLocaleDateString(void 0,{month:"short",day:"numeric"}))}const Q=ae?"done":$!=="ok"?`warn-${$}`:"none";return e.jsxs(F.div,{className:"mui-anim mui-cu",initial:u?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:u?{duration:0}:{duration:.22,ease:z},children:[e.jsx(xe,{name:"ContextUsage",css:ke}),e.jsxs("div",{className:"mui-cu-head",children:[e.jsx("span",{className:"mui-cu-title",children:H}),e.jsxs("span",{className:"mui-cu-usage",children:[e.jsx("span",{className:"mui-cu-sr",children:s.usageValueText(d(f),d(c),N.toFixed(0))}),e.jsxs("span",{className:"mui-cu-used-pair","aria-hidden":"true",children:[e.jsx("span",{ref:I,children:ne.current})," / ",d(c)]}),e.jsx("span",{ref:E,className:`mui-cu-pct ${$}`,"aria-hidden":"true",children:re.current})]})]}),e.jsx("div",{className:"mui-cu-bar",role:"progressbar","aria-valuenow":Math.min(100,Math.max(0,Math.round(N))),"aria-valuemin":0,"aria-valuemax":100,"aria-valuetext":s.usageValueText(d(f),d(c),N.toFixed(0)),"aria-label":s.progressAria(H),onMouseLeave:()=>v(null),children:j.map((i,o)=>{const x=G>0?Math.min(100,Math.max(0,i.tokens/G*100)):0,h=q===i.id,A=q!==null&&!h;return e.jsx("span",{"aria-hidden":"true",className:`mui-cu-seg${h?" active":""}${A?" dim":""}`,style:{width:te?`${x}%`:"0%",background:K(i,o)},onMouseEnter:()=>v(i.id)},i.id)})}),e.jsx("ul",{className:"mui-cu-legend",role:"list",onMouseLeave:()=>v(null),children:e.jsx(X,{initial:!1,children:j.map((i,o)=>{const x=q===i.id,h=q!==null&&!x,A=c>0?(i.tokens/c*100).toFixed(1):"0.0";return e.jsxs(F.li,{layout:u?!1:"position",initial:u?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,height:0},transition:u?{duration:S.duration.instant}:{duration:.22,ease:z},tabIndex:0,className:`mui-cu-row${x?" active":""}${h?" dim":""}`,onMouseEnter:()=>v(i.id),onFocus:()=>v(i.id),onBlur:()=>v(l=>l===i.id?null:l),children:[e.jsx("span",{className:"mui-cu-dot",style:{background:K(i,o)},"aria-hidden":"true"}),e.jsx("span",{className:"mui-cu-label",children:i.label}),e.jsx("span",{className:"mui-cu-num",children:d(i.tokens)}),e.jsxs("span",{className:"mui-cu-num mui-cu-row-pct",children:[A,"%"]})]},i.id)})})}),k>0?e.jsxs("div",{className:"mui-cu-quota",children:[e.jsxs("div",{className:"mui-cu-quota-head",children:[e.jsx("span",{className:"mui-cu-quota-title",children:J}),e.jsxs("span",{className:`mui-cu-pct ${Y}`,children:[M.toFixed(0),"%"]})]}),e.jsx("div",{className:"mui-cu-qbar",role:"progressbar","aria-label":s.quotaAria(J),"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.min(100,Math.round(M)),"aria-valuetext":`${d(P)} / ${d(k)} (${M.toFixed(0)}%)`,children:e.jsx(F.span,{className:`mui-cu-qfill ${Y}`,initial:u?!1:{width:"0%"},animate:{width:`${Math.min(100,M)}%`},transition:u?{duration:0}:S.spring.gentle})}),e.jsxs("div",{className:"mui-cu-quota-meta",children:[e.jsxs("span",{children:[d(P)," / ",d(k)]}),B?e.jsx("span",{children:B}):null]})]}):null,e.jsx(X,{mode:"wait",initial:!1,children:Q==="done"?e.jsx(F.div,{initial:u?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:u?{opacity:0}:{height:0,opacity:0},transition:u?{duration:S.duration.instant}:{duration:.22,ease:z},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-cu-done",role:"status",children:[e.jsx("span",{className:"mui-cu-done-check","aria-hidden":"true",children:e.jsx(fe,{size:12})}),e.jsx("span",{children:s.compressed})]})},"done"):$!=="ok"?e.jsxs(F.div,{initial:u?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:u?{opacity:0}:{height:0,opacity:0},transition:u?{duration:S.duration.instant}:{duration:.22,ease:z},style:{overflow:"hidden"},children:[e.jsxs("div",{className:`mui-cu-warn ${$}`,role:"alert",children:[e.jsx("span",{className:"mui-cu-warn-icon","aria-hidden":"true",children:e.jsx(he,{size:15})}),e.jsx("span",{className:"mui-cu-warn-text",children:$==="danger"?s.warnDanger:s.warnHigh}),e.jsx("button",{type:"button",className:"mui-cu-btn",onClick:ue,disabled:!p,...Z(R.state),children:R.busy?s.compressing:s.compress})]}),e.jsx(ge,{flush:!0,state:R.state,labels:s})]},Q):null})]})}const ke=`
.mui-cu,.mui-cu *{box-sizing:border-box}
.mui-cu{
  container:mui-cu / inline-size;
  
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-cu-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:12px}
.mui-cu-quota{margin-top:14px;padding-top:12px;border-top:1px solid var(--mui-border)}
.mui-cu-quota-head{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.mui-cu-quota-title{font-weight:var(--mui-weight-medium);font-size:12.5px}
.mui-cu-qbar{height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cu-qfill{display:block;height:100%;border-radius:99px;background:var(--mui-blue);transition:background var(--mui-dur-slow) var(--mui-ease-out)}
.mui-cu-qfill.warn{background:var(--mui-amber)}
.mui-cu-qfill.danger{background:var(--mui-red)}
.mui-cu-quota-meta{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;justify-content:space-between;gap:12px;margin-top:6px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cu-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cu-title{font-size:14px;font-weight:var(--mui-weight-medium);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cu-usage{
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-family:var(--mui-mono);
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-cu-used-pair{min-width:0}
.mui-cu-pct{
  display:inline-grid;
  place-items:center;
  min-width:38px;
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-family:var(--mui-font);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  font-variant-numeric:tabular-nums;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cu-pct.warn{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-cu-pct.danger{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cu-bar{
  display:flex;
  height:10px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cu-seg{
  flex:none;
  height:100%;
  box-shadow:inset -1px 0 0 var(--mui-panel);
  transition:width .34s var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out),filter var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cu-seg:last-child{box-shadow:none}
.mui-cu-seg.active{opacity:1;filter:brightness(1.06)}
.mui-cu-seg.dim{opacity:.26}
.mui-cu-legend{list-style:none;margin:11px -8px 0;padding:0;display:flex;flex-direction:column;gap:1px}
.mui-cu-row{
  display:flex;
  align-items:center;
  gap:8px;
  padding:5px 8px;
  border-radius:8px;
  font-size:13px;
  overflow:hidden;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cu-row.active{background:var(--mui-surface-2);opacity:1}
.mui-cu-row.dim{opacity:.42}
.mui-cu-row:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-1px}
.mui-cu-dot{width:8px;height:8px;border-radius:50%;flex:none;transition:transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cu-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cu-num{
  font-family:var(--mui-mono);
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  text-align:right;
  min-width:46px;
}
.mui-cu-row-pct{min-width:48px;color:var(--mui-faint)}
.mui-cu-warn{
  display:flex;
  align-items:center;
  gap:9px;
  margin-top:12px;
  padding:10px 12px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 28%,transparent);
  border-radius:11px;
  background:var(--mui-amber-soft);
  font-size:12.5px;
}
.mui-cu-warn.danger{
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 28%,transparent);
}
.mui-cu-warn-icon{display:inline-flex;flex:none}
.mui-cu-warn-text{flex:1;min-width:0;color:var(--mui-text);line-height:1.45}
.mui-cu-btn{
  flex:none;
  height:30px;
  padding:0 12px;
  border:0;
  border-radius:8px;
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  white-space:nowrap;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
@container mui-cu (max-width:350px){
  .mui-cu-warn{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start}
  .mui-cu-warn-icon{margin-top:2px}
  .mui-cu-btn{grid-column:2;justify-self:start}
}
.mui-cu-btn:hover{opacity:.88}
.mui-cu-btn:disabled{opacity:.6;cursor:default}
.mui-cu-btn:active{transform:scale(.97)}
.mui-cu-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-cu-done{
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:12px;
  padding:10px 12px;
  border:1px solid color-mix(in srgb,var(--mui-green) 26%,transparent);
  border-radius:11px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
}
.mui-cu-done-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:18px;
  height:18px;
  border-radius:50%;
  background:var(--mui-green);
  color:#fff;
  flex:none;
}
@media (prefers-reduced-motion: reduce){
  .mui-cu-seg{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn:active{transform:none}
}
`;export{Me as ContextUsage};
