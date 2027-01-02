import{r as o,d as T,u as W,j as i,M as X,m as k,g as q,C as O,l as _,w as G,a4 as V,A as Z}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const D={pending:"Waiting for confirmation…",actionFailed:"Action failed",statusRunning:"Running",statusStopped:"Stopped",statusStarting:"Starting",cpuLabel:"CPU",memoryLabel:"Memory",cpuMeterAria:s=>`CPU usage ${s}%`,memoryMeterAria:s=>`Memory usage ${s}%`,filesHeading:s=>`Modified files (${s})`,fileDiffAria:(s,u,t)=>`${s}: +${u} additions, -${t} deletions`,terminalHeading:"Sandbox stdout",stop:"Stop",restart:"Restart",startingBtn:"Starting…",stoppedLogLine:"[sandbox] Container stopped (SIGTERM)",restartedLogLine:"[sandbox] Container restarted — clean overlay mounted",stoppedAnnouncement:s=>`Stopped sandbox ${s}`,restartedAnnouncement:s=>`Restarted sandbox ${s}`},M=q.ease.out,J=()=>i.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[i.jsx("path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}),i.jsx("path",{d:"m3.3 7 8.7 5 8.7-5M12 22V12"})]}),K=()=>i.jsx("svg",{width:"10",height:"10",viewBox:"0 0 16 16",fill:"currentColor","aria-hidden":"true",children:i.jsx("rect",{x:"2.5",y:"2.5",width:"11",height:"11",rx:"2"})});function F(s){return Number.isFinite(s)?Math.min(100,Math.max(0,Math.round(s))):0}function P(s){const u=Math.max(0,Math.floor(s)),t=Math.floor(u/3600),w=Math.floor(u%3600/60),p=u%60,n=b=>String(b).padStart(2,"0");return t>0?`${t}h ${n(w)}m ${n(p)}s`:`${n(w)}m ${n(p)}s`}function ei({name:s="",image:u,status:t,defaultStatus:w="running",cpu:p,memory:n,memoryDetail:b,uptimeSec:d,files:$=[],logs:j=[],onStop:A,onRestart:C,labels:L}){const a=o.useMemo(()=>T(D,L),[L]),m=W(),[z,B]=o.useState(w),r=t??z,[H,S]=o.useState(Number.isFinite(d)?d??0:0),[x,y]=o.useState("idle"),f=o.useRef(0),N=o.useRef(!1),R=o.useRef(null);o.useEffect(()=>(N.current=!1,y("idle"),()=>{f.current++}),[s,t]),o.useEffect(()=>{const e=R.current;e&&(e.scrollTop=e.scrollHeight)},[j.length,j.at(-1)]),o.useEffect(()=>{S(Number.isFinite(d)?d??0:0)},[s,d]),o.useEffect(()=>{if(r!=="running"||d===void 0)return;const e=window.setInterval(()=>S(l=>l+1),1e3);return()=>window.clearInterval(e)},[r,d]);const E=async e=>{if(N.current||r==="starting")return;const l=e==="running"?C:A;if(!l&&t!==void 0)return;const h=++f.current;N.current=!0,y("pending");try{if(l){const c=l();if(!(c&&typeof c=="object"&&"then"in c)&&typeof c!="boolean")return;if(await c===!1)throw new Error("Operation declined")}if(h!==f.current)return;t===void 0&&(B(e),e==="running"&&S(0)),y("idle")}catch{h===f.current&&y("failed")}h===f.current&&(N.current=!1)},g=F(p??0),v=F(n??0),U=r==="running"?a.statusRunning:r==="starting"?a.statusStarting:a.statusStopped;return i.jsx(X,{reducedMotion:"user",children:i.jsxs(k.div,{className:`mui-anim mui-sb is-${r}`,initial:m?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:m?0:.22,ease:M},children:[i.jsx(O,{name:"SandboxCard",css:Q}),i.jsx("span",{role:"status","aria-live":"polite",className:x==="idle"?"mui-sb-sr":"mui-sb-feedback",children:x==="pending"?a.pending:x==="failed"?a.actionFailed:""}),i.jsxs("div",{className:"mui-sb-head",children:[i.jsxs("div",{className:"mui-sb-id",children:[i.jsx("span",{className:"mui-sb-icon",children:i.jsx(J,{})}),i.jsx("span",{className:"mui-sb-name",children:s}),u&&i.jsx("span",{className:"mui-sb-image",children:u}),i.jsxs("span",{className:`mui-sb-status ${r}`,children:[i.jsx("i",{className:"mui-sb-dot","aria-hidden":"true"}),U]})]}),i.jsxs("div",{className:"mui-sb-actions",children:[d!==void 0&&i.jsx("span",{className:"mui-sb-uptime",children:P(H)}),r==="running"&&(t===void 0||A)&&i.jsxs("button",{type:"button",className:"mui-sb-btn danger",disabled:x==="pending",onClick:()=>E("stopped"),children:[i.jsx(K,{}),i.jsx("span",{children:a.stop})]}),(t===void 0||C)&&i.jsxs("button",{type:"button",className:`mui-sb-btn ${r==="stopped"?"primary":""}`,disabled:x==="pending"||r==="starting",onClick:()=>E("running"),children:[i.jsx(_,{size:12,className:r==="starting"?"spin":void 0}),i.jsx("span",{children:r==="starting"?a.startingBtn:a.restart})]})]})]}),(p!==void 0||n!==void 0||b)&&i.jsxs("div",{className:"mui-sb-metrics",children:[p!==void 0&&i.jsxs("div",{className:"mui-sb-meter-card",children:[i.jsxs("div",{className:"mui-sb-meter-top",children:[i.jsx("span",{className:"mui-sb-micro",children:a.cpuLabel}),i.jsxs("span",{className:"mui-sb-meter-val",children:[g,"%"]})]}),i.jsx("div",{className:"mui-sb-track",role:"progressbar","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":g,"aria-label":a.cpuMeterAria(g),children:i.jsx(k.span,{className:`mui-sb-fill ${g>=85?"warn":"cpu"}`,initial:m?!1:{scaleX:0},animate:{scaleX:g/100},transition:{duration:m?0:.32,ease:M}})})]}),(n!==void 0||b)&&i.jsxs("div",{className:"mui-sb-meter-card",children:[i.jsxs("div",{className:"mui-sb-meter-top",children:[i.jsx("span",{className:"mui-sb-micro",children:a.memoryLabel}),i.jsxs("span",{className:"mui-sb-meter-val",children:[b,b&&n!==void 0&&" · ",n!==void 0&&i.jsxs(i.Fragment,{children:[v,"%"]})]})]}),n!==void 0&&i.jsx("div",{className:"mui-sb-track",role:"progressbar","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":v,"aria-label":a.memoryMeterAria(v),children:i.jsx(k.span,{className:`mui-sb-fill ${v>=85?"warn":"mem"}`,initial:m?!1:{scaleX:0},animate:{scaleX:v/100},transition:{duration:m?0:.32,ease:M}})})]})]}),$.length>0&&i.jsxs("div",{className:"mui-sb-files",children:[i.jsx("div",{className:"mui-sb-micro",children:a.filesHeading($.length)}),i.jsx("ul",{className:"mui-sb-file-list",children:$.map(e=>i.jsxs("li",{className:"mui-sb-file-row","aria-label":a.fileDiffAria(e.path,e.additions,e.deletions),children:[i.jsx(G,{size:13,className:"mui-sb-file-icon"}),i.jsx("span",{className:"mui-sb-file-path",title:e.path,children:i.jsx("bdi",{dir:"ltr",children:e.path})}),i.jsxs("span",{className:"mui-sb-diff-pills","aria-hidden":"true",children:[i.jsxs("span",{className:"mui-sb-add",children:["+",e.additions]}),i.jsxs("span",{className:"mui-sb-del",children:["−",e.deletions]})]})]},e.path))})]}),j.length>0&&i.jsxs("div",{className:"mui-sb-term-wrap",children:[i.jsxs("div",{className:"mui-sb-term-head",children:[i.jsx(V,{size:12}),i.jsx("span",{children:a.terminalHeading})]}),i.jsx("div",{ref:R,className:"mui-sb-term",tabIndex:0,"aria-label":a.terminalHeading,children:i.jsx(Z,{initial:!1,children:j.map((e,l)=>{const h=e.trimStart().startsWith("$"),c=e.trimStart().startsWith("✓"),I=e.trimStart().startsWith("[sandbox]");return i.jsx(k.div,{className:`mui-sb-line ${h?"cmd":c?"pass":I?"sys":""}`,initial:m?!1:{opacity:0,y:4},animate:{opacity:1,y:0},transition:{duration:m?0:.18,ease:M},children:e},`${l}-${e}`)})})})]})]})})}const Q=`
.mui-sb,.mui-sb *{box-sizing:border-box}
.mui-sb{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-sb-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-sb-feedback{display:block;padding:8px 15px;color:var(--mui-text)}
.mui-sb-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:nowrap;
  padding:12px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-sb-id{
  display:flex;
  align-items:center;
  gap:7px;
  min-width:0;
}
.mui-sb-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  flex:none;
}
.mui-sb.is-stopped .mui-sb-icon{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}
.mui-sb-name{
  font:var(--mui-weight-medium) 13.5px/1.3 var(--mui-mono);
  color:var(--mui-text);
}
.mui-sb-image{
  padding:1px 7px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:11px/1.4 var(--mui-mono);
}

.mui-sb-status{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:21px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
}
.mui-sb-dot{width:6px;height:6px;border-radius:50%;display:inline-block}
.mui-sb-status.running{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-sb-status.running .mui-sb-dot{background:var(--mui-green)}
@media (prefers-reduced-motion: no-preference){
  .mui-sb-status.running .mui-sb-dot{animation:mui-sb-pulse 1.6s ease-in-out infinite}
  .mui-sb-btn .spin{animation:mui-sb-spin .9s linear infinite}
}
@keyframes mui-sb-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.82)}}
@keyframes mui-sb-spin{to{transform:rotate(360deg)}}

.mui-sb-status.starting{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-sb-status.starting .mui-sb-dot{background:var(--mui-blue)}
.mui-sb-status.stopped{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-sb-status.stopped .mui-sb-dot{background:var(--mui-faint)}

.mui-sb-actions{
  display:inline-flex;
  align-items:center;
  gap:6px;
  margin-left:auto;
}
.mui-sb-uptime{
  margin-right:2px;
  font:var(--mui-weight-medium) 12px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-sb-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:27px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sb-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sb-btn:active:not(:disabled){transform:scale(.97)}
.mui-sb-btn:disabled{opacity:.5;cursor:not-allowed}
.mui-sb-btn.danger:hover:not(:disabled){
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 36%,var(--mui-border));
  color:var(--mui-red);
}
.mui-sb-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-sb-btn.primary:hover:not(:disabled){opacity:.9;background:var(--mui-primary)}

.mui-sb-micro{
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

.mui-sb-metrics{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
  padding:12px 15px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-sb-meter-card{
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-sb-meter-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
}
.mui-sb-meter-val{
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-text);
}
.mui-sb-track{
  height:6px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-sb-fill{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
}
.mui-sb-fill.cpu{background:var(--mui-blue)}
.mui-sb-fill.mem{background:var(--mui-purple)}
.mui-sb-fill.warn{background:var(--mui-amber)}

.mui-sb-files{
  padding:11px 15px 10px;
  border-bottom:1px solid var(--mui-border);
}
.mui-sb-file-list{
  margin:7px 0 0;
  padding:0;
  list-style:none;
  display:flex;
  flex-direction:column;
  gap:5px;
}
.mui-sb-file-row{
  display:flex;
  align-items:center;
  gap:7px;
  padding:4px 7px;
  border-radius:7px;
  background:var(--mui-surface);
}
.mui-sb-file-icon{flex:none;color:var(--mui-muted)}
.mui-sb-file-path{
  direction:rtl;
  text-align:left;
  flex:1;
  min-width:0;
  font:12px/1.4 var(--mui-mono);
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-sb-diff-pills{
  display:inline-flex;
  align-items:center;
  gap:4px;
  flex:none;
  font:var(--mui-weight-medium) 11px/1.35 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}
.mui-sb-add{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-sb-del{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-red-soft);
  color:var(--mui-red);
}

.mui-sb-term-wrap{
  margin:12px 15px 14px;
  border:1px solid #262626;
  border-radius:11px;
  background:#141415;
  overflow:hidden;
}
.mui-sb-term-head{
  display:flex;
  align-items:center;
  gap:6px;
  height:28px;
  padding:0 11px;
  border-bottom:1px solid #242426;
  background:#1b1b1d;
  color:#a3a3a3;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
}
.mui-sb-term{
  max-height:112px;
  overflow-y:auto;
  padding:9px 12px;
  font:12px/1.62 var(--mui-mono);
  color:#d4d4d8;
  scrollbar-width:thin;
  scrollbar-color:#3f3f46 transparent;
}
.mui-sb-line{white-space:pre-wrap;overflow-wrap:anywhere}
.mui-sb-line.cmd{color:#f4f4f5;font-weight:var(--mui-weight-medium)}
.mui-sb-line.pass{color:#4ade80}
.mui-sb-line.sys{color:#fbbf24}

.mui-sb-btn:focus-visible,
.mui-sb-term:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-sb-term:focus-visible{outline-offset:-2px}

@media (max-width:540px){
  .mui-sb-head,.mui-sb-id{flex-wrap:wrap}
}
@media (max-width:480px){
  .mui-sb-metrics{grid-template-columns:1fr}
}
@media (prefers-reduced-motion: reduce){
  .mui-sb-btn:active:not(:disabled){transform:none}
}
`;export{ei as SandboxCard};
