import{j as e,r as u,a as Y,u as ee,M as ie,L as te,m as y,C as se,A as z,n as re,ax as ae,I as V,b as oe,i as ne,d as ce,aw as me}from"./index-BcNhxfpp.js";import"./react-DMLTzzU2.js";const ue={actionFailed:"Could not complete the request. Please try again.",statusConnected:"Connected",statusDisconnected:"Disconnected",statusError:"Error",transportLabel:"Transport",transportGroupAria:i=>`${i} transport protocol`,transportStdio:"stdio",transportHttp:"http",transportSse:"sse",trustLabel:"Trust tier",trustGroupAria:i=>`${i} trust tier`,trustReadOnly:"Read-only",trustConfirm:"Confirm",trustWrite:"Write",toolsHeading:i=>`Exposed tools (${i})`,toolsEmpty:"No tools advertised by this server.",secretsHeading:i=>`Secrets (${i})`,secretWriteOnlyTag:"Write-only",secretSavedTag:"Saved",secretPlaceholder:"Enter new secret value…",secretInputAria:i=>`New write-only value for ${i}`,secretSave:"Save",secretSaving:"Saving…",secretSaveAria:i=>`Save secret ${i}`,testConnection:"Test connection",testingConnection:"Testing…",testPassed:"Handshake OK",testFailed:"Connection failed",defaultTestPassDetail:(i,c)=>`${i} responded over ${c.toUpperCase()}`,defaultTestFailDetail:i=>`${i} endpoint unreachable — check transport settings or credentials`,announceTransportChanged:(i,c)=>`${i} transport set to ${c}`,announceTrustChanged:(i,c)=>`${i} trust tier set to ${c}`,announceSecretSaved:i=>`Saved write-only secret ${i}`,announceTestResult:(i,c,n)=>`${i} connection test ${c?"passed":"failed"}: ${n}`},G=["stdio","http","sse"],K=["read-only","confirm","write"],R=[.22,1,.36,1],U={type:"spring",stiffness:500,damping:36,mass:.72};function le(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 22v-5M9 8V3M15 8V3M6 8h12v4a6 6 0 0 1-12 0V8Z"})})}function de(){return e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2.5"}),e.jsx("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]})}function he(i){return e.jsx(pe,{...i},i.server.id)}function pe({server:i,onTest:c,onToggleTrust:n,onTransportChange:d,onSaveSecret:I,testResult:S,defaultToolsExpanded:g=!1,testing:C=!1,labels:b}){const s=u.useMemo(()=>Y(ue,b),[b]),o=ee(),h=u.useId(),m=i.transport,$=i.trust,[w,_]=u.useState(g),[B,T]=u.useState(!1),v=u.useRef(0),[q,x]=u.useState(),[X,j]=u.useState("");u.useEffect(()=>{v.current++,T(!1),x(void 0)},[m,$]);const E=u.useRef([]),D=u.useRef([]),p=i.tools??[],A=i.secrets??[],l=C||B,k=l?void 0:q??S,Z={connected:s.statusConnected,disconnected:s.statusDisconnected,error:s.statusError},L={stdio:s.transportStdio,http:s.transportHttp,sse:s.transportSse},P={"read-only":s.trustReadOnly,confirm:s.trustConfirm,write:s.trustWrite},M=(t,r)=>{var a;!d||l||(t!==m&&(x(void 0),d(i.id,t),j(s.announceTransportChanged(i.name,L[t]))),r!==void 0&&((a=E.current[r])==null||a.focus()))},F=(t,r)=>{var a;!n||l||(t!==$&&(x(void 0),n(i.id,t),j(s.announceTrustChanged(i.name,P[t]))),r!==void 0&&((a=D.current[r])==null||a.focus()))},H=(t,r,a,N)=>{const W=Math.max(0,r.indexOf(a));let f=-1;t.key==="ArrowRight"||t.key==="ArrowDown"?f=(W+1)%r.length:t.key==="ArrowLeft"||t.key==="ArrowUp"?f=(W-1+r.length)%r.length:t.key==="Home"?f=0:t.key==="End"&&(f=r.length-1),f>=0&&(t.preventDefault(),N(r[f],f))},J=async()=>{if(!c||l)return;const t=++v.current;T(!0),x(void 0);try{const r=await c(i.id);if(t!==v.current||r===void 0)return;const a=typeof r=="boolean"?{ok:r,detail:r?s.defaultTestPassDetail(i.name,m,p.length):s.defaultTestFailDetail(i.name)}:r;x(a),j(s.announceTestResult(i.name,a.ok,a.detail))}catch{if(t!==v.current)return;x({ok:!1,detail:s.actionFailed}),j(s.actionFailed)}finally{t===v.current&&T(!1)}},O=`${h}-tools-panel`,Q=p.slice(0,2).join(", ");return e.jsx(ie,{reducedMotion:"user",children:e.jsx(te,{id:h,children:e.jsxs(y.div,{className:`mui-anim mui-mcp is-${i.status}`,initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:o?0:.22,ease:R},children:[e.jsx(se,{name:"McpServerCard",css:fe}),e.jsx("span",{className:"mui-mcp-sr",role:"status","aria-live":"polite",children:X}),e.jsxs("div",{className:"mui-mcp-head",children:[e.jsxs("div",{className:"mui-mcp-id",children:[e.jsx("span",{className:`mui-mcp-icon s-${i.status}`,children:e.jsx(le,{})}),e.jsx("span",{className:"mui-mcp-name",children:i.name}),e.jsx("span",{className:"mui-mcp-slug",children:i.id})]}),e.jsx(z,{mode:"wait",initial:!1,children:e.jsxs(y.span,{className:`mui-mcp-status s-${i.status}`,initial:o?!1:{opacity:0,y:-3},animate:{opacity:1,y:0},exit:o?{opacity:0}:{opacity:0,y:3},transition:{duration:o?0:.15,ease:R},children:[e.jsx("i",{className:"mui-mcp-dot","aria-hidden":"true"}),e.jsx("span",{children:Z[i.status]})]},i.status)})]}),e.jsxs("div",{className:"mui-mcp-controls",children:[e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:s.transportLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":s.transportGroupAria(i.name),onKeyDown:t=>H(t,G,m,M),children:G.map((t,r)=>{const a=m===t;return e.jsxs("button",{ref:N=>{E.current[r]=N},type:"button",role:"radio","aria-checked":a,tabIndex:a?0:-1,className:`mui-mcp-seg-btn mono ${a?"active":""}`,disabled:!d||l,onClick:()=>M(t),children:[a&&e.jsx(y.span,{layoutId:`${h}-transport-pill`,className:"mui-mcp-seg-pill",transition:o?{duration:0}:U,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:L[t]})]},t)})})]}),e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:s.trustLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":s.trustGroupAria(i.name),onKeyDown:t=>H(t,K,$,F),children:K.map((t,r)=>{const a=$===t;return e.jsxs("button",{ref:N=>{D.current[r]=N},type:"button",role:"radio","aria-checked":a,tabIndex:a?0:-1,className:`mui-mcp-seg-btn t-${t} ${a?"active":""}`,disabled:!n||l,onClick:()=>F(t),children:[a&&e.jsx(y.span,{layoutId:`${h}-trust-pill`,className:`mui-mcp-seg-pill t-${t}`,transition:o?{duration:0}:U,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:P[t]})]},t)})})]})]}),e.jsxs("div",{className:"mui-mcp-tools-sec",children:[e.jsxs("button",{type:"button",className:"mui-mcp-disc","aria-expanded":w,"aria-controls":w?O:void 0,onClick:()=>_(t=>!t),children:[e.jsx(re,{size:14,className:`mui-mcp-chev ${w?"open":""}`}),e.jsx(ae,{size:12.5,className:"mui-mcp-tool-ico"}),e.jsx("span",{className:"mui-mcp-disc-title",children:s.toolsHeading(p.length)}),!w&&p.length>0&&e.jsxs("span",{className:"mui-mcp-disc-preview",children:[Q,p.length>2?` +${p.length-2}`:""]})]}),e.jsx(z,{initial:!1,children:w&&e.jsx(y.div,{id:O,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.22,ease:R},style:{overflow:"hidden"},children:e.jsx("div",{className:"mui-mcp-tools-body",children:p.length>0?e.jsx("ul",{className:"mui-mcp-tool-list",role:"list",children:p.map(t=>e.jsx("li",{className:"mui-mcp-tool-chip",children:e.jsx("code",{children:t})},t))}):e.jsx("p",{className:"mui-mcp-tools-empty",children:s.toolsEmpty})})},"tools-drawer")})]}),A.length>0&&e.jsxs("div",{className:"mui-mcp-secrets",children:[e.jsxs("div",{className:"mui-mcp-secrets-head",children:[e.jsx(de,{}),e.jsx("span",{className:"mui-mcp-micro",children:s.secretsHeading(A.length)})]}),e.jsx("div",{className:"mui-mcp-secret-list",children:A.map(t=>e.jsx(xe,{name:t,serverId:i.id,labels:s,onSave:l?void 0:I,onSaved:()=>{v.current++,T(!1),x(void 0),j(s.announceSecretSaved(t))}},t))})]}),e.jsx(z,{initial:!1,children:k&&e.jsx(y.div,{className:`mui-mcp-result ${k.ok?"ok":"fail"}`,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.2,ease:R},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-mcp-result-inner",children:[e.jsxs("span",{className:"mui-mcp-result-badge",children:[k.ok?e.jsx(V,{size:12}):e.jsx(oe,{size:12}),e.jsx("span",{children:k.ok?s.testPassed:s.testFailed})]}),e.jsx("span",{className:"mui-mcp-result-detail",children:k.detail})]})},"test-result")}),e.jsx("div",{className:"mui-mcp-foot",children:e.jsxs("button",{type:"button",className:"mui-mcp-test-btn",disabled:l||!c,"aria-busy":l||void 0,onClick:J,children:[l?e.jsx(ne,{size:13,className:"spin"}):e.jsx(ce,{size:12.5}),e.jsx("span",{children:l?s.testingConnection:s.testConnection})]})})]})})})}function xe({name:i,serverId:c,labels:n,onSave:d,onSaved:I}){const S=u.useId(),[g,C]=u.useState(""),[b,s]=u.useState(!1),o=me(),h=m=>{m.preventDefault(),!(!d||!g.trim())&&o.run(()=>d(c,i,g),()=>{C(""),s(!0),I()})};return e.jsxs("form",{className:"mui-mcp-secret-row",onSubmit:h,children:[e.jsxs("div",{className:"mui-mcp-secret-meta",children:[e.jsx("label",{htmlFor:S,className:"mui-mcp-secret-name",children:i}),e.jsxs("span",{className:`mui-mcp-secret-tag ${b?"saved":""}`,children:[b&&e.jsx(V,{size:10.5}),e.jsx("span",{children:b?n.secretSavedTag:n.secretWriteOnlyTag})]})]}),e.jsxs("div",{className:"mui-mcp-secret-write",children:[e.jsx("input",{id:S,type:"password",className:"mui-mcp-secret-input",value:g,placeholder:n.secretPlaceholder,"aria-label":n.secretInputAria(i),autoComplete:"new-password",autoCapitalize:"none",spellCheck:!1,disabled:o.busy||!d,onChange:m=>{C(m.target.value),s(!1)},onKeyDown:m=>{m.key==="Enter"&&m.nativeEvent.isComposing&&m.preventDefault()}}),e.jsx("button",{type:"submit",className:"mui-mcp-secret-btn",disabled:!d||!g.trim()||o.busy,"aria-label":n.secretSaveAria(i),children:o.busy?n.secretSaving:n.secretSave})]}),o.failed&&e.jsx("p",{role:"alert",className:"mui-action-error",children:n.actionFailed})]})}const fe=`
.mui-mcp,.mui-mcp *{box-sizing:border-box}
.mui-mcp{
  container:mui-mcp / inline-size;
  --mui-mcp-amber-text:var(--mui-amber);
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color .2s ease-out;
}
[data-theme="dark"] .mui-mcp{--mui-mcp-amber-text:var(--mui-amber)}
.mui-mcp.is-error{border-color:color-mix(in srgb,var(--mui-red) 34%,var(--mui-border))}
.mui-mcp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-mcp-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-id{
  display:flex;
  align-items:center;
  gap:8px;
  min-width:0;
  flex-wrap:wrap;
}
.mui-mcp-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  flex:none;
  transition:background-color .2s ease-out,color .2s ease-out;
}
.mui-mcp-icon.s-connected{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mcp-icon.s-error{background:var(--mui-red-soft);color:var(--mui-red)}

.mui-mcp-name{
  font-size:14px;
  font-weight:650;
  color:var(--mui-text);
}
.mui-mcp-slug{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:500 11px/1.4 var(--mui-mono);
}

.mui-mcp-status{
  display:inline-flex;
  align-items:center;
  gap:5.5px;
  height:22px;
  padding:0 9px;
  border-radius:99px;
  font-size:11px;
  font-weight:600;
  flex:none;
}
.mui-mcp-dot{
  width:6.5px;
  height:6.5px;
  border-radius:50%;
  display:inline-block;
}
.mui-mcp-status.s-connected{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mcp-status.s-connected .mui-mcp-dot{background:var(--mui-green)}
.mui-mcp-status.s-disconnected{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-mcp-status.s-disconnected .mui-mcp-dot{background:var(--mui-faint)}
.mui-mcp-status.s-error{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-mcp-status.s-error .mui-mcp-dot{background:var(--mui-red)}

@media (prefers-reduced-motion: no-preference){
  .mui-mcp-status.s-connected .mui-mcp-dot{animation:mui-mcp-pulse 1.6s ease-in-out infinite}
  .mui-mcp-test-btn .spin{animation:mui-mcp-spin .85s linear infinite}
}
@keyframes mui-mcp-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.42;transform:scale(.82)}}
@keyframes mui-mcp-spin{to{transform:rotate(360deg)}}

.mui-mcp-micro{
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

.mui-mcp-controls{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);
  gap:12px;
  padding:11px 15px 12px;
  background:var(--mui-surface);
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-ctrl-group{
  display:flex;
  flex-direction:column;
  gap:6px;
  min-width:0;
}
.mui-mcp-seg{
  display:inline-flex;
  align-items:center;
  padding:2.5px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface-2);
  width:100%;
}
.mui-mcp-seg-btn{
  position:relative;
  flex:1;
  min-width:0;
  min-height:25px;
  padding:0 8px;
  border:0;
  border-radius:6.5px;
  background:transparent;
  color:var(--mui-muted);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:color .15s ease-out;
}
.mui-mcp-seg-btn.mono{
  font-family:var(--mui-mono);
  font-size:11.5px;
}
.mui-mcp-seg-btn:hover{color:var(--mui-text)}
.mui-mcp-seg-btn.active{
  color:var(--mui-text);
  font-weight:650;
}
.mui-mcp-seg-btn.t-confirm.active{color:var(--mui-blue)}
.mui-mcp-seg-btn.t-write.active{color:var(--mui-mcp-amber-text)}

.mui-mcp-seg-pill{
  position:absolute;
  inset:0;
  border-radius:6.5px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);
  z-index:0;
}
.mui-mcp-seg-pill.t-write{
  box-shadow:var(--mui-shadow-sm),0 0 0 1px color-mix(in srgb,var(--mui-amber) 45%,var(--mui-border));
}
.mui-mcp-seg-label{
  position:relative;
  z-index:1;
  white-space:nowrap;
}

.mui-mcp-tools-sec{
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-disc{
  display:flex;
  align-items:center;
  gap:6px;
  width:100%;
  min-height:38px;
  padding:8px 15px;
  border:0;
  background:transparent;
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:background-color .15s ease-out;
}
.mui-mcp-disc:hover{background:var(--mui-surface)}
.mui-mcp-chev{
  flex:none;
  color:var(--mui-muted);
  transform:rotate(-90deg);
  transition:transform .18s ease-out;
}
.mui-mcp-chev.open{transform:rotate(0deg)}
.mui-mcp-tool-ico{flex:none;color:var(--mui-muted)}
.mui-mcp-disc-title{
  font-size:12.5px;
  font-weight:600;
  color:var(--mui-text);
  flex:none;
}
.mui-mcp-disc-preview{
  margin-left:auto;
  min-width:0;
  font:11.5px/1.3 var(--mui-mono);
  color:var(--mui-faint);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-mcp-tools-body{
  padding:2px 15px 12px;
}
.mui-mcp-tool-list{
  margin:0;
  padding:0;
  list-style:none;
  display:flex;
  flex-wrap:wrap;
  gap:6px;
}
.mui-mcp-tool-chip{
  display:inline-flex;
  align-items:center;
  height:24px;
  padding:0 8.5px;
  border:1px solid var(--mui-border);
  border-radius:6.5px;
  background:var(--mui-surface);
  font:500 11.5px/1 var(--mui-mono);
  color:var(--mui-text);
}
.mui-mcp-tool-chip code{font:inherit}
.mui-mcp-tools-empty{
  margin:0;
  font-size:12.5px;
  color:var(--mui-muted);
}

.mui-mcp-secrets{
  padding:11px 15px 12px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-secrets-head{
  display:flex;
  align-items:center;
  gap:6px;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-mcp-secret-list{
  display:flex;
  flex-direction:column;
  gap:8px;
}
.mui-mcp-secret-row{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:8px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-surface);
}
.mui-mcp-secret-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.mui-mcp-secret-name{
  font:600 11.5px/1.35 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
  cursor:pointer;
}
.mui-mcp-secret-tag{
  display:inline-flex;
  align-items:center;
  gap:3.5px;
  height:19px;
  padding:0 6.5px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:10.5px;
  font-weight:600;
  flex:none;
}
.mui-mcp-secret-tag.saved{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-mcp-secret-write{
  display:flex;
  align-items:center;
  gap:6px;
}
.mui-mcp-secret-input{
  flex:1;
  min-width:0;
  height:29px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color .15s ease-out;
}
.mui-mcp-secret-input::placeholder{color:var(--mui-faint)}
.mui-mcp-secret-input:focus{
  outline:none;
  border-color:var(--mui-blue);
}
.mui-mcp-secret-btn{
  flex:none;
  min-height:29px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:600 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .12s ease-out,opacity .15s ease-out;
}
.mui-mcp-secret-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mcp-secret-btn:active:not(:disabled){transform:scale(.97)}
.mui-mcp-secret-btn:disabled{opacity:.45;cursor:not-allowed}

.mui-mcp-result{
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-result.ok{
  background:color-mix(in srgb,var(--mui-green-soft) 55%,var(--mui-panel));
}
.mui-mcp-result.fail{
  background:color-mix(in srgb,var(--mui-red-soft) 55%,var(--mui-panel));
}
.mui-mcp-result-inner{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  padding:9px 15px;
}
.mui-mcp-result-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:21px;
  padding:0 7.5px;
  border-radius:6px;
  font-size:11px;
  font-weight:650;
  flex:none;
}
.mui-mcp-result.ok .mui-mcp-result-badge{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-mcp-result.fail .mui-mcp-result-badge{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-mcp-result-detail{
  flex:1;
  min-width:180px;
  font:12px/1.45 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}

.mui-mcp-foot{
  display:flex;
  align-items:center;
  justify-content:flex-end;
  padding:11px 15px;
}
.mui-mcp-test-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:30px;
  padding:0 13px;
  border:1px solid var(--mui-border);
  border-radius:8.5px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:600 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .12s ease-out,opacity .15s ease-out;
}
.mui-mcp-test-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mcp-test-btn:active:not(:disabled){transform:scale(.97)}
.mui-mcp-test-btn:disabled{opacity:.5;cursor:not-allowed}

.mui-mcp-seg-btn:focus-visible,
.mui-mcp-disc:focus-visible,
.mui-mcp-secret-input:focus-visible,
.mui-mcp-secret-btn:focus-visible,
.mui-mcp-test-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}
.mui-mcp-disc:focus-visible{outline-offset:-2px}

@container mui-mcp (max-width:360px){
  .mui-mcp-secret-meta,.mui-mcp-head{flex-wrap:wrap}
  .mui-mcp-secret-meta{gap:4px}
  .mui-mcp-secret-name{flex-basis:100%}
}
@container mui-mcp (max-width:520px){
  .mui-mcp-controls{grid-template-columns:1fr}
}
@media (prefers-reduced-motion: reduce){
  .mui-mcp-secret-btn:active:not(:disabled),
  .mui-mcp-test-btn:active:not(:disabled){transform:none}
}
`;export{he as McpServerCard};
