import{r as o,a as q,u as ee,j as e,M as ie,C as te,A as ae,m as h,b as u,q as L,o as F,k as A}from"./index-CJ1VxFDL.js";import"./react-DMLTzzU2.js";const se={title:"Web search",trailAria:"Web search trail",searchingBadge:"Searching…",summary:(t,s)=>`${t} ${t===1?"search":"searches"} · ${s} ${s===1?"source":"sources"}`,expandAria:t=>`Expand web search trail (${t})`,collapse:"Collapse",collapseAria:"Collapse web search trail",querySearchingAria:t=>`Searching: ${t}`,queryDoneAria:(t,s)=>`Searched: ${t} (${s} ${s===1?"source":"sources"})`,empty:"No searches recorded yet",collapsedAnnouncement:t=>`Collapsed search trail: ${t}`,expandedAnnouncement:"Expanded search trail"},T=["#2f7cf6","#8b5cf6","#0891b2","#16a34a","#f59e0b","#db2777"],ne=[],g=5,b=14,v=u.ease.out;function _(t){if(t.faviconColor)return t.faviconColor;let s=0;for(let m=0;m<t.domain.length;m++)s=s*31+t.domain.charCodeAt(m)|0;return T[Math.abs(s)%T.length]}function re(t){return(t.replace(/^www\./i,"").trim().charAt(0)||"•").toUpperCase()}function ce({queries:t=ne,collapsed:s,onToggle:m,labels:E}){const r=o.useMemo(()=>q(se,E),[E]),a=ee(),S=`${o.useId()}-panel`,[I,B]=o.useState(s??!1),[U,z]=o.useState(null),[W,H]=o.useState(""),y=o.useRef(!1),j=o.useRef(null);o.useEffect(()=>{y.current=!0},[]);const C=s!==void 0,c=t.length>0&&t.every(i=>i.status==="done"),O=c&&(C?!!s:I),Q=o.useMemo(()=>t.reduce((i,n)=>i+n.sources.length,0),[t]),N=o.useMemo(()=>{const i=[];for(const n of t)for(const k of n.sources)if(i.push(_(k)),i.length>=4)return i;return i},[t]),f=r.summary(t.length,Q);function M(i,n){!i||j.current!==n||(j.current=null,H(n==="summary"?r.collapsedAnnouncement(f):r.expandedAnnouncement),document.activeElement===document.body&&i.focus({preventScroll:!0}))}const $=i=>{c&&(j.current=i?"summary":"collapse",C||B(i),m==null||m(i))};return e.jsx(ie,{reducedMotion:"user",children:e.jsxs("div",{className:"mui-anim mui-wst",role:"group","aria-label":r.trailAria,children:[e.jsx(te,{name:"WebSearchTrail",css:oe}),e.jsx("span",{className:"mui-wst-sr",role:"status","aria-live":"polite",children:W}),e.jsx(ae,{mode:"wait",initial:!1,children:O?e.jsxs(h.button,{ref:i=>M(i,"summary"),type:"button",className:"mui-wst-summary-bar","aria-expanded":!1,"aria-label":r.expandAria(f),onClick:()=>$(!1),initial:a?!1:{opacity:0,y:-4,scale:.99},animate:{opacity:1,y:0,scale:1},exit:a?{opacity:0}:{opacity:0,y:-4},transition:{duration:a?0:u.duration.base,ease:v},children:[e.jsx("span",{className:"mui-wst-sum-icon","aria-hidden":"true",children:e.jsx(L,{size:14})}),e.jsx("span",{className:"mui-wst-sum-text",children:f}),N.length>0&&e.jsx("span",{className:"mui-wst-sum-dots","aria-hidden":"true",children:N.map((i,n)=>e.jsx("i",{className:"mui-wst-sum-dot",style:{background:i,zIndex:N.length-n}},n))}),e.jsx(F,{size:14,className:"mui-wst-sum-chev"})]},"summary"):e.jsxs(h.div,{id:S,className:"mui-wst-card",initial:a?!1:{opacity:0,y:4},animate:{opacity:1,y:0},exit:a?{opacity:0}:{opacity:0,y:-4},transition:{duration:a?0:u.duration.base,ease:v},children:[e.jsxs("div",{className:"mui-wst-head",children:[e.jsx("span",{className:"mui-wst-head-icon","aria-hidden":"true",children:e.jsx(L,{size:14})}),e.jsx("span",{className:"mui-wst-title",children:c?f:r.title}),!c&&t.length>0&&e.jsxs("span",{className:"mui-wst-live-pill",children:[e.jsx(A,{size:13,className:"mui-wst-spinner"}),e.jsx("span",{children:r.searchingBadge})]}),c&&e.jsxs("button",{ref:i=>M(i,"collapse"),type:"button",className:"mui-wst-fold-btn","aria-expanded":!0,"aria-controls":S,"aria-label":r.collapseAria,onClick:()=>$(!0),children:[e.jsx("span",{children:r.collapse}),e.jsx(F,{size:14,className:"mui-wst-fold-chev"})]})]}),t.length===0?e.jsx("div",{className:"mui-wst-empty",children:r.empty}):e.jsx("ol",{className:"mui-wst-list",role:"list",children:t.map((i,n)=>{const k=n===0,X=n===t.length-1,d=i.status==="searching",w=U===i.id,p=i.sources.length,Y=(p-1)/2,R=a||y.current?0:Math.min(10,n*2)*u.stagger;return e.jsxs("li",{className:`mui-wst-item${d?" is-searching":""}`,onMouseEnter:()=>z(i.id),onMouseLeave:()=>z(l=>l===i.id?null:l),children:[e.jsxs("span",{className:"mui-wst-gutter","aria-hidden":"true",children:[!k&&e.jsx("span",{className:"mui-wst-rail-seg",style:{left:g-1,top:0,height:b}}),!X&&e.jsx("span",{className:"mui-wst-rail-seg",style:{left:g-1,top:b,bottom:0}}),d?e.jsx("span",{className:"mui-wst-node-spin",style:{left:g-6,top:b-6},children:e.jsx(A,{size:12,className:"mui-wst-spinner"})}):e.jsx(h.span,{className:"mui-wst-node",style:{left:g-4,top:b-4},initial:a?!1:{scale:.5,opacity:0},animate:{scale:1,opacity:1},transition:{duration:a?0:u.duration.base,delay:R,ease:v}})]}),e.jsxs(h.div,{className:"mui-wst-body",initial:a?!1:{opacity:0,y:-10},animate:{opacity:1,y:0},transition:{duration:a?0:u.duration.slow,delay:R,ease:v},children:[e.jsxs("div",{className:"mui-wst-query-line",role:"group","aria-label":d?r.querySearchingAria(i.query):r.queryDoneAria(i.query,p),children:[e.jsx("span",{className:`mui-wst-query${d?" is-shimmer":""}`,children:i.query}),d&&e.jsxs("span",{className:"mui-wst-searching-tag",children:[e.jsx(A,{size:12,className:"mui-wst-spinner"}),e.jsx("span",{children:r.searchingBadge})]})]}),p>0&&e.jsx("div",{className:`mui-wst-sources${w?" is-spread":""}`,children:i.sources.map((l,x)=>{const D=Math.max(-2,Math.min(2,x-Y)),V=p>3?8:6,G=a?0:-Math.min(x*V,12),J=a?0:Math.abs(D)*1.4+(x%2===1?1.2:0),K=a||p<=1?0:D*1.65,P=a||y.current?0:Math.min(10,n*2+2+x)*u.stagger,Z=_(l);return e.jsxs(h.span,{className:"mui-wst-chip",style:{zIndex:x+1},initial:a?!1:{opacity:0,x:-10,y:6,scale:.94,rotate:0},animate:{opacity:1,x:w?0:G,y:w&&!a?-3:J,rotate:w?0:K,scale:1},whileHover:a?void 0:{y:-6,scale:1.025,zIndex:20},transition:a?{duration:0}:{...u.spring.gentle,delay:P},children:[e.jsx("span",{className:"mui-wst-fav",style:{background:Z},"aria-hidden":"true",children:re(l.domain)}),e.jsx("span",{className:"mui-wst-chip-title",children:l.title}),e.jsx("span",{className:"mui-wst-chip-domain",children:l.domain})]},l.id)})})]})]},i.id)})})]},"card")})]})})}const oe=`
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
  font-size:13px;font-weight:600;min-width:0;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}
.mui-wst-live-pill{
  margin-left:auto;display:inline-flex;align-items:center;gap:5px;
  height:22px;padding:0 8px;border-radius:99px;
  background:var(--mui-blue-soft);color:var(--mui-blue);
  font-size:11.5px;font-weight:600;flex:none;
}

.mui-wst-fold-btn{
  margin-left:auto;display:inline-flex;align-items:center;gap:4px;
  min-height:26px;padding:0 9px;border-radius:8px;
  border:1px solid transparent;background:transparent;
  color:var(--mui-muted);font:550 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),color var(--mui-dur-fast),border-color var(--mui-dur-fast);
}
.mui-wst-fold-btn:hover{
  background:var(--mui-surface-2);color:var(--mui-text);
}
.mui-wst-fold-btn:focus-visible,.mui-wst-summary-bar:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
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
  font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;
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
  position:relative;padding:4px 0 12px 22px;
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
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:20px;
}
.mui-wst-query{
  font-family:var(--mui-mono);font-size:12.5px;font-weight:550;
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
  font-size:11.5px;color:var(--mui-muted);font-weight:500;
}

.mui-wst-sources{
  display:flex;align-items:center;flex-wrap:wrap;gap:6px;
  margin-top:8px;padding:4px 0 2px;
}
.mui-wst-chip{
  position:relative;
  display:inline-flex;align-items:center;gap:6px;
  max-width:min(240px,100%);height:26px;padding:0 9px 0 6px;
  border-radius:8px;border:1px solid var(--mui-border);
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
  transform-origin:left bottom;
  cursor:default;
  transition:border-color var(--mui-dur-fast),box-shadow var(--mui-dur-fast);
}
.mui-wst-sources.is-spread .mui-wst-chip{
  border-color:var(--mui-border-strong);
  box-shadow:0 3px 10px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
}
[data-theme="dark"] .mui-wst-sources.is-spread .mui-wst-chip{
  box-shadow:0 4px 12px rgba(0,0,0,.38);
}
.mui-wst-fav{
  flex:none;width:15px;height:15px;border-radius:4px;
  display:inline-flex;align-items:center;justify-content:center;
  color:#fff;font:700 9.5px/1 var(--mui-font);
}
.mui-wst-chip-title{
  min-width:0;flex:1;font-size:12px;font-weight:500;color:var(--mui-text);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-wst-chip-domain{
  flex:none;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 11px/1 var(--mui-mono);color:var(--mui-muted);
}

@container mui-wst (max-width: 320px){
  .mui-wst-fold-btn span,.mui-wst-sum-dots{display:none}
  .mui-wst-fold-btn{padding:0 6px}
}
@media (prefers-reduced-motion: reduce){
  .mui-wst-spinner{animation:none!important}
}
`;export{ce as WebSearchTrail};
