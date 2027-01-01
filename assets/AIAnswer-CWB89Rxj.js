import{r as i,a as Sa,u as Ta,j as a,A as aa,m as d,b as W,C as $a,I as Ra,c as za,d as Aa,e as Ia,f as Ma,g as Ea,h as La}from"./index-CpP8DS-k.js";import"./react-DMLTzzU2.js";const Ha={missingSource:"Source unavailable",missingCitationAria:c=>`Citation ${c} (source unavailable)`,citationAria:(c,T,b)=>`Citation ${c}: ${T} (${b})`,streaming:"Generating",sourcesAria:"Sources",copy:"Copy",copied:"Copied",copyFailed:"Copy failed",regenerate:"Regenerate",helpful:"Helpful",notHelpful:"Not helpful",related:"Related questions",stop:"Stop generating",stopped:"Stopped",thanks:"Thanks for the feedback",reasons:["Inaccurate","Wrong source","Too long"]},f=W.ease.out;function Pa({text:c,sources:T=[],streaming:b,onRegenerate:Z,modelLabel:ha="Mauvi",labels:ea,question:E,followUps:L,onFollowUp:ia,onStop:_,onFeedback:h}){const t=i.useMemo(()=>Sa(Ha,ea),[ea]),r=Ta(),o=i.useMemo(()=>c.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu)??[],[c]),[$,q]=i.useState(b&&!r?0:o.length),[ta,G]=i.useState(b&&!r?0:o.length),[l,ra]=i.useState("idle"),[va,ba]=i.useState(0),[K,V]=i.useState(null),R=K!==null,[ga,H]=i.useState(""),B=i.useRef(""),[z,na]=i.useState(!1),[p,J]=i.useState(null),[ya,X]=i.useState(null),[wa,A]=i.useState(0),[oa,sa]=i.useState(null),ka=i.useId(),Q=i.useRef(null),k=i.useRef(!0),j=i.useRef(null),C=i.useRef(null),g=i.useRef(null),D=i.useRef($),ua=i.useRef(o.length);i.useEffect(()=>(k.current=!0,()=>{k.current=!1,j.current&&clearTimeout(j.current),C.current&&clearTimeout(C.current),g.current&&clearTimeout(g.current)}),[]),i.useEffect(()=>{ua.current=o.length;const e=B.current!==""&&c.startsWith(B.current);if(B.current=c,e||(X(null),sa(null),V(null),J(null),H("")),!(e&&R)){if(!b||r||o.length===0){D.current=o.length,G(o.length),q(o.length);return}e||(D.current=0,G(0),q(0))}},[o,c,b,r,va,R]);const x=R||$>=o.length,v=!!(b&&!x&&!r);i.useEffect(()=>{if(!v)return;const e=setInterval(()=>{const n=ua.current,s=D.current;if(s>=n)return;const m=Math.min(n,s+Math.ceil(n/140));D.current=m,G(s),q(m)},26);return()=>clearInterval(e)},[v]);const N=i.useCallback(()=>{g.current&&(clearTimeout(g.current),g.current=null)},[]),Y=i.useCallback(()=>{N(),g.current=setTimeout(()=>{g.current=null,k.current&&X(null)},120)},[N]),ca=i.useCallback((e,n)=>{if(N(),n&&Q.current){const s=Q.current.getBoundingClientRect(),m=n.getBoundingClientRect(),I=Math.min(250,Math.max(160,s.width-24))/2,y=m.left+m.width/2,u=s.left+12+I,w=s.right-12-I;u<=w?y<u?A(Math.round(u-y)):y>w?A(Math.round(w-y)):A(0):A(0)}else A(0);X(e)},[N]),la=i.useCallback(e=>{sa(n=>n===e?null:e)},[]),ja=async()=>{let e=!1;try{await navigator.clipboard.writeText(K??c),e=!0}catch{e=!1}k.current&&(ra(e?"ok":"fail"),j.current&&clearTimeout(j.current),j.current=setTimeout(()=>{j.current=null,k.current&&ra("idle")},1600))},Ca=()=>{z||(na(!0),B.current="",V(null),ba(e=>e+1),Z==null||Z(),C.current&&clearTimeout(C.current),C.current=setTimeout(()=>{C.current=null,k.current&&na(!1)},760))};let Na=0;const ma=(e,n,s)=>e.split(/(\[[0-9]+\])/g).map((m,I)=>{if(!m)return null;const y=/^\[([0-9]+)\]$/.exec(m);if(!y)return s?a.jsx(d.span,{initial:{opacity:.25},animate:{opacity:1},transition:{duration:.18,ease:f},children:m},`${n}-${I}-${$}`):a.jsx("span",{children:m},`${n}-${I}`);const u=Number(y[1]),w=u-1,M=u>=1?T[w]:void 0,P=Na++;if(!M)return a.jsx("sup",{className:"mui-aa-cite missing",title:t.missingSource,"aria-label":t.missingCitationAria(u),children:u},`cite-missing-${P}`);const F=P,xa=`${ka}-cite-${P}`,O=ya===F,fa=oa===w;return a.jsxs("span",{className:"mui-aa-cite-wrap",onMouseEnter:S=>ca(F,S.currentTarget),onMouseLeave:Y,children:[a.jsx("button",{type:"button",className:`mui-aa-cite${O?" open":""}${fa?" linked":""}`,"aria-label":t.citationAria(u,M.title,M.domain),"aria-describedby":O?xa:void 0,"aria-pressed":x?fa:void 0,onFocus:S=>ca(F,S.currentTarget),onBlur:Y,onClick:()=>{x&&la(w)},onKeyDown:S=>{S.key==="Escape"&&O&&(S.stopPropagation(),N(),X(null))},children:u}),a.jsx(aa,{children:O&&a.jsxs(d.span,{id:xa,role:"tooltip",className:"mui-aa-cite-tip",style:{left:`calc(50% + ${wa}px)`},initial:r?{opacity:0}:{opacity:0,y:4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:r?{opacity:0}:{opacity:0,y:3,scale:.97},transition:r?{duration:W.duration.instant}:{duration:.16,ease:f},onMouseEnter:N,onMouseLeave:Y,children:[a.jsxs("span",{className:"mui-aa-tip-head",children:[a.jsx("span",{className:"mui-aa-tip-idx",children:u}),a.jsx("span",{className:"mui-aa-tip-domain",children:M.domain})]}),a.jsx("span",{className:"mui-aa-tip-title",children:M.title})]})})]},`cite-${P}`)}),da=K??o.slice(0,v?ta:$).join(""),U=v?o.slice(ta,$).join(""):"",pa=a.jsx(aa,{initial:!1,children:(E||x)&&T.length>0&&a.jsx(d.div,{initial:r?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:r?{opacity:0}:{opacity:0,height:0},transition:r?{duration:W.duration.instant}:{duration:.24,ease:f},style:{overflow:"hidden"},children:a.jsx("div",{className:"mui-aa-sources",role:"list","aria-label":t.sourcesAria,children:T.map((e,n)=>{const s=oa===n;return a.jsx("div",{role:"listitem",className:"mui-aa-source-item",children:a.jsxs("button",{type:"button",className:`mui-aa-source${s?" selected":""}`,"aria-pressed":s,title:`${e.title} · ${e.domain}`,onClick:()=>la(n),children:[a.jsxs("span",{className:"mui-aa-source-title",children:[a.jsx("span",{className:"mui-aa-source-idx",children:n+1}),a.jsx("span",{className:"mui-aa-source-text",children:e.title})]}),a.jsx("span",{className:"mui-aa-domain",children:e.domain})]})},`${e.domain}-${n}`)})})},"sources")});return a.jsxs(d.div,{ref:Q,className:"mui-anim mui-aa",initial:r?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:r?{duration:0}:{duration:.22,ease:f},children:[a.jsx($a,{name:"AIAnswer",css:Ba}),E&&a.jsxs(a.Fragment,{children:[a.jsx("div",{className:"mui-aa-question",children:E}),pa]}),a.jsxs("div",{className:"mui-aa-model",children:[a.jsx("span",{className:`mui-aa-dot${v?" live":""}`,"aria-hidden":"true"}),a.jsx("span",{className:"mui-aa-model-name",children:ha}),R&&a.jsx("span",{role:"status",children:t.stopped}),v&&a.jsx("span",{className:"mui-aa-status-dot",children:t.streaming})]}),a.jsxs("div",{className:"mui-aa-body",children:[ma(da,"base",!1),U&&ma(U,"fresh",!0),v&&a.jsx(d.span,{className:"mui-aa-cursor","aria-hidden":"true",animate:{opacity:[1,1,0,0]},transition:{duration:.95,repeat:1/0,times:[0,.5,.55,1]}})]}),!E&&pa,v&&a.jsx("button",{type:"button",className:"mui-aa-stop",onClick:()=>{V(da+U),_==null||_()},children:t.stop}),x&&!R&&ia&&!!(L!=null&&L.length)&&a.jsxs("div",{className:"mui-aa-related",children:[a.jsx("span",{children:t.related}),L.map((e,n)=>a.jsxs("button",{type:"button",onClick:()=>ia(e),children:[e,a.jsx(Ra,{size:14})]},n))]}),a.jsxs(d.div,{className:"mui-aa-actions",hidden:!x,inert:!x,initial:!1,animate:x?{opacity:1,y:0}:{opacity:0,y:4},transition:r?{duration:W.duration.instant}:{duration:.22,ease:f},children:[a.jsx("button",{type:"button",className:`mui-aa-btn${l==="ok"?" ok":""}${l==="fail"?" fail":""}`,"aria-label":l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,title:l==="ok"?t.copied:l==="fail"?t.copyFailed:t.copy,onClick:ja,children:a.jsx(aa,{mode:"wait",initial:!1,children:l==="ok"?a.jsx(d.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:f},children:a.jsx(za,{size:14})},"ok"):l==="fail"?a.jsx(d.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:f},children:a.jsx(Aa,{size:14})},"fail"):a.jsx(d.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.85},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.85},transition:r?{duration:0}:{duration:.12,ease:f},children:a.jsx(Ia,{size:14})},"copy")})}),a.jsx("span",{className:"mui-aa-sr",role:"status","aria-live":"polite",children:l==="ok"?t.copied:l==="fail"?t.copyFailed:""}),a.jsx("button",{type:"button",className:"mui-aa-btn","aria-label":t.regenerate,"aria-busy":z||void 0,"aria-disabled":z||void 0,title:t.regenerate,onClick:Ca,children:a.jsx(d.span,{className:"mui-aa-icon-slot",animate:z&&!r?{rotate:360}:{rotate:0},transition:z&&!r?{duration:.72,ease:f}:{duration:0},children:a.jsx(Ma,{size:14})})}),a.jsx("button",{type:"button",className:`mui-aa-btn${p==="up"?" active":""}`,"aria-label":t.helpful,"aria-pressed":p==="up",title:t.helpful,onClick:()=>{J(p==="up"?null:"up"),H(""),p!=="up"&&(h==null||h("up"))},children:a.jsx(Ea,{size:14})}),a.jsx("button",{type:"button",className:`mui-aa-btn${p==="down"?" active":""}`,"aria-label":t.notHelpful,"aria-pressed":p==="down",title:t.notHelpful,onClick:()=>{J(p==="down"?null:"down"),H(""),p!=="down"&&!t.reasons.length&&(h==null||h("down"))},children:a.jsx(La,{size:14})})]}),x&&p==="down"&&h&&a.jsx("div",{className:"mui-aa-reasons",children:ga||!t.reasons.length?a.jsx("span",{role:"status",children:t.thanks}):t.reasons.map((e,n)=>a.jsx("button",{type:"button",onClick:()=>{H(e),h("down",e)},children:e},n))})]})}const Ba=`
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
.mui-aa-actions[hidden]{display:none}
.mui-aa-question{font-size:15px;font-weight:600;overflow-wrap:anywhere;margin-bottom:10px}
.mui-aa-question+div .mui-aa-sources{padding:0 0 14px}
.mui-aa-snippet{display:block;margin-top:4px;color:var(--mui-muted);font-size:12px;overflow-wrap:anywhere}
.mui-aa-related,.mui-aa-reasons{margin-top:14px;font-size:12px;color:var(--mui-muted)}
.mui-aa-reasons{display:flex;gap:6px;flex-wrap:wrap}
.mui-aa-related button,.mui-aa-reasons button,.mui-aa-stop{font:500 13px/1.5 var(--mui-font);color:var(--mui-text);text-align:left;cursor:pointer;background:transparent;overflow-wrap:anywhere}
.mui-aa-related button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 0;border:none;border-top:1px solid var(--mui-border)}
.mui-aa-related button:first-of-type{margin-top:5px}
.mui-aa-stop,.mui-aa-reasons button{border:1px solid var(--mui-border);border-radius:8px;padding:5px 10px}
.mui-aa-stop{margin-top:10px}
.mui-aa-related button:hover,.mui-aa-reasons button:hover,.mui-aa-stop:hover{color:var(--mui-blue);background:var(--mui-surface)}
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
  translate:-50% 0;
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
`;export{Pa as AIAnswer};
