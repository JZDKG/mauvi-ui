import{j as e,r as f,d as H,e as O,u as _,c as A,M as q,m as c,g as C,C as G,a4 as J,A as N,o as P,h as T,i as M,q as V,l as K,v as X}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const Z={...O,actionFailed:"Could not complete the request. Please try again.",stateReady:"Ready",stateNotInstalled:"Not installed",stateNotLoggedIn:"Not logged in",stateDisabled:"Disabled",stateError:"Error",enabledLabel:"Enabled",disabledLabel:"Disabled",toggleAria:i=>`Enable executor ${i}`,pathLabel:"Path",pathUnset:"Not found in $PATH",versionLabel:"Version",versionUnset:"—",modelLabel:"Model",sandboxAvailable:"Sandbox ready",sandboxUnavailable:"No sandbox",sandboxUnknown:"Sandbox unverified",probe:"Probe",probing:"Probing…",selfTest:"Self-test",selfTesting:"Testing…",selfTestPassed:"Self-test passed",selfTestFailed:"Self-test failed",defaultPassDetail:i=>`${i} responded`,defaultFailDetail:(i,s)=>s==="not-logged-in"?`${i} session missing — run login in your terminal`:s==="not-installed"?`${i} binary could not be located on PATH`:`${i} exited with non-zero health check status`,announceEnabled:i=>`Enabled executor ${i}`,announceDisabled:i=>`Disabled executor ${i}`,announceProbed:i=>`Probed executor ${i}`,announceSelfTest:(i,s,o)=>`${i} self-test ${s?"passed":"failed"}: ${o}`},v=C.ease.out,Q=C.spring.snappy;function Y({off:i}){return e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Z"}),i?e.jsx("path",{d:"m9.5 9.5 5 5M14.5 9.5l-5 5"}):e.jsx("path",{d:"m9 12 2 2 4-4"})]})}function z({state:i}){return i==="ready"?e.jsx(T,{size:11.5}):i==="error"?e.jsx(M,{size:11.5}):i==="not-logged-in"?e.jsxs("svg",{width:"11.5",height:"11.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"8.5",cy:"15.5",r:"4.5"}),e.jsx("path",{d:"m11.7 12.3 8.3-8.3M17 7l2.5 2.5"})]}):i==="not-installed"?e.jsx("svg",{width:"11.5",height:"11.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 3v12m0 0-4-4m4 4 4-4M4 19h16"})}):e.jsxs("svg",{width:"11.5",height:"11.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"9"}),e.jsx("path",{d:"M8.5 12h7"})]})}function ee(){return e.jsx("svg",{width:"12.5",height:"12.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M3 12h4l2.5-6 5 12 2.5-6H21"})})}function ne(i){const{id:s,state:o,model:l,path:w,version:p}=i.executor;return e.jsx(ie,{...i},JSON.stringify([s,o,l,w,p]))}function ie({executor:i,onProbe:s,onSelfTest:o,onToggleEnabled:l,selfTestResult:w,probing:p=!1,labels:L}){const a=f.useMemo(()=>H(Z,L),[L]),n=_(),u=A({until:JSON.stringify([p,i])}),y=A({until:i.state}),I=u.failed,[b,$]=f.useState(!1),[E,h]=f.useState(),[R,j]=f.useState(""),r=i.state,t=r!=="disabled",g=p||u.busy,d=g||b,m=d||!t||I?void 0:E??w,D={ready:a.stateReady,"not-installed":a.stateNotInstalled,"not-logged-in":a.stateNotLoggedIn,disabled:a.stateDisabled,error:a.stateError},U=()=>{d||!s||(h(void 0),u.run(()=>s(i.id),()=>j(a.announceProbed(i.label))))},F=async()=>{if(!(d||!t||!o)){$(!0),h(void 0);try{const x=await o(i.id);if(x===void 0)return;const k=typeof x=="boolean"?{ok:x,detail:x?a.defaultPassDetail(i.label):a.defaultFailDetail(i.label,r)}:x;h(k),j(a.announceSelfTest(i.label,k.ok,k.detail))}catch{h({ok:!1,detail:a.actionFailed}),j(a.actionFailed)}finally{$(!1)}}},S=i.sandboxAvailable===!0?"ok":i.sandboxAvailable===!1?"off":"unknown",B=i.sandboxAvailable===!0?a.sandboxAvailable:i.sandboxAvailable===!1?a.sandboxUnavailable:a.sandboxUnknown,W=!!i.errorReason&&r!=="ready"&&r!=="disabled";return e.jsx(q,{reducedMotion:"user",children:e.jsxs(c.div,{className:`mui-anim mui-ex is-${r}`,initial:n?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:n?0:.22,ease:v},children:[e.jsx(G,{name:"ExecutorCard",css:ae}),e.jsx("span",{className:"mui-ex-sr",role:"status","aria-live":"polite",children:R}),e.jsxs("div",{className:"mui-ex-head",children:[e.jsxs("div",{className:"mui-ex-id",children:[e.jsx("span",{className:`mui-ex-icon s-${r}`,children:e.jsx(J,{size:14})}),e.jsx("div",{className:"mui-ex-title-wrap",children:e.jsxs("div",{className:"mui-ex-title-line",children:[e.jsx("span",{className:"mui-ex-label",children:i.label}),e.jsx("span",{className:"mui-ex-slug",children:i.id}),e.jsx(N,{mode:"wait",initial:!1,children:e.jsxs(c.span,{className:`mui-ex-pill s-${r}`,initial:n?!1:{opacity:0,y:-3,scale:.96},animate:{opacity:1,y:0,scale:1},exit:n?{opacity:0}:{opacity:0,y:3,scale:.96},transition:{duration:n?0:.16,ease:v},children:[e.jsx(z,{state:r}),e.jsx("span",{children:D[r]})]},r)})]})})]}),e.jsxs("div",{className:"mui-ex-toggle",children:[e.jsx("span",{className:`mui-ex-toggle-text ${t?"on":""}`,children:t?a.enabledLabel:a.disabledLabel}),e.jsx("button",{type:"button",role:"switch","aria-checked":t,"aria-label":a.toggleAria(i.label),className:`mui-ex-switch ${t?"on":""}`,disabled:d||!l,...P(y.state),onClick:()=>y.run(()=>l==null?void 0:l(i.id,!t)),children:e.jsx(c.i,{"aria-hidden":"true",animate:{x:t?16:0},transition:n?{duration:0}:Q})})]})]}),e.jsxs("div",{className:"mui-ex-meta",children:[e.jsxs("div",{className:"mui-ex-row",children:[e.jsx("span",{className:"mui-ex-key",children:a.pathLabel}),e.jsx("code",{className:`mui-ex-val ${i.path?"":"muted"}`,title:i.path||a.pathUnset,children:i.path||a.pathUnset})]}),e.jsxs("div",{className:"mui-ex-row",children:[e.jsx("span",{className:"mui-ex-key",children:a.versionLabel}),e.jsxs("div",{className:"mui-ex-row-main",children:[e.jsx("code",{className:`mui-ex-val ${i.version?"":"muted"}`,children:i.version||a.versionUnset}),e.jsxs("div",{className:"mui-ex-chips",children:[i.model&&e.jsx("span",{className:"mui-ex-chip model",title:`${a.modelLabel}: ${i.model}`,children:i.model}),e.jsxs("span",{className:`mui-ex-chip sbx-${S}`,children:[e.jsx(Y,{off:S==="off"}),e.jsx("span",{children:B})]})]})]})]})]}),e.jsx(N,{initial:!1,children:W&&e.jsx(c.div,{className:`mui-ex-banner ${r==="not-logged-in"?"warn":"err"}`,initial:n?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:n?0:.2,ease:v},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ex-banner-inner",children:[e.jsx(z,{state:r==="not-logged-in"?"not-logged-in":"error"}),e.jsx("span",{children:i.errorReason})]})},"error-reason")}),e.jsx(N,{initial:!1,children:m&&e.jsx(c.div,{className:`mui-ex-result ${m.ok?"ok":"fail"}`,initial:n?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:n?0:.2,ease:v},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ex-result-inner",children:[e.jsxs("span",{className:"mui-ex-result-badge",children:[m.ok?e.jsx(T,{size:12}):e.jsx(M,{size:12}),e.jsx("span",{children:m.ok?a.selfTestPassed:a.selfTestFailed})]}),e.jsx("span",{className:"mui-ex-result-detail",children:m.detail})]})},"selftest-result")}),e.jsx(V,{state:y.state??u.state,labels:a}),e.jsxs("div",{className:"mui-ex-foot",children:[e.jsxs("button",{type:"button",className:"mui-ex-btn",disabled:d||!s||!t,...u.waiting?P("waiting"):void 0,"aria-busy":g||void 0,onClick:U,children:[e.jsx(K,{size:12.5,className:g?"spin":void 0}),e.jsx("span",{children:g?a.probing:a.probe})]}),e.jsxs("button",{type:"button",className:`mui-ex-btn ${r==="ready"?"primary":""}`,disabled:d||!o||!t,"aria-busy":b||void 0,onClick:F,children:[b?e.jsx(X,{size:13,className:"spin"}):e.jsx(ee,{}),e.jsx("span",{children:b?a.selfTesting:a.selfTest})]})]})]})})}const ae=`
.mui-ex,.mui-ex *{box-sizing:border-box}
.mui-ex{
  container:mui-ex / inline-size;
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ex.is-error{border-color:color-mix(in srgb,var(--mui-red) 34%,var(--mui-border))}
.mui-ex-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-ex-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-id{
  display:flex;
  align-items:center;
  gap:10px;
  min-width:0;
  flex:1;
}
.mui-ex-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ex-icon.s-ready{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ex-icon.s-not-logged-in{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ex-icon.s-error{background:var(--mui-red-soft);color:var(--mui-red)}

.mui-ex-title-wrap{min-width:0;flex:1}
.mui-ex-title-line{
  display:flex;
  align-items:center;
  gap:7px;
  flex-wrap:wrap;
}
.mui-ex-label{
  font-size:14px;
  font-weight:var(--mui-weight-strong);
  color:var(--mui-text);
}
.mui-ex-slug{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11px/1.4 var(--mui-mono);
}

.mui-ex-pill{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  height:22px;
  padding:0 8.5px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  white-space:nowrap;
}
.mui-ex-pill.s-ready{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-pill.s-not-logged-in{
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
}
.mui-ex-pill.s-error{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-pill.s-not-installed,
.mui-ex-pill.s-disabled{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-ex-toggle{
  display:inline-flex;
  align-items:center;
  gap:8px;
  flex:none;
}
.mui-ex-toggle-text{
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ex-toggle-text.on{
  color:var(--mui-text);
  font-weight:var(--mui-weight-medium);
}
.mui-ex-switch{
  position:relative;
  width:40px;
  height:24px;
  padding:0;
  border:0;
  border-radius:99px;
  background:var(--mui-surface-2);
  box-shadow:inset 0 0 0 1px var(--mui-border-strong);
  cursor:pointer;
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ex-switch:active{transform:scale(.97)}
.mui-ex-switch i{
  position:absolute;
  top:4px;
  left:4px;
  width:16px;
  height:16px;
  border-radius:50%;
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  display:block;
}
.mui-ex-switch.on{
  background:var(--mui-green);
  box-shadow:inset 0 0 0 1px var(--mui-green);
}
.mui-ex-switch.on i{background:#ffffff}

.mui-ex-meta{
  display:flex;
  flex-direction:column;
  background:var(--mui-surface);
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-row{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:38px;
  padding:7px 15px;
}
.mui-ex-row + .mui-ex-row{
  border-top:1px solid var(--mui-border);
}
.mui-ex-key{
  width:68px;
  flex:none;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-ex-row-main{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  flex:1;
  min-width:0;
  flex-wrap:wrap;
}
.mui-ex-val{
  min-width:0;
  font:var(--mui-weight-medium) 12.5px/1.4 var(--mui-mono);
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ex-val.muted{
  color:var(--mui-faint);
}

.mui-ex-chips{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex-wrap:wrap;
  margin-left:auto;
}
.mui-ex-chip{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  height:22px;
  padding:0 8px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-panel);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  white-space:nowrap;
}
.mui-ex-chip.model{
  font-family:var(--mui-mono);
  color:var(--mui-text);
}
.mui-ex-chip.sbx-ok{
  border-color:color-mix(in srgb,var(--mui-green) 32%,var(--mui-border));
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-chip.sbx-off{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-ex-banner{
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-banner.err{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-banner.warn{
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
}
.mui-ex-banner-inner{
  display:flex;
  align-items:flex-start;
  gap:7px;
  padding:9px 15px;
  font-size:12.5px;
  line-height:1.45;
}
.mui-ex-banner-inner svg{
  flex:none;
  margin-top:3px;
}

.mui-ex-result{
  border-bottom:1px solid var(--mui-border);
}
.mui-ex-result.ok{
  background:color-mix(in srgb,var(--mui-green-soft) 55%,var(--mui-panel));
}
.mui-ex-result.fail{
  background:color-mix(in srgb,var(--mui-red-soft) 55%,var(--mui-panel));
}
.mui-ex-result-inner{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  padding:9px 15px;
}
.mui-ex-result-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:21px;
  padding:0 7.5px;
  border-radius:6px;
  font-size:11px;
  font-weight:var(--mui-weight-strong);
  flex:none;
}
.mui-ex-result.ok .mui-ex-result-badge{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-ex-result.fail .mui-ex-result-badge{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-ex-result-detail{
  flex:1;
  min-width:180px;
  font:12px/1.45 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}

.mui-ex-foot{
  display:flex;
  align-items:center;
  justify-content:flex-end;
  gap:8px;
  padding:11px 15px;
}
.mui-ex-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:30px;
  padding:0 12px;
  border:1px solid var(--mui-border);
  border-radius:8.5px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ex-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-ex-btn:active:not(:disabled){transform:scale(.97)}
.mui-ex-btn:disabled{opacity:.48;cursor:not-allowed}
.mui-ex-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-ex-btn.primary:hover:not(:disabled){
  background:var(--mui-primary);
  opacity:.9;
}

@media (prefers-reduced-motion: no-preference){
  .mui-ex-btn .spin{animation:mui-ex-spin .85s linear infinite}
}
@keyframes mui-ex-spin{to{transform:rotate(360deg)}}

.mui-ex-switch:focus-visible,
.mui-ex-btn:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}

@container mui-ex (max-width:370px){
  .mui-ex-id{flex-basis:100%}
  .mui-ex-row{flex-direction:column;align-items:stretch;gap:4px}
  .mui-ex-row-main{gap:5px}
  .mui-ex-key{width:auto}
  .mui-ex-val{white-space:normal;overflow-wrap:anywhere}
  .mui-ex-foot{flex-wrap:wrap}
}
@container mui-ex (max-width:480px){
  .mui-ex-head{flex-wrap:wrap}
  .mui-ex-toggle{margin-left:auto}
  .mui-ex-chips{margin-left:0}
}
@media (prefers-reduced-motion: reduce){
  .mui-ex-switch:active,
  .mui-ex-btn:active:not(:disabled){transform:none}
}
`;export{ne as ExecutorCard};
