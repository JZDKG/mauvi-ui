import{r as a,c as Ge,u as Ve,b as Ye,j as i,M as _e,L as Ke,m as ue,e as le,C as Ue,x as We,g as Re,A as He,f as Xe,y as Je}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const Ze={actionFailed:"Could not complete the request. Please try again.",sidebarAria:"Agent sessions",searchPlaceholder:"Filter sessions…",searchAria:"Filter sessions",clearSearchAria:"Clear search query",clearSearch:"Clear filter",groupToday:"Today",groupYesterday:"Yesterday",groupEarlier:"Earlier",ungroupedProject:"General",unreadAria:"Unread updates",attentionBadge:"Needs input",rename:"Rename",renameAria:l=>`Rename ${l}`,renameInputAria:"Session title",saveRename:"Save title",archive:"Archive",archiveAria:l=>`Archive ${l}`,delete:"Delete",deleteAria:l=>`Delete ${l}`,confirmDeletePrompt:"Delete session?",confirmDelete:"Delete",cancel:"Cancel",emptySessions:"No active sessions yet.",emptyFiltered:"No sessions match this filter.",executorOnline:"Executor online",executorOffline:"Executor offline",executorCount:(l,c)=>`${l} / ${c} online`,announceSelected:l=>`Selected session: ${l}`,announceRenamed:l=>`Renamed session to ${l}`,announceArchived:l=>`Archived session: ${l}`,announceDeleted:l=>`Deleted session: ${l}`},z=le.ease.out,Qe=le.spring.snappy,ei=le.spring.snappy;function ii(l){if(!l)return"today";const c=l.trim().toLowerCase();if(!c||c==="now"||c==="just now"||c.includes("today")||/^\d+\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)\b/.test(c)||/刚刚|今天|秒|分钟|小时/.test(c))return"today";if(c.includes("yesterday")||/^1\s*(d|day)\b/.test(c)||/昨天/.test(c))return"yesterday";if(/^\d{4}-\d{2}-\d{2}/.test(c)){const w=Date.parse(l);if(!Number.isNaN(w)){const h=(Date.now()-w)/864e5;return h<1?"today":h<2?"yesterday":"earlier"}}return"earlier"}function ti(){return i.jsxs("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("rect",{x:"3",y:"4",width:"18",height:"4",rx:"1"}),i.jsx("path",{d:"M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"})]})}function si(){return i.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:i.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})})}function oi({browse:l,locale:c,pageSize:w,onSearch:h,onLoadMore:T,hasMore:De,loading:A,error:K,onRetry:ce,sessions:d,groupBy:$="project",activeId:x,query:U,onQueryChange:W,onSelect:H,onRename:L,onArchive:Ee,onDelete:Me,labels:de}){const o=a.useMemo(()=>Ge(Ze,de),[de]),v=Ve(),O=a.useId(),j=Ye(),[Ie,ze]=a.useState(""),[Te,X]=a.useState(()=>{var e;return x??((e=d[0])==null?void 0:e.id)}),[me,pe]=a.useState(()=>new Set),[fe,xe]=a.useState(()=>new Map),[he,ve]=a.useState(()=>new Set),[F,C]=a.useState(null),[be,J]=a.useState(""),[Z,k]=a.useState(null),[$e,Q]=a.useState(""),ge=a.useRef(new Map(d.map(e=>[e.id,e.title]))),q=a.useRef(null),ee=a.useRef(null),ie=a.useRef(null),R=a.useRef(new Map),B=a.useRef(null),te=a.useRef(!1),p=U!==void 0?U:Ie,b=c==="zh",[g,ye]=a.useState(!1),[N,Le]=a.useState(!1),[we,se]=a.useState(1),P=a.useRef(null),m=!!h,G=a.useRef(h);a.useEffect(()=>{G.current=h},[h]);const[D,re]=a.useState(!1);a.useEffect(()=>{if(se(1),P.current&&(P.current.scrollTop=0),!m){re(!1);return}const e=new AbortController;re(!0);const t=setTimeout(()=>{var r;re(!1),(r=G.current)==null||r.call(G,{search:p.trim(),scope:N?"all":"title",attention:g},e.signal)},p.trim()?250:0);return()=>{clearTimeout(t),e.abort()}},[m,p,N,g]);const E=x!==void 0?x:Te;a.useEffect(()=>{const e=new Set(d.map(s=>s.id));pe(s=>{let n=!1;const u=new Set(s);for(const I of s)e.has(I)||(u.delete(I),n=!0);return n?u:s});const t=ge.current;ge.current=new Map(d.map(s=>[s.id,s.title])),xe(s=>{const n=new Map;for(const u of d){const I=s.get(u.id);I&&t.get(u.id)===u.title&&n.set(u.id,I)}return n.size===s.size?s:n});const r=new Set(d.filter(s=>s.unread).map(s=>s.id));ve(s=>{const n=new Set([...s].filter(u=>r.has(u)));return n.size===s.size?s:n}),x===void 0&&!m&&X(s=>{var n;return s&&e.has(s)?s:(n=d[0])==null?void 0:n.id}),C(s=>s&&!e.has(s)?null:s),k(s=>s&&!e.has(s)?null:s)},[d,x,m]),a.useEffect(()=>{if(F&&ee.current){const e=ee.current;e.focus({preventScroll:!0}),e.select()}},[F]),a.useEffect(()=>{Z&&ie.current&&ie.current.focus({preventScroll:!0})},[Z]);const f=a.useMemo(()=>d.filter(e=>!me.has(e.id)).map(e=>({...e,title:fe.get(e.id)??e.title,unread:he.has(e.id)?!1:e.unread})),[d,me,fe,he]),M=a.useMemo(()=>{if(m)return f;const e=p.trim().toLowerCase();return f.filter(t=>{var r,s;return(!g||t.attention)&&(!e||t.title.toLowerCase().includes(e)||((r=t.project)==null?void 0:r.toLowerCase().includes(e))||N&&((s=t.searchText)==null?void 0:s.toLowerCase().includes(e)))})},[f,m,p,g,N]),S=!m&&w&&w>=1?Math.floor(w):void 0,y=a.useMemo(()=>S?M.slice(0,we*S):M,[M,we,S]),je=m?De:y.length<M.length,ae=M.findIndex(e=>e.id===E),[ke,Ne]=a.useState(!1);a.useEffect(()=>{var e,t;ke&&((t=(e=P.current)==null?void 0:e.querySelector('[aria-current="true"]'))==null||t.focus(),Ne(!1))},[ke,y]);const V=a.useMemo(()=>{var t;if($==="time"){const r={today:[],yesterday:[],earlier:[]};for(const n of y)r[ii(n.updatedAt)].push(n);const s={today:o.groupToday,yesterday:o.groupYesterday,earlier:o.groupEarlier};return["today","yesterday","earlier"].filter(n=>r[n].length>0).map(n=>({key:`time-${n}`,label:s[n],items:r[n]}))}const e=new Map;for(const r of y){const s=((t=r.project)==null?void 0:t.trim())||o.ungroupedProject,n=e.get(s);n?n.push(r):e.set(s,[r])}return Array.from(e.entries()).map(([r,s])=>({key:`proj-${r}`,label:r,items:s}))},[y,$,o]),ne=a.useMemo(()=>V.flatMap(e=>e.items),[V]);a.useEffect(()=>{var e,t;if(B.current){const r=B.current;B.current=null,(e=R.current.get(r))==null||e.focus({preventScroll:!0})}else te.current&&(te.current=!1,(t=q.current)==null||t.focus({preventScroll:!0}))},[ne]);const oe=e=>{U===void 0&&ze(e),W==null||W(e)},Oe=e=>{x===void 0&&X(e.id),e.unread&&x===void 0&&ve(t=>new Set(t).add(e.id)),k(null),Q(o.announceSelected(e.title)),H==null||H(e.id)},Fe=e=>{k(null),C(e.id),J(e.title)},Y=e=>{const t=e??F;C(null),J(""),t&&window.requestAnimationFrame(()=>{var r;(r=R.current.get(t))==null||r.focus({preventScroll:!0})})},Se=e=>{const t=be.trim();if(!t||t===e.title){Y(e.id);return}j.run(()=>L==null?void 0:L(e.id,t),()=>{L||xe(r=>new Map(r).set(e.id,t)),Q(o.announceRenamed(t)),Y(e.id)})},qe=(e,t)=>{e.nativeEvent.isComposing||j.busy||(e.key==="Escape"?(e.preventDefault(),e.stopPropagation(),Y(t.id)):e.key==="Enter"&&(e.preventDefault(),Se(t)))},Be=e=>{var s,n;const t=ne.findIndex(u=>u.id===e),r=ne.filter(u=>u.id!==e);r.length>0?B.current=r[Math.min(Math.max(0,t),r.length-1)].id:te.current=!0,x===void 0&&E===e&&X(((s=r[0])==null?void 0:s.id)??((n=f.find(u=>u.id!==e))==null?void 0:n.id))},Ae=(e,t)=>{const r=t==="archive"?Ee:Me;j.run(()=>r==null?void 0:r(e.id),()=>{C(null),k(null),Be(e.id),r||pe(s=>new Set(s).add(e.id)),Q(t==="archive"?o.announceArchived(e.title):o.announceDeleted(e.title))})},Pe=e=>{C(null),k(e)},Ce=e=>{k(null),window.requestAnimationFrame(()=>{var t;(t=R.current.get(e))==null||t.focus({preventScroll:!0})})},_=a.useMemo(()=>{const e=f.filter(n=>typeof n.executorOnline=="boolean"),t=f.find(n=>n.id===E);if(e.length===0)return null;const r=e.filter(n=>n.executorOnline===!0).length;return{online:typeof(t==null?void 0:t.executorOnline)=="boolean"?t.executorOnline:r>0,countText:o.executorCount(r,e.length)}},[f,E,o]);return i.jsx(_e,{reducedMotion:"user",children:i.jsx(Ke,{id:O,children:i.jsxs(ue.aside,{className:"mui-anim mui-ss","aria-label":o.sidebarAria,initial:v?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:v?0:.22,ease:z},children:[i.jsx(Ue,{name:"SessionSidebar",css:ri}),i.jsx("span",{className:"mui-ss-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:$e}),j.failed&&i.jsx("p",{className:"mui-action-error",role:"alert",children:o.actionFailed}),i.jsx("div",{className:"mui-ss-top",role:"search",children:i.jsxs("div",{className:"mui-ss-search",children:[i.jsx(We,{size:13.5,className:"mui-ss-search-icon"}),i.jsx("input",{ref:q,id:`${O}-search`,name:"session-search",type:"text",value:p,onChange:e=>oe(e.target.value),placeholder:o.searchPlaceholder,readOnly:j.busy,"aria-label":o.searchAria,className:"mui-ss-search-input"}),p&&i.jsx("button",{type:"button",className:"mui-ss-search-clear","aria-label":o.clearSearchAria,onClick:()=>{var e;oe(""),(e=q.current)==null||e.focus()},children:i.jsx(Re,{size:12})})]})}),l&&i.jsxs("div",{className:"mui-ss-tools",children:[i.jsx("button",{type:"button","aria-pressed":!g,onClick:()=>ye(!1),children:b?"全部":"All"}),i.jsx("button",{type:"button","aria-pressed":g,onClick:()=>ye(!0),children:b?"需要处理":"Needs input"}),i.jsx("button",{type:"button","aria-pressed":N,onClick:()=>Le(!N),children:b?"全文":"Full text"})]}),K&&i.jsxs("div",{className:"mui-ss-tools",role:"alert",children:[K,ce&&i.jsx("button",{type:"button",disabled:A||D,onClick:ce,children:b?"重试":"Retry"})]}),i.jsx("div",{className:"mui-ss-scroll",ref:P,"aria-busy":A||D,children:(A||D||K)&&!f.length?null:f.length===0&&!g&&!p?i.jsx("div",{className:"mui-ss-empty",children:i.jsx("span",{children:o.emptySessions})}):V.length===0?i.jsxs("div",{className:"mui-ss-empty",children:[i.jsx("span",{children:o.emptyFiltered}),p&&i.jsx("button",{type:"button",className:"mui-ss-reset-btn",onClick:()=>{var e;oe(""),(e=q.current)==null||e.focus()},children:o.clearSearch})]}):V.map(e=>i.jsxs("div",{className:"mui-ss-group",children:[i.jsxs("div",{className:"mui-ss-group-head",children:[i.jsx("span",{className:"mui-ss-group-label",children:e.label}),i.jsx("span",{className:"mui-ss-group-count",children:e.items.length})]}),i.jsx("ul",{className:"mui-ss-list",inert:j.busy,role:"list","aria-label":e.label,children:i.jsx(He,{mode:"popLayout",initial:!1,children:e.items.map(t=>{const r=t.id===E,s=F===t.id,n=Z===t.id;return i.jsxs(ue.li,{layout:v?!1:"position",className:`mui-ss-item ${r?"is-active":""} ${s?"is-editing":""} ${n?"is-confirming":""}`,initial:v?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0,scale:1},exit:v?{opacity:0}:{opacity:0,x:-16,scale:.97},transition:v?{duration:0}:{layout:Qe,opacity:{duration:.17,ease:z},x:{duration:.18,ease:z},y:{duration:.18,ease:z},scale:{duration:.17,ease:z}},children:[r&&!s&&!n&&i.jsx(ue.span,{layoutId:`${O}-active-rail`,className:"mui-ss-active-rail","aria-hidden":"true",transition:v?{duration:0}:ei}),s?i.jsxs("div",{className:"mui-ss-inline-edit",children:[i.jsx("input",{ref:ee,id:`${O}-rename-${t.id}`,name:"session-title",type:"text",value:be,"aria-label":o.renameInputAria,className:"mui-ss-rename-input",onChange:u=>J(u.target.value),onKeyDown:u=>qe(u,t)}),i.jsx("button",{type:"button",className:"mui-ss-mini-btn primary","aria-label":o.saveRename,onClick:()=>Se(t),children:i.jsx(Xe,{size:12})}),i.jsx("button",{type:"button",className:"mui-ss-mini-btn","aria-label":o.cancel,onClick:()=>Y(t.id),children:i.jsx(Re,{size:12})})]}):n?i.jsxs("div",{className:"mui-ss-confirm",onKeyDown:u=>{u.key==="Escape"&&(u.preventDefault(),u.stopPropagation(),Ce(t.id))},children:[i.jsx("span",{className:"mui-ss-confirm-text",children:o.confirmDeletePrompt}),i.jsxs("div",{className:"mui-ss-confirm-btns",children:[i.jsx("button",{ref:ie,type:"button",className:"mui-ss-confirm-btn danger",onClick:()=>Ae(t,"delete"),children:o.confirmDelete}),i.jsx("button",{type:"button",className:"mui-ss-confirm-btn",onClick:()=>Ce(t.id),children:o.cancel})]})]}):i.jsxs("div",{className:"mui-ss-row",children:[i.jsxs("button",{ref:u=>{u?R.current.set(t.id,u):R.current.delete(t.id)},type:"button",className:"mui-ss-select","aria-current":r?"true":void 0,onClick:()=>Oe(t),children:[i.jsx("span",{className:"mui-ss-lead",children:t.unread?i.jsx("i",{className:"mui-ss-unread",role:"img","aria-label":o.unreadAria}):i.jsx("i",{className:"mui-ss-lead-placeholder","aria-hidden":"true"})}),i.jsxs("span",{className:"mui-ss-main",children:[i.jsx("span",{className:"mui-ss-title-row",children:i.jsx("span",{className:"mui-ss-title",children:t.title})}),$==="time"&&t.project||t.attention||t.updatedAt?i.jsxs("span",{className:"mui-ss-meta",children:[$==="time"&&t.project&&i.jsx("span",{className:"mui-ss-proj",children:t.project}),t.attention&&i.jsx("span",{className:"mui-ss-attn",children:o.attentionBadge}),t.updatedAt&&i.jsx("span",{className:"mui-ss-time",children:t.updatedAt})]}):null]})]}),i.jsxs("div",{className:"mui-ss-actions",children:[i.jsx("button",{type:"button",className:"mui-ss-act","aria-label":o.renameAria(t.title),title:o.rename,onClick:()=>Fe(t),children:i.jsx(Je,{size:12})}),i.jsx("button",{type:"button",className:"mui-ss-act","aria-label":o.archiveAria(t.title),title:o.archive,onClick:()=>Ae(t,"archive"),children:i.jsx(ti,{})}),i.jsx("button",{type:"button",className:"mui-ss-act danger","aria-label":o.deleteAria(t.title),title:o.delete,onClick:()=>Pe(t.id),children:i.jsx(si,{})})]})]})]},t.id)})})})]},e.key))}),(je||A||D||S&&ae>=y.length)&&i.jsxs("div",{className:"mui-ss-tools",children:[S&&ae>=y.length&&i.jsx("button",{type:"button",onClick:()=>{se(Math.floor(ae/S)+1),Ne(!0)},children:b?"定位当前会话":"Locate session"}),A||D?i.jsx("span",{role:"status",children:b?"加载中…":"Loading…"}):je&&i.jsx("button",{type:"button",disabled:m&&!T,onClick:()=>m?T==null?void 0:T():se(e=>e+1),children:b?"加载更多":"Load more"})]}),_&&i.jsxs("div",{className:"mui-ss-foot",children:[i.jsxs("span",{className:"mui-ss-exec",children:[i.jsx("i",{className:`mui-ss-exec-dot ${_.online?"online":"offline"}`,"aria-hidden":"true"}),i.jsx("span",{className:"mui-ss-exec-label",children:_.online?o.executorOnline:o.executorOffline})]}),i.jsx("span",{className:"mui-ss-exec-count",children:_.countText})]})]})})})}const ri=`
.mui-ss-tools{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:7px 10px;color:var(--mui-muted);font-size:12px;overflow-wrap:anywhere;border-bottom:1px solid var(--mui-line)}
.mui-ss-tools button{appearance:none;border:0;padding:4px 7px;border-radius:6px;font:inherit;color:inherit;background:none;cursor:pointer;transition:background 140ms ease}
.mui-ss-tools button:last-child{margin-left:auto}
.mui-ss-tools button:hover,.mui-ss-tools button[aria-pressed=true]{background:var(--mui-fill);color:var(--mui-text)}
.mui-ss-tools button:focus-visible{outline:2px solid var(--mui-focus)}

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
`;export{oi as SessionSidebar};
