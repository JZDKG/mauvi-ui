import{r as d,f as Ve,u as Oe,b as Pe,d as et,a4 as tt,j as e,M as at,L as it,m as M,h as Ce,C as rt,w as Me,t as ot,y as nt,i as st,A as Le,U as lt,I as Ae,c as ct,a5 as dt}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";const ut={empty:"No artifact content",downloadFailed:"Download failed",tabListAria:"Artifact format views",tabDocument:"Document",tabCode:"Code",tabChart:"Chart",versionBadgeAria:n=>`Artifact version ${n}`,versionMenuAria:"Select artifact version",prevVersionAria:"Previous version",nextVersionAria:"Next version",copy:"Copy artifact",copied:"Copied",copyFailed:"Copy failed",download:"Download artifact",downloaded:"Download started",expand:"Expand preview",collapse:"Collapse preview",chartAria:(n,g)=>`${n} chart with ${g} data points`,peakReadout:(n,g)=>`Peak ${n}${g?` ${g}`:""}`,copiedAnnouncement:"Copied artifact content to clipboard",downloadedAnnouncement:n=>`Started download of ${n}`,versionChangedAnnouncement:n=>`Switched to version ${n}`,expandedAnnouncement:"Expanded artifact preview",collapsedAnnouncement:"Collapsed artifact preview"};function mt(n){return/[",\r\n]/.test(n)?'"'+n.replaceAll('"','""')+'"':n}const pt=["document","code","chart"],$=Ce.ease.out,xt=Ce.spring.snappy,ht=()=>e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"m16 18 6-6-6-6M8 6l-6 6 6 6"})}),ft=()=>e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M4 20V10M10 20V4M16 20v-7M22 20H2"})}),vt=()=>e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"})}),gt=({collapsed:n})=>n?e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"})}):e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"})}),bt={com:"mui-art-tok-c",str:"mui-art-tok-s",num:"mui-art-tok-n",lit:"mui-art-tok-k",kw:"mui-art-tok-k",key:"mui-art-tok-s"};function $e(n,g,J){var S,W,R;const z=J.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"artifact";if(n==="code"){const m=g.code;if(!m)return;const w=((S=m.filename)==null?void 0:S.split("/").pop())||`${z}.ts`;return{text:m.content,filename:w}}if(n==="chart"){const m=g.chart;return m?{text:[["label","value","trend"].join(","),...m.points.map(C=>[mt(C.label),C.value,C.trend??""].join(","))].join(`
`),filename:`${z}-chart.csv`}:void 0}const L=g.document;if(!L)return;const u=[];L.title&&u.push(`# ${L.title}`,""),L.subtitle&&u.push(`_${L.subtitle}_`,"");for(const m of L.sections)m.heading&&u.push(`## ${m.heading}`),(W=m.paragraphs)==null||W.forEach(w=>u.push(w,"")),(R=m.bullets)==null||R.forEach(w=>u.push(`- ${w}`)),m.callout&&u.push("",`> ${m.callout}`),u.push("");return{text:u.join(`
`).trim(),filename:`${z}.md`}}function jt({title:n="",version:g,versions:J,activeTab:z,defaultTab:L="document",tabs:u,expanded:S,defaultExpanded:W=!1,onTabChange:R,onVersionChange:m,onCopy:w,onDownload:C,onExpandChange:Q,labels:ee}){var ue,me,pe,xe,he;const r=d.useMemo(()=>Ve(ut,ee),[ee]),c=Oe(),F=d.useId(),y=J??[],[Te,ze]=d.useState(()=>{var t;return(t=y.at(-1))==null?void 0:t.version}),Re=g??Te,te=y.findIndex(t=>t.version===Re),T=te<0?y.length-1:te,o=y[T],f=(o==null?void 0:o.version)??g,[Be,Ie]=d.useState(L),[Se,Ee]=d.useState(W),b=S??Se,i={document:((ue=o==null?void 0:o.tabs)==null?void 0:ue.document)??(u==null?void 0:u.document),code:((me=o==null?void 0:o.tabs)==null?void 0:me.code)??(u==null?void 0:u.code),chart:((pe=o==null?void 0:o.tabs)==null?void 0:pe.chart)??(u==null?void 0:u.chart)},B=pt.filter(t=>i[t]!==void 0),ae=z??Be,x=B.includes(ae)?ae:B.at(0),[I,U]=d.useState(!1),{state:H,copy:De,message:We}=Pe({resetKey:f+" "+x}),[ie,_]=d.useState("idle"),X=ie==="downloaded",[A,E]=d.useState(null),[Fe,D]=d.useState(""),re=d.useRef({document:null,code:null,chart:null}),Y=d.useRef(null),Z=d.useRef(null),V=d.useRef(void 0),oe=d.useRef(f),ne=d.useRef(b);d.useEffect(()=>{f!==oe.current&&(oe.current=f,f&&D(r.versionChangedAnnouncement(f))),b!==ne.current&&(ne.current=b,D(b?r.expandedAnnouncement:r.collapsedAnnouncement))},[f,b,r]),d.useEffect(()=>(_("idle"),E(null),()=>window.clearTimeout(V.current)),[f,x]),d.useEffect(()=>{var t,a;I&&((a=(t=Y.current)==null?void 0:t.querySelector('[role="option"][aria-selected="true"]'))==null||a.focus())},[I]),et(I,()=>U(!1),{inside:()=>[Y.current],trigger:()=>Z.current,onFocusOut:!0});const se=t=>{z===void 0&&Ie(t),E(null),R==null||R(t)},Ue=(t,a)=>{var G;const s=B.indexOf(a),p=B.length;let h=s;if(t.key==="ArrowRight")h=(s+1)%p;else if(t.key==="ArrowLeft")h=(s-1+p)%p;else if(t.key==="Home")h=0;else if(t.key==="End")h=p-1;else return;t.preventDefault();const j=B[h];(G=re.current[j])==null||G.focus(),se(j)},O=t=>{var a;g===void 0&&ze(t),U(!1),E(null),I&&((a=Z.current)==null||a.focus()),m==null||m(t)},He=async()=>{if(!x)return;const t=$e(x,i,n);t&&(D(""),await De(t.text)&&(w==null||w(x,t.text)))},_e=()=>{if(!x)return;const t=$e(x,i,n);if(!t)return;const{text:a,filename:s}=t;window.clearTimeout(V.current);let p;const h=document.createElement("a");try{const j=x==="chart"?"text/csv":"text/plain";p=URL.createObjectURL(new Blob([a],{type:j+";charset=utf-8"})),h.href=p,h.download=s,document.body.appendChild(h),h.click(),_("downloaded"),D(r.downloadedAnnouncement(s))}catch{_("failed"),D(r.downloadFailed);return}finally{if(h.remove(),p){const j=p;window.setTimeout(()=>URL.revokeObjectURL(j),0)}V.current=window.setTimeout(()=>_("idle"),1500)}C==null||C(x,s,a)},Ke=()=>{const t=!b;S===void 0&&Ee(t),Q==null||Q(t)},k=i.code,Ge=d.useMemo(()=>k?tt(k.content,k.language):[],[k==null?void 0:k.content,k==null?void 0:k.language]),qe=d.useMemo(()=>{var t;return new Set(((t=i.code)==null?void 0:t.highlightLines)??[])},[(xe=i.code)==null?void 0:xe.highlightLines]),l=d.useMemo(()=>{var ke;const t=((ke=i.chart)==null?void 0:ke.points)??[],a=t.reduce((v,N)=>Math.max(v,N.value),1),s=t.some(v=>typeof v.trend=="number"),p=t.reduce((v,N)=>Math.min(v,N.trend??0),0),h=t.reduce((v,N)=>Math.max(v,N.trend??0),100),j=18,G=18,fe=18,q=136,ve=q-fe,ge=460-j-G,be=t.length>0?ge/t.length:ge,we=Math.min(36,Math.max(14,be*.48)),ye=t.map((v,N)=>{const je=j+be*(N+.5),Ne=Math.max(3,Math.max(0,v.value)/(a*1.12)*ve),Xe=q-Ne,Ye=typeof v.trend=="number"?(v.trend-p*.92)/(h-p*.92||1):.5,Ze=q-Math.min(1,Math.max(.1,Ye))*(ve-8);return{...v,cx:je,x:je-we/2,y:Xe,h:Ne,barW:we,ty:Ze}}),Qe=ye.map((v,N)=>`${N===0?"M":"L"} ${v.cx.toFixed(1)} ${v.ty.toFixed(1)}`).join(" ");return{bars:ye,linePath:Qe,hasTrend:s,plotBottom:q,plotTop:fe,maxVal:a}},[(he=i.chart)==null?void 0:he.points]),le={document:{label:r.tabDocument,icon:e.jsx(Me,{size:13})},code:{label:r.tabCode,icon:e.jsx(ht,{})},chart:{label:r.tabChart,icon:e.jsx(ft,{})}},Je=`${F}-tab-${x}`,K=y.length>1,P=g===void 0||!!m,ce=H==="copied"?r.copied:H==="failed"?r.copyFailed:r.copy,de=X?r.downloaded:ie==="failed"?r.downloadFailed:r.download;return e.jsx(at,{reducedMotion:"user",children:e.jsx(it,{id:F,children:e.jsxs(M.div,{className:`mui-anim mui-art ${b?"is-expanded":""}`,initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:$},children:[e.jsx(rt,{name:"ArtifactPreview",css:wt}),e.jsx("span",{className:"mui-art-sr",role:"status","aria-live":"polite",children:Fe||We(r.copiedAnnouncement,r.copyFailed)}),e.jsxs("div",{className:"mui-art-head",children:[e.jsxs("div",{className:"mui-art-title-wrap",children:[e.jsx("span",{className:"mui-art-title-icon","aria-hidden":"true",children:e.jsx(Me,{size:14})}),e.jsx("span",{className:"mui-art-title",title:n,children:n})]}),e.jsxs("div",{className:"mui-art-ver-cluster",ref:Y,children:[K&&e.jsx("button",{type:"button",className:"mui-art-icon-btn sm",disabled:!P||T<=0,"aria-label":r.prevVersionAria,onClick:()=>T>0&&O(y[T-1].version),children:e.jsx(ot,{size:13})}),K?e.jsxs("button",{type:"button",className:"mui-art-ver-badge clickable",ref:Z,disabled:!P,"aria-haspopup":"listbox","aria-expanded":I,"aria-label":r.versionBadgeAria(f??""),onClick:()=>U(t=>!t),children:[e.jsx("span",{children:(o==null?void 0:o.version)??f}),e.jsx(nt,{size:11})]}):f&&e.jsx("span",{className:"mui-art-ver-badge","aria-label":r.versionBadgeAria(f??""),children:(o==null?void 0:o.version)??f}),K&&e.jsx("button",{type:"button",className:"mui-art-icon-btn sm",disabled:!P||T>=y.length-1,"aria-label":r.nextVersionAria,onClick:()=>T<y.length-1&&O(y[T+1].version),children:e.jsx(st,{size:13})}),e.jsx(Le,{children:I&&K&&e.jsx(M.div,{role:"listbox",onKeyDown:t=>{t.key==="Tab"?U(!1):lt(t,t.currentTarget,'[role="option"]')},"aria-label":r.versionMenuAria,className:"mui-art-ver-menu",initial:c?{opacity:0}:{opacity:0,y:-4,scale:.98},animate:{opacity:1,y:0,scale:1},exit:c?{opacity:0}:{opacity:0,y:-4,scale:.98},transition:{duration:c?0:.15,ease:$},children:y.map(t=>{const a=t.version===(o==null?void 0:o.version);return e.jsxs("button",{type:"button",role:"option",tabIndex:a?0:-1,"aria-selected":a,className:`mui-art-ver-opt ${a?"selected":""}`,onClick:()=>O(t.version),children:[e.jsx("span",{className:"mui-art-ver-opt-code",children:t.version}),t.label&&e.jsx("span",{className:"mui-art-ver-opt-label",children:t.label}),t.timestamp&&e.jsx("span",{className:"mui-art-ver-opt-time",children:t.timestamp})]},t.version)})},"ver-menu")})]}),x&&e.jsxs("div",{className:"mui-art-actions",children:[e.jsx("button",{type:"button",className:`mui-art-icon-btn ${H==="copied"?"ok":""}`,"aria-label":ce,title:ce,onClick:He,children:H==="copied"?e.jsx(Ae,{size:14}):e.jsx(ct,{size:14})}),e.jsx("button",{type:"button",className:`mui-art-icon-btn ${X?"ok":""}`,"aria-label":de,title:de,onClick:_e,children:X?e.jsx(Ae,{size:14}):e.jsx(vt,{})}),e.jsx("button",{type:"button",className:"mui-art-icon-btn","aria-label":b?r.collapse:r.expand,"aria-expanded":b,title:b?r.collapse:r.expand,onClick:Ke,children:e.jsx(gt,{collapsed:!b})})]})]}),!x&&e.jsx("div",{className:"mui-art-panel",role:"status",children:r.empty}),x&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"mui-art-tabs",role:"tablist","aria-label":r.tabListAria,children:B.map(t=>{const a=x===t;return e.jsxs("button",{id:`${F}-tab-${t}`,ref:s=>{re.current[t]=s},type:"button",role:"tab",tabIndex:a?0:-1,"aria-selected":a,className:"mui-art-tab",onClick:()=>se(t),onKeyDown:s=>Ue(s,t),children:[le[t].icon,e.jsx("span",{children:le[t].label}),a&&e.jsx(M.span,{layoutId:`${F}-tab-indicator`,className:"mui-art-tab-line",transition:c?{duration:0}:xt,"aria-hidden":"true"})]},t)})}),e.jsx("div",{role:"tabpanel","aria-labelledby":Je,tabIndex:0,className:"mui-art-panel",children:e.jsxs(Le,{mode:"wait",initial:!1,children:[x==="document"&&i.document&&e.jsxs(M.div,{className:"mui-art-doc",initial:c?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-4},transition:{duration:c?0:.18,ease:$},children:[i.document.title&&e.jsx("h3",{className:"mui-art-doc-title",children:i.document.title}),i.document.subtitle&&e.jsx("div",{className:"mui-art-doc-sub",children:i.document.subtitle}),i.document.sections.map((t,a)=>{var s;return e.jsxs("div",{className:"mui-art-doc-sec",children:[t.heading&&e.jsx("div",{className:"mui-art-doc-h",children:t.heading}),(s=t.paragraphs)==null?void 0:s.map((p,h)=>e.jsx("p",{className:"mui-art-doc-p",children:p},h)),t.bullets&&t.bullets.length>0&&e.jsx("ul",{className:"mui-art-doc-list",children:t.bullets.map((p,h)=>e.jsx("li",{children:p},h))}),t.callout&&e.jsx("div",{className:"mui-art-doc-callout",children:t.callout})]},a)})]},`doc-${(o==null?void 0:o.version)??f}`),x==="code"&&i.code&&e.jsxs(M.div,{className:"mui-art-code-wrap",initial:c?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-4},transition:{duration:c?0:.18,ease:$},children:[(i.code.filename||i.code.language)&&e.jsxs("div",{className:"mui-art-code-bar",children:[e.jsx("span",{className:"mui-art-code-file",children:i.code.filename}),i.code.language&&e.jsx("span",{className:"mui-art-code-lang",children:i.code.language})]}),e.jsx("div",{className:"mui-art-code",children:Ge.map((t,a)=>{const s=a+1,p=qe.has(s);return e.jsxs("div",{className:`mui-art-code-row ${p?"hl":""}`,children:[e.jsx("span",{className:"mui-art-code-ln","aria-hidden":"true",children:s}),e.jsx("span",{className:"mui-art-code-src",children:t.length?dt(t,bt):" "})]},s)})})]},`code-${(o==null?void 0:o.version)??f}`),x==="chart"&&i.chart&&e.jsxs(M.div,{className:"mui-art-chart",initial:c?{opacity:0}:{opacity:0,y:5},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-4},transition:{duration:c?0:.18,ease:$},children:[e.jsxs("div",{className:"mui-art-chart-head",children:[e.jsx("span",{className:"mui-art-chart-cap",children:i.chart.caption}),e.jsxs("span",{className:"mui-art-chart-legend","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-art-legend-item",children:[e.jsx("i",{className:"mui-art-legend-swatch bar"}),i.chart.seriesLabel??"Value",i.chart.unit?` (${i.chart.unit})`:""]}),l.hasTrend&&e.jsxs("span",{className:"mui-art-legend-item",children:[e.jsx("i",{className:"mui-art-legend-swatch line"}),i.chart.trendLabel??"Trend"]})]})]}),e.jsxs("div",{className:"mui-art-svg-wrap",onMouseLeave:()=>E(null),children:[e.jsxs("svg",{viewBox:"0 0 460 164",className:"mui-art-svg",role:"img","aria-label":r.chartAria(i.chart.caption??n,l.bars.length),children:[[.25,.5,.75,1].map(t=>{const a=l.plotBottom-t*(l.plotBottom-l.plotTop);return e.jsx("line",{x1:"14",x2:"446",y1:a,y2:a,stroke:"var(--mui-border)",strokeDasharray:"3 3",strokeWidth:"1"},t)}),e.jsx("line",{x1:"14",x2:"446",y1:l.plotBottom,y2:l.plotBottom,stroke:"var(--mui-border-strong)",strokeWidth:"1"}),l.bars.map((t,a)=>{const s=A===a;return e.jsxs("g",{onMouseEnter:()=>E(a),style:{cursor:"pointer"},children:[e.jsx("rect",{x:t.cx-t.barW*.75,y:l.plotTop,width:t.barW*1.5,height:l.plotBottom-l.plotTop,fill:"transparent"}),e.jsx(M.rect,{x:t.x,rx:4,width:t.barW,fill:s?"var(--mui-blue)":"var(--mui-rail)",fillOpacity:s?1:.82,initial:c?!1:{y:l.plotBottom,height:0},animate:{y:t.y,height:t.h},transition:c?{duration:0}:{duration:.38,delay:a*.04,ease:$}}),e.jsx("text",{x:t.cx,y:154,textAnchor:"middle",className:`mui-art-svg-label ${s?"active":""}`,children:t.label})]},`${t.label}-${a}`)}),l.hasTrend&&l.bars.length>1&&e.jsxs(e.Fragment,{children:[e.jsx(M.path,{d:l.linePath,fill:"none",stroke:"var(--mui-green)",strokeWidth:"2.2",strokeLinecap:"round",strokeLinejoin:"round",initial:c?!1:{pathLength:0,opacity:.4},animate:{pathLength:1,opacity:1},transition:c?{duration:0}:{duration:.52,delay:.1,ease:$}}),l.bars.map((t,a)=>e.jsx(M.circle,{cx:t.cx,cy:t.ty,r:A===a?4.2:3,fill:"var(--mui-panel)",stroke:"var(--mui-green)",strokeWidth:"2",initial:c?!1:{scale:0,opacity:0},animate:{scale:1,opacity:1},transition:c?{duration:0}:{duration:.2,delay:.16+a*.04,ease:$}},`dot-${a}`))]})]}),e.jsx("div",{className:"mui-art-chart-readout","aria-live":"polite",children:A!==null&&l.bars[A]?e.jsxs(e.Fragment,{children:[e.jsx("strong",{children:l.bars[A].label}),e.jsxs("span",{children:[l.bars[A].value,i.chart.unit?` ${i.chart.unit}`:""]}),typeof l.bars[A].trend=="number"&&e.jsxs("span",{className:"trend",children:["· ",i.chart.trendLabel??"Trend"," ",l.bars[A].trend,"%"]})]}):e.jsx("span",{className:"muted",children:r.peakReadout(l.bars.reduce((t,a)=>Math.max(t,a.value),0),i.chart.unit)})})]})]},`chart-${(o==null?void 0:o.version)??f}`)]})})]})]})})})}const wt=`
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
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
}
.mui-art-ver-badge.clickable{
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-art-ver-opt:hover{background:var(--mui-surface-2)}
.mui-art-ver-opt.selected{background:var(--mui-blue-soft);color:var(--mui-blue);font-weight:var(--mui-weight-medium)}
.mui-art-ver-opt-code{font:var(--mui-weight-medium) 11.5px var(--mui-mono);flex:none}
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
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
  outline:2px solid var(--mui-focus);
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
  font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:max-height var(--mui-dur-slow) var(--mui-ease-out);
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-art.is-expanded .mui-art-panel{
  max-height:460px;
}

/* Document mode */
.mui-art-doc{padding:16px 18px}
.mui-art-doc-title{margin:0;font-size:15px;font-weight:var(--mui-weight-strong);line-height:1.35;color:var(--mui-text)}
.mui-art-doc-sub{margin-top:3px;font-size:12px;color:var(--mui-muted)}
.mui-art-doc-sec{margin-top:12px}
.mui-art-doc-h{
  font-size:11px;
  font-weight:var(--mui-weight-medium);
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
:is(.dark,[data-theme="dark"]) .mui-art-code-wrap{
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
  font-weight:var(--mui-weight-medium);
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
.mui-art-tok-k{color:var(--mui-art-kw);font-weight:var(--mui-weight-medium)}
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
.mui-art-chart-cap{font-size:12.5px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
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
  font-weight:var(--mui-weight-medium);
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
`;export{jt as ArtifactPreview};
