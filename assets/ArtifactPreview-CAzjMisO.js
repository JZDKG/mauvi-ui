import{r as c,a as Pe,u as Oe,j as t,M as et,L as tt,m as A,C as at,k as $e,g as it,n as rt,h as nt,A as Te,I as Ce,c as ot}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const st={empty:"No artifact content",downloadFailed:"Download failed",tabListAria:"Artifact format views",tabDocument:"Document",tabCode:"Code",tabChart:"Chart",versionBadgeAria:o=>`Artifact version ${o}`,versionMenuAria:"Select artifact version",prevVersionAria:"Previous version",nextVersionAria:"Next version",copy:"Copy artifact",copied:"Copied",copyFailed:"Copy failed",download:"Download artifact",downloaded:"Download started",expand:"Expand preview",collapse:"Collapse preview",chartAria:(o,x)=>`${o} chart with ${x} data points`,peakReadout:(o,x)=>`Peak ${o}${x?` ${x}`:""}`,copiedAnnouncement:"Copied artifact content to clipboard",downloadedAnnouncement:o=>`Started download of ${o}`,versionChangedAnnouncement:o=>`Switched to version ${o}`,expandedAnnouncement:"Expanded artifact preview",collapsedAnnouncement:"Collapsed artifact preview"};function lt(o){return/[",\r\n]/.test(o)?'"'+o.replaceAll('"','""')+'"':o}const ct=["document","code","chart"],C=[.22,1,.36,1],dt={type:"spring",stiffness:500,damping:36,mass:.75},ut=()=>t.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"m16 18 6-6-6-6M8 6l-6 6 6 6"})}),mt=()=>t.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M4 20V10M10 20V4M16 20v-7M22 20H2"})}),pt=()=>t.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"})}),xt=({collapsed:o})=>o?t.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"})}):t.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"})}),Ee=/(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(export|import|from|interface|type|function|return|const|let|if|else|async|await|boolean|number|string|void|true|false)\b|\b(\d+(?:\.\d+)?)\b/g;function ht(o){const x=[];let N=0,M=0;Ee.lastIndex=0;let g;for(;(g=Ee.exec(o))!==null;){g.index>N&&x.push(o.slice(N,g.index));const[m,E,I,$,h]=g,y=E?"mui-art-tok-c":I?"mui-art-tok-s":$?"mui-art-tok-k":h?"mui-art-tok-n":"";x.push(t.jsx("span",{className:y,children:m},M++)),N=g.index+m.length}return N<o.length&&x.push(o.slice(N)),x.length===0&&x.push(" "),x}function Re(o,x,N){var E,I,$;const M=N.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"artifact";if(o==="code"){const h=x.code;if(!h)return;const y=((E=h.filename)==null?void 0:E.split("/").pop())||`${M}.ts`;return{text:h.content,filename:y}}if(o==="chart"){const h=x.chart;return h?{text:[["label","value","trend"].join(","),...h.points.map(R=>[lt(R.label),R.value,R.trend??""].join(","))].join(`
`),filename:`${M}-chart.csv`}:void 0}const g=x.document;if(!g)return;const m=[];g.title&&m.push(`# ${g.title}`,""),g.subtitle&&m.push(`_${g.subtitle}_`,"");for(const h of g.sections)h.heading&&m.push(`## ${h.heading}`),(I=h.paragraphs)==null||I.forEach(y=>m.push(y,"")),($=h.bullets)==null||$.forEach(y=>m.push(`- ${y}`)),h.callout&&m.push("",`> ${h.callout}`),m.push("");return{text:m.join(`
`).trim(),filename:`${M}.md`}}function gt({title:o="",version:x,versions:N,activeTab:M,defaultTab:g="document",tabs:m,expanded:E,defaultExpanded:I=!1,onTabChange:$,onVersionChange:h,onCopy:y,onDownload:R,onExpandChange:Y,labels:ae}){var pe,xe,he,fe,ve,be;const r=c.useMemo(()=>Pe(st,ae),[ae]),p=Oe(),_=c.useId(),j=N??[],[ze,Ie]=c.useState(()=>{var e;return(e=j.at(-1))==null?void 0:e.version}),Se=x??ze,ie=j.findIndex(e=>e.version===Se),z=ie<0?j.length-1:ie,n=j[z],v=(n==null?void 0:n.version)??x,[Be,De]=c.useState(g),[We,Fe]=c.useState(I),k=E??We,i={document:((pe=n==null?void 0:n.tabs)==null?void 0:pe.document)??(m==null?void 0:m.document),code:((xe=n==null?void 0:n.tabs)==null?void 0:xe.code)??(m==null?void 0:m.code),chart:((he=n==null?void 0:n.tabs)==null?void 0:he.chart)??(m==null?void 0:m.chart)},S=ct.filter(e=>i[e]!==void 0),re=M??Be,f=S.includes(re)?re:S.at(0),[D,W]=c.useState(!1),[K,F]=c.useState("idle"),[ne,q]=c.useState("idle"),Z=ne==="downloaded",[T,H]=c.useState(null),[He,B]=c.useState(""),oe=c.useRef({document:null,code:null,chart:null}),G=c.useRef(null),V=c.useRef(null),P=c.useRef(void 0),O=c.useRef(void 0),U=c.useRef(0),se=c.useRef(v),le=c.useRef(k);c.useEffect(()=>{v!==se.current&&(se.current=v,v&&B(r.versionChangedAnnouncement(v))),k!==le.current&&(le.current=k,B(k?r.expandedAnnouncement:r.collapsedAnnouncement))},[v,k,r]),c.useEffect(()=>(F("idle"),q("idle"),H(null),()=>{U.current++,window.clearTimeout(P.current),window.clearTimeout(O.current)}),[v,f]),c.useEffect(()=>{var s,d;if(!D)return;(d=(s=G.current)==null?void 0:s.querySelector('[role="option"][aria-selected="true"]'))==null||d.focus();const e=l=>{G.current&&!G.current.contains(l.target)&&W(!1)},a=l=>{var w;l.key==="Escape"&&(l.preventDefault(),W(!1),(w=V.current)==null||w.focus())};return document.addEventListener("pointerdown",e),document.addEventListener("keydown",a),()=>{document.removeEventListener("pointerdown",e),document.removeEventListener("keydown",a)}},[D]);const ce=e=>{M===void 0&&De(e),H(null),$==null||$(e)},Ue=(e,a)=>{var Q;const s=S.indexOf(a),d=S.length;let l=s;if(e.key==="ArrowRight")l=(s+1)%d;else if(e.key==="ArrowLeft")l=(s-1+d)%d;else if(e.key==="Home")l=0;else if(e.key==="End")l=d-1;else return;e.preventDefault();const w=S[l];(Q=oe.current[w])==null||Q.focus(),ce(w)},ee=e=>{var a;x===void 0&&Ie(e),W(!1),H(null),D&&((a=V.current)==null||a.focus()),h==null||h(e)},_e=async()=>{if(!f)return;const e=Re(f,i,o);if(!e)return;const a=++U.current;window.clearTimeout(P.current),F("idle");try{if(await navigator.clipboard.writeText(e.text),a!==U.current)return;F("copied"),B(r.copiedAnnouncement)}catch{if(a!==U.current)return;F("failed"),B(r.copyFailed);return}finally{a===U.current&&(P.current=window.setTimeout(()=>F("idle"),1500))}y==null||y(f,e.text)},Ke=()=>{if(!f)return;const e=Re(f,i,o);if(!e)return;const{text:a,filename:s}=e;window.clearTimeout(O.current);let d;const l=document.createElement("a");try{const w=f==="chart"?"text/csv":"text/plain";d=URL.createObjectURL(new Blob([a],{type:w+";charset=utf-8"})),l.href=d,l.download=s,document.body.appendChild(l),l.click(),q("downloaded"),B(r.downloadedAnnouncement(s))}catch{q("failed"),B(r.downloadFailed);return}finally{if(l.remove(),d){const w=d;window.setTimeout(()=>URL.revokeObjectURL(w),0)}O.current=window.setTimeout(()=>q("idle"),1500)}R==null||R(f,s,a)},qe=()=>{const e=!k;E===void 0&&Fe(e),Y==null||Y(e)},Ge=c.useMemo(()=>{var e;return((e=i.code)==null?void 0:e.content.split(`
`))??[]},[(fe=i.code)==null?void 0:fe.content]),Je=c.useMemo(()=>{var e;return new Set(((e=i.code)==null?void 0:e.highlightLines)??[])},[(ve=i.code)==null?void 0:ve.highlightLines]),u=c.useMemo(()=>{var Le;const e=((Le=i.chart)==null?void 0:Le.points)??[],a=e.reduce((b,L)=>Math.max(b,L.value),1),s=e.some(b=>typeof b.trend=="number"),d=e.reduce((b,L)=>Math.min(b,L.trend??0),0),l=e.reduce((b,L)=>Math.max(b,L.trend??0),100),w=18,Q=18,ge=18,X=136,we=X-ge,ye=460-w-Q,ke=e.length>0?ye/e.length:ye,je=Math.min(36,Math.max(14,ke*.48)),Ne=e.map((b,L)=>{const Ae=w+ke*(L+.5),Me=Math.max(3,Math.max(0,b.value)/(a*1.12)*we),Ye=X-Me,Ze=typeof b.trend=="number"?(b.trend-d*.92)/(l-d*.92||1):.5,Ve=X-Math.min(1,Math.max(.1,Ze))*(we-8);return{...b,cx:Ae,x:Ae-je/2,y:Ye,h:Me,barW:je,ty:Ve}}),Xe=Ne.map((b,L)=>`${L===0?"M":"L"} ${b.cx.toFixed(1)} ${b.ty.toFixed(1)}`).join(" ");return{bars:Ne,linePath:Xe,hasTrend:s,plotBottom:X,plotTop:ge,maxVal:a}},[(be=i.chart)==null?void 0:be.points]),de={document:{label:r.tabDocument,icon:t.jsx($e,{size:13})},code:{label:r.tabCode,icon:t.jsx(ut,{})},chart:{label:r.tabChart,icon:t.jsx(mt,{})}},Qe=`${_}-tab-${f}`,J=j.length>1,te=x===void 0||!!h,ue=K==="copied"?r.copied:K==="failed"?r.copyFailed:r.copy,me=Z?r.downloaded:ne==="failed"?r.downloadFailed:r.download;return t.jsx(et,{reducedMotion:"user",children:t.jsx(tt,{id:_,children:t.jsxs(A.div,{className:`mui-anim mui-art ${k?"is-expanded":""}`,initial:p?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:p?0:.22,ease:C},children:[t.jsx(at,{name:"ArtifactPreview",css:ft}),t.jsx("span",{className:"mui-art-sr",role:"status","aria-live":"polite",children:He}),t.jsxs("div",{className:"mui-art-head",children:[t.jsxs("div",{className:"mui-art-title-wrap",children:[t.jsx("span",{className:"mui-art-title-icon","aria-hidden":"true",children:t.jsx($e,{size:14})}),t.jsx("span",{className:"mui-art-title",title:o,children:o})]}),t.jsxs("div",{className:"mui-art-ver-cluster",ref:G,children:[J&&t.jsx("button",{type:"button",className:"mui-art-icon-btn sm",disabled:!te||z<=0,"aria-label":r.prevVersionAria,onClick:()=>z>0&&ee(j[z-1].version),children:t.jsx(it,{size:13})}),J?t.jsxs("button",{type:"button",className:"mui-art-ver-badge clickable",ref:V,disabled:!te,"aria-haspopup":"listbox","aria-expanded":D,"aria-label":r.versionBadgeAria(v??""),onClick:()=>W(e=>!e),children:[t.jsx("span",{children:(n==null?void 0:n.version)??v}),t.jsx(rt,{size:11})]}):v&&t.jsx("span",{className:"mui-art-ver-badge","aria-label":r.versionBadgeAria(v??""),children:(n==null?void 0:n.version)??v}),J&&t.jsx("button",{type:"button",className:"mui-art-icon-btn sm",disabled:!te||z>=j.length-1,"aria-label":r.nextVersionAria,onClick:()=>z<j.length-1&&ee(j[z+1].version),children:t.jsx(nt,{size:13})}),t.jsx(Te,{children:D&&J&&t.jsx(A.div,{role:"listbox",onKeyDown:e=>{var l;const a=Array.from(e.currentTarget.querySelectorAll('[role="option"]')),s=a.findIndex(w=>w===document.activeElement);if(e.key==="Tab"){W(!1);return}if(!["ArrowUp","ArrowDown","Home","End"].includes(e.key))return;e.preventDefault();const d=e.key==="Home"?0:e.key==="End"?a.length-1:(s+(e.key==="ArrowUp"?-1:1)+a.length)%a.length;(l=a[d])==null||l.focus()},"aria-label":r.versionMenuAria,className:"mui-art-ver-menu",initial:p?{opacity:0}:{opacity:0,y:-4,scale:.98},animate:{opacity:1,y:0,scale:1},exit:p?{opacity:0}:{opacity:0,y:-4,scale:.98},transition:{duration:p?0:.15,ease:C},children:j.map(e=>{const a=e.version===(n==null?void 0:n.version);return t.jsxs("button",{type:"button",role:"option",tabIndex:a?0:-1,"aria-selected":a,className:`mui-art-ver-opt ${a?"selected":""}`,onClick:()=>ee(e.version),children:[t.jsx("span",{className:"mui-art-ver-opt-code",children:e.version}),e.label&&t.jsx("span",{className:"mui-art-ver-opt-label",children:e.label}),e.timestamp&&t.jsx("span",{className:"mui-art-ver-opt-time",children:e.timestamp})]},e.version)})},"ver-menu")})]}),f&&t.jsxs("div",{className:"mui-art-actions",children:[t.jsx("button",{type:"button",className:`mui-art-icon-btn ${K==="copied"?"ok":""}`,"aria-label":ue,title:ue,onClick:_e,children:K==="copied"?t.jsx(Ce,{size:14}):t.jsx(ot,{size:14})}),t.jsx("button",{type:"button",className:`mui-art-icon-btn ${Z?"ok":""}`,"aria-label":me,title:me,onClick:Ke,children:Z?t.jsx(Ce,{size:14}):t.jsx(pt,{})}),t.jsx("button",{type:"button",className:"mui-art-icon-btn","aria-label":k?r.collapse:r.expand,"aria-expanded":k,title:k?r.collapse:r.expand,onClick:qe,children:t.jsx(xt,{collapsed:!k})})]})]}),!f&&t.jsx("div",{className:"mui-art-panel",role:"status",children:r.empty}),f&&t.jsxs(t.Fragment,{children:[t.jsx("div",{className:"mui-art-tabs",role:"tablist","aria-label":r.tabListAria,children:S.map(e=>{const a=f===e;return t.jsxs("button",{id:`${_}-tab-${e}`,ref:s=>{oe.current[e]=s},type:"button",role:"tab",tabIndex:a?0:-1,"aria-selected":a,className:"mui-art-tab",onClick:()=>ce(e),onKeyDown:s=>Ue(s,e),children:[de[e].icon,t.jsx("span",{children:de[e].label}),a&&t.jsx(A.span,{layoutId:`${_}-tab-indicator`,className:"mui-art-tab-line",transition:p?{duration:0}:dt,"aria-hidden":"true"})]},e)})}),t.jsx("div",{role:"tabpanel","aria-labelledby":Qe,tabIndex:0,className:"mui-art-panel",children:t.jsxs(Te,{mode:"wait",initial:!1,children:[f==="document"&&i.document&&t.jsxs(A.div,{className:"mui-art-doc",initial:p?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:p?{opacity:0}:{opacity:0,y:-4},transition:{duration:p?0:.18,ease:C},children:[i.document.title&&t.jsx("h3",{className:"mui-art-doc-title",children:i.document.title}),i.document.subtitle&&t.jsx("div",{className:"mui-art-doc-sub",children:i.document.subtitle}),i.document.sections.map((e,a)=>{var s;return t.jsxs("div",{className:"mui-art-doc-sec",children:[e.heading&&t.jsx("div",{className:"mui-art-doc-h",children:e.heading}),(s=e.paragraphs)==null?void 0:s.map((d,l)=>t.jsx("p",{className:"mui-art-doc-p",children:d},l)),e.bullets&&e.bullets.length>0&&t.jsx("ul",{className:"mui-art-doc-list",children:e.bullets.map((d,l)=>t.jsx("li",{children:d},l))}),e.callout&&t.jsx("div",{className:"mui-art-doc-callout",children:e.callout})]},a)})]},`doc-${(n==null?void 0:n.version)??v}`),f==="code"&&i.code&&t.jsxs(A.div,{className:"mui-art-code-wrap",initial:p?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:p?{opacity:0}:{opacity:0,y:-4},transition:{duration:p?0:.18,ease:C},children:[(i.code.filename||i.code.language)&&t.jsxs("div",{className:"mui-art-code-bar",children:[t.jsx("span",{className:"mui-art-code-file",children:i.code.filename}),i.code.language&&t.jsx("span",{className:"mui-art-code-lang",children:i.code.language})]}),t.jsx("div",{className:"mui-art-code",children:Ge.map((e,a)=>{const s=a+1,d=Je.has(s);return t.jsxs("div",{className:`mui-art-code-row ${d?"hl":""}`,children:[t.jsx("span",{className:"mui-art-code-ln","aria-hidden":"true",children:s}),t.jsx("span",{className:"mui-art-code-src",children:ht(e)})]},s)})})]},`code-${(n==null?void 0:n.version)??v}`),f==="chart"&&i.chart&&t.jsxs(A.div,{className:"mui-art-chart",initial:p?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:p?{opacity:0}:{opacity:0,y:-4},transition:{duration:p?0:.18,ease:C},children:[t.jsxs("div",{className:"mui-art-chart-head",children:[t.jsx("span",{className:"mui-art-chart-cap",children:i.chart.caption}),t.jsxs("span",{className:"mui-art-chart-legend","aria-hidden":"true",children:[t.jsxs("span",{className:"mui-art-legend-item",children:[t.jsx("i",{className:"mui-art-legend-swatch bar"}),i.chart.seriesLabel??"Value",i.chart.unit?` (${i.chart.unit})`:""]}),u.hasTrend&&t.jsxs("span",{className:"mui-art-legend-item",children:[t.jsx("i",{className:"mui-art-legend-swatch line"}),i.chart.trendLabel??"Trend"]})]})]}),t.jsxs("div",{className:"mui-art-svg-wrap",onMouseLeave:()=>H(null),children:[t.jsxs("svg",{viewBox:"0 0 460 164",className:"mui-art-svg",role:"img","aria-label":r.chartAria(i.chart.caption??o,u.bars.length),children:[[.25,.5,.75,1].map(e=>{const a=u.plotBottom-e*(u.plotBottom-u.plotTop);return t.jsx("line",{x1:"14",x2:"446",y1:a,y2:a,stroke:"var(--mui-border)",strokeDasharray:"3 3",strokeWidth:"1"},e)}),t.jsx("line",{x1:"14",x2:"446",y1:u.plotBottom,y2:u.plotBottom,stroke:"var(--mui-border-strong)",strokeWidth:"1"}),u.bars.map((e,a)=>{const s=T===a;return t.jsxs("g",{onMouseEnter:()=>H(a),style:{cursor:"pointer"},children:[t.jsx("rect",{x:e.cx-e.barW*.75,y:u.plotTop,width:e.barW*1.5,height:u.plotBottom-u.plotTop,fill:"transparent"}),t.jsx(A.rect,{x:e.x,rx:4,width:e.barW,fill:s?"var(--mui-blue)":"var(--mui-rail)",fillOpacity:s?1:.82,initial:p?!1:{y:u.plotBottom,height:0},animate:{y:e.y,height:e.h},transition:p?{duration:0}:{duration:.38,delay:a*.04,ease:C}}),t.jsx("text",{x:e.cx,y:154,textAnchor:"middle",className:`mui-art-svg-label ${s?"active":""}`,children:e.label})]},`${e.label}-${a}`)}),u.hasTrend&&u.bars.length>1&&t.jsxs(t.Fragment,{children:[t.jsx(A.path,{d:u.linePath,fill:"none",stroke:"var(--mui-green)",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round",initial:p?!1:{pathLength:0,opacity:.4},animate:{pathLength:1,opacity:1},transition:p?{duration:0}:{duration:.52,delay:.1,ease:C}}),u.bars.map((e,a)=>t.jsx(A.circle,{cx:e.cx,cy:e.ty,r:T===a?4.2:3,fill:"var(--mui-panel)",stroke:"var(--mui-green)",strokeWidth:"2",initial:p?!1:{scale:0,opacity:0},animate:{scale:1,opacity:1},transition:p?{duration:0}:{duration:.2,delay:.16+a*.04,ease:C}},`dot-${a}`))]})]}),t.jsx("div",{className:"mui-art-chart-readout","aria-live":"polite",children:T!==null&&u.bars[T]?t.jsxs(t.Fragment,{children:[t.jsx("strong",{children:u.bars[T].label}),t.jsxs("span",{children:[u.bars[T].value,i.chart.unit?` ${i.chart.unit}`:""]}),typeof u.bars[T].trend=="number"&&t.jsxs("span",{className:"trend",children:["· ",i.chart.trendLabel??"Trend"," ",u.bars[T].trend,"%"]})]}):t.jsx("span",{className:"muted",children:r.peakReadout(u.bars.reduce((e,a)=>Math.max(e,a.value),0),i.chart.unit)})})]})]},`chart-${(n==null?void 0:n.version)??v}`)]})})]})]})})})}const ft=`
.mui-art,.mui-art *{box-sizing:border-box}
.mui-art{
  container:mui-art / inline-size;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
.mui-art-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-art-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:46px;
  padding:6px 12px 6px 14px;
  border-bottom:1px solid var(--mui-border);
}
.mui-art-title-wrap{
  display:flex;
  align-items:center;
  gap:7px;
  flex:1;
  min-width:0;
}
.mui-art-title-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-surface-2);
  color:var(--mui-icon);
  flex:none;
}
.mui-art-title{
  font-size:13.5px;
  font-weight:600;
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-art-ver-cluster{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-art-ver-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:24px;
  padding:0 8px;
  border-radius:7px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-text);
  font:600 11.5px/1 var(--mui-mono);
}
.mui-art-ver-badge.clickable{
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out;
}
.mui-art-ver-badge.clickable:hover{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}

.mui-art-ver-menu{
  position:absolute;
  top:calc(100% + 6px);
  right:0;
  z-index:20;
  min-width:190px;
  padding:4px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  display:flex;
  flex-direction:column;
  gap:2px;
}
@container mui-art (max-width:400px){
  .mui-art-head{flex-wrap:wrap;justify-content:space-between}
  .mui-art-title-wrap{flex-basis:100%}
  .mui-art-ver-menu{left:0;right:auto}
}
.mui-art-ver-opt{
  display:flex;
  align-items:center;
  gap:7px;
  min-height:30px;
  padding:4px 8px;
  border:0;
  border-radius:7px;
  background:transparent;
  color:var(--mui-text);
  font:12.5px/1.3 var(--mui-font);
  text-align:left;
  cursor:pointer;
  transition:background-color .14s ease-out;
}
.mui-art-ver-opt:hover{background:var(--mui-surface-2)}
.mui-art-ver-opt.selected{background:var(--mui-blue-soft);color:var(--mui-blue);font-weight:600}
.mui-art-ver-opt-code{font:600 11.5px var(--mui-mono);flex:none}
.mui-art-ver-opt-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-art-ver-opt-time{font-size:11px;color:var(--mui-muted);flex:none}

.mui-art-actions{
  display:inline-flex;
  align-items:center;
  gap:3px;
  flex:none;
}
.mui-art-icon-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  padding:0;
  border:1px solid transparent;
  border-radius:7px;
  background:transparent;
  color:var(--mui-icon);
  cursor:pointer;
  transition:background-color .15s ease-out,color .15s ease-out,transform .14s ease-out;
}
.mui-art-icon-btn.sm{width:24px;height:24px;color:var(--mui-muted)}
.mui-art-icon-btn:hover:not(:disabled){background:var(--mui-surface-2);color:var(--mui-text)}
.mui-art-icon-btn:active:not(:disabled){transform:scale(.95)}
.mui-art-icon-btn:disabled{opacity:.35;cursor:not-allowed}
.mui-art-icon-btn.ok{color:var(--mui-green);background:var(--mui-green-soft)}

.mui-art-icon-btn:focus-visible,
.mui-art-ver-badge.clickable:focus-visible,
.mui-art-ver-opt:focus-visible,
.mui-art-tab:focus-visible,
.mui-art-panel:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}
.mui-art-panel:focus-visible{outline-offset:-2px}

.mui-art-tabs{
  display:flex;
  align-items:center;
  gap:4px;
  padding:0 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
  overflow-x:auto;
  scrollbar-width:none;
}
.mui-art-tabs::-webkit-scrollbar{display:none}
.mui-art-tab{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
  height:36px;
  padding:0 10px;
  border:0;
  background:transparent;
  color:var(--mui-muted);
  font:550 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:color .15s ease-out;
}
.mui-art-tab:hover{color:var(--mui-text)}
.mui-art-tab[aria-selected="true"]{color:var(--mui-text)}
.mui-art-tab-line{
  position:absolute;
  left:6px;
  right:6px;
  bottom:0;
  height:0;
  border-bottom:2px solid var(--mui-blue);
}

.mui-art-panel{
  max-height:300px;
  overflow-y:auto;
  transition:max-height .24s cubic-bezier(.22,1,.36,1);
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-art.is-expanded .mui-art-panel{
  max-height:460px;
}

/* Document mode */
.mui-art-doc{padding:16px 18px}
.mui-art-doc-title{margin:0;font-size:15px;font-weight:650;line-height:1.35;color:var(--mui-text)}
.mui-art-doc-sub{margin-top:3px;font-size:12px;color:var(--mui-muted)}
.mui-art-doc-sec{margin-top:12px}
.mui-art-doc-h{
  font-size:11px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
  margin-bottom:5px;
}
.mui-art-doc-p{margin:0 0 8px;font-size:13.5px;line-height:1.62;color:var(--mui-text)}
.mui-art-doc-list{
  margin:6px 0 0;
  padding:0;
  list-style:none;
  display:flex;
  flex-direction:column;
  gap:5px;
}
.mui-art-doc-list li{
  position:relative;
  padding-left:14px;
  font-size:13px;
  line-height:1.5;
  color:var(--mui-text);
}
.mui-art-doc-list li::before{
  content:"";
  position:absolute;
  left:2px;
  top:7px;
  width:5px;
  height:5px;
  border-radius:50%;
  background:var(--mui-blue);
}
.mui-art-doc-callout{
  margin-top:11px;
  padding:8px 11px;
  border-left:2.5px solid var(--mui-blue);
  border-radius:0 8px 8px 0;
  background:var(--mui-surface);
  font-size:12.5px;
  color:var(--mui-muted);
}

/* Code mode */
.mui-art-code-wrap{
  --mui-art-kw:#2563eb;
  --mui-art-str:#15803d;
  --mui-art-num:#b45309;
  --mui-art-com:var(--mui-faint);
}
[data-theme="dark"] .mui-art-code-wrap{
  --mui-art-kw:#60a5fa;
  --mui-art-str:#4ade80;
  --mui-art-num:#fbbf24;
}
.mui-art-code-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:6px 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-art-code-lang{
  text-transform:uppercase;
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
}
.mui-art-code{
  padding:8px 0;
  font:12.5px/1.65 var(--mui-mono);
  overflow-x:auto;
}
.mui-art-code-row{
  display:flex;
  padding:0 14px 0 0;
  border-left:2px solid transparent;
}
.mui-art-code-row.hl{
  background:var(--mui-blue-soft);
  border-left-color:var(--mui-blue);
}
.mui-art-code-ln{
  flex:none;
  width:38px;
  padding-right:10px;
  text-align:right;
  color:var(--mui-faint);
  user-select:none;
  font-variant-numeric:tabular-nums;
}
.mui-art-code-src{white-space:pre;color:var(--mui-text)}
.mui-art-tok-k{color:var(--mui-art-kw);font-weight:550}
.mui-art-tok-s{color:var(--mui-art-str)}
.mui-art-tok-n{color:var(--mui-art-num)}
.mui-art-tok-c{color:var(--mui-art-com);font-style:italic}

/* Chart mode */
.mui-art-chart{padding:14px 16px 12px}
.mui-art-chart-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  flex-wrap:wrap;
  margin-bottom:8px;
}
.mui-art-chart-cap{font-size:12.5px;font-weight:600;color:var(--mui-text)}
.mui-art-chart-legend{display:inline-flex;align-items:center;gap:12px;font-size:11.5px;color:var(--mui-muted)}
.mui-art-legend-item{display:inline-flex;align-items:center;gap:5px}
.mui-art-legend-swatch{display:inline-block;flex:none}
.mui-art-legend-swatch.bar{width:9px;height:9px;border-radius:2.5px;background:var(--mui-blue)}
.mui-art-legend-swatch.line{width:12px;height:2.5px;border-radius:99px;background:var(--mui-green)}

.mui-art-svg-wrap{position:relative}
.mui-art-svg{display:block;width:100%;height:auto;overflow:visible}
.mui-art-svg-label{
  font:10.5px var(--mui-mono);
  fill:var(--mui-muted);
}
.mui-art-svg-label.active{
  fill:var(--mui-text);
  font-weight:600;
}
.mui-art-chart-readout{
  margin-top:6px;
  min-height:20px;
  display:flex;
  align-items:center;
  gap:6px;
  font:12px var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-text);
}
.mui-art-chart-readout .trend{color:var(--mui-green-text)}
.mui-art-chart-readout .muted{color:var(--mui-muted)}

@media (prefers-reduced-motion: reduce){
  .mui-art-panel{transition:none}
  .mui-art-icon-btn:active:not(:disabled){transform:none}
}
`;export{gt as ArtifactPreview};
