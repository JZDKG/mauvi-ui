import{r as u,c as q,u as G,j as t,L as K,m as R,e as v,C as J,n as Q,I as Y,A as V}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const W={columnCountAria:a=>`${a} ${a===1?"task":"tasks"}`,highPriority:"High priority",cardAria:({title:a,agent:s,highPriority:f,column:h,movable:l})=>`${a}, ${s}${f?", high priority":""}, column: ${h}${l?", use Left and Right arrow keys to move across columns":""}`,moveToTitle:a=>`Move to "${a}"`,moveToAria:(a,s)=>`Move "${a}" to "${s}"`,atFirstColumnAria:a=>`Already in first column "${a}"`,atLastColumnAria:a=>`Already in last column "${a}"`,dropHereActive:"Release to drop here",dropHereIdle:"Drop here",movedAnnouncement:(a,s)=>`Moved "${a}" to "${s}"`},X=[{id:"queued",label:"Queued"},{id:"running",label:"Running"},{id:"approval",label:"Needs approval"},{id:"done",label:"Done"}],Z=[],ee={queued:"var(--mui-faint)",running:"var(--mui-blue)",approval:"var(--mui-amber)",done:"var(--mui-green)"},L=v.ease.out,ae=v.spring.snappy,re=a=>typeof a=="number"?Number.isFinite(a)?`$${a.toFixed(2)}`:"—":a,ie=a=>a.id==="approval"||/approval/i.test(a.label)||a.label.includes("待审批"),F=a=>JSON.stringify(a.map(s=>[s.id,s.title,s.agent,s.columnId,s.elapsedLabel,s.cost,s.priority]));function se({columns:a=X,cards:s=Z,onMove:f,labels:h}){const l=u.useMemo(()=>q(W,h),[h]),$=u.useId(),b=G(),[g,S]=u.useState(s),[y,D]=u.useState(null),[C,w]=u.useState(null),[z,T]=u.useState(""),E=u.useRef(F(s)),A=u.useRef(new Map),j=u.useRef(new Map),k=u.useRef(new Map),I=u.useRef(null),M=u.useRef(""),x=u.useRef(null);u.useEffect(()=>()=>{x.current!=null&&cancelAnimationFrame(x.current)},[]),u.useEffect(()=>{const e=F(s);e!==E.current&&(E.current=e,S(s))},[s]),u.useEffect(()=>{var d,p;const e=I.current;if(!e)return;if(I.current=null,e.target==="card"){(d=A.current.get(e.cardId))==null||d.focus({preventScroll:!0});return}const i=e.target==="prev"?j.current.get(e.cardId):k.current.get(e.cardId),n=e.target==="prev"?k.current.get(e.cardId):j.current.get(e.cardId);i&&!i.disabled?i.focus({preventScroll:!0}):n&&!n.disabled?n.focus({preventScroll:!0}):(p=A.current.get(e.cardId))==null||p.focus({preventScroll:!0})},[g]);const P=u.useMemo(()=>{var i;const e=new Map;for(const n of a)e.set(n.id,[]);for(const n of g)(i=e.get(n.columnId))==null||i.push(n);return e},[g,a]),O=e=>{let i=e;i===M.current&&(i+=" "),M.current=i,x.current!=null&&cancelAnimationFrame(x.current),T(""),x.current=requestAnimationFrame(()=>T(i))},N=(e,i,n)=>{const d=g.find(m=>m.id===e);if(!d||d.columnId===i)return;const p=d.columnId;n&&(I.current={cardId:e,target:n});const c=a.find(m=>m.id===i);O(l.movedAnnouncement(d.title,(c==null?void 0:c.label)??i)),S(m=>[...m.filter(r=>r.id!==e),{...d,columnId:i}]),f==null||f(e,p,i)},B=(e,i)=>{D(i),e.dataTransfer.setData("text/plain",i),e.dataTransfer.effectAllowed="move"},H=(e,i)=>{e.preventDefault();const n=y||e.dataTransfer.getData("text/plain");w(null),D(null),n&&N(n,i)},_=(e,i)=>{if(e.target!==e.currentTarget||e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;const n=a.findIndex(p=>p.id===i.columnId);if(n<0)return;const d=e.key==="ArrowLeft"?n-1:n+1;d<0||d>=a.length||(e.preventDefault(),N(i.id,a[d].id,"card"))};return t.jsx(K,{id:$,children:t.jsxs(R.div,{className:"mui-anim mui-ab",initial:b?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:b?{duration:0}:{duration:v.duration.base,ease:L},children:[t.jsx(J,{name:"AgentBoard",css:te}),a.map((e,i)=>{const n=P.get(e.id)??[],d=ie(e),p=`${$}-col-${i}`,c=i>0?a[i-1]:null,m=i<a.length-1?a[i+1]:null;return t.jsxs("div",{role:"group",className:`mui-ab-col ${C===e.id?"over":""}`,"aria-labelledby":p,"data-column":e.id,onDragOver:r=>{if(!y)return;r.preventDefault(),r.dataTransfer.dropEffect="move";const o=g.find(U=>U.id===y);o&&o.columnId!==e.id&&w(e.id)},onDragLeave:r=>{const o=r.relatedTarget;(!(o instanceof Node)||!r.currentTarget.contains(o))&&w(null)},onDrop:r=>H(r,e.id),children:[t.jsxs("header",{className:"mui-ab-col-head",children:[t.jsx("span",{className:`mui-ab-col-dot ${e.id==="running"?"pulse":""}`,style:{background:ee[e.id]??"var(--mui-faint)"},"aria-hidden":"true"}),t.jsx("span",{id:p,className:"mui-ab-col-label",children:e.label}),t.jsx(R.span,{className:"mui-ab-count","aria-label":l.columnCountAria(n.length),initial:b?!1:{opacity:.6,scale:.86},animate:{opacity:1,scale:1},transition:b?{duration:0}:{duration:v.duration.base,ease:L},children:n.length},n.length)]}),t.jsxs("div",{className:"mui-ab-cards",children:[n.map(r=>t.jsx(R.div,{className:"mui-ab-card-slot",layoutId:`${$}-card-${r.id}`,layout:b?!1:"position",transition:b?{duration:0}:ae,children:t.jsxs("article",{ref:o=>{o?A.current.set(r.id,o):A.current.delete(r.id)},className:`mui-ab-card ${d?"approval":""} ${y===r.id?"dragging":""}`,tabIndex:0,draggable:!0,"aria-label":l.cardAria({title:r.title,agent:r.agent,highPriority:r.priority==="high",column:e.label,movable:a.length>1}),onKeyDown:o=>_(o,r),onDragStart:o=>B(o,r.id),onDragEnd:()=>{D(null),w(null)},children:[t.jsxs("div",{className:"mui-ab-card-title",children:[r.priority==="high"&&t.jsx("span",{className:"mui-ab-priority",role:"img",title:l.highPriority,"aria-label":l.highPriority}),t.jsx("span",{className:"mui-ab-card-title-text",children:r.title})]}),t.jsxs("div",{className:"mui-ab-agent-row",children:[t.jsx("span",{className:"mui-ab-agent",children:r.agent}),a.length>1&&t.jsxs("div",{className:"mui-ab-move-btns",children:[t.jsx("button",{ref:o=>{o?j.current.set(r.id,o):j.current.delete(r.id)},type:"button",className:"mui-ab-move-btn",disabled:!c,draggable:!1,"aria-label":c?l.moveToAria(r.title,c.label):l.atFirstColumnAria(e.label),title:c?l.moveToTitle(c.label):void 0,onMouseDown:o=>o.stopPropagation(),onClick:o=>{o.stopPropagation(),c&&N(r.id,c.id,"prev")},children:t.jsx(Q,{size:13})}),t.jsx("button",{ref:o=>{o?k.current.set(r.id,o):k.current.delete(r.id)},type:"button",className:"mui-ab-move-btn",disabled:!m,draggable:!1,"aria-label":m?l.moveToAria(r.title,m.label):l.atLastColumnAria(e.label),title:m?l.moveToTitle(m.label):void 0,onMouseDown:o=>o.stopPropagation(),onClick:o=>{o.stopPropagation(),m&&N(r.id,m.id,"next")},children:t.jsx(Y,{size:13})})]})]}),(r.elapsedLabel!==void 0||r.cost!==void 0)&&t.jsxs("div",{className:"mui-ab-meta",children:[t.jsx("span",{children:r.elapsedLabel??""}),r.cost!==void 0&&t.jsx("span",{className:"mui-ab-cost",children:re(r.cost)})]})]})},r.id)),t.jsx(V,{initial:!1,children:n.length===0&&t.jsx(R.div,{className:`mui-ab-empty ${C===e.id?"over":""}`,initial:b?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:b?{opacity:0}:{opacity:0},transition:b?{duration:v.duration.instant}:{duration:v.duration.base,ease:L},children:C===e.id?l.dropHereActive:l.dropHereIdle},"empty")})]})]},e.id)}),t.jsx("div",{className:"mui-ab-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:z})]})})}const te=`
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
:is(.dark,[data-theme="dark"]) .mui-ab{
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-col.over{
  border-style:dashed;
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}
.mui-ab-col-head{display:flex;align-items:center;gap:6px;padding:1px 3px 9px}
.mui-ab-col-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ab-col-dot.pulse{animation:mui-ab-pulse 1.8s var(--mui-ease-out) infinite}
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
  font-weight:var(--mui-weight-medium);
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
  font-weight:var(--mui-weight-medium);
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-card:hover{border-color:var(--mui-border-strong)}
.mui-ab-card:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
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
.mui-ab-card-title{display:flex;align-items:flex-start;gap:6px;font-size:13px;font-weight:var(--mui-weight-medium);line-height:1.4}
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
.mui-ab-move-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px;opacity:1}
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-empty.over{
  border-color:var(--mui-blue);
  color:var(--mui-blue);
  background:color-mix(in srgb,var(--mui-panel) 60%,transparent);
}
.mui-ab-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-ab-col-dot.pulse{animation:none!important}
  .mui-ab-card,.mui-ab-move-btn{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ab-card:active:not(.dragging),.mui-ab-move-btn:active:not(:disabled){transform:none}
}
`;export{se as AgentBoard};
