import{r as o,c as X,u as Y,d as ee,j as e,M as ie,m as w,e as _,C as se,f as te,h as ae,A as ne}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const re={activeState:"Active",pausedState:"Paused",toggleAria:i=>`Toggle schedule: ${i}`,copyCronAria:i=>`Copy cron expression ${i}`,copiedCron:"Copied",copyFailed:"Copy failed",runFailed:"Run failed",nextRunHeading:"Next run in",pausedCountdown:"Schedule paused — automatic runs suspended",runningNow:"Waiting for confirmation…",dueNow:"Starting momentarily…",recentRunsHeading:"Recent runs",runNow:"Run now",runningBtn:"Pending…",justNowLabel:"Just now",manualDoneDetail:"1.2s · Manual run completed",statusSuccess:"Succeeded",statusFailed:"Failed",statusRunning:"Running",statusSkipped:"Skipped",runDotAria:(i,t,l)=>[t,i,l].filter(Boolean).join(" · "),enabledAnnouncement:i=>`Enabled schedule: ${i}`,pausedAnnouncement:i=>`Paused schedule: ${i}`,triggeredAnnouncement:i=>`Requested an immediate run for ${i}`},oe=[],$=_.ease.out,ue=_.spring.snappy,ce=()=>e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"9"}),e.jsx("path",{d:"M12 7v5l3.2 2"})]}),de=()=>e.jsx("svg",{width:"11",height:"11",viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:e.jsx("path",{d:"M6.5 4.8a1.2 1.2 0 0 1 1.8-1l11.2 7.2a1.2 1.2 0 0 1 0 2L8.3 20.2a1.2 1.2 0 0 1-1.8-1V4.8Z"})});function le(i,t){if(i===void 0)return{targetMs:null,staticText:null};if(i instanceof Date){const d=i.getTime();return Number.isFinite(d)?{targetMs:d,staticText:null}:{targetMs:null,staticText:null}}if(typeof i=="number")return!Number.isFinite(i)||i<=0?{targetMs:t,staticText:null}:i>1e11?{targetMs:i,staticText:null}:{targetMs:t+i*1e3,staticText:null};const l=Date.parse(i);return Number.isFinite(l)?{targetMs:l,staticText:null}:{targetMs:null,staticText:i}}function me(i){const t=Math.max(0,Math.ceil(i/1e3)),l=Math.floor(t/86400),d=Math.floor(t%86400/3600),h=Math.floor(t%3600/60),p=t%60,c=y=>String(y).padStart(2,"0");return l>0?`${l}d ${c(d)}h ${c(h)}m ${c(p)}s`:d>0?`${c(d)}h ${c(h)}m ${c(p)}s`:`${c(h)}m ${c(p)}s`}function ge({name:i="",cron:t="",description:l,enabled:d,defaultEnabled:h=!0,nextRun:p,timezone:c,agent:y,recentRuns:x=oe,onToggle:j,onRunNow:k,labels:D}){const s=o.useMemo(()=>X(re,D),[D]),u=Y(),[q,U]=o.useState(h),a=d??q,[A,T]=o.useState({base:0,now:0}),[E,F]=o.useState(!1),[N,g]=o.useState(null),{state:L,copy:W,message:O}=ee({resetKey:t}),[z,v]=o.useState(""),S=o.useRef(0),C=o.useRef(!1),m=x.at(-1),B=o.useRef(a);o.useEffect(()=>{const n=Date.now();T({base:n,now:n})},[p]);const{targetMs:b,staticText:G}=le(p,A.base),H=b===null?0:Math.max(0,b-A.now);o.useEffect(()=>{if(!a||b===null)return;const n=()=>{const M=Date.now();T(R=>({...R,now:M}))};n();const r=window.setInterval(n,1e3);return()=>window.clearInterval(r)},[a,b]),o.useEffect(()=>{B.current!==a&&(B.current=a,v(a?s.enabledAnnouncement(i):s.pausedAnnouncement(i)))},[a,s,i]),o.useEffect(()=>(C.current=!1,F(!1),g(null),v(""),()=>{S.current++}),[i,t,m==null?void 0:m.id,m==null?void 0:m.status,m==null?void 0:m.timeLabel,x.length]);const J=()=>{d===void 0&&U(!a),j==null||j(!a)},K=()=>{v(""),W(t)},V=async()=>{if(C.current||!k)return;const n=++S.current;C.current=!0,F(!0),v(s.triggeredAnnouncement(i));try{const r=k();if(!(r&&typeof r=="object"&&"then"in r)&&typeof r!="boolean")return;if(await r===!1)throw new Error("Run declined")}catch{n===S.current&&v(s.runFailed)}n===S.current&&(C.current=!1,F(!1))},I=L==="copied",Z=I?s.copiedCron:L==="failed"?s.copyFailed:s.copyCronAria(t),P={success:s.statusSuccess,failed:s.statusFailed,running:s.statusRunning,skipped:s.statusSkipped},Q=x[x.length-1],f=N!==null&&x[N]?x[N]:Q;return e.jsx(ie,{reducedMotion:"user",children:e.jsxs(w.div,{className:`mui-anim mui-sc ${a?"is-on":"is-paused"}`,initial:u?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:u?0:.22,ease:$},children:[e.jsx(se,{name:"ScheduleCard",css:pe}),e.jsx("span",{className:"mui-sc-sr",role:"status","aria-live":"polite",children:z||O(s.copiedCron,s.copyFailed)}),e.jsxs("div",{className:"mui-sc-head",children:[e.jsxs("div",{className:"mui-sc-title-group",children:[e.jsxs("div",{className:"mui-sc-title-row",children:[e.jsx("span",{className:"mui-sc-icon",children:e.jsx(ce,{})}),e.jsx("span",{className:"mui-sc-name",children:i}),y&&e.jsx("span",{className:"mui-sc-agent",children:y})]}),e.jsxs("div",{className:"mui-sc-cron-row",children:[t&&e.jsxs("button",{type:"button",className:`mui-sc-cron ${I?"copied":""}`,"aria-label":s.copyCronAria(t),title:Z,onClick:K,children:[e.jsx("code",{children:t}),I?e.jsx(te,{size:11}):e.jsx(ae,{size:11})]}),L==="failed"&&e.jsx("span",{className:"mui-sc-desc",children:s.copyFailed}),e.jsxs("span",{className:"mui-sc-desc",children:[l,c?` (${c})`:""]})]})]}),e.jsxs("div",{className:"mui-sc-toggle-wrap",children:[e.jsx("span",{className:`mui-sc-state ${a?"on":""}`,children:a?s.activeState:s.pausedState}),e.jsx("button",{type:"button",role:"switch",disabled:d!==void 0&&!j,"aria-checked":a,"aria-label":s.toggleAria(i),className:`mui-sc-switch ${a?"on":""}`,onClick:J,children:e.jsx(w.i,{"aria-hidden":"true",animate:{x:a?16:0},transition:u?{duration:0}:ue})})]})]}),(p!==void 0||k)&&e.jsxs("div",{className:"mui-sc-countdown-box",children:[e.jsxs("div",{className:"mui-sc-countdown-main",children:[p!==void 0&&e.jsx("span",{className:"mui-sc-micro",children:s.nextRunHeading}),e.jsx(ne,{mode:"wait",initial:!1,children:E?e.jsxs(w.div,{className:"mui-sc-timer running",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:$},children:[e.jsx("i",{className:"mui-sc-live-dot","aria-hidden":"true"}),e.jsx("span",{children:s.runningNow})]},"running"):a?e.jsx(w.div,{className:"mui-sc-timer",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:$},children:b===null||A.base===0?e.jsx("span",{children:G??""}):H>0?e.jsx("span",{className:"mui-sc-digits",children:me(H)}):e.jsx("span",{children:s.dueNow})},"active"):e.jsx(w.div,{className:"mui-sc-timer paused",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:$},children:s.pausedCountdown},"paused")})]}),k&&e.jsxs("button",{type:"button",className:"mui-sc-run-btn",disabled:E,onClick:V,children:[e.jsx(de,{}),e.jsx("span",{children:E?s.runningBtn:s.runNow})]})]}),z===s.runFailed&&e.jsx("div",{className:"mui-sc-countdown-box",children:z}),x.length>0&&e.jsxs("div",{className:"mui-sc-foot",onMouseLeave:()=>g(null),children:[e.jsx("span",{className:"mui-sc-micro",children:s.recentRunsHeading}),e.jsx("div",{className:"mui-sc-dots",role:"group","aria-label":s.recentRunsHeading,children:x.map((n,r)=>{const M=P[n.status],R=N===r;return e.jsx("button",{type:"button",className:`mui-sc-dot-btn ${n.status} ${R?"selected":""}`,"aria-label":s.runDotAria(M,n.timeLabel,n.detail),onMouseEnter:()=>g(r),onFocus:()=>g(r),onBlur:()=>g(null),onClick:()=>g(r),children:e.jsx("i",{className:`mui-sc-dot ${n.status}`,"aria-hidden":"true"})},n.id??r)})}),f&&e.jsxs("span",{className:"mui-sc-last",children:[e.jsx("span",{className:`mui-sc-last-status ${f.status}`,children:P[f.status]}),f.timeLabel&&e.jsxs("span",{children:["· ",f.timeLabel]}),f.detail&&e.jsxs("span",{className:"detail",children:["· ",f.detail]})]})]})]})})}const pe=`
.mui-sc,.mui-sc *{box-sizing:border-box}
.mui-sc{
  container:mui-sc / inline-size;
  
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
.mui-sc-name{font-size:14px;font-weight:var(--mui-weight-medium);color:var(--mui-text);min-width:0;overflow-wrap:anywhere}
.mui-sc-agent{
  padding:1px 7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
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
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-sc-state.on{color:var(--mui-green-text);font-weight:var(--mui-weight-medium)}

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
  font-weight:var(--mui-weight-medium);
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
  font-weight:var(--mui-weight-strong);
  color:var(--mui-text);
}
.mui-sc-digits{
  font:var(--mui-weight-strong) 15px/1.3 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  letter-spacing:-.01em;
}
.mui-sc-timer.paused{
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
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
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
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
.mui-sc-last-status{font-weight:var(--mui-weight-medium)}
.mui-sc-last-status.success{color:var(--mui-green-text)}
.mui-sc-last-status.failed{color:var(--mui-red)}
.mui-sc-last-status.running{color:var(--mui-blue)}
.mui-sc-last-status.skipped{color:var(--mui-muted)}

.mui-sc-cron:focus-visible,
.mui-sc-switch:focus-visible,
.mui-sc-run-btn:focus-visible,
.mui-sc-dot-btn:focus-visible{
  outline:2px solid var(--mui-focus);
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
