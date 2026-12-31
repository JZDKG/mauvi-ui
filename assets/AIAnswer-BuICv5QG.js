import{r as i,a as ma,u as da,j as a,m,b as F,C as pa,A as O,I as fa,c as xa,d as ha,e as va,f as ba,g as ga}from"./index-CNnMZKIm.js";import"./react-DMLTzzU2.js";const ya={missingSource:"Source unavailable",missingCitationAria:p=>`Citation ${p} (source unavailable)`,citationAria:(p,S,f)=>`Citation ${p}: ${S} (${f})`,streaming:"Generating",sourcesAria:"Sources",copy:"Copy",copied:"Copied",copyFailed:"Copy failed",regenerate:"Regenerate",helpful:"Helpful",notHelpful:"Not helpful"},d=F.ease.out;function Ca({text:p,sources:S=[],streaming:f,onRegenerate:H,modelLabel:ta="Mauvi",labels:Z}){const t=i.useMemo(()=>ma(ya,Z),[Z]),e=da(),n=i.useMemo(()=>p.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu)??[],[p]),[b,B]=i.useState(f&&!e?0:n.length),[_,X]=i.useState(f&&!e?0:n.length),[l,q]=i.useState("idle"),[$,G]=i.useState(!1),[g,K]=i.useState(null),[ra,R]=i.useState(null),[oa,T]=i.useState(0),[V,J]=i.useState(null),na=i.useId(),D=i.useRef(null),y=i.useRef(!0),w=i.useRef(null),k=i.useRef(null),x=i.useRef(null),A=i.useRef(b);A.current=b,i.useEffect(()=>(y.current=!0,()=>{y.current=!1,w.current&&clearTimeout(w.current),k.current&&clearTimeout(k.current),x.current&&clearTimeout(x.current)}),[]),i.useEffect(()=>{if(!f||e||n.length===0){A.current=n.length,X(n.length),B(n.length);return}A.current=0,X(0),B(0),R(null),J(null);const r=Math.max(1,Math.ceil(n.length/140)),o=setInterval(()=>{const s=A.current,u=Math.min(n.length,s+r);A.current=u,X(s),B(u),u>=n.length&&clearInterval(o)},26);return()=>clearInterval(o)},[n,f,e]);const j=b>=n.length,I=!!(f&&!j&&!e),C=i.useCallback(()=>{x.current&&(clearTimeout(x.current),x.current=null)},[]),P=i.useCallback(()=>{C(),x.current=setTimeout(()=>{x.current=null,y.current&&R(null)},120)},[C]),Q=i.useCallback((r,o)=>{if(C(),o&&D.current){const s=D.current.getBoundingClientRect(),u=o.getBoundingClientRect(),M=Math.min(250,Math.max(160,s.width-24))/2,h=u.left+u.width/2,c=s.left+12+M,v=s.right-12-M;c<=v?h<c?T(Math.round(c-h)):h>v?T(Math.round(v-h)):T(0):T(0)}else T(0);R(r)},[C]),W=i.useCallback(r=>{J(o=>o===r?null:r)},[]),sa=async()=>{let r=!1;try{await navigator.clipboard.writeText(p),r=!0}catch{r=!1}y.current&&(q(r?"ok":"fail"),w.current&&clearTimeout(w.current),w.current=setTimeout(()=>{w.current=null,y.current&&q("idle")},1600))},ua=()=>{$||(G(!0),H==null||H(),k.current&&clearTimeout(k.current),k.current=setTimeout(()=>{k.current=null,y.current&&G(!1)},760))};let ca=0;const Y=(r,o,s)=>r.split(/(\[[0-9]+\])/g).map((u,M)=>{if(!u)return null;const h=/^\[([0-9]+)\]$/.exec(u);if(!h)return s?a.jsx(m.span,{initial:{opacity:.25},animate:{opacity:1},transition:{duration:.18,ease:d},children:u},`${o}-${M}-${b}`):a.jsx("span",{children:u},`${o}-${M}`);const c=Number(h[1]),v=c-1,z=c>=1?S[v]:void 0,E=ca++;if(!z)return a.jsx("sup",{className:"mui-aa-cite missing",title:t.missingSource,"aria-label":t.missingCitationAria(c),children:c},`cite-missing-${E}`);const U=E,ea=`${na}-cite-${E}`,L=ra===U,ia=V===v;return a.jsxs("span",{className:"mui-aa-cite-wrap",onMouseEnter:N=>Q(U,N.currentTarget),onMouseLeave:P,children:[a.jsx("button",{type:"button",className:`mui-aa-cite${L?" open":""}${ia?" linked":""}`,"aria-label":t.citationAria(c,z.title,z.domain),"aria-describedby":L?ea:void 0,"aria-pressed":j?ia:void 0,onFocus:N=>Q(U,N.currentTarget),onBlur:P,onClick:()=>{j&&W(v)},onKeyDown:N=>{N.key==="Escape"&&L&&(N.stopPropagation(),C(),R(null))},children:c}),a.jsx(O,{children:L&&a.jsxs(m.span,{id:ea,role:"tooltip",className:"mui-aa-cite-tip",style:{left:`calc(50% + ${oa}px)`},initial:e?{opacity:0}:{opacity:0,y:4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:e?{opacity:0}:{opacity:0,y:3,scale:.97},transition:e?{duration:F.duration.instant}:{duration:.16,ease:d},onMouseEnter:C,onMouseLeave:P,children:[a.jsxs("span",{className:"mui-aa-tip-head",children:[a.jsx("span",{className:"mui-aa-tip-idx",children:c}),a.jsx("span",{className:"mui-aa-tip-domain",children:z.domain})]}),a.jsx("span",{className:"mui-aa-tip-title",children:z.title})]})})]},`cite-${E}`)}),la=I?n.slice(0,_).join(""):n.slice(0,b).join(""),aa=I?n.slice(_,b).join(""):"";return a.jsxs(m.div,{ref:D,className:"mui-anim mui-aa",initial:e?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:e?{duration:0}:{duration:.22,ease:d},children:[a.jsx(pa,{name:"AIAnswer",css:wa}),a.jsxs("div",{className:"mui-aa-model",children:[a.jsx("span",{className:`mui-aa-dot${I?" live":""}`,"aria-hidden":"true"}),a.jsx("span",{className:"mui-aa-model-name",children:ta}),I&&a.jsx("span",{className:"mui-aa-status-dot",children:t.streaming})]}),a.jsxs("div",{className:"mui-aa-body",children:[Y(la,"base",!1),aa&&Y(aa,"fresh",!0),I&&a.jsx(m.span,{className:"mui-aa-cursor","aria-hidden":"true",animate:{opacity:[1,1,0,0]},transition:{duration:.95,repeat:1/0,times:[0,.5,.55,1]}})]}),a.jsx(O,{initial:!1,children:j&&S.length>0&&a.jsx(m.div,{initial:e?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:e?{opacity:0}:{opacity:0,height:0},transition:e?{duration:F.duration.instant}:{duration:.24,ease:d},style:{overflow:"hidden"},children:a.jsx("div",{className:"mui-aa-sources",role:"list","aria-label":t.sourcesAria,children:S.map((r,o)=>{const s=V===o;return a.jsx("div",{role:"listitem",className:"mui-aa-source-item",children:a.jsxs("button",{type:"button",className:`mui-aa-source${s?" selected":""}`,"aria-pressed":s,title:`${r.title} · ${r.domain}`,onClick:()=>W(o),children:[a.jsxs("span",{className:"mui-aa-source-title",children:[a.jsx("span",{className:"mui-aa-source-idx",children:o+1}),a.jsx("span",{className:"mui-aa-source-text",children:r.title})]}),a.jsx("span",{className:"mui-aa-domain",children:r.domain})]})},`${r.domain}-${o}`)})})},"sources")}),a.jsxs(m.div,{className:"mui-aa-actions",inert:!j,initial:!1,animate:j?{opacity:1,y:0}:{opacity:0,y:4},transition:e?{duration:F.duration.instant}:{duration:.22,ease:d},children:[a.jsx("button",{type:"button",className:`mui-aa-btn${l==="ok"?" ok":""}${l==="fail"?" fail":""}`,"aria-label":l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,title:l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,onClick:sa,children:a.jsx(O,{mode:"wait",initial:!1,children:l==="ok"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:e?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:e?{opacity:0}:{opacity:0,scale:.72},transition:e?{duration:0}:{duration:.15,ease:d},children:a.jsx(fa,{size:14})},"ok"):l==="fail"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:e?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:e?{opacity:0}:{opacity:0,scale:.72},transition:e?{duration:0}:{duration:.15,ease:d},children:a.jsx(xa,{size:14})},"fail"):a.jsx(m.span,{className:"mui-aa-icon-slot",initial:e?!1:{opacity:0,scale:.85},animate:{opacity:1,scale:1},exit:e?{opacity:0}:{opacity:0,scale:.85},transition:e?{duration:0}:{duration:.12,ease:d},children:a.jsx(ha,{size:14})},"copy")})}),a.jsx("span",{className:"mui-aa-sr",role:"status","aria-live":"polite",children:l==="ok"?t.copied:l==="fail"?t.copyFailed:""}),a.jsx("button",{type:"button",className:"mui-aa-btn","aria-label":t.regenerate,"aria-busy":$||void 0,"aria-disabled":$||void 0,title:t.regenerate,onClick:ua,children:a.jsx(m.span,{className:"mui-aa-icon-slot",animate:$&&!e?{rotate:360}:{rotate:0},transition:$&&!e?{duration:.72,ease:d}:{duration:0},children:a.jsx(va,{size:14})})}),a.jsx("button",{type:"button",className:`mui-aa-btn${g==="up"?" active":""}`,"aria-label":t.helpful,"aria-pressed":g==="up",title:t.helpful,onClick:()=>K(g==="up"?null:"up"),children:a.jsx(ba,{size:14})}),a.jsx("button",{type:"button",className:`mui-aa-btn${g==="down"?" active":""}`,"aria-label":t.notHelpful,"aria-pressed":g==="down",title:t.notHelpful,onClick:()=>K(g==="down"?null:"down"),children:a.jsx(ga,{size:14})})]})]})}const wa=`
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
.mui-aa-dot{width:6px;height:6px;border-radius:2px;background:#f97316;flex:none;transition:opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-aa-dot.live{animation:mui-aa-pulse 1.6s ease-in-out infinite}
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
  vertical-align:middle;
  margin:0 1.5px;
}
.mui-aa-cite{
  display:inline-grid;
  place-items:center;
  min-width:24px;
  height:24px;
  padding:0 5px;
  border:0;
  border-radius:6px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:650 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  vertical-align:middle;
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
  font:650 12px/1 var(--mui-font);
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  .mui-aa-cite,.mui-aa-source,.mui-aa-btn{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-aa-cite:active,.mui-aa-source:active,.mui-aa-btn:active{transform:none}
}
`;export{Ca as AIAnswer};
