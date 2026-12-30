import{r as o,a as B,u as T,aw as $,j as e,M as _,m as f,C as V,I as S,d as G,n as L,A as q,b as J}from"./index-BcNhxfpp.js";import"./react-DMLTzzU2.js";const X={actionFailed:"Could not complete the request. Please try again.",title:"Acceptance verification",passed:"Passed",failed:"Failed",unverified:"Unverified",running:"Running",summaryAria:(n,s,l,g)=>`${n} of ${g} checks passed, ${s} failed, ${l} unverified`,ringCaption:"passed",rerun:"Re-run checks",rerunning:"Running…",archive:"Archive evidence",archived:"Archived",expandAria:n=>`Toggle details for ${n}`,detailHeading:"Detail",evidenceHeading:"Evidence",screenshotAlt:n=>`Screenshot evidence for ${n}`,openScreenshot:"Open full size",noDetail:"No further detail recorded.",empty:"No acceptance checks yet.",announceDone:(n,s,l)=>`Verification updated: ${n} passed, ${s} failed, ${l} unverified`,announceArchived:"Evidence archived"},y=[.22,1,.36,1],C=15.9155;function K(n,s){return s==="passed"?n.passed:s==="failed"?n.failed:s==="running"?n.running:n.unverified}function Q({status:n}){return n==="passed"?e.jsx(S,{size:12}):n==="failed"?e.jsx(J,{size:12}):n==="running"?e.jsx("span",{className:"mui-vr-spin","aria-hidden":"true"}):e.jsx("span",{className:"mui-vr-dash","aria-hidden":"true"})}function ee({checks:n,onRerun:s,onArchiveEvidence:l,labels:g}){const r=o.useMemo(()=>B(X,g),[g]),c=T(),z=o.useId(),[R,D]=o.useState(()=>new Set),w=$(),v=$(),[E,j]=o.useState(),k=JSON.stringify(n),x=E===k,[M,U]=o.useState(""),a=o.useMemo(()=>{let i=0,d=0,t=0,h=0;for(const p of n)p.status==="passed"?i+=1:p.status==="failed"?d+=1:p.status==="running"?h+=1:t+=1;return{passed:i,failed:d,unverified:t,running:h}},[n]),u=n.length,b=a.unverified+a.running,m=w.busy||a.running>0,A=o.useRef(a.running);o.useEffect(()=>{A.current>0&&a.running===0&&U(r.announceDone(a.passed,a.failed,b)),A.current=a.running},[a,b,r]),o.useEffect(()=>{j(void 0)},[k]);const N=u===0?0:a.passed/u*100,I=u===0?0:a.failed/u*100,P=[{key:"passed",len:N,start:0},{key:"failed",len:I,start:N}],F=i=>D(d=>{const t=new Set(d);return t.has(i)?t.delete(i):t.add(i),t}),H=()=>{s&&!v.busy&&!m&&w.run(s,()=>j(void 0))},O=()=>{!l||x||m||v.run(l,()=>j(k))};return e.jsx(_,{reducedMotion:"user",children:e.jsxs(f.section,{className:"mui-anim mui-vr","aria-label":r.title,initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:y},children:[e.jsx(V,{name:"VerificationReport",css:W}),e.jsx("span",{className:"mui-vr-sr",role:"status","aria-live":"polite",children:x?r.announceArchived:M}),e.jsxs("div",{className:"mui-vr-head",children:[e.jsxs("div",{className:"mui-vr-ring",role:"img","aria-label":r.summaryAria(a.passed,a.failed,b,u),children:[e.jsxs("svg",{viewBox:"0 0 36 36",width:"64",height:"64","aria-hidden":"true",children:[e.jsx("circle",{cx:"18",cy:"18",r:C,className:"mui-vr-ring-bg"}),e.jsx("g",{transform:"rotate(-90 18 18)",children:P.map(i=>e.jsx(f.circle,{cx:"18",cy:"18",r:C,className:`mui-vr-ring-seg ${i.key}`,strokeDashoffset:-i.start,initial:c?!1:{strokeDasharray:"0 100"},animate:{strokeDasharray:`${Math.max(0,i.len-(i.len>0&&i.len<100?.6:0))} 100`},transition:{duration:c?0:.7,ease:y,delay:c?0:.1}},i.key))})]}),e.jsxs("div",{className:"mui-vr-ring-center",children:[e.jsx("strong",{children:u===0?"–":`${Math.round(N)}%`}),e.jsx("span",{children:r.ringCaption})]})]}),e.jsxs("div",{className:"mui-vr-sum",children:[e.jsx("h3",{className:"mui-vr-title",children:r.title}),e.jsxs("div",{className:"mui-vr-counts",children:[e.jsxs("span",{className:"mui-vr-count passed",children:[e.jsx("b",{children:a.passed})," ",r.passed]}),e.jsxs("span",{className:"mui-vr-count failed",children:[e.jsx("b",{children:a.failed})," ",r.failed]}),e.jsxs("span",{className:"mui-vr-count unverified",children:[e.jsx("b",{children:b})," ",r.unverified]})]})]}),e.jsxs("div",{className:"mui-vr-actions",children:[l&&e.jsxs("button",{type:"button",className:"mui-vr-btn",onClick:O,disabled:u===0||x||v.busy||m,children:[x?e.jsx(S,{size:12}):null,e.jsx("span",{children:x?r.archived:r.archive})]}),s&&e.jsxs("button",{type:"button",className:"mui-vr-btn primary",onClick:H,disabled:m||v.busy,"aria-busy":m,children:[e.jsx(G,{size:12,className:m?"spin":void 0}),e.jsx("span",{children:m?r.rerunning:r.rerun})]})]})]}),(v.failed||w.failed)&&e.jsx("p",{className:"mui-action-error",role:"alert",children:r.actionFailed}),u===0?e.jsx("p",{className:"mui-vr-empty",children:r.empty}):e.jsx(f.ul,{className:"mui-vr-list",initial:c?!1:"hidden",animate:"show",variants:{hidden:{},show:{transition:{staggerChildren:.05,delayChildren:.08}}},children:n.map(i=>{const d=!!(i.detail||i.screenshotUrl),t=d&&R.has(i.id),h=`${z}-${encodeURIComponent(i.id)}`,p=e.jsxs(e.Fragment,{children:[e.jsx("span",{className:`mui-vr-icon ${i.status}`,children:e.jsx(Q,{status:i.status})}),e.jsx("span",{className:"mui-vr-name",children:i.name}),i.category&&e.jsx("span",{className:`mui-vr-chip ${i.status==="failed"?"failed":""}`,children:i.category}),i.screenshotUrl&&e.jsx("img",{className:"mui-vr-thumb",src:i.screenshotUrl,alt:r.screenshotAlt(i.name),loading:"lazy",width:36,height:24}),e.jsx("span",{className:`mui-vr-pill ${i.status}`,children:K(r,i.status)}),d&&e.jsx("span",{className:`mui-vr-chev ${t?"open":""}`,children:e.jsx(L,{size:14})})]});return e.jsxs(f.li,{className:`mui-vr-row ${i.status}`,variants:{hidden:{opacity:0,y:8},show:{opacity:1,y:0,transition:{duration:.24,ease:y}}},children:[d?e.jsx("button",{type:"button",className:"mui-vr-rowbtn","aria-expanded":t,"aria-controls":t?h:void 0,title:r.expandAria(i.name),onClick:()=>F(i.id),children:p}):e.jsx("div",{className:"mui-vr-rowbtn static",children:p}),e.jsx(q,{initial:!1,children:t&&e.jsx(f.div,{id:h,className:"mui-vr-panel-wrap",initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:c?0:.22,ease:y},children:e.jsxs("div",{className:"mui-vr-panel",children:[e.jsxs("div",{children:[e.jsx("div",{className:"mui-vr-micro",children:r.detailHeading}),e.jsx("pre",{className:"mui-vr-detail",children:i.detail??r.noDetail})]}),i.screenshotUrl&&e.jsxs("div",{children:[e.jsx("div",{className:"mui-vr-micro",children:r.evidenceHeading}),e.jsxs("a",{className:"mui-vr-shot",href:i.screenshotUrl,target:"_blank",rel:"noopener noreferrer",children:[e.jsx("img",{src:i.screenshotUrl,alt:r.screenshotAlt(i.name),loading:"lazy"}),e.jsx("span",{children:r.openScreenshot})]})]})]})},"panel")})]},i.id)})})]})})}const W=`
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
.mui-vr-ring-center strong{font:650 14px/1.1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-vr-ring-center span{font-size:9.5px;color:var(--mui-muted);margin-top:1px}
.mui-vr-sum{flex:1 1 160px;min-width:0}
.mui-vr-title{margin:0 0 4px;font:650 14px/1.3 var(--mui-font)}
.mui-vr-counts{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--mui-muted)}
.mui-vr-count b{font-variant-numeric:tabular-nums;font-weight:650}
.mui-vr-count.passed b{color:var(--mui-green-text)}
.mui-vr-count.failed b{color:var(--mui-red)}
.mui-vr-count.unverified b{color:var(--mui-text)}
.mui-vr-actions{display:inline-flex;gap:6px;margin-left:auto}
.mui-vr-btn{
  display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 11px;
  border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);
  font:550 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .14s ease-out;
}
.mui-vr-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-vr-btn:active:not(:disabled){transform:scale(.97)}
.mui-vr-btn:disabled{opacity:.55;cursor:not-allowed}
.mui-vr-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-vr-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.88}
.mui-vr-btn .spin{animation:mui-vr-spin .9s linear infinite}
.mui-vr-btn:focus-visible,.mui-vr-rowbtn:focus-visible,.mui-vr-shot:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@keyframes mui-vr-spin{to{transform:rotate(360deg)}}

.mui-vr-empty{margin:0;padding:28px 16px;text-align:center;color:var(--mui-muted)}
.mui-vr-list{list-style:none;margin:0;padding:6px}
.mui-vr-row{border-radius:10px}
.mui-vr-row + .mui-vr-row{margin-top:2px}
.mui-vr-rowbtn{
  display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:6px 10px;
  border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color .15s ease-out;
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
.mui-vr-name{flex:1;min-width:0;font-weight:520;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-vr-chip{flex:none;padding:1px 8px;border-radius:999px;background:var(--mui-surface-2);color:var(--mui-muted);font:550 11px/18px var(--mui-font)}
.mui-vr-chip.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-thumb{flex:none;width:36px;height:24px;object-fit:cover;border-radius:4px;border:1px solid var(--mui-border);background:var(--mui-surface-2)}
.mui-vr-pill{flex:none;padding:1px 9px;border-radius:999px;font:550 11px/18px var(--mui-font)}
.mui-vr-pill.passed{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vr-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-pill.unverified{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-vr-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vr-chev{display:inline-flex;flex:none;color:var(--mui-faint);transition:transform .2s ease-out}
.mui-vr-chev.open{transform:rotate(180deg)}
.mui-vr-panel-wrap{overflow:hidden}
.mui-vr-panel{display:grid;gap:10px;margin:2px 10px 8px 39px;padding:10px 12px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-surface)}
.mui-vr-micro{margin-bottom:4px;font:600 10.5px/1.2 var(--mui-font);letter-spacing:.05em;text-transform:uppercase;color:var(--mui-faint)}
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
`;export{ee as VerificationReport};
