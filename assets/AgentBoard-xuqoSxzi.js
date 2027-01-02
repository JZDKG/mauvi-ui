import{r as l,f as W,g as X,u as Z,s as ee,j as o,L as ae,m as L,h as g,C as re,t as ie,o as z,i as te,q as oe,A as ne}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";const se={...X,columnCountAria:r=>`${r} ${r===1?"task":"tasks"}`,highPriority:"High priority",cardAria:({title:r,agent:s,highPriority:x,column:A,movable:d})=>`${r}, ${s}${x?", high priority":""}, column: ${A}${d?", use Left and Right arrow keys to move across columns":""}`,moveToTitle:r=>`Move to "${r}"`,moveToAria:(r,s)=>`Move "${r}" to "${s}"`,atFirstColumnAria:r=>`Already in first column "${r}"`,atLastColumnAria:r=>`Already in last column "${r}"`,dropHereActive:"Release to drop here",dropHereIdle:"Drop here",movedAnnouncement:(r,s)=>`Moved "${r}" to "${s}"`},ue=[{id:"queued",label:"Queued"},{id:"running",label:"Running"},{id:"approval",label:"Needs approval"},{id:"done",label:"Done"}],le=[],de={queued:"var(--mui-faint)",running:"var(--mui-blue)",approval:"var(--mui-amber)",done:"var(--mui-green)"},O=g.ease.out,me=g.spring.snappy,ce=r=>typeof r=="number"?Number.isFinite(r)?`$${r.toFixed(2)}`:"—":r,be=r=>r.id==="approval"||/approval/i.test(r.label)||r.label.includes("待审批"),_=r=>JSON.stringify(r.map(s=>[s.id,s.title,s.agent,s.columnId,s.elapsedLabel,s.cost,s.priority]));function ge({columns:r=ue,cards:s=le,onMove:x,labels:A}){const d=l.useMemo(()=>W(se,A),[A]),S=l.useId(),c=Z(),[f,T]=l.useState(s),[j,I]=l.useState(null),[E,k]=l.useState(null),[U,P]=l.useState(""),B=l.useRef(_(s)),h=l.useRef(new Map),N=l.useRef(new Map),R=l.useRef(new Map),$=l.useRef(null),H=l.useRef(""),y=l.useRef(null);l.useEffect(()=>()=>{y.current!=null&&cancelAnimationFrame(y.current)},[]),l.useEffect(()=>{const e=_(s);e!==B.current&&(B.current=e,T(s))},[s]),l.useEffect(()=>{var u,b;const e=$.current;if(!e)return;if($.current=null,e.target==="card"){(u=h.current.get(e.cardId))==null||u.focus({preventScroll:!0});return}const t=e.target==="prev"?N.current.get(e.cardId):R.current.get(e.cardId),n=e.target==="prev"?R.current.get(e.cardId):N.current.get(e.cardId);t&&!t.disabled?t.focus({preventScroll:!0}):n&&!n.disabled?n.focus({preventScroll:!0}):(b=h.current.get(e.cardId))==null||b.focus({preventScroll:!0})},[f]);const q=l.useMemo(()=>{var t;const e=new Map;for(const n of r)e.set(n.id,[]);for(const n of f)(t=e.get(n.columnId))==null||t.push(n);return e},[f,r]),G=new Map(s.map(e=>[e.id,e.columnId])),w=ee(s,e=>G.get(e.id)),K=e=>{let t=e;t===H.current&&(t+=" "),H.current=t,y.current!=null&&cancelAnimationFrame(y.current),P(""),y.current=requestAnimationFrame(()=>P(t))},C=(e,t,n)=>{var a;const u=f.find(i=>i.id===e);if(!u||u.columnId===t||z(w.of(u)))return;const b=u.columnId,p=(a=f[f.indexOf(u)+1])==null?void 0:a.id;n&&($.current={cardId:e,target:n});const m=r.find(i=>i.id===t);T(i=>[...i.filter(v=>v.id!==e),{...u,columnId:t}]),w.run(u,()=>(x==null?void 0:x(e,b,t))??!0,()=>K(d.movedAnnouncement(u.title,(m==null?void 0:m.label)??t)),i=>{var v;i&&((v=h.current.get(e))!=null&&v.contains(document.activeElement)&&($.current={cardId:e,target:n??"card"}),T(V=>{const D=V.filter(F=>F.id!==e),M=D.findIndex(F=>F.id===p);return M<0?[...D,u]:[...D.slice(0,M),u,...D.slice(M)]}))})},J=(e,t)=>{I(t),e.dataTransfer.setData("text/plain",t),e.dataTransfer.effectAllowed="move"},Q=(e,t)=>{e.preventDefault();const n=j||e.dataTransfer.getData("text/plain");k(null),I(null),n&&C(n,t)},Y=(e,t)=>{if(e.target!==e.currentTarget||e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;const n=r.findIndex(b=>b.id===t.columnId);if(n<0)return;const u=e.key==="ArrowLeft"?n-1:n+1;u<0||u>=r.length||(e.preventDefault(),C(t.id,r[u].id,"card"))};return o.jsx(ae,{id:S,children:o.jsxs(L.div,{className:"mui-anim mui-ab",initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:c?{duration:0}:{duration:g.duration.base,ease:O},children:[o.jsx(re,{name:"AgentBoard",css:pe}),r.map((e,t)=>{const n=q.get(e.id)??[],u=be(e),b=`${S}-col-${t}`,p=t>0?r[t-1]:null,m=t<r.length-1?r[t+1]:null;return o.jsxs("div",{role:"group",className:`mui-ab-col ${E===e.id?"over":""}`,"aria-labelledby":b,"data-column":e.id,onDragOver:a=>{if(!j)return;a.preventDefault(),a.dataTransfer.dropEffect="move";const i=f.find(v=>v.id===j);i&&i.columnId!==e.id&&k(e.id)},onDragLeave:a=>{const i=a.relatedTarget;(!(i instanceof Node)||!a.currentTarget.contains(i))&&k(null)},onDrop:a=>Q(a,e.id),children:[o.jsxs("header",{className:"mui-ab-col-head",children:[o.jsx("span",{className:`mui-ab-col-dot ${e.id==="running"?"pulse":""}`,style:{background:de[e.id]??"var(--mui-faint)"},"aria-hidden":"true"}),o.jsx("span",{id:b,className:"mui-ab-col-label",children:e.label}),o.jsx(L.span,{className:"mui-ab-count","aria-label":d.columnCountAria(n.length),initial:c?!1:{opacity:.6,scale:.86},animate:{opacity:1,scale:1},transition:c?{duration:0}:{duration:g.duration.base,ease:O},children:n.length},n.length)]}),o.jsxs("div",{className:"mui-ab-cards",children:[n.map(a=>o.jsx(L.div,{className:"mui-ab-card-slot",layoutId:`${S}-card-${a.id}`,layout:c?!1:"position",transition:c?{duration:0}:me,children:o.jsxs("article",{ref:i=>{i?h.current.set(a.id,i):h.current.delete(a.id)},className:`mui-ab-card ${u?"approval":""} ${j===a.id?"dragging":""}`,tabIndex:0,draggable:!0,"aria-label":d.cardAria({title:a.title,agent:a.agent,highPriority:a.priority==="high",column:e.label,movable:r.length>1}),onKeyDown:i=>Y(i,a),onDragStart:i=>J(i,a.id),onDragEnd:()=>{I(null),k(null)},children:[o.jsxs("div",{className:"mui-ab-card-title",children:[a.priority==="high"&&o.jsx("span",{className:"mui-ab-priority",role:"img",title:d.highPriority,"aria-label":d.highPriority}),o.jsx("span",{className:"mui-ab-card-title-text",children:a.title})]}),o.jsxs("div",{className:"mui-ab-agent-row",children:[o.jsx("span",{className:"mui-ab-agent",children:a.agent}),r.length>1&&o.jsxs("div",{className:"mui-ab-move-btns",children:[o.jsx("button",{ref:i=>{i?N.current.set(a.id,i):N.current.delete(a.id)},type:"button",className:"mui-ab-move-btn",disabled:!p,...z(w.of(a)),draggable:!1,"aria-label":p?d.moveToAria(a.title,p.label):d.atFirstColumnAria(e.label),title:p?d.moveToTitle(p.label):void 0,onMouseDown:i=>i.stopPropagation(),onClick:i=>{i.stopPropagation(),p&&C(a.id,p.id,"prev")},children:o.jsx(ie,{size:13})}),o.jsx("button",{ref:i=>{i?R.current.set(a.id,i):R.current.delete(a.id)},type:"button",className:"mui-ab-move-btn",disabled:!m,...z(w.of(a)),draggable:!1,"aria-label":m?d.moveToAria(a.title,m.label):d.atLastColumnAria(e.label),title:m?d.moveToTitle(m.label):void 0,onMouseDown:i=>i.stopPropagation(),onClick:i=>{i.stopPropagation(),m&&C(a.id,m.id,"next")},children:o.jsx(te,{size:13})})]})]}),(a.elapsedLabel!==void 0||a.cost!==void 0)&&o.jsxs("div",{className:"mui-ab-meta",children:[o.jsx("span",{children:a.elapsedLabel??""}),a.cost!==void 0&&o.jsx("span",{className:"mui-ab-cost",children:ce(a.cost)})]}),o.jsx(oe,{flush:!0,state:w.of(a),labels:d})]})},a.id)),o.jsx(ne,{initial:!1,children:n.length===0&&o.jsx(L.div,{className:`mui-ab-empty ${E===e.id?"over":""}`,initial:c?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0},transition:c?{duration:g.duration.instant}:{duration:g.duration.base,ease:O},children:E===e.id?d.dropHereActive:d.dropHereIdle},"empty")})]})]},e.id)}),o.jsx("div",{className:"mui-ab-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:U})]})})}const pe=`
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
`;export{ge as AgentBoard};
