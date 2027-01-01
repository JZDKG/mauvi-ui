import{r as n,a as fe,u as he,b as A,j as e,m as E,C as ge,A as ne,c as ve,n as be}from"./index-DAYXtmRh.js";import{u as we}from"./use-motion-value-CEAAlBMm.js";import{a as ye}from"./index-C0YqtivJ.js";import"./react-DMLTzzU2.js";const ke={title:"Context Window",summaryLabel:"Summary",usageValueText:(i,a,d)=>`${i} of ${a} used (${d}%)`,progressAria:i=>`${i} usage`,compressedTargetsDone:"Compressed — conversation and tool outputs merged into summary",compressedFallbackDone:"Compressed — largest segment merged into summary",warnDanger:"Context window is almost full — continuing may truncate earlier turns.",warnHigh:"Context usage is high — consider compacting before continuing.",compressing:"Compacting…",compress:"Compact context",quotaTitle:"Usage limit",quotaReset:i=>`resets in ${i}`,quotaResetAt:i=>`resets ${i}`,quotaAria:i=>`${i} usage`};function je(i){const a=Math.max(0,Math.ceil(i/6e4)),d=Math.floor(a/1440),m=Math.floor(a%1440/60),r=a%60;return d>0?`${d}d ${m}h`:m>0?`${m}h ${r}m`:`${r}m`}function Ne(i){const[a,d]=n.useState(null);return n.useEffect(()=>{if(!Number.isFinite(i))return;let m;function r(){const k=Date.now();d(k),k<i&&(m=setTimeout(r,Math.min(6e4,i-k)))}return r(),()=>clearTimeout(m)},[i]),a}const re=["var(--mui-purple)","var(--mui-blue)","var(--mui-green)","var(--mui-amber)","var(--mui-faint)","var(--mui-red)"],$e=[],R=A.ease.out;function x(i){const a=Number.isFinite(i)&&i>0?i:0;if(a<1e3)return`${Math.round(a)}`;const d=a/1e3;return`${Number.isInteger(d)?d:d.toFixed(1)}k`}function se(i){return i.map(a=>({...a,tokens:Number.isFinite(a.tokens)&&a.tokens>0?a.tokens:0}))}function Me(i){return i.map(a=>`${a.id}\0${a.label}\0${a.tokens}\0${a.color??""}`).join(`
`)}const Te=i=>/conversation|dialog|chat|message|tool/i.test(i.id)||/conversation|dialog|chat|message|tool/i.test(i.label)||/对话|工具/.test(i.label);function Le({segments:i=$e,limit:a=2e5,title:d,onCompress:m,quota:r,labels:k}){const o=n.useMemo(()=>fe(ke,k),[k]),K=d??o.title,u=he(),L=Me(i),[h,z]=n.useState(()=>se(i)),[D,b]=n.useState(null),[ue,_]=n.useState(!1),[O,I]=n.useState(!1),[q,U]=n.useState(!1),[oe,ce]=n.useState("targets"),g=n.useRef(null),j=r&&Number.isFinite(r.limit)&&r.limit>0?r.limit:0,C=j&&(r!=null&&r.resetsAt)?new Date(r.resetsAt).getTime():NaN,P=Ne(C),G=n.useRef(L),l=Number.isFinite(a)&&a>0?a:0,v=h.reduce((t,c)=>t+c.tokens,0),N=l>0?v/l*100:0,W=Math.max(l,v),$=N>=95?"danger":N>=80?"warn":"ok",Y=(t,c)=>t.color??re[c%re.length],w=we(v),H=n.useRef(null),S=n.useRef(null),me=n.useRef(x(v)),le=n.useRef(`${N.toFixed(0)}%`),J=n.useRef(l);J.current=l,n.useEffect(()=>{const t=c=>{if(H.current&&(H.current.textContent=x(c)),S.current){const p=J.current,f=p>0?c/p*100:0;S.current.textContent=`${f.toFixed(0)}%`}};return t(w.get()),w.on("change",t)},[w]),n.useEffect(()=>{if(u){w.jump(v);return}const t=ye(w,v,{duration:.34,ease:R});return()=>t.stop()},[v,u,w]),n.useEffect(()=>{if(S.current){const t=l>0?w.get()/l*100:0;S.current.textContent=`${t.toFixed(0)}%`}},[l,w]),n.useEffect(()=>()=>{g.current&&clearTimeout(g.current)},[]),n.useEffect(()=>{if(u){_(!0);return}const t=requestAnimationFrame(()=>_(!0));return()=>cancelAnimationFrame(t)},[u]),n.useEffect(()=>{G.current!==L&&(G.current=L,g.current&&(clearTimeout(g.current),g.current=null),z(se(i)),I(!1),U(!1),b(null))},[L,i]);const de=()=>{if(O||q)return;const t=h.filter(s=>Te(s)&&s.tokens>0),c=t.length?t:h.length>0?[h.reduce((s,y)=>y.tokens>s.tokens?y:s,h[0])]:[],p=c.reduce((s,y)=>s+y.tokens,0);if(!c.length||p<=0)return;const f=new Set(c.map(s=>s.id)),F=new Set(h.filter(s=>!f.has(s.id)).map(s=>s.id));let T="summary",pe=2;for(;F.has(T);)T=`summary-${pe++}`;const xe=Math.min(p,Math.max(2e3,Math.round(p*.15))),ee={id:T,label:o.summaryLabel,tokens:xe,color:"var(--mui-purple)"},te=s=>{const y=[];let ie=!1;for(const ae of s)f.has(ae.id)?ie||(y.push(ee),ie=!0):y.push(ae);return y};if(ce(t.length>0?"targets":"fallback"),b(null),g.current&&clearTimeout(g.current),u){z(te),I(!0),m==null||m();return}U(!0),z(h.map(s=>f.has(s.id)?{...s,tokens:Math.round(s.tokens/p*ee.tokens)}:s)),g.current=setTimeout(()=>{g.current=null,z(te),U(!1),I(!0),m==null||m()},340)},V=r&&Number.isFinite(r.used)&&r.used>0?r.used:0,M=j>0?V/j*100:0,Q=M>=95?"danger":M>=80?"warn":"ok",X=(r==null?void 0:r.label)??o.quotaTitle;let B=null;if(P!==null&&C>P){const t=C-P;B=t<=48*36e5?o.quotaReset(je(t)):o.quotaResetAt(new Date(C).toLocaleDateString(void 0,{month:"short",day:"numeric"}))}const Z=O?"done":$!=="ok"?`warn-${$}`:"none";return e.jsxs(E.div,{className:"mui-anim mui-cu",initial:u?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:u?{duration:0}:{duration:.22,ease:R},children:[e.jsx(ge,{name:"ContextUsage",css:Se}),e.jsxs("div",{className:"mui-cu-head",children:[e.jsx("span",{className:"mui-cu-title",children:K}),e.jsxs("span",{className:"mui-cu-usage",children:[e.jsx("span",{className:"mui-cu-sr",children:o.usageValueText(x(v),x(l),N.toFixed(0))}),e.jsxs("span",{className:"mui-cu-used-pair","aria-hidden":"true",children:[e.jsx("span",{ref:H,children:me.current})," / ",x(l)]}),e.jsx("span",{ref:S,className:`mui-cu-pct ${$}`,"aria-hidden":"true",children:le.current})]})]}),e.jsx("div",{className:"mui-cu-bar",role:"progressbar","aria-valuenow":Math.min(100,Math.max(0,Math.round(N))),"aria-valuemin":0,"aria-valuemax":100,"aria-valuetext":o.usageValueText(x(v),x(l),N.toFixed(0)),"aria-label":o.progressAria(K),onMouseLeave:()=>b(null),children:h.map((t,c)=>{const p=W>0?Math.min(100,Math.max(0,t.tokens/W*100)):0,f=D===t.id,F=D!==null&&!f;return e.jsx("span",{"aria-hidden":"true",className:`mui-cu-seg${f?" active":""}${F?" dim":""}`,style:{width:ue?`${p}%`:"0%",background:Y(t,c)},onMouseEnter:()=>b(t.id)},t.id)})}),e.jsx("ul",{className:"mui-cu-legend",role:"list",onMouseLeave:()=>b(null),children:e.jsx(ne,{initial:!1,children:h.map((t,c)=>{const p=D===t.id,f=D!==null&&!p,F=l>0?(t.tokens/l*100).toFixed(1):"0.0";return e.jsxs(E.li,{layout:u?!1:"position",initial:u?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,height:0},transition:u?{duration:A.duration.instant}:{duration:.22,ease:R},tabIndex:0,className:`mui-cu-row${p?" active":""}${f?" dim":""}`,onMouseEnter:()=>b(t.id),onFocus:()=>b(t.id),onBlur:()=>b(T=>T===t.id?null:T),children:[e.jsx("span",{className:"mui-cu-dot",style:{background:Y(t,c)},"aria-hidden":"true"}),e.jsx("span",{className:"mui-cu-label",children:t.label}),e.jsx("span",{className:"mui-cu-num",children:x(t.tokens)}),e.jsxs("span",{className:"mui-cu-num mui-cu-row-pct",children:[F,"%"]})]},t.id)})})}),j>0?e.jsxs("div",{className:"mui-cu-quota",children:[e.jsxs("div",{className:"mui-cu-quota-head",children:[e.jsx("span",{className:"mui-cu-quota-title",children:X}),e.jsxs("span",{className:`mui-cu-pct ${Q}`,children:[M.toFixed(0),"%"]})]}),e.jsx("div",{className:"mui-cu-qbar",role:"progressbar","aria-label":o.quotaAria(X),"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.min(100,Math.round(M)),"aria-valuetext":`${x(V)} / ${x(j)} (${M.toFixed(0)}%)`,children:e.jsx(E.span,{className:`mui-cu-qfill ${Q}`,initial:u?!1:{width:"0%"},animate:{width:`${Math.min(100,M)}%`},transition:u?{duration:0}:A.spring.gentle})}),e.jsxs("div",{className:"mui-cu-quota-meta",children:[e.jsxs("span",{children:[x(V)," / ",x(j)]}),B?e.jsx("span",{children:B}):null]})]}):null,e.jsx(ne,{mode:"wait",initial:!1,children:Z==="done"?e.jsx(E.div,{initial:u?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:u?{opacity:0}:{height:0,opacity:0},transition:u?{duration:A.duration.instant}:{duration:.22,ease:R},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-cu-done",role:"status",children:[e.jsx("span",{className:"mui-cu-done-check","aria-hidden":"true",children:e.jsx(ve,{size:12})}),e.jsx("span",{children:oe==="targets"?o.compressedTargetsDone:o.compressedFallbackDone})]})},"done"):$!=="ok"?e.jsx(E.div,{initial:u?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:u?{opacity:0}:{height:0,opacity:0},transition:u?{duration:A.duration.instant}:{duration:.22,ease:R},style:{overflow:"hidden"},children:e.jsxs("div",{className:`mui-cu-warn ${$}`,role:"alert",children:[e.jsx("span",{className:"mui-cu-warn-icon","aria-hidden":"true",children:e.jsx(be,{size:15})}),e.jsx("span",{className:"mui-cu-warn-text",children:$==="danger"?o.warnDanger:o.warnHigh}),e.jsx("button",{type:"button",className:"mui-cu-btn",onClick:de,disabled:q,"aria-busy":q||void 0,children:q?o.compressing:o.compress})]})},Z):null})]})}const Se=`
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
.mui-cu-quota{margin-top:14px;padding-top:12px;border-top:1px solid var(--mui-border)}
.mui-cu-quota-head{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.mui-cu-quota-title{font-weight:600;font-size:12.5px}
.mui-cu-qbar{height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cu-qfill{display:block;height:100%;border-radius:99px;background:var(--mui-blue);transition:background var(--mui-dur-slow) var(--mui-ease-out)}
.mui-cu-qfill.warn{background:var(--mui-amber)}
.mui-cu-qfill.danger{background:var(--mui-red)}
.mui-cu-quota-meta{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;justify-content:space-between;gap:12px;margin-top:6px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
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
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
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
.mui-cu-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-1px}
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
  font-weight:600;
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
  .mui-cu-seg{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn:active{transform:none}
}
`;export{Le as ContextUsage};
