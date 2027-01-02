import{r as o,d as Y,e as ee,u as ie,f as se,c as te,j as e,M as ae,m as w,g as U,C as ne,h as re,k as oe,o as ue,q as ce,A as de}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const le={...ee,activeState:"Active",pausedState:"Paused",toggleAria:i=>`Toggle schedule: ${i}`,copyCronAria:i=>`Copy cron expression ${i}`,copiedCron:"Copied",copyFailed:"Copy failed",runFailed:"Run failed",nextRunHeading:"Next run in",pausedCountdown:"Schedule paused — automatic runs suspended",runningNow:"Waiting for confirmation…",dueNow:"Starting momentarily…",recentRunsHeading:"Recent runs",runNow:"Run now",runningBtn:"Pending…",justNowLabel:"Just now",manualDoneDetail:"1.2s · Manual run completed",statusSuccess:"Succeeded",statusFailed:"Failed",statusRunning:"Running",statusSkipped:"Skipped",runDotAria:(i,t,l)=>[t,i,l].filter(Boolean).join(" · "),enabledAnnouncement:i=>`Enabled schedule: ${i}`,pausedAnnouncement:i=>`Paused schedule: ${i}`,triggeredAnnouncement:i=>`Requested an immediate run for ${i}`},me=[],A=U.ease.out,pe=U.spring.snappy,xe=()=>e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("circle",{cx:"12",cy:"12",r:"9"}),e.jsx("path",{d:"M12 7v5l3.2 2"})]}),fe=()=>e.jsx("svg",{width:"11",height:"11",viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:e.jsx("path",{d:"M6.5 4.8a1.2 1.2 0 0 1 1.8-1l11.2 7.2a1.2 1.2 0 0 1 0 2L8.3 20.2a1.2 1.2 0 0 1-1.8-1V4.8Z"})});function ge(i,t){if(i===void 0)return{targetMs:null,staticText:null};if(i instanceof Date){const c=i.getTime();return Number.isFinite(c)?{targetMs:c,staticText:null}:{targetMs:null,staticText:null}}if(typeof i=="number")return!Number.isFinite(i)||i<=0?{targetMs:t,staticText:null}:i>1e11?{targetMs:i,staticText:null}:{targetMs:t+i*1e3,staticText:null};const l=Date.parse(i);return Number.isFinite(l)?{targetMs:l,staticText:null}:{targetMs:null,staticText:i}}function he(i){const t=Math.max(0,Math.ceil(i/1e3)),l=Math.floor(t/86400),c=Math.floor(t%86400/3600),h=Math.floor(t%3600/60),p=t%60,d=y=>String(y).padStart(2,"0");return l>0?`${l}d ${d(c)}h ${d(h)}m ${d(p)}s`:c>0?`${d(c)}h ${d(h)}m ${d(p)}s`:`${d(h)}m ${d(p)}s`}function ye({name:i="",cron:t="",description:l,enabled:c,defaultEnabled:h=!0,nextRun:p,timezone:d,agent:y,recentRuns:x=me,onToggle:j,onRunNow:k,labels:T}){const s=o.useMemo(()=>Y(le,T),[T]),u=ie(),[W,B]=o.useState(h),a=c??W,[E,H]=o.useState({base:0,now:0}),[L,F]=o.useState(!1),[N,g]=o.useState(null),{state:z,copy:O,message:G}=se({resetKey:t}),[I,v]=o.useState(""),S=o.useRef(0),C=o.useRef(!1),m=x.at(-1),q=o.useRef(a);o.useEffect(()=>{const n=Date.now();H({base:n,now:n})},[p]);const{targetMs:b,staticText:J}=ge(p,E.base),P=b===null?0:Math.max(0,b-E.now);o.useEffect(()=>{if(!a||b===null)return;const n=()=>{const $=Date.now();H(D=>({...D,now:$}))};n();const r=window.setInterval(n,1e3);return()=>window.clearInterval(r)},[a,b]),o.useEffect(()=>{q.current!==a&&(q.current=a,v(a?s.enabledAnnouncement(i):s.pausedAnnouncement(i)))},[a,s,i]),o.useEffect(()=>(C.current=!1,F(!1),g(null),v(""),()=>{S.current++}),[i,t,m==null?void 0:m.id,m==null?void 0:m.status,m==null?void 0:m.timeLabel,x.length]);const M=te({of:i}),K=()=>{M.busy||(c===void 0&&B(!a),M.run(()=>j==null?void 0:j(!a),void 0,()=>{c===void 0&&B(a)}))},V=()=>{v(""),O(t)},Z=async()=>{if(C.current||!k)return;const n=++S.current;C.current=!0,F(!0),v(s.triggeredAnnouncement(i));try{const r=k();if(!(r&&typeof r=="object"&&"then"in r)&&typeof r!="boolean")return;if(await r===!1)throw new Error("Run declined")}catch{n===S.current&&v(s.runFailed)}n===S.current&&(C.current=!1,F(!1))},R=z==="copied",Q=R?s.copiedCron:z==="failed"?s.copyFailed:s.copyCronAria(t),_={success:s.statusSuccess,failed:s.statusFailed,running:s.statusRunning,skipped:s.statusSkipped},X=x[x.length-1],f=N!==null&&x[N]?x[N]:X;return e.jsx(ae,{reducedMotion:"user",children:e.jsxs(w.div,{className:`mui-anim mui-sc ${a?"is-on":"is-paused"}`,initial:u?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:u?0:.22,ease:A},children:[e.jsx(ne,{name:"ScheduleCard",css:ve}),e.jsx("span",{className:"mui-sc-sr",role:"status","aria-live":"polite",children:I||G(s.copiedCron,s.copyFailed)}),e.jsxs("div",{className:"mui-sc-head",children:[e.jsxs("div",{className:"mui-sc-title-group",children:[e.jsxs("div",{className:"mui-sc-title-row",children:[e.jsx("span",{className:"mui-sc-icon",children:e.jsx(xe,{})}),e.jsx("span",{className:"mui-sc-name",children:i}),y&&e.jsx("span",{className:"mui-sc-agent",children:y})]}),e.jsxs("div",{className:"mui-sc-cron-row",children:[t&&e.jsxs("button",{type:"button",className:`mui-sc-cron ${R?"copied":""}`,"aria-label":s.copyCronAria(t),title:Q,onClick:V,children:[e.jsx("code",{children:t}),R?e.jsx(re,{size:11}):e.jsx(oe,{size:11})]}),z==="failed"&&e.jsx("span",{className:"mui-sc-desc",children:s.copyFailed}),e.jsxs("span",{className:"mui-sc-desc",children:[l,d?` (${d})`:""]})]})]}),e.jsxs("div",{className:"mui-sc-toggle-wrap",children:[e.jsx("span",{className:`mui-sc-state ${a?"on":""}`,children:a?s.activeState:s.pausedState}),e.jsx("button",{type:"button",role:"switch",disabled:c!==void 0&&!j,"aria-checked":a,...ue(M.state),"aria-label":s.toggleAria(i),className:`mui-sc-switch ${a?"on":""}`,onClick:K,children:e.jsx(w.i,{"aria-hidden":"true",animate:{x:a?16:0},transition:u?{duration:0}:pe})})]})]}),e.jsx(ce,{state:M.state,labels:s}),(p!==void 0||k)&&e.jsxs("div",{className:"mui-sc-countdown-box",children:[e.jsxs("div",{className:"mui-sc-countdown-main",children:[p!==void 0&&e.jsx("span",{className:"mui-sc-micro",children:s.nextRunHeading}),e.jsx(de,{mode:"wait",initial:!1,children:L?e.jsxs(w.div,{className:"mui-sc-timer running",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:A},children:[e.jsx("i",{className:"mui-sc-live-dot","aria-hidden":"true"}),e.jsx("span",{children:s.runningNow})]},"running"):a?e.jsx(w.div,{className:"mui-sc-timer",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:A},children:b===null||E.base===0?e.jsx("span",{children:J??""}):P>0?e.jsx("span",{className:"mui-sc-digits",children:he(P)}):e.jsx("span",{children:s.dueNow})},"active"):e.jsx(w.div,{className:"mui-sc-timer paused",initial:u?{opacity:0}:{opacity:0,y:3},animate:{opacity:1,y:0},exit:u?{opacity:0}:{opacity:0,y:-3},transition:{duration:u?0:.16,ease:A},children:s.pausedCountdown},"paused")})]}),k&&e.jsxs("button",{type:"button",className:"mui-sc-run-btn",disabled:L,onClick:Z,children:[e.jsx(fe,{}),e.jsx("span",{children:L?s.runningBtn:s.runNow})]})]}),I===s.runFailed&&e.jsx("div",{className:"mui-sc-countdown-box",children:I}),x.length>0&&e.jsxs("div",{className:"mui-sc-foot",onMouseLeave:()=>g(null),children:[e.jsx("span",{className:"mui-sc-micro",children:s.recentRunsHeading}),e.jsx("div",{className:"mui-sc-dots",role:"group","aria-label":s.recentRunsHeading,children:x.map((n,r)=>{const $=_[n.status],D=N===r;return e.jsx("button",{type:"button",className:`mui-sc-dot-btn ${n.status} ${D?"selected":""}`,"aria-label":s.runDotAria($,n.timeLabel,n.detail),onMouseEnter:()=>g(r),onFocus:()=>g(r),onBlur:()=>g(null),onClick:()=>g(r),children:e.jsx("i",{className:`mui-sc-dot ${n.status}`,"aria-hidden":"true"})},n.id??r)})}),f&&e.jsxs("span",{className:"mui-sc-last",children:[e.jsx("span",{className:`mui-sc-last-status ${f.status}`,children:_[f.status]}),f.timeLabel&&e.jsxs("span",{children:["· ",f.timeLabel]}),f.detail&&e.jsxs("span",{className:"detail",children:["· ",f.detail]})]})]})]})})}const ve=`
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
`;export{ye as ScheduleCard};
