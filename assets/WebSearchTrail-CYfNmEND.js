import{r as u,f as G,u as J,j as e,M as K,C as P,A as Z,m as w,h as m,E as I,y as j,v as T}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";const ee={title:"Web search",trailAria:"Web search trail",searchingBadge:"Searching…",summary:(t,a)=>`${t} ${t===1?"search":"searches"} · ${a} ${a===1?"source":"sources"}`,expandAria:t=>`Expand web search trail (${t})`,collapse:"Collapse",collapseAria:"Collapse web search trail",querySearchingAria:t=>`Searching: ${t}`,sourceUnit:t=>t===1?"source":"sources",queryDoneAria:(t,a)=>`Searched: ${t} (${a} ${a===1?"source":"sources"})`,empty:"No searches recorded yet",collapsedAnnouncement:t=>`Collapsed search trail: ${t}`,expandedAnnouncement:"Expanded search trail"},_=["#2f7cf6","#8b5cf6","#0891b2","#16a34a","#f59e0b","#db2777"],ie=[],f=5,g=20,b=m.ease.out;function U(t){if(t.faviconColor)return t.faviconColor;let a=0;for(let l=0;l<t.domain.length;l++)a=a*31+t.domain.charCodeAt(l)|0;return _[Math.abs(a)%_.length]}function te(t){return(t.replace(/^www\./i,"").trim().charAt(0)||"•").toUpperCase()}function re({queries:t=ie,collapsed:a,onToggle:l,labels:N}){const n=u.useMemo(()=>G(ee,N),[N]),o=J(),k=u.useId(),A=`${k}-panel`,[B,W]=u.useState(a??!1),[q,z]=u.useState(()=>new Set);u.useEffect(()=>{z(i=>{if(!i.size)return i;const s=new Set(t.filter(r=>i.has(r.id)).map(r=>r.id));return s.size===i.size?i:s})},[t]);function O(i){z(s=>{const r=new Set(s);return r.has(i)?r.delete(i):r.add(i),r})}const[Q,H]=u.useState(""),S=u.useRef(!1),v=u.useRef(null);u.useEffect(()=>{S.current=!0},[]);const E=a!==void 0,c=t.length>0&&t.every(i=>i.status==="done"),V=c&&(E?!!a:B),X=u.useMemo(()=>t.reduce((i,s)=>i+s.sources.length,0),[t]),y=u.useMemo(()=>{const i=[];for(const s of t)for(const r of s.sources)if(i.push(U(r)),i.length>=4)return i;return i},[t]),h=n.summary(t.length,X);function C(i,s){!i||v.current!==s||(v.current=null,H(s==="summary"?n.collapsedAnnouncement(h):n.expandedAnnouncement),document.activeElement===document.body&&i.focus({preventScroll:!0}))}const $=i=>{c&&(v.current=i?"summary":"collapse",E||W(i),l==null||l(i))};return e.jsx(K,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-wst",role:"group","aria-label":n.trailAria,children:[e.jsx(P,{name:"WebSearchTrail",css:se}),e.jsx("span",{className:"mui-wst-sr",role:"status","aria-live":"polite",children:Q}),e.jsx(Z,{mode:"wait",initial:!1,children:V?e.jsxs(w.button,{ref:i=>C(i,"summary"),type:"button",className:"mui-wst-summary-bar","aria-expanded":!1,"aria-label":n.expandAria(h),onClick:()=>$(!1),initial:o?!1:{opacity:0,y:-4,scale:.99},animate:{opacity:1,y:0,scale:1},exit:o?{opacity:0}:{opacity:0,y:-4},transition:{duration:o?0:m.duration.base,ease:b},children:[e.jsx("span",{className:"mui-wst-sum-icon","aria-hidden":"true",children:e.jsx(I,{size:14})}),e.jsx("span",{className:"mui-wst-sum-text",children:h}),y.length>0&&e.jsx("span",{className:"mui-wst-sum-dots","aria-hidden":"true",children:y.map((i,s)=>e.jsx("i",{className:"mui-wst-sum-dot",style:{background:i,zIndex:y.length-s}},s))}),e.jsx(j,{size:14,className:"mui-wst-sum-chev"})]},"summary"):e.jsxs(w.div,{id:A,className:"mui-wst-card",initial:o?!1:{opacity:0,y:4},animate:{opacity:1,y:0},exit:o?{opacity:0}:{opacity:0,y:-4},transition:{duration:o?0:m.duration.base,ease:b},children:[e.jsxs("div",{className:"mui-wst-head",children:[e.jsx("span",{className:"mui-wst-head-icon","aria-hidden":"true",children:e.jsx(I,{size:14})}),e.jsx("span",{className:"mui-wst-title",children:c?h:n.title}),!c&&t.length>0&&e.jsxs("span",{className:"mui-wst-live-pill",children:[e.jsx(T,{size:13,className:"mui-wst-spinner"}),e.jsx("span",{children:n.searchingBadge})]}),c&&e.jsxs("button",{ref:i=>C(i,"collapse"),type:"button",className:"mui-wst-fold-btn","aria-expanded":!0,"aria-controls":A,"aria-label":n.collapseAria,onClick:()=>$(!0),children:[e.jsx("span",{children:n.collapse}),e.jsx(j,{size:14,className:"mui-wst-fold-chev"})]})]}),t.length===0?e.jsx("div",{className:"mui-wst-empty",children:n.empty}):e.jsx("ol",{className:"mui-wst-list",role:"list",children:t.map((i,s)=>{const r=s===0,Y=s===t.length-1,d=i.status==="searching",F=!q.has(i.id),M=`${k}-sources-${s}`,p=i.sources.length,L=d?n.querySearchingAria(i.query):n.queryDoneAria(i.query,p),R=e.jsxs(e.Fragment,{children:[e.jsx("span",{className:`mui-wst-query${d?" is-shimmer":""}`,children:i.query}),d&&e.jsx("span",{className:"mui-wst-searching-tag",children:n.searchingBadge}),p>0&&e.jsxs("span",{className:"mui-wst-count",children:[p,e.jsxs("span",{className:"mui-wst-sr",children:[" ",n.sourceUnit(p)]}),e.jsx(j,{size:14,className:"mui-wst-query-chev"})]})]}),D=o||S.current?0:Math.min(10,s*2)*m.stagger;return e.jsxs("li",{className:`mui-wst-item${d?" is-searching":""}`,children:[e.jsxs("span",{className:"mui-wst-gutter","aria-hidden":"true",children:[!r&&e.jsx("span",{className:"mui-wst-rail-seg",style:{left:f-1,top:0,height:g}}),!Y&&e.jsx("span",{className:"mui-wst-rail-seg",style:{left:f-1,top:g,bottom:0}}),d?e.jsx("span",{className:"mui-wst-node-spin",style:{left:f-6,top:g-6},children:e.jsx(T,{size:12,className:"mui-wst-spinner"})}):e.jsx(w.span,{className:"mui-wst-node",style:{left:f-4,top:g-4},initial:o?!1:{scale:.5,opacity:0},animate:{scale:1,opacity:1},transition:{duration:o?0:m.duration.base,delay:D,ease:b}})]}),e.jsx(w.div,{className:"mui-wst-body",initial:o?!1:{opacity:0,y:-10},animate:{opacity:1,y:0},transition:{duration:o?0:m.duration.slow,delay:D,ease:b},children:p>0?e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"mui-wst-query-line","aria-expanded":F,"aria-controls":M,onClick:()=>O(i.id),children:R}),e.jsx("div",{id:M,className:"mui-wst-disclosure",inert:!F,children:e.jsx("div",{className:"mui-wst-clip",children:e.jsx("div",{className:"mui-wst-sources",role:"group","aria-label":L,children:i.sources.map(x=>e.jsxs("span",{className:"mui-wst-chip",children:[e.jsx("span",{className:"mui-wst-fav",style:{background:U(x)},"aria-hidden":"true",children:te(x.domain)}),e.jsx("span",{className:"mui-wst-chip-title",children:x.title}),e.jsx("span",{className:"mui-wst-chip-domain",children:x.domain})]},x.id))})})})]}):e.jsx("div",{className:"mui-wst-query-line",role:"group","aria-label":L,children:R})})]},i.id)})})]},"card")})]})})}const se=`
.mui-wst,.mui-wst *{box-sizing:border-box}
.mui-wst{
  container:mui-wst / inline-size;
  font:13px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-wst-sr{
  position:absolute;width:1px;height:1px;margin:-1px;padding:0;
  overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;
}

.mui-wst-card{
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}

.mui-wst-head{
  display:flex;align-items:center;gap:8px;padding:11px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-wst-head-icon{
  display:inline-flex;align-items:center;justify-content:center;
  color:var(--mui-icon);flex:none;
}
.mui-wst-title{
  font-size:13px;font-weight:var(--mui-weight-medium);min-width:0;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}
.mui-wst-live-pill{
  margin-left:auto;display:inline-flex;align-items:center;gap:5px;
  height:22px;padding:0 8px;border-radius:99px;
  background:var(--mui-blue-soft);color:var(--mui-blue);
  font-size:11.5px;font-weight:var(--mui-weight-medium);flex:none;
}

.mui-wst-fold-btn{
  margin-left:auto;display:inline-flex;align-items:center;gap:4px;
  min-height:26px;padding:0 9px;border-radius:8px;
  border:1px solid transparent;background:transparent;
  color:var(--mui-muted);font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),color var(--mui-dur-fast),border-color var(--mui-dur-fast);
}
.mui-wst-fold-btn:hover{
  background:var(--mui-surface-2);color:var(--mui-text);
}
.mui-wst-fold-btn:focus-visible,.mui-wst-summary-bar:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:2px;
}
.mui-wst-fold-chev{transform:rotate(180deg)}

.mui-wst-summary-bar{
  display:flex;align-items:center;gap:9px;width:100%;min-height:42px;
  padding:9px 15px;border:1px solid var(--mui-border);border-radius:14px;
  background:var(--mui-panel);box-shadow:var(--mui-shadow);
  color:var(--mui-text);font:inherit;text-align:left;cursor:pointer;
  transition:border-color var(--mui-dur-fast),background-color var(--mui-dur-fast);
}
.mui-wst-summary-bar:hover{
  border-color:var(--mui-border-strong);background:var(--mui-surface);
}
.mui-wst-sum-icon{
  display:inline-flex;align-items:center;justify-content:center;
  width:22px;height:22px;border-radius:7px;
  background:var(--mui-blue-soft);color:var(--mui-blue);flex:none;
}
.mui-wst-sum-text{
  font-size:13px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums;
  min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.mui-wst-sum-dots{
  display:inline-flex;align-items:center;margin-left:2px;flex:none;
}
.mui-wst-sum-dot{
  width:11px;height:11px;border-radius:50%;
  border:1.5px solid var(--mui-panel);
  margin-left:-3px;
}
.mui-wst-sum-dot:first-child{margin-left:0}
.mui-wst-sum-chev{margin-left:auto;color:var(--mui-muted);flex:none}

.mui-wst-empty{padding:20px 16px;color:var(--mui-faint);font-size:12.5px}

.mui-wst-list{
  list-style:none;margin:0;padding:12px 15px 14px;
  display:flex;flex-direction:column;
}
.mui-wst-item{
  position:relative;padding:2px 0 4px 20px;
}
.mui-wst-item:last-child{padding-bottom:2px}

.mui-wst-gutter{
  position:absolute;left:0;top:0;bottom:0;width:14px;pointer-events:none;
}
.mui-wst-rail-seg{
  position:absolute;width:2px;background:var(--mui-rail, #83c7fe);
}
.mui-wst-node{
  position:absolute;z-index:2;width:8px;height:8px;border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2.5px var(--mui-panel);
}
.mui-wst-node-spin{
  position:absolute;z-index:2;width:12px;height:12px;border-radius:50%;
  background:var(--mui-panel);
  display:inline-flex;align-items:center;justify-content:center;
}

.mui-wst-spinner{
  display:block;flex:none;
  animation:mui-wst-spin .95s linear infinite;
}
@keyframes mui-wst-spin{to{transform:rotate(1turn)}}

.mui-wst-body{min-width:0}
.mui-wst-query-line{
  display:flex;align-items:center;gap:8px;min-height:36px;width:100%;
  background:none;border:0;padding:6px 0;font:inherit;color:inherit;text-align:left;
}
button.mui-wst-query-line{cursor:pointer;border-radius:6px}
button.mui-wst-query-line:hover .mui-wst-count{color:var(--mui-blue)}
button.mui-wst-query-line:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-wst-count{
  flex:none;margin-left:auto;display:inline-flex;gap:6px;align-items:center;
  font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;
}
.mui-wst-query-chev{transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-wst-query-line[aria-expanded=true] .mui-wst-query-chev{transform:rotate(180deg)}
.mui-wst-disclosure{
  display:grid;grid-template-rows:1fr;visibility:visible;
  transition:grid-template-rows var(--mui-dur-base) var(--mui-ease-out),visibility var(--mui-dur-base);
}
.mui-wst-disclosure[inert]{grid-template-rows:0fr;visibility:hidden}
.mui-wst-clip{min-height:0;overflow:hidden}
.mui-wst-query-line .mui-wst-query{
  min-width:0;flex:1;
}
.mui-wst-query{
  font-family:var(--mui-font);font-size:13px;font-weight:var(--mui-weight-medium);
  color:var(--mui-text);line-height:1.45;overflow-wrap:anywhere;
}
@media (prefers-reduced-motion: no-preference){
  .mui-wst-query.is-shimmer{
    background:linear-gradient(
      90deg,
      var(--mui-text) 0%,
      var(--mui-text) 34%,
      var(--mui-blue) 50%,
      var(--mui-text) 66%,
      var(--mui-text) 100%
    );
    background-size:220% 100%;
    -webkit-background-clip:text;
    background-clip:text;
    color:transparent;
    animation:mui-wst-shimmer 1.8s linear infinite;
  }
}
@media (forced-colors: active){
  .mui-wst-query.is-shimmer{background:none;color:CanvasText}
}
@keyframes mui-wst-shimmer{
  0%{background-position:120% 50%}
  100%{background-position:-100% 50%}
}

.mui-wst-searching-tag{
  display:inline-flex;align-items:center;gap:4px;
  font-size:11.5px;color:var(--mui-muted);font-weight:var(--mui-weight-medium);
}

.mui-wst-sources{
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));
  gap:8px;padding:4px 0 8px;
}
.mui-wst-chip{
  display:grid;align-content:start;grid-template-columns:18px minmax(0,1fr);
  gap:2px 8px;padding:8px 10px;border-radius:9px;
  border:1px solid var(--mui-border);background:var(--mui-surface);
}
.mui-wst-fav{
  grid-row:1 / 3;width:18px;height:18px;border-radius:5px;
  display:inline-flex;align-items:center;justify-content:center;
  color:#fff;font:var(--mui-weight-strong) 11px/1 var(--mui-font);
}
.mui-wst-chip-title{font-size:12.5px;font-weight:var(--mui-weight-medium);overflow-wrap:anywhere}
.mui-wst-chip-domain{
  grid-column:2;font:11.5px/1.4 var(--mui-mono);color:var(--mui-muted);overflow-wrap:anywhere;
}

@container mui-wst (max-width: 320px){
  .mui-wst-fold-btn span,.mui-wst-sum-dots{display:none}
  .mui-wst-fold-btn{padding:0 6px}
}
@media (prefers-reduced-motion: reduce){
  .mui-wst-spinner{animation:none!important}
  .mui-wst-query-chev,.mui-wst-disclosure{transition:none!important}
}
`;export{re as WebSearchTrail};
