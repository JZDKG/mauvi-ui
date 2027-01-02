import{r as u,c as xe,u as he,b as ve,j as t,M as ge,L as be,m as V,e as Y,C as ye,x as we,g as re,A as je,f as ke,y as Ne}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const Se={actionFailed:"Could not complete the request. Please try again.",sidebarAria:"Agent sessions",searchPlaceholder:"Filter sessions…",searchAria:"Filter sessions",clearSearchAria:"Clear search query",clearSearch:"Clear filter",groupToday:"Today",groupYesterday:"Yesterday",groupEarlier:"Earlier",ungroupedProject:"General",unreadAria:"Unread updates",attentionBadge:"Needs input",rename:"Rename",renameAria:o=>`Rename ${o}`,renameInputAria:"Session title",saveRename:"Save title",archive:"Archive",archiveAria:o=>`Archive ${o}`,delete:"Delete",deleteAria:o=>`Delete ${o}`,confirmDeletePrompt:"Delete session?",confirmDelete:"Delete",cancel:"Cancel",emptySessions:"No active sessions yet.",emptyFiltered:"No sessions match this filter.",executorOnline:"Executor online",executorOffline:"Executor offline",executorCount:(o,c)=>`${o} / ${c} online`,announceSelected:o=>`Selected session: ${o}`,announceRenamed:o=>`Renamed session to ${o}`,announceArchived:o=>`Archived session: ${o}`,announceDeleted:o=>`Deleted session: ${o}`},w=Y.ease.out,Ae=Y.spring.snappy,Ce=Y.spring.snappy;function Re(o){if(!o)return"today";const c=o.trim().toLowerCase();if(!c||c==="now"||c==="just now"||c.includes("today")||/^\d+\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)\b/.test(c)||/刚刚|今天|秒|分钟|小时/.test(c))return"today";if(c.includes("yesterday")||/^1\s*(d|day)\b/.test(c)||/昨天/.test(c))return"yesterday";if(/^\d{4}-\d{2}-\d{2}/.test(c)){const d=Date.parse(o);if(!Number.isNaN(d)){const f=(Date.now()-d)/864e5;return f<1?"today":f<2?"yesterday":"earlier"}}return"earlier"}function Me(){return t.jsxs("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[t.jsx("rect",{x:"3",y:"4",width:"18",height:"4",rx:"1"}),t.jsx("path",{d:"M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"})]})}function De(){return t.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})})}function ze({sessions:o,groupBy:c="project",activeId:d,query:f,onQueryChange:E,onSelect:I,onRename:j,onArchive:se,onDelete:ae,labels:_}){const n=u.useMemo(()=>xe(Se,_),[_]),p=he(),k=u.useId(),x=ve(),[ne,oe]=u.useState(""),[ue,$]=u.useState(()=>{var e;return d??((e=o[0])==null?void 0:e.id)}),[K,U]=u.useState(()=>new Set),[W,H]=u.useState(()=>new Map),[X,J]=u.useState(()=>new Set),[N,v]=u.useState(null),[Z,z]=u.useState(""),[L,h]=u.useState(null),[le,O]=u.useState(""),Q=u.useRef(new Map(o.map(e=>[e.id,e.title]))),S=u.useRef(null),F=u.useRef(null),T=u.useRef(null),g=u.useRef(new Map),A=u.useRef(null),q=u.useRef(!1),b=f!==void 0?f:ne,C=d!==void 0?d:ue;u.useEffect(()=>{const e=new Set(o.map(r=>r.id));U(r=>{let s=!1;const l=new Set(r);for(const y of r)e.has(y)||(l.delete(y),s=!0);return s?l:r});const i=Q.current;Q.current=new Map(o.map(r=>[r.id,r.title])),H(r=>{const s=new Map;for(const l of o){const y=r.get(l.id);y&&i.get(l.id)===l.title&&s.set(l.id,y)}return s.size===r.size?r:s});const a=new Set(o.filter(r=>r.unread).map(r=>r.id));J(r=>{const s=new Set([...r].filter(l=>a.has(l)));return s.size===r.size?r:s}),d===void 0&&$(r=>{var s;return r&&e.has(r)?r:(s=o[0])==null?void 0:s.id}),v(r=>r&&!e.has(r)?null:r),h(r=>r&&!e.has(r)?null:r)},[o,d]),u.useEffect(()=>{if(N&&F.current){const e=F.current;e.focus({preventScroll:!0}),e.select()}},[N]),u.useEffect(()=>{L&&T.current&&T.current.focus({preventScroll:!0})},[L]);const m=u.useMemo(()=>o.filter(e=>!K.has(e.id)).map(e=>({...e,title:W.get(e.id)??e.title,unread:X.has(e.id)?!1:e.unread})),[o,K,W,X]),B=u.useMemo(()=>{const e=b.trim().toLowerCase();return e?m.filter(i=>i.title.toLowerCase().includes(e)||i.project&&i.project.toLowerCase().includes(e)):m},[m,b]),R=u.useMemo(()=>{var i;if(c==="time"){const a={today:[],yesterday:[],earlier:[]};for(const s of B)a[Re(s.updatedAt)].push(s);const r={today:n.groupToday,yesterday:n.groupYesterday,earlier:n.groupEarlier};return["today","yesterday","earlier"].filter(s=>a[s].length>0).map(s=>({key:`time-${s}`,label:r[s],items:a[s]}))}const e=new Map;for(const a of B){const r=((i=a.project)==null?void 0:i.trim())||n.ungroupedProject,s=e.get(r);s?s.push(a):e.set(r,[a])}return Array.from(e.entries()).map(([a,r])=>({key:`proj-${a}`,label:a,items:r}))},[B,c,n]),P=u.useMemo(()=>R.flatMap(e=>e.items),[R]);u.useEffect(()=>{var e,i;if(A.current){const a=A.current;A.current=null,(e=g.current.get(a))==null||e.focus({preventScroll:!0})}else q.current&&(q.current=!1,(i=S.current)==null||i.focus({preventScroll:!0}))},[P]);const G=e=>{f===void 0&&oe(e),E==null||E(e)},ce=e=>{d===void 0&&$(e.id),e.unread&&d===void 0&&J(i=>new Set(i).add(e.id)),h(null),O(n.announceSelected(e.title)),I==null||I(e.id)},de=e=>{h(null),v(e.id),z(e.title)},M=e=>{const i=e??N;v(null),z(""),i&&window.requestAnimationFrame(()=>{var a;(a=g.current.get(i))==null||a.focus({preventScroll:!0})})},ee=e=>{const i=Z.trim();if(!i||i===e.title){M(e.id);return}x.run(()=>j==null?void 0:j(e.id,i),()=>{j||H(a=>new Map(a).set(e.id,i)),O(n.announceRenamed(i)),M(e.id)})},me=(e,i)=>{e.nativeEvent.isComposing||x.busy||(e.key==="Escape"?(e.preventDefault(),e.stopPropagation(),M(i.id)):e.key==="Enter"&&(e.preventDefault(),ee(i)))},pe=e=>{var r,s;const i=P.findIndex(l=>l.id===e),a=P.filter(l=>l.id!==e);a.length>0?A.current=a[Math.min(Math.max(0,i),a.length-1)].id:q.current=!0,d===void 0&&C===e&&$(((r=a[0])==null?void 0:r.id)??((s=m.find(l=>l.id!==e))==null?void 0:s.id))},ie=(e,i)=>{const a=i==="archive"?se:ae;x.run(()=>a==null?void 0:a(e.id),()=>{v(null),h(null),pe(e.id),a||U(r=>new Set(r).add(e.id)),O(i==="archive"?n.announceArchived(e.title):n.announceDeleted(e.title))})},fe=e=>{v(null),h(e)},te=e=>{h(null),window.requestAnimationFrame(()=>{var i;(i=g.current.get(e))==null||i.focus({preventScroll:!0})})},D=u.useMemo(()=>{const e=m.filter(s=>typeof s.executorOnline=="boolean"),i=m.find(s=>s.id===C);if(e.length===0)return null;const a=e.filter(s=>s.executorOnline===!0).length;return{online:typeof(i==null?void 0:i.executorOnline)=="boolean"?i.executorOnline:a>0,countText:n.executorCount(a,e.length)}},[m,C,n]);return t.jsx(ge,{reducedMotion:"user",children:t.jsx(be,{id:k,children:t.jsxs(V.aside,{className:"mui-anim mui-ss","aria-label":n.sidebarAria,initial:p?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:p?0:.22,ease:w},children:[t.jsx(ye,{name:"SessionSidebar",css:Ee}),t.jsx("span",{className:"mui-ss-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:le}),x.failed&&t.jsx("p",{className:"mui-action-error",role:"alert",children:n.actionFailed}),t.jsx("div",{className:"mui-ss-top",role:"search",children:t.jsxs("div",{className:"mui-ss-search",children:[t.jsx(we,{size:13.5,className:"mui-ss-search-icon"}),t.jsx("input",{ref:S,id:`${k}-search`,name:"session-search",type:"text",value:b,onChange:e=>G(e.target.value),placeholder:n.searchPlaceholder,readOnly:x.busy,"aria-label":n.searchAria,className:"mui-ss-search-input"}),b&&t.jsx("button",{type:"button",className:"mui-ss-search-clear","aria-label":n.clearSearchAria,onClick:()=>{var e;G(""),(e=S.current)==null||e.focus()},children:t.jsx(re,{size:12})})]})}),t.jsx("div",{className:"mui-ss-scroll",children:m.length===0?t.jsx("div",{className:"mui-ss-empty",children:t.jsx("span",{children:n.emptySessions})}):R.length===0?t.jsxs("div",{className:"mui-ss-empty",children:[t.jsx("span",{children:n.emptyFiltered}),b&&t.jsx("button",{type:"button",className:"mui-ss-reset-btn",onClick:()=>{var e;G(""),(e=S.current)==null||e.focus()},children:n.clearSearch})]}):R.map(e=>t.jsxs("div",{className:"mui-ss-group",children:[t.jsxs("div",{className:"mui-ss-group-head",children:[t.jsx("span",{className:"mui-ss-group-label",children:e.label}),t.jsx("span",{className:"mui-ss-group-count",children:e.items.length})]}),t.jsx("ul",{className:"mui-ss-list",inert:x.busy,role:"list","aria-label":e.label,children:t.jsx(je,{mode:"popLayout",initial:!1,children:e.items.map(i=>{const a=i.id===C,r=N===i.id,s=L===i.id;return t.jsxs(V.li,{layout:p?!1:"position",className:`mui-ss-item ${a?"is-active":""} ${r?"is-editing":""} ${s?"is-confirming":""}`,initial:p?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0,scale:1},exit:p?{opacity:0}:{opacity:0,x:-16,scale:.97},transition:p?{duration:0}:{layout:Ae,opacity:{duration:.17,ease:w},x:{duration:.18,ease:w},y:{duration:.18,ease:w},scale:{duration:.17,ease:w}},children:[a&&!r&&!s&&t.jsx(V.span,{layoutId:`${k}-active-rail`,className:"mui-ss-active-rail","aria-hidden":"true",transition:p?{duration:0}:Ce}),r?t.jsxs("div",{className:"mui-ss-inline-edit",children:[t.jsx("input",{ref:F,id:`${k}-rename-${i.id}`,name:"session-title",type:"text",value:Z,"aria-label":n.renameInputAria,className:"mui-ss-rename-input",onChange:l=>z(l.target.value),onKeyDown:l=>me(l,i)}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn primary","aria-label":n.saveRename,onClick:()=>ee(i),children:t.jsx(ke,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn","aria-label":n.cancel,onClick:()=>M(i.id),children:t.jsx(re,{size:12})})]}):s?t.jsxs("div",{className:"mui-ss-confirm",onKeyDown:l=>{l.key==="Escape"&&(l.preventDefault(),l.stopPropagation(),te(i.id))},children:[t.jsx("span",{className:"mui-ss-confirm-text",children:n.confirmDeletePrompt}),t.jsxs("div",{className:"mui-ss-confirm-btns",children:[t.jsx("button",{ref:T,type:"button",className:"mui-ss-confirm-btn danger",onClick:()=>ie(i,"delete"),children:n.confirmDelete}),t.jsx("button",{type:"button",className:"mui-ss-confirm-btn",onClick:()=>te(i.id),children:n.cancel})]})]}):t.jsxs("div",{className:"mui-ss-row",children:[t.jsxs("button",{ref:l=>{l?g.current.set(i.id,l):g.current.delete(i.id)},type:"button",className:"mui-ss-select","aria-current":a?"true":void 0,onClick:()=>ce(i),children:[t.jsx("span",{className:"mui-ss-lead",children:i.unread?t.jsx("i",{className:"mui-ss-unread",role:"img","aria-label":n.unreadAria}):t.jsx("i",{className:"mui-ss-lead-placeholder","aria-hidden":"true"})}),t.jsxs("span",{className:"mui-ss-main",children:[t.jsx("span",{className:"mui-ss-title-row",children:t.jsx("span",{className:"mui-ss-title",children:i.title})}),c==="time"&&i.project||i.attention||i.updatedAt?t.jsxs("span",{className:"mui-ss-meta",children:[c==="time"&&i.project&&t.jsx("span",{className:"mui-ss-proj",children:i.project}),i.attention&&t.jsx("span",{className:"mui-ss-attn",children:n.attentionBadge}),i.updatedAt&&t.jsx("span",{className:"mui-ss-time",children:i.updatedAt})]}):null]})]}),t.jsxs("div",{className:"mui-ss-actions",children:[t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":n.renameAria(i.title),title:n.rename,onClick:()=>de(i),children:t.jsx(Ne,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":n.archiveAria(i.title),title:n.archive,onClick:()=>ie(i,"archive"),children:t.jsx(Me,{})}),t.jsx("button",{type:"button",className:"mui-ss-act danger","aria-label":n.deleteAria(i.title),title:n.delete,onClick:()=>fe(i.id),children:t.jsx(De,{})})]})]})]},i.id)})})})]},e.key))}),D&&t.jsxs("div",{className:"mui-ss-foot",children:[t.jsxs("span",{className:"mui-ss-exec",children:[t.jsx("i",{className:`mui-ss-exec-dot ${D.online?"online":"offline"}`,"aria-hidden":"true"}),t.jsx("span",{className:"mui-ss-exec-label",children:D.online?n.executorOnline:n.executorOffline})]}),t.jsx("span",{className:"mui-ss-exec-count",children:D.countText})]})]})})})}const Ee=`
.mui-ss,.mui-ss *{box-sizing:border-box}
.mui-ss{
  container:mui-ss / inline-size;
  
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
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
.mui-ss-search-clear:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-reset-btn:hover{background:var(--mui-surface-2)}
.mui-ss-reset-btn:active{transform:scale(.97)}
.mui-ss-reset-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}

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
  font:var(--mui-weight-strong) 10.5px/1.2 var(--mui-font);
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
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
  outline:2px solid var(--mui-focus);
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
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-item.is-active .mui-ss-title{font-weight:var(--mui-weight-strong)}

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
  font:var(--mui-weight-medium) 10.5px/16px var(--mui-font);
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
  color:var(--mui-amber);
  font:var(--mui-weight-medium) 10.5px/16px var(--mui-font);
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
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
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
  outline:2px solid var(--mui-focus);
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
.mui-ss-mini-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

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
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-confirm-btn:hover{background:var(--mui-surface-2)}
.mui-ss-confirm-btn.danger{
  background:var(--mui-red);
  border-color:var(--mui-red);
  color:#ffffff;
}
.mui-ss-confirm-btn.danger:hover{opacity:.9;background:var(--mui-red)}
.mui-ss-confirm-btn:active{transform:scale(.96)}
.mui-ss-confirm-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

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
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-exec-count{
  flex:none;
  font:var(--mui-weight-medium) 11px/1 var(--mui-mono);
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
`;export{ze as SessionSidebar};
