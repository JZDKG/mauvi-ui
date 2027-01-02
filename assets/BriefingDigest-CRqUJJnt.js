import{r as o,d as _,e as G,u as Q,s as Z,j as i,M as K,L as X,m as N,g as T,C as J,A as C,D as Y,h as ii,o as S,i as ei,q as ri}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const ai={...G,actionFailed:"Could not complete the request. Please try again.",title:"Briefing digest",decisionsCount:r=>`${r} ${r===1?"decision":"decisions"}`,approvalsCount:r=>`${r} ${r===1?"approval":"approvals"}`,quietHoursChip:r=>`Quiet ${r}`,quietHoursAria:r=>`Quiet hours ${r}`,quotaLabel:"Interrupt quota",quotaValue:(r,s)=>`${r} / ${s} used`,quotaAria:(r,s)=>`Interrupt quota: ${r} of ${s} used`,kindDecision:"Decision",kindApproval:"Approval",kindInfo:"Info",priorityP1:"P1",reversible:"Reversible",irreversible:"One-way",openItemAria:r=>`Open ${r}`,itemsListAria:"Briefing items",proposalsHeading:r=>`Tuning proposals (${r})`,confirmProposal:"Confirm",dismissProposal:"Dismiss",confirmProposalAria:r=>`Confirm proposal: ${r}`,dismissProposalAria:r=>`Dismiss proposal: ${r}`,emptyItems:"Nothing blocked on you — agents are running within policy.",announceItemOpened:r=>`Opened "${r}"`,announceProposalConfirmed:r=>`Confirmed proposal: ${r}`,announceProposalDismissed:r=>`Dismissed proposal: ${r}`},c=T.ease.out,H=T.spring.snappy;function ni(){return i.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:i.jsx("path",{d:"M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"})})}function ti(){return i.jsx("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:i.jsx("path",{d:"M4 7h10M18 7h2M14 5v4M4 17h4M12 17h8M8 15v4"})})}function oi({kind:r}){return r==="decision"?i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("circle",{cx:"6",cy:"6",r:"2.5"}),i.jsx("circle",{cx:"18",cy:"7",r:"2.5"}),i.jsx("circle",{cx:"18",cy:"17",r:"2.5"}),i.jsx("path",{d:"M8.5 6H12a3 3 0 0 1 3 3v5a3 3 0 0 0 3 3M12 7h3.5"})]}):r==="approval"?i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("path",{d:"M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Z"}),i.jsx("path",{d:"m9 12 2.1 2.1L15.2 10"})]}):i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("circle",{cx:"12",cy:"12",r:"9"}),i.jsx("path",{d:"M12 11v5M12 8h.01"})]})}function li({items:r,quota:s,quietHours:M,proposals:f=[],onConfirmProposal:I,onDismissProposal:P,onOpenItem:g,labels:z}){const a=o.useMemo(()=>_(ai,z),[z]),d=Q(),v=o.useId(),[L,q]=o.useState(()=>new Map),h=Z(f,e=>e.text),[w,R]=o.useState(null),[W,B]=o.useState(""),$=o.useRef(new Map),y=o.useRef(new Map),j=o.useRef(null),A=o.useRef(!1);o.useEffect(()=>{const e=new Map(f.map(n=>[n.id,n.text]));q(n=>{const t=new Map([...n].filter(([u,m])=>e.get(u)===m));return t.size===n.size?n:t})},[f]),o.useEffect(()=>{w&&!r.some(e=>e.id===w)&&R(null)},[r,w]);const D=o.useMemo(()=>{let e=0,n=0,t=0;for(const u of r)u.kind==="decision"?e+=1:u.kind==="approval"?n+=1:t+=1;return{decisions:e,approvals:n,info:t}},[r]),k=o.useMemo(()=>[...r].sort((e,n)=>e.priority===n.priority?0:e.priority==="p1"?-1:1),[r]),b=o.useMemo(()=>f.filter(e=>L.get(e.id)!==e.text),[f,L]);o.useEffect(()=>{var e,n;if(j.current){const t=j.current;j.current=null,(e=y.current.get(t))==null||e.focus({preventScroll:!0})}else if(A.current){A.current=!1;const t=k[0];t&&((n=$.current.get(t.id))==null||n.focus({preventScroll:!0}))}},[b,k]);const O=e=>e==="decision"?a.kindDecision:e==="approval"?a.kindApproval:a.kindInfo,V=e=>{R(e.id),B(a.announceItemOpened(e.title)),g==null||g(e.id)},E=(e,n)=>{const t=n==="confirm"?I:P;!t||L.get(e.id)===e.text||h.run(e,()=>t(e.id),u=>{var F;if(!u)return;const m=b.findIndex(p=>p.id===e.id),x=(F=y.current.get(e.id))==null?void 0:F.closest(".mui-bd-prop");if(x!=null&&x.contains(document.activeElement)){const p=b.filter(U=>U.id!==e.id);p.length?j.current=p[Math.min(m,p.length-1)].id:A.current=!0}q(p=>new Map(p).set(e.id,e.text)),B(n==="confirm"?a.announceProposalConfirmed(e.text):a.announceProposalDismissed(e.text))})},l=o.useMemo(()=>{if(!s)return null;const e=Number.isFinite(s.used)&&s.used>0?s.used:0,n=Number.isFinite(s.limit)&&s.limit>0?s.limit:1,t=Math.min(n,e),u=s.limit>0?e/n:0,m=u>=.95?"high":u>=.75?"warn":"ok";return{used:Math.round(e),limit:Math.max(0,Math.round(Number.isFinite(s.limit)?s.limit:0)),progressVal:t,progressMax:n,tier:m}},[s]);return i.jsx(K,{reducedMotion:"user",children:i.jsx(X,{id:v,children:i.jsxs(N.section,{className:"mui-anim mui-bd","aria-labelledby":`${v}-title`,initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:d?0:.22,ease:c},children:[i.jsx(J,{name:"BriefingDigest",css:si}),i.jsx("span",{className:"mui-bd-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:W}),i.jsxs("div",{className:"mui-bd-head",children:[i.jsxs("div",{className:"mui-bd-head-main",children:[i.jsx("h3",{id:`${v}-title`,className:"mui-bd-title",children:a.title}),i.jsxs("div",{className:"mui-bd-counts",children:[i.jsxs("span",{className:"mui-bd-count decision",children:[i.jsx("i",{className:"mui-bd-dot","aria-hidden":"true"}),i.jsx("span",{children:a.decisionsCount(D.decisions)})]}),i.jsxs("span",{className:"mui-bd-count approval",children:[i.jsx("i",{className:"mui-bd-dot","aria-hidden":"true"}),i.jsx("span",{children:a.approvalsCount(D.approvals)})]})]})]}),M&&i.jsxs("span",{className:"mui-bd-quiet","aria-label":a.quietHoursAria(M),children:[i.jsx(ni,{}),i.jsx("span",{children:a.quietHoursChip(M)})]})]}),l&&i.jsxs("div",{className:"mui-bd-quota",children:[i.jsxs("div",{className:"mui-bd-quota-top",children:[i.jsx("span",{id:`${v}-quota-lbl`,className:"mui-bd-quota-label",children:a.quotaLabel}),i.jsx("span",{className:`mui-bd-quota-val ${l.tier}`,children:a.quotaValue(l.used,l.limit)})]}),i.jsx("progress",{className:`mui-bd-meter ${l.tier}`,value:l.progressVal,max:l.progressMax,"aria-label":a.quotaAria(l.used,l.limit)})]}),k.length===0?i.jsx("div",{className:"mui-bd-empty",children:a.emptyItems}):i.jsx("ul",{className:"mui-bd-list",role:"list","aria-label":a.itemsListAria,children:i.jsx(C,{mode:"popLayout",initial:!1,children:k.map(e=>{const n=w===e.id,t=!!g,u=!!(e.age||t),m=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:`mui-bd-kind-icon ${e.kind}`,children:i.jsx(oi,{kind:e.kind})}),e.priority==="p1"&&i.jsx("span",{className:"mui-bd-p1",children:a.priorityP1}),i.jsx("span",{className:"mui-bd-item-title",children:e.title}),i.jsxs("span",{className:"mui-bd-item-sub",children:[i.jsx("span",{className:`mui-bd-kind-text ${e.kind}`,children:O(e.kind)}),typeof e.reversible=="boolean"&&i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"mui-bd-sep","aria-hidden":"true",children:"·"}),i.jsx("span",{className:`mui-bd-rev ${e.reversible?"rev":"irrev"}`,children:e.reversible?a.reversible:a.irreversible})]})]}),u&&i.jsxs("span",{className:"mui-bd-item-tail",children:[e.age&&i.jsx("span",{className:"mui-bd-age",children:e.age}),t&&i.jsx(Y,{size:13,className:"mui-bd-open-icon"})]})]});return i.jsx(N.li,{layout:d?!1:"position",className:"mui-bd-li",initial:d?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,x:-16,scale:.98},transition:d?{duration:0}:{layout:H,opacity:{duration:.18,ease:c},y:{duration:.18,ease:c},x:{duration:.18,ease:c}},children:t?i.jsx("button",{ref:x=>{x?$.current.set(e.id,x):$.current.delete(e.id)},type:"button",className:`mui-bd-row interactive ${n?"is-selected":""}`,title:a.openItemAria(e.title),onClick:()=>V(e),children:m}):i.jsx("div",{className:"mui-bd-row",children:m})},e.id)})})}),i.jsx(C,{initial:!1,children:b.length>0&&i.jsx(N.div,{className:"mui-bd-proposals-wrap",initial:d?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:d?{opacity:0}:{height:0,opacity:0},transition:{duration:d?0:.22,ease:c},children:i.jsxs("div",{className:"mui-bd-proposals",children:[i.jsxs("div",{className:"mui-bd-prop-head",children:[i.jsx(ti,{}),i.jsx("span",{children:a.proposalsHeading(b.length)})]}),i.jsx("div",{className:"mui-bd-prop-list",children:i.jsx(C,{mode:"popLayout",initial:!1,children:b.map(e=>i.jsxs(N.div,{layout:d?!1:"position",className:"mui-bd-prop",initial:d?{opacity:0}:{opacity:0,y:6},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.96,x:-18},transition:d?{duration:0}:{layout:H,opacity:{duration:.18,ease:c},scale:{duration:.18,ease:c},x:{duration:.2,ease:c}},children:[i.jsx("p",{className:"mui-bd-prop-text",children:e.text}),i.jsxs("div",{className:"mui-bd-prop-actions",children:[i.jsxs("button",{ref:n=>{n?y.current.set(e.id,n):y.current.delete(e.id)},type:"button",className:"mui-bd-btn primary",disabled:!I,...S(h.of(e)),"aria-label":a.confirmProposalAria(e.text),onClick:()=>E(e,"confirm"),children:[i.jsx(ii,{size:12}),i.jsx("span",{children:a.confirmProposal})]}),i.jsxs("button",{type:"button",className:"mui-bd-btn",disabled:!P,...S(h.of(e)),"aria-label":a.dismissProposalAria(e.text),onClick:()=>E(e,"dismiss"),children:[i.jsx(ei,{size:12}),i.jsx("span",{children:a.dismissProposal})]})]}),i.jsx(ri,{flush:!0,state:h.of(e),labels:a})]},e.id))})})]})},"proposals-section")})]})})})}const si=`
.mui-bd,.mui-bd *{box-sizing:border-box}
.mui-bd{
  
  position:relative;
  width:100%;
  container:mui-bd / inline-size;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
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
  font:var(--mui-weight-strong) 14px/1.3 var(--mui-font);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-count.decision{
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
}
.mui-bd-count.approval{
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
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
  font-weight:var(--mui-weight-medium);
}
.mui-bd-quota-val{
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-bd-quota-val.warn{color:var(--mui-amber)}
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
  transition:inline-size var(--mui-dur-slow) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bd-meter::-moz-progress-bar{
  background:var(--mui-bd-fill);
  border-radius:var(--mui-bd-radius);
  transition:inline-size var(--mui-dur-slow) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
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
  padding:6px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-bd-li{min-width:0}
.mui-bd-row{
  display:grid;
  grid-template-columns:38px max-content minmax(0,1fr) max-content;
  column-gap:0;
  row-gap:2px;
  align-items:center;
  width:100%;
  margin:0;
  padding:9px;
  border:1px solid transparent;
  border-radius:10px;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
  appearance:none;
}
.mui-bd-row.interactive{
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-bd-row.interactive:focus-visible{outline-offset:-2px}

.mui-bd-kind-icon{
  grid-column:1;
  grid-row:1 / span 2;
  align-self:start;
  justify-self:start;
  margin-top:4px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  flex:none;
}
.mui-bd-kind-icon.decision{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-bd-kind-icon.approval{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-bd-kind-icon.info{background:var(--mui-blue-soft);color:var(--mui-blue)}

.mui-bd-p1{
  grid-column:2;
  grid-row:1;
  align-self:start;
  margin:1px 6px 0 0;
  display:inline-flex;
  align-items:center;
  height:18px;
  padding:0 6px;
  border-radius:5px;
  background:var(--mui-red-soft);
  color:var(--mui-red);
  font:var(--mui-weight-strong) 12px/1 var(--mui-mono);
  letter-spacing:.02em;
  white-space:nowrap;
}
.mui-bd-item-title{
  grid-column:3;
  grid-row:1;
  min-width:0;
  font-weight:var(--mui-weight-medium);
  font-size:13.5px;
  line-height:1.4;
  color:var(--mui-text);
  white-space:normal;
  overflow-wrap:break-word;
}
.mui-bd-item-sub{
  grid-column:2 / 4;
  grid-row:2;
  min-width:0;
  display:inline-flex;
  align-items:center;
  flex-wrap:wrap;
  gap:2px 5px;
  font-size:11.5px;
  line-height:1.35;
  color:var(--mui-muted);
}
.mui-bd-kind-text{font-weight:var(--mui-weight-medium)}
.mui-bd-sep{color:var(--mui-faint)}
.mui-bd-rev.rev{color:var(--mui-green-text)}
.mui-bd-rev.irrev{color:var(--mui-amber)}

.mui-bd-item-tail{
  grid-column:4;
  grid-row:1 / span 2;
  align-self:center;
  justify-self:end;
  margin-left:10px;
  display:inline-flex;
  align-items:center;
  gap:6px;
  white-space:nowrap;
}
.mui-bd-age{
  font-size:11.5px;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-open-icon{
  flex:none;
  color:var(--mui-faint);
  transition:transform var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bd-row.interactive:hover .mui-bd-open-icon{
  color:var(--mui-text);
  transform:translate(1px,-1px);
}

.mui-bd-proposals-wrap{overflow:hidden}
.mui-bd-proposals{
  padding:10px 16px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bd-prop-head{
  display:flex;
  align-items:center;
  gap:6px;
  padding:0 0 8px;
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1.2 var(--mui-font);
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
  overflow-wrap:break-word;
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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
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

@container mui-bd (max-width: 479.98px){
  .mui-bd-row{
    row-gap:4px;
    padding:10px 9px;
  }
  .mui-bd-kind-icon{
    margin-top:1px;
  }
  .mui-bd-item-title{
    grid-column:2 / 5;
    grid-row:1;
  }
  .mui-bd-p1{
    grid-column:2;
    grid-row:2;
    align-self:center;
    margin:0 6px 0 0;
  }
  .mui-bd-item-sub{
    grid-column:3;
    grid-row:2;
  }
  .mui-bd-item-tail{
    grid-column:4;
    grid-row:2;
    margin-left:8px;
  }
}

@media (prefers-reduced-motion: reduce){
  .mui-bd-meter::-webkit-progress-value,
  .mui-bd-meter::-moz-progress-bar,
  .mui-bd-row.interactive,
  .mui-bd-open-icon,
  .mui-bd-btn{transition:none}
}
`;export{li as BriefingDigest};
