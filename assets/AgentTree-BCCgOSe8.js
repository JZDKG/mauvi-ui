import{j as t,r as C,u as mt,C as ot,A as rt,m as G,f as ct,e as pt,y as ht}from"./index-DFn4PPT9.js";import{u as xt,b as bt,a as gt,A as ft,c as T,I as vt}from"./agent-ui-Br7uFNrq.js";import"./react-XC8JrA8A.js";const wt={statusRunning:"Running",statusDone:"Done",statusFailed:"Failed",statusWaiting:"Waiting",statusIdle:"Idle",subtotalCost:a=>`Subtotal ${a}`,toggleChildrenAria:a=>`${a} sub-agents`,collapsedCount:a=>`${a} ${a===1?"sub-agent":"sub-agents"}`,totalCost:a=>`Total ${a}`},yt=["running","done","failed","waiting","idle"];function U(a){return typeof a=="number"&&Number.isFinite(a)&&a>0?a:0}function Z(a){const s=U(a);return`$${s.toFixed(s>0&&s<.1?4:2)}`}function jt(a){const s=new Map,p=new Map,l=new Map,n=yt;let v=0;const o=(r,b)=>{const m={running:0,done:0,failed:0,waiting:0,idle:0};if(b.has(r))return{total:0,counts:m};s.has(r.id)||s.set(r.id,v++);const k=new Set(b);k.add(r);let w=U(r.cost);const u=r.children??[];for(const d of u){if(k.has(d))continue;const M=o(d,k);m[d.status]+=1;for(const j of n)m[j]+=M.counts[j];w+=M.total}const y=Number(w.toFixed(6));return p.set(r.id,y),l.set(r.id,n.map(d=>({s:d,n:m[d]})).filter(d=>d.n>0)),{total:y,counts:m}};return o(a,new Set),{order:s,totals:p,descStats:l}}function lt({node:a,meta:s,collapsed:p,onToggle:l,idPrefix:n,ancestors:v,L:o,statusLabels:r,isChild:b,isLast:m}){const k=C.useRef(null),w=new Set(v);w.add(a);const u=(a.children??[]).filter(f=>!w.has(f)),y=u.length>0,d=p.has(a.id),M=s.totals.get(a.id)??U(a.cost),j=s.descStats.get(a.id)??[],Q=`${n}-${a.id}`,_=()=>{var f;l(a.id),(f=k.current)==null||f.focus()};return t.jsxs("div",{className:`mui-at-node ${b?"is-child":""} ${m?"is-last":""}`,children:[t.jsx("div",{className:"mui-at-card-slot",children:t.jsxs("div",{className:"mui-at-card",style:{animationDelay:`${Math.min(s.order.get(a.id)??0,12)*40}ms`},children:[t.jsx("span",{className:`mui-at-dot status-${a.status}`,role:"img","aria-label":r[a.status]}),t.jsxs("span",{className:"mui-at-main",children:[t.jsx("span",{className:"mui-at-name",children:a.name}),a.action&&t.jsx("span",{className:"mui-at-action",children:a.action})]}),t.jsxs("span",{className:"mui-at-meta",children:[t.jsxs("span",{className:"mui-at-meta-top",children:[a.elapsedLabel&&t.jsx("span",{className:"mui-at-elapsed",children:a.elapsedLabel}),a.cost!==void 0&&t.jsx("span",{className:"mui-at-cost",children:Z(a.cost)})]}),y&&M>0&&t.jsx("span",{className:"mui-at-subcost",children:o.subtotalCost(Z(M))})]}),y&&t.jsx("button",{ref:k,type:"button",className:"mui-at-toggle","aria-expanded":!d,"aria-controls":Q,"aria-label":o.toggleChildrenAria(a.name),onClick:()=>l(a.id),children:t.jsx(ht,{size:15,className:d?"":"open"})})]})}),y&&t.jsxs(t.Fragment,{children:[t.jsx("div",{id:Q,className:`mui-at-fold ${d?"closed":""}`,inert:d,children:t.jsx("div",{className:"mui-at-fold-inner",children:t.jsx("div",{className:"mui-at-children",children:u.map((f,A)=>t.jsx(lt,{node:f,meta:s,collapsed:p,onToggle:l,idPrefix:n,ancestors:w,L:o,statusLabels:r,isChild:!0,isLast:A===u.length-1},f.id))})})}),t.jsx("div",{className:`mui-at-summary-fold ${d?"open":""}`,inert:!d,children:t.jsx("div",{className:"mui-at-summary-fold-inner",children:t.jsx("div",{className:"mui-at-children",children:t.jsx("div",{className:"mui-at-node is-child is-last",children:t.jsx("div",{className:"mui-at-card-slot",children:t.jsxs("button",{type:"button",className:"mui-at-summary",onClick:_,children:[o.collapsedCount(j.reduce((f,A)=>f+A.n,0)),j.map(({s:f,n:A})=>t.jsxs("span",{className:"mui-at-summary-stat",children:[t.jsx("i",{className:`mui-at-dot small status-${f}`,"aria-hidden":"true"}),r[f]," ",A]},f)),M>0&&t.jsx("span",{className:"mui-at-summary-cost",children:o.totalCost(Z(M))})]})})})})})})]})]})}function kt({root:a,onToggle:s,labels:p}){const l=C.useMemo(()=>ct(wt,p),[p]),n=C.useMemo(()=>({running:l.statusRunning,done:l.statusDone,failed:l.statusFailed,waiting:l.statusWaiting,idle:l.statusIdle}),[l]),v=C.useId(),[o,r]=C.useState(()=>new Set),b=C.useRef(o);b.current=o;const m=C.useMemo(()=>jt(a),[a]),k=w=>{const u=new Set(b.current),y=!u.has(w);y?u.add(w):u.delete(w),b.current=u,r(u),s==null||s(w,y)};return t.jsxs("div",{className:"mui-anim mui-at",children:[t.jsx(ot,{name:"AgentTree",css:Nt}),t.jsx(lt,{node:a,meta:m,collapsed:o,onToggle:k,idPrefix:v,ancestors:new Set,L:l,statusLabels:n})]})}const Nt=`
.mui-at,.mui-at *{box-sizing:border-box}
.mui-at{container:mui-at / inline-size;--mui-at-line:var(--mui-border-strong);font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-at-node{position:relative}
/*
  精确整数连接线几何：
  - 父卡片 border(1px) + padding-left(14px) + 状态点(8px/2) = 19.00px（中心 X）
  - 子容器 margin-left: 32px，主干宽 2px，left: -14px → 父级坐标 18..20px，中心严格等于 19.00px
  - 横枝 width: 14px → 右端严格贴合子卡片外左边框 (32.00px)，任意嵌套层级零偏移、零缝隙
*/
.mui-at-children{margin-left:32px}
.mui-at-node.is-child{padding-top:8px}
.mui-at-card-slot{position:relative}
/* 非末子级：单条无断口竖直主干贯通整行与所有后代 */
.mui-at-node.is-child:not(.is-last)::after{content:"";position:absolute;left:-14px;top:0;bottom:0;width:2px;background:var(--mui-at-line);pointer-events:none}
/* 非末子级肘弯：自 calc(50% - 10px) 切线分出，避免与主干竖线叠画双线或产生缺口 */
.mui-at-node.is-child:not(.is-last)>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:calc(50% - 10px);width:14px;height:11px;border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 末子级（含折叠摘要行）：单条连续圆角 L 形肘弯直达卡片高度 50%，下方绝不过冲 */
.mui-at-node.is-child.is-last>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:-8px;width:14px;height:calc(50% + 9px);border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 卡片仅淡入避免入场时边框与连接线分离 */
.mui-at-card{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-at-in .26s ease-out both;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-at:has(.mui-at-toggle) .mui-at-card{display:grid;grid-template-columns:8px minmax(0,1fr) auto 26px}
@container mui-at (max-width:420px){
  .mui-at:has(.mui-at-toggle) .mui-at-card{grid-template-columns:8px minmax(0,1fr) 26px;row-gap:3px}
  .mui-at-meta{grid-row:2;grid-column:2/-1}
  .mui-at-toggle{grid-row:1;grid-column:3}
}
.mui-at-card:hover{border-color:var(--mui-border-strong)}
@keyframes mui-at-in{from{opacity:0}to{opacity:1}}
.mui-at-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--mui-faint)}
.mui-at-dot.small{width:6px;height:6px}
.mui-at-dot.status-running{background:var(--mui-blue);animation:mui-at-breath 1.6s ease-in-out infinite}
.mui-at-dot.status-done{background:var(--mui-green)}
.mui-at-dot.status-failed{background:var(--mui-red)}
.mui-at-dot.status-waiting{background:var(--mui-amber)}
@keyframes mui-at-breath{0%,100%{box-shadow:0 0 0 0 var(--mui-blue-soft);opacity:1}50%{box-shadow:0 0 0 5px var(--mui-blue-soft);opacity:.75}}
.mui-at-main{display:flex;align-items:baseline;gap:9px;flex:1;min-width:0;overflow:hidden}
.mui-at-name{flex:0 1 auto;min-width:0;max-width:100%;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-at-action{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-at-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.mui-at-meta-top{display:flex;gap:10px;font-family:var(--mui-mono);font-size:12.5px;font-variant-numeric:tabular-nums}
.mui-at-elapsed{color:var(--mui-muted)}
.mui-at-cost{font-weight:var(--mui-weight-medium)}
.mui-at-subcost{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:focus-visible,.mui-at-summary:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-at-toggle:active{transform:scale(.97)}
.mui-at-toggle svg{transition:transform var(--mui-dur-base) var(--mui-ease-out);transform:rotate(-90deg)}
.mui-at-toggle svg.open{transform:none}
.mui-at-fold{display:grid;grid-template-rows:1fr;opacity:1;transition:grid-template-rows .26s var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-at-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-slow) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-summary-fold.open{grid-template-rows:1fr;opacity:1}
.mui-at-summary-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:fit-content;max-width:100%;padding:8px 13px;border:1px dashed var(--mui-border-strong);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-summary:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-summary:active{transform:scale(.97)}
.mui-at-summary-stat{display:inline-flex;align-items:center;gap:5px}
.mui-at-summary-cost{font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion: reduce){
  .mui-at-card,.mui-at-dot.status-running{animation:none!important}
  .mui-at-fold,.mui-at-summary-fold,.mui-at-toggle svg{transition:none!important}
}
`;function Rt(a){return"task"in a.root?t.jsx(Mt,{...a}):t.jsx(kt,{...a})}function Ct({anchor:a,node:s,close:p,resolve:l,zh:n}){const v=pt(),o=s.status==="waiting",r=b=>v.run(()=>l==null?void 0:l(s,b),p);return t.jsx(vt,{anchor:a,label:s.name,close:p,closeLabel:n?"关闭":"Close",children:t.jsxs("div",{className:"bt-decision",children:[t.jsxs("div",{className:"mu-head",children:[t.jsx("span",{className:o?"bt-warning":"bt-alert",children:t.jsx(T,{size:12,name:o?"clock":"triangle-alert"})}),t.jsx("strong",{children:s.name}),t.jsx("span",{className:"mu-small mu-elide",children:s.task})]}),t.jsx("div",{className:"bt-explain",children:o?s.ask:s.error}),v.failed&&t.jsx("div",{role:"alert",className:"mu-danger",children:n?"操作失败，请重试":"Action failed. Try again."}),l&&t.jsxs("div",{className:"mu-actions",children:[t.jsx("button",{type:"button",disabled:v.busy,onClick:()=>r(o?"reject":"dismiss"),children:o?n?"拒绝":"Reject":n?"忽略":"Dismiss"}),t.jsx("button",{"data-primary":!0,type:"button",disabled:v.busy,onClick:()=>r(o?"approve":"retry"),children:o?n?"批准":"Approve":n?"重试":"Retry"})]})]})})}function Mt(a){var st;const s=a.locale==="zh",[p,l]=xt(a.collapsed,a.defaultCollapsed??[],a.onCollapsedChange),[n,v]=C.useState(null),o=C.useRef(null),r=bt(o),b=C.useRef(new Map),m=mt(),k=s?{running:"运行中",done:"完成",failed:"失败",waiting:"待审批",queued:"排队中",stopped:"已停止"}:{running:"Running",done:"Done",failed:"Failed",waiting:"Needs you",queued:"Queued",stopped:"Stopped"},w=a.formatCost??(e=>e>0&&e<.01?"<$0.01":"$"+e.toFixed(2)),u=new Map,y=[];let d=0;function M(e,h,i,N){const x={node:e,cost:U(e.cost),running:e.status==="running",children:[],depth:h,parent:N};u.set(e.id,x),i&&(y.push(x),d=Math.max(d,h));for(const $ of e.children??[]){if(u.has($.id))continue;const S=M($,h+1,i&&!p.includes(e.id),e.id);x.cost+=S.cost,x.running||(x.running=S.running),x.children.push(S)}return x}const j=M(a.root,0,!0),Q=gt(a.now,j.running,1e3),_=[...u.values()].filter(e=>e.node.status==="waiting"),f=[...u.values()].filter(e=>e.node.status==="failed"),A=[...u.values()].filter(e=>e.node.status==="running").length,P=j.children.length,I=r>=560&&P>0&&r/P>=173,W=Math.min(32,Math.max(8,(r-212)/Math.max(d,1))),J=Math.max(0,d-1),tt=I?Math.min(216,(r-8*(P-1))/P-W*J):Math.min(P?310:216,r-W*d),dt=JSON.stringify([r,I,y.map(e=>[e.node.id,e.parent])]);C.useLayoutEffect(()=>{const e=o.current;let h=0;const i=new Map([...e.querySelectorAll("circle[data-fork]")].map(g=>[g.dataset.fork,g])),N=()=>{var K,q;const g=e.getBoundingClientRect(),z=e.offsetWidth?g.width/e.offsetWidth:1;if(z)for(const R of e.querySelectorAll("path[data-from]")){const F=(K=b.current.get(R.dataset.from))==null?void 0:K.getBoundingClientRect(),c=(q=b.current.get(R.dataset.to))==null?void 0:q.getBoundingClientRect();if(!F||!c)continue;const L=R.dataset.across==="true",D=(F.left-g.left+(L?F.width/2:Math.min(21*z,(c.left-F.left)*.65625)))/z,O=(F.bottom-g.top)/z,E=(c.left-g.left+(L?c.width/2:0))/z,Y=(c.top-g.top)/z+(L?0:20),B=L?(O+Y)/2:Y,X=Math.min(8,Math.abs(E-D)/2,Math.abs(O-B)/2),nt=Math.sign(E-D)*X,ut="M"+D+" "+O+" V"+(B-X)+" Q"+D+" "+B+" "+(D+nt)+" "+B+(L?" H"+(E-nt)+" Q"+E+" "+B+" "+E+" "+(B+X)+" V"+Y:" H"+E);R.setAttribute("d",L&&D===E?`M${D} ${O}V${B}V${Y}`:ut);const H=i.get(R.dataset.from);H==null||H.setAttribute("cx",String(D)),H==null||H.setAttribute("cy",String(O))}},x=performance.now();function $(){N(),!m&&performance.now()-x<610&&(h=requestAnimationFrame($))}$();const S=new ResizeObserver(N);return S.observe(e),b.current.forEach(g=>S.observe(g)),()=>{cancelAnimationFrame(h),S.disconnect()}},[dt,m]);const V=n&&((st=u.get(n.id))==null?void 0:st.node);function at(e,h){v((n==null?void 0:n.id)===e.id?null:{id:e.id,anchor:h,status:e.status})}function et(e){return e.children.reduce((h,i)=>h+1+et(i),0)}function it(e,h){var F;const{node:i,children:N}=e,x=p.includes(i.id),$=k[i.status],S=i.status==="waiting"||i.status==="failed",g=i.started===void 0?null:Math.max(0,Math.round(((i.ended??Q)-i.started)/1e3)),z=i.status==="running"?"":i.status==="done"?"check":i.status==="failed"?"triangle-alert":"clock",K=t.jsxs(t.Fragment,{children:[z?t.jsx(T,{name:z,size:12}):t.jsx("i",{className:"mu-spin",children:t.jsx(T,{name:"spinner",size:12})}),$]}),q=I&&e===j,R=I?Math.max(140,tt):Math.max(130,Math.min(tt,r-Math.min(e.depth,8)*W));return t.jsxs(G.div,{role:"treeitem","aria-expanded":N.length?!x:void 0,layout:m?!1:"position",transition:{duration:m?0:.36,ease:[.32,.72,.24,1],delay:m?0:Math.min(h,4)*.08},initial:!1,exit:{opacity:0,y:4,scale:.97},className:"bt-branch",style:I&&e.depth===1?{width:R+W*J}:void 0,"data-wide":q,children:[t.jsxs("div",{className:"bt-card","data-status":i.status,style:{width:R,animationDelay:e.parent?"160ms":"0ms",marginInline:q?"auto":void 0,left:q?-W*J/2:0},ref:c=>{c?b.current.set(i.id,c):b.current.delete(i.id)},children:[a.onSelect&&t.jsx("button",{type:"button",className:"bt-select","aria-label":i.name+", "+$,onClick:()=>{var c;return(c=a.onSelect)==null?void 0:c.call(a,i)}}),t.jsxs("div",{className:"bt-head",children:[t.jsx("span",{className:"mu-icon",children:i.avatar??t.jsx(T,{name:i.model??"star",size:13})}),t.jsxs("div",{className:"bt-label",children:[t.jsx("strong",{className:"mu-elide",children:i.name}),t.jsx("span",{className:"mu-elide",children:i.model})]}),S?t.jsx("button",{type:"button","aria-expanded":(V==null?void 0:V.id)===i.id,className:"bt-status",onClick:c=>at(i,c.currentTarget),children:K}):t.jsx("span",{className:"bt-status",children:K})]}),t.jsxs("div",{className:"bt-task",dir:"auto",title:typeof i.task=="string"?i.task:void 0,children:[!!((F=i.tools)!=null&&F.length)&&t.jsx("span",{className:"bt-tools",children:i.tools.map((c,L)=>t.jsx("span",{className:"mu-icon",children:typeof c=="string"?t.jsx(T,{name:c,size:10}):c},L))}),i.task]}),t.jsxs("div",{className:"bt-bottom",children:[t.jsx("span",{className:e.running?"bt-shimmer":"",children:w(e.cost)}),g!==null&&t.jsxs("span",{children:[" · ",g>=60?Math.floor(g/60)+"m ":"",String(g%60).padStart(g>=60?2:1,"0"),"s"]}),!!N.length&&t.jsxs("button",{type:"button","aria-label":(x?s?"展开 ":"Show ":s?"收起 ":"Fold ")+i.name+" · "+N.length,"aria-expanded":!x,onClick:()=>{v(null),l(x?p.filter(c=>c!==i.id):[...p,i.id])},children:[x?"+"+et(e):N.length,t.jsx(T,{name:"chevron-down",size:12})]})]})]}),!!N.length&&t.jsx("div",{role:"group","aria-label":s?i.name+" 的子任务":"Subtasks of "+i.name,className:"bt-children",style:{paddingLeft:q||e.depth>=8?0:W},children:t.jsx(rt,{initial:!m,children:!x&&N.map(it)})})]},i.id)}return t.jsxs("div",{className:"mui-anim mu-live bt-tree "+(a.className??""),children:[t.jsx(ft,{}),t.jsx(ot,{name:"BranchTree",css:St}),t.jsxs("div",{className:"bt-title",children:[t.jsx(T,{name:"star",size:14}),t.jsx("strong",{children:a.title??(s?"智能体":"Agents")}),t.jsxs("div",{className:"bt-summary","aria-live":"polite",children:[t.jsxs("span",{children:[u.size,s?" 个智能体":u.size===1?" agent":" agents"]}),A>0&&t.jsxs("span",{style:{color:"var(--mui-blue)"},children:[A,s?" 运行中":" running"]}),[_,f].map((e,h)=>e.length?t.jsxs("button",{type:"button",className:h?"mu-danger":"mu-warn","aria-expanded":(n==null?void 0:n.id)===e[0].node.id,onClick:i=>at(e[0].node,i.currentTarget),children:[e.length," ",k[e[0].node.status].toLowerCase(),t.jsx(T,{name:"chevron-down",size:12})]},h):null),t.jsx("strong",{children:t.jsx("span",{className:j.running?"bt-shimmer":"",children:w(j.cost)})})]})]}),t.jsxs("div",{role:"tree","aria-label":a.title??(s?"智能体":"Agents"),ref:o,className:"bt-board","data-desktop":I,children:[t.jsx("svg",{className:"bt-links","aria-hidden":!0,children:t.jsx(rt,{children:y.filter(e=>e.parent).map(e=>t.jsx(G.g,{initial:m?!1:{opacity:0},animate:{opacity:1},exit:{opacity:0},children:t.jsx(G.path,{"data-from":e.parent,"data-to":e.node.id,"data-across":I&&e.depth===1,pathLength:1,initial:m?!1:{pathLength:0},animate:{pathLength:1},exit:{pathLength:0},transition:{duration:m?0:.42,ease:[.32,.72,.24,1]},opacity:["queued","stopped"].includes(e.node.status)?.42:1})},e.node.id))})}),it(j,0),t.jsx("svg",{className:"bt-links bt-dots","aria-hidden":!0,children:y.map(({node:e,children:h})=>h.length&&!p.includes(e.id)?t.jsx("circle",{"data-fork":e.id,r:"3.25",fill:"var(--mui-panel)"},e.id):null)})]}),n&&V&&V.status===n.status&&t.jsx(Ct,{node:V,anchor:n.anchor,resolve:a.onResolve,zh:s,close:()=>{v(null),n.anchor instanceof HTMLElement&&n.anchor.focus({preventScroll:!0})}},n.id)]})}const St=`
.bt-title,.bt-summary,.bt-head,.bt-bottom,.bt-children{display:flex;gap:8px;align-items:center}
.bt-title,.bt-summary{flex-wrap:wrap}.bt-summary{margin-left:auto;color:var(--sub);font-size:12px;gap:10px}
.bt-title strong{color:var(--mui-text)}.bt-summary button{padding:1px 4px;background:var(--soft)}
.bt-board{margin-top:16px;position:relative}.bt-branch{min-width:0}
.bt-links{position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke:#82bcff;fill:none;stroke-width:1.5;pointer-events:none;z-index:1}
.bt-children{flex-direction:column;align-items:flex-start;gap:12px}.bt-children:not(:empty){padding-top:12px}
.bt-branch[data-wide=true]>.bt-children{flex-direction:row;justify-content:center;gap:8px}.bt-branch[data-wide=true]>.bt-children:not(:empty){padding-top:40px}
.bt-branch[data-wide=true]>.bt-card{margin:auto}
.bt-card{position:relative;padding:10px 10px 8px;transition:box-shadow .2s,opacity .24s;background:var(--mui-panel);box-shadow:var(--elev);border-radius:8px;animation:btRise .36s var(--mu-ease) both}
.bt-card:is([data-status=queued],[data-status=stopped]){opacity:.68}
.bt-card .bt-select{position:absolute;inset:0}
.bt-head{align-items:flex-start;gap:8px;line-height:16px;flex-wrap:wrap}
.bt-label{flex:1;min-width:54px}
.bt-label>*{display:block}.bt-label span,.bt-bottom{color:var(--sub);font-size:11px;line-height:14px}
.bt-head>.mu-icon{margin-top:4px}
.bt-tree .bt-status{position:relative;display:flex;gap:4px;align-items:center;padding:0 5px;font-size:11px;border-radius:4px;line-height:18px;background:var(--soft);margin-left:auto}
.bt-tree .bt-status{font-weight:var(--mui-weight-medium);padding:0 6px 0 4px}
.bt-card[data-status=running] .bt-status{color:var(--mui-blue);background:var(--mui-blue-soft)}
.bt-card[data-status=done] .bt-status{color:var(--mui-green-text);background:var(--mui-green-soft)}
.bt-card[data-status=failed] .bt-status{color:var(--mui-red);background:var(--mui-red-soft)}
.bt-card[data-status=waiting] .bt-status{color:var(--mui-amber);background:var(--mui-amber-soft)}
.bt-task{font-size:12px;line-height:16px;color:var(--mui-muted);margin:4px -2px 3px;padding:2px 2px 3px;overflow-wrap:anywhere;min-height:37px}
.bt-tools{display:inline-flex;vertical-align:top;margin-right:6px}
.bt-tools .mu-icon{width:16px;height:16px;border-radius:4px}
.bt-bottom{gap:3px;height:20px}.bt-bottom span:first-child{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.bt-bottom button{margin-left:auto;position:relative;padding:0 4px 0 6px;gap:2px;border-radius:5px;min-height:20px}
.bt-tools>.mu-icon+.mu-icon{margin-left:-4px}
.mu-live.bt-tree .bt-summary .bt-shimmer,.bt-bottom span.bt-shimmer:first-child{background:var(--amount-shine) 0 0/300% 100%;background-clip:text;color:transparent;animation:muShine 1.1s linear infinite}
.bt-links{stroke:#83c7fe;z-index:auto}.bt-dots{z-index:2}
.bt-summary{min-height:16px;line-height:16px;font-variant-numeric:tabular-nums}
.mu-live.bt-tree .bt-summary strong{color:var(--mui-text)}
.bt-tree .bt-bottom{font-variant-numeric:tabular-nums;line-height:16px;gap:0}.bt-bottom span+span{white-space:pre}
.bt-tree .bt-bottom button{font-weight:var(--mui-weight-medium);line-height:20px}
.bt-tree .bt-head>.mu-icon{margin-top:4px}
.bt-tree .bt-status{line-height:16px;padding-block:1px}
@keyframes btRise{from{opacity:0;transform:translateY(6px) scale(.98)}}
@keyframes btPop{from{opacity:0;transform:translateY(-4px) scale(.98)}}
.bt-summary strong{min-width:44px;text-align:right}
.bt-summary button{background:var(--mui-amber-soft);height:22px;margin-block:-3px;padding:0 4px 0 7px;gap:2px;border-radius:5px;position:relative;font-weight:var(--mui-weight-medium)}
.bt-summary button.mu-danger{background:var(--mui-red-soft)}
.bt-summary button.mu-warn{background:var(--mui-amber-soft)}
.bt-summary button svg,.bt-bottom button svg{transition:transform .2s var(--mu-ease)}
.bt-summary button[aria-expanded=true] svg{transform:rotate(180deg)}
.bt-bottom button[aria-expanded=false] svg{transform:rotate(-90deg)}
.bt-board[data-desktop=false]>.bt-branch>.bt-card:only-child{margin:auto}
.bt-board[data-desktop=true] .bt-task{height:37px;min-height:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.bt-board .bt-card:has(.bt-select:hover){box-shadow:var(--pop)}
.bt-status:hover{filter:brightness(.96)}
.bt-tree .mu-inspector{width:min(300px,100%);display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:6px;overscroll-behavior:contain;font-size:13px;line-height:20px;animation:btPop .2s var(--mu-ease) both}
.bt-tree .mu-inspector .mu-dismiss{display:none}
.bt-decision{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:8px;border-radius:7px}
.bt-tree .mu-head{padding:0;gap:8px;margin-bottom:0;height:20px;line-height:20px}
.bt-tree .mu-head strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bt-tree .mu-head .mu-elide{flex:1}
.bt-alert,.bt-warning{align-self:flex-start;display:grid;place-items:center;border-radius:4px;width:20px;height:18px;flex:none;color:var(--mui-red);background:var(--mui-red-soft)}
.bt-warning{color:var(--mui-amber);background:var(--mui-amber-soft)}
.bt-explain{font-size:12px;line-height:16px;padding-left:28px}
.bt-tree .mu-actions{margin-top:4px;gap:6px}
.bt-tree .mu-actions button:not([data-primary]):not(:hover){background:var(--mui-panel)}
.bt-tree .mu-actions button[data-primary]{box-shadow:none}
@container(max-width:559px){.bt-summary{width:100%;justify-content:flex-end;flex-wrap:wrap;height:auto;gap:6px}.bt-summary strong{min-width:auto}.bt-title{gap:4px}.bt-task{min-height:16px}.bt-tree .bt-board{margin-top:14px}}
`;export{Rt as AgentTree};
