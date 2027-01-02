import{r,a as Y,u as ee,j as e,M as ie,m as y,b as W,C as te,c as se,e as ae,A as re}from"./index-B6tUwiAt.js";import"./react-DMLTzzU2.js";const ne={activeState:"Active",pausedState:"Paused",toggleAria:i=>`Toggle schedule: ${i}`,copyCronAria:i=>`Copy cron expression ${i}`,copiedCron:"Copied",copyFailed:"Copy failed",runFailed:"Run failed",nextRunHeading:"Next run in",pausedCountdown:"Schedule paused — automatic runs suspended",runningNow:"Waiting for confirmation…",dueNow:"Starting momentarily…",recentRunsHeading:"Recent runs",runNow:"Run now",runningBtn:"Pending…",justNowLabel:"Just now",manualDoneDetail:"1.2s · Manual run completed",statusSuccess:"Succeeded",statusFailed:"Failed",statusRunning:"Running",statusSkipped:"Skipped",runDotAria:(i,a,l)=>[a,i,l].filter(Boolean).join(" · "),enabledAnnouncement:i=>`Enabled schedule: ${i}`,pausedAnnouncement:i=>`Paused schedule: ${i}`,triggeredAnnouncement:i=>`Requested an immediate run for ${i}`},oe=[],E=W.ease.out,ce=W.spring.snappy,ue=()=>e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"9"}),e.jsx("path",{d:"M12 7v5l3.2 2"})]}),de=()=>e.jsx("svg",{width:"11",height:"11",viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:e.jsx("path",{d:"M6.5 4.8a1.2 1.2 0 0 1 1.8-1l11.2 7.2a1.2 1.2 0 0 1 0 2L8.3 20.2a1.2 1.2 0 0 1-1.8-1V4.8Z"})});function le(i,a){if(i===void 0)return{targetMs:null,staticText:null};if(i instanceof Date){const d=i.getTime();return Number.isFinite(d)?{targetMs:d,staticText:null}:{targetMs:null,staticText:null}}if(typeof i=="number")return!Number.isFinite(i)||i<=0?{targetMs:a,staticText:null}:i>1e11?{targetMs:i,staticText:null}:{targetMs:a+i*1e3,staticText:null};const l=Date.parse(i);return Number.isFinite(l)?{targetMs:l,staticText:null}:{targetMs:null,staticText:i}}function me(i){const a=Math.max(0,Math.ceil(i/1e3)),l=Math.floor(a/86400),d=Math.floor(a%86400/3600),h=Math.floor(a%3600/60),p=a%60,u=j=>String(j).padStart(2,"0");return l>0?`${l}d ${u(d)}h ${u(h)}m ${u(p)}s`:d>0?`${u(d)}h ${u(h)}m ${u(p)}s`:`${u(h)}m ${u(p)}s`}function ge({name:i="",cron:a="",description:l,enabled:d,defaultEnabled:h=!0,nextRun:p,timezone:u,agent:j,recentRuns:x=oe,onToggle:k,onRunNow:N,labels:H}){const t=r.useMemo(()=>Y(ne,H),[H]),c=ee(),[O,G]=r.useState(h),n=d??O,[F,q]=r.useState({base:0,now:0}),[L,T]=r.useState(!1),[S,g]=r.useState(null),[R,v]=r.useState("idle"),[z,b]=r.useState(""),I=r.useRef(void 0),C=r.useRef(0),M=r.useRef(0),$=r.useRef(!1),m=x.at(-1),P=r.useRef(n);r.useEffect(()=>{const s=Date.now();q({base:s,now:s})},[p]);const{targetMs:w,staticText:J}=le(p,F.base),_=w===null?0:Math.max(0,w-F.now);r.useEffect(()=>{if(!n||w===null)return;const s=()=>{const A=Date.now();q(B=>({...B,now:A}))};s();const o=window.setInterval(s,1e3);return()=>window.clearInterval(o)},[n,w]),r.useEffect(()=>{P.current!==n&&(P.current=n,b(n?t.enabledAnnouncement(i):t.pausedAnnouncement(i)))},[n,t,i]),r.useEffect(()=>($.current=!1,T(!1),g(null),b(""),()=>{M.current++}),[i,a,m==null?void 0:m.id,m==null?void 0:m.status,m==null?void 0:m.timeLabel,x.length]),r.useEffect(()=>(v("idle"),()=>{C.current++,window.clearTimeout(I.current)}),[a]);const V=()=>{d===void 0&&G(!n),k==null||k(!n)},Z=async()=>{const s=++C.current;window.clearTimeout(I.current),v("idle");try{if(await navigator.clipboard.writeText(a),s!==C.current)return;v("copied"),b(t.copiedCron)}catch{if(s!==C.current)return;v("failed"),b(t.copyFailed)}I.current=window.setTimeout(()=>v("idle"),1400)},K=async()=>{if($.current||!N)return;const s=++M.current;$.current=!0,T(!0),b(t.triggeredAnnouncement(i));try{const o=N();if(!(o&&typeof o=="object"&&"then"in o)&&typeof o!="boolean")return;if(await o===!1)throw new Error("Run declined")}catch{s===M.current&&b(t.runFailed)}s===M.current&&($.current=!1,T(!1))},D=R==="copied",Q=D?t.copiedCron:R==="failed"?t.copyFailed:t.copyCronAria(a),U={success:t.statusSuccess,failed:t.statusFailed,running:t.statusRunning,skipped:t.statusSkipped},X=x[x.length-1],f=S!==null&&x[S]?x[S]:X;return e.jsx(ie,{reducedMotion:"user",children:e.jsxs(y.div,{className:`mui-anim mui-sc ${n?"is-on":"is-paused"}`,initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:E},children:[e.jsx(te,{name:"ScheduleCard",css:pe}),e.jsx("span",{className:"mui-sc-sr",role:"status","aria-live":"polite",children:z}),e.jsxs("div",{className:"mui-sc-head",children:[e.jsxs("div",{className:"mui-sc-title-group",children:[e.jsxs("div",{className:"mui-sc-title-row",children:[e.jsx("span",{className:"mui-sc-icon",children:e.jsx(ue,{})}),e.jsx("span",{className:"mui-sc-name",children:i}),j&&e.jsx("span",{className:"mui-sc-agent",children:j})]}),e.jsxs("div",{className:"mui-sc-cron-row",children:[a&&e.jsxs("button",{type:"button",className:`mui-sc-cron ${D?"copied":""}`,"aria-label":t.copyCronAria(a),title:Q,onClick:Z,children:[e.jsx("code",{children:a}),D?e.jsx(se,{size:11}):e.jsx(ae,{size:11})]}),R==="failed"&&e.jsx("span",{className:"mui-sc-desc",children:t.copyFailed}),e.jsxs("span",{className:"mui-sc-desc",children:[l,u?` (${u})`:""]})]})]}),e.jsxs("div",{className:"mui-sc-toggle-wrap",children:[e.jsx("span",{className:`mui-sc-state ${n?"on":""}`,children:n?t.activeState:t.pausedState}),e.jsx("button",{type:"button",role:"switch",disabled:d!==void 0&&!k,"aria-checked":n,"aria-label":t.toggleAria(i),className:`mui-sc-switch ${n?"on":""}`,onClick:V,children:e.jsx(y.i,{"aria-hidden":"true",animate:{x:n?16:0},transition:c?{duration:0}:ce})})]})]}),(p!==void 0||N)&&e.jsxs("div",{className:"mui-sc-countdown-box",children:[e.jsxs("div",{className:"mui-sc-countdown-main",children:[p!==void 0&&e.jsx("span",{className:"mui-sc-micro",children:t.nextRunHeading}),e.jsx(re,{mode:"wait",initial:!1,children:L?e.jsxs(y.div,{className:"mui-sc-timer running",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:[e.jsx("i",{className:"mui-sc-live-dot","aria-hidden":"true"}),e.jsx("span",{children:t.runningNow})]},"running"):n?e.jsx(y.div,{className:"mui-sc-timer",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:w===null||F.base===0?e.jsx("span",{children:J??""}):_>0?e.jsx("span",{className:"mui-sc-digits",children:me(_)}):e.jsx("span",{children:t.dueNow})},"active"):e.jsx(y.div,{className:"mui-sc-timer paused",initial:c?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:c?{opacity:0}:{opacity:0,y:-3},transition:{duration:c?0:.16,ease:E},children:t.pausedCountdown},"paused")})]}),N&&e.jsxs("button",{type:"button",className:"mui-sc-run-btn",disabled:L,onClick:K,children:[e.jsx(de,{}),e.jsx("span",{children:L?t.runningBtn:t.runNow})]})]}),z===t.runFailed&&e.jsx("div",{className:"mui-sc-countdown-box",children:z}),x.length>0&&e.jsxs("div",{className:"mui-sc-foot",onMouseLeave:()=>g(null),children:[e.jsx("span",{className:"mui-sc-micro",children:t.recentRunsHeading}),e.jsx("div",{className:"mui-sc-dots",role:"group","aria-label":t.recentRunsHeading,children:x.map((s,o)=>{const A=U[s.status],B=S===o;return e.jsx("button",{type:"button",className:`mui-sc-dot-btn ${s.status} ${B?"selected":""}`,"aria-label":t.runDotAria(A,s.timeLabel,s.detail),onMouseEnter:()=>g(o),onFocus:()=>g(o),onBlur:()=>g(null),onClick:()=>g(o),children:e.jsx("i",{className:`mui-sc-dot ${s.status}`,"aria-hidden":"true"})},s.id??o)})}),f&&e.jsxs("span",{className:"mui-sc-last",children:[e.jsx("span",{className:`mui-sc-last-status ${f.status}`,children:U[f.status]}),f.timeLabel&&e.jsxs("span",{children:["· ",f.timeLabel]}),f.detail&&e.jsxs("span",{className:"detail",children:["· ",f.detail]})]})]})]})})}const pe=`
.mui-sc,.mui-sc *{box-sizing:border-box}
.mui-sc{
  container:mui-sc / inline-size;
  --mui-sc-amber-text:#b45309;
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
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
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
  min-height:26px;
  padding:0 8px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:550 11.5px/1 var(--mui-mono);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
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
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-state.on{color:var(--mui-green-text);font-weight:600}

.mui-sc-switch{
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
.mui-sc-switch:active{transform:scale(.97)}
.mui-sc-switch i{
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
  font-size:12px;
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
  .mui-sc-live-dot{animation:mui-sc-pulse 1.6s ease-in-out infinite}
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
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-run-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-sc-run-btn:active:not(:disabled){transform:scale(.97)}
.mui-sc-run-btn:disabled{opacity:.55;cursor:not-allowed}

.mui-sc-foot{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  padding:11px 16px 13px;
}
.mui-sc-micro{flex:none}
.mui-sc-dots{
  display:inline-flex;
  align-items:center;
  gap:2px;
  min-width:0;
  max-width:100%;
  overflow-x:auto;
  scrollbar-width:thin;
}
.mui-sc-dot-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex:none;
  width:26px;
  height:26px;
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
  transition:transform var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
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
  .mui-sc-dot.running{animation:mui-sc-pulse 1.6s ease-in-out infinite}
}

.mui-sc-last{
  margin-left:auto;
  display:inline-flex;
  align-items:center;
  gap:4px;
  min-width:min(100%,140px);
  flex:1;
  flex-wrap:wrap;
  justify-content:flex-end;
  overflow-wrap:anywhere;
  font-size:12px;
  color:var(--mui-muted);
  white-space:normal;
}
.mui-sc-last-status{font-weight:600}
.mui-sc-last-status.success{color:var(--mui-green-text)}
.mui-sc-last-status.failed{color:var(--mui-red)}
.mui-sc-last-status.running{color:var(--mui-blue)}
.mui-sc-last-status.skipped{color:var(--mui-muted)}

.mui-sc-cron:focus-visible,
.mui-sc-switch:focus-visible,
.mui-sc-run-btn:focus-visible,
.mui-sc-dot-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

.mui-sc-dot-btn:focus-visible{outline-offset:-2px}
@container mui-sc (max-width:500px){
  .mui-sc-last{margin-left:0;flex-basis:100%;justify-content:flex-start}
}
@container mui-sc (max-width:360px){
  .mui-sc-head{flex-wrap:wrap}
  .mui-sc-title-group{flex-basis:100%}
  .mui-sc-toggle-wrap{margin-left:auto}
}
@media (prefers-reduced-motion: reduce){
  .mui-sc-switch:active,.mui-sc-run-btn:active:not(:disabled){transform:none}
  .mui-sc-dot-btn:hover .mui-sc-dot,.mui-sc-dot-btn.selected .mui-sc-dot{transform:none}
}
`;export{ge as ScheduleCard};
