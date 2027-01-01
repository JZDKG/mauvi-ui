import{r as o,a as te,u as re,j as i,M as ne,m as F,b as se,C as ae,A as q,d as G,p as V,o as oe}from"./index-DAYXtmRh.js";import"./react-DMLTzzU2.js";const ce={headerTitle:"Grounded Answer",sourcesCount:r=>`${r} ${r===1?"source":"sources"}`,citationAria:(r,l)=>l?`Citation ${r}: ${l}`:`Citation ${r}`,relevanceBadge:r=>`${r}% match`,openSource:"Open source",closePreviewAria:"Close source preview",showSources:r=>`Show ${r} cited sources`,hideSources:r=>`Hide ${r} cited sources`,sourcesRegionAria:"Cited sources",missingSource:"Referenced source unavailable",sourceClickedAnnouncement:r=>`Opened source: ${r}`},ue=[];function W(r){if(r.url)try{const l=new URL(r.url);if(l.protocol==="https:"||l.protocol==="http:")return l.href}catch{}}const S=["blue","purple","green","amber"],O=se.ease.out;function X(r){if(r===void 0||!Number.isFinite(r))return null;const l=r<=1?r*100:r;return Math.min(100,Math.max(0,Math.round(l)))}function le(r){const l=[],v=/((?:\[\d+\])+)/g;let w=0,m;for(;(m=v.exec(r))!==null;){const N=r.slice(w,m.index),c=Array.from(m[1].matchAll(/\[(\d+)\]/g)).map(h=>Number(h[1]));l.push({text:N,citations:c}),w=m.index+m[1].length}return w<r.length&&l.push({text:r.slice(w)}),l.length>0?l:[{text:r}]}function xe({segments:r,text:l,sources:v=ue,defaultExpanded:w=!0,onSourceClick:m,labels:N}){const c=o.useMemo(()=>te(ce,N),[N]),h=re(),J=o.useId(),Q=o.useMemo(()=>r!==void 0?r:l!==void 0?le(l):[],[r,l]),U=o.useMemo(()=>{const t=new Map;return v.forEach((n,s)=>{const u=n.index??s+1;t.set(u,{item:n,toneIdx:s})}),t},[v]),[M,Y]=o.useState(w),[C,g]=o.useState(null),[e,E]=o.useState(null),[Z,$]=o.useState(""),I=o.useRef(null),A=o.useRef(null),L=o.useRef(!1),T=o.useRef(null),R=o.useRef(new Map),j=o.useRef(null),b=o.useCallback(()=>{j.current!==null&&(window.clearTimeout(j.current),j.current=null)},[]),z=o.useCallback(()=>{b(),j.current=window.setTimeout(()=>{j.current=null,E(t=>t&&!t.pinned?(g(null),null):t)},130)},[b]);o.useEffect(()=>()=>b(),[b]);const P=o.useCallback(t=>{const n=I.current;if(!n)return{top:36,left:16};const s=n.getBoundingClientRect(),u=t.getBoundingClientRect(),a=Math.min(308,Math.max(220,s.width-24)),p=u.left-s.left+u.width/2-a/2,x=Math.min(Math.max(12,p),Math.max(12,s.width-a-12));return{top:u.bottom-s.top+8,left:Math.round(x)}},[]),B=(t,n,s,u)=>{b();const{top:a,left:p}=P(s);g(n),E({key:t,num:n,pinned:u,top:a,left:p})};o.useEffect(()=>{if(e!=null&&e.pinned){const t=window.requestAnimationFrame(()=>{var n;(n=T.current)==null||n.focus({preventScroll:!0})});return()=>window.cancelAnimationFrame(t)}},[e==null?void 0:e.pinned,e==null?void 0:e.key]);const k=o.useCallback(t=>{var n;b(),e&&t&&(L.current=!0,(n=R.current.get(e.key))==null||n.focus({preventScroll:!0}),L.current=!1),E(null),g(null)},[b,e]);o.useEffect(()=>{if(!e)return;const t=s=>{var u;if(s.key==="Escape"&&!s.defaultPrevented&&!s.isComposing){s.preventDefault();const a=((u=A.current)==null?void 0:u.contains(document.activeElement))??!1;k(a)}},n=s=>{var p;const u=s.target;if((p=A.current)!=null&&p.contains(u))return;const a=R.current.get(e.key);a!=null&&a.contains(u)||k(!1)};return document.addEventListener("keydown",t),document.addEventListener("pointerdown",n),()=>{document.removeEventListener("keydown",t),document.removeEventListener("pointerdown",n)}},[e,k]);const _=async(t,n)=>{if(m){$("");try{await m(t,n),$(c.sourceClickedAnnouncement(t.title))}catch{$(c.missingSource)}}},d=e?U.get(e.num):void 0,D=d&&!m?W(d.item):void 0,H=X(d==null?void 0:d.item.relevance);return i.jsx(ne,{reducedMotion:"user",children:i.jsxs(F.div,{ref:I,className:"mui-anim mui-cs",initial:h?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:h?0:.22,ease:O},children:[i.jsx(ae,{name:"CitationSources",css:de}),i.jsx("span",{className:"mui-cs-sr",role:"status","aria-live":"polite",children:Z}),i.jsxs("div",{className:"mui-cs-head",children:[i.jsx("span",{className:"mui-cs-head-dot","aria-hidden":"true"}),i.jsx("span",{className:"mui-cs-head-title",children:c.headerTitle}),i.jsx("span",{className:"mui-cs-head-count",children:c.sourcesCount(v.length)})]}),i.jsx("div",{className:"mui-cs-body",children:i.jsx("p",{className:"mui-cs-prose",children:Q.map((t,n)=>{const s=t.citations??[],u=C!==null&&s.includes(C);return i.jsxs("span",{className:`mui-cs-seg ${u?"is-linked":""}`,children:[t.text,s.map((a,p)=>{const x=`${n}-${p}-${a}`,y=U.get(a),ee=C===a,ie=(e==null?void 0:e.key)===x;return i.jsx("button",{ref:f=>{f?R.current.set(x,f):R.current.delete(x)},type:"button",className:`mui-cs-cite ${ee?"active":""}`,"aria-label":c.citationAria(a,y==null?void 0:y.item.title),"aria-expanded":ie,onMouseEnter:f=>{e!=null&&e.pinned||B(x,a,f.currentTarget,!1)},onMouseLeave:()=>{e!=null&&e.pinned||z()},onFocus:f=>{!L.current&&!(e!=null&&e.pinned)&&B(x,a,f.currentTarget,!1)},onBlur:f=>{var K;!(e!=null&&e.pinned)&&!(f.relatedTarget instanceof Node&&((K=A.current)!=null&&K.contains(f.relatedTarget)))&&z()},onClick:f=>{(e==null?void 0:e.key)===x&&e.pinned?k(!0):B(x,a,f.currentTarget,!0)},children:a},x)})]},n)})})}),i.jsx(q,{children:e&&i.jsx(F.div,{ref:A,role:e.pinned?"dialog":"group","aria-label":d?c.citationAria(e.num,d.item.title):c.missingSource,className:"mui-cs-popover",style:{top:e.top,left:e.left},initial:h?{opacity:0}:{opacity:0,y:4,scale:.98},animate:{opacity:1,y:0,scale:1},exit:h?{opacity:0}:{opacity:0,y:3,scale:.98},transition:{duration:h?0:.16,ease:O},onMouseEnter:b,onMouseLeave:()=>{e.pinned||z()},children:d?i.jsxs(i.Fragment,{children:[i.jsxs("div",{className:"mui-cs-pop-top",children:[i.jsx("span",{className:`mui-cs-fav tone-${S[d.toneIdx%S.length]}`,"aria-hidden":"true",children:d.item.faviconText??d.item.domain.slice(0,1).toUpperCase()}),i.jsx("span",{className:"mui-cs-pop-domain",children:d.item.domain}),H!==null&&i.jsx("span",{className:"mui-cs-rel",children:c.relevanceBadge(H)}),i.jsx("button",{ref:T,type:"button",className:"mui-cs-pop-close","aria-label":c.closePreviewAria,onClick:()=>k(!0),children:i.jsx(G,{size:12})})]}),i.jsx("div",{className:"mui-cs-pop-title",children:d.item.title}),i.jsx("p",{className:"mui-cs-pop-snippet",children:d.item.snippet}),i.jsxs("div",{className:"mui-cs-pop-foot",children:[i.jsxs("span",{className:"mui-cs-pop-idx",children:["[",e.num,"]"]}),m?i.jsxs("button",{type:"button",className:"mui-cs-open-btn",onClick:()=>_(d.item,e.num),children:[i.jsx("span",{children:c.openSource}),i.jsx(V,{size:12})]}):D&&i.jsxs("a",{className:"mui-cs-open-btn",href:D,target:"_blank",rel:"noopener noreferrer",children:[i.jsx("span",{children:c.openSource}),i.jsx(V,{size:12})]})]})]}):i.jsxs("div",{className:"mui-cs-pop-missing",children:[c.missingSource,i.jsx("button",{ref:T,type:"button",className:"mui-cs-pop-close","aria-label":c.closePreviewAria,onClick:()=>k(!0),children:i.jsx(G,{size:12})})]})},e.key)}),v.length>0&&i.jsxs("div",{className:"mui-cs-drawer",children:[i.jsxs("button",{type:"button",className:"mui-cs-toggle","aria-expanded":M,onClick:()=>Y(t=>!t),children:[i.jsx(oe,{size:14,className:`mui-cs-chevron ${M?"open":""}`}),i.jsx("span",{children:M?c.hideSources(v.length):c.showSources(v.length)})]}),i.jsx(q,{initial:!1,children:M&&i.jsx(F.div,{initial:h?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:h?{opacity:0}:{height:0,opacity:0},transition:{duration:h?0:.22,ease:O},style:{overflow:"hidden"},children:i.jsx("div",{className:"mui-cs-list",role:"group","aria-label":c.sourcesRegionAria,children:v.map((t,n)=>{const s=t.index??n+1,u=X(t.relevance),a=C===s,p=m?void 0:W(t),x=m?"button":p?"a":"div",y=S[n%S.length];return i.jsxs(x,{...m?{type:"button",onClick:()=>_(t,s)}:p?{href:p,target:"_blank",rel:"noopener noreferrer"}:{tabIndex:0},className:`mui-cs-card ${a?"is-linked":""}`,onMouseEnter:()=>{e!=null&&e.pinned||g(s)},onMouseLeave:()=>{e!=null&&e.pinned||g(null)},onFocus:()=>{e!=null&&e.pinned||g(s)},onBlur:()=>{e!=null&&e.pinned||g(null)},children:[i.jsx("span",{className:`mui-cs-card-num ${a?"active":""}`,children:s}),i.jsx("span",{className:`mui-cs-fav tone-${y}`,"aria-hidden":"true",children:t.faviconText??t.domain.slice(0,1).toUpperCase()}),i.jsxs("span",{className:"mui-cs-card-main",children:[i.jsxs("span",{className:"mui-cs-card-top",children:[i.jsx("span",{className:"mui-cs-card-title",children:t.title}),u!==null&&i.jsx("span",{className:"mui-cs-rel",children:c.relevanceBadge(u)})]}),i.jsxs("span",{className:"mui-cs-card-sub",children:[i.jsx("span",{className:"mui-cs-card-domain",children:t.domain}),i.jsx("span",{className:"mui-cs-card-sep",children:"·"}),i.jsx("span",{className:"mui-cs-card-snip",children:t.snippet})]})]})]},t.id)})})},`${J}-sources`)})]})]})})}const de=`
.mui-cs,.mui-cs *{box-sizing:border-box}
.mui-cs{
  --mui-cs-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13.5px/1.6 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-cs{--mui-cs-amber-text:var(--mui-amber)}
.mui-cs-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-cs-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:42px;
  padding:6px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-cs-head-dot{
  width:7px;
  height:7px;
  border-radius:2px;
  background:var(--mui-blue);
  flex:none;
}
.mui-cs-head-title{font-size:13px;font-weight:600;color:var(--mui-text)}
.mui-cs-head-count{
  margin-left:auto;
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:600;
}

.mui-cs-body{padding:14px 16px 15px}
.mui-cs-prose{margin:0;font-size:13.5px;line-height:1.72;color:var(--mui-text)}
.mui-cs-seg{
  border-radius:5px;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-seg.is-linked{
  background:var(--mui-blue-soft);
  box-decoration-break:clone;
  -webkit-box-decoration-break:clone;
  padding:1px 0;
}

.mui-cs-cite{
  display:inline-grid;
  place-items:center;
  min-width:24px;
  height:24px;
  margin:0 1.5px;
  padding:0 5px;
  border:1px solid transparent;
  border-radius:6px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:650 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  vertical-align:middle;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-cs-cite:hover{
  background:var(--mui-blue-soft);
  border-color:var(--mui-blue);
}
.mui-cs-cite.active{
  background:var(--mui-blue);
  border-color:var(--mui-blue);
  color:var(--mui-primary-text);
}
.mui-cs-cite:active{transform:scale(.94)}

/* Floating source preview popover */
.mui-cs-popover{
  position:absolute;
  z-index:30;
  width:min(308px,calc(100% - 24px));
  padding:11px 12px;
  border:1px solid var(--mui-border-strong);
  border-radius:12px;
  background:var(--mui-panel);
  box-shadow:0 8px 28px rgba(0,0,0,.12),var(--mui-shadow);
}
[data-theme="dark"] .mui-cs-popover{
  box-shadow:0 10px 30px rgba(0,0,0,.5),var(--mui-shadow);
}
.mui-cs-pop-top{
  display:flex;
  align-items:center;
  gap:6px;
}
.mui-cs-fav{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:20px;
  height:20px;
  border-radius:6px;
  font:700 9.5px/1 var(--mui-mono);
  flex:none;
}
.mui-cs-fav.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-cs-fav.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-cs-fav.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cs-fav.tone-amber{background:var(--mui-amber-soft);color:var(--mui-cs-amber-text)}

.mui-cs-pop-domain{
  flex:1;
  min-width:0;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-cs-rel{
  flex:none;
  padding:1px 6px;
  border-radius:99px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  font:600 10.5px/1.4 var(--mui-mono);
}
.mui-cs-pop-close{
  flex:none;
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
.mui-cs-pop-close:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-cs-pop-title{
  margin-top:7px;
  font-size:13px;
  font-weight:600;
  line-height:1.38;
  color:var(--mui-text);
}
.mui-cs-pop-snippet{
  margin:5px 0 0;
  font-size:12px;
  line-height:1.5;
  color:var(--mui-muted);
  display:-webkit-box;
  -webkit-line-clamp:3;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.mui-cs-pop-foot{
  margin-top:9px;
  padding-top:7px;
  border-top:1px solid var(--mui-border);
  display:flex;
  align-items:center;
  justify-content:space-between;
}
.mui-cs-pop-idx{font:600 11px var(--mui-mono);color:var(--mui-faint)}
a.mui-cs-open-btn,a.mui-cs-card{text-decoration:none}
div.mui-cs-card{cursor:default}
.mui-cs-open-btn{
  display:inline-flex;
  align-items:center;
  gap:4px;
  min-height:24px;
  padding:0 8px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:550 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-open-btn:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-cs-pop-missing{font-size:12.5px;color:var(--mui-muted);padding:4px 0}

/* Bottom collapsible source drawer */
.mui-cs-drawer{
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  border-radius:0 0 15px 15px;
}
.mui-cs-toggle{
  width:100%;
  min-height:36px;
  padding:6px 14px;
  border:0;
  background:transparent;
  color:var(--mui-muted);
  font:550 12px/1 var(--mui-font);
  display:flex;
  align-items:center;
  gap:6px;
  cursor:pointer;
  text-align:left;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-toggle:hover{color:var(--mui-text)}
.mui-cs-chevron{
  transform:rotate(-90deg);
  transition:transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cs-chevron.open{transform:rotate(0deg)}

.mui-cs-list{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:2px 12px 12px;
}
.mui-cs-card{
  display:flex;
  align-items:flex-start;
  gap:9px;
  width:100%;
  padding:9px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-card:hover{border-color:var(--mui-border-strong);background:var(--mui-panel)}
.mui-cs-card.is-linked{
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}
.mui-cs-card:active{transform:scale(.99)}

.mui-cs-card-num{
  flex:none;
  width:19px;
  height:19px;
  margin-top:1px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:650 11px/19px var(--mui-mono);
  text-align:center;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-card-num.active{
  background:var(--mui-blue);
  color:#ffffff;
}
.mui-cs-card-main{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-cs-card-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.mui-cs-card-title{
  font-size:13px;
  font-weight:600;
  line-height:1.35;
  color:var(--mui-text);
  min-width:0;
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:2;
  overflow-wrap:anywhere;
  white-space:normal;
  overflow:hidden;
}
.mui-cs-card-sub{
  display:flex;
  align-items:center;
  gap:5px;
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
}
.mui-cs-card-domain{
  flex:none;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-cs-card-sep{flex:none;color:var(--mui-faint)}
.mui-cs-card-snip{
  flex:1;
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-cs-cite:focus-visible,
.mui-cs-pop-close:focus-visible,
.mui-cs-open-btn:focus-visible,
.mui-cs-toggle:focus-visible,
.mui-cs-card:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}
.mui-cs-toggle:focus-visible{outline-offset:-2px}

@media (prefers-reduced-motion: reduce){
  .mui-cs-chevron{transition:none}
  .mui-cs-cite:active,.mui-cs-card:active{transform:none}
}
`;export{xe as CitationSources};
