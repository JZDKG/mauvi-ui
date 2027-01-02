import{r as a,d as oe,e as ne,u as me,s as se,c as ue,j as r,M as ce,L as le,m as O,g as J,C as de,E as pe,i as fe,A as xe,h as ve,o as R,q as H,F as ge}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const he={...ne,title:"Agent Memory",countBadge:(n,o)=>n===o?`${o}`:`${n} / ${o}`,searchPlaceholder:"Search memories or sources…",searchAria:"Search stored memories",clearSearchAria:"Clear search query",filterAria:"Filter memories by category",filterAll:"All",categoryPreference:"Preference",categoryFact:"Fact",categoryProject:"Project",categoryWorkflow:"Workflow",confidenceAria:n=>`Confidence ${n}%`,edit:"Edit",editAria:n=>`Edit memory: ${n}`,forget:"Forget",forgetAria:n=>`Forget memory: ${n}`,save:"Save",cancel:"Cancel",editInputAria:"Memory content",emptyStore:"No memories stored yet — learned facts and preferences will appear here.",emptyFiltered:"No memories match the active filter.",clearFilters:"Reset filters",editedAnnouncement:"Memory entry updated",forgottenAnnouncement:n=>`Forgot memory: ${n}`},be=[],ye=["preference","fact","project","workflow"],v=J.ease.out,je=J.spring.snappy,ke=()=>r.jsxs("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[r.jsx("path",{d:"M12 3a6 6 0 0 0-6 6c0 2.2 1.2 4.1 3 5.2V17a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.8c1.8-1.1 3-3 3-5.2a6 6 0 0 0-6-6Z"}),r.jsx("path",{d:"M9.5 22h5"})]}),we=()=>r.jsx("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:r.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})});function Ne(n){if(!Number.isFinite(n)||n<0)return 0;const o=n<=1?n*100:n;return Math.min(100,Math.max(0,Math.round(o)))}function Ae(n){return JSON.stringify(n.map(o=>[o.id,o.category,o.content,o.confidence,o.source,o.updatedAt]))}function Ee({title:n,items:o=be,defaultQuery:Q="",defaultCategory:X="all",onForget:j,onEdit:k,labels:q}){var V;const t=a.useMemo(()=>oe(he,q),[q]),l=me(),I=a.useId(),[d,L]=a.useState(o),[g,F]=a.useState(Q),[p,$]=a.useState(X),[c,z]=a.useState(null),[_,w]=a.useState(""),N=se(o,e=>e.content),T=(V=o.find(e=>e.id===c))==null?void 0:V.content,f=ue({until:T,of:c}),h=a.useRef(null),[Z,B]=a.useState(""),A=a.useMemo(()=>Ae(o),[o]),G=a.useRef(A),b=a.useRef(null),D=a.useRef(null),P=a.useRef(new Map),S=a.useRef(null),C=a.useRef(new Map),M=a.useRef(null),W=a.useRef(!1);a.useEffect(()=>{A!==G.current&&(G.current=A,L(o),c!==null&&!o.some(e=>e.id===c)&&(z(null),w("")))},[A,o,c]);const y=()=>{h.current=null,S.current=c,z(null),w("")};a.useEffect(()=>{h.current===null||h.current!==T||(B(t.editedAnnouncement),y())},[T]),a.useEffect(()=>{if(c!==null&&D.current){const e=D.current;e.focus({preventScroll:!0}),e.setSelectionRange(e.value.length,e.value.length)}},[c]);const E=a.useMemo(()=>({preference:t.categoryPreference,fact:t.categoryFact,project:t.categoryProject,workflow:t.categoryWorkflow}),[t]),Y=a.useMemo(()=>{const e=new Set(d.map(m=>m.category));return ye.filter(m=>e.has(m)||m==="preference"||m==="fact"||m==="project")},[d]),x=a.useMemo(()=>{const e=g.trim().toLowerCase();return d.filter(i=>p!=="all"&&i.category!==p?!1:e?i.content.toLowerCase().includes(e)||i.source&&i.source.toLowerCase().includes(e)||E[i.category].toLowerCase().includes(e):!0)},[d,g,p,E]);a.useEffect(()=>{var e,i;if(S.current!==null&&c===null){const m=P.current.get(S.current)??b.current;S.current=null,document.activeElement===document.body&&(m==null||m.focus({preventScroll:!0}))}if(M.current!==null){const m=M.current;M.current=null,(e=C.current.get(m))==null||e.focus({preventScroll:!0})}else W.current&&(W.current=!1,(i=b.current)==null||i.focus({preventScroll:!0}))},[x,c]);const ee=e=>{z(e.id),w(e.content)},K=()=>{f.busy||y()},U=e=>{const i=_.trim();if(R(f.state))return;if(!i||i===e.content){y();return}const m={...e,content:i};h.current=i,f.run(()=>k==null?void 0:k(e.id,i,m),()=>{L(u=>u.map(s=>s.id===e.id?m:s)),B(t.editedAnnouncement),y()},()=>{h.current=null})},re=(e,i)=>{e.nativeEvent.isComposing||e.nativeEvent.keyCode===229||(e.key==="Escape"?(e.preventDefault(),K()):e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),U(i)))},ie=e=>N.run(e,()=>j==null?void 0:j(e.id,e),i=>{i&&te(e)}),te=e=>{const i=x.findIndex(u=>u.id===e.id);if(C.current.get(e.id)===document.activeElement){const u=x.filter(s=>s.id!==e.id);u.length>0?M.current=u[Math.min(i,u.length-1)].id:W.current=!0}c===e.id&&y(),L(u=>u.filter(s=>s.id!==e.id)),B(t.forgottenAnnouncement(e.content))},ae=()=>{var e;F(""),$("all"),(e=b.current)==null||e.focus({preventScroll:!0})};return r.jsx(ce,{reducedMotion:"user",children:r.jsx(le,{id:I,children:r.jsxs(O.div,{className:"mui-anim mui-mem",initial:l?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:l?0:.22,ease:v},children:[r.jsx(de,{name:"AgentMemory",css:Se}),r.jsx("span",{className:"mui-mem-sr",role:"status","aria-live":"polite",children:Z}),r.jsxs("div",{className:"mui-mem-head",children:[r.jsx("span",{className:"mui-mem-head-icon",children:r.jsx(ke,{})}),r.jsx("span",{className:"mui-mem-title",children:n??t.title}),r.jsx("span",{className:"mui-mem-count",children:t.countBadge(x.length,d.length)})]}),r.jsxs("div",{className:"mui-mem-toolbar",children:[r.jsxs("div",{className:"mui-mem-search",children:[r.jsx(pe,{size:13,className:"mui-mem-search-icon"}),r.jsx("input",{id:`${I}-search`,name:"memory-search",ref:b,type:"text",value:g,onChange:e=>F(e.target.value),placeholder:t.searchPlaceholder,"aria-label":t.searchAria,className:"mui-mem-search-input"}),g&&r.jsx("button",{type:"button",className:"mui-mem-search-clear","aria-label":t.clearSearchAria,onClick:()=>{var e;F(""),(e=b.current)==null||e.focus()},children:r.jsx(fe,{size:12})})]}),r.jsxs("div",{className:"mui-mem-filters",role:"group","aria-label":t.filterAria,children:[r.jsx("button",{type:"button",className:`mui-mem-chip ${p==="all"?"active":""}`,"aria-pressed":p==="all",onClick:()=>$("all"),children:t.filterAll}),Y.map(e=>{const i=p===e;return r.jsxs("button",{type:"button",className:`mui-mem-chip ${i?"active":""}`,"aria-pressed":i,onClick:()=>$(i?"all":e),children:[r.jsx("i",{className:`mui-mem-cat-dot ${e}`,"aria-hidden":"true"}),r.jsx("span",{children:E[e]})]},e)})]})]}),r.jsx("div",{className:"mui-mem-list",children:r.jsx(xe,{mode:"popLayout",initial:!1,children:x.length===0?r.jsxs(O.div,{className:"mui-mem-empty",initial:l?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:{opacity:0},transition:{duration:l?0:.18,ease:v},children:[r.jsx("span",{children:d.length===0?t.emptyStore:t.emptyFiltered}),d.length>0&&(g||p!=="all")&&r.jsx("button",{type:"button",className:"mui-mem-reset-btn",onClick:ae,children:t.clearFilters})]},"mem-empty"):x.map(e=>{const i=Ne(e.confidence),m=i>=85?"high":i>=65?"mid":"low",u=c===e.id;return r.jsxs(O.div,{layout:l?!1:"position",className:`mui-mem-item ${u?"is-editing":""}`,initial:l?{opacity:0}:{opacity:0,y:6},animate:{opacity:1,y:0,scale:1},exit:l?{opacity:0}:{opacity:0,x:-22,scale:.97},transition:l?{duration:0}:{layout:je,opacity:{duration:.18,ease:v},x:{duration:.2,ease:v},y:{duration:.2,ease:v},scale:{duration:.18,ease:v}},children:[r.jsxs("div",{className:"mui-mem-item-top",children:[r.jsxs("span",{className:`mui-mem-badge ${e.category}`,children:[r.jsx("i",{className:`mui-mem-cat-dot ${e.category}`,"aria-hidden":"true"}),E[e.category]]}),(e.source||e.updatedAt)&&r.jsxs("span",{className:"mui-mem-meta",children:[e.source,e.source&&e.updatedAt?" · ":"",e.updatedAt]}),r.jsx("span",{className:"mui-mem-spacer"}),r.jsxs("span",{className:"mui-mem-conf",role:"img","aria-label":t.confidenceAria(i),children:[r.jsx("span",{className:"mui-mem-conf-track","aria-hidden":"true",children:r.jsx("span",{className:`mui-mem-conf-fill ${m}`,style:{width:`${i}%`}})}),r.jsxs("span",{className:"mui-mem-conf-pct",children:[i,"%"]})]})]}),u?r.jsxs("div",{className:"mui-mem-edit-box",children:[r.jsx("textarea",{id:`${I}-edit`,name:"memory-edit",ref:D,rows:2,value:_,"aria-label":t.editInputAria,className:"mui-mem-edit-input",readOnly:f.busy,onChange:s=>w(s.target.value),onKeyDown:s=>re(s,e)}),r.jsxs("div",{className:"mui-mem-edit-actions",children:[r.jsxs("button",{type:"button",className:"mui-mem-btn primary",...R(f.state),onClick:()=>U(e),children:[r.jsx(ve,{size:12}),r.jsx("span",{children:t.save})]}),r.jsx("button",{type:"button",className:"mui-mem-btn",disabled:f.busy,onClick:K,children:t.cancel})]}),r.jsx(H,{flush:!0,state:f.state,labels:t})]}):r.jsxs("div",{className:"mui-mem-item-body",children:[r.jsx("p",{className:"mui-mem-content",children:e.content}),r.jsxs("div",{className:"mui-mem-actions",children:[r.jsx("button",{type:"button",className:"mui-mem-act",ref:s=>{s?P.current.set(e.id,s):P.current.delete(e.id)},"aria-label":t.editAria(e.content),title:t.edit,disabled:!k,...R(N.of(e)),onClick:()=>ee(e),children:r.jsx(ge,{size:12.5})}),r.jsx("button",{ref:s=>{s?C.current.set(e.id,s):C.current.delete(e.id)},type:"button",className:"mui-mem-act danger","aria-label":t.forgetAria(e.content),title:t.forget,disabled:!j,...R(N.of(e)),onClick:()=>ie(e),children:r.jsx(we,{})})]})]}),!u&&r.jsx(H,{flush:!0,state:N.of(e),labels:t})]},e.id)})})})]})})})}const Se=`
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
`;export{Ee as AgentMemory};
