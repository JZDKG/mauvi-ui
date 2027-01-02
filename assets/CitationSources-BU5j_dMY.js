import{r as s,c as te,u as re,a as ae,j as i,M as se,m as F,e as ne,C as oe,A as G,g as K,w as V,s as ce}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const ue={headerTitle:"Grounded Answer",sourcesCount:r=>`${r} ${r===1?"source":"sources"}`,citationAria:(r,c)=>c?`Citation ${r}: ${c}`:`Citation ${r}`,relevanceBadge:r=>`${r}% match`,openSource:"Open source",closePreviewAria:"Close source preview",showSources:r=>`Show ${r} cited sources`,hideSources:r=>`Hide ${r} cited sources`,sourcesRegionAria:"Cited sources",missingSource:"Referenced source unavailable",sourceClickedAnnouncement:r=>`Opened source: ${r}`},le=[];function W(r){if(r.url)try{const c=new URL(r.url);if(c.protocol==="https:"||c.protocol==="http:")return c.href}catch{}}const S=["blue","purple","green","amber"],O=ne.ease.out;function X(r){if(r===void 0||!Number.isFinite(r))return null;const c=r<=1?r*100:r;return Math.min(100,Math.max(0,Math.round(c)))}function de(r){const c=[],h=/((?:\[\d+\])+)/g;let w=0,d;for(;(d=h.exec(r))!==null;){const j=r.slice(w,d.index),n=Array.from(d[1].matchAll(/\[(\d+)\]/g)).map(f=>Number(f[1]));c.push({text:j,citations:n}),w=d.index+d[1].length}return w<r.length&&c.push({text:r.slice(w)}),c.length>0?c:[{text:r}]}function fe({segments:r,text:c,sources:h=le,defaultExpanded:w=!0,onSourceClick:d,labels:j}){const n=s.useMemo(()=>te(ue,j),[j]),f=re(),J=s.useId(),Q=s.useMemo(()=>r!==void 0?r:c!==void 0?de(c):[],[r,c]),U=s.useMemo(()=>{const t=new Map;return h.forEach((a,o)=>{const m=a.index??o+1;t.set(m,{item:a,toneIdx:o})}),t},[h]),[N,Y]=s.useState(w),[M,b]=s.useState(null),[e,$]=s.useState(null),[Z,T]=s.useState(""),I=s.useRef(null),A=s.useRef(null),z=s.useRef(!1),E=s.useRef(null),C=s.useRef(new Map),y=s.useRef(null),v=s.useCallback(()=>{y.current!==null&&(window.clearTimeout(y.current),y.current=null)},[]),L=s.useCallback(()=>{v(),y.current=window.setTimeout(()=>{y.current=null,$(t=>t&&!t.pinned?(b(null),null):t)},130)},[v]);s.useEffect(()=>()=>v(),[v]);const P=s.useCallback(t=>{const a=I.current;if(!a)return{top:36,left:16};const o=a.getBoundingClientRect(),m=t.getBoundingClientRect(),u=Math.min(308,Math.max(220,o.width-24)),g=m.left-o.left+m.width/2-u/2,p=Math.min(Math.max(12,g),Math.max(12,o.width-u-12));return{top:m.bottom-o.top+8,left:Math.round(p)}},[]),B=(t,a,o,m)=>{v();const{top:u,left:g}=P(o);b(a),$({key:t,num:a,pinned:m,top:u,left:g})};s.useEffect(()=>{if(e!=null&&e.pinned){const t=window.requestAnimationFrame(()=>{var a;(a=E.current)==null||a.focus({preventScroll:!0})});return()=>window.cancelAnimationFrame(t)}},[e==null?void 0:e.pinned,e==null?void 0:e.key]);const R=s.useCallback(t=>{var a;v(),e&&t&&(z.current=!0,(a=C.current.get(e.key))==null||a.focus({preventScroll:!0}),z.current=!1),$(null),b(null)},[v,e]);ae(!!e,t=>{var a;return R(t==="escape"&&!!((a=A.current)!=null&&a.contains(document.activeElement)))},{inside:()=>[A.current,e&&C.current.get(e.key)]});const _=async(t,a)=>{if(d){T("");try{await d(t,a),T(n.sourceClickedAnnouncement(t.title))}catch{T(n.missingSource)}}},l=e?U.get(e.num):void 0,H=l&&!d?W(l.item):void 0,D=X(l==null?void 0:l.item.relevance);return i.jsx(se,{reducedMotion:"user",children:i.jsxs(F.div,{ref:I,className:"mui-anim mui-cs",initial:f?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:f?0:.22,ease:O},children:[i.jsx(oe,{name:"CitationSources",css:me}),i.jsx("span",{className:"mui-cs-sr",role:"status","aria-live":"polite",children:Z}),i.jsxs("div",{className:"mui-cs-head",children:[i.jsx("span",{className:"mui-cs-head-dot","aria-hidden":"true"}),i.jsx("span",{className:"mui-cs-head-title",children:n.headerTitle}),i.jsx("span",{className:"mui-cs-head-count",children:n.sourcesCount(h.length)})]}),i.jsx("div",{className:"mui-cs-body",children:i.jsx("p",{className:"mui-cs-prose",children:Q.map((t,a)=>{const o=t.citations??[],m=M!==null&&o.includes(M);return i.jsxs("span",{className:`mui-cs-seg ${m?"is-linked":""}`,children:[t.text,o.map((u,g)=>{const p=`${a}-${g}-${u}`,k=U.get(u),ee=M===u,ie=(e==null?void 0:e.key)===p;return i.jsx("button",{ref:x=>{x?C.current.set(p,x):C.current.delete(p)},type:"button",className:`mui-cs-cite ${ee?"active":""}`,"aria-label":n.citationAria(u,k==null?void 0:k.item.title),"aria-expanded":ie,onMouseEnter:x=>{e!=null&&e.pinned||B(p,u,x.currentTarget,!1)},onMouseLeave:()=>{e!=null&&e.pinned||L()},onFocus:x=>{!z.current&&!(e!=null&&e.pinned)&&B(p,u,x.currentTarget,!1)},onBlur:x=>{var q;!(e!=null&&e.pinned)&&!(x.relatedTarget instanceof Node&&((q=A.current)!=null&&q.contains(x.relatedTarget)))&&L()},onClick:x=>{(e==null?void 0:e.key)===p&&e.pinned?R(!0):B(p,u,x.currentTarget,!0)},children:u},p)})]},a)})})}),i.jsx(G,{children:e&&i.jsx(F.div,{ref:A,role:e.pinned?"dialog":"group","aria-label":l?n.citationAria(e.num,l.item.title):n.missingSource,className:"mui-cs-popover",style:{top:e.top,left:e.left},initial:f?{opacity:0}:{opacity:0,y:4,scale:.98},animate:{opacity:1,y:0,scale:1},exit:f?{opacity:0}:{opacity:0,y:3,scale:.98},transition:{duration:f?0:.16,ease:O},onMouseEnter:v,onMouseLeave:()=>{e.pinned||L()},children:l?i.jsxs(i.Fragment,{children:[i.jsxs("div",{className:"mui-cs-pop-top",children:[i.jsx("span",{className:`mui-cs-fav tone-${S[l.toneIdx%S.length]}`,"aria-hidden":"true",children:l.item.faviconText??l.item.domain.slice(0,1).toUpperCase()}),i.jsx("span",{className:"mui-cs-pop-domain",children:l.item.domain}),D!==null&&i.jsx("span",{className:"mui-cs-rel",children:n.relevanceBadge(D)}),i.jsx("button",{ref:E,type:"button",className:"mui-cs-pop-close","aria-label":n.closePreviewAria,onClick:()=>R(!0),children:i.jsx(K,{size:12})})]}),i.jsx("div",{className:"mui-cs-pop-title",children:l.item.title}),i.jsx("p",{className:"mui-cs-pop-snippet",children:l.item.snippet}),i.jsxs("div",{className:"mui-cs-pop-foot",children:[i.jsxs("span",{className:"mui-cs-pop-idx",children:["[",e.num,"]"]}),d?i.jsxs("button",{type:"button",className:"mui-cs-open-btn",onClick:()=>_(l.item,e.num),children:[i.jsx("span",{children:n.openSource}),i.jsx(V,{size:12})]}):H&&i.jsxs("a",{className:"mui-cs-open-btn",href:H,target:"_blank",rel:"noopener noreferrer",children:[i.jsx("span",{children:n.openSource}),i.jsx(V,{size:12})]})]})]}):i.jsxs("div",{className:"mui-cs-pop-missing",children:[n.missingSource,i.jsx("button",{ref:E,type:"button",className:"mui-cs-pop-close","aria-label":n.closePreviewAria,onClick:()=>R(!0),children:i.jsx(K,{size:12})})]})},e.key)}),h.length>0&&i.jsxs("div",{className:"mui-cs-drawer",children:[i.jsxs("button",{type:"button",className:"mui-cs-toggle","aria-expanded":N,onClick:()=>Y(t=>!t),children:[i.jsx(ce,{size:14,className:`mui-cs-chevron ${N?"open":""}`}),i.jsx("span",{children:N?n.hideSources(h.length):n.showSources(h.length)})]}),i.jsx(G,{initial:!1,children:N&&i.jsx(F.div,{initial:f?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:f?{opacity:0}:{height:0,opacity:0},transition:{duration:f?0:.22,ease:O},style:{overflow:"hidden"},children:i.jsx("div",{className:"mui-cs-list",role:"group","aria-label":n.sourcesRegionAria,children:h.map((t,a)=>{const o=t.index??a+1,m=X(t.relevance),u=M===o,g=d?void 0:W(t),p=d?"button":g?"a":"div",k=S[a%S.length];return i.jsxs(p,{...d?{type:"button",onClick:()=>_(t,o)}:g?{href:g,target:"_blank",rel:"noopener noreferrer"}:{tabIndex:0},className:`mui-cs-card ${u?"is-linked":""}`,onMouseEnter:()=>{e!=null&&e.pinned||b(o)},onMouseLeave:()=>{e!=null&&e.pinned||b(null)},onFocus:()=>{e!=null&&e.pinned||b(o)},onBlur:()=>{e!=null&&e.pinned||b(null)},children:[i.jsx("span",{className:`mui-cs-card-num ${u?"active":""}`,children:o}),i.jsx("span",{className:`mui-cs-fav tone-${k}`,"aria-hidden":"true",children:t.faviconText??t.domain.slice(0,1).toUpperCase()}),i.jsxs("span",{className:"mui-cs-card-main",children:[i.jsxs("span",{className:"mui-cs-card-top",children:[i.jsx("span",{className:"mui-cs-card-title",children:t.title}),m!==null&&i.jsx("span",{className:"mui-cs-rel",children:n.relevanceBadge(m)})]}),i.jsxs("span",{className:"mui-cs-card-sub",children:[i.jsx("span",{className:"mui-cs-card-domain",children:t.domain}),i.jsx("span",{className:"mui-cs-card-sep",children:"·"}),i.jsx("span",{className:"mui-cs-card-snip",children:t.snippet})]})]})]},t.id)})})},`${J}-sources`)})]})]})})}const me=`
.mui-cs,.mui-cs *{box-sizing:border-box}
.mui-cs{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13.5px/1.6 var(--mui-font);
  color:var(--mui-text);
}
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
.mui-cs-head-title{font-size:13px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-cs-head-count{
  margin-left:auto;
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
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
  box-shadow:var(--mui-shadow-pop);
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
  font:var(--mui-weight-strong) 9.5px/1 var(--mui-mono);
  flex:none;
}
.mui-cs-fav.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-cs-fav.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-cs-fav.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cs-fav.tone-amber{background:var(--mui-amber-soft);color:var(--mui-amber)}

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
  font:var(--mui-weight-medium) 10.5px/1.4 var(--mui-mono);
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
  font-weight:var(--mui-weight-medium);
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
.mui-cs-pop-idx{font:var(--mui-weight-medium) 11px var(--mui-mono);color:var(--mui-faint)}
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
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
  font:var(--mui-weight-strong) 11px/19px var(--mui-mono);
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
  font-weight:var(--mui-weight-medium);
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
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-cs-toggle:focus-visible{outline-offset:-2px}

@media (prefers-reduced-motion: reduce){
  .mui-cs-chevron{transition:none}
  .mui-cs-cite:active,.mui-cs-card:active{transform:none}
}
`;export{fe as CitationSources};
