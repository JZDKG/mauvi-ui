import{r as p,a as Q,u as Y,j as e,M as Z,m as y,C as ii,A as z,n as ei,d as ai,o as ti,I as ni}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const ri={title:"Agent Inbox",tabAll:"All",tabRunning:"Running",tabWaiting:"Needs approval",tabFailed:"Failed",statusRunning:"Running",statusDone:"Done",statusFailed:"Failed",statusWaiting:"Needs approval",approve:"Approve",reject:"Reject",retry:"Retry",open:"Open",feedbackPending:"Awaiting confirmation…",feedbackFailed:"Action failed. Please try again.",feedbackApproved:"Approved",feedbackRejected:"Rejected",feedbackRetried:"Retry triggered",totalCountAria:s=>`${s} ${s===1?"task":"tasks"} total`,filterAria:s=>`${s} filters`,emptyFilter:s=>`No "${s}" tasks`,viewAll:"View all",recentStepsAria:"Recent steps",actionAnnouncement:(s,x)=>`"${s}" — ${x}`},w=[.22,1,.36,1];function ui({tasks:s,onAction:x,title:P,labels:$}){var L;const n=p.useMemo(()=>Q(ri,$),[$]),I=P??n.title,b=[{key:"all",label:n.tabAll},{key:"running",label:n.tabRunning},{key:"waiting",label:n.tabWaiting},{key:"failed",label:n.tabFailed}],V={running:n.statusRunning,done:n.statusDone,failed:n.statusFailed,waiting:n.statusWaiting},F={pending:n.feedbackPending,failed:n.feedbackFailed,approve:n.feedbackApproved,reject:n.feedbackRejected,retry:n.feedbackRetried},d=Y(),[f,W]=p.useState("all"),[H,j]=p.useState(null),[U,C]=p.useState(new Set),[E,S]=p.useState(()=>new Map),m=p.useRef(E),[B,M]=p.useState(""),N=p.useRef(null),g=p.useRef(null),D=p.useRef([]),R=p.useRef(new Map),h=p.useId(),K=`${h}-tab-pill`;p.useEffect(()=>()=>{g.current!==null&&clearTimeout(g.current),m.current=new Map},[]),p.useEffect(()=>{const i=new Map(s.map(r=>[r.id,r.status])),t=new Set(i.keys()),a=new Map([...m.current].filter(([r,o])=>i.get(r)===o.status));if(a.size!==m.current.size&&(m.current=a,S(a)),N.current){const r=s.filter(o=>!N.current.has(o.id)).map(o=>o.id);r.length&&(C(o=>{const c=new Set(o);for(const l of r)c.add(l);return c}),g.current!==null&&clearTimeout(g.current),g.current=setTimeout(()=>{g.current=null,C(new Set)},1800))}N.current=t,j(r=>r&&!t.has(r)?null:r)},[s]);const O=i=>i==="all"?s.length:s.filter(t=>t.status===i).length,T=f==="all"?s:s.filter(i=>i.status===f),k=async(i,t,a)=>{if(i.stopPropagation(),!x)return;if(a==="open"){try{await x(t.id,a)}catch{M(n.actionAnnouncement(t.title,n.feedbackFailed))}return}const r=m.current.get(t.id);if(r&&r.feedback!=="failed")return;const o=l=>{const v={status:t.status,feedback:l};return m.current=new Map(m.current).set(t.id,v),S(m.current),M(n.actionAnnouncement(t.title,F[l])),v},c=o("pending");try{const l=x(t.id,a),v=l instanceof Promise||typeof l=="object"&&l&&"then"in l;if(l!==!0&&l!==!1&&!v)return;const u=await l;m.current.get(t.id)===c&&o(u===!1?"failed":a)}catch{m.current.get(t.id)===c&&o("failed")}},A=(i,t)=>{if(W(i),j(a=>a&&(i==="all"?s.some(o=>o.id===a):s.some(o=>o.id===a&&o.status===i))?a:null),typeof t=="number"){const a=D.current[t];a==null||a.focus(),a==null||a.scrollIntoView({block:"nearest",inline:"nearest"})}},_=(i,t)=>{let a=t;if(i.key==="ArrowRight")a=(t+1)%b.length;else if(i.key==="ArrowLeft")a=(t-1+b.length)%b.length;else if(i.key==="Home")a=0;else if(i.key==="End")a=b.length-1;else return;i.preventDefault(),A(b[a].key,a)},X=(i,t,a)=>{var r;i.key==="Escape"&&a&&(i.preventDefault(),i.stopPropagation(),j(null),(r=R.current.get(t))==null||r.focus())},q=d?{duration:0}:{duration:.22,ease:w},G=d?{duration:0}:{duration:.2,ease:w};return e.jsx(Z,{reducedMotion:"user",children:e.jsxs(y.div,{className:"mui-anim mui-ai",initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:G,children:[e.jsx(ii,{name:"AgentInbox",css:oi}),e.jsxs("div",{className:"mui-ai-head",children:[e.jsx("span",{className:"mui-ai-title",children:I}),e.jsx("span",{className:"mui-ai-count","aria-label":n.totalCountAria(s.length),children:s.length})]}),e.jsx("div",{className:"mui-ai-tabs",role:"tablist","aria-label":n.filterAria(I),children:b.map((i,t)=>{const a=f===i.key;return e.jsxs("button",{ref:r=>{D.current[t]=r},id:`${h}-tab-${i.key}`,type:"button",role:"tab","aria-selected":a,"aria-controls":a?`${h}-panel`:void 0,tabIndex:a?0:-1,className:`mui-ai-tab ${a?"active":""}`,onClick:()=>A(i.key),onKeyDown:r=>_(r,t),children:[a&&e.jsx(y.span,{layoutId:K,className:"mui-ai-tab-pill","aria-hidden":"true",transition:d?{duration:0}:{type:"spring",stiffness:520,damping:38,mass:.8}}),e.jsx("span",{className:"mui-ai-tab-label",children:i.label}),e.jsx("span",{className:"mui-ai-tab-badge",children:O(i.key)})]},i.key)})}),e.jsx("div",{id:`${h}-panel`,className:"mui-ai-list",role:"tabpanel","aria-labelledby":`${h}-tab-${f}`,children:e.jsx(z,{mode:"wait",initial:!1,children:e.jsx(y.div,{className:"mui-ai-list-inner",initial:d?!1:{opacity:0,y:4},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,y:-3},transition:d?{duration:0}:{duration:.16,ease:w},children:T.length===0?e.jsxs("div",{className:"mui-ai-empty",children:[e.jsx("span",{children:n.emptyFilter(((L=b.find(i=>i.key===f))==null?void 0:L.label)??f)}),f!=="all"&&e.jsx("button",{type:"button",className:"mui-ai-empty-reset",onClick:()=>A("all",0),children:n.viewAll})]}):T.map((i,t)=>{const a=H===i.id,r=`${h}-row-${i.id}`,o=E.get(i.id),c=(o==null?void 0:o.status)===i.status?o.feedback:void 0,l=!x||c!==void 0&&c!=="failed",v=U.has(i.id);return e.jsxs(y.div,{layout:d?!1:"position",className:`mui-ai-row ${a?"is-open":""} ${v?"is-new":""}`,initial:d?!1:{opacity:0,y:5},animate:{opacity:1,y:0},transition:d?{duration:0}:{duration:.18,delay:Math.min(t,6)*.025,ease:w},onKeyDown:u=>X(u,i.id,a),children:[e.jsxs("button",{ref:u=>{u?R.current.set(i.id,u):R.current.delete(i.id)},type:"button",className:"mui-ai-row-main","aria-expanded":a,"aria-controls":r,onClick:()=>j(a?null:i.id),children:[e.jsxs("span",{className:`mui-ai-pill status-${i.status}`,children:[e.jsx("i",{className:`mui-ai-dot ${i.status==="running"?"pulse":""}`,"aria-hidden":"true"}),V[i.status]]}),e.jsxs("span",{className:"mui-ai-task",children:[e.jsx("span",{className:"mui-ai-task-title",children:i.title}),i.executor&&e.jsx("span",{className:"mui-ai-executor",children:i.executor})]}),e.jsx("span",{className:"mui-ai-time",children:i.timeLabel}),e.jsx(ei,{size:15,className:`mui-ai-chevron ${a?"open":""}`})]}),e.jsx(z,{initial:!1,children:a&&e.jsx(y.div,{id:r,className:"mui-ai-fold",inert:!a,initial:d?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1,pointerEvents:"auto"},exit:d?{opacity:0,pointerEvents:"none"}:{height:0,opacity:0,pointerEvents:"none"},transition:q,style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ai-detail",children:[i.steps&&i.steps.length>0&&e.jsx("ul",{className:"mui-ai-steps","aria-label":n.recentStepsAria,children:i.steps.map((u,J)=>e.jsxs("li",{className:"mui-ai-step",children:[e.jsx("span",{className:"mui-ai-step-rail","aria-hidden":"true",children:e.jsx("i",{className:"mui-ai-step-dot"})}),e.jsx("span",{className:"mui-ai-step-text",children:u})]},J))}),e.jsxs("div",{className:"mui-ai-actions","aria-busy":c==="pending",children:[i.status==="waiting"&&e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"mui-ai-btn primary",disabled:l,onClick:u=>k(u,i,"approve"),children:n.approve}),e.jsx("button",{type:"button",className:"mui-ai-btn",disabled:l,onClick:u=>k(u,i,"reject"),children:n.reject})]}),i.status==="failed"&&e.jsxs("button",{type:"button",className:"mui-ai-btn primary",disabled:l,onClick:u=>k(u,i,"retry"),children:[e.jsx(ai,{size:13})," ",n.retry]}),e.jsxs("button",{type:"button",className:"mui-ai-btn",disabled:!x,onClick:u=>k(u,i,"open"),children:[n.open," ",e.jsx(ti,{size:13})]}),e.jsx(z,{children:c&&e.jsxs(y.span,{className:`mui-ai-feedback is-${c}`,role:"status",initial:d?!1:{opacity:0,y:2,scale:.96},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.96},transition:d?{duration:0}:{duration:.16,ease:w},children:[c!=="pending"&&c!=="failed"&&e.jsx(ni,{size:12}),F[c]]},c)})]})]})},"fold")})]},i.id)})},f)})}),e.jsx("span",{className:"mui-ai-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:B})]})})}const oi=`
.mui-ai,.mui-ai *{box-sizing:border-box}
.mui-ai{container:mui-ai / inline-size;--mui-ai-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
[data-theme="dark"] .mui-ai{--mui-ai-amber-text:var(--mui-amber)}
.mui-ai-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ai-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ai-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:14px}
.mui-ai-count{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-ai-tabs{display:flex;gap:2px;padding:8px 12px 6px;border-bottom:1px solid var(--mui-border);overflow-x:auto;scrollbar-width:none;scroll-snap-type:inline proximity;scroll-padding-inline:12px}
.mui-ai-tabs::-webkit-scrollbar{display:none}
.mui-ai-tab{position:relative;flex:none;scroll-snap-align:start;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border:1px solid transparent;border-radius:99px;background:transparent;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:color .16s ease-out,transform .14s ease-out}
.mui-ai-tab:hover{color:var(--mui-text)}
.mui-ai-tab:active{transform:scale(.97)}
.mui-ai-tab:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ai-tab.active{color:var(--mui-text)}
.mui-ai-tab-pill{position:absolute;inset:0;border-radius:99px;background:var(--mui-surface-2);border:1px solid var(--mui-border);z-index:0}
@media (forced-colors: active){.mui-ai-tab-pill{border:2px solid Highlight}}
.mui-ai-tab-label{position:relative;z-index:1}
.mui-ai-tab-badge{position:relative;z-index:1;padding:0 6px;border-radius:99px;background:var(--mui-panel);border:1px solid var(--mui-border);font-size:11px;font-weight:600;color:var(--mui-muted);font-variant-numeric:tabular-nums;line-height:16px;transition:color .16s ease-out,border-color .16s ease-out}
.mui-ai-tab.active .mui-ai-tab-badge{color:var(--mui-text)}
.mui-ai-list{padding:6px 8px 8px}
.mui-ai-list-inner{display:flex;flex-direction:column;gap:2px}
.mui-ai-empty{display:flex;align-items:center;justify-content:center;gap:10px;padding:22px 12px;color:var(--mui-muted);font-size:13px;flex-wrap:wrap}
.mui-ai-empty-reset{height:26px;padding:0 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;transition:background .15s ease-out,transform .14s ease-out}
.mui-ai-empty-reset:hover{background:var(--mui-surface-2)}
.mui-ai-empty-reset:active{transform:scale(.97)}
.mui-ai-empty-reset:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ai-row{border-radius:10px;border:1px solid transparent;transition:background .16s ease-out,border-color .16s ease-out}
.mui-ai-row.is-open{background:var(--mui-surface);border-color:var(--mui-border)}
.mui-ai-row.is-new{animation:mui-ai-new 1.8s ease-out both}
@keyframes mui-ai-new{0%{background:var(--mui-blue-soft)}100%{background:transparent}}
.mui-ai-row-main{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;font:inherit;text-align:left;transition:background .15s ease-out}
.mui-ai-row:not(.is-open) .mui-ai-row-main:hover{background:var(--mui-surface)}
.mui-ai-row.is-open .mui-ai-row-main:hover{background:var(--mui-surface-2)}
.mui-ai-row-main:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-ai-pill{display:inline-flex;align-items:center;gap:6px;flex:none;height:22px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.mui-ai-pill.status-running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ai-pill.status-done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-pill.status-failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ai-pill.status-waiting{background:var(--mui-amber-soft);color:var(--mui-ai-amber-text)}
.mui-ai-dot{flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}
.mui-ai-dot.pulse{animation:mui-ai-pulse 1.3s ease-in-out infinite}
@keyframes mui-ai-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.78)}}
.mui-ai-task{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}
.mui-ai-task-title{min-width:0;flex:0 1 auto;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ai-executor{flex:0 1 auto;max-width:35%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mui-muted);font-size:12.5px}
.mui-ai-time{flex:none;color:var(--mui-faint);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ai-chevron{flex:none;color:var(--mui-faint);transition:transform .22s cubic-bezier(.22,1,.36,1)}
.mui-ai-chevron.open{transform:rotate(180deg)}
.mui-ai-fold{min-width:0}
@supports (grid-template-columns:subgrid){
  .mui-ai-list-inner{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content max-content;column-gap:10px}
  .mui-ai-row,.mui-ai-row-main{display:grid;grid-template-columns:subgrid;grid-column:1/-1}
  .mui-ai-pill{justify-self:start}
  .mui-ai-time{justify-self:end}
  .mui-ai-fold,.mui-ai-empty{grid-column:1/-1}
}
@container mui-ai (max-width:450px){
  .mui-ai-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
  .mui-ai-tab{justify-content:center;gap:4px;padding:0 4px;font-size:12px}
  .mui-ai-tab-label{overflow:hidden;text-overflow:ellipsis}
}
@container mui-ai (max-width:416px){
  .mui-ai-list-inner{display:flex}
  .mui-ai-row{display:block}
  .mui-ai-row-main{display:grid;grid-template-columns:minmax(0,1fr) auto 15px;row-gap:5px}
  .mui-ai-task{grid-row:1;grid-column:1/3}
  .mui-ai-chevron{grid-row:1/3;grid-column:3}
  .mui-ai-pill{justify-self:start}
}
.mui-ai-detail{padding:2px 12px 12px 12px;border-top:1px solid var(--mui-border);margin:0 4px}
.mui-ai-steps{list-style:none;margin:10px 0 12px;padding:0;display:flex;flex-direction:column}
.mui-ai-step{position:relative;display:flex;align-items:stretch;gap:9px;color:var(--mui-muted);font-size:13px;line-height:1.5}
.mui-ai-step-rail{position:relative;flex:none;width:12px;display:flex;justify-content:center}
.mui-ai-step-rail::before{content:"";position:absolute;top:14px;bottom:-8px;left:50%;width:1px;transform:translateX(-50%);background:var(--mui-border-strong)}
.mui-ai-step:last-child .mui-ai-step-rail::before{display:none}
.mui-ai-step-dot{position:relative;z-index:1;width:6px;height:6px;margin-top:7px;border-radius:50%;background:var(--mui-faint)}
.mui-ai-step:last-child .mui-ai-step-dot{background:var(--mui-blue);box-shadow:0 0 0 3px var(--mui-blue-soft)}
.mui-ai-step-text{min-width:0;padding:1px 0 5px;overflow-wrap:anywhere}
.mui-ai-step:last-child .mui-ai-step-text{color:var(--mui-text);padding-bottom:0}
.mui-ai-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.mui-ai-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,border-color .15s ease-out,opacity .15s ease-out,transform .14s ease-out}
.mui-ai-btn:hover{background:var(--mui-surface-2)}
.mui-ai-btn:active{transform:scale(.97)}
.mui-ai-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ai-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ai-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-ai-feedback{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.mui-ai-feedback.is-approve,.mui-ai-feedback.is-retry{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-btn:disabled{cursor:not-allowed;opacity:.6}
.mui-ai-feedback.is-pending{color:var(--mui-muted)}
.mui-ai-feedback.is-failed,.mui-ai-feedback.is-reject{background:var(--mui-red-soft);color:var(--mui-red)}
@media (prefers-reduced-motion: reduce){
  .mui-ai-dot.pulse,.mui-ai-row.is-new{animation:none}
  .mui-ai-chevron,.mui-ai-tab,.mui-ai-btn,.mui-ai-row,.mui-ai-row-main,.mui-ai-empty-reset{transition:none}
}
`;export{ui as AgentInbox};
