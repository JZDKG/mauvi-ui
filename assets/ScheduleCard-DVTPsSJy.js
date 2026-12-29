import{r as a,a as X,u as Y,j as e,M as ee,m as y,C as ie,I as se,c as te,A as ne}from"./index-Cz45gOwv.js";import"./react-DMLTzzU2.js";const ae={activeState:"Active",pausedState:"Paused",toggleAria:i=>`Toggle schedule: ${i}`,copyCronAria:i=>`Copy cron expression ${i}`,copiedCron:"Copied",copyFailed:"Copy failed",runFailed:"Run failed",nextRunHeading:"Next run in",pausedCountdown:"Schedule paused — automatic runs suspended",runningNow:"Waiting for confirmation…",dueNow:"Starting momentarily…",recentRunsHeading:"Recent runs",runNow:"Run now",runningBtn:"Pending…",justNowLabel:"Just now",manualDoneDetail:"1.2s · Manual run completed",statusSuccess:"Succeeded",statusFailed:"Failed",statusRunning:"Running",statusSkipped:"Skipped",runDotAria:(i,n,l)=>[n,i,l].filter(Boolean).join(" · "),enabledAnnouncement:i=>`Enabled schedule: ${i}`,pausedAnnouncement:i=>`Paused schedule: ${i}`,triggeredAnnouncement:i=>`Requested an immediate run for ${i}`},re=[],E=[.22,1,.36,1],oe={type:"spring",stiffness:520,damping:34,mass:.7},ce=()=>e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"9"}),e.jsx("path",{d:"M12 7v5l3.2 2"})]}),ue=()=>e.jsx("svg",{width:"11",height:"11",viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:e.jsx("path",{d:"M6.5 4.8a1.2 1.2 0 0 1 1.8-1l11.2 7.2a1.2 1.2 0 0 1 0 2L8.3 20.2a1.2 1.2 0 0 1-1.8-1V4.8Z"})});function de(i,n){if(i===void 0)return{targetMs:null,staticText:null};if(i instanceof Date){const d=i.getTime();return Number.isFinite(d)?{targetMs:d,staticText:null}:{targetMs:null,staticText:null}}if(typeof i=="number")return!Number.isFinite(i)||i<=0?{targetMs:n,staticText:null}:i>1e11?{targetMs:i,staticText:null}:{targetMs:n+i*1e3,staticText:null};const l=Date.parse(i);return Number.isFinite(l)?{targetMs:l,staticText:null}:{targetMs:null,staticText:i}}function le(i){const n=Math.max(0,Math.ceil(i/1e3)),l=Math.floor(n/86400),d=Math.floor(n%86400/3600),b=Math.floor(n%3600/60),p=n%60,u=j=>String(j).padStart(2,"0");return l>0?`${l}d ${u(d)}h ${u(b)}m ${u(p)}s`:d>0?`${u(d)}h ${u(b)}m ${u(p)}s`:`${u(b)}m ${u(p)}s`}function fe({name:i="",cron:n="",description:l,enabled:d,defaultEnabled:b=!0,nextRun:p,timezone:u,agent:j,recentRuns:x=re,onToggle:k,onRunNow:N,labels:H}){const s=a.useMemo(()=>X(ae,H),[H]),c=Y(),[W,O]=a.useState(b),r=d??W,[F,q]=a.useState({base:0,now:0}),[L,T]=a.useState(!1),[S,g]=a.useState(null),[R,v]=a.useState("idle"),[I,h]=a.useState(""),z=a.useRef(void 0),C=a.useRef(0),M=a.useRef(0),$=a.useRef(!1),m=x.at(-1),P=a.useRef(r);a.useEffect(()=>{const t=Date.now();q({base:t,now:t})},[p]);const{targetMs:w,staticText:G}=de(p,F.base),_=w===null?0:Math.max(0,w-F.now);a.useEffect(()=>{if(!r||w===null)return;const t=()=>{const A=Date.now();q(B=>({...B,now:A}))};t();const o=window.setInterval(t,1e3);return()=>window.clearInterval(o)},[r,w]),a.useEffect(()=>{P.current!==r&&(P.current=r,h(r?s.enabledAnnouncement(i):s.pausedAnnouncement(i)))},[r,s,i]),a.useEffect(()=>($.current=!1,T(!1),g(null),h(""),()=>{M.current++}),[i,n,m==null?void 0:m.id,m==null?void 0:m.status,m==null?void 0:m.timeLabel,x.length]),a.useEffect(()=>(v("idle"),()=>{C.current++,window.clearTimeout(z.current)}),[n]);const J=()=>{d===void 0&&O(!r),k==null||k(!r)},V=async()=>{const t=++C.current;window.clearTimeout(z.current),v("idle");try{if(await navigator.clipboard.writeText(n),t!==C.current)return;v("copied"),h(s.copiedCron)}catch{if(t!==C.current)return;v("failed"),h(s.copyFailed)}z.current=window.setTimeout(()=>v("idle"),1400)},Z=async()=>{if($.current||!N)return;const t=++M.current;$.current=!0,T(!0),h(s.triggeredAnnouncement(i));try{const o=N();if(!(o&&typeof o=="object"&&"then"in o)&&typeof o!="boolean")return;if(await o===!1)throw new Error("Run declined")}catch{t===M.current&&h(s.runFailed)}t===M.current&&($.current=!1,T(!1))},D=R==="copied",K=D?s.copiedCron:R==="failed"?s.copyFailed:s.copyCronAria(n),U={success:s.statusSuccess,failed:s.statusFailed,running:s.statusRunning,skipped:s.statusSkipped},Q=x[x.length-1],f=S!==null&&x[S]?x[S]:Q;return e.jsx(ee,{reducedMotion:"user",children:e.jsxs(y.div,{className:`mui-anim mui-sc ${r?"is-on":"is-paused"}`,initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:E},children:[e.jsx(ie,{name:"ScheduleCard",css:me}),e.jsx("span",{className:"mui-sc-sr",role:"status","aria-live":"polite",children:I}),e.jsxs("div",{className:"mui-sc-head",children:[e.jsxs("div",{className:"mui-sc-title-group",children:[e.jsxs("div",{className:"mui-sc-title-row",children:[e.jsx("span",{className:"mui-sc-icon",children:e.jsx(ce,{})}),e.jsx("span",{className:"mui-sc-name",children:i}),j&&e.jsx("span",{className:"mui-sc-agent",children:j})]}),e.jsxs("div",{className:"mui-sc-cron-row",children:[n&&e.jsxs("button",{type:"button",className:`mui-sc-cron ${D?"copied":""}`,"aria-label":s.copyCronAria(n),title:K,onClick:V,children:[e.jsx("code",{children:n}),D?e.jsx(se,{size:11}):e.jsx(te,{size:11})]}),R==="failed"&&e.jsx("span",{className:"mui-sc-desc",children:s.copyFailed}),e.jsxs("span",{className:"mui-sc-desc",children:[l,u?` (${u})`:""]})]})]}),e.jsxs("div",{className:"mui-sc-toggle-wrap",children:[e.jsx("span",{className:`mui-sc-state ${r?"on":""}`,children:r?s.activeState:s.pausedState}),e.jsx("button",{type:"button",role:"switch",disabled:d!==void 0&&!k,"aria-checked":r,"aria-label":s.toggleAria(i),className:`mui-sc-switch ${r?"on":""}`,onClick:J,children:e.jsx(y.i,{"aria-hidden":"true",animate:{x:r?16:0},transition:c?{duration:0}:oe})})]})]}),(p!==void 0||N)&&e.jsxs("div",{className:"mui-sc-countdown-box",children:[e.jsxs("div",{className:"mui-sc-countdown-main",children:[p!==void 0&&e.jsx("span",{className:"mui-sc-micro",children:s.nextRunHeading}),e.jsx(ne,{mode:"wait",initial:!1,children:L?e.jsxs(y.div,{className:"mui-sc-timer running",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:[e.jsx("i",{className:"mui-sc-live-dot","aria-hidden":"true"}),e.jsx("span",{children:s.runningNow})]},"running"):r?e.jsx(y.div,{className:"mui-sc-timer",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:w===null||F.base===0?e.jsx("span",{children:G??""}):_>0?e.jsx("span",{className:"mui-sc-digits",children:le(_)}):e.jsx("span",{children:s.dueNow})},"active"):e.jsx(y.div,{className:"mui-sc-timer paused",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:s.pausedCountdown},"paused")})]}),N&&e.jsxs("button",{type:"button",className:"mui-sc-run-btn",disabled:L,onClick:Z,children:[e.jsx(ue,{}),e.jsx("span",{children:L?s.runningBtn:s.runNow})]})]}),I===s.runFailed&&e.jsx("div",{className:"mui-sc-countdown-box",children:I}),x.length>0&&e.jsxs("div",{className:"mui-sc-foot",onMouseLeave:()=>g(null),children:[e.jsx("span",{className:"mui-sc-micro",children:s.recentRunsHeading}),e.jsx("div",{className:"mui-sc-dots",role:"group","aria-label":s.recentRunsHeading,children:x.map((t,o)=>{const A=U[t.status],B=S===o;return e.jsx("button",{type:"button",className:`mui-sc-dot-btn ${t.status} ${B?"selected":""}`,"aria-label":s.runDotAria(A,t.timeLabel,t.detail),onMouseEnter:()=>g(o),onFocus:()=>g(o),onBlur:()=>g(null),onClick:()=>g(o),children:e.jsx("i",{className:`mui-sc-dot ${t.status}`,"aria-hidden":"true"})},t.id??o)})}),f&&e.jsxs("span",{className:"mui-sc-last",children:[e.jsx("span",{className:`mui-sc-last-status ${f.status}`,children:U[f.status]}),f.timeLabel&&e.jsxs("span",{children:["· ",f.timeLabel]}),f.detail&&e.jsxs("span",{className:"detail",children:["· ",f.detail]})]})]})]})})}const me=`
.mui-sc,.mui-sc *{box-sizing:border-box}
.mui-sc{
  --mui-sc-amber-text:#b45309;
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
[data-theme="dark"] .mui-sc{--mui-sc-amber-text:var(--mui-amber)}
.mui-sc-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-sc-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding:14px 16px 12px;
}
.mui-sc-title-group{flex:1;min-width:0}
.mui-sc-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mui-sc-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  flex:none;
  transition:background-color .18s ease-out,color .18s ease-out;
}
.mui-sc.is-paused .mui-sc-icon{
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}
.mui-sc-name{font-size:14px;font-weight:600;color:var(--mui-text);min-width:0;overflow-wrap:anywhere}
.mui-sc-agent{
  padding:1px 7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11px;
  font-weight:600;
}

.mui-sc-cron-row{
  margin-top:8px;
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.mui-sc-cron{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:23px;
  padding:0 8px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:550 11.5px/1 var(--mui-mono);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out;
}
.mui-sc-cron code{font:inherit}
.mui-sc-cron svg{color:var(--mui-faint)}
.mui-sc-cron:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sc-cron:hover svg{color:var(--mui-text)}
.mui-sc-cron.copied{
  border-color:color-mix(in srgb,var(--mui-green) 40%,var(--mui-border));
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-sc-cron.copied svg{color:var(--mui-green)}

.mui-sc-desc{font-size:12.5px;color:var(--mui-muted)}

.mui-sc-toggle-wrap{
  display:inline-flex;
  align-items:center;
  gap:8px;
  flex:none;
  padding-top:2px;
}
.mui-sc-state{
  font-size:12px;
  font-weight:550;
  color:var(--mui-muted);
  transition:color .15s ease-out;
}
.mui-sc-state.on{color:var(--mui-green-text);font-weight:600}

.mui-sc-switch{
  position:relative;
  width:38px;
  height:22px;
  padding:0;
  border:0;
  border-radius:99px;
  background:var(--mui-surface-2);
  box-shadow:inset 0 0 0 1px var(--mui-border-strong);
  cursor:pointer;
  flex:none;
  transition:background-color .18s ease-out,box-shadow .18s ease-out,transform .14s ease-out;
}
.mui-sc-switch:active{transform:scale(.97)}
.mui-sc-switch i{
  position:absolute;
  top:3px;
  left:3px;
  width:16px;
  height:16px;
  border-radius:50%;
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  display:block;
}
.mui-sc-switch.on{
  background:var(--mui-green);
  box-shadow:inset 0 0 0 1px var(--mui-green);
}
.mui-sc-switch.on i{background:#ffffff}

.mui-sc-countdown-box{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin:0 16px;
  padding:10px 12px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-surface);
}
.mui-sc-countdown-main{display:flex;flex-direction:column;gap:2px;min-width:0}
.mui-sc-micro{
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-sc-timer{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-height:22px;
  font-size:14px;
  font-weight:650;
  color:var(--mui-text);
}
.mui-sc-digits{
  font:650 15px/1.3 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  letter-spacing:-.01em;
}
.mui-sc-timer.paused{
  font-size:12.5px;
  font-weight:500;
  color:var(--mui-muted);
}
.mui-sc-timer.running{
  font-size:13px;
  color:var(--mui-blue);
}
.mui-sc-live-dot{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--mui-blue);
  display:inline-block;
  flex:none;
}
@media (prefers-reduced-motion: no-preference){
  .mui-sc-live-dot{animation:mui-sc-pulse 1.3s ease-in-out infinite}
}
@keyframes mui-sc-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}

.mui-sc-run-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  flex:none;
  min-height:28px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .14s ease-out,opacity .15s ease-out;
}
.mui-sc-run-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sc-run-btn:active:not(:disabled){transform:scale(.97)}
.mui-sc-run-btn:disabled{opacity:.55;cursor:not-allowed}

.mui-sc-foot{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:nowrap;
  padding:11px 16px 13px;
}
.mui-sc-micro{flex:none}
.mui-sc-dots{
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-sc-dot-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:16px;
  height:16px;
  padding:0;
  border:0;
  border-radius:50%;
  background:transparent;
  cursor:pointer;
}
.mui-sc-dot{
  width:8px;
  height:8px;
  border-radius:50%;
  display:block;
  transition:transform .15s ease-out,box-shadow .15s ease-out;
}
.mui-sc-dot-btn:hover .mui-sc-dot,
.mui-sc-dot-btn.selected .mui-sc-dot{
  transform:scale(1.25);
}
.mui-sc-dot.success{background:var(--mui-green)}
.mui-sc-dot.failed{background:var(--mui-red)}
.mui-sc-dot.running{background:var(--mui-blue)}
.mui-sc-dot.skipped{background:var(--mui-border-strong)}
@media (prefers-reduced-motion: no-preference){
  .mui-sc-dot.running{animation:mui-sc-pulse 1.3s ease-in-out infinite}
}

.mui-sc-last{
  margin-left:auto;
  display:inline-flex;
  align-items:center;
  gap:4px;
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-sc-last-status{font-weight:600}
.mui-sc-last-status.success{color:var(--mui-green-text)}
.mui-sc-last-status.failed{color:var(--mui-red)}
.mui-sc-last-status.running{color:var(--mui-blue)}
.mui-sc-last-status.skipped{color:var(--mui-muted)}
.mui-sc-last .detail{
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-sc-cron:focus-visible,
.mui-sc-switch:focus-visible,
.mui-sc-run-btn:focus-visible,
.mui-sc-dot-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@media (max-width:500px){
  .mui-sc-foot{flex-wrap:wrap}
  .mui-sc-last{margin-left:0;width:100%}
}
@media (prefers-reduced-motion: reduce){
  .mui-sc-switch:active,.mui-sc-run-btn:active:not(:disabled){transform:none}
  .mui-sc-dot-btn:hover .mui-sc-dot,.mui-sc-dot-btn.selected .mui-sc-dot{transform:none}
}
`;export{fe as ScheduleCard};
