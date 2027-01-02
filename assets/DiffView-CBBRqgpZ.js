import{r as u,c as O,u as G,d as J,j as i,C as S,m,e as $,s as Q,p as W,A as j,f as X,h as Y}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const Z={empty:"No code changes",emptyFile:"No line-level changes",countsAria:(e,n)=>`${e} additions, ${n} deletions`,copyDiffTitle:"Copy diff",copiedTitle:"Copied",copyFailedTitle:"Copy failed",copyDiffAria:e=>`Copy diff for ${e}`,copiedDiffAria:e=>`Copied diff for ${e}`,copyDiffFailedAria:e=>`Failed to copy diff for ${e}`,diffRegionAria:e=>`Diff for ${e}`,expandUnchanged:e=>`Expand ${e} unchanged ${e===1?"line":"lines"}`},ee=[{path:"src/agent/scheduler.ts",additions:6,deletions:2,lines:[{type:"ctx",oldNo:12,newNo:12,text:"export class Scheduler {"},{type:"ctx",oldNo:13,newNo:13,text:"  private queue: Task[] = [];"},{type:"ctx",oldNo:14,newNo:14,text:"  private running = 0;"},{type:"ctx",oldNo:15,newNo:15,text:""},{type:"ctx",oldNo:16,newNo:16,text:"  constructor(private limit: number) {}"},{type:"ctx",oldNo:17,newNo:17,text:""},{type:"del",oldNo:18,text:"  submit(task: Task) {"},{type:"del",oldNo:19,text:"    this.queue.push(task);"},{type:"add",newNo:18,text:"  submit(task: Task, priority = 0) {"},{type:"add",newNo:19,text:"    task.priority = priority;"},{type:"add",newNo:20,text:"    this.queue.push(task);"},{type:"add",newNo:21,text:"    this.queue.sort((a, b) => b.priority - a.priority);"},{type:"ctx",oldNo:20,newNo:22,text:"    this.pump();"},{type:"ctx",oldNo:21,newNo:23,text:"  }"},{type:"ctx",oldNo:22,newNo:24,text:""},{type:"ctx",oldNo:23,newNo:25,text:"  private pump() {"},{type:"ctx",oldNo:24,newNo:26,text:"    while (this.running < this.limit) {"},{type:"ctx",oldNo:25,newNo:27,text:"      const next = this.queue.shift();"},{type:"ctx",oldNo:26,newNo:28,text:"      if (!next) return;"},{type:"add",newNo:29,text:"      this.emit('task:start', next.id);"},{type:"ctx",oldNo:27,newNo:30,text:"      this.running++;"},{type:"add",newNo:31,text:"      next.run().finally(() => this.running--);"},{type:"ctx",oldNo:28,newNo:32,text:"    }"},{type:"ctx",oldNo:29,newNo:33,text:"  }"},{type:"ctx",oldNo:30,newNo:34,text:"}"}]},{path:"src/components/TaskCard.tsx",additions:3,deletions:1,lines:[{type:"ctx",oldNo:4,newNo:4,text:"export function TaskCard({ task }: Props) {"},{type:"del",oldNo:5,text:'  return <div className="card">{task.title}</div>;'},{type:"add",newNo:5,text:"  return ("},{type:"add",newNo:6,text:'    <div className="card">'},{type:"add",newNo:7,text:"      <span>{task.title}</span>"},{type:"ctx",oldNo:6,newNo:8,text:"    </div>"},{type:"ctx",oldNo:7,newNo:9,text:"  );"},{type:"ctx",oldNo:8,newNo:10,text:"}"}]}],b=$.ease.out;function R(e){return Number.isFinite(e)&&e>0?Math.round(e):0}function ie(e){const n=o=>o.type==="add"?"+":o.type==="del"?"-":" ";return[`--- a/${e.path}`,`+++ b/${e.path}`,...e.lines.map(o=>n(o)+o.text)].join(`
`)}function te(e){const n=[];let o=0;for(;o<e.length;)if(e[o].type==="ctx"){let t=o;for(;t<e.length&&e[t].type==="ctx";)t++;const l=e.slice(o,t);l.length>3?(n.push({kind:"lines",lines:[l[0]],key:`l${o}`}),n.push({kind:"fold",hidden:l.slice(1,-1),key:`f${o}`}),n.push({kind:"lines",lines:[l[l.length-1]],key:`r${o}`})):n.push({kind:"lines",lines:l,key:`l${o}`}),o=t}else{let t=o;for(;t<e.length&&e[t].type!=="ctx";)t++;n.push({kind:"lines",lines:e.slice(o,t),key:`c${o}`}),o=t}return n}function I({line:e}){const n=e.type==="add"?"+":e.type==="del"?"−":" ";return i.jsxs("div",{className:`mui-dv-row ${e.type}`,children:[i.jsx("span",{className:"mui-dv-no","aria-hidden":"true",children:e.oldNo??""}),i.jsx("span",{className:"mui-dv-no mui-dv-no-new","aria-hidden":"true",children:e.newNo??""}),i.jsx("span",{className:"mui-dv-sign",children:n}),i.jsx("code",{className:"mui-dv-code",children:e.text||" "})]})}function ne({files:e=ee,onCopy:n,labels:o}){const t=u.useMemo(()=>O(Z,o),[o]),l=u.useId(),r=G(),[M,q]=u.useState({}),[U,V]=u.useState({}),[w,_]=u.useState({key:"",path:""}),{state:F,copy:P,message:B}=J(),p=u.useRef(null),N=u.useRef(new Map);u.useEffect(()=>()=>{p.current!=null&&cancelAnimationFrame(p.current)},[]);const A=u.useMemo(()=>{const d=new Set;return e.map((a,c)=>{const h=d.has(a.path)?`${a.path}#${c}`:a.path;return d.add(h),{file:a,key:h,segments:te(a.lines)}})},[e]),H=async(d,a)=>{const c=ie(d);_({key:a,path:d.path}),await P(c),n==null||n(d.path,c)};if(A.length===0)return i.jsxs("div",{className:"mui-anim mui-dv",children:[i.jsx(S,{name:"DiffView",css:L}),i.jsx("div",{className:"mui-dv-empty",children:t.empty})]});const C=r?{duration:$.duration.instant}:{duration:.22,ease:b};return i.jsxs(m.div,{className:"mui-anim mui-dv",initial:r?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:r?{duration:0}:{duration:.22,ease:b},children:[i.jsx(S,{name:"DiffView",css:L}),i.jsx("span",{className:"mui-dv-sr",role:"status","aria-live":"polite",children:B(t.copiedDiffAria(w.path),t.copyFailedTitle)}),A.map(({file:d,key:a,segments:c},h)=>{const v=!!M[a],D=`${l}-body-${h}`,y=w.key===a&&F==="copied",k=w.key===a&&F==="failed",T=R(d.additions),z=R(d.deletions);return i.jsxs("section",{className:`mui-dv-file ${v?"collapsed":""}`,children:[i.jsxs("header",{className:"mui-dv-head",children:[i.jsxs("button",{type:"button",className:"mui-dv-toggle","aria-expanded":!v,"aria-controls":v?void 0:D,onClick:()=>q(s=>({...s,[a]:!s[a]})),children:[i.jsx(Q,{size:14,className:`mui-dv-chevron ${v?"closed":""}`}),i.jsx(W,{size:14,className:"mui-dv-file-icon"}),i.jsx("span",{className:"mui-dv-path",children:d.path})]}),i.jsxs("span",{className:"mui-dv-counts","aria-label":t.countsAria(T,z),children:[i.jsxs("span",{className:"mui-dv-add-count",children:["+",T]}),i.jsxs("span",{className:"mui-dv-del-count",children:["−",z]})]}),i.jsx("button",{type:"button",className:`mui-dv-copy ${y?"done":k?"fail":""}`,"aria-label":y?t.copiedDiffAria(d.path):k?t.copyDiffFailedAria(d.path):t.copyDiffAria(d.path),title:k?t.copyFailedTitle:y?t.copiedTitle:t.copyDiffTitle,onClick:()=>void H(d,a),children:i.jsx(j,{mode:"wait",initial:!1,children:y?i.jsx(m.span,{className:"mui-dv-copy-icon",initial:r?!1:{scale:.65,opacity:0},animate:{scale:1,opacity:1},exit:r?{opacity:0}:{scale:.65,opacity:0},transition:r?{duration:.08}:$.spring.snappy,children:i.jsx(X,{size:14})},"check"):i.jsx(m.span,{className:"mui-dv-copy-icon",initial:r?!1:{scale:.85,opacity:0},animate:{scale:1,opacity:1},exit:r?{opacity:0}:{scale:.85,opacity:0},transition:r?{duration:.08}:{duration:.12,ease:b},children:i.jsx(Y,{size:14})},"copy")})})]}),i.jsx(j,{initial:!1,children:!v&&i.jsx(m.div,{id:D,className:"mui-dv-body",initial:r?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:r?{opacity:0}:{height:0,opacity:0},transition:C,style:{overflow:"hidden"},children:d.lines.length===0?i.jsx("div",{className:"mui-dv-empty-file",children:t.emptyFile}):i.jsx("div",{ref:s=>{s?N.current.set(a,s):N.current.delete(a)},className:"mui-dv-scroll",role:"region","aria-label":t.diffRegionAria(d.path),tabIndex:0,children:i.jsx("div",{className:"mui-dv-inner",children:c.map(s=>{if(s.kind!=="fold")return s.lines.map((x,f)=>i.jsx(I,{line:x},`${s.key}-${f}`));const E=`${a}:${s.key}`,K=!!U[E];return i.jsx("div",{className:"mui-dv-hunk",children:i.jsx(j,{mode:"wait",initial:!1,children:K?i.jsx(m.div,{className:"mui-dv-unfolded",initial:r?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:r?{opacity:0}:{height:0,opacity:0},transition:C,style:{overflow:"hidden"},children:s.hidden.map((x,f)=>i.jsx(I,{line:x},`${s.key}-h-${f}`))},"unfolded"):i.jsxs(m.button,{type:"button",className:"mui-dv-fold",initial:r?{opacity:0}:{opacity:0},animate:{opacity:1},exit:r?{opacity:0}:{opacity:0},transition:r?{duration:.08}:{duration:.12,ease:b},style:{overflow:"hidden"},onClick:x=>{const f=document.activeElement===x.currentTarget;V(g=>({...g,[E]:!0})),f&&(p.current!=null&&cancelAnimationFrame(p.current),p.current=requestAnimationFrame(()=>{var g;(g=N.current.get(a))==null||g.focus({preventScroll:!0})}))},children:[i.jsx("span",{className:"mui-dv-fold-gutter","aria-hidden":"true",children:"···"}),i.jsx("span",{className:"mui-dv-fold-label",children:t.expandUnchanged(s.hidden.length)})]},"folded")})},s.key)})})})},"body")})]},a)})]})}const L=`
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
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-dv-toggle:hover{background:var(--mui-surface-2)}
.mui-dv-toggle:active{transform:scale(.97)}
.mui-dv-toggle:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-dv-chevron{color:var(--mui-muted);flex:none;transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-dv-chevron.closed{transform:rotate(-90deg)}
.mui-dv-file-icon{color:var(--mui-icon);flex:none}
.mui-dv-path{font-family:var(--mui-mono);font-size:12.5px;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-dv-counts{
  margin-left:auto;
  display:inline-flex;
  gap:8px;
  font-family:var(--mui-mono);
  font-size:12px;
  font-weight:var(--mui-weight-medium);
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-dv-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-dv-copy:active{transform:scale(.97)}
.mui-dv-copy:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-dv-copy.done{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mui-dv-copy.fail{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-dv-copy-icon{display:inline-flex}
.mui-dv-body{min-width:0}
.mui-dv-scroll{
  overflow-x:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-dv-scroll:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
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
.mui-dv-row.add .mui-dv-sign{color:var(--mui-green-text);font-weight:var(--mui-weight-medium)}
.mui-dv-row.del .mui-dv-sign{color:var(--mui-red);font-weight:var(--mui-weight-medium)}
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-dv-fold:hover{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-dv-fold:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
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
  .mui-dv-toggle,.mui-dv-copy,.mui-dv-fold,.mui-dv-chevron,.mui-dv-head{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-dv-toggle:active,.mui-dv-copy:active{transform:none}
}
`;export{ne as DiffView};
