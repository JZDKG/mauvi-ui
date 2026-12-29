import{r as l,a as U,u as q,j as t,L as G,m as N,C as K,g as J,h as Q,A as Y}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const V={columnCountAria:a=>`${a} ${a===1?"task":"tasks"}`,highPriority:"High priority",cardAria:({title:a,agent:s,highPriority:g,column:x,movable:u})=>`${a}, ${s}${g?", high priority":""}, column: ${x}${u?", use Left and Right arrow keys to move across columns":""}`,moveToTitle:a=>`Move to "${a}"`,moveToAria:(a,s)=>`Move "${a}" to "${s}"`,atFirstColumnAria:a=>`Already in first column "${a}"`,atLastColumnAria:a=>`Already in last column "${a}"`,dropHereActive:"Release to drop here",dropHereIdle:"Drop here",movedAnnouncement:(a,s)=>`Moved "${a}" to "${s}"`},W=[{id:"queued",label:"Queued"},{id:"running",label:"Running"},{id:"approval",label:"Needs approval"},{id:"done",label:"Done"}],X=[],Z={queued:"var(--mui-faint)",running:"var(--mui-blue)",approval:"var(--mui-amber)",done:"var(--mui-green)"},L=[.22,1,.36,1],ee={type:"spring",stiffness:460,damping:36,mass:.9},ae=a=>typeof a=="number"?Number.isFinite(a)?`$${a.toFixed(2)}`:"—":a,re=a=>a.id==="approval"||/approval/i.test(a.label)||a.label.includes("待审批"),M=a=>JSON.stringify(a.map(s=>[s.id,s.title,s.agent,s.columnId,s.elapsedLabel,s.cost,s.priority]));function ne({columns:a=W,cards:s=X,onMove:g,labels:x}){const u=l.useMemo(()=>U(V,x),[x]),R=l.useId(),b=q(),[f,S]=l.useState(s),[h,$]=l.useState(null),[D,y]=l.useState(null),[F,T]=l.useState(""),I=l.useRef(M(s)),w=l.useRef(new Map),A=l.useRef(new Map),j=l.useRef(new Map),C=l.useRef(null),E=l.useRef(""),v=l.useRef(null);l.useEffect(()=>()=>{v.current!=null&&cancelAnimationFrame(v.current)},[]),l.useEffect(()=>{const e=M(s);e!==I.current&&(I.current=e,S(s))},[s]),l.useEffect(()=>{var d,p;const e=C.current;if(!e)return;if(C.current=null,e.target==="card"){(d=w.current.get(e.cardId))==null||d.focus({preventScroll:!0});return}const i=e.target==="prev"?A.current.get(e.cardId):j.current.get(e.cardId),n=e.target==="prev"?j.current.get(e.cardId):A.current.get(e.cardId);i&&!i.disabled?i.focus({preventScroll:!0}):n&&!n.disabled?n.focus({preventScroll:!0}):(p=w.current.get(e.cardId))==null||p.focus({preventScroll:!0})},[f]);const z=l.useMemo(()=>{var i;const e=new Map;for(const n of a)e.set(n.id,[]);for(const n of f)(i=e.get(n.columnId))==null||i.push(n);return e},[f,a]),P=e=>{let i=e;i===E.current&&(i+=" "),E.current=i,v.current!=null&&cancelAnimationFrame(v.current),T(""),v.current=requestAnimationFrame(()=>T(i))},k=(e,i,n)=>{const d=f.find(m=>m.id===e);if(!d||d.columnId===i)return;const p=d.columnId;n&&(C.current={cardId:e,target:n});const c=a.find(m=>m.id===i);P(u.movedAnnouncement(d.title,(c==null?void 0:c.label)??i)),S(m=>[...m.filter(r=>r.id!==e),{...d,columnId:i}]),g==null||g(e,p,i)},O=(e,i)=>{$(i),e.dataTransfer.setData("text/plain",i),e.dataTransfer.effectAllowed="move"},B=(e,i)=>{e.preventDefault();const n=h||e.dataTransfer.getData("text/plain");y(null),$(null),n&&k(n,i)},H=(e,i)=>{if(e.target!==e.currentTarget||e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;const n=a.findIndex(p=>p.id===i.columnId);if(n<0)return;const d=e.key==="ArrowLeft"?n-1:n+1;d<0||d>=a.length||(e.preventDefault(),k(i.id,a[d].id,"card"))};return t.jsx(G,{id:R,children:t.jsxs(N.div,{className:"mui-anim mui-ab",initial:b?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:b?{duration:0}:{duration:.22,ease:L},children:[t.jsx(K,{name:"AgentBoard",css:ie}),a.map((e,i)=>{const n=z.get(e.id)??[],d=re(e),p=`${R}-col-${i}`,c=i>0?a[i-1]:null,m=i<a.length-1?a[i+1]:null;return t.jsxs("div",{role:"group",className:`mui-ab-col ${D===e.id?"over":""}`,"aria-labelledby":p,"data-column":e.id,onDragOver:r=>{if(!h)return;r.preventDefault(),r.dataTransfer.dropEffect="move";const o=f.find(_=>_.id===h);o&&o.columnId!==e.id&&y(e.id)},onDragLeave:r=>{const o=r.relatedTarget;(!(o instanceof Node)||!r.currentTarget.contains(o))&&y(null)},onDrop:r=>B(r,e.id),children:[t.jsxs("header",{className:"mui-ab-col-head",children:[t.jsx("span",{className:`mui-ab-col-dot ${e.id==="running"?"pulse":""}`,style:{background:Z[e.id]??"var(--mui-faint)"},"aria-hidden":"true"}),t.jsx("span",{id:p,className:"mui-ab-col-label",children:e.label}),t.jsx(N.span,{className:"mui-ab-count","aria-label":u.columnCountAria(n.length),initial:b?!1:{opacity:.6,scale:.86},animate:{opacity:1,scale:1},transition:b?{duration:0}:{duration:.18,ease:L},children:n.length},n.length)]}),t.jsxs("div",{className:"mui-ab-cards",children:[n.map(r=>t.jsx(N.div,{className:"mui-ab-card-slot",layoutId:`${R}-card-${r.id}`,layout:b?!1:"position",transition:b?{duration:0}:ee,children:t.jsxs("article",{ref:o=>{o?w.current.set(r.id,o):w.current.delete(r.id)},className:`mui-ab-card ${d?"approval":""} ${h===r.id?"dragging":""}`,tabIndex:0,draggable:!0,"aria-label":u.cardAria({title:r.title,agent:r.agent,highPriority:r.priority==="high",column:e.label,movable:a.length>1}),onKeyDown:o=>H(o,r),onDragStart:o=>O(o,r.id),onDragEnd:()=>{$(null),y(null)},children:[t.jsxs("div",{className:"mui-ab-card-title",children:[r.priority==="high"&&t.jsx("span",{className:"mui-ab-priority",role:"img",title:u.highPriority,"aria-label":u.highPriority}),t.jsx("span",{className:"mui-ab-card-title-text",children:r.title})]}),t.jsxs("div",{className:"mui-ab-agent-row",children:[t.jsx("span",{className:"mui-ab-agent",children:r.agent}),a.length>1&&t.jsxs("div",{className:"mui-ab-move-btns",children:[t.jsx("button",{ref:o=>{o?A.current.set(r.id,o):A.current.delete(r.id)},type:"button",className:"mui-ab-move-btn",disabled:!c,draggable:!1,"aria-label":c?u.moveToAria(r.title,c.label):u.atFirstColumnAria(e.label),title:c?u.moveToTitle(c.label):void 0,onMouseDown:o=>o.stopPropagation(),onClick:o=>{o.stopPropagation(),c&&k(r.id,c.id,"prev")},children:t.jsx(J,{size:13})}),t.jsx("button",{ref:o=>{o?j.current.set(r.id,o):j.current.delete(r.id)},type:"button",className:"mui-ab-move-btn",disabled:!m,draggable:!1,"aria-label":m?u.moveToAria(r.title,m.label):u.atLastColumnAria(e.label),title:m?u.moveToTitle(m.label):void 0,onMouseDown:o=>o.stopPropagation(),onClick:o=>{o.stopPropagation(),m&&k(r.id,m.id,"next")},children:t.jsx(Q,{size:13})})]})]}),(r.elapsedLabel!==void 0||r.cost!==void 0)&&t.jsxs("div",{className:"mui-ab-meta",children:[t.jsx("span",{children:r.elapsedLabel??""}),r.cost!==void 0&&t.jsx("span",{className:"mui-ab-cost",children:ae(r.cost)})]})]})},r.id)),t.jsx(Y,{initial:!1,children:n.length===0&&t.jsx(N.div,{className:`mui-ab-empty ${D===e.id?"over":""}`,initial:b?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:b?{opacity:0}:{opacity:0},transition:b?{duration:.1}:{duration:.18,ease:L},children:D===e.id?u.dropHereActive:u.dropHereIdle},"empty")})]})]},e.id)}),t.jsx("div",{className:"mui-ab-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:F})]})})}const ie=`
.mui-ab,.mui-ab *{box-sizing:border-box}
.mui-ab{
  --mui-ab-col-bg:var(--mui-surface);
  --mui-ab-card-bg:var(--mui-panel);
  --mui-ab-amber-border:color-mix(in srgb,var(--mui-amber) 36%,transparent);
  display:flex;
  gap:10px;
  overflow-x:auto;
  padding:4px 4px 6px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
[data-theme="dark"] .mui-ab{
  --mui-ab-col-bg:var(--mui-surface);
  --mui-ab-card-bg:var(--mui-surface-2);
  --mui-ab-amber-border:color-mix(in srgb,var(--mui-amber) 42%,transparent);
}
.mui-ab::-webkit-scrollbar{height:6px}
.mui-ab::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-ab-col{
  flex:1 0 176px;
  min-width:176px;
  padding:9px;
  border:1px solid var(--mui-border);
  border-radius:14px;
  background:var(--mui-ab-col-bg);
  transition:border-color .16s ease-out,background-color .16s ease-out;
}
.mui-ab-col.over{
  border-style:dashed;
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}
.mui-ab-col-head{display:flex;align-items:center;gap:6px;padding:1px 3px 9px}
.mui-ab-col-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ab-col-dot.pulse{animation:mui-ab-pulse 1.8s ease-out infinite}
@keyframes mui-ab-pulse{
  0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  70%{box-shadow:0 0 0 6px transparent}
  100%{box-shadow:0 0 0 0 transparent}
}
.mui-ab-col-label{
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-size:12.5px;
  font-weight:600;
  color:var(--mui-text);
}
.mui-ab-count{
  flex:none;
  margin-left:auto;
  min-width:20px;
  height:19px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0 6px;
  border-radius:99px;
  background:var(--mui-panel);
  border:1px solid var(--mui-border);
  font-family:var(--mui-mono);
  font-size:11px;
  font-weight:600;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-ab-cards{display:flex;flex-direction:column;gap:8px;min-height:54px}
.mui-ab-card-slot{min-width:0}
.mui-ab-card{
  padding:10px 10px 9px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-ab-card-bg);
  box-shadow:var(--mui-shadow-sm);
  cursor:grab;
  transition:border-color .15s ease-out,background-color .15s ease-out,opacity .15s ease-out,transform .15s ease-out;
}
.mui-ab-card:hover{border-color:var(--mui-border-strong)}
.mui-ab-card:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ab-card:active:not(.dragging){cursor:grabbing;transform:scale(.97)}
.mui-ab-card.dragging{opacity:.42;cursor:grabbing}
.mui-ab-card.approval{
  border-color:var(--mui-ab-amber-border);
  border-left:3px solid var(--mui-amber);
  background:var(--mui-amber-soft);
}
.mui-ab-card.approval:hover{
  border-color:var(--mui-amber);
  border-left-color:var(--mui-amber);
}
.mui-ab-card-title{display:flex;align-items:flex-start;gap:6px;font-size:13px;font-weight:600;line-height:1.4}
.mui-ab-card-title-text{min-width:0;overflow-wrap:anywhere}
.mui-ab-priority{width:7px;height:7px;margin-top:5px;border-radius:50%;background:var(--mui-red);flex:none}
.mui-ab-agent-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
  margin-top:5px;
}
.mui-ab-agent{
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ab-move-btns{display:inline-flex;align-items:center;gap:2px;flex:none}
.mui-ab-move-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:24px;
  min-height:24px;
  padding:0;
  border:1px solid transparent;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  opacity:.6;
  transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out,opacity .15s ease-out,transform .15s ease-out;
}
.mui-ab-card:hover .mui-ab-move-btn:not(:disabled),
.mui-ab-card:focus-within .mui-ab-move-btn:not(:disabled){opacity:1}
.mui-ab-move-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border);
  color:var(--mui-text);
  opacity:1;
}
.mui-ab-move-btn:active:not(:disabled){transform:scale(.97)}
.mui-ab-move-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px;opacity:1}
.mui-ab-move-btn:disabled{opacity:.24;cursor:not-allowed}
.mui-ab-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-top:7px;
  padding-top:6px;
  border-top:1px solid color-mix(in srgb,var(--mui-border) 72%,transparent);
  font-family:var(--mui-mono);
  font-size:11.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-ab-cost{margin-left:auto}
.mui-ab-empty{
  padding:14px 8px;
  border:1px dashed var(--mui-border-strong);
  border-radius:10px;
  color:var(--mui-muted);
  font-size:12px;
  text-align:center;
  transition:border-color .15s ease-out,color .15s ease-out,background-color .15s ease-out;
}
.mui-ab-empty.over{
  border-color:var(--mui-blue);
  color:var(--mui-blue);
  background:color-mix(in srgb,var(--mui-panel) 60%,transparent);
}
.mui-ab-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-ab-col-dot.pulse{animation:none!important}
  .mui-ab-card,.mui-ab-move-btn{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out,opacity .15s ease-out!important}
  .mui-ab-card:active:not(.dragging),.mui-ab-move-btn:active:not(:disabled){transform:none}
}
`;export{ne as AgentBoard};
