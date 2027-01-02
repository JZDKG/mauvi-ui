import{r as t,d as Ra,e as Ia,u as Ma,f as Ea,c as ia,b as La,j as a,A as ta,m,g as O,C as Ha,I as Ba,h as Xa,i as Da,k as Pa,l as qa,n as Oa,o as wa,p as Wa,q as Za}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const _a={...Ia,missingSource:"Source unavailable",missingCitationAria:c=>`Citation ${c} (source unavailable)`,citationAria:(c,N,v)=>`Citation ${c}: ${N} (${v})`,streaming:"Generating",sourcesAria:"Sources",copy:"Copy",copied:"Copied",copyFailed:"Copy failed",regenerate:"Regenerate",helpful:"Helpful",notHelpful:"Not helpful",related:"Related questions",stop:"Stop generating",stopped:"Stopped",thanks:"Thanks for the feedback",reasons:["Inaccurate","Wrong source","Too long"]},p=O.ease.out;function Ka({text:c,sources:N=[],streaming:v,onRegenerate:M,modelLabel:ka="Mauvi",labels:ra,question:E,followUps:L,onFollowUp:sa,onStop:W,onFeedback:g}){const i=t.useMemo(()=>Ra(_a,ra),[ra]),r=Ma(),o=t.useMemo(()=>c.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu)??[],[c]),[S,Z]=t.useState(v&&!r?0:o.length),[oa,_]=t.useState(v&&!r?0:o.length),{state:x,copy:ja,message:Ca}=Ea(),[Na,Sa]=t.useState(0),[G,H]=t.useState(null),$=G!==null,[na,V]=t.useState(""),B=t.useRef(""),[T,ua]=t.useState(!1),A=ia(),k=ia(),ca=ia(),[h,J]=t.useState(null),[la,X]=t.useState(null),[$a,z]=t.useState(0),[ma,da]=t.useState(null),Ta=t.useId(),K=t.useRef(null),D=t.useRef(!0),j=t.useRef(null),b=t.useRef(null),P=t.useRef(S),pa=t.useRef(o.length);t.useEffect(()=>(D.current=!0,()=>{D.current=!1,j.current&&clearTimeout(j.current),b.current&&clearTimeout(b.current)}),[]),t.useEffect(()=>{pa.current=o.length;const e=B.current!==""&&c.startsWith(B.current);if(B.current=c,e||(X(null),da(null),H(null),J(null),V("")),!(e&&$)){if(!v||r||o.length===0){P.current=o.length,_(o.length),Z(o.length);return}e||(P.current=0,_(0),Z(0))}},[o,c,v,r,Na,$]);const d=$||S>=o.length,f=!!(v&&!d&&!r);t.useEffect(()=>{if(!f)return;const e=setInterval(()=>{const s=pa.current,n=P.current;if(n>=s)return;const l=Math.min(s,n+Math.ceil(s/140));P.current=l,_(n),Z(l)},26);return()=>clearInterval(e)},[f]);const C=t.useCallback(()=>{b.current&&(clearTimeout(b.current),b.current=null)},[]),Q=t.useCallback(()=>{C(),b.current=setTimeout(()=>{b.current=null,D.current&&X(null)},120)},[C]);La(la!==null,()=>{C(),X(null)});const xa=t.useCallback((e,s)=>{if(C(),s&&K.current){const n=K.current.getBoundingClientRect(),l=s.getBoundingClientRect(),R=Math.min(250,Math.max(160,n.width-24))/2,y=l.left+l.width/2,u=n.left+12+R,w=n.right-12-R;u<=w?y<u?z(Math.round(u-y)):y>w?z(Math.round(w-y)):z(0):z(0)}else z(0);X(e)},[C]),ha=t.useCallback(e=>{da(s=>s===e?null:e)},[]),Y=(e,s="")=>{k.busy||(J(e),V(s),(e==="up"||e&&(s||!i.reasons.length))&&k.run(()=>s?g==null?void 0:g(e,s):g==null?void 0:g(e),void 0,()=>{J(h),V(na)}))},Aa=()=>{T||A.busy||(ua(!0),B.current="",H(null),Sa(e=>e+1),A.run(()=>M==null?void 0:M()),j.current&&clearTimeout(j.current),j.current=setTimeout(()=>{j.current=null,D.current&&ua(!1)},760))};let za=0;const fa=(e,s,n)=>e.split(/(\[[0-9]+\])/g).map((l,R)=>{if(!l)return null;const y=/^\[([0-9]+)\]$/.exec(l);if(!y)return n?a.jsx(m.span,{initial:{opacity:.25},animate:{opacity:1},transition:{duration:.18,ease:p},children:l},`${s}-${R}-${S}`):a.jsx("span",{children:l},`${s}-${R}`);const u=Number(y[1]),w=u-1,I=u>=1?N[w]:void 0,q=za++;if(!I)return a.jsx("sup",{className:"mui-aa-cite missing",title:i.missingSource,"aria-label":i.missingCitationAria(u),children:u},`cite-missing-${q}`);const F=q,ba=`${Ta}-cite-${q}`,aa=la===F,ya=ma===w;return a.jsxs("span",{className:"mui-aa-cite-wrap",onMouseEnter:ea=>xa(F,ea.currentTarget),onMouseLeave:Q,children:[a.jsx("button",{type:"button",className:`mui-aa-cite${aa?" open":""}${ya?" linked":""}`,"aria-label":i.citationAria(u,I.title,I.domain),"aria-describedby":aa?ba:void 0,"aria-pressed":d?ya:void 0,onFocus:ea=>xa(F,ea.currentTarget),onBlur:Q,onClick:()=>{d&&ha(w)},children:u}),a.jsx(ta,{children:aa&&a.jsxs(m.span,{id:ba,role:"tooltip",className:"mui-aa-cite-tip",style:{left:`calc(50% + ${$a}px)`},initial:r?{opacity:0}:{opacity:0,y:4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:r?{opacity:0}:{opacity:0,y:3,scale:.97},transition:r?{duration:O.duration.instant}:{duration:.16,ease:p},onMouseEnter:C,onMouseLeave:Q,children:[a.jsxs("span",{className:"mui-aa-tip-head",children:[a.jsx("span",{className:"mui-aa-tip-idx",children:u}),a.jsx("span",{className:"mui-aa-tip-domain",children:I.domain})]}),a.jsx("span",{className:"mui-aa-tip-title",children:I.title})]})})]},`cite-${q}`)}),va=G??o.slice(0,f?oa:S).join(""),U=f?o.slice(oa,S).join(""):"",ga=a.jsx(ta,{initial:!1,children:(E||d)&&N.length>0&&a.jsx(m.div,{initial:r?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:r?{opacity:0}:{opacity:0,height:0},transition:r?{duration:O.duration.instant}:{duration:.24,ease:p},style:{overflow:"hidden"},children:a.jsx("div",{className:"mui-aa-sources",role:"list","aria-label":i.sourcesAria,children:N.map((e,s)=>{const n=ma===s;return a.jsx("div",{role:"listitem",className:"mui-aa-source-item",children:a.jsxs("button",{type:"button",className:`mui-aa-source${n?" selected":""}`,"aria-pressed":n,title:`${e.title} · ${e.domain}`,onClick:()=>ha(s),children:[a.jsxs("span",{className:"mui-aa-source-title",children:[a.jsx("span",{className:"mui-aa-source-idx",children:s+1}),a.jsx("span",{className:"mui-aa-source-text",children:e.title})]}),a.jsx("span",{className:"mui-aa-domain",children:e.domain})]})},`${e.domain}-${s}`)})})},"sources")});return a.jsxs(m.div,{ref:K,className:"mui-anim mui-aa",initial:r?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:r?{duration:0}:{duration:.22,ease:p},children:[a.jsx(Ha,{name:"AIAnswer",css:Ga}),E&&a.jsxs(a.Fragment,{children:[a.jsx("div",{className:"mui-aa-question",children:E}),ga]}),a.jsxs("div",{className:"mui-aa-model",children:[a.jsx("span",{className:`mui-aa-dot${f?" live":""}`,"aria-hidden":"true"}),a.jsx("span",{className:"mui-aa-model-name",children:ka}),$&&a.jsx("span",{role:"status",children:i.stopped}),f&&a.jsx("span",{className:"mui-aa-status-dot",children:i.streaming})]}),a.jsxs("div",{className:"mui-aa-body",children:[fa(va,"base",!1),U&&fa(U,"fresh",!0),f&&a.jsx(m.span,{className:"mui-aa-cursor","aria-hidden":"true",animate:{opacity:[1,1,0,0]},transition:{duration:.95,repeat:1/0,times:[0,.5,.55,1]}})]}),!E&&ga,f&&a.jsx("button",{type:"button",className:"mui-aa-stop",onClick:()=>{H(va+U),ca.run(()=>W==null?void 0:W(),void 0,()=>H(null))},children:i.stop}),d&&!$&&sa&&!!(L!=null&&L.length)&&a.jsxs("div",{className:"mui-aa-related",children:[a.jsx("span",{children:i.related}),L.map((e,s)=>a.jsxs("button",{type:"button",onClick:()=>sa(e),children:[e,a.jsx(Ba,{size:14})]},s))]}),a.jsxs(m.div,{className:"mui-aa-actions",hidden:!d,inert:!d,initial:!1,animate:d?{opacity:1,y:0}:{opacity:0,y:4},transition:r?{duration:O.duration.instant}:{duration:.22,ease:p},children:[a.jsx("button",{type:"button",className:`mui-aa-btn${x==="copied"?" ok":""}${x==="failed"?" fail":""}`,"aria-label":x==="copied"?i.copied:x==="failed"?i.copyFailed:i.copy,title:x==="copied"?i.copied:x==="failed"?i.copyFailed:i.copy,onClick:()=>void ja(G??c),children:a.jsx(ta,{mode:"wait",initial:!1,children:x==="copied"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:p},children:a.jsx(Xa,{size:14})},"ok"):x==="failed"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:p},children:a.jsx(Da,{size:14})},"fail"):a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.85},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.85},transition:r?{duration:0}:{duration:.12,ease:p},children:a.jsx(Pa,{size:14})},"copy")})}),a.jsx("span",{className:"mui-aa-sr",role:"status","aria-live":"polite",children:Ca(i.copied,i.copyFailed)}),a.jsx("button",{type:"button",className:"mui-aa-btn","aria-label":i.regenerate,disabled:!M,"aria-busy":T||A.busy||void 0,"aria-disabled":T||A.busy||void 0,title:i.regenerate,onClick:Aa,children:a.jsx(m.span,{className:"mui-aa-icon-slot",animate:T&&!r?{rotate:360}:{rotate:0},transition:T&&!r?{duration:.72,ease:p}:{duration:0},children:a.jsx(qa,{size:14})})}),a.jsx("button",{type:"button",className:`mui-aa-btn${h==="up"?" active":""}`,"aria-label":i.helpful,"aria-pressed":h==="up",...wa(k.state),title:i.helpful,onClick:()=>Y(h==="up"?null:"up"),children:a.jsx(Oa,{size:14})}),a.jsx("button",{type:"button",className:`mui-aa-btn${h==="down"?" active":""}`,"aria-label":i.notHelpful,"aria-pressed":h==="down",...wa(k.state),title:i.notHelpful,onClick:()=>Y(h==="down"?null:"down"),children:a.jsx(Wa,{size:14})})]}),d&&h==="down"&&g&&a.jsx("div",{className:"mui-aa-reasons",children:na||!i.reasons.length?!k.busy&&a.jsx("span",{role:"status",children:i.thanks}):i.reasons.map((e,s)=>a.jsx("button",{type:"button",onClick:()=>Y("down",e),children:e},s))}),a.jsx(Za,{flush:!0,state:A.state??k.state??ca.state,labels:i})]})}const Ga=`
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
.mui-aa-question{font-size:15px;font-weight:var(--mui-weight-medium);overflow-wrap:anywhere;margin-bottom:10px}
.mui-aa-question+div .mui-aa-sources{padding:0 0 14px}
.mui-aa-snippet{display:block;margin-top:4px;color:var(--mui-muted);font-size:12px;overflow-wrap:anywhere}
.mui-aa-related,.mui-aa-reasons{margin-top:14px;font-size:12px;color:var(--mui-muted)}
.mui-aa-reasons{display:flex;gap:6px;flex-wrap:wrap}
.mui-aa-related button,.mui-aa-reasons button,.mui-aa-stop{font:var(--mui-weight-medium) 13px/1.5 var(--mui-font);color:var(--mui-text);text-align:left;cursor:pointer;background:transparent;overflow-wrap:anywhere}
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
  font-weight:var(--mui-weight-medium);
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
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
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
.mui-aa-cite:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
:is(.dark,[data-theme="dark"]) .mui-aa-cite:hover,
:is(.dark,[data-theme="dark"]) .mui-aa-cite.open,
:is(.dark,[data-theme="dark"]) .mui-aa-cite.linked,
:is(.dark,[data-theme="dark"]) .mui-aa-cite:focus-visible{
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
:is(.dark,[data-theme="dark"]) .mui-aa-cite.missing:hover{color:var(--mui-muted)}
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
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
}
.mui-aa-tip-domain{
  font-size:11px;
  font-weight:var(--mui-weight-medium);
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
  font-weight:var(--mui-weight-medium);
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
.mui-aa-source:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-aa-source.selected{border-color:var(--mui-blue);background:var(--mui-blue-soft)}
.mui-aa-source-title{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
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
  font-weight:var(--mui-weight-strong);
  font-variant-numeric:tabular-nums;
}
.mui-aa-source.selected .mui-aa-source-idx{
  background:var(--mui-blue);
  color:#fff;
}
:is(.dark,[data-theme="dark"]) .mui-aa-source.selected .mui-aa-source-idx{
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
.mui-aa-btn:disabled{opacity:.5;cursor:default}
.mui-aa-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-aa-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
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
`;export{Ka as AIAnswer};
