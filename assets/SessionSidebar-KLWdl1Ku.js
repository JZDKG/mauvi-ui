import{r as u,a as fe,u as xe,aw as he,j as t,M as be,L as ve,m as V,C as ge,p as ye,b as te,A as we,I as je,q as ke}from"./index-BcNhxfpp.js";import"./react-DMLTzzU2.js";const Ne={actionFailed:"Could not complete the request. Please try again.",sidebarAria:"Agent sessions",searchPlaceholder:"Filter sessions…",searchAria:"Filter sessions",clearSearchAria:"Clear search query",clearSearch:"Clear filter",groupToday:"Today",groupYesterday:"Yesterday",groupEarlier:"Earlier",ungroupedProject:"General",unreadAria:"Unread updates",attentionBadge:"Needs input",rename:"Rename",renameAria:o=>`Rename ${o}`,renameInputAria:"Session title",saveRename:"Save title",archive:"Archive",archiveAria:o=>`Archive ${o}`,delete:"Delete",deleteAria:o=>`Delete ${o}`,confirmDeletePrompt:"Delete session?",confirmDelete:"Delete",cancel:"Cancel",emptySessions:"No active sessions yet.",emptyFiltered:"No sessions match this filter.",executorOnline:"Executor online",executorOffline:"Executor offline",executorCount:(o,c)=>`${o} / ${c} online`,announceSelected:o=>`Selected session: ${o}`,announceRenamed:o=>`Renamed session to ${o}`,announceArchived:o=>`Archived session: ${o}`,announceDeleted:o=>`Deleted session: ${o}`},w=[.22,1,.36,1],Se={type:"spring",stiffness:470,damping:37,mass:.85},Ae={type:"spring",stiffness:520,damping:38,mass:.8};function Ce(o){if(!o)return"today";const c=o.trim().toLowerCase();if(!c||c==="now"||c==="just now"||c.includes("today")||/^\d+\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)\b/.test(c)||/刚刚|今天|秒|分钟|小时/.test(c))return"today";if(c.includes("yesterday")||/^1\s*(d|day)\b/.test(c)||/昨天/.test(c))return"yesterday";if(/^\d{4}-\d{2}-\d{2}/.test(c)){const d=Date.parse(o);if(!Number.isNaN(d)){const f=(Date.now()-d)/864e5;return f<1?"today":f<2?"yesterday":"earlier"}}return"earlier"}function Re(){return t.jsxs("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[t.jsx("rect",{x:"3",y:"4",width:"18",height:"4",rx:"1"}),t.jsx("path",{d:"M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"})]})}function De(){return t.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})})}function $e({sessions:o,groupBy:c="project",activeId:d,query:f,onQueryChange:E,onSelect:I,onRename:j,onArchive:se,onDelete:re,labels:Y}){const n=u.useMemo(()=>fe(Ne,Y),[Y]),p=xe(),k=u.useId(),x=he(),[ae,ne]=u.useState(""),[oe,$]=u.useState(()=>{var e;return d??((e=o[0])==null?void 0:e.id)}),[_,K]=u.useState(()=>new Set),[U,W]=u.useState(()=>new Map),[H,X]=u.useState(()=>new Set),[N,b]=u.useState(null),[J,z]=u.useState(""),[L,h]=u.useState(null),[ue,O]=u.useState(""),Z=u.useRef(new Map(o.map(e=>[e.id,e.title]))),S=u.useRef(null),F=u.useRef(null),T=u.useRef(null),v=u.useRef(new Map),A=u.useRef(null),q=u.useRef(!1),g=f!==void 0?f:ae,C=d!==void 0?d:oe;u.useEffect(()=>{const e=new Set(o.map(s=>s.id));K(s=>{let r=!1;const l=new Set(s);for(const y of s)e.has(y)||(l.delete(y),r=!0);return r?l:s});const i=Z.current;Z.current=new Map(o.map(s=>[s.id,s.title])),W(s=>{const r=new Map;for(const l of o){const y=s.get(l.id);y&&i.get(l.id)===l.title&&r.set(l.id,y)}return r.size===s.size?s:r});const a=new Set(o.filter(s=>s.unread).map(s=>s.id));X(s=>{const r=new Set([...s].filter(l=>a.has(l)));return r.size===s.size?s:r}),d===void 0&&$(s=>{var r;return s&&e.has(s)?s:(r=o[0])==null?void 0:r.id}),b(s=>s&&!e.has(s)?null:s),h(s=>s&&!e.has(s)?null:s)},[o,d]),u.useEffect(()=>{if(N&&F.current){const e=F.current;e.focus({preventScroll:!0}),e.select()}},[N]),u.useEffect(()=>{L&&T.current&&T.current.focus({preventScroll:!0})},[L]);const m=u.useMemo(()=>o.filter(e=>!_.has(e.id)).map(e=>({...e,title:U.get(e.id)??e.title,unread:H.has(e.id)?!1:e.unread})),[o,_,U,H]),B=u.useMemo(()=>{const e=g.trim().toLowerCase();return e?m.filter(i=>i.title.toLowerCase().includes(e)||i.project&&i.project.toLowerCase().includes(e)):m},[m,g]),R=u.useMemo(()=>{var i;if(c==="time"){const a={today:[],yesterday:[],earlier:[]};for(const r of B)a[Ce(r.updatedAt)].push(r);const s={today:n.groupToday,yesterday:n.groupYesterday,earlier:n.groupEarlier};return["today","yesterday","earlier"].filter(r=>a[r].length>0).map(r=>({key:`time-${r}`,label:s[r],items:a[r]}))}const e=new Map;for(const a of B){const s=((i=a.project)==null?void 0:i.trim())||n.ungroupedProject,r=e.get(s);r?r.push(a):e.set(s,[a])}return Array.from(e.entries()).map(([a,s])=>({key:`proj-${a}`,label:a,items:s}))},[B,c,n]),P=u.useMemo(()=>R.flatMap(e=>e.items),[R]);u.useEffect(()=>{var e,i;if(A.current){const a=A.current;A.current=null,(e=v.current.get(a))==null||e.focus({preventScroll:!0})}else q.current&&(q.current=!1,(i=S.current)==null||i.focus({preventScroll:!0}))},[P]);const G=e=>{f===void 0&&ne(e),E==null||E(e)},le=e=>{d===void 0&&$(e.id),e.unread&&d===void 0&&X(i=>new Set(i).add(e.id)),h(null),O(n.announceSelected(e.title)),I==null||I(e.id)},ce=e=>{h(null),b(e.id),z(e.title)},D=e=>{const i=e??N;b(null),z(""),i&&window.requestAnimationFrame(()=>{var a;(a=v.current.get(i))==null||a.focus({preventScroll:!0})})},Q=e=>{const i=J.trim();if(!i||i===e.title){D(e.id);return}x.run(()=>j==null?void 0:j(e.id,i),()=>{j||W(a=>new Map(a).set(e.id,i)),O(n.announceRenamed(i)),D(e.id)})},de=(e,i)=>{e.nativeEvent.isComposing||x.busy||(e.key==="Escape"?(e.preventDefault(),e.stopPropagation(),D(i.id)):e.key==="Enter"&&(e.preventDefault(),Q(i)))},me=e=>{var s,r;const i=P.findIndex(l=>l.id===e),a=P.filter(l=>l.id!==e);a.length>0?A.current=a[Math.min(Math.max(0,i),a.length-1)].id:q.current=!0,d===void 0&&C===e&&$(((s=a[0])==null?void 0:s.id)??((r=m.find(l=>l.id!==e))==null?void 0:r.id))},ee=(e,i)=>{const a=i==="archive"?se:re;x.run(()=>a==null?void 0:a(e.id),()=>{b(null),h(null),me(e.id),a||K(s=>new Set(s).add(e.id)),O(i==="archive"?n.announceArchived(e.title):n.announceDeleted(e.title))})},pe=e=>{b(null),h(e)},ie=e=>{h(null),window.requestAnimationFrame(()=>{var i;(i=v.current.get(e))==null||i.focus({preventScroll:!0})})},M=u.useMemo(()=>{const e=m.filter(r=>typeof r.executorOnline=="boolean"),i=m.find(r=>r.id===C);if(e.length===0)return null;const a=e.filter(r=>r.executorOnline===!0).length;return{online:typeof(i==null?void 0:i.executorOnline)=="boolean"?i.executorOnline:a>0,countText:n.executorCount(a,e.length)}},[m,C,n]);return t.jsx(be,{reducedMotion:"user",children:t.jsx(ve,{id:k,children:t.jsxs(V.aside,{className:"mui-anim mui-ss","aria-label":n.sidebarAria,initial:p?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:p?0:.22,ease:w},children:[t.jsx(ge,{name:"SessionSidebar",css:Me}),t.jsx("span",{className:"mui-ss-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:ue}),x.failed&&t.jsx("p",{className:"mui-action-error",role:"alert",children:n.actionFailed}),t.jsx("div",{className:"mui-ss-top",role:"search",children:t.jsxs("div",{className:"mui-ss-search",children:[t.jsx(ye,{size:13.5,className:"mui-ss-search-icon"}),t.jsx("input",{ref:S,id:`${k}-search`,name:"session-search",type:"text",value:g,onChange:e=>G(e.target.value),placeholder:n.searchPlaceholder,readOnly:x.busy,"aria-label":n.searchAria,className:"mui-ss-search-input"}),g&&t.jsx("button",{type:"button",className:"mui-ss-search-clear","aria-label":n.clearSearchAria,onClick:()=>{var e;G(""),(e=S.current)==null||e.focus()},children:t.jsx(te,{size:12})})]})}),t.jsx("div",{className:"mui-ss-scroll",children:m.length===0?t.jsx("div",{className:"mui-ss-empty",children:t.jsx("span",{children:n.emptySessions})}):R.length===0?t.jsxs("div",{className:"mui-ss-empty",children:[t.jsx("span",{children:n.emptyFiltered}),g&&t.jsx("button",{type:"button",className:"mui-ss-reset-btn",onClick:()=>{var e;G(""),(e=S.current)==null||e.focus()},children:n.clearSearch})]}):R.map(e=>t.jsxs("div",{className:"mui-ss-group",children:[t.jsxs("div",{className:"mui-ss-group-head",children:[t.jsx("span",{className:"mui-ss-group-label",children:e.label}),t.jsx("span",{className:"mui-ss-group-count",children:e.items.length})]}),t.jsx("ul",{className:"mui-ss-list",inert:x.busy,role:"list","aria-label":e.label,children:t.jsx(we,{mode:"popLayout",initial:!1,children:e.items.map(i=>{const a=i.id===C,s=N===i.id,r=L===i.id;return t.jsxs(V.li,{layout:p?!1:"position",className:`mui-ss-item ${a?"is-active":""} ${s?"is-editing":""} ${r?"is-confirming":""}`,initial:p?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0,scale:1},exit:p?{opacity:0}:{opacity:0,x:-16,scale:.97},transition:p?{duration:0}:{layout:Se,opacity:{duration:.17,ease:w},x:{duration:.18,ease:w},y:{duration:.18,ease:w},scale:{duration:.17,ease:w}},children:[a&&!s&&!r&&t.jsx(V.span,{layoutId:`${k}-active-rail`,className:"mui-ss-active-rail","aria-hidden":"true",transition:p?{duration:0}:Ae}),s?t.jsxs("div",{className:"mui-ss-inline-edit",children:[t.jsx("input",{ref:F,id:`${k}-rename-${i.id}`,name:"session-title",type:"text",value:J,"aria-label":n.renameInputAria,className:"mui-ss-rename-input",onChange:l=>z(l.target.value),onKeyDown:l=>de(l,i)}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn primary","aria-label":n.saveRename,onClick:()=>Q(i),children:t.jsx(je,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn","aria-label":n.cancel,onClick:()=>D(i.id),children:t.jsx(te,{size:12})})]}):r?t.jsxs("div",{className:"mui-ss-confirm",onKeyDown:l=>{l.key==="Escape"&&(l.preventDefault(),l.stopPropagation(),ie(i.id))},children:[t.jsx("span",{className:"mui-ss-confirm-text",children:n.confirmDeletePrompt}),t.jsxs("div",{className:"mui-ss-confirm-btns",children:[t.jsx("button",{ref:T,type:"button",className:"mui-ss-confirm-btn danger",onClick:()=>ee(i,"delete"),children:n.confirmDelete}),t.jsx("button",{type:"button",className:"mui-ss-confirm-btn",onClick:()=>ie(i.id),children:n.cancel})]})]}):t.jsxs("div",{className:"mui-ss-row",children:[t.jsxs("button",{ref:l=>{l?v.current.set(i.id,l):v.current.delete(i.id)},type:"button",className:"mui-ss-select","aria-current":a?"true":void 0,onClick:()=>le(i),children:[t.jsx("span",{className:"mui-ss-lead",children:i.unread?t.jsx("i",{className:"mui-ss-unread",role:"img","aria-label":n.unreadAria}):t.jsx("i",{className:"mui-ss-lead-placeholder","aria-hidden":"true"})}),t.jsxs("span",{className:"mui-ss-main",children:[t.jsx("span",{className:"mui-ss-title-row",children:t.jsx("span",{className:"mui-ss-title",children:i.title})}),c==="time"&&i.project||i.attention||i.updatedAt?t.jsxs("span",{className:"mui-ss-meta",children:[c==="time"&&i.project&&t.jsx("span",{className:"mui-ss-proj",children:i.project}),i.attention&&t.jsx("span",{className:"mui-ss-attn",children:n.attentionBadge}),i.updatedAt&&t.jsx("span",{className:"mui-ss-time",children:i.updatedAt})]}):null]})]}),t.jsxs("div",{className:"mui-ss-actions",children:[t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":n.renameAria(i.title),title:n.rename,onClick:()=>ce(i),children:t.jsx(ke,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":n.archiveAria(i.title),title:n.archive,onClick:()=>ee(i,"archive"),children:t.jsx(Re,{})}),t.jsx("button",{type:"button",className:"mui-ss-act danger","aria-label":n.deleteAria(i.title),title:n.delete,onClick:()=>pe(i.id),children:t.jsx(De,{})})]})]})]},i.id)})})})]},e.key))}),M&&t.jsxs("div",{className:"mui-ss-foot",children:[t.jsxs("span",{className:"mui-ss-exec",children:[t.jsx("i",{className:`mui-ss-exec-dot ${M.online?"online":"offline"}`,"aria-hidden":"true"}),t.jsx("span",{className:"mui-ss-exec-label",children:M.online?n.executorOnline:n.executorOffline})]}),t.jsx("span",{className:"mui-ss-exec-count",children:M.countText})]})]})})})}const Me=`
.mui-ss,.mui-ss *{box-sizing:border-box}
.mui-ss{
  container:mui-ss / inline-size;
  --mui-ss-amber-text:var(--mui-amber);
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13px/1.45 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-ss{--mui-ss-amber-text:var(--mui-amber)}
.mui-ss-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-ss-top{
  padding:10px 10px 9px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-panel);
  flex:none;
}
.mui-ss-search{
  position:relative;
  display:flex;
  align-items:center;
}
.mui-ss-search-icon{
  position:absolute;
  left:9.5px;
  color:var(--mui-faint);
  pointer-events:none;
}
.mui-ss-search-input{
  min-width:0;
  width:100%;
  height:32px;
  padding:0 28px 0 29px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color .15s ease-out,background-color .15s ease-out,box-shadow .15s ease-out;
}
.mui-ss-search-input::placeholder{color:var(--mui-faint)}
.mui-ss-search-input:focus-visible{
  outline:none;
  background:var(--mui-bg);
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-ss-search-clear{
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
.mui-ss-search-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ss-search-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}

.mui-ss-scroll{
  position:relative;
  flex:1 1 auto;
  min-height:0;
  max-height:360px;
  overflow-y:auto;
  scrollbar-width:thin;
  padding-bottom:6px;
}
.mui-ss-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:28px 14px;
  text-align:center;
  color:var(--mui-muted);
  font-size:12.5px;
}
.mui-ss-reset-btn{
  height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,transform .14s ease-out;
}
.mui-ss-reset-btn:hover{background:var(--mui-surface-2)}
.mui-ss-reset-btn:active{transform:scale(.97)}
.mui-ss-reset-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}

.mui-ss-group + .mui-ss-group{margin-top:4px}
.mui-ss-group-head{
  position:sticky;
  top:0;
  z-index:3;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:7px 12px 5px;
  background:color-mix(in srgb,var(--mui-panel) 92%,transparent);
  backdrop-filter:blur(8px);
  font:650 10.5px/1.2 var(--mui-font);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-faint);
}
.mui-ss-group-label{
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-group-count{
  flex:none;
  font-variant-numeric:tabular-nums;
  color:var(--mui-faint);
}

.mui-ss-list{
  position:relative;
  list-style:none;
  margin:0;
  padding:0 6px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-ss-item{
  --mui-ss-row-bg:var(--mui-panel);
  position:relative;
  border-radius:9px;
  transition:background-color .15s ease-out;
}
.mui-ss-item:hover{
  --mui-ss-row-bg:var(--mui-surface);
  background:var(--mui-surface);
}
.mui-ss-item.is-active{
  --mui-ss-row-bg:var(--mui-surface-2);
  background:var(--mui-surface-2);
}
.mui-ss-item.is-editing{
  background:var(--mui-surface);
}
.mui-ss-item.is-confirming{
  background:var(--mui-red-soft);
}
.mui-ss-active-rail{
  position:absolute;
  left:2px;
  top:7px;
  bottom:7px;
  width:3px;
  border-radius:99px;
  background:var(--mui-blue);
  z-index:2;
}

.mui-ss-row{
  position:relative;
  display:flex;
  align-items:center;
  min-width:0;
}
.mui-ss-select{
  display:flex;
  align-items:flex-start;
  gap:7px;
  width:100%;
  min-width:0;
  padding:7.5px 10px 7.5px 9px;
  border:0;
  border-radius:9px;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
  cursor:pointer;
}
.mui-ss-select:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:-2px;
}

.mui-ss-lead{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:10px;
  height:18px;
  flex:none;
}
.mui-ss-unread{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-ss-lead-placeholder{
  width:6px;
  height:6px;
}

.mui-ss-main{
  display:flex;
  flex-direction:column;
  gap:2.5px;
  flex:1;
  min-width:0;
}
.mui-ss-title-row{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
}
.mui-ss-title{
  flex:1;
  min-width:0;
  font-size:13px;
  font-weight:520;
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-item.is-active .mui-ss-title{font-weight:620}

.mui-ss-meta{
  display:flex;
  align-items:center;
  gap:5px;
  flex-wrap:wrap;
  min-width:0;
}
.mui-ss-proj{
  padding:0 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:550 10.5px/16px var(--mui-font);
  max-width:110px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-item.is-active .mui-ss-proj{background:var(--mui-panel)}
.mui-ss-attn{
  display:inline-flex;
  align-items:center;
  padding:0 6.5px;
  border-radius:999px;
  background:var(--mui-amber-soft);
  color:var(--mui-ss-amber-text);
  font:600 10.5px/16px var(--mui-font);
  white-space:nowrap;
}
.mui-ss-time{
  font-size:11px;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}

.mui-ss-actions{
  position:absolute;
  right:5px;
  top:50%;
  transform:translateY(-50%);
  display:inline-flex;
  align-items:center;
  gap:1px;
  padding:2px 2px 2px 12px;
  border-radius:7px;
  background:linear-gradient(90deg,transparent,var(--mui-ss-row-bg) 24%);
  opacity:0;
  transition:opacity .14s ease-out;
}
.mui-ss-item:hover .mui-ss-actions,
.mui-ss-item:focus-within .mui-ss-actions{
  opacity:1;
}
@media (hover: none) and (pointer: coarse){
  .mui-ss-select{padding-right:84px}
  .mui-ss-actions{opacity:1;background:none;padding-left:2px}
}

.mui-ss-act{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color .14s ease-out,color .14s ease-out,transform .12s ease-out;
}
.mui-ss-act:hover{
  background:var(--mui-panel);
  color:var(--mui-text);
  box-shadow:var(--mui-shadow-sm);
}
.mui-ss-act.danger:hover{
  background:var(--mui-red-soft);
  color:var(--mui-red);
  box-shadow:none;
}
.mui-ss-act:active{transform:scale(.93)}
.mui-ss-act:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:1px;
}

.mui-ss-inline-edit{
  display:flex;
  align-items:center;
  gap:4px;
  padding:5px 6px;
}
.mui-ss-rename-input{
  flex:1;
  min-width:0;
  height:26px;
  padding:0 8px;
  border:1px solid var(--mui-blue);
  border-radius:6px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
}
.mui-ss-rename-input:focus-visible{
  outline:2px solid var(--mui-blue-soft);
  outline-offset:0;
}
.mui-ss-mini-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  padding:0;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  flex:none;
}
.mui-ss-mini-btn:hover{background:var(--mui-surface-2)}
.mui-ss-mini-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-ss-mini-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}

.mui-ss-confirm{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:6.5px 8px 6.5px 10px;
}
.mui-ss-confirm-text{
  min-width:0;
  font-size:12px;
  font-weight:600;
  color:var(--mui-red);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-confirm-btns{
  display:inline-flex;
  align-items:center;
  gap:4px;
  flex:none;
}
.mui-ss-confirm-btn{
  height:24px;
  padding:0 8.5px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:550 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .14s ease-out,transform .12s ease-out,opacity .14s ease-out;
}
.mui-ss-confirm-btn:hover{background:var(--mui-surface-2)}
.mui-ss-confirm-btn.danger{
  background:var(--mui-red);
  border-color:var(--mui-red);
  color:#ffffff;
}
.mui-ss-confirm-btn.danger:hover{opacity:.9;background:var(--mui-red)}
.mui-ss-confirm-btn:active{transform:scale(.96)}
.mui-ss-confirm-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}

.mui-ss-foot{
  flex-wrap:wrap;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:9px 12px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  font-size:12px;
  flex:none;
}
.mui-ss-exec{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-width:0;
}
.mui-ss-exec-dot{
  width:7.5px;
  height:7.5px;
  border-radius:50%;
  flex:none;
}
.mui-ss-exec-dot.online{
  background:var(--mui-green);
  box-shadow:0 0 0 3px var(--mui-green-soft);
  animation:mui-ss-pulse 2.2s ease-in-out infinite;
}
.mui-ss-exec-dot.offline{
  background:var(--mui-faint);
}
@keyframes mui-ss-pulse{
  0%,100%{opacity:1}
  50%{opacity:.5}
}
.mui-ss-exec-label{
  font-weight:560;
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-exec-count{
  flex:none;
  font:550 11px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}

@media (prefers-reduced-motion: reduce){
  .mui-ss-exec-dot.online{animation:none}
  .mui-ss-search-input,
  .mui-ss-reset-btn,
  .mui-ss-item,
  .mui-ss-actions,
  .mui-ss-act,
  .mui-ss-confirm-btn{transition:none}
}
`;export{$e as SessionSidebar};
