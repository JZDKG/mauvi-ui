import{r as u,a as U,u as X,j as i,M as K,m as v,C as Y,A as C,F as Z,k as ee}from"./index-BcNhxfpp.js";import"./react-DMLTzzU2.js";const ie={title:"Plan workbench",progress:(r,d)=>`${r} / ${d} merged`,progressAria:(r,d)=>`${r} of ${d} items merged`,statusQueued:"Queued",statusRunning:"Running",statusVerifying:"Verifying",statusReview:"In review",statusMerged:"Merged",statusDiscarded:"Discarded",statusFailed:"Failed",verify:"Verify",review:"Review",merge:"Merge",discard:"Discard",retry:"Retry",pauseDispatch:"Pause dispatch",resumeDispatch:"Resume dispatch",dispatchPausedNote:"Dispatch paused — queued items will not start.",blockedBy:r=>`Waiting for ${r}`,dependsOnAria:r=>`Depends on ${r}`,conflictsHeading:r=>`Conflicts (${r})`,conflictFileAria:r=>`Conflicting file ${r}`,empty:"No work items yet.",actionAria:(r,d)=>`${r}: ${d}`,statusAnnouncement:(r,d)=>`${r} is now ${d}`},b=[.22,1,.36,1],D=22,B=8,H=12;function te({items:r,onVerify:d,onReview:I,onMerge:P,onDiscard:g,onRetry:T,dispatchPaused:x=!1,onToggleDispatch:A,labels:z}){const a=u.useMemo(()=>U(ie,z),[z]),p=X(),j=u.useRef(null),y=u.useRef(new Map),[V,_]=u.useState([]),[N,q]=u.useState(0),[W,J]=u.useState(""),R=u.useRef(new Map),w=u.useMemo(()=>new Map(r.map(e=>[e.id,e])),[r]),k=e=>({queued:a.statusQueued,running:a.statusRunning,verifying:a.statusVerifying,review:a.statusReview,merged:a.statusMerged,discarded:a.statusDiscarded,failed:a.statusFailed})[e],$=u.useMemo(()=>{const e=new Map;for(const s of r)for(const t of new Set(s.dependsOn))w.has(t)&&!e.has(t)&&e.set(t,e.size);return e},[r,w]),f=$.size?H+Math.min($.size,6)*B+6:0,E=()=>{if(!j.current)return;const e=[];for(const s of r){const t=y.current.get(s.id);if(t)for(const o of new Set(s.dependsOn)){const m=y.current.get(o),n=w.get(o);if(!m||!n)continue;const c=H+Math.min($.get(o)??0,5)*B,G=Math.round(m.offsetTop)+D,S=Math.round(t.offsetTop)+D;e.push({key:JSON.stringify([o,s.id]),d:`M${f} ${G}H${c}V${S}H${f-4}`,met:n.status==="merged",ty:S,gw:f})}}_(s=>JSON.stringify(s)===JSON.stringify(e)?s:e),q(f)};u.useLayoutEffect(E),u.useEffect(()=>{const e=j.current;if(!e||typeof ResizeObserver>"u")return;const s=new ResizeObserver(()=>E());return s.observe(e),()=>s.disconnect()},[r,f]),u.useEffect(()=>{const e=R.current,s=[];for(const t of r){const o=e.get(t.id);o&&o!==t.status&&s.push(t)}if(R.current=new Map(r.map(t=>[t.id,t.status])),s.length){const t=s[s.length-1];J(a.statusAnnouncement(t.title,k(t.status)))}},[r]);const h=r.filter(e=>e.status!=="discarded"),M=h.filter(e=>e.status==="merged").length,F=h.length?Math.round(M/h.length*100):0,L=e=>r.filter(s=>s.status===e).length,O=e=>(e.dependsOn??[]).filter(s=>{var t;return((t=w.get(s))==null?void 0:t.status)!=="merged"}),l=(e,s,t,o,m=!1)=>o?i.jsx("button",{type:"button",className:`mui-pw-btn${t==="merge"||t==="retry"?" primary":""}${t==="discard"?" danger":""}`,disabled:m,"aria-label":a.actionAria(e,s.title),onClick:()=>o(s.id),children:e},t):null,Q=e=>{const s=O(e).length>0;switch(e.status){case"queued":return[l(a.discard,e,"discard",g)];case"running":return[l(a.verify,e,"verify",d),l(a.discard,e,"discard",g)];case"verifying":return[l(a.review,e,"review",I),l(a.discard,e,"discard",g)];case"review":return[l(a.merge,e,"merge",P,s),l(a.discard,e,"discard",g)];case"failed":return[l(a.retry,e,"retry",T),l(a.discard,e,"discard",g)];default:return[]}};return i.jsx(K,{reducedMotion:"user",children:i.jsxs(v.div,{className:"mui-anim mui-pw",initial:p?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:p?0:.22,ease:b},children:[i.jsx(Y,{name:"PlanWorkbench",css:ae}),i.jsx("span",{className:"mui-pw-sr",role:"status","aria-live":"polite",children:W}),i.jsxs("div",{className:"mui-pw-head",children:[i.jsxs("div",{className:"mui-pw-head-top",children:[i.jsx("span",{className:"mui-pw-title",children:a.title}),i.jsx("span",{className:"mui-pw-count",children:a.progress(M,h.length)}),A&&i.jsxs("button",{type:"button",role:"switch","aria-checked":x,className:`mui-pw-switch${x?" on":""}`,onClick:()=>A(!x),children:[i.jsx("span",{className:"mui-pw-track","aria-hidden":"true",children:i.jsx("span",{className:"mui-pw-thumb"})}),i.jsx("span",{children:x?a.resumeDispatch:a.pauseDispatch})]})]}),i.jsx("div",{className:"mui-pw-bar",role:"progressbar","aria-label":a.title,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":F,"aria-valuetext":a.progressAria(M,h.length),children:i.jsx(v.span,{className:"mui-pw-fill",initial:!1,animate:{scaleX:F/100},transition:{duration:p?0:.3,ease:b}})}),i.jsx("div",{className:"mui-pw-chips","aria-hidden":"true",children:["running","verifying","review","failed"].map(e=>L(e)>0&&i.jsxs("span",{className:`mui-pw-mini ${e}`,children:[i.jsx("i",{className:"mui-pw-dot"}),L(e)," ",k(e)]},e))}),i.jsx(C,{initial:!1,children:x&&i.jsx(v.p,{className:"mui-pw-paused",initial:p?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:{opacity:0,height:0},transition:{duration:p?0:.18,ease:b},children:a.dispatchPausedNote},"paused")})]}),r.length===0?i.jsx("p",{className:"mui-pw-empty",children:a.empty}):i.jsxs("ul",{className:"mui-pw-list",ref:j,style:{paddingLeft:N||15},children:[N>0&&i.jsx("svg",{className:"mui-pw-lines",width:N,height:"100%","aria-hidden":"true",focusable:"false",children:V.map(e=>i.jsxs("g",{className:e.met?"met":"pending",children:[i.jsx("path",{d:e.d}),i.jsx("rect",{x:e.gw-5,y:e.ty-2,width:4,height:4})]},e.key))}),i.jsx(C,{initial:!1,children:r.map(e=>{const s=O(e),t=(e.status==="queued"||e.status==="review")&&s.length>0,o=Q(e).filter(Boolean),m=(e.dependsOn??[]).map(n=>{var c;return((c=w.get(n))==null?void 0:c.title)??n}).filter(Boolean).join(", ");return i.jsxs(v.li,{layout:p?!1:"position",ref:n=>{n?y.current.set(e.id,n):y.current.delete(e.id)},className:`mui-pw-card s-${e.status}${t?" is-blocked":""}`,initial:p?!1:{opacity:0,y:6},animate:{opacity:e.status==="discarded"?.6:1,y:0},exit:{opacity:0},transition:{duration:p?0:.2,ease:b},"aria-label":`${e.title}: ${k(e.status)}`,children:[i.jsxs("div",{className:"mui-pw-row",children:[i.jsxs("div",{className:"mui-pw-main",children:[i.jsx("span",{className:"mui-pw-name",children:e.title}),i.jsxs("span",{className:"mui-pw-meta",children:[e.executor&&i.jsx("span",{className:"mui-pw-exec",children:e.executor}),m&&i.jsxs("span",{className:"mui-pw-dep","aria-label":a.dependsOnAria(m),children:[i.jsx("svg",{"aria-hidden":"true",viewBox:"0 0 12 12",width:"12",height:"12",fill:"none",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round",children:i.jsx("path",{d:"M2 2v5h8m-3-3 3 3-3 3"})}),m]})]})]}),i.jsxs(v.span,{className:`mui-pw-pill ${e.status}`,initial:p?!1:{opacity:0,scale:.9},animate:{opacity:1,scale:1},transition:{duration:p?0:.18,ease:b},children:[i.jsx("i",{className:"mui-pw-dot","aria-hidden":"true"}),k(e.status)]},e.status)]}),t&&i.jsx("p",{className:"mui-pw-note",children:a.blockedBy(s.map(n=>{var c;return((c=w.get(n))==null?void 0:c.title)??n}).join(", "))}),e.verifyCommand&&(e.status==="verifying"||e.status==="review"||e.status==="failed")&&i.jsxs("div",{className:"mui-pw-cmd",children:[i.jsx(Z,{size:12}),i.jsx("code",{children:e.verifyCommand})]}),e.conflictFiles&&e.conflictFiles.length>0&&e.status!=="merged"&&e.status!=="discarded"&&i.jsxs("div",{className:"mui-pw-conflicts",children:[i.jsx("span",{className:"mui-pw-micro",children:a.conflictsHeading(e.conflictFiles.length)}),i.jsx("ul",{className:"mui-pw-files",children:e.conflictFiles.map(n=>i.jsxs("li",{className:"mui-pw-file","aria-label":a.conflictFileAria(n),children:[i.jsx(ee,{size:11}),i.jsx("span",{children:n})]},n))})]}),o.length>0&&i.jsx("div",{className:"mui-pw-actions",children:o})]},e.id)})})]})]})})}const ae=`
.mui-pw,.mui-pw *{box-sizing:border-box}
.mui-pw{
  container:mui-pw / inline-size;
  --mui-pw-amber-text:var(--mui-amber);
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-pw{--mui-pw-amber-text:var(--mui-amber)}
.mui-pw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-pw-head{padding:12px 15px;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-pw-head-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mui-pw-title{font-weight:600}
.mui-pw-count{font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-pw-switch{
  margin-left:auto;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 4px 0 2px;
  border:0;background:transparent;color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;border-radius:8px;
}
.mui-pw-track{width:30px;height:18px;border-radius:99px;background:var(--mui-border-strong);padding:2px;display:inline-flex;transition:background .15s}
.mui-pw-thumb{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:var(--mui-shadow-sm);transition:transform .18s cubic-bezier(.22,1,.36,1)}
.mui-pw-switch.on .mui-pw-track{background:var(--mui-amber)}
.mui-pw-switch.on .mui-pw-thumb{transform:translateX(12px)}
.mui-pw-bar{margin-top:10px;height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-pw-fill{display:block;width:100%;height:100%;border-radius:99px;background:var(--mui-green);transform-origin:left center}
.mui-pw-chips{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;min-height:0}
.mui-pw-chips:empty{display:none}
.mui-pw-mini{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mui-muted);font-weight:500}
.mui-pw-paused{margin:8px 0 0;padding:6px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);font-size:12px;font-weight:500;overflow:hidden}

.mui-pw-dot{width:6px;height:6px;border-radius:50%;display:inline-block;background:var(--mui-faint);flex:none}
.running .mui-pw-dot{background:var(--mui-blue);animation:mui-pw-pulse 1.4s ease-in-out infinite}
.verifying .mui-pw-dot{background:var(--mui-purple);animation:mui-pw-pulse 1.4s ease-in-out infinite}
.review .mui-pw-dot{background:var(--mui-amber)}
.merged .mui-pw-dot{background:var(--mui-green)}
.failed .mui-pw-dot{background:var(--mui-red)}
@keyframes mui-pw-pulse{0%,100%{opacity:1}50%{opacity:.35}}

.mui-pw-list{position:relative;list-style:none;margin:0;padding:14px 15px 14px 15px;display:flex;flex-direction:column;gap:10px}
.mui-pw-lines{position:absolute;left:0;top:0;height:100%;overflow:visible;pointer-events:none;shape-rendering:crispEdges}
.mui-pw-lines path{fill:none;stroke-width:2}
.mui-pw-lines g.pending path{stroke:var(--mui-border-strong)}
.mui-pw-lines g.pending rect{fill:var(--mui-border-strong)}
.mui-pw-lines g.met path{stroke:var(--mui-green)}
.mui-pw-lines g.met rect{fill:var(--mui-green)}

.mui-pw-card{
  position:relative;padding:11px 12px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
}
.mui-pw-card.s-review{border-color:color-mix(in srgb,var(--mui-amber) 45%,var(--mui-border))}
.mui-pw-card.s-failed{border-color:color-mix(in srgb,var(--mui-red) 40%,var(--mui-border))}
.mui-pw-card.s-merged{background:var(--mui-surface)}
.mui-pw-card.s-discarded .mui-pw-name{text-decoration:line-through;color:var(--mui-muted)}
.mui-pw-card.is-blocked{border-style:dashed}
.mui-pw-row{display:flex;align-items:flex-start;gap:10px;min-height:20px}
.mui-pw-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-pw-name{font-weight:600;overflow-wrap:anywhere}
.mui-pw-dep svg{vertical-align:-1px;margin-right:3px}
.mui-pw-meta{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--mui-muted)}
.mui-pw-exec{font-family:var(--mui-mono);font-size:11.5px}
.mui-pw-pill{
  flex:none;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:99px;
  font-size:11px;font-weight:600;background:var(--mui-surface-2);color:var(--mui-muted);
}
.mui-pw-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pw-pill.verifying{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pw-pill.review{background:var(--mui-amber-soft);color:var(--mui-pw-amber-text)}
.mui-pw-pill.merged{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pw-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-pw-note{margin:6px 0 0;font-size:12px;color:var(--mui-muted)}
.mui-pw-cmd{
  display:flex;align-items:center;gap:6px;margin-top:8px;padding:5px 8px;border-radius:8px;
  background:var(--mui-surface);color:var(--mui-muted);
}
.mui-pw-cmd code{font:12px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-conflicts{margin-top:8px}
.mui-pw-micro{font-size:10.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--mui-muted)}
.mui-pw-files{list-style:none;margin:5px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.mui-pw-file{
  display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 7px;border-radius:6px;
  background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);
  border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font:11.5px/1.4 var(--mui-mono);
}
.mui-pw-file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.mui-pw-btn{
  height:28px;padding:0 11px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);
  color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;transition:background .15s,opacity .15s,transform .1s;
}
.mui-pw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-pw-btn:active:not(:disabled){transform:scale(.97)}
.mui-pw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-pw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-pw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}
.mui-pw-btn.danger{color:var(--mui-red)}
.mui-pw-empty{margin:0;padding:22px 15px;text-align:center;color:var(--mui-muted)}

.mui-pw-btn:focus-visible,.mui-pw-switch:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@container mui-pw (max-width:420px){
  .mui-pw-row{flex-direction:column;gap:6px}
  .mui-pw-main{width:100%;gap:3px}
  .mui-pw-meta,.mui-pw-note{overflow-wrap:anywhere}
  .mui-pw-card{padding-inline:10px}
  .mui-pw-actions{flex-wrap:wrap}
}
@media (prefers-reduced-motion: reduce){
  .mui-pw-btn:active:not(:disabled){transform:none}
  .mui-pw-dot{animation:none!important}
}
`;export{te as PlanWorkbench};
