import{r as s,j as e,C as ni,f as vi,u as wi,M as yi,m as R,h as oi,A as O,y as ki,l as ji,D as Ni,I as Ai}from"./index-DFn4PPT9.js";import{t as Ri}from"./collection-styles-C5d77jOx.js";import{P as zi}from"./collection-pages-CeksZzXd.js";import"./react-XC8JrA8A.js";function Ii({title:n,board:v,labels:D,zh:z,change:w}){const[E,I]=s.useState();return e.jsxs("div",{className:"mih",children:[e.jsx(ni,{name:"InboxHeader",css:Ri+Mi}),e.jsxs("div",{className:"mih__bar",children:[e.jsxs("span",{className:"mih-heading",children:[e.jsx("span",{children:z?"智能体":"Agents"}),e.jsx("span",{"aria-hidden":"true",children:"/"}),e.jsx("span",{title:n,children:n})]}),e.jsx("div",{className:"mih-views",role:"radiogroup","aria-label":z?"布局":"Layout",children:["board","list"].map(p=>e.jsxs("button",{type:"button",role:"radio","aria-label":D[p],"aria-checked":v===(p==="board"),onFocus:()=>I(p),onBlur:()=>I(void 0),tabIndex:E?E===p?-1:0:void 0,onClick:()=>w(p),onKeyDown:y=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(y.key))return;y.preventDefault();const M=y.key==="Home"?0:y.key==="End"||p==="board"?1:0,$=y.currentTarget.parentElement.querySelectorAll("button")[M];$.focus(),$.click()},children:[p==="board"?e.jsxs("svg",{width:"13",height:"13",viewBox:"0 0 14 14","aria-hidden":"true",children:[e.jsx("rect",{x:"1.8",y:"2.2",width:"3.2",height:"9.6",rx:"1",fill:"none",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"}),e.jsx("rect",{x:"8.9",y:"2.2",width:"3.2",height:"6.4",rx:"1",fill:"none",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})]}):e.jsx("svg",{width:"13",height:"13",viewBox:"0 0 14 14","aria-hidden":"true",children:e.jsx("path",{d:"M2.2 3.6h9.6M2.2 7h9.6M2.2 10.4h9.6",fill:"none",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),D[p]]},p))})]})]})}const Mi=`
.mih{--ih-ink:#1c1c1f;--ih-lane:#f4f4f5;--ih-card:#fff;--ih-muted:var(--mui-muted);--ih-slash:#b4b4bb;color:#55555c}
[data-agent-tones=reference] .mih{--ih-muted:#8e8e96}
:is(.dark,[data-theme=dark]) .mih{--ih-ink:#ededed;--ih-lane:#161618;--ih-card:#1e1e21;--ih-slash:#5c5c63;color:#b6b6bd}
:is(.dark,[data-theme=dark]) [data-agent-tones=reference] .mih{--ih-muted:#85858d}
.mih__bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;padding:0 2px}
.mih-heading{display:flex;align-items:center;gap:10px;min-width:0;font-size:14px;font-weight:var(--mui-weight-medium);color:var(--ih-ink);white-space:nowrap}
.mih-heading>span:first-child{flex:none;color:var(--ih-muted);font-weight:var(--mui-weight-regular)}
.mih-heading>span:nth-child(2){flex:none;color:var(--ih-slash)}
.mih-heading>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.mih-views{display:flex;flex:none;gap:2px;padding:3px;border-radius:10px;background:var(--ih-lane)}
.mih-views button{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:7px;font-size:12.5px;font-weight:var(--mui-weight-medium);color:var(--ih-muted);transition:background-color 180ms,color 180ms,box-shadow 180ms}
.mih-views button:hover{color:var(--ih-ink)}
.mih-views [aria-checked=true]{background:var(--ih-card);color:var(--ih-ink);box-shadow:0 1px 2px color-mix(in srgb,#a651f0 8%,transparent),0 0 0 1px color-mix(in srgb,#a651f0 4%,transparent)}
@container(max-width:520px){
 .mih-views button{justify-content:center;width:32px;height:32px;padding:0;gap:0;font-size:0}
 .mih-heading{gap:6px}
}
@container(max-width:260px){.mih-heading>span:not(:last-child){display:none}}
@media(pointer:coarse){.mih-views button{height:32px}}
`;function C(n){return n==="waiting_user"?"waiting":n==="completed"?"done":n}const $i={title:"Agent Inbox",board:"Board",list:"List",needsYou:"Needs you",tabAll:"All",tabRunning:"Running",tabWaiting:"Needs approval",tabFailed:"Failed",statusRunning:"Running",statusDone:"Done",statusFailed:"Failed",statusWaiting:"Needs approval",approve:"Approve",reject:"Reject",retry:"Retry",open:"Open",feedbackPending:"Awaiting confirmation…",feedbackFailed:"Action failed. Please try again.",feedbackApproved:"Approved",feedbackRejected:"Rejected",feedbackRetried:"Retry triggered",totalCountAria:n=>`${n} ${n===1?"task":"tasks"} total`,filterAria:n=>`${n} filters`,emptyFilter:n=>`No "${n}" tasks`,viewAll:"View all",recentStepsAria:"Recent steps",actionAnnouncement:(n,v)=>`"${n}" — ${v}`},L=oi.ease.out;function Si({tasks:n,pageSize:v,locale:D,allStates:z,onAction:w,title:E,labels:I,view:p,defaultView:y="list",onViewChange:M}){var ri;const[$,si]=s.useState(y),F=(p??$)==="board",t=s.useMemo(()=>vi($i,I),[I]),Y=E??t.title,h=D==="zh",[ui,q]=s.useState(1),k=v&&v>=1?Math.floor(v):Math.max(1,n.length),x=[{key:"all",label:t.tabAll},{key:"running",label:t.tabRunning},{key:"waiting",label:t.tabWaiting},{key:"failed",label:t.tabFailed}],B={running:t.statusRunning,done:t.statusDone,failed:t.statusFailed,waiting:t.statusWaiting,waiting_user:h?"等待处理":"Needs input",completed:t.statusDone,queued:h?"排队中":"Queued",interrupted:h?"已中断":"Interrupted",cancelled:h?"已取消":"Cancelled"};(z||n.some(i=>i.status==="waiting_user"))&&(x[2].label=B.waiting_user);for(const i of["interrupted","queued","done","cancelled"])(z||n.some(r=>C(r.status)===i))&&x.push({key:i,label:B[i]});const Q={pending:t.feedbackPending,failed:t.feedbackFailed,approve:t.feedbackApproved,reject:t.feedbackRejected,retry:t.feedbackRetried},m=wi(),[X,G]=s.useState("all"),b=x.some(i=>i.key===X)?X:"all",[J,H]=s.useState(null),[li,V]=s.useState(new Set),[Z,ii]=s.useState(()=>new Map),f=s.useRef(Z),[di,ei]=s.useState(""),W=s.useRef(null),j=s.useRef(null),ai=s.useRef([]),K=s.useRef(new Map),N=s.useId(),mi=`${N}-tab-pill`;s.useEffect(()=>()=>{j.current!==null&&clearTimeout(j.current),f.current=new Map},[]),s.useEffect(()=>{const i=new Map(n.map(o=>[o.id,o.status])),r=new Set(i.keys()),a=new Map([...f.current].filter(([o,u])=>i.get(o)===u.status));if(a.size!==f.current.size&&(f.current=a,ii(a)),W.current){const o=n.filter(u=>!W.current.has(u.id)).map(u=>u.id);o.length&&(V(u=>{const c=new Set(u);for(const l of o)c.add(l);return c}),j.current!==null&&clearTimeout(j.current),j.current=setTimeout(()=>{j.current=null,V(new Set)},1800))}W.current=r,H(o=>o&&!r.has(o)?null:o)},[n]);const ci=i=>i==="all"?n.length:n.filter(r=>C(r.status)===i).length,S=b==="all"?n:n.filter(i=>C(i.status)===b),T=Math.min(ui,Math.max(1,Math.ceil(S.length/k))),g=S.slice((T-1)*k,T*k),_=n.find(i=>i.id===J),pi=[{id:"attention",label:t.needsYou,rows:g.filter(i=>C(i.status)==="waiting"||i.status==="failed"||i.status==="interrupted")},{id:"running",label:g.some(i=>i.status==="queued")?h?"执行中与排队":"Active & queued":t.statusRunning,rows:g.filter(i=>i.status==="running"||i.status==="queued")},{id:"done",label:g.some(i=>i.status==="cancelled")?h?"已结束":"Closed":t.statusDone,rows:g.filter(i=>C(i.status)==="done"||i.status==="cancelled")}],P=async(i,r,a)=>{if(i.stopPropagation(),!w)return;if(a==="open"){try{await w(r.id,a)}catch{ei(t.actionAnnouncement(r.title,t.feedbackFailed))}return}const o=f.current.get(r.id);if(o&&o.feedback!=="failed")return;const u=l=>{const A={status:r.status,feedback:l};return f.current=new Map(f.current).set(r.id,A),ii(f.current),ei(t.actionAnnouncement(r.title,Q[l])),A},c=u("pending");try{const l=w(r.id,a),A=l instanceof Promise||typeof l=="object"&&l&&"then"in l;if(l!==!0&&l!==!1&&!A)return;const d=await l;f.current.get(r.id)===c&&u(d===!1?"failed":a)}catch{f.current.get(r.id)===c&&u("failed")}},U=(i,r)=>{if(G(i),q(1),typeof r=="number"){const a=ai.current[r];a==null||a.focus(),a==null||a.scrollIntoView({block:"nearest",inline:"nearest"})}},xi=(i,r)=>{let a=r;if(i.key==="ArrowRight")a=(r+1)%x.length;else if(i.key==="ArrowLeft")a=(r-1+x.length)%x.length;else if(i.key==="Home")a=0;else if(i.key==="End")a=x.length-1;else return;i.preventDefault(),U(x[a].key,a)},fi=(i,r,a)=>{var o;i.key==="Escape"&&a&&(i.preventDefault(),i.stopPropagation(),H(null),(o=K.current.get(r))==null||o.focus())},hi=m?{duration:0}:{duration:.22,ease:L},bi=m?{duration:0}:{duration:.2,ease:L},ti=(i,r)=>{const a=J===i.id,o=`${N}-row-${i.id}`,u=Z.get(i.id),c=(u==null?void 0:u.status)===i.status?u.feedback:void 0,l=!w||c!==void 0&&c!=="failed",A=li.has(i.id);return e.jsxs(R.div,{layout:m?!1:"position",className:`mui-ai-row ${a?"is-open":""} ${A?"is-new":""}`,initial:m?!1:{opacity:0,y:5},animate:{opacity:1,y:0},transition:m?{duration:0}:{duration:.18,delay:Math.min(r,6)*.025,ease:L},onKeyDown:d=>fi(d,i.id,a),children:[e.jsxs("button",{ref:d=>{d?K.current.set(i.id,d):K.current.delete(i.id)},type:"button",className:"mui-ai-row-main","aria-expanded":a,"aria-controls":o,onClick:()=>H(a?null:i.id),children:[e.jsxs("span",{className:`mui-ai-pill status-${i.status}`,children:[e.jsx("i",{className:`mui-ai-dot ${i.status==="running"?"pulse":""}`,"aria-hidden":"true"}),B[i.status]]}),e.jsxs("span",{className:"mui-ai-task",children:[e.jsx("span",{className:"mui-ai-task-title",children:i.title}),i.executor&&e.jsx("span",{className:"mui-ai-executor",children:i.executor})]}),e.jsx("span",{className:"mui-ai-time",children:i.timeLabel}),e.jsx(ki,{size:15,className:`mui-ai-chevron ${a?"open":""}`})]}),e.jsx(O,{initial:!1,children:a&&e.jsx(R.div,{id:o,className:"mui-ai-fold",inert:!a,initial:m?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1,pointerEvents:"auto"},exit:m?{opacity:0,pointerEvents:"none"}:{height:0,opacity:0,pointerEvents:"none"},transition:hi,style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ai-detail",children:[i.steps&&i.steps.length>0&&e.jsx("ul",{className:"mui-ai-steps","aria-label":t.recentStepsAria,children:i.steps.map((d,gi)=>e.jsxs("li",{className:"mui-ai-step",children:[e.jsx("span",{className:"mui-ai-step-rail","aria-hidden":"true",children:e.jsx("i",{className:"mui-ai-step-dot"})}),e.jsx("span",{className:"mui-ai-step-text",children:d})]},gi))}),e.jsxs("div",{className:"mui-ai-actions","aria-busy":c==="pending",children:[i.status==="waiting"&&e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"mui-ai-btn primary",disabled:l,onClick:d=>P(d,i,"approve"),children:t.approve}),e.jsx("button",{type:"button",className:"mui-ai-btn",disabled:l,onClick:d=>P(d,i,"reject"),children:t.reject})]}),i.status==="failed"&&e.jsxs("button",{type:"button",className:"mui-ai-btn primary",disabled:l,onClick:d=>P(d,i,"retry"),children:[e.jsx(ji,{size:13})," ",t.retry]}),e.jsxs("button",{type:"button",className:"mui-ai-btn",disabled:!w,onClick:d=>P(d,i,"open"),children:[t.open," ",e.jsx(Ni,{size:13})]}),e.jsx(O,{children:c&&e.jsxs(R.span,{className:`mui-ai-feedback is-${c}`,role:"status",initial:m?!1:{opacity:0,y:2,scale:.96},animate:{opacity:1,y:0,scale:1},exit:m?{opacity:0}:{opacity:0,scale:.96},transition:m?{duration:0}:{duration:.16,ease:L},children:[c!=="pending"&&c!=="failed"&&e.jsx(Ai,{size:12}),Q[c]]},c)})]})]})},"fold")})]},i.id)};return e.jsx(yi,{reducedMotion:"user",children:e.jsxs(R.div,{className:"mui-anim mui-ai",initial:m?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:bi,children:[e.jsx(ni,{name:"AgentInbox",css:Ci}),e.jsx(Ii,{title:Y,zh:h,board:F,labels:t,change:i=>{(p??$)!==i&&(p===void 0&&si(i),M==null||M(i))}}),e.jsx("span",{className:"mui-ai-sr",children:t.totalCountAria(n.length)}),e.jsx("div",{className:"mui-ai-tabs",role:"tablist","aria-label":t.filterAria(Y),children:x.map((i,r)=>{const a=b===i.key;return e.jsxs("button",{ref:o=>{ai.current[r]=o},id:`${N}-tab-${i.key}`,type:"button",role:"tab","aria-selected":a,"aria-controls":a?`${N}-panel`:void 0,tabIndex:a?0:-1,className:`mui-ai-tab ${a?"active":""}`,onClick:()=>U(i.key),onKeyDown:o=>xi(o,r),children:[a&&e.jsx(R.span,{layoutId:mi,className:"mui-ai-tab-pill","aria-hidden":"true",transition:m?{duration:0}:oi.spring.snappy}),e.jsx("span",{className:"mui-ai-tab-label",children:i.label}),e.jsx("span",{className:"mui-ai-tab-badge",children:ci(i.key)})]},i.key)})}),e.jsx("div",{id:`${N}-panel`,className:"mui-ai-list",role:"tabpanel","aria-labelledby":`${N}-tab-${b}`,children:e.jsx(O,{mode:"wait",initial:!1,children:e.jsx(R.div,{className:F&&g.length?"mui-ai-board":"mui-ai-list-inner",initial:m?!1:{opacity:0,y:4},animate:{opacity:1,y:0},exit:m?{opacity:0}:{opacity:0,y:-3},transition:m?{duration:0}:{duration:.16,ease:L},children:g.length===0?e.jsxs("div",{className:"mui-ai-empty",children:[e.jsx("span",{children:t.emptyFilter(((ri=x.find(i=>i.key===b))==null?void 0:ri.label)??b)}),b!=="all"&&e.jsx("button",{type:"button",className:"mui-ai-empty-reset",onClick:()=>U("all",0),children:t.viewAll})]}):F?pi.filter(i=>i.rows.length||b==="all").map(i=>e.jsxs("div",{className:"mui-ai-lane",role:"group","aria-label":i.label,children:[e.jsxs("div",{className:"mui-ai-lane-title",children:[i.label,e.jsx("span",{children:i.rows.length})]}),i.rows.map(ti)]},i.id)):g.map(ti)},b+T+(F?"-board":"-list"))})}),_&&!g.includes(_)&&e.jsxs("button",{className:"mui-ai-locate",type:"button",onClick:()=>{G("all"),q(1+Math.floor(n.indexOf(_)/k))},children:[h?"定位当前任务":"Locate task"," · ",_.title]}),S.length>k&&e.jsx(zi,{className:"mui-ai-pages",zh:h,page:T,total:S.length,pageSize:k,onPageChange:q}),e.jsx("span",{className:"mui-ai-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:di})]})})}const Ci=`
.mui-ai>.mih{padding:14px 14px 0}
.mui-ai .mui-ai-pages{border-top:1px solid var(--mui-line);padding:10px 14px}
.mui-ai .mui-ai-locate{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:8px 14px;color:var(--mui-blue);font:inherit;font-size:12px;cursor:pointer;background:none;border:0}
.mui-ai .mui-ai-pill.status-completed{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mui-ai .mui-ai-pill:is(.status-waiting_user,.status-interrupted){color:var(--mui-amber);background:var(--mui-amber-soft)}
.mui-ai .mui-ai-pill:is(.status-queued,.status-cancelled){color:var(--mui-muted);background:var(--mui-wash)}

.mui-ai,.mui-ai *{box-sizing:border-box}
.mui-ai{container:mui-ai / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ai-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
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
`;export{Si as AgentInbox};
