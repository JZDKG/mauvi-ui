import{r as a,c as Q,u as X,j as r,M as Z,L as Y,m as z,e as O,C as ee,x as re,g as ie,A as te,f as ae,y as oe}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const ne={title:"Agent Memory",countBadge:(o,n)=>o===n?`${n}`:`${o} / ${n}`,searchPlaceholder:"Search memories or sources…",searchAria:"Search stored memories",clearSearchAria:"Clear search query",filterAria:"Filter memories by category",filterAll:"All",categoryPreference:"Preference",categoryFact:"Fact",categoryProject:"Project",categoryWorkflow:"Workflow",confidenceAria:o=>`Confidence ${o}%`,edit:"Edit",editAria:o=>`Edit memory: ${o}`,forget:"Forget",forgetAria:o=>`Forget memory: ${o}`,save:"Save",cancel:"Cancel",editInputAria:"Memory content",emptyStore:"No memories stored yet — learned facts and preferences will appear here.",emptyFiltered:"No memories match the active filter.",clearFilters:"Reset filters",editedAnnouncement:"Memory entry updated",forgottenAnnouncement:o=>`Forgot memory: ${o}`},me=[],se=["preference","fact","project","workflow"],x=O.ease.out,ue=O.spring.snappy,ce=()=>r.jsxs("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[r.jsx("path",{d:"M12 3a6 6 0 0 0-6 6c0 2.2 1.2 4.1 3 5.2V17a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.8c1.8-1.1 3-3 3-5.2a6 6 0 0 0-6-6Z"}),r.jsx("path",{d:"M9.5 22h5"})]}),le=()=>r.jsx("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:r.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})});function de(o){if(!Number.isFinite(o)||o<0)return 0;const n=o<=1?o*100:o;return Math.min(100,Math.max(0,Math.round(n)))}function pe(o){return JSON.stringify(o.map(n=>[n.id,n.category,n.content,n.confidence,n.source,n.updatedAt]))}function ge({title:o,items:n=me,defaultQuery:_="",defaultCategory:q="all",onForget:S,onEdit:C,labels:T}){const t=a.useMemo(()=>Q(ne,T),[T]),l=X(),M=a.useId(),[d,E]=a.useState(n),[v,R]=a.useState(_),[p,I]=a.useState(q),[c,y]=a.useState(null),[B,g]=a.useState(""),[G,D]=a.useState(""),j=a.useMemo(()=>pe(n),[n]),P=a.useRef(j),h=a.useRef(null),L=a.useRef(null),F=a.useRef(new Map),b=a.useRef(null),k=a.useRef(new Map),w=a.useRef(null),$=a.useRef(!1);a.useEffect(()=>{j!==P.current&&(P.current=j,E(n),c!==null&&!n.some(e=>e.id===c)&&(y(null),g("")))},[j,n,c]),a.useEffect(()=>{if(c!==null&&L.current){const e=L.current;e.focus({preventScroll:!0}),e.setSelectionRange(e.value.length,e.value.length)}},[c]);const N=a.useMemo(()=>({preference:t.categoryPreference,fact:t.categoryFact,project:t.categoryProject,workflow:t.categoryWorkflow}),[t]),K=a.useMemo(()=>{const e=new Set(d.map(m=>m.category));return se.filter(m=>e.has(m)||m==="preference"||m==="fact"||m==="project")},[d]),f=a.useMemo(()=>{const e=v.trim().toLowerCase();return d.filter(i=>p!=="all"&&i.category!==p?!1:e?i.content.toLowerCase().includes(e)||i.source&&i.source.toLowerCase().includes(e)||N[i.category].toLowerCase().includes(e):!0)},[d,v,p,N]);a.useEffect(()=>{var e,i;if(b.current!==null&&c===null){const m=F.current.get(b.current)??h.current;b.current=null,document.activeElement===document.body&&(m==null||m.focus({preventScroll:!0}))}if(w.current!==null){const m=w.current;w.current=null,(e=k.current.get(m))==null||e.focus({preventScroll:!0})}else $.current&&($.current=!1,(i=h.current)==null||i.focus({preventScroll:!0}))},[f,c]);const U=e=>{y(e.id),g(e.content)},A=()=>{b.current=c,y(null),g("")},W=e=>{const i=B.trim();if(!i){A();return}const m={...e,content:i};E(u=>u.map(s=>s.id===e.id?m:s)),b.current=c,y(null),g(""),i!==e.content&&(D(t.editedAnnouncement),C==null||C(e.id,i,m))},V=(e,i)=>{e.nativeEvent.isComposing||e.nativeEvent.keyCode===229||(e.key==="Escape"?(e.preventDefault(),A()):e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),W(i)))},H=e=>{const i=f.findIndex(u=>u.id===e.id);if(k.current.get(e.id)===document.activeElement){const u=f.filter(s=>s.id!==e.id);u.length>0?w.current=u[Math.min(i,u.length-1)].id:$.current=!0}c===e.id&&A(),E(u=>u.filter(s=>s.id!==e.id)),D(t.forgottenAnnouncement(e.content)),S==null||S(e.id,e)},J=()=>{var e;R(""),I("all"),(e=h.current)==null||e.focus({preventScroll:!0})};return r.jsx(Z,{reducedMotion:"user",children:r.jsx(Y,{id:M,children:r.jsxs(z.div,{className:"mui-anim mui-mem",initial:l?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:l?0:.22,ease:x},children:[r.jsx(ee,{name:"AgentMemory",css:fe}),r.jsx("span",{className:"mui-mem-sr",role:"status","aria-live":"polite",children:G}),r.jsxs("div",{className:"mui-mem-head",children:[r.jsx("span",{className:"mui-mem-head-icon",children:r.jsx(ce,{})}),r.jsx("span",{className:"mui-mem-title",children:o??t.title}),r.jsx("span",{className:"mui-mem-count",children:t.countBadge(f.length,d.length)})]}),r.jsxs("div",{className:"mui-mem-toolbar",children:[r.jsxs("div",{className:"mui-mem-search",children:[r.jsx(re,{size:13,className:"mui-mem-search-icon"}),r.jsx("input",{id:`${M}-search`,name:"memory-search",ref:h,type:"text",value:v,onChange:e=>R(e.target.value),placeholder:t.searchPlaceholder,"aria-label":t.searchAria,className:"mui-mem-search-input"}),v&&r.jsx("button",{type:"button",className:"mui-mem-search-clear","aria-label":t.clearSearchAria,onClick:()=>{var e;R(""),(e=h.current)==null||e.focus()},children:r.jsx(ie,{size:12})})]}),r.jsxs("div",{className:"mui-mem-filters",role:"group","aria-label":t.filterAria,children:[r.jsx("button",{type:"button",className:`mui-mem-chip ${p==="all"?"active":""}`,"aria-pressed":p==="all",onClick:()=>I("all"),children:t.filterAll}),K.map(e=>{const i=p===e;return r.jsxs("button",{type:"button",className:`mui-mem-chip ${i?"active":""}`,"aria-pressed":i,onClick:()=>I(i?"all":e),children:[r.jsx("i",{className:`mui-mem-cat-dot ${e}`,"aria-hidden":"true"}),r.jsx("span",{children:N[e]})]},e)})]})]}),r.jsx("div",{className:"mui-mem-list",children:r.jsx(te,{mode:"popLayout",initial:!1,children:f.length===0?r.jsxs(z.div,{className:"mui-mem-empty",initial:l?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:{opacity:0},transition:{duration:l?0:.18,ease:x},children:[r.jsx("span",{children:d.length===0?t.emptyStore:t.emptyFiltered}),d.length>0&&(v||p!=="all")&&r.jsx("button",{type:"button",className:"mui-mem-reset-btn",onClick:J,children:t.clearFilters})]},"mem-empty"):f.map(e=>{const i=de(e.confidence),m=i>=85?"high":i>=65?"mid":"low",u=c===e.id;return r.jsxs(z.div,{layout:l?!1:"position",className:`mui-mem-item ${u?"is-editing":""}`,initial:l?{opacity:0}:{opacity:0,y:6},animate:{opacity:1,y:0,scale:1},exit:l?{opacity:0}:{opacity:0,x:-22,scale:.97},transition:l?{duration:0}:{layout:ue,opacity:{duration:.18,ease:x},x:{duration:.2,ease:x},y:{duration:.2,ease:x},scale:{duration:.18,ease:x}},children:[r.jsxs("div",{className:"mui-mem-item-top",children:[r.jsxs("span",{className:`mui-mem-badge ${e.category}`,children:[r.jsx("i",{className:`mui-mem-cat-dot ${e.category}`,"aria-hidden":"true"}),N[e.category]]}),(e.source||e.updatedAt)&&r.jsxs("span",{className:"mui-mem-meta",children:[e.source,e.source&&e.updatedAt?" · ":"",e.updatedAt]}),r.jsx("span",{className:"mui-mem-spacer"}),r.jsxs("span",{className:"mui-mem-conf",role:"img","aria-label":t.confidenceAria(i),children:[r.jsx("span",{className:"mui-mem-conf-track","aria-hidden":"true",children:r.jsx("span",{className:`mui-mem-conf-fill ${m}`,style:{width:`${i}%`}})}),r.jsxs("span",{className:"mui-mem-conf-pct",children:[i,"%"]})]})]}),u?r.jsxs("div",{className:"mui-mem-edit-box",children:[r.jsx("textarea",{id:`${M}-edit`,name:"memory-edit",ref:L,rows:2,value:B,"aria-label":t.editInputAria,className:"mui-mem-edit-input",onChange:s=>g(s.target.value),onKeyDown:s=>V(s,e)}),r.jsxs("div",{className:"mui-mem-edit-actions",children:[r.jsxs("button",{type:"button",className:"mui-mem-btn primary",onClick:()=>W(e),children:[r.jsx(ae,{size:12}),r.jsx("span",{children:t.save})]}),r.jsx("button",{type:"button",className:"mui-mem-btn",onClick:A,children:t.cancel})]})]}):r.jsxs("div",{className:"mui-mem-item-body",children:[r.jsx("p",{className:"mui-mem-content",children:e.content}),r.jsxs("div",{className:"mui-mem-actions",children:[r.jsx("button",{type:"button",className:"mui-mem-act",ref:s=>{s?F.current.set(e.id,s):F.current.delete(e.id)},"aria-label":t.editAria(e.content),title:t.edit,onClick:()=>U(e),children:r.jsx(oe,{size:12.5})}),r.jsx("button",{ref:s=>{s?k.current.set(e.id,s):k.current.delete(e.id)},type:"button",className:"mui-mem-act danger","aria-label":t.forgetAria(e.content),title:t.forget,onClick:()=>H(e),children:r.jsx(le,{})})]})]})]},e.id)})})})]})})})}const fe=`
.mui-mem,.mui-mem *{box-sizing:border-box}
.mui-mem{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-mem-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-mem-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:46px;
  padding:8px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mem-head-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
  flex:none;
}
.mui-mem-title{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-mem-count{
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1.5 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}

.mui-mem-toolbar{
  display:flex;
  flex-direction:column;
  gap:8px;
  padding:10px 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-mem-search{
  position:relative;
  display:flex;
  align-items:center;
}
.mui-mem-search-icon{
  position:absolute;
  left:10px;
  color:var(--mui-faint);
  pointer-events:none;
}
.mui-mem-search-input{
  width:100%;
  height:32px;
  padding:0 30px 0 30px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:13px/1 var(--mui-font);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-search-input::placeholder{color:var(--mui-faint)}
.mui-mem-search-input:focus-visible{
  outline:none;
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-mem-search-clear{
  position:absolute;
  right:5px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
}
.mui-mem-search-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-mem-filters{
  display:flex;
  align-items:center;
  gap:5px;
  flex-wrap:wrap;
}
.mui-mem-chip{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:24px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:99px;
  background:var(--mui-bg);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-chip:hover{color:var(--mui-text);border-color:var(--mui-border-strong)}
.mui-mem-chip:active{transform:scale(.97)}
.mui-mem-chip.active{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}

.mui-mem-cat-dot{width:6px;height:6px;border-radius:50%;display:inline-block;flex:none}
.mui-mem-cat-dot.preference{background:var(--mui-purple)}
.mui-mem-cat-dot.fact{background:var(--mui-blue)}
.mui-mem-cat-dot.project{background:var(--mui-green)}
.mui-mem-cat-dot.workflow{background:var(--mui-amber)}
.mui-mem-chip.active .mui-mem-cat-dot{box-shadow:0 0 0 1.5px rgba(255,255,255,.45)}

.mui-mem-list{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:10px 12px 12px;
}
.mui-mem-item{
  padding:10px 12px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-bg);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-item:hover{border-color:var(--mui-border-strong)}
.mui-mem-item.is-editing{border-color:var(--mui-blue);background:var(--mui-panel)}

.mui-mem-item-top{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.mui-mem-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:20px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  white-space:nowrap;
}
.mui-mem-badge.preference{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-mem-badge.fact{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mem-badge.project{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mem-badge.workflow{background:var(--mui-amber-soft);color:var(--mui-amber)}

.mui-mem-meta{
  font-size:11.5px;
  color:var(--mui-muted);
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-mem-spacer{flex:1}

.mui-mem-conf{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-mem-conf-track{
  width:34px;
  height:4.5px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-mem-conf-fill{display:block;height:100%;border-radius:99px}
.mui-mem-conf-fill.high{background:var(--mui-green)}
.mui-mem-conf-fill.mid{background:var(--mui-blue)}
.mui-mem-conf-fill.low{background:var(--mui-amber)}
.mui-mem-conf-pct{
  font:var(--mui-weight-medium) 11px/1 var(--mui-mono);
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-mem-item-body{
  margin-top:7px;
  display:flex;
  align-items:flex-start;
  gap:8px;
}
.mui-mem-content{
  margin:0;
  flex:1;
  min-width:0;
  font-size:13.5px;
  line-height:1.52;
  color:var(--mui-text);
  overflow-wrap:anywhere;
}
.mui-mem-actions{
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-mem-act{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:26px;
  height:26px;
  padding:0;
  border:0;
  border-radius:7px;
  background:transparent;
  color:var(--mui-faint);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-item:hover .mui-mem-act,
.mui-mem-item:focus-within .mui-mem-act{color:var(--mui-muted)}
.mui-mem-act:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-mem-act.danger:hover{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-mem-act:active{transform:scale(.94)}

.mui-mem-edit-box{margin-top:8px;display:flex;flex-direction:column;gap:8px}
.mui-mem-edit-input{
  width:100%;
  padding:7px 9px;
  border:1px solid var(--mui-border-strong);
  border-radius:8px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:13px/1.5 var(--mui-font);
  resize:vertical;
}
.mui-mem-edit-input:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:1px;
}
.mui-mem-edit-actions{display:flex;align-items:center;gap:6px}
.mui-mem-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-btn:hover{background:var(--mui-surface-2)}
.mui-mem-btn:active{transform:scale(.97)}
.mui-mem-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-mem-btn.primary:hover{opacity:.9;background:var(--mui-primary)}

.mui-mem-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  padding:24px 14px;
  text-align:center;
  font-size:13px;
  color:var(--mui-muted);
}
.mui-mem-reset-btn{
  min-height:26px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
}
.mui-mem-reset-btn:hover{background:var(--mui-surface-2)}

.mui-mem-search-clear:focus-visible,
.mui-mem-chip:focus-visible,
.mui-mem-act:focus-visible,
.mui-mem-btn:focus-visible,
.mui-mem-reset-btn:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}

@media (prefers-reduced-motion: reduce){
  .mui-mem-chip:active,.mui-mem-act:active,.mui-mem-btn:active{transform:none}
}
`;export{ge as AgentMemory};
