import{r as a,a as re,u as oe,j as t,m as z,C as se,A as W,I as ue,l as ce}from"./index-CnTrDJ9t.js";import{u as le}from"./use-motion-value-CV2bDDfS.js";import{a as me}from"./index-wkVKrG3T.js";import"./react-DMLTzzU2.js";const de={title:"Context Window",summaryLabel:"Summary",usageValueText:(i,r,v)=>`${i} of ${r} used (${v}%)`,progressAria:i=>`${i} usage`,compressedTargetsDone:"Compressed — conversation and tool outputs merged into summary",compressedFallbackDone:"Compressed — largest segment merged into summary",warnDanger:"Context window is almost full — continuing may truncate earlier turns.",warnHigh:"Context usage is high — consider compacting before continuing.",compressing:"Compacting…",compress:"Compact context"},Y=["var(--mui-purple)","var(--mui-blue)","var(--mui-green)","var(--mui-amber)","var(--mui-faint)","var(--mui-red)"],pe=[],T=[.22,1,.36,1];function b(i){const r=Number.isFinite(i)&&i>0?i:0;if(r<1e3)return`${Math.round(r)}`;const v=r/1e3;return`${Number.isInteger(v)?v:v.toFixed(1)}k`}function J(i){return i.map(r=>({...r,tokens:Number.isFinite(r.tokens)&&r.tokens>0?r.tokens:0}))}function xe(i){return i.map(r=>`${r.id}\0${r.label}\0${r.tokens}\0${r.color??""}`).join(`
`)}const fe=i=>/conversation|dialog|chat|message|tool/i.test(i.id)||/conversation|dialog|chat|message|tool/i.test(i.label)||/对话|工具/.test(i.label);function ye({segments:i=pe,limit:r=2e5,title:v,onCompress:w,labels:C}){const l=a.useMemo(()=>re(de,C),[C]),I=v??l.title,o=oe(),$=xe(i),[d,S]=a.useState(()=>J(i)),[E,f]=a.useState(null),[Q,D]=a.useState(!1),[U,R]=a.useState(!1),[F,A]=a.useState(!1),[X,Z]=a.useState("targets"),p=a.useRef(null),H=a.useRef($),u=Number.isFinite(r)&&r>0?r:0,x=d.reduce((e,s)=>e+s.tokens,0),y=u>0?x/u*100:0,P=Math.max(u,x),k=y>=95?"danger":y>=80?"warn":"ok",V=(e,s)=>e.color??Y[s%Y.length],g=le(x),L=a.useRef(null),N=a.useRef(null),ee=a.useRef(b(x)),te=a.useRef(`${y.toFixed(0)}%`),B=a.useRef(u);B.current=u,a.useEffect(()=>{const e=s=>{if(L.current&&(L.current.textContent=b(s)),N.current){const c=B.current,m=c>0?s/c*100:0;N.current.textContent=`${m.toFixed(0)}%`}};return e(g.get()),g.on("change",e)},[g]),a.useEffect(()=>{if(o){g.jump(x);return}const e=me(g,x,{duration:.34,ease:T});return()=>e.stop()},[x,o,g]),a.useEffect(()=>{if(N.current){const e=u>0?g.get()/u*100:0;N.current.textContent=`${e.toFixed(0)}%`}},[u,g]),a.useEffect(()=>()=>{p.current&&clearTimeout(p.current)},[]),a.useEffect(()=>{if(o){D(!0);return}const e=requestAnimationFrame(()=>D(!0));return()=>cancelAnimationFrame(e)},[o]),a.useEffect(()=>{H.current!==$&&(H.current=$,p.current&&(clearTimeout(p.current),p.current=null),S(J(i)),R(!1),A(!1),f(null))},[$,i]);const ie=()=>{if(U||F)return;const e=d.filter(n=>fe(n)&&n.tokens>0),s=e.length?e:d.length>0?[d.reduce((n,h)=>h.tokens>n.tokens?h:n,d[0])]:[],c=s.reduce((n,h)=>n+h.tokens,0);if(!s.length||c<=0)return;const m=new Set(s.map(n=>n.id)),M=new Set(d.filter(n=>!m.has(n.id)).map(n=>n.id));let j="summary",ne=2;for(;M.has(j);)j=`summary-${ne++}`;const ae=Math.min(c,Math.max(2e3,Math.round(c*.15))),_={id:j,label:l.summaryLabel,tokens:ae,color:"var(--mui-purple)"},O=n=>{const h=[];let q=!1;for(const G of n)m.has(G.id)?q||(h.push(_),q=!0):h.push(G);return h};if(Z(e.length>0?"targets":"fallback"),f(null),p.current&&clearTimeout(p.current),o){S(O),R(!0),w==null||w();return}A(!0),S(d.map(n=>m.has(n.id)?{...n,tokens:Math.round(n.tokens/c*_.tokens)}:n)),p.current=setTimeout(()=>{p.current=null,S(O),A(!1),R(!0),w==null||w()},340)},K=U?"done":k!=="ok"?`warn-${k}`:"none";return t.jsxs(z.div,{className:"mui-anim mui-cu",initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:o?{duration:0}:{duration:.22,ease:T},children:[t.jsx(se,{name:"ContextUsage",css:ge}),t.jsxs("div",{className:"mui-cu-head",children:[t.jsx("span",{className:"mui-cu-title",children:I}),t.jsxs("span",{className:"mui-cu-usage",children:[t.jsx("span",{className:"mui-cu-sr",children:l.usageValueText(b(x),b(u),y.toFixed(0))}),t.jsxs("span",{className:"mui-cu-used-pair","aria-hidden":"true",children:[t.jsx("span",{ref:L,children:ee.current})," / ",b(u)]}),t.jsx("span",{ref:N,className:`mui-cu-pct ${k}`,"aria-hidden":"true",children:te.current})]})]}),t.jsx("div",{className:"mui-cu-bar",role:"progressbar","aria-valuenow":Math.min(100,Math.max(0,Math.round(y))),"aria-valuemin":0,"aria-valuemax":100,"aria-valuetext":l.usageValueText(b(x),b(u),y.toFixed(0)),"aria-label":l.progressAria(I),onMouseLeave:()=>f(null),children:d.map((e,s)=>{const c=P>0?Math.min(100,Math.max(0,e.tokens/P*100)):0,m=E===e.id,M=E!==null&&!m;return t.jsx("span",{"aria-hidden":"true",className:`mui-cu-seg${m?" active":""}${M?" dim":""}`,style:{width:Q?`${c}%`:"0%",background:V(e,s)},onMouseEnter:()=>f(e.id)},e.id)})}),t.jsx("ul",{className:"mui-cu-legend",role:"list",onMouseLeave:()=>f(null),children:t.jsx(W,{initial:!1,children:d.map((e,s)=>{const c=E===e.id,m=E!==null&&!c,M=u>0?(e.tokens/u*100).toFixed(1):"0.0";return t.jsxs(z.li,{layout:o?!1:"position",initial:o?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:o?{opacity:0}:{opacity:0,height:0},transition:o?{duration:.1}:{duration:.22,ease:T},tabIndex:0,className:`mui-cu-row${c?" active":""}${m?" dim":""}`,onMouseEnter:()=>f(e.id),onFocus:()=>f(e.id),onBlur:()=>f(j=>j===e.id?null:j),children:[t.jsx("span",{className:"mui-cu-dot",style:{background:V(e,s)},"aria-hidden":"true"}),t.jsx("span",{className:"mui-cu-label",children:e.label}),t.jsx("span",{className:"mui-cu-num",children:b(e.tokens)}),t.jsxs("span",{className:"mui-cu-num mui-cu-row-pct",children:[M,"%"]})]},e.id)})})}),t.jsx(W,{mode:"wait",initial:!1,children:K==="done"?t.jsx(z.div,{initial:o?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:o?{opacity:0}:{height:0,opacity:0},transition:o?{duration:.1}:{duration:.22,ease:T},style:{overflow:"hidden"},children:t.jsxs("div",{className:"mui-cu-done",role:"status",children:[t.jsx("span",{className:"mui-cu-done-check","aria-hidden":"true",children:t.jsx(ue,{size:12})}),t.jsx("span",{children:X==="targets"?l.compressedTargetsDone:l.compressedFallbackDone})]})},"done"):k!=="ok"?t.jsx(z.div,{initial:o?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:o?{opacity:0}:{height:0,opacity:0},transition:o?{duration:.1}:{duration:.22,ease:T},style:{overflow:"hidden"},children:t.jsxs("div",{className:`mui-cu-warn ${k}`,role:"alert",children:[t.jsx("span",{className:"mui-cu-warn-icon","aria-hidden":"true",children:t.jsx(ce,{size:15})}),t.jsx("span",{className:"mui-cu-warn-text",children:k==="danger"?l.warnDanger:l.warnHigh}),t.jsx("button",{type:"button",className:"mui-cu-btn",onClick:ie,disabled:F,"aria-busy":F||void 0,children:F?l.compressing:l.compress})]})},K):null})]})}const ge=`
.mui-cu,.mui-cu *{box-sizing:border-box}
.mui-cu{
  container:mui-cu / inline-size;
  --mui-cu-amber-text:#b45309;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-cu{--mui-cu-amber-text:var(--mui-amber)}
.mui-cu-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:12px}
.mui-cu-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cu-title{font-size:14px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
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
  font-weight:600;
  font-variant-numeric:tabular-nums;
  transition:background-color .2s ease-out,color .2s ease-out;
}
.mui-cu-pct.warn{background:var(--mui-amber-soft);color:var(--mui-cu-amber-text)}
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
  transition:width .34s cubic-bezier(.22,1,.36,1),opacity .18s ease-out,filter .18s ease-out;
}
.mui-cu-seg:last-child{box-shadow:none}
.mui-cu-seg.active{opacity:1;filter:brightness(1.06)}
.mui-cu-seg.dim{opacity:.26}
.mui-cu-legend{list-style:none;margin:11px 0 0;padding:0;display:flex;flex-direction:column;gap:1px}
.mui-cu-row{
  display:flex;
  align-items:center;
  gap:8px;
  padding:5px 8px;
  margin:0 -8px;
  border-radius:8px;
  font-size:13px;
  overflow:hidden;
  transition:background-color .15s ease-out,opacity .16s ease-out;
}
.mui-cu-row.active{background:var(--mui-surface-2);opacity:1}
.mui-cu-row.dim{opacity:.42}
.mui-cu-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-1px}
.mui-cu-dot{width:8px;height:8px;border-radius:50%;flex:none;transition:transform .15s ease-out}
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
  font-weight:600;
  white-space:nowrap;
  transition:opacity .15s ease-out,transform .15s ease-out;
}
@container mui-cu (max-width:350px){
  .mui-cu-warn{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start}
  .mui-cu-warn-icon{margin-top:2px}
  .mui-cu-btn{grid-column:2;justify-self:start}
}
.mui-cu-btn:hover{opacity:.88}
.mui-cu-btn:disabled{opacity:.6;cursor:default}
.mui-cu-btn:active{transform:scale(.97)}
.mui-cu-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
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
  font-weight:500;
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
  .mui-cu-seg{transition:opacity .15s ease-out!important}
  .mui-cu-btn{transition:opacity .15s ease-out!important}
  .mui-cu-btn:active{transform:none}
}
`;export{ye as ContextUsage};
