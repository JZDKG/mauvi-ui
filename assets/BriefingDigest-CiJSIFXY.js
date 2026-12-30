import{r as s,a as T,u as V,aw as U,j as i,M as _,L as G,m as k,C as Q,A,o as Z,I as K,b as X}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const J={actionFailed:"Could not complete the request. Please try again.",title:"Briefing digest",decisionsCount:r=>`${r} ${r===1?"decision":"decisions"}`,approvalsCount:r=>`${r} ${r===1?"approval":"approvals"}`,quietHoursChip:r=>`Quiet ${r}`,quietHoursAria:r=>`Quiet hours ${r}`,quotaLabel:"Interrupt quota",quotaValue:(r,o)=>`${r} / ${o} used`,quotaAria:(r,o)=>`Interrupt quota: ${r} of ${o} used`,kindDecision:"Decision",kindApproval:"Approval",kindInfo:"Info",priorityP1:"P1",reversible:"Reversible",irreversible:"One-way",openItemAria:r=>`Open ${r}`,itemsListAria:"Briefing items",proposalsHeading:r=>`Tuning proposals (${r})`,confirmProposal:"Confirm",dismissProposal:"Dismiss",confirmProposalAria:r=>`Confirm proposal: ${r}`,dismissProposalAria:r=>`Dismiss proposal: ${r}`,emptyItems:"Nothing blocked on you — agents are running within policy.",announceItemOpened:r=>`Opened "${r}"`,announceProposalConfirmed:r=>`Confirmed proposal: ${r}`,announceProposalDismissed:r=>`Dismissed proposal: ${r}`},m=[.22,1,.36,1],E={type:"spring",stiffness:460,damping:36,mass:.9};function Y(){return i.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:i.jsx("path",{d:"M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"})})}function ii(){return i.jsx("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:i.jsx("path",{d:"M4 7h10M18 7h2M14 5v4M4 17h4M12 17h8M8 15v4"})})}function ei({kind:r}){return r==="decision"?i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("circle",{cx:"6",cy:"6",r:"2.5"}),i.jsx("circle",{cx:"18",cy:"7",r:"2.5"}),i.jsx("circle",{cx:"18",cy:"17",r:"2.5"}),i.jsx("path",{d:"M8.5 6H12a3 3 0 0 1 3 3v5a3 3 0 0 0 3 3M12 7h3.5"})]}):r==="approval"?i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("path",{d:"M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Z"}),i.jsx("path",{d:"m9 12 2.1 2.1L15.2 10"})]}):i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("circle",{cx:"12",cy:"12",r:"9"}),i.jsx("path",{d:"M12 11v5M12 8h.01"})]})}function ti({items:r,quota:o,quietHours:N,proposals:x=[],onConfirmProposal:C,onDismissProposal:I,onOpenItem:f,labels:P}){const a=s.useMemo(()=>T(J,P),[P]),d=V(),h=s.useId(),[M,z]=s.useState(()=>new Map),v=U(),[g,q]=s.useState(null),[S,R]=s.useState(""),$=s.useRef(new Map),y=s.useRef(new Map),w=s.useRef(null),L=s.useRef(!1);s.useEffect(()=>{const e=new Map(x.map(n=>[n.id,n.text]));z(n=>{const t=new Map([...n].filter(([u,l])=>e.get(u)===l));return t.size===n.size?n:t})},[x]),s.useEffect(()=>{g&&!r.some(e=>e.id===g)&&q(null)},[r,g]);const B=s.useMemo(()=>{let e=0,n=0,t=0;for(const u of r)u.kind==="decision"?e+=1:u.kind==="approval"?n+=1:t+=1;return{decisions:e,approvals:n,info:t}},[r]),j=s.useMemo(()=>[...r].sort((e,n)=>e.priority===n.priority?0:e.priority==="p1"?-1:1),[r]),b=s.useMemo(()=>x.filter(e=>M.get(e.id)!==e.text),[x,M]);s.useEffect(()=>{var e,n;if(w.current){const t=w.current;w.current=null,(e=y.current.get(t))==null||e.focus({preventScroll:!0})}else if(L.current){L.current=!1;const t=j[0];t&&((n=$.current.get(t.id))==null||n.focus({preventScroll:!0}))}},[b,j]);const H=e=>e==="decision"?a.kindDecision:e==="approval"?a.kindApproval:a.kindInfo,W=e=>{q(e.id),R(a.announceItemOpened(e.title)),f==null||f(e.id)},F=(e,n)=>{const t=n==="confirm"?C:I;!t||M.get(e.id)===e.text||v.run(()=>t(e.id),()=>{var D;const u=b.findIndex(p=>p.id===e.id),l=(D=y.current.get(e.id))==null?void 0:D.closest(".mui-bd-prop");if(l!=null&&l.contains(document.activeElement)){const p=b.filter(O=>O.id!==e.id);p.length?w.current=p[Math.min(u,p.length-1)].id:L.current=!0}z(p=>new Map(p).set(e.id,e.text)),R(n==="confirm"?a.announceProposalConfirmed(e.text):a.announceProposalDismissed(e.text))})},c=s.useMemo(()=>{if(!o)return null;const e=Number.isFinite(o.used)&&o.used>0?o.used:0,n=Number.isFinite(o.limit)&&o.limit>0?o.limit:1,t=Math.min(n,e),u=o.limit>0?e/n:0,l=u>=.95?"high":u>=.75?"warn":"ok";return{used:Math.round(e),limit:Math.max(0,Math.round(Number.isFinite(o.limit)?o.limit:0)),progressVal:t,progressMax:n,tier:l}},[o]);return i.jsx(_,{reducedMotion:"user",children:i.jsx(G,{id:h,children:i.jsxs(k.section,{className:"mui-anim mui-bd","aria-labelledby":`${h}-title`,initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:d?0:.22,ease:m},children:[i.jsx(Q,{name:"BriefingDigest",css:ri}),i.jsx("span",{className:"mui-bd-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:S}),i.jsxs("div",{className:"mui-bd-head",children:[i.jsxs("div",{className:"mui-bd-head-main",children:[i.jsx("h3",{id:`${h}-title`,className:"mui-bd-title",children:a.title}),i.jsxs("div",{className:"mui-bd-counts",children:[i.jsxs("span",{className:"mui-bd-count decision",children:[i.jsx("i",{className:"mui-bd-dot","aria-hidden":"true"}),i.jsx("span",{children:a.decisionsCount(B.decisions)})]}),i.jsxs("span",{className:"mui-bd-count approval",children:[i.jsx("i",{className:"mui-bd-dot","aria-hidden":"true"}),i.jsx("span",{children:a.approvalsCount(B.approvals)})]})]})]}),N&&i.jsxs("span",{className:"mui-bd-quiet","aria-label":a.quietHoursAria(N),children:[i.jsx(Y,{}),i.jsx("span",{children:a.quietHoursChip(N)})]})]}),c&&i.jsxs("div",{className:"mui-bd-quota",children:[i.jsxs("div",{className:"mui-bd-quota-top",children:[i.jsx("span",{id:`${h}-quota-lbl`,className:"mui-bd-quota-label",children:a.quotaLabel}),i.jsx("span",{className:`mui-bd-quota-val ${c.tier}`,children:a.quotaValue(c.used,c.limit)})]}),i.jsx("progress",{className:`mui-bd-meter ${c.tier}`,value:c.progressVal,max:c.progressMax,"aria-label":a.quotaAria(c.used,c.limit)})]}),j.length===0?i.jsx("div",{className:"mui-bd-empty",children:a.emptyItems}):i.jsx("ul",{className:"mui-bd-list",role:"list","aria-label":a.itemsListAria,children:i.jsx(A,{mode:"popLayout",initial:!1,children:j.map(e=>{const n=g===e.id,t=!!f,u=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:`mui-bd-kind-icon ${e.kind}`,children:i.jsx(ei,{kind:e.kind})}),i.jsxs("span",{className:"mui-bd-item-body",children:[i.jsxs("span",{className:"mui-bd-item-line",children:[e.priority==="p1"&&i.jsx("span",{className:"mui-bd-p1",children:a.priorityP1}),i.jsx("span",{className:"mui-bd-item-title",children:e.title})]}),i.jsxs("span",{className:"mui-bd-item-sub",children:[i.jsx("span",{className:`mui-bd-kind-text ${e.kind}`,children:H(e.kind)}),typeof e.reversible=="boolean"&&i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"mui-bd-sep","aria-hidden":"true",children:"·"}),i.jsx("span",{className:`mui-bd-rev ${e.reversible?"rev":"irrev"}`,children:e.reversible?a.reversible:a.irreversible})]})]})]}),i.jsxs("span",{className:"mui-bd-item-tail",children:[e.age&&i.jsx("span",{className:"mui-bd-age",children:e.age}),t&&i.jsx(Z,{size:13,className:"mui-bd-open-icon"})]})]});return i.jsx(k.li,{layout:d?!1:"position",className:"mui-bd-li",initial:d?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,x:-16,scale:.98},transition:d?{duration:0}:{layout:E,opacity:{duration:.18,ease:m},y:{duration:.18,ease:m},x:{duration:.18,ease:m}},children:t?i.jsx("button",{ref:l=>{l?$.current.set(e.id,l):$.current.delete(e.id)},type:"button",className:`mui-bd-row interactive ${n?"is-selected":""}`,title:a.openItemAria(e.title),onClick:()=>W(e),children:u}):i.jsx("div",{className:"mui-bd-row",children:u})},e.id)})})}),i.jsx(A,{initial:!1,children:b.length>0&&i.jsx(k.div,{className:"mui-bd-proposals-wrap",initial:d?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:d?{opacity:0}:{height:0,opacity:0},transition:{duration:d?0:.22,ease:m},children:i.jsxs("div",{className:"mui-bd-proposals",children:[i.jsxs("div",{className:"mui-bd-prop-head",children:[i.jsx(ii,{}),i.jsx("span",{children:a.proposalsHeading(b.length)})]}),i.jsx("div",{className:"mui-bd-prop-list",children:i.jsx(A,{mode:"popLayout",initial:!1,children:b.map(e=>i.jsxs(k.div,{layout:d?!1:"position",className:"mui-bd-prop",initial:d?{opacity:0}:{opacity:0,y:6},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.96,x:-18},transition:d?{duration:0}:{layout:E,opacity:{duration:.18,ease:m},scale:{duration:.18,ease:m},x:{duration:.2,ease:m}},children:[i.jsx("p",{className:"mui-bd-prop-text",children:e.text}),i.jsxs("div",{className:"mui-bd-prop-actions",children:[i.jsxs("button",{ref:n=>{n?y.current.set(e.id,n):y.current.delete(e.id)},type:"button",className:"mui-bd-btn primary",disabled:v.busy||!C,"aria-label":a.confirmProposalAria(e.text),onClick:()=>F(e,"confirm"),children:[i.jsx(K,{size:12}),i.jsx("span",{children:a.confirmProposal})]}),i.jsxs("button",{type:"button",className:"mui-bd-btn",disabled:v.busy||!I,"aria-label":a.dismissProposalAria(e.text),onClick:()=>F(e,"dismiss"),children:[i.jsx(X,{size:12}),i.jsx("span",{children:a.dismissProposal})]})]})]},e.id))})})]})},"proposals-section")}),v.failed&&i.jsx("p",{className:"mui-action-error",role:"alert",children:a.actionFailed})]})})})}const ri=`
.mui-bd,.mui-bd *{box-sizing:border-box}
.mui-bd{
  container:mui-bd / inline-size;
  --mui-bd-amber-text:var(--mui-amber);
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-bd{--mui-bd-amber-text:var(--mui-amber)}
.mui-bd-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-bd-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:wrap;
  padding:12px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-bd-head-main{
  display:flex;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
  min-width:0;
}
.mui-bd-title{
  margin:0;
  font:650 14px/1.3 var(--mui-font);
  color:var(--mui-text);
  white-space:nowrap;
}
.mui-bd-counts{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex-wrap:wrap;
}
.mui-bd-count{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 8.5px;
  border-radius:999px;
  font:600 11.5px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-count.decision{
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
}
.mui-bd-count.approval{
  background:var(--mui-amber-soft);
  color:var(--mui-bd-amber-text);
}
.mui-bd-dot{
  width:5.5px;
  height:5.5px;
  border-radius:50%;
  background:currentColor;
  flex:none;
}
.mui-bd-quiet{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:24px;
  padding:0 9.5px;
  border:1px solid var(--mui-border);
  border-radius:999px;
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:550 11.5px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}

.mui-bd-quota{
  display:grid;
  gap:6px;
  padding:10px 16px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bd-quota-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-size:12px;
}
.mui-bd-quota-label{
  color:var(--mui-muted);
  font-weight:520;
}
.mui-bd-quota-val{
  font:600 11.5px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-bd-quota-val.warn{color:var(--mui-bd-amber-text)}
.mui-bd-quota-val.high{color:var(--mui-red)}

.mui-bd-meter{
  --mui-bd-fill:var(--mui-blue);
  --mui-bd-radius:999px;
  display:block;
  width:100%;
  height:6px;
  appearance:none;
  border:0 solid;
  border-radius:var(--mui-bd-radius);
  background:var(--mui-surface-2);
  overflow:clip;
}
.mui-bd-meter.warn{--mui-bd-fill:var(--mui-amber)}
.mui-bd-meter.high{--mui-bd-fill:var(--mui-red)}
.mui-bd-meter::-webkit-progress-bar{background:transparent}
.mui-bd-meter::-webkit-progress-value{
  background:var(--mui-bd-fill);
  border-radius:var(--mui-bd-radius);
  transition:inline-size .28s cubic-bezier(.22,1,.36,1),background-color .2s ease-out;
}
.mui-bd-meter::-moz-progress-bar{
  background:var(--mui-bd-fill);
  border-radius:var(--mui-bd-radius);
  transition:inline-size .28s cubic-bezier(.22,1,.36,1),background-color .2s ease-out;
}

.mui-bd-empty{
  padding:26px 16px;
  text-align:center;
  color:var(--mui-muted);
  font-size:13px;
}
.mui-bd-list{
  position:relative;
  list-style:none;
  margin:0;
  padding:6px 8px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-bd-li{min-width:0}
.mui-bd-row{
  display:flex;
  align-items:center;
  gap:10px;
  width:100%;
  padding:8px 10px;
  border:1px solid transparent;
  border-radius:10px;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
}
.mui-bd-row.interactive{
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .14s ease-out;
}
.mui-bd-row.interactive:hover{
  background:var(--mui-surface);
}
.mui-bd-row.interactive:active{
  transform:scale(.992);
}
.mui-bd-row.interactive.is-selected{
  background:var(--mui-surface);
  border-color:var(--mui-border);
}
.mui-bd-row.interactive:focus-visible,
.mui-bd-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}
.mui-bd-row.interactive:focus-visible{outline-offset:-2px}

.mui-bd-kind-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  flex:none;
}
.mui-bd-kind-icon.decision{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-bd-kind-icon.approval{background:var(--mui-amber-soft);color:var(--mui-bd-amber-text)}
.mui-bd-kind-icon.info{background:var(--mui-blue-soft);color:var(--mui-blue)}

.mui-bd-item-body{
  display:flex;
  flex-direction:column;
  gap:2px;
  flex:1;
  min-width:0;
}
.mui-bd-item-line{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
}
.mui-bd-p1{
  flex:none;
  display:inline-flex;
  align-items:center;
  height:18px;
  padding:0 6px;
  border-radius:5px;
  background:var(--mui-red-soft);
  color:var(--mui-red);
  font:700 10.5px/1 var(--mui-mono);
  letter-spacing:.02em;
}
.mui-bd-item-title{
  min-width:0;
  font-weight:560;
  font-size:13.5px;
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-bd-item-sub{
  display:inline-flex;
  align-items:center;
  gap:5px;
  font-size:11.5px;
  color:var(--mui-muted);
}
.mui-bd-kind-text{font-weight:520}
.mui-bd-sep{color:var(--mui-faint)}
.mui-bd-rev.rev{color:var(--mui-green-text)}
.mui-bd-rev.irrev{color:var(--mui-bd-amber-text)}

.mui-bd-item-tail{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-bd-age{
  font-size:11.5px;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-open-icon{
  color:var(--mui-faint);
  transition:transform .15s ease-out,color .15s ease-out;
}
.mui-bd-row.interactive:hover .mui-bd-open-icon{
  color:var(--mui-text);
  transform:translate(1px,-1px);
}

.mui-bd-proposals-wrap{overflow:hidden}
.mui-bd-proposals{
  padding:10px 12px 12px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bd-prop-head{
  display:flex;
  align-items:center;
  gap:6px;
  padding:0 4px 8px;
  color:var(--mui-muted);
  font:600 11.5px/1.2 var(--mui-font);
}
.mui-bd-prop-list{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-bd-prop{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:wrap;
  padding:9px 11px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-panel);
}
.mui-bd-prop-text{
  margin:0;
  flex:1 1 200px;
  min-width:0;
  font-size:12.5px;
  line-height:1.45;
  color:var(--mui-text);
}
.mui-bd-prop-actions{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-bd-btn{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .14s ease-out,opacity .15s ease-out;
}
.mui-bd-btn:hover{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-bd-btn:active{transform:scale(.97)}
.mui-bd-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-bd-btn.primary:hover{
  background:var(--mui-primary);
  opacity:.88;
}

@container mui-bd (max-width:380px){
  .mui-bd-item-line{align-items:flex-start}
  .mui-bd-item-title{white-space:normal;overflow-wrap:anywhere}
  .mui-bd-row{padding-inline:9px;gap:7px}
  .mui-bd-item-tail{gap:4px}
  .mui-bd-prop-actions{flex-wrap:wrap}
}
@media (prefers-reduced-motion: reduce){
  .mui-bd-meter::-webkit-progress-value,
  .mui-bd-meter::-moz-progress-bar,
  .mui-bd-row.interactive,
  .mui-bd-open-icon,
  .mui-bd-btn{transition:none}
}
`;export{ti as BriefingDigest};
