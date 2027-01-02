import{r as o,c as B,u as T,b as $,j as i,M as _,m as f,e as V,C as G,f as S,i as L,s as q,A as J,g as X}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const K={actionFailed:"Could not complete the request. Please try again.",title:"Acceptance verification",passed:"Passed",failed:"Failed",unverified:"Unverified",running:"Running",summaryAria:(n,s,l,g)=>`${n} of ${g} checks passed, ${s} failed, ${l} unverified`,ringCaption:"passed",rerun:"Re-run checks",rerunning:"Running…",archive:"Archive evidence",archived:"Archived",expandAria:n=>`Toggle details for ${n}`,detailHeading:"Detail",evidenceHeading:"Evidence",screenshotAlt:n=>`Screenshot evidence for ${n}`,openScreenshot:"Open full size",noDetail:"No further detail recorded.",empty:"No acceptance checks yet.",announceDone:(n,s,l)=>`Verification updated: ${n} passed, ${s} failed, ${l} unverified`,announceArchived:"Evidence archived"},w=V.ease.out,C=15.9155;function Q(n,s){return s==="passed"?n.passed:s==="failed"?n.failed:s==="running"?n.running:n.unverified}function W({status:n}){return n==="passed"?i.jsx(S,{size:12}):n==="failed"?i.jsx(X,{size:12}):n==="running"?i.jsx("span",{className:"mui-vr-spin","aria-hidden":"true"}):i.jsx("span",{className:"mui-vr-dash","aria-hidden":"true"})}function ei({checks:n,onRerun:s,onArchiveEvidence:l,labels:g}){const r=o.useMemo(()=>B(K,g),[g]),m=T(),R=o.useId(),[z,M]=o.useState(()=>new Set),y=$(),p=$(),[D,j]=o.useState(),k=JSON.stringify(n),x=D===k,[E,U]=o.useState(""),a=o.useMemo(()=>{let e=0,d=0,t=0,h=0;for(const v of n)v.status==="passed"?e+=1:v.status==="failed"?d+=1:v.status==="running"?h+=1:t+=1;return{passed:e,failed:d,unverified:t,running:h}},[n]),u=n.length,b=a.unverified+a.running,c=y.busy||a.running>0,A=o.useRef(a.running);o.useEffect(()=>{A.current>0&&a.running===0&&U(r.announceDone(a.passed,a.failed,b)),A.current=a.running},[a,b,r]),o.useEffect(()=>{j(void 0)},[k]);const N=u===0?0:a.passed/u*100,I=u===0?0:a.failed/u*100,P=[{key:"passed",len:N,start:0},{key:"failed",len:I,start:N}],F=e=>M(d=>{const t=new Set(d);return t.has(e)?t.delete(e):t.add(e),t}),H=()=>{s&&!p.busy&&!c&&y.run(s,()=>j(void 0))},O=()=>{!l||x||c||p.run(l,()=>j(k))};return i.jsx(_,{reducedMotion:"user",children:i.jsxs(f.section,{className:"mui-anim mui-vr","aria-label":r.title,initial:m?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:m?0:.22,ease:w},children:[i.jsx(G,{name:"VerificationReport",css:Y}),i.jsx("span",{className:"mui-vr-sr",role:"status","aria-live":"polite",children:x?r.announceArchived:E}),i.jsxs("div",{className:"mui-vr-head",children:[i.jsxs("div",{className:"mui-vr-ring",role:"img","aria-label":r.summaryAria(a.passed,a.failed,b,u),children:[i.jsxs("svg",{viewBox:"0 0 36 36",width:"64",height:"64","aria-hidden":"true",children:[i.jsx("circle",{cx:"18",cy:"18",r:C,className:"mui-vr-ring-bg"}),i.jsx("g",{transform:"rotate(-90 18 18)",children:P.map(e=>i.jsx(f.circle,{cx:"18",cy:"18",r:C,className:`mui-vr-ring-seg ${e.key}`,strokeDashoffset:-e.start,initial:m?!1:{strokeDasharray:"0 100"},animate:{strokeDasharray:`${Math.max(0,e.len-(e.len>0&&e.len<100?.6:0))} 100`},transition:{duration:m?0:.7,ease:w,delay:m?0:.1}},e.key))})]}),i.jsx("div",{className:"mui-vr-ring-center",children:i.jsx("strong",{title:r.ringCaption,children:u===0?"–":`${Math.round(N)}%`})})]}),i.jsxs("div",{className:"mui-vr-sum",children:[i.jsx("h3",{className:"mui-vr-title",children:r.title}),i.jsxs("div",{className:"mui-vr-counts",children:[i.jsxs("span",{className:"mui-vr-count passed",children:[i.jsx("b",{children:a.passed})," ",r.passed]}),i.jsxs("span",{className:"mui-vr-count failed",children:[i.jsx("b",{children:a.failed})," ",r.failed]}),i.jsxs("span",{className:"mui-vr-count unverified",children:[i.jsx("b",{children:b})," ",r.unverified]})]})]}),i.jsxs("div",{className:"mui-vr-actions",children:[l&&i.jsxs("button",{type:"button",className:"mui-vr-btn",onClick:O,disabled:u===0||x||p.busy||c,children:[x?i.jsx(S,{size:12}):null,i.jsx("span",{children:x?r.archived:r.archive})]}),s&&i.jsxs("button",{type:"button",className:"mui-vr-btn primary",onClick:H,disabled:c||p.busy,"aria-busy":c,children:[i.jsx(L,{size:12,className:c?"spin":void 0}),i.jsx("span",{children:c?r.rerunning:r.rerun})]})]})]}),(p.failed||y.failed)&&i.jsx("p",{className:"mui-action-error",role:"alert",children:r.actionFailed}),u===0?i.jsx("p",{className:"mui-vr-empty",children:r.empty}):i.jsx(f.ul,{className:"mui-vr-list",initial:m?!1:"hidden",animate:"show",variants:{hidden:{},show:{transition:{staggerChildren:.05,delayChildren:.08}}},children:n.map(e=>{const d=!!(e.detail||e.screenshotUrl),t=d&&z.has(e.id),h=`${R}-${encodeURIComponent(e.id)}`,v=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:`mui-vr-icon ${e.status}`,children:i.jsx(W,{status:e.status})}),i.jsx("span",{className:"mui-vr-name",children:e.name}),e.category&&i.jsx("span",{className:`mui-vr-chip ${e.status==="failed"?"failed":""}`,children:e.category}),e.screenshotUrl&&i.jsx("img",{className:"mui-vr-thumb",src:e.screenshotUrl,alt:r.screenshotAlt(e.name),loading:"lazy",width:36,height:24}),i.jsx("span",{className:`mui-vr-pill ${e.status}`,children:Q(r,e.status)}),d&&i.jsx("span",{className:`mui-vr-chev ${t?"open":""}`,children:i.jsx(q,{size:14})})]});return i.jsxs(f.li,{className:`mui-vr-row ${e.status}`,variants:{hidden:{opacity:0,y:8},show:{opacity:1,y:0,transition:{duration:.24,ease:w}}},children:[d?i.jsx("button",{type:"button",className:"mui-vr-rowbtn","aria-expanded":t,"aria-controls":t?h:void 0,title:r.expandAria(e.name),onClick:()=>F(e.id),children:v}):i.jsx("div",{className:"mui-vr-rowbtn static",children:v}),i.jsx(J,{initial:!1,children:t&&i.jsx(f.div,{id:h,className:"mui-vr-panel-wrap",initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:m?0:.22,ease:w},children:i.jsxs("div",{className:"mui-vr-panel",children:[i.jsxs("div",{children:[i.jsx("div",{className:"mui-vr-micro",children:r.detailHeading}),i.jsx("pre",{className:"mui-vr-detail",children:e.detail??r.noDetail})]}),e.screenshotUrl&&i.jsxs("div",{children:[i.jsx("div",{className:"mui-vr-micro",children:r.evidenceHeading}),i.jsxs("a",{className:"mui-vr-shot",href:e.screenshotUrl,target:"_blank",rel:"noopener noreferrer",children:[i.jsx("img",{src:e.screenshotUrl,alt:r.screenshotAlt(e.name),loading:"lazy"}),i.jsx("span",{children:r.openScreenshot})]})]})]})},"panel")})]},e.id)})})]})})}const Y=`
.mui-vr{
  container:mui-vr / inline-size;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-vr-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-vr-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--mui-border)}
.mui-vr-ring{position:relative;width:64px;height:64px;flex:none}
.mui-vr-ring svg{display:block}
.mui-vr-ring-bg{fill:none;stroke:var(--mui-surface-2);stroke-width:3.6}
.mui-vr-ring-seg{fill:none;stroke-width:3.6;stroke-linecap:butt}
.mui-vr-ring-seg.passed{stroke:var(--mui-green)}
.mui-vr-ring-seg.failed{stroke:var(--mui-red)}
.mui-vr-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.mui-vr-ring-center strong{font:var(--mui-weight-strong) 14px/1.1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-vr-sum{flex:1 1 160px;min-width:0}
.mui-vr-title{margin:0 0 4px;font:var(--mui-weight-strong) 14px/1.3 var(--mui-font)}
.mui-vr-counts{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--mui-muted)}
.mui-vr-count b{font-variant-numeric:tabular-nums;font-weight:var(--mui-weight-strong)}
.mui-vr-count.passed b{color:var(--mui-green-text)}
.mui-vr-count.failed b{color:var(--mui-red)}
.mui-vr-count.unverified b{color:var(--mui-text)}
.mui-vr-actions{display:inline-flex;gap:6px;margin-left:auto}
.mui-vr-btn{
  display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 11px;
  border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vr-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-vr-btn:active:not(:disabled){transform:scale(.97)}
.mui-vr-btn:disabled{opacity:.55;cursor:not-allowed}
.mui-vr-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-vr-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.88}
.mui-vr-btn .spin{animation:mui-vr-spin .9s linear infinite}
.mui-vr-btn:focus-visible,.mui-vr-rowbtn:focus-visible,.mui-vr-shot:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@keyframes mui-vr-spin{to{transform:rotate(360deg)}}

.mui-vr-empty{margin:0;padding:28px 16px;text-align:center;color:var(--mui-muted)}
.mui-vr-list{list-style:none;margin:0;padding:6px}
.mui-vr-row{border-radius:10px}
.mui-vr-row + .mui-vr-row{margin-top:2px}
.mui-vr-rowbtn{
  display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:6px 10px;
  border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vr-rowbtn.static{cursor:default}
button.mui-vr-rowbtn:hover{background:var(--mui-surface)}
.mui-vr-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:50%}
.mui-vr-icon.passed{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vr-icon.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-icon.unverified{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-vr-icon.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vr-dash{width:8px;height:2px;border-radius:1px;background:currentColor}
.mui-vr-spin{width:11px;height:11px;border-radius:50%;border:2px solid color-mix(in srgb,var(--mui-blue) 28%,transparent);border-top-color:var(--mui-blue);animation:mui-vr-spin .8s linear infinite}
.mui-vr-name{flex:1;min-width:0;font-weight:var(--mui-weight-medium);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-vr-chip{flex:none;padding:1px 8px;border-radius:999px;background:var(--mui-surface-2);color:var(--mui-muted);font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-vr-chip.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-thumb{flex:none;width:36px;height:24px;object-fit:cover;border-radius:4px;border:1px solid var(--mui-border);background:var(--mui-surface-2)}
.mui-vr-pill{flex:none;padding:1px 9px;border-radius:999px;font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-vr-pill.passed{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vr-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-pill.unverified{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-vr-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vr-chev{display:inline-flex;flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-vr-chev.open{transform:rotate(180deg)}
.mui-vr-panel-wrap{overflow:hidden}
.mui-vr-panel{display:grid;gap:10px;margin:2px 10px 8px 39px;padding:10px 12px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-surface)}
.mui-vr-micro{margin-bottom:4px;font:var(--mui-weight-medium) 12px/1.2 var(--mui-font);letter-spacing:.05em;text-transform:uppercase;color:var(--mui-faint)}
.mui-vr-detail{margin:0;font:12px/1.55 var(--mui-mono);white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-vr-row.failed .mui-vr-detail{color:var(--mui-red)}
.mui-vr-shot{display:inline-flex;flex-direction:column;gap:4px;max-width:260px;color:var(--mui-muted);font-size:11.5px;text-decoration:none}
.mui-vr-shot img{display:block;width:100%;max-height:150px;object-fit:cover;border-radius:8px;border:1px solid var(--mui-border)}
.mui-vr-shot:hover span{color:var(--mui-text);text-decoration:underline}
.mui-vr-rowbtn.static::after{content:"";flex:none;width:14px}
.mui-vr-pill{min-width:76px;text-align:center}
@container mui-vr (max-width:520px){
  .mui-vr-actions{margin-left:0;width:100%;flex-wrap:wrap}
  .mui-vr-btn{flex:1 1 auto;justify-content:center;min-height:32px;padding:5px 8px;line-height:1.35}
  .mui-vr-rowbtn{gap:6px;padding:7px 6px}
  .mui-vr-name{white-space:normal;overflow-wrap:anywhere}
  .mui-vr-pill{min-width:0;padding-inline:6px}
  .mui-vr-sum{flex-basis:140px}
  .mui-vr-chip,.mui-vr-thumb{display:none}
  .mui-vr-panel{margin-left:10px}
}
@media (prefers-reduced-motion: reduce){
  .mui-vr-spin,.mui-vr-btn .spin{animation:none}
}
`;export{ei as VerificationReport};
