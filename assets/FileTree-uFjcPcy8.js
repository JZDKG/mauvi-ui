import{r as g,a as H,j as i,C as K,p as G,b as J,h as O}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const P={searchPlaceholder:"Search files…",searchAria:"Search files",clearSearchAria:"Clear search",treeAria:r=>`${r} file tree`,empty:"No files",noMatch:r=>`No files matching "${r}"`},q=[{name:"src",children:[{name:"components",children:[{name:"AgentInbox.tsx",git:"M"},{name:"AgentQueue.tsx",git:"A"},{name:"CostCard.tsx"},{name:"TerminalView.tsx",git:"A"},{name:"shared.ts",git:"M"},{name:"icons.tsx"}]},{name:"App.tsx",git:"M"},{name:"main.tsx"},{name:"index.css"},{name:"legacy.css",git:"D"}]},{name:"package.json",git:"M"},{name:"tsconfig.json"},{name:"README.md",git:"M"},{name:".gitignore"}];function V(r){const c=r.lastIndexOf(".");return c>0?r.slice(c+1).toLowerCase():""}const W={ts:{label:"TS",cls:"ts"},tsx:{label:"TX",cls:"tsx"},js:{label:"JS",cls:"js"},jsx:{label:"JX",cls:"jsx"},css:{label:"#",cls:"css"},json:{label:"{}",cls:"json"},md:{label:"M↓",cls:"md"},html:{label:"<>",cls:"html"},png:{label:"▦",cls:"img"},jpg:{label:"▦",cls:"img"},svg:{label:"▦",cls:"img"}};function Y(r,c){if(!c)return[];const p=r.toLowerCase(),h=c.toLowerCase(),f=[];let n=0;for(;n<p.length;){const m=p.indexOf(h,n);if(m<0)break;f.push([m,m+h.length]),n=m+Math.max(1,h.length)}return f}function U(r,c,p){if(p.length===0||!r)return r;const h=c+r.length,f=[];let n=c;for(let m=0;m<p.length;m++){const[b,A]=p[m];if(A<=n)continue;if(b>=h)break;const v=Math.max(b,n),D=Math.min(A,h);v>n&&f.push(r.slice(n-c,v-c)),f.push(i.jsx("mark",{className:"mui-ft-mark",children:r.slice(v-c,D-c)},`${m}-${v}`)),n=D}return n<h&&f.push(r.slice(n-c)),f}function Z(){return i.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:i.jsx("path",{d:"M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"})})}function ee({open:r,id:c,depth:p,children:h}){const[f,n]=g.useState(r);return g.useEffect(()=>{if(r){n(!0);return}if(!f)return;const m=setTimeout(()=>n(!1),260);return()=>clearTimeout(m)},[r,f]),i.jsx("div",{className:`mui-ft-fold ${r?"open":""}`,inert:!r,onTransitionEnd:m=>{!r&&m.target===m.currentTarget&&m.propertyName==="grid-template-rows"&&n(!1)},children:i.jsx("div",{id:c,role:"group",className:"mui-ft-fold-inner",style:{"--mui-ft-guide-x":`${14+p*16}px`},children:(r||f)&&h()})})}function ae({nodes:r=q,title:c="mauvi-ui",searchable:p=!0,onSelect:h,labels:f}){const n=g.useMemo(()=>H(P,f),[f]),m=g.useId(),[b,A]=g.useState(()=>new Set(["src","src/components"])),[v,D]=g.useState("src/components/AgentQueue.tsx"),[$,E]=g.useState(""),[X,k]=g.useState(0),C=g.useRef(new Map),L=g.useRef(null);g.useEffect(()=>{p||(E(""),k(0))},[p]);const M=p?$.trim():"",w=M.length>0,x=g.useMemo(()=>{const e=[];if(w){const o=M.toLowerCase(),a=(s,u)=>{for(const l of s){const d=u?`${u}/${l.name}`:l.name;d.toLowerCase().includes(o)&&!l.children&&e.push({node:l,path:d,depth:0,isFolder:!1}),l.children&&a(l.children,d)}};return a(r,""),e}const t=(o,a,s)=>{for(const u of o){const l=a?`${a}/${u.name}`:u.name,d=!!u.children;e.push({node:u,path:l,depth:s,isFolder:d}),d&&b.has(l)&&t(u.children,l,s+1)}};return t(r,"",0),e},[r,b,M,w]),S=g.useMemo(()=>new Map(x.map((e,t)=>[e.path,t])),[x]),_=x.length===0?-1:Math.min(Math.max(0,X),x.length-1),I=e=>A(t=>{const o=new Set(t);return o.has(e)?o.delete(e):o.add(e),o}),T=e=>{e.isFolder?I(e.path):(D(e.path),h==null||h(e.path,e.node))},j=e=>{var o;if(x.length===0)return;const t=Math.max(0,Math.min(x.length-1,e));k(t),(o=C.current.get(x[t].path))==null||o.focus()},B=(e,t,o)=>{switch(e.key){case"ArrowDown":e.preventDefault(),j(o+1);break;case"ArrowUp":e.preventDefault(),j(o-1);break;case"Home":e.preventDefault(),j(0);break;case"End":e.preventDefault(),j(x.length-1);break;case"ArrowRight":t.isFolder&&!b.has(t.path)?(e.preventDefault(),I(t.path)):t.isFolder&&t.node.children&&t.node.children.length>0&&(e.preventDefault(),j(o+1));break;case"ArrowLeft":if(t.isFolder&&b.has(t.path))e.preventDefault(),I(t.path);else if(!w&&t.depth>0){const a=t.path.lastIndexOf("/");if(a>0){const s=S.get(t.path.slice(0,a));s!=null&&(e.preventDefault(),j(s))}}break;case"Enter":case" ":e.preventDefault(),T(t);break}},R=(e,t,o)=>{const{node:a,path:s,depth:u,isFolder:l}=e,d=W[V(a.name)],N=b.has(s),y=s.length-a.name.length,Q=w?Y(s,M):[];return i.jsxs("div",{ref:F=>{F?C.current.set(s,F):C.current.delete(s)},role:"treeitem","aria-level":u+1,"aria-expanded":l?N:void 0,"aria-owns":!w&&l&&N?o:void 0,"aria-selected":v===s,tabIndex:t>=0&&t===_?0:-1,className:`mui-ft-row ${v===s?"is-selected":""} ${a.git==="D"?"is-deleted":""}`,style:{paddingLeft:8+u*16},onClick:()=>{t>=0&&k(t),T(e)},onFocus:()=>{t>=0&&k(t)},onKeyDown:F=>{t>=0&&B(F,e,t)},children:[l?i.jsx(O,{size:13,className:`mui-ft-chevron ${N?"open":""}`}):i.jsx("span",{className:"mui-ft-chevron-spacer"}),l?i.jsx("span",{className:"mui-ft-folder",children:i.jsx(Z,{})}):i.jsx("span",{className:`mui-ft-badge ${(d==null?void 0:d.cls)??"other"}`,children:(d==null?void 0:d.label)??"·"}),i.jsx("span",{className:"mui-ft-name",children:w?i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"mui-ft-path-dir",children:U(s.slice(0,y),0,Q)}),U(a.name,y,Q)]}):a.name}),a.git&&i.jsx("span",{className:`mui-ft-git ${a.git}`,title:`Git: ${a.git}`,children:a.git})]},s)},z=(e,t,o)=>e.map((a,s)=>{const u=t?`${t}/${a.name}`:a.name,l=S.get(u)??-1,d=!!a.children,N=b.has(u),y=d?`${m}-g-${o}-${s}-${encodeURIComponent(u).replace(/%/g,"_")}`:void 0;return i.jsxs("div",{role:"none",className:"mui-ft-branch",children:[R(l>=0?x[l]:{node:a,path:u,depth:o,isFolder:d},l,y),y&&i.jsx(ee,{open:N,id:y,depth:o,children:()=>z(a.children,u,o+1)})]},u)});return i.jsxs("div",{className:"mui-anim mui-ft",children:[i.jsx(K,{name:"FileTree",css:te}),i.jsxs("div",{className:"mui-ft-head",children:[i.jsx("span",{className:"mui-ft-title",children:c}),p&&i.jsxs("span",{className:"mui-ft-search",children:[i.jsx(G,{size:13,className:"mui-ft-search-icon"}),i.jsx("input",{ref:L,value:$,onChange:e=>{E(e.target.value),k(0)},onKeyDown:e=>{e.key==="Escape"&&$&&(e.preventDefault(),E(""),k(0))},placeholder:n.searchPlaceholder,"aria-label":n.searchAria}),$&&i.jsx("button",{type:"button",className:"mui-ft-clear","aria-label":n.clearSearchAria,onClick:()=>{var e;E(""),k(0),(e=L.current)==null||e.focus()},children:i.jsx(J,{size:12})})]})]}),i.jsx("div",{className:"mui-ft-body",role:"tree","aria-label":n.treeAria(c),children:r.length===0?i.jsx("div",{className:"mui-ft-empty",children:n.empty}):w?x.length===0?i.jsx("div",{className:"mui-ft-empty",children:n.noMatch(M)}):x.map((e,t)=>R(e,t)):z(r,"",0)})]})}const te=`
.mui-ft,.mui-ft *{box-sizing:border-box}
.mui-ft{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ft-in .3s ease-out both}
@keyframes mui-ft-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mui-ft-head{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px 0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ft-title{font-weight:600;white-space:nowrap}
.mui-ft-search{position:relative;display:flex;align-items:center;flex:1;min-width:0;max-width:220px;margin-left:auto}
.mui-ft-search-icon{position:absolute;left:8px;color:var(--mui-faint);pointer-events:none}
.mui-ft-search input{width:100%;height:28px;padding:0 26px 0 27px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-text);font:inherit;font-size:13px;transition:border-color .15s ease-out,background .15s}
.mui-ft-search input:focus{border-color:var(--mui-blue);background:var(--mui-bg)}
.mui-ft-search input:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-ft-search input::placeholder{color:var(--mui-faint)}
.mui-ft-clear{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;min-width:20px;min-height:20px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background .15s,color .15s,transform .15s}
.mui-ft-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ft-clear:active{transform:scale(.97)}
.mui-ft-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-ft-body{padding:8px;max-height:360px;overflow-y:auto}
.mui-ft-empty{padding:20px 10px;text-align:center;color:var(--mui-muted);font-size:13px;animation:mui-ft-in .25s ease-out both}
.mui-ft-branch{position:relative}
.mui-ft-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .24s ease-out,opacity .2s ease-out}
.mui-ft-fold.open{grid-template-rows:1fr;opacity:1}
/* 每个展开的文件夹子树绘一条连续 1px 竖向引导线，严格对齐该文件夹 chevron 中心 (14.5 + depth*16px)，跨行与任意缩放零断缝 */
.mui-ft-fold-inner{position:relative;overflow:hidden;min-height:0}
.mui-ft-fold-inner::before{content:"";position:absolute;left:var(--mui-ft-guide-x,14px);top:0;bottom:0;width:1px;background:var(--mui-border);pointer-events:none;z-index:0}
.mui-ft-row{position:relative;z-index:1;display:flex;align-items:center;gap:6px;height:30px;padding-right:8px;border-radius:8px;cursor:pointer;transition:background .15s ease-out;user-select:none}
.mui-ft-row:hover{background:var(--mui-surface)}
.mui-ft-row:active{background:var(--mui-surface-2)}
.mui-ft-row:focus{outline:none}
.mui-ft-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-ft-row.is-selected{background:var(--mui-blue-soft)}
.mui-ft-row.is-selected .mui-ft-name{color:var(--mui-blue);font-weight:600}
.mui-ft-row.is-deleted .mui-ft-name{color:var(--mui-faint);text-decoration:line-through}
.mui-ft-chevron{flex:none;color:var(--mui-faint);transition:transform .2s ease-out}
.mui-ft-chevron.open{transform:rotate(90deg)}
.mui-ft-chevron-spacer{flex:none;width:13px}
.mui-ft-folder{flex:none;display:inline-grid;place-items:center;width:18px;height:18px;color:var(--mui-blue)}
.mui-ft-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;font:700 8.5px var(--mui-mono);letter-spacing:-.02em}
.mui-ft-badge.ts{background:rgba(47,124,246,.14);color:var(--mui-blue)}
.mui-ft-badge.tsx{background:rgba(20,184,166,.14);color:#0d9488}
.mui-ft-badge.js{background:rgba(245,158,11,.16);color:#d97706}
.mui-ft-badge.jsx{background:rgba(20,184,166,.14);color:#0d9488}
[data-theme="dark"] .mui-ft-badge.tsx,[data-theme="dark"] .mui-ft-badge.jsx{color:#2dd4bf}
[data-theme="dark"] .mui-ft-badge.js{color:#fbbf24}
.mui-ft-badge.css{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-ft-badge.json{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ft-badge.md{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-ft-badge.html{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ft-badge.img{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ft-badge.other{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-ft-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
.mui-ft-path-dir{color:var(--mui-faint)}
.mui-ft-mark{background:rgba(245,158,11,.35);color:inherit;border-radius:2px;padding:0 1px}
.mui-ft-git{flex:none;font:700 11px var(--mui-mono)}
.mui-ft-git.M{color:var(--mui-amber)}
.mui-ft-git.A{color:var(--mui-green-text)}
.mui-ft-git.D{color:var(--mui-red)}
@media (prefers-reduced-motion: reduce){
  .mui-ft,.mui-ft-empty{animation:none!important}
  .mui-ft-fold,.mui-ft-chevron{transition:none!important}
}
`;export{ae as FileTree};
