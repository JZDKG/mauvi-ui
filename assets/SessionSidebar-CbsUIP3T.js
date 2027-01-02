import{r,d as Ge,e as Ve,u as Ye,s as _e,j as t,M as Ke,L as Ue,m as de,g as me,C as We,E as He,i as De,A as Xe,h as Je,o as k,F as Ze,q as Qe}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const ei={...Ve,actionFailed:"Could not complete the request. Please try again.",sidebarAria:"Agent sessions",searchPlaceholder:"Filter sessions…",searchAria:"Filter sessions",clearSearchAria:"Clear search query",clearSearch:"Clear filter",groupToday:"Today",groupYesterday:"Yesterday",groupEarlier:"Earlier",ungroupedProject:"General",unreadAria:"Unread updates",attentionBadge:"Needs input",rename:"Rename",renameAria:u=>`Rename ${u}`,renameInputAria:"Session title",saveRename:"Save title",archive:"Archive",archiveAria:u=>`Archive ${u}`,delete:"Delete",deleteAria:u=>`Delete ${u}`,confirmDeletePrompt:"Delete session?",confirmDelete:"Delete",cancel:"Cancel",emptySessions:"No active sessions yet.",emptyFiltered:"No sessions match this filter.",executorOnline:"Executor online",executorOffline:"Executor offline",executorCount:(u,l)=>`${u} / ${l} online`,announceSelected:u=>`Selected session: ${u}`,announceRenamed:u=>`Renamed session to ${u}`,announceArchived:u=>`Archived session: ${u}`,announceDeleted:u=>`Deleted session: ${u}`},L=me.ease.out,ii=me.spring.snappy,ti=me.spring.snappy;function si(u){if(!u)return"today";const l=u.trim().toLowerCase();if(!l||l==="now"||l==="just now"||l.includes("today")||/^\d+\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)\b/.test(l)||/刚刚|今天|秒|分钟|小时/.test(l))return"today";if(l.includes("yesterday")||/^1\s*(d|day)\b/.test(l)||/昨天/.test(l))return"yesterday";if(/^\d{4}-\d{2}-\d{2}/.test(l)){const N=Date.parse(u);if(!Number.isNaN(N)){const v=(Date.now()-N)/864e5;return v<1?"today":v<2?"yesterday":"earlier"}}return"earlier"}function ri(){return t.jsxs("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[t.jsx("rect",{x:"3",y:"4",width:"18",height:"4",rx:"1"}),t.jsx("path",{d:"M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"})]})}function ai(){return t.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.85",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6"})})}function li({browse:u,locale:l,pageSize:N,onSearch:v,onLoadMore:T,hasMore:Me,loading:R,error:W,onRetry:pe,sessions:d,groupBy:F="project",activeId:h,query:H,onQueryChange:X,onSelect:J,onRename:O,onArchive:fe,onDelete:xe,labels:he}){const a=r.useMemo(()=>Ge(ei,he),[he]),b=Ye(),q=r.useId(),B=_e(d,e=>e.title),g=r.useRef(new Map).current,[Ie,$e]=r.useState(""),[ze,Z]=r.useState(()=>{var e;return h??((e=d[0])==null?void 0:e.id)}),[ve,be]=r.useState(()=>new Set),[E,D]=r.useState(null),[ge,Q]=r.useState(""),[ee,A]=r.useState(null),[Le,ie]=r.useState(""),P=r.useRef(null),te=r.useRef(null),se=r.useRef(null),M=r.useRef(new Map),G=r.useRef(null),re=r.useRef(!1),f=H!==void 0?H:Ie,y=l==="zh",[w,ye]=r.useState(!1),[S,Te]=r.useState(!1),[we,ae]=r.useState(1),V=r.useRef(null),m=!!v,Y=r.useRef(v);r.useEffect(()=>{Y.current=v},[v]);const[I,ne]=r.useState(!1);r.useEffect(()=>{if(ae(1),V.current&&(V.current.scrollTop=0),!m){ne(!1);return}const e=new AbortController;ne(!0);const i=setTimeout(()=>{var s;ne(!1),(s=Y.current)==null||s.call(Y,{search:f.trim(),scope:S?"all":"title",attention:w},e.signal)},f.trim()?250:0);return()=>{clearTimeout(i),e.abort()}},[m,f,S,w]);const $=h!==void 0?h:ze;r.useEffect(()=>{const e=new Set(d.map(s=>s.id)),i=new Set(d.filter(s=>s.unread).map(s=>s.id));be(s=>{const n=new Set([...s].filter(o=>i.has(o)));return n.size===s.size?s:n}),h===void 0&&!m&&Z(s=>{var n;return s&&e.has(s)?s:(n=d[0])==null?void 0:n.id}),D(s=>s&&!e.has(s)?null:s),A(s=>s&&!e.has(s)?null:s)},[d,h,m]),r.useEffect(()=>{if(E&&te.current){const e=te.current;e.focus({preventScroll:!0}),e.select()}},[E]),r.useEffect(()=>{ee&&se.current&&se.current.focus({preventScroll:!0})},[ee]);const x=r.useMemo(()=>d.map(e=>({...e,unread:ve.has(e.id)?!1:e.unread})),[d,ve]),z=r.useMemo(()=>{if(m)return x;const e=f.trim().toLowerCase();return x.filter(i=>{var s,n;return(!w||i.attention)&&(!e||i.title.toLowerCase().includes(e)||((s=i.project)==null?void 0:s.toLowerCase().includes(e))||S&&((n=i.searchText)==null?void 0:n.toLowerCase().includes(e)))})},[x,m,f,w,S]),C=!m&&N&&N>=1?Math.floor(N):void 0,j=r.useMemo(()=>C?z.slice(0,we*C):z,[z,we,C]),je=m?Me:j.length<z.length,oe=z.findIndex(e=>e.id===$),[ke,Ne]=r.useState(!1);r.useEffect(()=>{var e,i;ke&&((i=(e=V.current)==null?void 0:e.querySelector('[aria-current="true"]'))==null||i.focus(),Ne(!1))},[ke,j]);const _=r.useMemo(()=>{var i;if(F==="time"){const s={today:[],yesterday:[],earlier:[]};for(const o of j)s[si(o.updatedAt)].push(o);const n={today:a.groupToday,yesterday:a.groupYesterday,earlier:a.groupEarlier};return["today","yesterday","earlier"].filter(o=>s[o].length>0).map(o=>({key:`time-${o}`,label:n[o],items:s[o]}))}const e=new Map;for(const s of j){const n=((i=s.project)==null?void 0:i.trim())||a.ungroupedProject,o=e.get(n);o?o.push(s):e.set(n,[s])}return Array.from(e.entries()).map(([s,n])=>({key:`proj-${s}`,label:s,items:n}))},[j,F,a]),ue=r.useMemo(()=>_.flatMap(e=>e.items),[_]);r.useEffect(()=>{var e,i;if(G.current){const s=G.current;G.current=null,(e=M.current.get(s))==null||e.focus({preventScroll:!0})}else re.current&&(re.current=!1,(i=P.current)==null||i.focus({preventScroll:!0}))},[ue]);const le=e=>{H===void 0&&$e(e),X==null||X(e)},Fe=e=>{h===void 0&&Z(e.id),e.unread&&h===void 0&&be(i=>new Set(i).add(e.id)),A(null),ie(a.announceSelected(e.title)),J==null||J(e.id)},Oe=e=>{k(B.of(e))||(A(null),D(e.id),Q(e.title))},K=e=>{const i=e??E;D(null),Q(""),i&&window.requestAnimationFrame(()=>{var s;(s=M.current.get(i))==null||s.focus({preventScroll:!0})})},Ae=e=>{const i=ge.trim();if(!i||i===e.title){K(e.id);return}Se(e,"rename",i,()=>O==null?void 0:O(e.id,i))},Se=(e,i,s,n)=>{k(B.of(e))||(g.set(e.id,{title:s,mode:i,index:ue.findIndex(o=>o.id===e.id)}),B.run(e,n,()=>Ce(e.id),()=>g.delete(e.id)))},Ce=e=>{const i=g.get(e);if(i){if(g.delete(e),i.mode==="rename"){ie(a.announceRenamed(i.title)),E===e&&K(e);return}D(s=>s===e?null:s),A(s=>s===e?null:s),Be(e,i.index),ie(i.mode==="archive"?a.announceArchived(i.title):a.announceDeleted(i.title))}};r.useLayoutEffect(()=>{for(const[e,{mode:i,title:s}]of g){const n=d.find(o=>o.id===e);(i==="rename"?(n==null?void 0:n.title)===s:!n)?Ce(e):n||g.delete(e)}},[d]);const qe=(e,i)=>{e.nativeEvent.isComposing||(e.key==="Escape"?(e.preventDefault(),e.stopPropagation(),K(i.id)):e.key==="Enter"&&(e.preventDefault(),Ae(i)))},Be=(e,i)=>{var o,p,c;const s=document.activeElement;if(s&&s!==document.body&&!((o=s.closest("[data-session]"))!=null&&o.matches(`[data-session="${CSS.escape(e)}"]`)))return;const n=ue.filter(ce=>ce.id!==e);n.length>0?G.current=n[Math.min(Math.max(0,i),n.length-1)].id:re.current=!0,h===void 0&&$===e&&Z(((p=n[0])==null?void 0:p.id)??((c=x.find(ce=>ce.id!==e))==null?void 0:c.id))},Re=(e,i)=>{const s=i==="archive"?fe:xe;Se(e,i,e.title,()=>s==null?void 0:s(e.id))},Pe=e=>{g.has(e)||(D(null),A(e))},Ee=e=>{A(null),window.requestAnimationFrame(()=>{var i;(i=M.current.get(e))==null||i.focus({preventScroll:!0})})},U=r.useMemo(()=>{const e=x.filter(o=>typeof o.executorOnline=="boolean"),i=x.find(o=>o.id===$);if(e.length===0)return null;const s=e.filter(o=>o.executorOnline===!0).length;return{online:typeof(i==null?void 0:i.executorOnline)=="boolean"?i.executorOnline:s>0,countText:a.executorCount(s,e.length)}},[x,$,a]);return t.jsx(Ke,{reducedMotion:"user",children:t.jsx(Ue,{id:q,children:t.jsxs(de.aside,{className:"mui-anim mui-ss","aria-label":a.sidebarAria,initial:b?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:b?0:.22,ease:L},children:[t.jsx(We,{name:"SessionSidebar",css:ni}),t.jsx("span",{className:"mui-ss-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:Le}),t.jsx("div",{className:"mui-ss-top",role:"search",children:t.jsxs("div",{className:"mui-ss-search",children:[t.jsx(He,{size:13.5,className:"mui-ss-search-icon"}),t.jsx("input",{ref:P,id:`${q}-search`,name:"session-search",type:"text",value:f,onChange:e=>le(e.target.value),placeholder:a.searchPlaceholder,"aria-label":a.searchAria,className:"mui-ss-search-input"}),f&&t.jsx("button",{type:"button",className:"mui-ss-search-clear","aria-label":a.clearSearchAria,onClick:()=>{var e;le(""),(e=P.current)==null||e.focus()},children:t.jsx(De,{size:12})})]})}),u&&t.jsxs("div",{className:"mui-ss-tools",children:[t.jsx("button",{type:"button","aria-pressed":!w,onClick:()=>ye(!1),children:y?"全部":"All"}),t.jsx("button",{type:"button","aria-pressed":w,onClick:()=>ye(!0),children:y?"需要处理":"Needs input"}),t.jsx("button",{type:"button","aria-pressed":S,onClick:()=>Te(!S),children:y?"全文":"Full text"})]}),W&&t.jsxs("div",{className:"mui-ss-tools",role:"alert",children:[W,pe&&t.jsx("button",{type:"button",disabled:R||I,onClick:pe,children:y?"重试":"Retry"})]}),t.jsx("div",{className:"mui-ss-scroll",ref:V,"aria-busy":R||I,children:(R||I||W)&&!x.length?null:x.length===0&&!w&&!f?t.jsx("div",{className:"mui-ss-empty",children:t.jsx("span",{children:a.emptySessions})}):_.length===0?t.jsxs("div",{className:"mui-ss-empty",children:[t.jsx("span",{children:a.emptyFiltered}),f&&t.jsx("button",{type:"button",className:"mui-ss-reset-btn",onClick:()=>{var e;le(""),(e=P.current)==null||e.focus()},children:a.clearSearch})]}):_.map(e=>t.jsxs("div",{className:"mui-ss-group",children:[t.jsxs("div",{className:"mui-ss-group-head",children:[t.jsx("span",{className:"mui-ss-group-label",children:e.label}),t.jsx("span",{className:"mui-ss-group-count",children:e.items.length})]}),t.jsx("ul",{className:"mui-ss-list",role:"list","aria-label":e.label,children:t.jsx(Xe,{mode:"popLayout",initial:!1,children:e.items.map(i=>{const s=i.id===$,n=E===i.id,o=ee===i.id,p=B.of(i);return t.jsxs(de.li,{"data-session":i.id,layout:b?!1:"position",className:`mui-ss-item ${s?"is-active":""} ${n?"is-editing":""} ${o?"is-confirming":""}`,initial:b?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0,scale:1},exit:b?{opacity:0}:{opacity:0,x:-16,scale:.97},transition:b?{duration:0}:{layout:ii,opacity:{duration:.17,ease:L},x:{duration:.18,ease:L},y:{duration:.18,ease:L},scale:{duration:.17,ease:L}},children:[s&&!n&&!o&&t.jsx(de.span,{layoutId:`${q}-active-rail`,className:"mui-ss-active-rail","aria-hidden":"true",transition:b?{duration:0}:ti}),n?t.jsxs("div",{className:"mui-ss-inline-edit",children:[t.jsx("input",{ref:te,id:`${q}-rename-${i.id}`,name:"session-title",type:"text",value:ge,"aria-label":a.renameInputAria,readOnly:p==="busy",className:"mui-ss-rename-input",onChange:c=>Q(c.target.value),onKeyDown:c=>qe(c,i)}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn primary","aria-label":a.saveRename,...k(p),onClick:()=>Ae(i),children:t.jsx(Je,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-mini-btn","aria-label":a.cancel,onClick:()=>K(i.id),children:t.jsx(De,{size:12})})]}):o?t.jsxs("div",{className:"mui-ss-confirm",onKeyDown:c=>{c.key==="Escape"&&(c.preventDefault(),c.stopPropagation(),Ee(i.id))},children:[t.jsx("span",{className:"mui-ss-confirm-text",children:a.confirmDeletePrompt}),t.jsxs("div",{className:"mui-ss-confirm-btns",children:[t.jsx("button",{ref:se,type:"button",className:"mui-ss-confirm-btn danger",...k(p),onClick:()=>Re(i,"delete"),children:a.confirmDelete}),t.jsx("button",{type:"button",className:"mui-ss-confirm-btn",onClick:()=>Ee(i.id),children:a.cancel})]})]}):t.jsxs("div",{className:"mui-ss-row",children:[t.jsxs("button",{ref:c=>{c?M.current.set(i.id,c):M.current.delete(i.id)},type:"button",className:"mui-ss-select","aria-current":s?"true":void 0,onClick:()=>Fe(i),children:[t.jsx("span",{className:"mui-ss-lead",children:i.unread?t.jsx("i",{className:"mui-ss-unread",role:"img","aria-label":a.unreadAria}):t.jsx("i",{className:"mui-ss-lead-placeholder","aria-hidden":"true"})}),t.jsxs("span",{className:"mui-ss-main",children:[t.jsx("span",{className:"mui-ss-title-row",children:t.jsx("span",{className:"mui-ss-title",children:i.title})}),F==="time"&&i.project||i.attention||i.updatedAt?t.jsxs("span",{className:"mui-ss-meta",children:[F==="time"&&i.project&&t.jsx("span",{className:"mui-ss-proj",children:i.project}),i.attention&&t.jsx("span",{className:"mui-ss-attn",children:a.attentionBadge}),i.updatedAt&&t.jsx("span",{className:"mui-ss-time",children:i.updatedAt})]}):null]})]}),t.jsxs("div",{className:"mui-ss-actions",children:[t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":a.renameAria(i.title),title:a.rename,disabled:!O,...k(p),onClick:()=>Oe(i),children:t.jsx(Ze,{size:12})}),t.jsx("button",{type:"button",className:"mui-ss-act","aria-label":a.archiveAria(i.title),title:a.archive,disabled:!fe,...k(p),onClick:()=>Re(i,"archive"),children:t.jsx(ri,{})}),t.jsx("button",{type:"button",className:"mui-ss-act danger","aria-label":a.deleteAria(i.title),title:a.delete,disabled:!xe,...k(p),onClick:()=>Pe(i.id),children:t.jsx(ai,{})})]})]}),t.jsx(Qe,{state:p,labels:a})]},i.id)})})})]},e.key))}),(je||R||I||C&&oe>=j.length)&&t.jsxs("div",{className:"mui-ss-tools",children:[C&&oe>=j.length&&t.jsx("button",{type:"button",onClick:()=>{ae(Math.floor(oe/C)+1),Ne(!0)},children:y?"定位当前会话":"Locate session"}),R||I?t.jsx("span",{role:"status",children:y?"加载中…":"Loading…"}):je&&t.jsx("button",{type:"button",disabled:m&&!T,onClick:()=>m?T==null?void 0:T():ae(e=>e+1),children:y?"加载更多":"Load more"})]}),U&&t.jsxs("div",{className:"mui-ss-foot",children:[t.jsxs("span",{className:"mui-ss-exec",children:[t.jsx("i",{className:`mui-ss-exec-dot ${U.online?"online":"offline"}`,"aria-hidden":"true"}),t.jsx("span",{className:"mui-ss-exec-label",children:U.online?a.executorOnline:a.executorOffline})]}),t.jsx("span",{className:"mui-ss-exec-count",children:U.countText})]})]})})})}const ni=`
.mui-anim.mui-ss .mui-action-error{margin:0 10px 8px;font-size:12.5px}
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
`;export{li as SessionSidebar};
