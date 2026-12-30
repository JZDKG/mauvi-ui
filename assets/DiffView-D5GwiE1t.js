import{r as l,a as J,u as Q,j as t,C as I,m as f,n as W,k as X,A as C,I as Y,c as Z}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const ee={empty:"No code changes",emptyFile:"No line-level changes",countsAria:(e,n)=>`${e} additions, ${n} deletions`,copyDiffTitle:"Copy diff",copiedTitle:"Copied",copyFailedTitle:"Copy failed",copyDiffAria:e=>`Copy diff for ${e}`,copiedDiffAria:e=>`Copied diff for ${e}`,copyDiffFailedAria:e=>`Failed to copy diff for ${e}`,diffRegionAria:e=>`Diff for ${e}`,expandUnchanged:e=>`Expand ${e} unchanged ${e===1?"line":"lines"}`},te=[{path:"src/agent/scheduler.ts",additions:6,deletions:2,lines:[{type:"ctx",oldNo:12,newNo:12,text:"export class Scheduler {"},{type:"ctx",oldNo:13,newNo:13,text:"  private queue: Task[] = [];"},{type:"ctx",oldNo:14,newNo:14,text:"  private running = 0;"},{type:"ctx",oldNo:15,newNo:15,text:""},{type:"ctx",oldNo:16,newNo:16,text:"  constructor(private limit: number) {}"},{type:"ctx",oldNo:17,newNo:17,text:""},{type:"del",oldNo:18,text:"  submit(task: Task) {"},{type:"del",oldNo:19,text:"    this.queue.push(task);"},{type:"add",newNo:18,text:"  submit(task: Task, priority = 0) {"},{type:"add",newNo:19,text:"    task.priority = priority;"},{type:"add",newNo:20,text:"    this.queue.push(task);"},{type:"add",newNo:21,text:"    this.queue.sort((a, b) => b.priority - a.priority);"},{type:"ctx",oldNo:20,newNo:22,text:"    this.pump();"},{type:"ctx",oldNo:21,newNo:23,text:"  }"},{type:"ctx",oldNo:22,newNo:24,text:""},{type:"ctx",oldNo:23,newNo:25,text:"  private pump() {"},{type:"ctx",oldNo:24,newNo:26,text:"    while (this.running < this.limit) {"},{type:"ctx",oldNo:25,newNo:27,text:"      const next = this.queue.shift();"},{type:"ctx",oldNo:26,newNo:28,text:"      if (!next) return;"},{type:"add",newNo:29,text:"      this.emit('task:start', next.id);"},{type:"ctx",oldNo:27,newNo:30,text:"      this.running++;"},{type:"add",newNo:31,text:"      next.run().finally(() => this.running--);"},{type:"ctx",oldNo:28,newNo:32,text:"    }"},{type:"ctx",oldNo:29,newNo:33,text:"  }"},{type:"ctx",oldNo:30,newNo:34,text:"}"}]},{path:"src/components/TaskCard.tsx",additions:3,deletions:1,lines:[{type:"ctx",oldNo:4,newNo:4,text:"export function TaskCard({ task }: Props) {"},{type:"del",oldNo:5,text:'  return <div className="card">{task.title}</div>;'},{type:"add",newNo:5,text:"  return ("},{type:"add",newNo:6,text:'    <div className="card">'},{type:"add",newNo:7,text:"      <span>{task.title}</span>"},{type:"ctx",oldNo:6,newNo:8,text:"    </div>"},{type:"ctx",oldNo:7,newNo:9,text:"  );"},{type:"ctx",oldNo:8,newNo:10,text:"}"}]}],k=[.22,1,.36,1];function L(e){return Number.isFinite(e)&&e>0?Math.round(e):0}function ie(e){const n=i=>i.type==="add"?"+":i.type==="del"?"-":" ";return[`--- a/${e.path}`,`+++ b/${e.path}`,...e.lines.map(i=>n(i)+i.text)].join(`
`)}function oe(e){const n=[];let i=0;for(;i<e.length;)if(e[i].type==="ctx"){let o=i;for(;o<e.length&&e[o].type==="ctx";)o++;const m=e.slice(i,o);m.length>3?(n.push({kind:"lines",lines:[m[0]],key:`l${i}`}),n.push({kind:"fold",hidden:m.slice(1,-1),key:`f${i}`}),n.push({kind:"lines",lines:[m[m.length-1]],key:`r${i}`})):n.push({kind:"lines",lines:m,key:`l${i}`}),i=o}else{let o=i;for(;o<e.length&&e[o].type!=="ctx";)o++;n.push({kind:"lines",lines:e.slice(i,o),key:`c${i}`}),i=o}return n}let q="";function ne(e){const n=document.activeElement instanceof HTMLElement?document.activeElement:null,i=document.createElement("textarea");i.value=e,i.setAttribute("readonly",""),i.style.cssText="position:fixed;inset-block-start:0;opacity:0;pointer-events:none",document.body.append(i),i.select();try{return document.execCommand("copy")}catch{return!1}finally{i.remove(),n==null||n.focus({preventScroll:!0})}}function U({line:e}){const n=e.type==="add"?"+":e.type==="del"?"−":" ";return t.jsxs("div",{className:`mui-dv-row ${e.type}`,children:[t.jsx("span",{className:"mui-dv-no","aria-hidden":"true",children:e.oldNo??""}),t.jsx("span",{className:"mui-dv-no mui-dv-no-new","aria-hidden":"true",children:e.newNo??""}),t.jsx("span",{className:"mui-dv-sign",children:n}),t.jsx("code",{className:"mui-dv-code",children:e.text||" "})]})}function se({files:e=te,onCopy:n,labels:i}){const o=l.useMemo(()=>J(ee,i),[i]),m=l.useId(),r=Q(),[_,H]=l.useState({}),[P,B]=l.useState({}),[p,F]=l.useState(null),[K,j]=l.useState(""),$=l.useRef(!0),v=l.useRef(null),h=l.useRef(null),y=l.useRef(null),A=l.useRef(new Map);l.useEffect(()=>($.current=!0,()=>{$.current=!1,v.current&&clearTimeout(v.current),h.current!=null&&cancelAnimationFrame(h.current),y.current!=null&&cancelAnimationFrame(y.current)}),[]);const D=l.useMemo(()=>{const s=new Set;return e.map((a,x)=>{const u=s.has(a.path)?`${a.path}#${x}`:a.path;return s.add(u),{file:a,key:u,segments:oe(a.lines)}})},[e]),O=async(s,a)=>{const x=ie(s);let u=!1;try{await navigator.clipboard.writeText(x),u=!0}catch{u=ne(x)}if(n==null||n(s.path,x),!$.current)return;F({key:a,ok:u});let c=u?o.copiedDiffAria(s.path):o.copyFailedTitle;c===q&&(c+=" "),q=c,v.current&&clearTimeout(v.current),h.current!=null&&cancelAnimationFrame(h.current),j(""),h.current=requestAnimationFrame(()=>j(c)),v.current=setTimeout(()=>{F(null),j("")},1600)};if(D.length===0)return t.jsxs("div",{className:"mui-anim mui-dv",children:[t.jsx(I,{name:"DiffView",css:V}),t.jsx("div",{className:"mui-dv-empty",children:o.empty})]});const E=r?{duration:.1}:{duration:.22,ease:k};return t.jsxs(f.div,{className:"mui-anim mui-dv",initial:r?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:r?{duration:0}:{duration:.22,ease:k},children:[t.jsx(I,{name:"DiffView",css:V}),t.jsx("span",{className:"mui-dv-sr",role:"status","aria-live":"polite",children:K}),D.map(({file:s,key:a,segments:x},u)=>{const c=!!_[a],R=`${m}-body-${u}`,w=(p==null?void 0:p.key)===a&&p.ok,T=(p==null?void 0:p.key)===a&&!p.ok,z=L(s.additions),S=L(s.deletions);return t.jsxs("section",{className:`mui-dv-file ${c?"collapsed":""}`,children:[t.jsxs("header",{className:"mui-dv-head",children:[t.jsxs("button",{type:"button",className:"mui-dv-toggle","aria-expanded":!c,"aria-controls":c?void 0:R,onClick:()=>H(d=>({...d,[a]:!d[a]})),children:[t.jsx(W,{size:14,className:`mui-dv-chevron ${c?"closed":""}`}),t.jsx(X,{size:14,className:"mui-dv-file-icon"}),t.jsx("span",{className:"mui-dv-path",children:s.path})]}),t.jsxs("span",{className:"mui-dv-counts","aria-label":o.countsAria(z,S),children:[t.jsxs("span",{className:"mui-dv-add-count",children:["+",z]}),t.jsxs("span",{className:"mui-dv-del-count",children:["−",S]})]}),t.jsx("button",{type:"button",className:`mui-dv-copy ${w?"done":T?"fail":""}`,"aria-label":w?o.copiedDiffAria(s.path):T?o.copyDiffFailedAria(s.path):o.copyDiffAria(s.path),title:T?o.copyFailedTitle:w?o.copiedTitle:o.copyDiffTitle,onClick:()=>void O(s,a),children:t.jsx(C,{mode:"wait",initial:!1,children:w?t.jsx(f.span,{className:"mui-dv-copy-icon",initial:r?!1:{scale:.65,opacity:0},animate:{scale:1,opacity:1},exit:r?{opacity:0}:{scale:.65,opacity:0},transition:r?{duration:.08}:{type:"spring",stiffness:520,damping:28},children:t.jsx(Y,{size:14})},"check"):t.jsx(f.span,{className:"mui-dv-copy-icon",initial:r?!1:{scale:.85,opacity:0},animate:{scale:1,opacity:1},exit:r?{opacity:0}:{scale:.85,opacity:0},transition:r?{duration:.08}:{duration:.12,ease:k},children:t.jsx(Z,{size:14})},"copy")})})]}),t.jsx(C,{initial:!1,children:!c&&t.jsx(f.div,{id:R,className:"mui-dv-body",initial:r?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:r?{opacity:0}:{height:0,opacity:0},transition:E,style:{overflow:"hidden"},children:s.lines.length===0?t.jsx("div",{className:"mui-dv-empty-file",children:o.emptyFile}):t.jsx("div",{ref:d=>{d?A.current.set(a,d):A.current.delete(a)},className:"mui-dv-scroll",role:"region","aria-label":o.diffRegionAria(s.path),tabIndex:0,children:t.jsx("div",{className:"mui-dv-inner",children:x.map(d=>{if(d.kind!=="fold")return d.lines.map((g,b)=>t.jsx(U,{line:g},`${d.key}-${b}`));const M=`${a}:${d.key}`,G=!!P[M];return t.jsx("div",{className:"mui-dv-hunk",children:t.jsx(C,{mode:"wait",initial:!1,children:G?t.jsx(f.div,{className:"mui-dv-unfolded",initial:r?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:r?{opacity:0}:{height:0,opacity:0},transition:E,style:{overflow:"hidden"},children:d.hidden.map((g,b)=>t.jsx(U,{line:g},`${d.key}-h-${b}`))},"unfolded"):t.jsxs(f.button,{type:"button",className:"mui-dv-fold",initial:r?{opacity:0}:{opacity:0},animate:{opacity:1},exit:r?{opacity:0}:{opacity:0},transition:r?{duration:.08}:{duration:.12,ease:k},style:{overflow:"hidden"},onClick:g=>{const b=document.activeElement===g.currentTarget;B(N=>({...N,[M]:!0})),b&&(y.current!=null&&cancelAnimationFrame(y.current),y.current=requestAnimationFrame(()=>{var N;(N=A.current.get(a))==null||N.focus({preventScroll:!0})}))},children:[t.jsx("span",{className:"mui-dv-fold-gutter","aria-hidden":"true",children:"···"}),t.jsx("span",{className:"mui-dv-fold-label",children:o.expandUnchanged(d.hidden.length)})]},"folded")})},d.key)})})})},"body")})]},a)})]})}const V=`
.mui-dv,.mui-dv *{box-sizing:border-box}
.mui-dv{display:flex;flex-direction:column;gap:12px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-dv-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-dv-empty{padding:24px 16px;text-align:center;color:var(--mui-muted);font-size:13px;border:1px dashed var(--mui-border-strong);border-radius:16px;background:var(--mui-panel)}
.mui-dv-empty-file{padding:16px;text-align:center;color:var(--mui-muted);font-size:12.5px}
.mui-dv-file{
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}
.mui-dv-head{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:42px;
  padding:7px 12px;
  background:var(--mui-surface);
  border-bottom:1px solid var(--mui-border);
  transition:border-color .2s ease-out;
}
.mui-dv-file.collapsed .mui-dv-head{border-bottom-color:transparent}
.mui-dv-toggle{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-width:0;
  border:0;
  background:none;
  padding:3px 6px;
  margin:-3px -6px;
  border-radius:8px;
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  transition:background-color .15s ease-out,transform .15s ease-out;
}
.mui-dv-toggle:hover{background:var(--mui-surface-2)}
.mui-dv-toggle:active{transform:scale(.97)}
.mui-dv-toggle:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-dv-chevron{color:var(--mui-muted);flex:none;transition:transform .2s cubic-bezier(.22,1,.36,1)}
.mui-dv-chevron.closed{transform:rotate(-90deg)}
.mui-dv-file-icon{color:var(--mui-icon);flex:none}
.mui-dv-path{font-family:var(--mui-mono);font-size:12.5px;font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-dv-counts{
  margin-left:auto;
  display:inline-flex;
  gap:8px;
  font-family:var(--mui-mono);
  font-size:12px;
  font-weight:600;
  font-variant-numeric:tabular-nums;
  flex:none;
}
.mui-dv-add-count{color:var(--mui-green-text)}
.mui-dv-del-count{color:var(--mui-red)}
.mui-dv-copy{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:28px;
  min-height:28px;
  padding:0;
  border:1px solid transparent;
  border-radius:8px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  flex:none;
  transition:background-color .15s ease-out,color .15s ease-out,transform .15s ease-out;
}
.mui-dv-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-dv-copy:active{transform:scale(.97)}
.mui-dv-copy:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-dv-copy.done{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mui-dv-copy.fail{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-dv-copy-icon{display:inline-flex}
.mui-dv-body{min-width:0}
.mui-dv-scroll{
  overflow-x:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-dv-scroll:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-dv-scroll::-webkit-scrollbar{height:6px}
.mui-dv-scroll::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-dv-inner{min-width:100%;width:max-content}
.mui-dv-row{
  display:grid;
  grid-template-columns:38px 38px 20px 1fr;
  align-items:stretch;
  min-width:100%;
  padding-right:16px;
  line-height:1.7;
}
.mui-dv-row.add{background:var(--mui-green-soft);box-shadow:inset 2px 0 0 var(--mui-green)}
.mui-dv-row.del{background:var(--mui-red-soft);box-shadow:inset 2px 0 0 var(--mui-red)}
.mui-dv-no{
  font-family:var(--mui-mono);
  font-size:11px;
  color:var(--mui-faint);
  text-align:right;
  padding:0 9px 0 4px;
  user-select:none;
  font-variant-numeric:tabular-nums;
  line-height:21px;
}
.mui-dv-no-new{
  border-right:1px solid var(--mui-border);
}
.mui-dv-sign{
  font-family:var(--mui-mono);
  font-size:12.5px;
  text-align:center;
  user-select:none;
  color:var(--mui-faint);
  line-height:21px;
}
.mui-dv-row.add .mui-dv-sign{color:var(--mui-green-text);font-weight:600}
.mui-dv-row.del .mui-dv-sign{color:var(--mui-red);font-weight:600}
.mui-dv-code{
  font-family:var(--mui-mono);
  font-size:12.5px;
  line-height:21px;
  white-space:pre;
  color:var(--mui-text);
  padding-right:8px;
}
.mui-dv-row.ctx .mui-dv-code{color:var(--mui-muted)}
.mui-dv-hunk{min-width:100%}
.mui-dv-unfolded{min-width:100%}
.mui-dv-fold{
  display:grid;
  grid-template-columns:76px 1fr;
  align-items:center;
  width:100%;
  min-width:100%;
  min-height:26px;
  padding:0;
  border:0;
  box-shadow:inset 0 1px 0 color-mix(in srgb,var(--mui-border) 75%,transparent),inset 0 -1px 0 color-mix(in srgb,var(--mui-border) 75%,transparent);
  background:var(--mui-surface);
  color:var(--mui-muted);
  cursor:pointer;
  font:inherit;
  font-size:12px;
  text-align:left;
  transition:background-color .15s ease-out,color .15s ease-out;
}
.mui-dv-fold:hover{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-dv-fold:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-dv-fold-gutter{
  display:flex;
  align-items:center;
  justify-content:center;
  height:100%;
  min-height:26px;
  border-right:1px solid var(--mui-border);
  letter-spacing:2px;
  color:var(--mui-faint);
  font-family:var(--mui-mono);
  font-size:11px;
}
.mui-dv-fold:hover .mui-dv-fold-gutter{color:var(--mui-blue)}
.mui-dv-fold-label{padding:0 16px 0 12px;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-dv-toggle,.mui-dv-copy,.mui-dv-fold,.mui-dv-chevron,.mui-dv-head{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out!important}
  .mui-dv-toggle:active,.mui-dv-copy:active{transform:none}
}
`;export{se as DiffView};
