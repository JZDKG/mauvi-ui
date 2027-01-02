import{r as i,j as e,C as pe,u as ue}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";function we({items:n,expanded:d,defaultExpanded:y,onExpandedChange:f,selected:w,defaultSelected:h=null,onSelect:C,guides:b=!0,emptyText:c="Empty","aria-label":p,"aria-labelledby":L,className:m}){var J;const k=i.useId(),s=i.useRef(null),V=i.useRef(new Map),{roots:_,byId:j}=i.useMemo(()=>he(n),[n]),[z,A]=i.useState(()=>Array.isArray(y)?y:[]),g=d!==void 0?Array.isArray(d)?d:[]:z,M=i.useMemo(()=>new Set(g.map(String)),[g]),[F,x]=i.useState(h),W=w!==void 0?w:F,[I,U]=i.useState(null),ee=i.useRef(new Set),H=i.useMemo(()=>{const o=[],r=a=>{for(const u of a)o.push(u),u.kids&&M.has(u.id)&&r(u.kids)};return r(_),o},[_,M]),E=H.filter(o=>!o.node.disabled),Z=(o,r)=>{if(M.has(o)===r)return;const a=r?[...g,o]:g.filter(u=>String(u)!==o);d===void 0&&A(a),f==null||f(a)},te=o=>{const r=o.filter(u=>!M.has(u));if(!r.length)return;const a=[...g,...r];d===void 0&&A(a),f==null||f(a)},O=o=>{o.node.disabled||(w===void 0&&x(o.id),C==null||C(o.id,o.node))},P=o=>{var r;o&&((r=V.current.get(o))==null||r.focus())},Y=(J=E.find(o=>o.id===I)??E.find(o=>o.id===W)??E[0])==null?void 0:J.id;i.useEffect(()=>{var u,S;const o=document.activeElement;if(!o||!((u=s.current)!=null&&u.contains(o))||o.getAttribute("role")!=="treeitem")return;let r=o.dataset.id;const a=new Set(H.map(R=>R.id));if(!(r&&a.has(r))){for(;r&&!a.has(r);)r=(S=j.get(r))==null?void 0:S.parent;r&&P(r)}},[H,j]);const ne=i.useRef({text:"",at:0}),D=(o,r)=>{const a=Date.now(),u=ne.current;u.text=a-u.at>700?o:u.text+o,u.at=a;const S=u.text.toLocaleLowerCase(),R=[...S].every(N=>N===S[0]),G=R?S[0]:S,K=R?r+1:r;for(let N=0;N<E.length;N++){const X=E[(K+N+E.length)%E.length];if(String(X.node.label??"").trimStart().toLocaleLowerCase().startsWith(G))return P(X.id)}},oe=o=>{var X,t,l,v,B;const r=o.target;if(r.getAttribute("role")!=="treeitem"||o.ctrlKey||o.metaKey||o.altKey)return;const a=j.get(r.dataset.id??"");if(!a)return;const u=E.indexOf(a),S=s.current?getComputedStyle(s.current).direction==="rtl":!1,R=S?"ArrowLeft":"ArrowRight",G=S?"ArrowRight":"ArrowLeft",K=a.kids!==null&&M.has(a.id);let N=!0;switch(o.key){case"ArrowDown":P((X=E[u+1])==null?void 0:X.id);break;case"ArrowUp":P(u>0?E[u-1].id:void 0);break;case"Home":P((t=E[0])==null?void 0:t.id);break;case"End":P((l=E[E.length-1])==null?void 0:l.id);break;case R:a.kids&&!a.node.disabled&&(K?P((v=a.kids.find(Q=>!Q.node.disabled))==null?void 0:v.id):Z(a.id,!0));break;case G:K?Z(a.id,!1):P(a.parent??void 0);break;case"Enter":O(a),a.kids&&!a.node.disabled&&Z(a.id,!K);break;case" ":O(a);break;case"*":{const Q=a.parent?((B=j.get(a.parent))==null?void 0:B.kids)??[]:_;te(Q.filter(T=>T.kids&&!T.node.disabled).map(T=>T.id));break}default:o.key.length===1&&/\S/.test(o.key)?D(o.key,u):N=!1}N&&o.preventDefault()},re=o=>o.map(r=>{const a=r.kids!==null,u=a&&M.has(r.id);u&&ee.current.add(r.id);const S=!!r.node.disabled,R=`${k}-l${r.n}`,G=`${k}-m${r.n}`,K=u&&r.node.openIcon!=null?r.node.openIcon:r.node.icon;return e.jsxs("li",{ref:N=>{N?V.current.set(r.id,N):V.current.delete(r.id)},role:"treeitem",className:"mwp-node__item","data-id":r.id,"aria-level":r.depth+1,"aria-posinset":r.pos,"aria-setsize":r.size,"aria-expanded":a?u:void 0,"aria-selected":r.id===W,"aria-disabled":S||void 0,"aria-labelledby":R,"aria-describedby":r.node.meta!=null?G:void 0,tabIndex:r.id===Y?0:-1,onFocus:N=>{N.target===N.currentTarget&&U(r.id)},children:[e.jsxs("div",{className:"mwp-node__row",style:{"--mwp-node-d":r.depth},onMouseDown:S?N=>N.preventDefault():void 0,onClick:()=>{S||(O(r),a&&Z(r.id,!u))},children:[e.jsx("span",{className:"mwp-node__chev","aria-hidden":"true",onClick:a?N=>{N.stopPropagation(),S||Z(r.id,!u)}:void 0,children:a&&e.jsx(fe,{})}),K!=null&&e.jsx("span",{className:"mwp-node__icon","aria-hidden":"true",children:K}),e.jsx("span",{className:"mwp-node__label",id:R,dir:"auto",title:r.node.label,children:r.node.label}),r.node.meta!=null&&e.jsx("span",{className:"mwp-node__meta",id:G,dir:"auto",children:r.node.meta})]}),a&&e.jsx("div",{className:"mwp-node__fold","data-open":u||void 0,children:e.jsx("ul",{role:"group",className:"mwp-node__group",style:{"--mwp-node-d":r.depth+1},children:(u||ee.current.has(r.id))&&(r.kids.length?re(r.kids):e.jsx("li",{role:"none",className:"mwp-node__empty",style:{"--mwp-node-d":r.depth+1},children:c}))})})]},r.id)});return e.jsxs("ul",{ref:s,role:"tree","aria-label":p,"aria-labelledby":L,className:["mwp-node",m].filter(Boolean).join(" "),"data-guides":b||void 0,onKeyDown:oe,children:[e.jsx(pe,{name:"WorkspaceTree",css:xe}),re(_)]})}function he(n){const d=new Map;let y=0;const f=(w,h,C)=>{const b=[];for(const c of Array.isArray(w)?w:[]){if(!c||c.id==null)continue;const p=String(c.id);if(d.has(p))continue;const L={node:c,id:p,n:y++,depth:h,parent:C,pos:0,size:0,kids:null};d.set(p,L),b.push(L)}return b.forEach((c,p)=>{c.pos=p+1,c.size=b.length,c.kids=Array.isArray(c.node.children)?f(c.node.children,h+1,c.id):null}),b};return{roots:f(n,0,null),byId:d}}const fe=()=>e.jsx("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M9 6c0 0 6 4.42 6 6s-6 6-6 6",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"})}),xe=`
/* Colors and motion as variables – override them on .mwp-node (see Theming in the docs) */
.mwp-node {
  --mwp-node-ink:var(--mui-text);
  --mwp-node-icon:var(--mui-icon);
  --mwp-node-meta:var(--mui-faint);
  --mwp-node-faint:var(--mui-placeholder);
  --mwp-node-wash:var(--mui-wash);
  --mwp-node-fill:var(--mui-fill);
  --mwp-node-guide:var(--mui-line);
  --mwp-node-guide-on: rgba(0, 0, 0, 0.2);
  --mwp-node-focus:var(--mui-focus);
  --mwp-node-ease:var(--mui-ease-out);
  /* Sizes: 28px rows, 16px per level */
  --mwp-node-h: 28px;
  --mwp-node-pad: 6px;
  --mwp-node-indent: 16px;
  --mwp-node-chev: 16px;
  --mwp-node-r: 6px;

  display: block;
  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--mui-font);
  font-size: 13px;
  font-weight: var(--mui-weight-regular);
  line-height: 20px;
  color: var(--mwp-node-ink);
  -webkit-font-smoothing: antialiased;
}
.mwp-node *, .mwp-node *::before, .mwp-node *::after { box-sizing: border-box; }
.mwp-node__group { position: relative; min-height: 0; margin: 0; padding: 0; list-style: none; overflow: hidden; }
.mwp-node__item { display: block; margin: 0; padding: 0; }

/* A row: chevron, glyph, name, meta – one fixed height; deeper levels indent (at most to 45% of the width) */
.mwp-node__row {
  display: flex;
  align-items: center;
  gap: 4px;
  height: var(--mwp-node-h);
  padding-inline: calc(var(--mwp-node-pad) + min(var(--mwp-node-d, 0) * var(--mwp-node-indent), 45%)) var(--mwp-node-pad);
  overflow: hidden;
  border-radius: var(--mwp-node-r);
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 90ms ease;
}
.mwp-node__item[aria-selected="true"] > .mwp-node__row { background: var(--mwp-node-fill); }
@media (hover: hover) {
  .mwp-node__item:not([aria-selected="true"]):not([aria-disabled="true"]) > .mwp-node__row:hover { background: var(--mwp-node-wash); }
  .mwp-node__row:hover .mwp-node__chev { color: var(--mwp-node-meta); }
}
.mwp-node__item[aria-disabled="true"] > .mwp-node__row { opacity: 0.4; cursor: not-allowed; }

/* The ring sits on the row, inside it – never around the open branch below */
.mwp-node__item:focus { outline: none; }
.mwp-node__item:focus-visible { border-radius: 6px; }
.mwp-node__item:focus-visible > .mwp-node__row { outline: 2px solid var(--mwp-node-focus); outline-offset: -2px; }

.mwp-node__chev {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--mwp-node-chev);
  height: var(--mwp-node-chev);
  color: var(--mwp-node-faint);
  transition: transform 200ms var(--mwp-node-ease), color 90ms ease;
}
.mwp-node__chev svg { display: block; }
.mwp-node__chev:dir(rtl) svg { transform: scaleX(-1); }
.mwp-node__item[aria-expanded="true"] > .mwp-node__row > .mwp-node__chev { transform: rotate(90deg); }
.mwp-node__item[aria-expanded="true"] > .mwp-node__row > .mwp-node__chev:dir(rtl) { transform: rotate(-90deg); }

.mwp-node__icon { display: grid; flex: none; place-items: center; width: 16px; height: 16px; margin-inline-end: 4px; overflow: hidden; color: var(--mwp-node-icon); }
.mwp-node__icon svg, .mwp-node__icon img { display: block; width: 100%; height: 100%; object-fit: contain; }
.mwp-node__item[aria-selected="true"] > .mwp-node__row .mwp-node__icon { color: var(--mwp-node-ink); }

/* Long names end in … – the full name on hover */
.mwp-node__label { flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mwp-node__meta {
  flex: none;
  max-width: 45%;
  margin-inline-start: 8px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 12px;
  line-height: 16px;
  color: var(--mwp-node-meta);
  font-variant-numeric: tabular-nums;
}

/* A branch grows and shrinks in height; closed, its rows are hidden from the keyboard and screen readers too */
.mwp-node__fold {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition: grid-template-rows 220ms var(--mwp-node-ease), visibility 0s linear 220ms;
}
.mwp-node__fold[data-open] { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows 220ms var(--mwp-node-ease), visibility 0s; }

/* Guides: a thin line under each open branch's chevron – darker where the selected row is */
.mwp-node[data-guides] .mwp-node__group::before {
  content: "";
  position: absolute;
  top: 2px;
  bottom: 2px;
  inset-inline-start: calc(var(--mwp-node-pad) + min((var(--mwp-node-d) - 1) * var(--mwp-node-indent), 45%) + var(--mwp-node-chev) / 2 - 0.5px);
  width: 1px;
  background: var(--mwp-node-guide);
  pointer-events: none;
  transition: background-color 160ms ease;
}
.mwp-node[data-guides] .mwp-node__group:has(> .mwp-node__item[aria-selected="true"])::before { background: var(--mwp-node-guide-on); }

.mwp-node__empty {
  display: flex;
  align-items: center;
  height: var(--mwp-node-h);
  padding-inline: calc(var(--mwp-node-pad) + min(var(--mwp-node-d, 0) * var(--mwp-node-indent), 45%) + var(--mwp-node-chev) + 4px) var(--mwp-node-pad);
  font-size: 12px;
  color: var(--mwp-node-faint);
  white-space: nowrap;
}

/* Touch screens: rows at least 36px tall */
@media (pointer: coarse) {
  .mwp-node { --mwp-node-h: 36px; --mwp-node-indent: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .mwp-node__row, .mwp-node__chev, .mwp-node__fold, .mwp-node__fold[data-open], .mwp-node[data-guides] .mwp-node__group::before { transition: none; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mwp-node {
  --mwp-node-guide-on: rgba(255, 255, 255, 0.24);
}
`;function me(n){return e.jsxs(e.Fragment,{children:[e.jsx(pe,{name:"WorkspacePicker",css:_e}),n.mode==="tree"?e.jsx(ge,{...n}):e.jsx(je,{...n})]})}function ge({mode:n,title:d,project:y,locale:f,placeholder:w,className:h,items:C,selected:b,defaultSelected:c,onSelect:p,...L}){const m=f==="zh",k=i.useId(),[s,V]=i.useState(c),_=b===void 0?s:b,{tree:j,paths:z}=i.useMemo(()=>{const g=new Map;function M(F,x=""){return F.flatMap(W=>{if(!W||g.has(W.id))return[];const I=x?x+" / "+W.label:W.label;g.set(W.id,I);const U=W.children?M(W.children,I):void 0;return[{...W,children:U,icon:W.icon??(U?de:void 0),openIcon:W.openIcon??(U&&!W.icon?ve:void 0)}]})}return{tree:M(C),paths:g}},[C]),A=_?z.get(_):void 0;return e.jsx("div",{className:["mwp-tree",h].filter(Boolean).join(" "),children:e.jsxs("div",{className:"mwp-card",children:[e.jsxs("div",{className:"mwp-head",children:[e.jsx("span",{className:"mwp-title",id:k,children:d??(m?"工作目录":"Workspace")}),y&&e.jsx("span",{className:"mwp-sub",children:y})]}),e.jsx("div",{className:"mwp-scroll",children:e.jsx(we,{"aria-labelledby":L["aria-label"]?void 0:k,emptyText:m?"空目录":"Empty",...L,items:j,selected:_??null,onSelect:(g,M)=>{b===void 0&&V(g),p==null||p(g,M)}})}),e.jsx("div",{className:"mwp-foot",title:A,children:A??w??(m?"选择文件":"Pick a file")})]})})}const de=e.jsx("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:e.jsx("path",{d:"M8 7H16.75C18.8567 7 19.91 7 20.6667 7.50559C20.9943 7.72447 21.2755 8.00572 21.4944 8.33329C22 9.08996 22 10.1433 22 12.25C22 15.7612 22 17.5167 21.1573 18.7779C20.7926 19.3238 20.3238 19.7926 19.7779 20.1573C18.5167 21 16.7612 21 13.25 21H12C7.28595 21 4.92893 21 3.46447 19.5355C2 18.0711 2 15.714 2 11V7.94427C2 6.1278 2 5.21956 2.38032 4.53806C2.65142 4.05227 3.05227 3.65142 3.53806 3.38032C4.21956 3 5.1278 3 6.94427 3C8.10802 3 8.6899 3 9.19926 3.19101C10.3622 3.62712 10.8418 4.68358 11.3666 5.73313L12 7",stroke:"currentColor",strokeLinecap:"round",strokeWidth:"1.6"})}),ve=e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M2.5 20V8.87695C2.5 7.58945 2.5 6.9457 2.78533 6.47048C2.9541 6.18939 3.18939 5.9541 3.47048 5.78533C3.9457 5.5 4.59449 5.5 5.89206 5.5C6.52339 5.5 6.83906 5.5 7.12612 5.58819C7.31759 5.64702 7.49914 5.73428 7.66469 5.84705C7.91289 6.01611 8.10859 6.26074 8.5 6.75C8.89141 7.23926 9.08711 7.48389 9.33531 7.65295C9.50086 7.76572 9.68241 7.85298 9.87388 7.91181C10.1609 8 10.4742 8 11.1008 8H15C16.4045 8 17.1067 8 17.6111 8.33706C17.8295 8.48298 18.017 8.67048 18.1629 8.88886C18.5 9.39331 18.5 10.0955 18.5 11.5",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M4.42028 14.0144L3.63368 16.0144C2.65618 18.4998 2.16743 19.7425 2.7524 20.6213C3.33737 21.5 4.65337 21.5 7.28537 21.5H15.1903C16.4249 21.5 17.0422 21.5 17.5295 21.1795C18.0169 20.859 18.2702 20.2865 18.7769 19.1415L19.6618 17.1415C20.7866 14.5992 21.349 13.3281 20.7679 12.4141C20.1868 11.5 18.8163 11.5 16.0752 11.5H8.07196C6.78232 11.5 6.1375 11.5 5.63811 11.8439C5.13872 12.1877 4.89924 12.7966 4.42028 14.0144Z",stroke:"currentColor",strokeWidth:"1.6"}),e.jsx("path",{d:"M11.5 4.51456C12.4151 3.28409 13.6662 2.55594 15.5125 2.50161C16.1155 2.48386 16.7152 2.61395 17.2682 2.85544C18.5748 3.42601 19.4185 4.15644 20 5.5L21.5 3",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"})]});function se(n){const d=n.trim();return d?d.replace(/[\\/]+$/,"")||"/":""}function le(n){return n.split(/[\\/]/).filter(Boolean).at(-1)??n}function be(n){return!/[\0\r\n]/.test(n)&&(/^(?:\/|[a-z]:[\\/])/i.test(n)||/^\\\\[^\\]+\\[^\\]+/.test(n))}function ke(n,d,y,f=""){const w=new Map;for(const m of[...d,...y]){const k=se(m);k&&!w.has(k)&&w.set(k,m.trim())}const h=Array.from(w.values());n.trim()&&!w.has(se(n))&&h.unshift(n.trim());const C=new Map;for(const m of h){const k=le(m),s=C.get(k)??[];s.push(m),C.set(k,s)}const b=f.toLowerCase().split(/\s+/).filter(Boolean),c=(m,k)=>m.split(/[\\/]+/).filter(Boolean).slice(0,-1).slice(-k).join("/"),p=[];for(const m of h){if(!b.every(_=>m.toLowerCase().includes(_)))continue;const k=le(m),s=C.get(k);if(s.length===1){p.push({path:m,name:k});continue}let V=m;for(let _=1;_<m.split(/[\\/]+/).length;_++){const j=c(m,_);if(j&&s.every(z=>z===m||c(z,_)!==j)){V=j;break}}p.push({path:m,name:k,hint:V})}const L=m=>{const k=m.name.toLowerCase();return k.startsWith(b[0])?0:k.includes(b[0])?1:2};return b.length?p.sort((m,k)=>L(m)-L(k)):p}const Ce={folder:de,up:e.jsx("path",{d:"M12 19V5m-6 6 6-6 6 6"}),close:e.jsx("path",{d:"m6 6 12 12M6 18 18 6"}),find:e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"10.5",cy:"10.5",r:"6.5"}),e.jsx("path",{d:"m16 16 4 4"})]}),go:e.jsx("path",{d:"m9 6 6 6-6 6"}),check:e.jsx("path",{d:"m5 12 4 4L19 6"}),add:e.jsx("path",{d:"M5 12h14M12 5v14"})};function q({name:n}){return n==="folder"?e.jsx("span",{className:"mwp-icon","aria-hidden":!0,children:de}):e.jsx("svg",{"aria-hidden":!0,className:"mwp-icon",width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.65",strokeLinecap:"round",strokeLinejoin:"round",children:Ce[n]})}function je(n){const{value:d,defaultValue:y="",inline:f,disabled:w,locale:h,className:C}=n,[b,c]=i.useState(y),[p,L]=i.useState(!1),m=d??b,k=h==="zh",s=i.useRef(null),V=i.useRef(null),_=p&&!w;i.useEffect(()=>{var M;const g=s.current;if(_&&g)return g.showModal(),matchMedia("(pointer:fine)").matches&&((M=g.querySelector('input[type="search"]'))==null||M.focus()),()=>g.close()},[_]),i.useEffect(()=>{w&&L(!1)},[w]);function j(g){var M,F,x;f||((M=s.current)==null||M.close(),L(!1),(F=V.current)==null||F.focus()),g&&((x=n.onCancel)==null||x.call(n))}const z=e.jsx(ye,{...n,current:m,cancel:()=>j(!0),accepted:g=>{d===void 0&&c(g),j(!1)}});if(f)return e.jsx("div",{className:C,children:z});const A=k?"选择工作目录":"Choose workspace";return e.jsxs("div",{className:["mwp-host",C].filter(Boolean).join(" "),children:[e.jsxs("button",{type:"button",ref:V,"aria-haspopup":"dialog","aria-expanded":_,"aria-label":m?A+" · "+m:A,title:m||A,disabled:w,onClick:()=>L(!0),className:"mwp-trigger",children:[e.jsx(q,{name:"folder"}),e.jsx("span",{children:m?le(m):A}),e.jsx(q,{name:"go"})]}),e.jsx("dialog",{ref:s,"aria-label":A,className:"mwp-dialog",onCancel:g=>{g.preventDefault(),j(!0)},onClick:g=>{g.target===g.currentTarget&&j(!0)},children:_&&z})]})}function ye({locale:n,current:d,recent:y=[],projects:f=[],loadProjects:w,browse:h,pickDirectory:C,allowNone:b=!0,onChange:c,disabled:p,cancel:L,accepted:m,inline:k}){const s=(t,l)=>n==="zh"?l:t,[V,_]=i.useState([]),[j,z]=i.useState("recent"),[A,g]=i.useState(""),[M,F]=i.useState(d),[x,W]=i.useState(),[I,U]=i.useState("idle"),[ee,H]=i.useState(""),[E,Z]=i.useState(!1),te=i.useRef(void 0),O=i.useRef(null),P=i.useRef(null),Y=i.useRef(null),ne=I==="saving"||I==="native",D=p||ne,oe=i.useMemo(()=>ke(d,y,[...f,...V],A),[d,y,f,V,A]),re=s("Choose workspace","选择工作目录");i.useEffect(()=>{if(!w||p)return;const t=new AbortController;return Promise.resolve().then(()=>w(t.signal)).then(l=>{t.signal.aborted||_(l)},()=>{t.signal.aborted||_([])}),()=>t.abort()},[w,p]),i.useEffect(()=>(p&&o(),()=>{var t;return(t=Y.current)==null?void 0:t.abort()}),[p]),i.useEffect(()=>{var t;!k&&j!=="browse"&&matchMedia("(pointer:fine)").matches&&((t=O.current)==null||t.focus())},[j,k]);function J(t){var v;(v=Y.current)==null||v.abort();const l=new AbortController;return Y.current=l,U(t),Z(!1),H(""),l.signal}function o(){var t;(t=Y.current)==null||t.abort(),U("idle"),Z(!1),H(""),z("recent"),g(""),W(void 0),F(d)}function r(){o(),L()}function a(t){return t instanceof Error&&t.message?t.message:s("Could not open workspace","无法打开工作目录")}async function u(t,l=!1){var B,Q;if(!h||D)return;const v=J("loading");z("browse"),te.current=t;try{let T;try{T=await h(t,v)}catch(ae){if(!t||!l||v.aborted||ae instanceof Error&&ae.name==="AbortError")throw ae;te.current=void 0,T=await h(void 0,v)}v.aborted||(W(T),F(T.current),(Q=(B=P.current)==null?void 0:B.querySelector(".mwp-list"))==null||Q.scrollTo(0,0))}catch(T){!v.aborted&&!(T instanceof Error&&T.name==="AbortError")&&(H(a(T)),Z(!0))}finally{v.aborted||U("idle")}}function S(t){var l;if(!D){if(t==="browse"){u((x==null?void 0:x.current)||d||void 0,!x);return}(l=Y.current)==null||l.abort(),U("idle"),Z(!1),H(""),z(t)}}async function R(t){if(D)return;const l=J("saving");try{const v=await(c==null?void 0:c(t,l));if(l.aborted)return;if(v===!1){H(s("Workspace was not changed","未能切换工作目录"));return}Y.current=null,o(),F(t),m(t)}catch(v){!l.aborted&&!(v instanceof Error&&v.name==="AbortError")&&H(a(v))}finally{l.aborted||U("idle")}}async function G(){if(!C||D)return;const t=J("native");try{const l=await C(t);if(t.aborted)return;l===void 0?S(h?"browse":"manual"):l!=null&&l.trim()&&await R(l.trim())}catch(l){!t.aborted&&!(l instanceof Error&&l.name==="AbortError")&&H(a(l))}finally{t.aborted||U("idle")}}function K(){var l;const t=M.trim();if(!be(t)){H(s("Enter an absolute folder path","请输入目录的绝对路径")),(l=O.current)==null||l.focus();return}R(t)}const N=h?["recent","browse","manual"]:["recent","manual"],X={recent:s("Recent","最近"),browse:s("Browse","浏览"),manual:s("Path","输入路径")};return e.jsxs("div",{className:"mwp",ref:P,role:"group","aria-label":re,onKeyDown:t=>{if(t.nativeEvent.isComposing)return;if(t.key==="Escape"){t.preventDefault(),t.stopPropagation(),r();return}const l=t.target;if(l!==O.current&&!l.matches(".mwp-row")||j==="manual")return;const v=Array.from(P.current.querySelectorAll(".mwp-row:enabled"));if(!v.length)return;const B=v.indexOf(l);t.key==="Enter"&&B<0?(t.preventDefault(),v[0].click()):(t.key==="ArrowDown"||t.key==="ArrowUp")&&(t.preventDefault(),B===0&&t.key==="ArrowUp"&&O.current?O.current.focus():v[B===-1?t.key==="ArrowUp"?v.length-1:0:(B+(t.key==="ArrowDown"?1:-1)+v.length)%v.length].focus())},children:[e.jsxs("div",{className:"mwp-head",children:[e.jsx("span",{className:"mwp-title",children:re}),e.jsx("button",{type:"button",className:"mwp-close","aria-label":s("Cancel","取消"),onClick:r,children:e.jsx(q,{name:"close"})})]}),e.jsx("div",{className:"mwp-tabs",children:N.map(t=>e.jsx("button",{type:"button",disabled:D,"aria-pressed":j===t,onClick:()=>S(t),children:X[t]},t))}),e.jsx("div",{className:"mwp-content","aria-busy":I!=="idle",children:j==="recent"?e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"mwp-field",children:[e.jsx(q,{name:"find"}),e.jsx("input",{type:"search",autoFocus:!1,"aria-label":s("Search projects","搜索项目"),placeholder:s("Search projects","搜索项目"),ref:O,value:A,disabled:D,onChange:t=>g(t.target.value)})]}),e.jsxs("div",{className:"mwp-list",children:[oe.map(({path:t,name:l,hint:v})=>{const B=se(d)===se(t);return e.jsxs("button",{type:"button",className:"mwp-row",disabled:D,"aria-current":B?"true":void 0,title:t,onClick:()=>R(t),children:[e.jsx(q,{name:"folder"}),e.jsx("span",{className:"mwp-name",dir:"auto",children:l}),v&&e.jsx("span",{className:"mwp-hint",dir:"auto",children:v}),B&&e.jsx(q,{name:"check"})]},t)}),!oe.length&&e.jsx("p",{role:"status",children:A?s("No matching projects","没有匹配的项目"):s("No recent projects","暂无最近项目")})]})]}):j==="browse"?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"mwp-path",children:[e.jsx("button",{type:"button","aria-label":s("Go up","返回上级"),disabled:D||!(x!=null&&x.parent)||I==="loading",onClick:()=>u((x==null?void 0:x.parent)??void 0),children:e.jsx(q,{name:"up"})}),e.jsx("span",{title:x==null?void 0:x.current,dir:"ltr",children:(x==null?void 0:x.current)||s("Home","主目录")})]}),e.jsx("div",{className:"mwp-list",children:I==="loading"?e.jsx("p",{role:"status",children:s("Reading directory…","正在读取目录…")}):x&&e.jsxs(e.Fragment,{children:[x.directories.map(t=>e.jsxs("div",{className:"mwp-entry",children:[e.jsxs("button",{type:"button",className:"mwp-row",title:t.path,disabled:D||t.disabled,onClick:()=>u(t.path),children:[e.jsx(q,{name:"folder"}),e.jsx("span",{className:"mwp-name",dir:"auto",children:t.name}),e.jsx(q,{name:"go"})]}),e.jsx("button",{type:"button",className:"mwp-pick",disabled:D||t.disabled,"aria-label":s("Select ","选定目录 ")+t.path,onClick:()=>R(t.path),children:s("Select","选定")})]},t.path)),!x.directories.length&&e.jsx("p",{role:"status",children:s("Empty folder. You can select it below.","没有子目录，可直接选择当前目录")})]})})]}):e.jsxs("label",{className:"mwp-manual",children:[s("Absolute folder path","目录绝对路径"),e.jsxs("span",{className:"mwp-field",children:[e.jsx(q,{name:"folder"}),e.jsx("input",{dir:"ltr",value:M,disabled:D,ref:O,placeholder:"/Users/me/project",onChange:t=>{F(t.target.value),H("")},onKeyDown:t=>{t.key==="Enter"&&!t.nativeEvent.isComposing&&(t.preventDefault(),K())}})]})]})},j),ee&&e.jsxs("div",{className:"mwp-problem",role:"alert",children:[e.jsx("span",{children:ee}),E&&e.jsx("button",{type:"button",onClick:()=>u(te.current),children:s("Retry","重试")})]}),e.jsxs("div",{className:"mwp-actions",children:[b&&e.jsx("button",{type:"button",disabled:D,onClick:()=>R(""),children:s("No workspace","无工作区")}),ne?e.jsx("span",{role:"status",children:I==="native"?s("Waiting…","等待选择…"):s("Switching…","正在切换…")}):j==="recent"?e.jsxs("button",{type:"button",disabled:p,onClick:()=>C?G():S(h?"browse":"manual"),children:[e.jsx(q,{name:"add"}),s("Choose folder","选择新目录")]}):e.jsx("button",{className:"mwp-primary",type:"button",disabled:p||j==="browse"&&(I==="loading"||!x||E),onClick:()=>j==="manual"?K():x&&R(x.current),children:j==="manual"?s("Confirm","确定"):s("Select this folder","选择当前目录")})]})]})}const _e=`.mwp-tree {display:grid;grid-template-columns:minmax(0,360px);place-content:center;width:100%}
.mwp-tree,.mwp-tree *,.mwp,.mwp *{box-sizing:border-box}
.mwp-card,.mwp{
 --wp-bg:var(--mui-panel);--wp-title:var(--mui-strong);--wp-text:var(--mui-text);--wp-muted:var(--mui-faint);--wp-line:var(--mui-line);--wp-hover:var(--mui-wash);--wp-fill:var(--mui-fill);--wp-focus:var(--mui-focus);
 --wp-shadow:var(--mui-shadow-card);
 font:var(--mui-weight-regular) 13px/1.42854 var(--mui-font);-webkit-font-smoothing:antialiased;
 min-width:0;border-radius:10px;background:var(--wp-bg);box-shadow:var(--wp-shadow)
}
.mwp-card{display:grid;grid-template-rows:auto 300px auto;overflow:hidden}
.mwp-head{display:flex;align-items:baseline;gap:8px;min-width:0;height:44px;padding:12px 14px 0}
.mwp-title{flex:0 0 auto;font-size:13px;font-weight:var(--mui-weight-medium);line-height:20px;color:var(--wp-title)}
.mwp-sub{flex:1 1 auto;min-width:0;font-size:12px;line-height:16px}
.mwp-scroll{overscroll-behavior:contain;scrollbar-width:thin;min-height:0;padding:2px 6px 6px;overflow-y:auto}
.mwp-sub,.mwp-foot{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:var(--wp-muted)}
.mwp-foot{border-top:.5px solid var(--wp-line);height:36px;padding:0 14px;font-size:12px;line-height:35.5px}

.mwp{width:100%;max-width:360px;margin:auto;color:var(--wp-text);line-height:20px;overflow:hidden;--wp-secondary:color-mix(in srgb,var(--wp-text) 73%,transparent);--wp-ease:var(--mui-ease-out)}
.mwp-host{display:inline-flex;min-width:0;max-width:100%}
.mwp-dialog{padding:0;border:0;background:transparent;border-radius:10px;width:min(360px,calc(100vw - 28px));max-height:calc(100dvh - 32px);overflow:auto;box-shadow:0 12px 42px -8px #0003;margin:auto}
.mwp-dialog::backdrop{background:#0003}
.mwp-dialog[open],.mwp-content{animation:mwp-enter 180ms var(--mui-ease-out) both}
@keyframes mwp-enter{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}
.mwp button,.mwp-trigger{margin:0;border:0;padding:0 7px;display:inline-flex;align-items:center;gap:6px;min-width:0;min-height:28px;background:none;font:inherit;color:inherit;cursor:pointer;border-radius:6px;transition:background-color 90ms ease,color 90ms ease;user-select:none}
.mwp-trigger{font:var(--mui-weight-medium) 13px/20px var(--mui-font);max-width:100%;background:color-mix(in srgb,currentColor 5%,transparent)}
.mwp-trigger:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
.mwp-trigger>svg{transform:rotate(90deg)}
.mwp-trigger span,.mwp-path span,.mwp-name,.mwp-hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mwp-icon{display:grid;width:16px;height:16px;place-items:center;flex:none}
.mwp .mwp-icon{color:var(--wp-muted)}
.mwp button:disabled,.mwp-trigger:disabled{opacity:.4;cursor:not-allowed}
.mwp button:focus-visible,.mwp-trigger:focus-visible,.mwp-field:focus-within{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mwp button:hover:enabled{background:var(--wp-hover)}
.mwp button:is(:focus-visible,:hover) .mwp-icon,.mwp-row[aria-current] .mwp-icon{color:var(--wp-text)}
.mwp .mwp-head{padding:0 8px 0 14px;align-items:center;justify-content:space-between}
.mwp .mwp-close{padding:6px}
.mwp-tabs,.mwp-actions,.mwp-entry,.mwp-path,.mwp-field{display:flex;align-items:center;min-width:0}
.mwp-tabs{padding:0 8px;gap:2px;font-size:12px}
.mwp-tabs button{color:var(--wp-secondary);padding-inline:9px}
.mwp-tabs button[aria-pressed=true],.mwp-tabs button[aria-pressed=true]:hover,.mwp .mwp-row[aria-current],.mwp .mwp-row[aria-current]:hover{background:var(--wp-fill);color:var(--wp-title)}
.mwp-content{padding:10px 6px 6px;min-height:194px}
.mwp-field,.mwp-path{margin:0 4px 8px;height:32px;gap:6px;border-radius:6px}
.mwp-path{font-size:12px;color:var(--wp-secondary)}
.mwp-field{background:var(--wp-hover);box-shadow:inset 0 0 0 1px var(--wp-line);padding:0 8px}
.mwp-field input{font:inherit;background:transparent;padding:0;border:0;outline:0;width:100%;min-width:0;color:var(--wp-text)}
.mwp-field input::placeholder{color:var(--wp-secondary)}
.mwp-list{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;max-height:clamp(112px,30dvh,224px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.mwp button.mwp-row{display:flex;width:100%;text-align:start;gap:8px;padding-inline:8px}
.mwp-name{flex:1}
.mwp-hint,.mwp .mwp-pick,.mwp-list p,.mwp-manual{font-size:12px;color:var(--wp-secondary)}
.mwp-hint{max-width:45%}
.mwp-entry .mwp-row{flex:1}
.mwp-entry .mwp-pick{margin-left:2px}
.mwp-list p{margin:24px 8px;text-align:center}
.mwp-manual{display:grid;gap:6px;padding:6px 5px}
.mwp-manual .mwp-field{margin:0;font-size:13px}
.mwp-problem{display:flex;align-items:center;justify-content:space-between;gap:6px;overflow-wrap:anywhere;padding:6px 14px;font-size:12px;color:#ba342e}
.mwp-problem button{flex:none}
:where(.dark,[data-theme=dark]) .mwp-problem{color:#ff9791}
.mwp-actions{border-top:.5px solid var(--wp-line);padding:6px 8px;gap:4px;flex-wrap:wrap;color:var(--wp-secondary);font-size:12px}
.mwp-actions>:last-child{margin-inline-start:auto;color:var(--wp-title);font-weight:var(--mui-weight-medium)}
.mwp-actions button.mwp-primary{color:var(--wp-bg);background:var(--wp-title);padding-inline:10px}
.mwp-actions button.mwp-primary:hover:enabled{background:var(--wp-text)}
.mwp-actions button.mwp-primary:focus-visible{outline-color:var(--wp-bg);outline-offset:-3px}
@media(pointer:coarse){.mwp button,.mwp-trigger{min-height:36px}.mwp-field{height:36px}.mwp-field input{font-size:16px}}
@media(prefers-reduced-motion:reduce){.mwp-dialog[open],.mwp-content{animation:none}.mwp button,.mwp-trigger{transition:none}}

`;function Le({zh:n=!1}){const[d,y]=i.useState([]),[f,w]=i.useState(null),h=i.useRef(!1),C=ue();return i.useEffect(()=>{if(C||h.current)return;const c=[[900,()=>y(["runs"])],[2e3,()=>y(["runs","runs/418"])],[3100,()=>w("runs/418/report")]].map(([p,L])=>window.setTimeout(()=>{h.current||L()},p));return()=>c.forEach(p=>clearTimeout(p))},[C]),e.jsx(me,{mode:"tree",locale:n?"zh":"en",project:"research-agent",items:Me,expanded:d,selected:f,onExpandedChange:b=>{h.current=!0,y(b)},onSelect:b=>{h.current=!0,w(b)}})}const $={text:e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M8 7L16 7",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M8 11L12 11",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"})]}),csv:e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M7.5 17.2196C7.44458 16.0292 6.62155 16 5.50505 16C3.78514 16 3.5 16.406 3.5 18V20C3.5 21.594 3.78514 22 5.50505 22C6.62154 22 7.44458 21.9708 7.5 20.7804M20.5 16L18.7229 20.6947C18.3935 21.5649 18.2288 22 17.968 22C17.7071 22 17.5424 21.5649 17.213 20.6947L15.4359 16M12.876 16H11.6951C11.2231 16 10.9872 16 10.8011 16.0761C10.1672 16.3354 10.1758 16.9448 10.1758 17.5C10.1758 18.0553 10.1672 18.6647 10.8011 18.9239C10.9872 19 11.2232 19 11.6951 19C12.167 19 12.4029 19 12.5891 19.0761C13.2229 19.3354 13.2143 19.9447 13.2143 20.5C13.2143 21.0553 13.2229 21.6647 12.5891 21.9239C12.4029 22 12.167 22 11.6951 22H10.4089",stroke:"currentColor",strokeLinecap:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"})]}),picture:e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("circle",{cx:"7.5",cy:"7.5",r:"1.5",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z",stroke:"currentColor",strokeWidth:"1.6"}),e.jsx("path",{d:"M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424",stroke:"currentColor",strokeWidth:"1.6"})]}),pdf:e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M19.75 16H17.25C16.6977 16 16.25 16.4477 16.25 17V19M16.25 19V22M16.25 19H19.25M4.25 22V19.5M4.25 19.5V16H6C6.9665 16 7.75 16.7835 7.75 17.75C7.75 18.7165 6.9665 19.5 6 19.5H4.25ZM10.25 16H11.75C12.8546 16 13.75 16.8954 13.75 18V20C13.75 21.1046 12.8546 22 11.75 22H10.25V16Z",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"})]}),code:e.jsxs("svg",{color:"currentColor",fill:"none",height:"16",stroke:"currentColor",strokeWidth:"1.6",viewBox:"0 0 24 24",width:"16",xmlns:"http://www.w3.org/2000/svg",children:[e.jsx("path",{d:"M10 18C10 18 7.50004 16.1588 7.50003 15.5C7.50003 14.8412 10 13 10 13",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M14 18C14 18 16.5 16.1588 16.5 15.5C16.5 14.8412 14 13 14 13",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"}),e.jsx("path",{d:"M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.6"})]})},Me=[{id:"prompts",label:"prompts",meta:"3",children:[{id:"prompts/system",label:"system.md",icon:$.text},{id:"prompts/tools",label:"tools.md",icon:$.text},{id:"prompts/style",label:"style-guide.md",icon:$.text}]},{id:"runs",label:"runs",children:[{id:"runs/418",label:"run-418",meta:"Today",children:[{id:"runs/418/report",label:"report.md",meta:"12 KB",icon:$.text},{id:"runs/418/sources",label:"sources.csv",meta:"48 rows",icon:$.csv},{id:"runs/418/charts",label:"charts",children:[{id:"runs/418/charts/revenue",label:"revenue-by-region.png",icon:$.picture}]}]},{id:"runs/417",label:"run-417",meta:"Yesterday",children:[{id:"runs/417/report",label:"report.md",meta:"9 KB",icon:$.text}]},{id:"runs/409",label:"run-409 · archived",disabled:!0,children:[]}]},{id:"memory",label:"memory",children:[]},{id:"knowledge",label:"knowledge",children:[{id:"knowledge/pricing",label:"pricing-2026-competitor-analysis-final-v3-reviewed.pdf",meta:"2.4 MB",icon:$.pdf}]},{id:"agent",label:"agent.yaml",icon:$.code},{id:"readme",label:"README.md",icon:$.text}],Ne={"/":["Users","Volumes"],"/Users":["alex","team"],"/Users/alex":["Projects","Documents","Downloads"],"/Users/alex/Projects":["research-agent","design-system","notes"],"/Users/alex/Projects/research-agent":["prompts","runs","memory","knowledge"],"/Users/alex/Projects/research-agent/runs":["run-418","run-417"],"/Users/team":["research-agent","marketing"],"/Volumes":["Lab"]},ie=["/Users/alex/Projects/research-agent","/Users/team/research-agent","/Users/alex/Projects/design-system","/Users/alex/Projects/notes"];function ce(n,d){return new Promise((y,f)=>{const w=setTimeout(y,n);d.addEventListener("abort",()=>{clearTimeout(w),f(new DOMException("Cancelled","AbortError"))},{once:!0})})}function Se({zh:n,mode:d}){const[y,f]=i.useState(d==="failure"?"":ie[0]),[w,h]=i.useState(""),C=i.useRef(d==="failure");async function b(c=ie[0],p){if(await ce(280,p),C.current)throw C.current=!1,new Error(n?"目录暂不可读":"Folder unavailable");return{current:c,parent:c==="/"?null:c.slice(0,c.lastIndexOf("/"))||"/",directories:(Ne[c]??[]).map(L=>({name:L,path:(c==="/"?"":c)+"/"+L}))}}return e.jsxs("div",{style:{width:"100%",maxWidth:360,textAlign:d==="dialog"?"center":"start"},children:[e.jsx(me,{locale:n?"zh":"en",inline:d!=="dialog",value:y,recent:ie,projects:["/Users/team/marketing",ie[0]+"/"],browse:b,onCancel:()=>h(n?"已取消切换":"Selection cancelled"),onChange:async(c,p)=>{await ce(180,p),p.aborted||(f(c),h(c||(n?"无工作区":"No workspace")))}}),e.jsx("div",{role:"status",style:{minHeight:20,fontSize:12,marginTop:12,textAlign:"center",overflowWrap:"anywhere"},children:w})]})}function Ee({zh:n=!1,detail:d=!1,list:y=!1}){const[f,w]=i.useState(y?"picker":"reference"),[h,C]=i.useState(0);return e.jsxs("div",{className:"mui-anim b5-wrap",style:{width:"100%",minWidth:0},children:[f==="reference"?e.jsx(Le,{zh:n},h):e.jsx(Se,{zh:n,mode:f},f+h),d&&e.jsxs("div",{className:"b5-controls",children:[e.jsxs("label",{children:[n?"演示场景":"Demo scenario"," ",e.jsxs("select",{value:f,onChange:b=>w(b.target.value),children:[e.jsx("option",{value:"reference",children:n?"目录树":"Workspace tree"}),e.jsx("option",{value:"picker",children:n?"Mauvi · 选择工作目录":"Mauvi · Select folder"}),e.jsx("option",{value:"dialog",children:n?"弹窗选择":"Dialog"}),e.jsx("option",{value:"failure",children:n?"读取失败与重试":"Retry on error"})]})]}),e.jsx("button",{type:"button",onClick:()=>C(h+1),children:n?"重播":"Replay"})]})]})}export{Le as Reference,Ee as default};
