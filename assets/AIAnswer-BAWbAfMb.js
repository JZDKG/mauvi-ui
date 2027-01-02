import{r as i,c as Na,u as Sa,d as $a,a as Ta,j as a,A as F,m,e as D,C as Ra,I as za,f as Aa,g as Ia,h as Ma,i as Ea,k as La,l as Ha}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const Ba={missingSource:"Source unavailable",missingCitationAria:c=>`Citation ${c} (source unavailable)`,citationAria:(c,C,g)=>`Citation ${c}: ${C} (${g})`,streaming:"Generating",sourcesAria:"Sources",copy:"Copy",copied:"Copied",copyFailed:"Copy failed",regenerate:"Regenerate",helpful:"Helpful",notHelpful:"Not helpful",related:"Related questions",stop:"Stop generating",stopped:"Stopped",thanks:"Thanks for the feedback",reasons:["Inaccurate","Wrong source","Too long"]},x=D.ease.out;function Pa({text:c,sources:C=[],streaming:g,onRegenerate:O,modelLabel:ha="Mauvi",labels:aa,question:A,followUps:I,onFollowUp:ea,onStop:P,onFeedback:h}){const t=i.useMemo(()=>Na(Ba,aa),[aa]),r=Sa(),n=i.useMemo(()=>c.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu)??[],[c]),[N,W]=i.useState(g&&!r?0:n.length),[ia,Z]=i.useState(g&&!r?0:n.length),{state:f,copy:fa,message:va}=$a(),[ga,ba]=i.useState(0),[_,q]=i.useState(null),S=_!==null,[ya,M]=i.useState(""),E=i.useRef(""),[$,ta]=i.useState(!1),[d,G]=i.useState(null),[ra,L]=i.useState(null),[wa,T]=i.useState(0),[oa,na]=i.useState(null),ka=i.useId(),V=i.useRef(null),H=i.useRef(!0),k=i.useRef(null),b=i.useRef(null),B=i.useRef(N),sa=i.useRef(n.length);i.useEffect(()=>(H.current=!0,()=>{H.current=!1,k.current&&clearTimeout(k.current),b.current&&clearTimeout(b.current)}),[]),i.useEffect(()=>{sa.current=n.length;const e=E.current!==""&&c.startsWith(E.current);if(E.current=c,e||(L(null),na(null),q(null),G(null),M("")),!(e&&S)){if(!g||r||n.length===0){B.current=n.length,Z(n.length),W(n.length);return}e||(B.current=0,Z(0),W(0))}},[n,c,g,r,ga,S]);const p=S||N>=n.length,v=!!(g&&!p&&!r);i.useEffect(()=>{if(!v)return;const e=setInterval(()=>{const o=sa.current,s=B.current;if(s>=o)return;const l=Math.min(o,s+Math.ceil(o/140));B.current=l,Z(s),W(l)},26);return()=>clearInterval(e)},[v]);const j=i.useCallback(()=>{b.current&&(clearTimeout(b.current),b.current=null)},[]),J=i.useCallback(()=>{j(),b.current=setTimeout(()=>{b.current=null,H.current&&L(null)},120)},[j]);Ta(ra!==null,()=>{j(),L(null)});const ua=i.useCallback((e,o)=>{if(j(),o&&V.current){const s=V.current.getBoundingClientRect(),l=o.getBoundingClientRect(),R=Math.min(250,Math.max(160,s.width-24))/2,y=l.left+l.width/2,u=s.left+12+R,w=s.right-12-R;u<=w?y<u?T(Math.round(u-y)):y>w?T(Math.round(w-y)):T(0):T(0)}else T(0);L(e)},[j]),ca=i.useCallback(e=>{na(o=>o===e?null:e)},[]),ja=()=>{$||(ta(!0),E.current="",q(null),ba(e=>e+1),O==null||O(),k.current&&clearTimeout(k.current),k.current=setTimeout(()=>{k.current=null,H.current&&ta(!1)},760))};let Ca=0;const la=(e,o,s)=>e.split(/(\[[0-9]+\])/g).map((l,R)=>{if(!l)return null;const y=/^\[([0-9]+)\]$/.exec(l);if(!y)return s?a.jsx(m.span,{initial:{opacity:.25},animate:{opacity:1},transition:{duration:.18,ease:x},children:l},`${o}-${R}-${N}`):a.jsx("span",{children:l},`${o}-${R}`);const u=Number(y[1]),w=u-1,z=u>=1?C[w]:void 0,X=Ca++;if(!z)return a.jsx("sup",{className:"mui-aa-cite missing",title:t.missingSource,"aria-label":t.missingCitationAria(u),children:u},`cite-missing-${X}`);const Q=X,pa=`${ka}-cite-${X}`,Y=ra===Q,xa=oa===w;return a.jsxs("span",{className:"mui-aa-cite-wrap",onMouseEnter:U=>ua(Q,U.currentTarget),onMouseLeave:J,children:[a.jsx("button",{type:"button",className:`mui-aa-cite${Y?" open":""}${xa?" linked":""}`,"aria-label":t.citationAria(u,z.title,z.domain),"aria-describedby":Y?pa:void 0,"aria-pressed":p?xa:void 0,onFocus:U=>ua(Q,U.currentTarget),onBlur:J,onClick:()=>{p&&ca(w)},children:u}),a.jsx(F,{children:Y&&a.jsxs(m.span,{id:pa,role:"tooltip",className:"mui-aa-cite-tip",style:{left:`calc(50% + ${wa}px)`},initial:r?{opacity:0}:{opacity:0,y:4,scale:.96},animate:{opacity:1,y:0,scale:1},exit:r?{opacity:0}:{opacity:0,y:3,scale:.97},transition:r?{duration:D.duration.instant}:{duration:.16,ease:x},onMouseEnter:j,onMouseLeave:J,children:[a.jsxs("span",{className:"mui-aa-tip-head",children:[a.jsx("span",{className:"mui-aa-tip-idx",children:u}),a.jsx("span",{className:"mui-aa-tip-domain",children:z.domain})]}),a.jsx("span",{className:"mui-aa-tip-title",children:z.title})]})})]},`cite-${X}`)}),ma=_??n.slice(0,v?ia:N).join(""),K=v?n.slice(ia,N).join(""):"",da=a.jsx(F,{initial:!1,children:(A||p)&&C.length>0&&a.jsx(m.div,{initial:r?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:r?{opacity:0}:{opacity:0,height:0},transition:r?{duration:D.duration.instant}:{duration:.24,ease:x},style:{overflow:"hidden"},children:a.jsx("div",{className:"mui-aa-sources",role:"list","aria-label":t.sourcesAria,children:C.map((e,o)=>{const s=oa===o;return a.jsx("div",{role:"listitem",className:"mui-aa-source-item",children:a.jsxs("button",{type:"button",className:`mui-aa-source${s?" selected":""}`,"aria-pressed":s,title:`${e.title} · ${e.domain}`,onClick:()=>ca(o),children:[a.jsxs("span",{className:"mui-aa-source-title",children:[a.jsx("span",{className:"mui-aa-source-idx",children:o+1}),a.jsx("span",{className:"mui-aa-source-text",children:e.title})]}),a.jsx("span",{className:"mui-aa-domain",children:e.domain})]})},`${e.domain}-${o}`)})})},"sources")});return a.jsxs(m.div,{ref:V,className:"mui-anim mui-aa",initial:r?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:r?{duration:0}:{duration:.22,ease:x},children:[a.jsx(Ra,{name:"AIAnswer",css:Xa}),A&&a.jsxs(a.Fragment,{children:[a.jsx("div",{className:"mui-aa-question",children:A}),da]}),a.jsxs("div",{className:"mui-aa-model",children:[a.jsx("span",{className:`mui-aa-dot${v?" live":""}`,"aria-hidden":"true"}),a.jsx("span",{className:"mui-aa-model-name",children:ha}),S&&a.jsx("span",{role:"status",children:t.stopped}),v&&a.jsx("span",{className:"mui-aa-status-dot",children:t.streaming})]}),a.jsxs("div",{className:"mui-aa-body",children:[la(ma,"base",!1),K&&la(K,"fresh",!0),v&&a.jsx(m.span,{className:"mui-aa-cursor","aria-hidden":"true",animate:{opacity:[1,1,0,0]},transition:{duration:.95,repeat:1/0,times:[0,.5,.55,1]}})]}),!A&&da,v&&a.jsx("button",{type:"button",className:"mui-aa-stop",onClick:()=>{q(ma+K),P==null||P()},children:t.stop}),p&&!S&&ea&&!!(I!=null&&I.length)&&a.jsxs("div",{className:"mui-aa-related",children:[a.jsx("span",{children:t.related}),I.map((e,o)=>a.jsxs("button",{type:"button",onClick:()=>ea(e),children:[e,a.jsx(za,{size:14})]},o))]}),a.jsxs(m.div,{className:"mui-aa-actions",hidden:!p,inert:!p,initial:!1,animate:p?{opacity:1,y:0}:{opacity:0,y:4},transition:r?{duration:D.duration.instant}:{duration:.22,ease:x},children:[a.jsx("button",{type:"button",className:`mui-aa-btn${f==="copied"?" ok":""}${f==="failed"?" fail":""}`,"aria-label":f==="copied"?t.copied:f==="failed"?t.copyFailed:t.copy,title:f==="copied"?t.copied:f==="failed"?t.copyFailed:t.copy,onClick:()=>void fa(_??c),children:a.jsx(F,{mode:"wait",initial:!1,children:f==="copied"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:x},children:a.jsx(Aa,{size:14})},"ok"):f==="failed"?a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.72},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.72},transition:r?{duration:0}:{duration:.15,ease:x},children:a.jsx(Ia,{size:14})},"fail"):a.jsx(m.span,{className:"mui-aa-icon-slot",initial:r?!1:{opacity:0,scale:.85},animate:{opacity:1,scale:1},exit:r?{opacity:0}:{opacity:0,scale:.85},transition:r?{duration:0}:{duration:.12,ease:x},children:a.jsx(Ma,{size:14})},"copy")})}),a.jsx("span",{className:"mui-aa-sr",role:"status","aria-live":"polite",children:va(t.copied,t.copyFailed)}),a.jsx("button",{type:"button",className:"mui-aa-btn","aria-label":t.regenerate,"aria-busy":$||void 0,"aria-disabled":$||void 0,title:t.regenerate,onClick:ja,children:a.jsx(m.span,{className:"mui-aa-icon-slot",animate:$&&!r?{rotate:360}:{rotate:0},transition:$&&!r?{duration:.72,ease:x}:{duration:0},children:a.jsx(Ea,{size:14})})}),a.jsx("button",{type:"button",className:`mui-aa-btn${d==="up"?" active":""}`,"aria-label":t.helpful,"aria-pressed":d==="up",title:t.helpful,onClick:()=>{G(d==="up"?null:"up"),M(""),d!=="up"&&(h==null||h("up"))},children:a.jsx(La,{size:14})}),a.jsx("button",{type:"button",className:`mui-aa-btn${d==="down"?" active":""}`,"aria-label":t.notHelpful,"aria-pressed":d==="down",title:t.notHelpful,onClick:()=>{G(d==="down"?null:"down"),M(""),d!=="down"&&!t.reasons.length&&(h==null||h("down"))},children:a.jsx(Ha,{size:14})})]}),p&&d==="down"&&h&&a.jsx("div",{className:"mui-aa-reasons",children:ya||!t.reasons.length?a.jsx("span",{role:"status",children:t.thanks}):t.reasons.map((e,o)=>a.jsx("button",{type:"button",onClick:()=>{M(e),h("down",e)},children:e},o))})]})}const Xa=`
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
`;export{Pa as AIAnswer};
