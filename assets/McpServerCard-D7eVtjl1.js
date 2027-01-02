import{j as e,r as u,c as ee,u as ie,M as te,L as re,m as y,e as V,C as ae,A as z,s as se,a4 as oe,f as _,g as ne,o as ce,i as me,b as ue}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";const le={actionFailed:"Could not complete the request. Please try again.",statusConnected:"Connected",statusDisconnected:"Disconnected",statusError:"Error",transportLabel:"Transport",transportGroupAria:i=>`${i} transport protocol`,transportStdio:"stdio",transportHttp:"http",transportSse:"sse",trustLabel:"Trust tier",trustGroupAria:i=>`${i} trust tier`,trustReadOnly:"Read-only",trustConfirm:"Confirm",trustWrite:"Write",toolsHeading:i=>`Exposed tools (${i})`,toolsEmpty:"No tools advertised by this server.",secretsHeading:i=>`Secrets (${i})`,secretWriteOnlyTag:"Write-only",secretSavedTag:"Saved",secretPlaceholder:"Enter new secret value…",secretInputAria:i=>`New write-only value for ${i}`,secretSave:"Save",secretSaving:"Saving…",secretSaveAria:i=>`Save secret ${i}`,testConnection:"Test connection",testingConnection:"Testing…",testPassed:"Handshake OK",testFailed:"Connection failed",defaultTestPassDetail:(i,c)=>`${i} responded over ${c.toUpperCase()}`,defaultTestFailDetail:i=>`${i} endpoint unreachable — check transport settings or credentials`,announceTransportChanged:(i,c)=>`${i} transport set to ${c}`,announceTrustChanged:(i,c)=>`${i} trust tier set to ${c}`,announceSecretSaved:i=>`Saved write-only secret ${i}`,announceTestResult:(i,c,n)=>`${i} connection test ${c?"passed":"failed"}: ${n}`},G=["stdio","http","sse"],K=["read-only","confirm","write"],R=V.ease.out,U=V.spring.snappy;function de(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 22v-5M9 8V3M15 8V3M6 8h12v4a6 6 0 0 1-12 0V8Z"})})}function pe(){return e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2.5"}),e.jsx("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]})}function be(i){return e.jsx(xe,{...i},i.server.id)}function xe({server:i,onTest:c,onToggleTrust:n,onTransportChange:d,onSaveSecret:A,testResult:S,defaultToolsExpanded:f=!1,testing:C=!1,labels:g}){const r=u.useMemo(()=>ee(le,g),[g]),o=ie(),h=u.useId(),m=i.transport,$=i.trust,[w,B]=u.useState(f),[q,T]=u.useState(!1),b=u.useRef(0),[X,x]=u.useState(),[Z,j]=u.useState("");u.useEffect(()=>{b.current++,T(!1),x(void 0)},[m,$]);const E=u.useRef([]),D=u.useRef([]),p=i.tools??[],I=i.secrets??[],l=C||q,k=l?void 0:X??S,J={connected:r.statusConnected,disconnected:r.statusDisconnected,error:r.statusError},L={stdio:r.transportStdio,http:r.transportHttp,sse:r.transportSse},P={"read-only":r.trustReadOnly,confirm:r.trustConfirm,write:r.trustWrite},M=(t,a)=>{var s;!d||l||(t!==m&&(x(void 0),d(i.id,t),j(r.announceTransportChanged(i.name,L[t]))),a!==void 0&&((s=E.current[a])==null||s.focus()))},F=(t,a)=>{var s;!n||l||(t!==$&&(x(void 0),n(i.id,t),j(r.announceTrustChanged(i.name,P[t]))),a!==void 0&&((s=D.current[a])==null||s.focus()))},H=(t,a,s,N)=>{const W=Math.max(0,a.indexOf(s));let v=-1;t.key==="ArrowRight"||t.key==="ArrowDown"?v=(W+1)%a.length:t.key==="ArrowLeft"||t.key==="ArrowUp"?v=(W-1+a.length)%a.length:t.key==="Home"?v=0:t.key==="End"&&(v=a.length-1),v>=0&&(t.preventDefault(),N(a[v],v))},Q=async()=>{if(!c||l)return;const t=++b.current;T(!0),x(void 0);try{const a=await c(i.id);if(t!==b.current||a===void 0)return;const s=typeof a=="boolean"?{ok:a,detail:a?r.defaultTestPassDetail(i.name,m,p.length):r.defaultTestFailDetail(i.name)}:a;x(s),j(r.announceTestResult(i.name,s.ok,s.detail))}catch{if(t!==b.current)return;x({ok:!1,detail:r.actionFailed}),j(r.actionFailed)}finally{t===b.current&&T(!1)}},O=`${h}-tools-panel`,Y=p.slice(0,2).join(", ");return e.jsx(te,{reducedMotion:"user",children:e.jsx(re,{id:h,children:e.jsxs(y.div,{className:`mui-anim mui-mcp is-${i.status}`,initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:o?0:.22,ease:R},children:[e.jsx(ae,{name:"McpServerCard",css:fe}),e.jsx("span",{className:"mui-mcp-sr",role:"status","aria-live":"polite",children:Z}),e.jsxs("div",{className:"mui-mcp-head",children:[e.jsxs("div",{className:"mui-mcp-id",children:[e.jsx("span",{className:`mui-mcp-icon s-${i.status}`,children:e.jsx(de,{})}),e.jsx("span",{className:"mui-mcp-name",children:i.name}),e.jsx("span",{className:"mui-mcp-slug",children:i.id})]}),e.jsx(z,{mode:"wait",initial:!1,children:e.jsxs(y.span,{className:`mui-mcp-status s-${i.status}`,initial:o?!1:{opacity:0,y:-3},animate:{opacity:1,y:0},exit:o?{opacity:0}:{opacity:0,y:3},transition:{duration:o?0:.15,ease:R},children:[e.jsx("i",{className:"mui-mcp-dot","aria-hidden":"true"}),e.jsx("span",{children:J[i.status]})]},i.status)})]}),e.jsxs("div",{className:"mui-mcp-controls",children:[e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:r.transportLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":r.transportGroupAria(i.name),onKeyDown:t=>H(t,G,m,M),children:G.map((t,a)=>{const s=m===t;return e.jsxs("button",{ref:N=>{E.current[a]=N},type:"button",role:"radio","aria-checked":s,tabIndex:s?0:-1,className:`mui-mcp-seg-btn mono ${s?"active":""}`,disabled:!d||l,onClick:()=>M(t),children:[s&&e.jsx(y.span,{layoutId:`${h}-transport-pill`,className:"mui-mcp-seg-pill",transition:o?{duration:0}:U,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:L[t]})]},t)})})]}),e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:r.trustLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":r.trustGroupAria(i.name),onKeyDown:t=>H(t,K,$,F),children:K.map((t,a)=>{const s=$===t;return e.jsxs("button",{ref:N=>{D.current[a]=N},type:"button",role:"radio","aria-checked":s,tabIndex:s?0:-1,className:`mui-mcp-seg-btn t-${t} ${s?"active":""}`,disabled:!n||l,onClick:()=>F(t),children:[s&&e.jsx(y.span,{layoutId:`${h}-trust-pill`,className:`mui-mcp-seg-pill t-${t}`,transition:o?{duration:0}:U,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:P[t]})]},t)})})]})]}),e.jsxs("div",{className:"mui-mcp-tools-sec",children:[e.jsxs("button",{type:"button",className:"mui-mcp-disc","aria-expanded":w,"aria-controls":w?O:void 0,onClick:()=>B(t=>!t),children:[e.jsx(se,{size:14,className:`mui-mcp-chev ${w?"open":""}`}),e.jsx(oe,{size:12.5,className:"mui-mcp-tool-ico"}),e.jsx("span",{className:"mui-mcp-disc-title",children:r.toolsHeading(p.length)}),!w&&p.length>0&&e.jsxs("span",{className:"mui-mcp-disc-preview",children:[Y,p.length>2?` +${p.length-2}`:""]})]}),e.jsx(z,{initial:!1,children:w&&e.jsx(y.div,{id:O,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.22,ease:R},style:{overflow:"hidden"},children:e.jsx("div",{className:"mui-mcp-tools-body",children:p.length>0?e.jsx("ul",{className:"mui-mcp-tool-list",role:"list",children:p.map(t=>e.jsx("li",{className:"mui-mcp-tool-chip",children:e.jsx("code",{children:t})},t))}):e.jsx("p",{className:"mui-mcp-tools-empty",children:r.toolsEmpty})})},"tools-drawer")})]}),I.length>0&&e.jsxs("div",{className:"mui-mcp-secrets",children:[e.jsxs("div",{className:"mui-mcp-secrets-head",children:[e.jsx(pe,{}),e.jsx("span",{className:"mui-mcp-micro",children:r.secretsHeading(I.length)})]}),e.jsx("div",{className:"mui-mcp-secret-list",children:I.map(t=>e.jsx(ve,{name:t,serverId:i.id,labels:r,onSave:l?void 0:A,onSaved:()=>{b.current++,T(!1),x(void 0),j(r.announceSecretSaved(t))}},t))})]}),e.jsx(z,{initial:!1,children:k&&e.jsx(y.div,{className:`mui-mcp-result ${k.ok?"ok":"fail"}`,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.2,ease:R},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-mcp-result-inner",children:[e.jsxs("span",{className:"mui-mcp-result-badge",children:[k.ok?e.jsx(_,{size:12}):e.jsx(ne,{size:12}),e.jsx("span",{children:k.ok?r.testPassed:r.testFailed})]}),e.jsx("span",{className:"mui-mcp-result-detail",children:k.detail})]})},"test-result")}),e.jsx("div",{className:"mui-mcp-foot",children:e.jsxs("button",{type:"button",className:"mui-mcp-test-btn",disabled:l||!c,"aria-busy":l||void 0,onClick:Q,children:[l?e.jsx(ce,{size:13,className:"spin"}):e.jsx(me,{size:12.5}),e.jsx("span",{children:l?r.testingConnection:r.testConnection})]})})]})})})}function ve({name:i,serverId:c,labels:n,onSave:d,onSaved:A}){const S=u.useId(),[f,C]=u.useState(""),[g,r]=u.useState(!1),o=ue(),h=m=>{m.preventDefault(),!(!d||!f.trim())&&o.run(()=>d(c,i,f),()=>{C(""),r(!0),A()})};return e.jsxs("form",{className:"mui-mcp-secret-row",onSubmit:h,children:[e.jsxs("div",{className:"mui-mcp-secret-meta",children:[e.jsx("label",{htmlFor:S,className:"mui-mcp-secret-name",children:i}),e.jsxs("span",{className:`mui-mcp-secret-tag ${g?"saved":""}`,children:[g&&e.jsx(_,{size:10.5}),e.jsx("span",{children:g?n.secretSavedTag:n.secretWriteOnlyTag})]})]}),e.jsxs("div",{className:"mui-mcp-secret-write",children:[e.jsx("input",{id:S,type:"password",className:"mui-mcp-secret-input",value:f,placeholder:n.secretPlaceholder,"aria-label":n.secretInputAria(i),autoComplete:"new-password",autoCapitalize:"none",spellCheck:!1,disabled:o.busy||!d,onChange:m=>{C(m.target.value),r(!1)},onKeyDown:m=>{m.key==="Enter"&&m.nativeEvent.isComposing&&m.preventDefault()}}),e.jsx("button",{type:"submit",className:"mui-mcp-secret-btn",disabled:!d||!f.trim()||o.busy,"aria-label":n.secretSaveAria(i),children:o.busy?n.secretSaving:n.secretSave})]}),o.failed&&e.jsx("p",{role:"alert",className:"mui-action-error",children:n.actionFailed})]})}const fe=`
.mui-mcp,.mui-mcp *{box-sizing:border-box}
.mui-mcp{
  container:mui-mcp / inline-size;
  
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
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mcp-icon.s-connected{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mcp-icon.s-error{background:var(--mui-red-soft);color:var(--mui-red)}

.mui-mcp-name{
  font-size:14px;
  font-weight:var(--mui-weight-strong);
  color:var(--mui-text);
}
.mui-mcp-slug{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11px/1.4 var(--mui-mono);
}

.mui-mcp-status{
  display:inline-flex;
  align-items:center;
  gap:5.5px;
  height:22px;
  padding:0 9px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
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
  font-size:12px;
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-seg-btn.mono{
  font-family:var(--mui-mono);
  font-size:11.5px;
}
.mui-mcp-seg-btn:hover{color:var(--mui-text)}
.mui-mcp-seg-btn.active{
  color:var(--mui-text);
  font-weight:var(--mui-weight-strong);
}
.mui-mcp-seg-btn.t-confirm.active{color:var(--mui-blue)}
.mui-mcp-seg-btn.t-write.active{color:var(--mui-amber)}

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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-disc:hover{background:var(--mui-surface)}
.mui-mcp-chev{
  flex:none;
  color:var(--mui-muted);
  transform:rotate(-90deg);
  transition:transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mcp-chev.open{transform:rotate(0deg)}
.mui-mcp-tool-ico{flex:none;color:var(--mui-muted)}
.mui-mcp-disc-title{
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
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
  font:var(--mui-weight-medium) 11.5px/1.35 var(--mui-mono);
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
  font-size:12px;
  font-weight:var(--mui-weight-medium);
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
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out);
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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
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
  font-weight:var(--mui-weight-strong);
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
  font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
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
  outline:2px solid var(--mui-focus);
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
`;export{be as McpServerCard};
