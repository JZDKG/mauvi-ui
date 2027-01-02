import{j as e,r as n,d as ne,e as ce,u as ue,c as X,M as me,L as le,m as k,g as Z,C as de,A as P,o as E,y as pe,aa as xe,h as Q,i as fe,q as Y,v as ve,l as ge}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const he={...ce,actionFailed:"Could not complete the request. Please try again.",statusConnected:"Connected",statusDisconnected:"Disconnected",statusError:"Error",transportLabel:"Transport",transportGroupAria:i=>`${i} transport protocol`,transportStdio:"stdio",transportHttp:"http",transportSse:"sse",trustLabel:"Trust tier",trustGroupAria:i=>`${i} trust tier`,trustReadOnly:"Read-only",trustConfirm:"Confirm",trustWrite:"Write",toolsHeading:i=>`Exposed tools (${i})`,toolsEmpty:"No tools advertised by this server.",secretsHeading:i=>`Secrets (${i})`,secretWriteOnlyTag:"Write-only",secretSavedTag:"Saved",secretPlaceholder:"Enter new secret value…",secretInputAria:i=>`New write-only value for ${i}`,secretSave:"Save",secretSaving:"Saving…",secretSaveAria:i=>`Save secret ${i}`,testConnection:"Test connection",testingConnection:"Testing…",testPassed:"Handshake OK",testFailed:"Connection failed",defaultTestPassDetail:(i,c)=>`${i} responded over ${c.toUpperCase()}`,defaultTestFailDetail:i=>`${i} endpoint unreachable — check transport settings or credentials`,announceTransportChanged:(i,c)=>`${i} transport set to ${c}`,announceTrustChanged:(i,c)=>`${i} trust tier set to ${c}`,announceSecretSaved:i=>`Saved write-only secret ${i}`,announceTestResult:(i,c,f)=>`${i} connection test ${c?"passed":"failed"}: ${f}`},_=["stdio","http","sse"],B=["read-only","confirm","write"],z=Z.ease.out,J=Z.spring.snappy;function be(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M12 22v-5M9 8V3M15 8V3M6 8h12v4a6 6 0 0 1-12 0V8Z"})})}function ye(){return e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2.5"}),e.jsx("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]})}function Ce(i){return e.jsx(we,{...i},i.server.id)}function we({server:i,onTest:c,onToggleTrust:f,onTransportChange:m,onSaveSecret:y,testResult:L,defaultToolsExpanded:T=!1,testing:v=!1,labels:N}){const r=n.useMemo(()=>ne(he,N),[N]),o=ue(),l=n.useId(),p=i.transport,u=i.trust,[S,ee]=n.useState(T),[ie,R]=n.useState(!1),w=n.useRef(0),[te,g]=n.useState(),[re,A]=n.useState(""),h=n.useRef(""),D=()=>{h.current&&A(h.current),h.current=""};n.useEffect(()=>{w.current++,R(!1),g(void 0),D()},[p,u]);const j=X({until:p+" "+u}),M=!!E(j.state),O=n.useRef([]),H=n.useRef([]),x=i.tools??[],I=i.secrets??[],d=v||ie,C=d?void 0:te??L,se={connected:r.statusConnected,disconnected:r.statusDisconnected,error:r.statusError},F={stdio:r.transportStdio,http:r.transportHttp,sse:r.transportSse},W={"read-only":r.trustReadOnly,confirm:r.trustConfirm,write:r.trustWrite},G=(t,s)=>{var a;if(!(!m||d)){if(t!==p){if(M)return;g(void 0),h.current=r.announceTransportChanged(i.name,F[t]),j.run(()=>m(i.id,t),D,()=>{h.current=""})}s!==void 0&&((a=O.current[s])==null||a.focus())}},K=(t,s)=>{var a;if(!(!f||d)){if(t!==u){if(M)return;g(void 0),h.current=r.announceTrustChanged(i.name,W[t]),j.run(()=>f(i.id,t),D,()=>{h.current=""})}s!==void 0&&((a=H.current[s])==null||a.focus())}},U=(t,s,a,$)=>{const q=Math.max(0,s.indexOf(a));let b=-1;t.key==="ArrowRight"||t.key==="ArrowDown"?b=(q+1)%s.length:t.key==="ArrowLeft"||t.key==="ArrowUp"?b=(q-1+s.length)%s.length:t.key==="Home"?b=0:t.key==="End"&&(b=s.length-1),b>=0&&(t.preventDefault(),$(s[b],b))},ae=async()=>{if(!c||d)return;const t=++w.current;R(!0),g(void 0);try{const s=await c(i.id);if(t!==w.current||s===void 0)return;const a=typeof s=="boolean"?{ok:s,detail:s?r.defaultTestPassDetail(i.name,p,x.length):r.defaultTestFailDetail(i.name)}:s;g(a),A(r.announceTestResult(i.name,a.ok,a.detail))}catch{if(t!==w.current)return;g({ok:!1,detail:r.actionFailed}),A(r.actionFailed)}finally{t===w.current&&R(!1)}},V=`${l}-tools-panel`,oe=x.slice(0,2).join(", ");return e.jsx(me,{reducedMotion:"user",children:e.jsx(le,{id:l,children:e.jsxs(k.div,{className:`mui-anim mui-mcp is-${i.status}`,initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:o?0:.22,ease:z},children:[e.jsx(de,{name:"McpServerCard",css:ke}),e.jsx("span",{className:"mui-mcp-sr",role:"status","aria-live":"polite",children:re}),e.jsxs("div",{className:"mui-mcp-head",children:[e.jsxs("div",{className:"mui-mcp-id",children:[e.jsx("span",{className:`mui-mcp-icon s-${i.status}`,children:e.jsx(be,{})}),e.jsx("span",{className:"mui-mcp-name",children:i.name}),e.jsx("span",{className:"mui-mcp-slug",children:i.id})]}),e.jsx(P,{mode:"wait",initial:!1,children:e.jsxs(k.span,{className:`mui-mcp-status s-${i.status}`,initial:o?!1:{opacity:0,y:-3},animate:{opacity:1,y:0},exit:o?{opacity:0}:{opacity:0,y:3},transition:{duration:o?0:.15,ease:z},children:[e.jsx("i",{className:"mui-mcp-dot","aria-hidden":"true"}),e.jsx("span",{children:se[i.status]})]},i.status)})]}),e.jsxs("div",{className:"mui-mcp-controls",children:[e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:r.transportLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":r.transportGroupAria(i.name),onKeyDown:t=>U(t,_,p,G),children:_.map((t,s)=>{const a=p===t;return e.jsxs("button",{ref:$=>{O.current[s]=$},type:"button",role:"radio","aria-checked":a,tabIndex:a?0:-1,className:`mui-mcp-seg-btn mono ${a?"active":""}`,disabled:!m||d,...E(j.state),onClick:()=>G(t),children:[a&&e.jsx(k.span,{layoutId:`${l}-transport-pill`,className:"mui-mcp-seg-pill",transition:o?{duration:0}:J,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:F[t]})]},t)})})]}),e.jsxs("div",{className:"mui-mcp-ctrl-group",children:[e.jsx("span",{className:"mui-mcp-micro",children:r.trustLabel}),e.jsx("div",{className:"mui-mcp-seg",role:"radiogroup","aria-label":r.trustGroupAria(i.name),onKeyDown:t=>U(t,B,u,K),children:B.map((t,s)=>{const a=u===t;return e.jsxs("button",{ref:$=>{H.current[s]=$},type:"button",role:"radio","aria-checked":a,tabIndex:a?0:-1,className:`mui-mcp-seg-btn t-${t} ${a?"active":""}`,disabled:!f||d,...E(j.state),onClick:()=>K(t),children:[a&&e.jsx(k.span,{layoutId:`${l}-trust-pill`,className:`mui-mcp-seg-pill t-${t}`,transition:o?{duration:0}:J,"aria-hidden":"true"}),e.jsx("span",{className:"mui-mcp-seg-label",children:W[t]})]},t)})})]})]}),e.jsxs("div",{className:"mui-mcp-tools-sec",children:[e.jsxs("button",{type:"button",className:"mui-mcp-disc","aria-expanded":S,"aria-controls":S?V:void 0,onClick:()=>ee(t=>!t),children:[e.jsx(pe,{size:14,className:`mui-mcp-chev ${S?"open":""}`}),e.jsx(xe,{size:12.5,className:"mui-mcp-tool-ico"}),e.jsx("span",{className:"mui-mcp-disc-title",children:r.toolsHeading(x.length)}),!S&&x.length>0&&e.jsxs("span",{className:"mui-mcp-disc-preview",children:[oe,x.length>2?` +${x.length-2}`:""]})]}),e.jsx(P,{initial:!1,children:S&&e.jsx(k.div,{id:V,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.22,ease:z},style:{overflow:"hidden"},children:e.jsx("div",{className:"mui-mcp-tools-body",children:x.length>0?e.jsx("ul",{className:"mui-mcp-tool-list",role:"list",children:x.map(t=>e.jsx("li",{className:"mui-mcp-tool-chip",children:e.jsx("code",{children:t})},t))}):e.jsx("p",{className:"mui-mcp-tools-empty",children:r.toolsEmpty})})},"tools-drawer")})]}),I.length>0&&e.jsxs("div",{className:"mui-mcp-secrets",children:[e.jsxs("div",{className:"mui-mcp-secrets-head",children:[e.jsx(ye,{}),e.jsx("span",{className:"mui-mcp-micro",children:r.secretsHeading(I.length)})]}),e.jsx("div",{className:"mui-mcp-secret-list",children:I.map(t=>e.jsx(je,{name:t,serverId:i.id,serverState:JSON.stringify([i.status,I]),labels:r,onSave:d?void 0:y,onSaved:()=>{w.current++,R(!1),g(void 0),A(r.announceSecretSaved(t))}},t))})]}),e.jsx(P,{initial:!1,children:C&&e.jsx(k.div,{className:`mui-mcp-result ${C.ok?"ok":"fail"}`,initial:o?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:o?0:.2,ease:z},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-mcp-result-inner",children:[e.jsxs("span",{className:"mui-mcp-result-badge",children:[C.ok?e.jsx(Q,{size:12}):e.jsx(fe,{size:12}),e.jsx("span",{children:C.ok?r.testPassed:r.testFailed})]}),e.jsx("span",{className:"mui-mcp-result-detail",children:C.detail})]})},"test-result")}),e.jsx(Y,{state:j.state,labels:r}),e.jsx("div",{className:"mui-mcp-foot",children:e.jsxs("button",{type:"button",className:"mui-mcp-test-btn",disabled:d||!c,"aria-busy":d||void 0,onClick:ae,children:[d?e.jsx(ve,{size:13,className:"spin"}):e.jsx(ge,{size:12.5}),e.jsx("span",{children:d?r.testingConnection:r.testConnection})]})})]})})})}function je({name:i,serverId:c,serverState:f,labels:m,onSave:y,onSaved:L}){const T=n.useId(),[v,N]=n.useState(""),[r,o]=n.useState(!1),l=X({until:JSON.stringify([v,f])}),p=u=>{u.preventDefault(),!(!y||!v.trim())&&l.run(()=>y(c,i,v),()=>{N(""),o(!0),L()})};return e.jsxs("form",{className:"mui-mcp-secret-row",onSubmit:p,children:[e.jsxs("div",{className:"mui-mcp-secret-meta",children:[e.jsx("label",{htmlFor:T,className:"mui-mcp-secret-name",children:i}),e.jsxs("span",{className:`mui-mcp-secret-tag ${r?"saved":""}`,children:[r&&e.jsx(Q,{size:10.5}),e.jsx("span",{children:r?m.secretSavedTag:m.secretWriteOnlyTag})]})]}),e.jsxs("div",{className:"mui-mcp-secret-write",children:[e.jsx("input",{id:T,type:"password",className:"mui-mcp-secret-input",value:v,placeholder:m.secretPlaceholder,"aria-label":m.secretInputAria(i),autoComplete:"new-password",autoCapitalize:"none",spellCheck:!1,disabled:l.busy||!y,onChange:u=>{N(u.target.value),o(!1)},onKeyDown:u=>{u.key==="Enter"&&u.nativeEvent.isComposing&&u.preventDefault()}}),e.jsx("button",{type:"submit",className:"mui-mcp-secret-btn",disabled:!y||!v.trim()||l.busy,...E(l.state),"aria-label":m.secretSaveAria(i),children:l.busy?m.secretSaving:m.secretSave})]}),e.jsx(Y,{flush:!0,state:l.state,labels:m})]})}const ke=`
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
`;export{Ce as McpServerCard};
