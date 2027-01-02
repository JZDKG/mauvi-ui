import{r as p,c as oi,u as si,j as e,M as ui,m as y,e as K,C as li,A as E,s as di,i as mi,w as pi,f as ci}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const fi={title:"Agent Inbox",board:"Board",list:"List",needsYou:"Needs you",tabAll:"All",tabRunning:"Running",tabWaiting:"Needs approval",tabFailed:"Failed",statusRunning:"Running",statusDone:"Done",statusFailed:"Failed",statusWaiting:"Needs approval",approve:"Approve",reject:"Reject",retry:"Retry",open:"Open",feedbackPending:"Awaiting confirmation…",feedbackFailed:"Action failed. Please try again.",feedbackApproved:"Approved",feedbackRejected:"Rejected",feedbackRetried:"Retry triggered",totalCountAria:s=>`${s} ${s===1?"task":"tasks"} total`,filterAria:s=>`${s} filters`,emptyFilter:s=>`No "${s}" tasks`,viewAll:"View all",recentStepsAria:"Recent steps",actionAnnouncement:(s,x)=>`"${s}" — ${x}`},j=K.ease.out;function vi({tasks:s,onAction:x,title:O,labels:M,view:k,defaultView:V="list",onViewChange:A}){var U;const[z,Y]=p.useState(V),$=(k??z)==="board",t=p.useMemo(()=>oi(fi,M),[M]),C=O??t.title,b=[{key:"all",label:t.tabAll},{key:"running",label:t.tabRunning},{key:"waiting",label:t.tabWaiting},{key:"failed",label:t.tabFailed}],_={running:t.statusRunning,done:t.statusDone,failed:t.statusFailed,waiting:t.statusWaiting},D={pending:t.feedbackPending,failed:t.feedbackFailed,approve:t.feedbackApproved,reject:t.feedbackRejected,retry:t.feedbackRetried},d=si(),[f,X]=p.useState("all"),[q,N]=p.useState(null),[G,T]=p.useState(new Set),[L,P]=p.useState(()=>new Map),c=p.useRef(L),[J,W]=p.useState(""),I=p.useRef(null),g=p.useRef(null),B=p.useRef([]),F=p.useRef(new Map),v=p.useId(),Q=`${v}-tab-pill`;p.useEffect(()=>()=>{g.current!==null&&clearTimeout(g.current),c.current=new Map},[]),p.useEffect(()=>{const i=new Map(s.map(n=>[n.id,n.status])),r=new Set(i.keys()),a=new Map([...c.current].filter(([n,o])=>i.get(n)===o.status));if(a.size!==c.current.size&&(c.current=a,P(a)),I.current){const n=s.filter(o=>!I.current.has(o.id)).map(o=>o.id);n.length&&(T(o=>{const m=new Set(o);for(const u of n)m.add(u);return m}),g.current!==null&&clearTimeout(g.current),g.current=setTimeout(()=>{g.current=null,T(new Set)},1800))}I.current=r,N(n=>n&&!r.has(n)?null:n)},[s]);const Z=i=>i==="all"?s.length:s.filter(r=>r.status===i).length,h=f==="all"?s:s.filter(i=>i.status===f),ii=[{id:"attention",label:t.needsYou,rows:h.filter(i=>i.status==="waiting"||i.status==="failed")},{id:"running",label:t.statusRunning,rows:h.filter(i=>i.status==="running")},{id:"done",label:t.statusDone,rows:h.filter(i=>i.status==="done")}],R=async(i,r,a)=>{if(i.stopPropagation(),!x)return;if(a==="open"){try{await x(r.id,a)}catch{W(t.actionAnnouncement(r.title,t.feedbackFailed))}return}const n=c.current.get(r.id);if(n&&n.feedback!=="failed")return;const o=u=>{const w={status:r.status,feedback:u};return c.current=new Map(c.current).set(r.id,w),P(c.current),W(t.actionAnnouncement(r.title,D[u])),w},m=o("pending");try{const u=x(r.id,a),w=u instanceof Promise||typeof u=="object"&&u&&"then"in u;if(u!==!0&&u!==!1&&!w)return;const l=await u;c.current.get(r.id)===m&&o(l===!1?"failed":a)}catch{c.current.get(r.id)===m&&o("failed")}},S=(i,r)=>{if(X(i),N(a=>a&&(i==="all"?s.some(o=>o.id===a):s.some(o=>o.id===a&&o.status===i))?a:null),typeof r=="number"){const a=B.current[r];a==null||a.focus(),a==null||a.scrollIntoView({block:"nearest",inline:"nearest"})}},ei=(i,r)=>{let a=r;if(i.key==="ArrowRight")a=(r+1)%b.length;else if(i.key==="ArrowLeft")a=(r-1+b.length)%b.length;else if(i.key==="Home")a=0;else if(i.key==="End")a=b.length-1;else return;i.preventDefault(),S(b[a].key,a)},ai=(i,r,a)=>{var n;i.key==="Escape"&&a&&(i.preventDefault(),i.stopPropagation(),N(null),(n=F.current.get(r))==null||n.focus())},ti=d?{duration:0}:{duration:.22,ease:j},ri=d?{duration:0}:{duration:.2,ease:j},H=(i,r)=>{const a=q===i.id,n=`${v}-row-${i.id}`,o=L.get(i.id),m=(o==null?void 0:o.status)===i.status?o.feedback:void 0,u=!x||m!==void 0&&m!=="failed",w=G.has(i.id);return e.jsxs(y.div,{layout:d?!1:"position",className:`mui-ai-row ${a?"is-open":""} ${w?"is-new":""}`,initial:d?!1:{opacity:0,y:5},animate:{opacity:1,y:0},transition:d?{duration:0}:{duration:.18,delay:Math.min(r,6)*.025,ease:j},onKeyDown:l=>ai(l,i.id,a),children:[e.jsxs("button",{ref:l=>{l?F.current.set(i.id,l):F.current.delete(i.id)},type:"button",className:"mui-ai-row-main","aria-expanded":a,"aria-controls":n,onClick:()=>N(a?null:i.id),children:[e.jsxs("span",{className:`mui-ai-pill status-${i.status}`,children:[e.jsx("i",{className:`mui-ai-dot ${i.status==="running"?"pulse":""}`,"aria-hidden":"true"}),_[i.status]]}),e.jsxs("span",{className:"mui-ai-task",children:[e.jsx("span",{className:"mui-ai-task-title",children:i.title}),i.executor&&e.jsx("span",{className:"mui-ai-executor",children:i.executor})]}),e.jsx("span",{className:"mui-ai-time",children:i.timeLabel}),e.jsx(di,{size:15,className:`mui-ai-chevron ${a?"open":""}`})]}),e.jsx(E,{initial:!1,children:a&&e.jsx(y.div,{id:n,className:"mui-ai-fold",inert:!a,initial:d?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1,pointerEvents:"auto"},exit:d?{opacity:0,pointerEvents:"none"}:{height:0,opacity:0,pointerEvents:"none"},transition:ti,style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ai-detail",children:[i.steps&&i.steps.length>0&&e.jsx("ul",{className:"mui-ai-steps","aria-label":t.recentStepsAria,children:i.steps.map((l,ni)=>e.jsxs("li",{className:"mui-ai-step",children:[e.jsx("span",{className:"mui-ai-step-rail","aria-hidden":"true",children:e.jsx("i",{className:"mui-ai-step-dot"})}),e.jsx("span",{className:"mui-ai-step-text",children:l})]},ni))}),e.jsxs("div",{className:"mui-ai-actions","aria-busy":m==="pending",children:[i.status==="waiting"&&e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"mui-ai-btn primary",disabled:u,onClick:l=>R(l,i,"approve"),children:t.approve}),e.jsx("button",{type:"button",className:"mui-ai-btn",disabled:u,onClick:l=>R(l,i,"reject"),children:t.reject})]}),i.status==="failed"&&e.jsxs("button",{type:"button",className:"mui-ai-btn primary",disabled:u,onClick:l=>R(l,i,"retry"),children:[e.jsx(mi,{size:13})," ",t.retry]}),e.jsxs("button",{type:"button",className:"mui-ai-btn",disabled:!x,onClick:l=>R(l,i,"open"),children:[t.open," ",e.jsx(pi,{size:13})]}),e.jsx(E,{children:m&&e.jsxs(y.span,{className:`mui-ai-feedback is-${m}`,role:"status",initial:d?!1:{opacity:0,y:2,scale:.96},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.96},transition:d?{duration:0}:{duration:.16,ease:j},children:[m!=="pending"&&m!=="failed"&&e.jsx(ci,{size:12}),D[m]]},m)})]})]})},"fold")})]},i.id)};return e.jsx(ui,{reducedMotion:"user",children:e.jsxs(y.div,{className:"mui-anim mui-ai",initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:ri,children:[e.jsx(li,{name:"AgentInbox",css:xi}),e.jsxs("div",{className:"mui-ai-head",children:[e.jsx("span",{className:"mui-ai-title",children:C}),e.jsx("span",{className:"mui-ai-count","aria-label":t.totalCountAria(s.length),children:s.length}),e.jsx("div",{className:"mui-ai-views",children:["list","board"].map(i=>e.jsx("button",{type:"button","aria-pressed":(k??z)===i,onClick:()=>{(k??z)!==i&&(k===void 0&&Y(i),A==null||A(i))},children:t[i]},i))})]}),e.jsx("div",{className:"mui-ai-tabs",role:"tablist","aria-label":t.filterAria(C),children:b.map((i,r)=>{const a=f===i.key;return e.jsxs("button",{ref:n=>{B.current[r]=n},id:`${v}-tab-${i.key}`,type:"button",role:"tab","aria-selected":a,"aria-controls":a?`${v}-panel`:void 0,tabIndex:a?0:-1,className:`mui-ai-tab ${a?"active":""}`,onClick:()=>S(i.key),onKeyDown:n=>ei(n,r),children:[a&&e.jsx(y.span,{layoutId:Q,className:"mui-ai-tab-pill","aria-hidden":"true",transition:d?{duration:0}:K.spring.snappy}),e.jsx("span",{className:"mui-ai-tab-label",children:i.label}),e.jsx("span",{className:"mui-ai-tab-badge",children:Z(i.key)})]},i.key)})}),e.jsx("div",{id:`${v}-panel`,className:"mui-ai-list",role:"tabpanel","aria-labelledby":`${v}-tab-${f}`,children:e.jsx(E,{mode:"wait",initial:!1,children:e.jsx(y.div,{className:$&&h.length?"mui-ai-board":"mui-ai-list-inner",initial:d?!1:{opacity:0,y:4},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,y:-3},transition:d?{duration:0}:{duration:.16,ease:j},children:h.length===0?e.jsxs("div",{className:"mui-ai-empty",children:[e.jsx("span",{children:t.emptyFilter(((U=b.find(i=>i.key===f))==null?void 0:U.label)??f)}),f!=="all"&&e.jsx("button",{type:"button",className:"mui-ai-empty-reset",onClick:()=>S("all",0),children:t.viewAll})]}):$?ii.filter(i=>i.rows.length||f==="all").map(i=>e.jsxs("div",{className:"mui-ai-lane",role:"group","aria-label":i.label,children:[e.jsxs("div",{className:"mui-ai-lane-title",children:[i.label,e.jsx("span",{children:i.rows.length})]}),i.rows.map(H)]},i.id)):h.map(H)},f+($?"-board":"-list"))})}),e.jsx("span",{className:"mui-ai-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:J})]})})}const xi=`
.mui-ai,.mui-ai *{box-sizing:border-box}
.mui-ai{container:mui-ai / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ai-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ai-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ai-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--mui-weight-medium);font-size:14px}
.mui-ai-count{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums}
.mui-ai-tabs{display:flex;gap:2px;padding:8px 12px 6px;border-bottom:1px solid var(--mui-border);overflow-x:auto;scrollbar-width:none;scroll-snap-type:inline proximity;scroll-padding-inline:12px}
.mui-ai-tabs::-webkit-scrollbar{display:none}
.mui-ai-tab{position:relative;flex:none;scroll-snap-align:start;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border:1px solid transparent;border-radius:99px;background:transparent;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-tab:hover{color:var(--mui-text)}
.mui-ai-tab:active{transform:scale(.97)}
.mui-ai-tab:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-tab.active{color:var(--mui-text)}
.mui-ai-tab-pill{position:absolute;inset:0;border-radius:99px;background:var(--mui-surface-2);border:1px solid var(--mui-border);z-index:0}
@media (forced-colors: active){.mui-ai-tab-pill{border:2px solid Highlight}}
.mui-ai-tab-label{position:relative;z-index:1}
.mui-ai-tab-badge{position:relative;z-index:1;padding:0 6px;border-radius:99px;background:var(--mui-panel);border:1px solid var(--mui-border);font-size:11px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);font-variant-numeric:tabular-nums;line-height:16px;transition:color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-tab.active .mui-ai-tab-badge{color:var(--mui-text)}
.mui-ai-list{padding:6px 8px 8px}
.mui-ai-list-inner{display:flex;flex-direction:column;gap:2px}
.mui-ai-empty{display:flex;align-items:center;justify-content:center;gap:10px;padding:22px 12px;color:var(--mui-muted);font-size:13px;flex-wrap:wrap}
.mui-ai-empty-reset{height:26px;padding:0 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-empty-reset:hover{background:var(--mui-surface-2)}
.mui-ai-empty-reset:active{transform:scale(.97)}
.mui-ai-empty-reset:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-row{border-radius:10px;border:1px solid transparent;transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-row.is-open{background:var(--mui-surface);border-color:var(--mui-border)}
.mui-ai-row.is-new{animation:mui-ai-new 1.8s var(--mui-ease-out) both}
@keyframes mui-ai-new{0%{background:var(--mui-blue-soft)}100%{background:transparent}}
.mui-ai-row-main{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;font:inherit;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-row:not(.is-open) .mui-ai-row-main:hover{background:var(--mui-surface)}
.mui-ai-row.is-open .mui-ai-row-main:hover{background:var(--mui-surface-2)}
.mui-ai-row-main:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-ai-pill{display:inline-flex;align-items:center;gap:6px;flex:none;height:22px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mui-ai-pill.status-running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ai-pill.status-done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-pill.status-failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ai-pill.status-waiting{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ai-dot{flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}
.mui-ai-dot.pulse{animation:mui-ai-pulse 1.3s ease-in-out infinite}
@keyframes mui-ai-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.78)}}
.mui-ai-task{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}
.mui-ai-task-title{min-width:0;flex:0 1 auto;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ai-executor{flex:0 1 auto;max-width:35%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mui-muted);font-size:12.5px}
.mui-ai-time{flex:none;color:var(--mui-faint);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ai-chevron{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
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
.mui-ai-views{display:flex;gap:2px;flex:none;margin-left:auto;background:var(--mui-surface-2);padding:2px;border-radius:8px}
.mui-ai-views button{padding:0 8px;height:26px;font:var(--mui-weight-medium) 12px var(--mui-font);background:transparent;border:none;border-radius:6px;color:var(--mui-muted);cursor:pointer}
.mui-ai-views button[aria-pressed=true]{background:var(--mui-panel);box-shadow:var(--mui-shadow-sm);color:var(--mui-text)}
.mui-ai-views button:focus-visible{outline:2px solid var(--mui-focus)}
.mui-ai-board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,178px),1fr));gap:8px;padding:4px}
@container mui-ai (max-width:570px){.mui-ai-board{grid-template-columns:minmax(0,1fr)}}
.mui-ai-lane{display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:11px;background:var(--mui-surface-2)}
.mui-ai-lane-title{display:flex;align-items:center;justify-content:space-between;padding:2px 4px;font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-muted)}
.mui-ai-board .mui-ai-row{display:block;background:var(--mui-panel);border-color:var(--mui-border)}
.mui-ai-board .mui-ai-row-main{display:grid;grid-template-columns:minmax(0,1fr) 16px;gap:6px;padding:9px}
.mui-ai-board .mui-ai-pill{grid-row:1;grid-column:1;justify-self:start}
.mui-ai-board .mui-ai-chevron{grid-row:1;grid-column:2}
.mui-ai-board .mui-ai-task,.mui-ai-board .mui-ai-time{display:grid;grid-column:1/-1;grid-row:auto;gap:3px;justify-self:start}
.mui-ai-board .mui-ai-task-title,.mui-ai-board .mui-ai-executor,.mui-ai-board .mui-ai-time{white-space:normal;overflow-wrap:anywhere;max-width:100%}
.mui-ai-board .mui-ai-detail{padding-inline:6px}
.mui-ai-board .mui-ai-actions{flex-wrap:wrap}
.mui-ai-detail{padding:2px 12px 12px 12px;border-top:1px solid var(--mui-border);margin:0 4px}
.mui-ai-steps{list-style:none;margin:10px 0 12px;padding:0;display:flex;flex-direction:column}
.mui-ai-step{position:relative;display:flex;align-items:stretch;gap:9px;color:var(--mui-muted);font-size:13px;line-height:1.5}
.mui-ai-step-rail{position:relative;flex:none;width:12px;display:flex;justify-content:center}
.mui-ai-step-rail::before{content:"";position:absolute;top:14px;bottom:-8px;left:50%;width:1px;transform:translateX(-50%);background:var(--mui-border-strong)}
.mui-ai-step:last-child .mui-ai-step-rail::before{display:none}
.mui-ai-step-dot{position:relative;z-index:1;width:6px;height:6px;margin-top:7px;border-radius:50%;background:linear-gradient(var(--mui-faint),var(--mui-faint)) var(--mui-panel)}
.mui-ai-step:last-child .mui-ai-step-dot{background:linear-gradient(var(--mui-blue),var(--mui-blue)) var(--mui-panel);box-shadow:0 0 0 3px var(--mui-blue-soft)}
.mui-ai-step-text{min-width:0;padding:1px 0 5px;overflow-wrap:anywhere}
.mui-ai-step:last-child .mui-ai-step-text{color:var(--mui-text);padding-bottom:0}
.mui-ai-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.mui-ai-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-btn:hover{background:var(--mui-surface-2)}
.mui-ai-btn:active{transform:scale(.97)}
.mui-ai-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ai-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-ai-feedback{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mui-ai-feedback.is-approve,.mui-ai-feedback.is-retry{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-btn:disabled{cursor:not-allowed;opacity:.6}
.mui-ai-feedback.is-pending{color:var(--mui-muted)}
.mui-ai-feedback.is-failed,.mui-ai-feedback.is-reject{background:var(--mui-red-soft);color:var(--mui-red)}
@media (prefers-reduced-motion: reduce){
  .mui-ai-dot.pulse,.mui-ai-row.is-new{animation:none}
  .mui-ai-chevron,.mui-ai-tab,.mui-ai-btn,.mui-ai-row,.mui-ai-row-main,.mui-ai-empty-reset{transition:none}
}
`;export{vi as AgentInbox};
