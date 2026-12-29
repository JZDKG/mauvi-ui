import{r as i,a as le,u as me,j as e,m,C as de,A as U,I as pe,b as xe,c as fe,d as he,e as be,f as ge}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const ve={missingSource:"Source unavailable",missingCitationAria:p=>`Citation ${p} (source unavailable)`,citationAria:(p,S,x)=>`Citation ${p}: ${S} (${x})`,streaming:"Generating",sourcesAria:"Sources",copy:"Copy",copied:"Copied",copyFailed:"Copy failed",regenerate:"Regenerate",helpful:"Helpful",notHelpful:"Not helpful"},d=[.22,1,.36,1];function je({text:p,sources:S=[],streaming:x,onRegenerate:F,modelLabel:ie="Mauvi",labels:O}){const t=i.useMemo(()=>le(ve,O),[O]),a=me(),n=i.useMemo(()=>p.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu)??[],[p]),[g,H]=i.useState(x&&!a?0:n.length),[Z,B]=i.useState(x&&!a?0:n.length),[l,_]=i.useState("idle"),[$,q]=i.useState(!1),[v,G]=i.useState(null),[te,R]=i.useState(null),[oe,T]=i.useState(0),[K,V]=i.useState(null),re=i.useId(),X=i.useRef(null),y=i.useRef(!0),w=i.useRef(null),k=i.useRef(null),f=i.useRef(null),A=i.useRef(g);A.current=g,i.useEffect(()=>(y.current=!0,()=>{y.current=!1,w.current&&clearTimeout(w.current),k.current&&clearTimeout(k.current),f.current&&clearTimeout(f.current)}),[]),i.useEffect(()=>{if(!x||a||n.length===0){A.current=n.length,B(n.length),H(n.length);return}A.current=0,B(0),H(0),R(null),V(null);const o=Math.max(1,Math.ceil(n.length/140)),r=setInterval(()=>{const s=A.current,c=Math.min(n.length,s+o);A.current=c,B(s),H(c),c>=n.length&&clearInterval(r)},26);return()=>clearInterval(r)},[n,x,a]);const j=g>=n.length,I=!!(x&&!j&&!a),C=i.useCallback(()=>{f.current&&(clearTimeout(f.current),f.current=null)},[]),D=i.useCallback(()=>{C(),f.current=setTimeout(()=>{f.current=null,y.current&&R(null)},120)},[C]),J=i.useCallback((o,r)=>{if(C(),r&&X.current){const s=X.current.getBoundingClientRect(),c=r.getBoundingClientRect(),z=Math.min(250,Math.max(160,s.width-24))/2,h=c.left+c.width/2,u=s.left+12+z,b=s.right-12-z;u<=b?h<u?T(Math.round(u-h)):h>b?T(Math.round(b-h)):T(0):T(0)}else T(0);R(o)},[C]),Q=i.useCallback(o=>{V(r=>r===o?null:o)},[]),ne=async()=>{let o=!1;try{await navigator.clipboard.writeText(p),o=!0}catch{o=!1}y.current&&(_(o?"ok":"fail"),w.current&&clearTimeout(w.current),w.current=setTimeout(()=>{w.current=null,y.current&&_("idle")},1600))},se=()=>{$||(q(!0),F==null||F(),k.current&&clearTimeout(k.current),k.current=setTimeout(()=>{k.current=null,y.current&&q(!1)},760))};let ce=0;const W=(o,r,s)=>o.split(/(\[[0-9]+\])/g).map((c,z)=>{if(!c)return null;const h=/^\[([0-9]+)\]$/.exec(c);if(!h)return s?e.jsx(m.span,{initial:{opacity:.25},animate:{opacity:1},transition:{duration:.18,ease:d},children:c},`${r}-${z}-${g}`):e.jsx("span",{children:c},`${r}-${z}`);const u=Number(h[1]),b=u-1,M=u>=1?S[b]:void 0,E=ce++;if(!M)return e.jsx("sup",{className:"mui-aa-cite missing",title:t.missingSource,"aria-label":t.missingCitationAria(u),children:u},`cite-missing-${E}`);const P=E,ee=`${re}-cite-${E}`,L=te===P,ae=K===b;return e.jsxs("span",{className:"mui-aa-cite-wrap",onMouseEnter:N=>J(P,N.currentTarget),onMouseLeave:D,children:[e.jsx("button",{type:"button",className:`mui-aa-cite${L?" open":""}${ae?" linked":""}`,"aria-label":t.citationAria(u,M.title,M.domain),"aria-describedby":L?ee:void 0,"aria-pressed":j?ae:void 0,onFocus:N=>J(P,N.currentTarget),onBlur:D,onClick:()=>{j&&Q(b)},onKeyDown:N=>{N.key==="Escape"&&L&&(N.stopPropagation(),C(),R(null))},children:u}),e.jsx(U,{children:L&&e.jsxs(m.span,{id:ee,role:"tooltip",className:"mui-aa-cite-tip",style:{left:`calc(50% + ${oe}px)`},initial:a?{opacity:0}:{opacity:0,y:4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:a?{opacity:0}:{opacity:0,y:3,scale:.97},transition:a?{duration:.1}:{duration:.16,ease:d},onMouseEnter:C,onMouseLeave:D,children:[e.jsxs("span",{className:"mui-aa-tip-head",children:[e.jsx("span",{className:"mui-aa-tip-idx",children:u}),e.jsx("span",{className:"mui-aa-tip-domain",children:M.domain})]}),e.jsx("span",{className:"mui-aa-tip-title",children:M.title})]})})]},`cite-${E}`)}),ue=I?n.slice(0,Z).join(""):n.slice(0,g).join(""),Y=I?n.slice(Z,g).join(""):"";return e.jsxs(m.div,{ref:X,className:"mui-anim mui-aa",initial:a?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:a?{duration:0}:{duration:.22,ease:d},children:[e.jsx(de,{name:"AIAnswer",css:ye}),e.jsxs("div",{className:"mui-aa-model",children:[e.jsx("span",{className:`mui-aa-dot${I?" live":""}`,"aria-hidden":"true"}),e.jsx("span",{className:"mui-aa-model-name",children:ie}),I&&e.jsx("span",{className:"mui-aa-status-dot",children:t.streaming})]}),e.jsxs("div",{className:"mui-aa-body",children:[W(ue,"base",!1),Y&&W(Y,"fresh",!0),I&&e.jsx(m.span,{className:"mui-aa-cursor","aria-hidden":"true",animate:{opacity:[1,1,0,0]},transition:{duration:.95,repeat:1/0,times:[0,.5,.55,1]}})]}),e.jsx(U,{initial:!1,children:j&&S.length>0&&e.jsx(m.div,{initial:a?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:a?{opacity:0}:{opacity:0,height:0},transition:a?{duration:.1}:{duration:.24,ease:d},style:{overflow:"hidden"},children:e.jsx("div",{className:"mui-aa-sources",role:"list","aria-label":t.sourcesAria,children:S.map((o,r)=>{const s=K===r;return e.jsx("div",{role:"listitem",className:"mui-aa-source-item",children:e.jsxs("button",{type:"button",className:`mui-aa-source${s?" selected":""}`,"aria-pressed":s,title:`${o.title} · ${o.domain}`,onClick:()=>Q(r),children:[e.jsxs("span",{className:"mui-aa-source-title",children:[e.jsx("span",{className:"mui-aa-source-idx",children:r+1}),e.jsx("span",{className:"mui-aa-source-text",children:o.title})]}),e.jsx("span",{className:"mui-aa-domain",children:o.domain})]})},`${o.domain}-${r}`)})})},"sources")}),e.jsxs(m.div,{className:"mui-aa-actions",inert:!j,initial:!1,animate:j?{opacity:1,y:0}:{opacity:0,y:4},transition:a?{duration:.1}:{duration:.22,ease:d},children:[e.jsx("button",{type:"button",className:`mui-aa-btn${l==="ok"?" ok":""}${l==="fail"?" fail":""}`,"aria-label":l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,title:l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,onClick:ne,children:e.jsx(U,{mode:"wait",initial:!1,children:l==="ok"?e.jsx(m.span,{className:"mui-aa-icon-slot",initial:a?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:a?{opacity:0}:{opacity:0,scale:.72},transition:a?{duration:0}:{duration:.15,ease:d},children:e.jsx(pe,{size:14})},"ok"):l==="fail"?e.jsx(m.span,{className:"mui-aa-icon-slot",initial:a?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:a?{opacity:0}:{opacity:0,scale:.72},transition:a?{duration:0}:{duration:.15,ease:d},children:e.jsx(xe,{size:14})},"fail"):e.jsx(m.span,{className:"mui-aa-icon-slot",initial:a?!1:{opacity:0,scale:.85},animate:{opacity:1,scale:1},exit:a?{opacity:0}:{opacity:0,scale:.85},transition:a?{duration:0}:{duration:.12,ease:d},children:e.jsx(fe,{size:14})},"copy")})}),e.jsx("span",{className:"mui-aa-sr",role:"status","aria-live":"polite",children:l==="ok"?t.copied:l==="fail"?t.copyFailed:""}),e.jsx("button",{type:"button",className:"mui-aa-btn","aria-label":t.regenerate,"aria-busy":$||void 0,"aria-disabled":$||void 0,title:t.regenerate,onClick:se,children:e.jsx(m.span,{className:"mui-aa-icon-slot",animate:$&&!a?{rotate:360}:{rotate:0},transition:$&&!a?{duration:.72,ease:d}:{duration:0},children:e.jsx(he,{size:14})})}),e.jsx("button",{type:"button",className:`mui-aa-btn${v==="up"?" active":""}`,"aria-label":t.helpful,"aria-pressed":v==="up",title:t.helpful,onClick:()=>G(v==="up"?null:"up"),children:e.jsx(be,{size:14})}),e.jsx("button",{type:"button",className:`mui-aa-btn${v==="down"?" active":""}`,"aria-label":t.notHelpful,"aria-pressed":v==="down",title:t.notHelpful,onClick:()=>G(v==="down"?null:"down"),children:e.jsx(ge,{size:14})})]})]})}const ye=`
.mui-aa{
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px 12px;
  font:13.5px/1.68 var(--mui-font);
  color:var(--mui-text);
}
.mui-aa-model{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:11.5px;
  font-weight:600;
  letter-spacing:.015em;
  color:var(--mui-muted);
  margin-bottom:9px;
}
.mui-aa-model-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-aa-dot{width:6px;height:6px;border-radius:2px;background:#f97316;flex:none;transition:opacity .2s ease-out}
.mui-aa-dot.live{animation:mui-aa-pulse 1.4s ease-in-out infinite}
@keyframes mui-aa-pulse{0%,100%{opacity:1}50%{opacity:.4}}
.mui-aa-status-dot{
  margin-left:auto;
  font-size:11px;
  font-weight:500;
  color:var(--mui-blue);
  letter-spacing:.01em;
}
.mui-aa-body{white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-aa-cursor{
  display:inline-block;
  width:6px;
  height:14px;
  margin-left:2px;
  border-radius:1.5px;
  background:var(--mui-primary);
  vertical-align:-2px;
}
.mui-aa-cite-wrap{
  position:relative;
  display:inline-flex;
  vertical-align:super;
  margin:0 1.5px;
}
.mui-aa-cite{
  display:inline-grid;
  place-items:center;
  min-width:16px;
  height:16px;
  padding:0 4px;
  border:0;
  border-radius:5px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:700 10px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  cursor:pointer;
  transition:background-color .15s ease-out,color .15s ease-out,transform .15s ease-out;
}
.mui-aa-cite:hover,
.mui-aa-cite.open,
.mui-aa-cite.linked,
.mui-aa-cite:focus-visible{
  background:var(--mui-blue);
  color:#fff;
}
.mui-aa-cite:active{transform:scale(.95)}
.mui-aa-cite:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
[data-theme="dark"] .mui-aa-cite:hover,
[data-theme="dark"] .mui-aa-cite.open,
[data-theme="dark"] .mui-aa-cite.linked,
[data-theme="dark"] .mui-aa-cite:focus-visible{
  color:#111111;
}
.mui-aa-cite.missing{
  margin:0 1.5px;
  vertical-align:super;
  background:var(--mui-surface-2);
  color:var(--mui-faint);
  cursor:default;
}
.mui-aa-cite.missing:hover{background:var(--mui-surface-2);color:var(--mui-muted)}
[data-theme="dark"] .mui-aa-cite.missing:hover{color:var(--mui-muted)}
.mui-aa-cite-tip{
  position:absolute;
  bottom:calc(100% + 7px);
  transform:translateX(-50%);
  transform-origin:bottom center;
  width:max-content;
  min-width:156px;
  max-width:250px;
  padding:8px 10px;
  border-radius:10px;
  border:1px solid var(--mui-border);
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  color:var(--mui-text);
  text-align:left;
  white-space:normal;
  z-index:20;
  pointer-events:auto;
}
.mui-aa-cite-tip::after{
  content:"";
  position:absolute;
  left:0;
  right:0;
  top:100%;
  height:9px;
}
.mui-aa-tip-head{
  display:flex;
  align-items:center;
  gap:6px;
  margin-bottom:4px;
}
.mui-aa-tip-idx{
  display:inline-grid;
  place-items:center;
  min-width:15px;
  height:15px;
  padding:0 3px;
  border-radius:4px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:700 10px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
}
.mui-aa-tip-domain{
  font-size:11px;
  font-weight:500;
  color:var(--mui-muted);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-aa-tip-title{
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
  font-size:12px;
  font-weight:500;
  line-height:1.45;
  color:var(--mui-text);
}
.mui-aa-sources{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  padding-top:14px;
}
.mui-aa-source-item{
  flex:1 1 150px;
  min-width:0;
  max-width:240px;
}
.mui-aa-source{
  display:block;
  width:100%;
  height:100%;
  padding:9px 11px;
  border:1px solid var(--mui-border);
  border-radius:12px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:border-color .15s ease-out,background-color .15s ease-out,transform .15s ease-out;
}
.mui-aa-source:hover{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-aa-source:active{transform:scale(.97)}
.mui-aa-source:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-aa-source.selected{border-color:var(--mui-blue);background:var(--mui-blue-soft)}
.mui-aa-source-title{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  font-size:12.5px;
  font-weight:500;
  line-height:1.4;
}
.mui-aa-source-idx{
  display:inline-grid;
  place-items:center;
  flex:none;
  min-width:15px;
  height:15px;
  padding:0 3px;
  border-radius:4px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-size:10px;
  font-weight:700;
  font-variant-numeric:tabular-nums;
}
.mui-aa-source.selected .mui-aa-source-idx{
  background:var(--mui-blue);
  color:#fff;
}
[data-theme="dark"] .mui-aa-source.selected .mui-aa-source-idx{
  color:#111111;
}
.mui-aa-source-text{
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-aa-domain{
  display:inline-block;
  margin-top:6px;
  padding:1px 7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11px;
  line-height:1.6;
}
.mui-aa-source.selected .mui-aa-domain{
  background:var(--mui-panel);
  color:var(--mui-text);
}
.mui-aa-actions{
  display:flex;
  align-items:center;
  gap:4px;
  height:32px;
  margin-top:10px;
  padding-top:4px;
}
.mui-aa-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-aa-btn{
  display:grid;
  place-items:center;
  width:28px;
  height:28px;
  padding:0;
  border:0;
  border-radius:8px;
  background:transparent;
  color:var(--mui-icon);
  cursor:pointer;
  transition:color .15s ease-out,background-color .15s ease-out,transform .15s ease-out;
}
.mui-aa-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-aa-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-aa-btn:active{transform:scale(.97)}
.mui-aa-btn[aria-disabled="true"]{cursor:wait;opacity:.75}
.mui-aa-btn.active{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-aa-btn.active svg{fill:currentColor}
.mui-aa-btn.ok{color:var(--mui-green)}
.mui-aa-btn.fail{color:var(--mui-red)}
.mui-aa-icon-slot{display:grid;place-items:center;width:14px;height:14px}
@media (prefers-reduced-motion: reduce){
  .mui-aa-dot.live{animation:none}
  .mui-aa-cite,.mui-aa-source,.mui-aa-btn{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out!important}
  .mui-aa-cite:active,.mui-aa-source:active,.mui-aa-btn:active{transform:none}
}
`;export{je as AIAnswer};
