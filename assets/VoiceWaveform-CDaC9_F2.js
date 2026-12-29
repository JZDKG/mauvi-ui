import{r as i,a as ge,u as ye,j as e,M as je,m as ae,C as ke,d as Me,b as Ae,A as Ne}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const Se={statusRecording:"Recording",statusPaused:"Paused",statusReady:"Transcribed",statusReplaying:"Replaying",startAria:"Start voice recording",stopAria:"Stop voice recording",pause:"Pause",resume:"Resume",stop:"Stop",replay:"Replay",clear:"Clear",waveformAria:"Live audio input waveform",transcriptHeading:"Live Transcript",interimBadge:"Interim",emptyHint:"Press the microphone button to dictate a prompt…",listeningHint:"Listening for speech…",startedAnnouncement:"Voice recording started",pausedAnnouncement:"Voice recording paused",stoppedAnnouncement:"Voice recording stopped",replayingAnnouncement:"Replaying voice transcript",clearedAnnouncement:"Cleared voice transcript"},Re=[.22,1,.36,1],Ie=()=>e.jsxs("svg",{width:"15",height:"15",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"9",y:"2",width:"6",height:"12",rx:"3"}),e.jsx("path",{d:"M5 10a7 7 0 0 0 14 0M12 17v4M8.5 21h7"})]}),ze=()=>e.jsx("svg",{width:"11",height:"11",viewBox:"0 0 16 16",fill:"currentColor","aria-hidden":"true",children:e.jsx("rect",{x:"2.5",y:"2.5",width:"11",height:"11",rx:"2.4"})});function Ee(s){return s.match(/[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?[^\sA-Za-z0-9\u4e00-\u9fff]*|\s+|[\u4e00-\u9fff][\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f,.!?]?|./gu)??[]}function Ce(s){const j=Number.isFinite(s)?Math.max(0,Math.floor(s)):0,u=String(Math.floor(j/60)).padStart(2,"0"),w=String(j%60).padStart(2,"0");return`${u}:${w}`}function U(s,j,u){if(!u)return .16;const w=j>1?s/(j-1):.5,V=Math.sin(w*Math.PI),z=.55+.45*Math.sin(s*1.35+.8);return Math.min(1,Math.max(.18,.2+V*z*.72))}function $e({recording:s,defaultRecording:j=!1,transcript:u="",interimTranscript:w,barCount:V=42,durationSec:z,onToggle:x,onClear:_,onReplay:q,onTranscriptChange:D,labels:G}){const t=i.useMemo(()=>ge(Se,G),[G]),o=ye(),p=Math.min(48,Math.max(12,Math.round(V))),E=i.useMemo(()=>Ee(u),[u]),a=i.useMemo(()=>{const n=[];return E.forEach((c,m)=>{c.trim().length>0&&n.push(m)}),n},[E]),b=s!==void 0,[h,A]=i.useState(s??j),[N,S]=i.useState(!1),[r,R]=i.useState(!1),[$,C]=i.useState(!1),[K,H]=i.useState(0),re=r?K:z??K,[f,k]=i.useState(()=>o||!(s??j)?a.length:0),[ne,M]=i.useState(""),Y=i.useRef([]),T=i.useRef([]),O=i.useRef(!1),W=i.useRef(D);W.current=D;const P=i.useRef(x);P.current=x,i.useEffect(()=>{s!==void 0&&(A(s),s&&(S(!1),R(!1),C(!1)))},[s]);const X=i.useRef(u);i.useEffect(()=>{X.current!==u&&(X.current=u,C(!1),k(o||!h&&!r?a.length:0))},[u,a.length,o,h,r]);const d=h&&!N||r;O.current=d,i.useEffect(()=>{if(T.current.length!==p&&(T.current=Array.from({length:p},(v,l)=>U(l,p,!1))),o){for(let v=0;v<p;v++){const l=Y.current[v];if(l){const g=U(v,p,d);l.style.transform=`scaleY(${g.toFixed(3)})`}}return}let n=0,c=performance.now();const m=v=>{const l=(v-c)/1e3,g=O.current;let B=!1;const de=.58+.42*Math.sin(l*4.6)*Math.cos(l*1.9);for(let y=0;y<p;y++){const ve=p>1?y/(p-1):.5,pe=Math.sin(ve*Math.PI);let ee=.14;if(g){const xe=Math.sin(l*8.4+y*.62),he=Math.cos(l*13.1-y*.85),we=Math.sin(l*5.2+y*1.15),be=(xe*.45+he*.35+we*.2)*.5+.5;ee=.15+(.14+.82*pe)*be*de}const ie=T.current[y]??.14,fe=g?.24:.14,Z=ie+(ee-ie)*fe;T.current[y]=Z,!g&&Math.abs(Z-.14)>.006&&(B=!0);const te=Y.current[y];te&&(te.style.transform=`scaleY(${Math.min(1,Math.max(.12,Z)).toFixed(3)})`)}(g||B)&&(n=window.requestAnimationFrame(m))};return n=window.requestAnimationFrame(m),()=>window.cancelAnimationFrame(n)},[d,o,p]),i.useEffect(()=>{if(!d||!r&&z!==void 0)return;const n=window.setInterval(()=>{H(c=>c+1)},1e3);return()=>window.clearInterval(n)},[d,r,z]),i.useEffect(()=>{if(!d||!r&&w!==void 0)return;if(o&&f!==a.length){k(a.length);return}if(f>=a.length){const m=window.setTimeout(()=>{var v;r?(R(!1),M("")):b||(A(!1),(v=P.current)==null||v.call(P,!1))},420);return()=>window.clearTimeout(m)}const c=window.setTimeout(()=>{k(m=>Math.min(a.length,m+1))},155);return()=>window.clearTimeout(c)},[d,f,a.length,o,w,r,b,u]);const{finalText:F,interimText:I}=i.useMemo(()=>{if($)return{finalText:"",interimText:""};if(!r&&w!==void 0)return{finalText:u,interimText:w};if(a.length===0||f<=0)return{finalText:"",interimText:""};const n=d&&f<a.length,c=n?Math.min(3,f):0,m=f-c,v=a[Math.min(f,a.length)-1],l=m>0?a[m-1]+1:0,g=E.slice(0,l).join(""),B=E.slice(l,v+1).join("");return n?{finalText:g,interimText:B}:{finalText:g+B,interimText:""}},[$,w,u,a,f,d,E,r]);i.useEffect(()=>{var n;(n=W.current)==null||n.call(W,F,I)},[F,I]);const se=i.useCallback(()=>{C(!1),R(!1),S(!1),H(0),k(o?a.length:0),b||A(!0),M(t.startedAnnouncement),x==null||x(!0)},[o,a.length,b,t.startedAnnouncement,x]),J=i.useCallback(()=>{if(R(!1),S(!1),r){M(""),k(a.length);return}!$&&f===0&&!b&&k(a.length),b||A(!1),M(t.stoppedAnnouncement),x==null||x(!1)},[$,f,b,a.length,t.stoppedAnnouncement,x,r]),oe=()=>{h||r?J():se()},ue=()=>{S(!N),M(N?t.startedAnnouncement:t.pausedAnnouncement)},ce=()=>{C(!1),S(!1),b||A(!1),H(0),k(o?a.length:0),R(!o),M(o?"":t.replayingAnnouncement),q==null||q()},me=()=>{R(!1),S(!1),b||A(!1),C(!0),k(0),H(0),M(t.clearedAnnouncement),_==null||_()},Q=F.length>0||I.length>0,L=r?"replay":h?N?"paused":"rec":"ready",le=L==="rec"?t.statusRecording:L==="paused"?t.statusPaused:L==="replay"?t.statusReplaying:t.statusReady;return e.jsx(je,{reducedMotion:"user",children:e.jsxs(ae.div,{className:`mui-anim mui-vw state-${L}`,initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:o?0:.22,ease:Re},children:[e.jsx(ke,{name:"VoiceWaveform",css:Fe}),e.jsx("span",{className:"mui-vw-sr",role:"status","aria-live":"polite",children:ne}),e.jsxs("div",{className:"mui-vw-bar",children:[e.jsxs("button",{type:"button",className:`mui-vw-mic ${h||r?"is-live":""}`,"aria-label":h||r?t.stopAria:t.startAria,onClick:oe,children:[h&&!N&&e.jsx("i",{className:"mui-vw-mic-pulse","aria-hidden":"true"}),e.jsx("span",{className:"mui-vw-mic-glyph",children:h||r?e.jsx(ze,{}):e.jsx(Ie,{})})]}),e.jsxs("div",{className:"mui-vw-wave-wrap",children:[e.jsxs("div",{className:"mui-vw-meta-row",children:[e.jsxs("span",{className:`mui-vw-badge ${L}`,children:[e.jsx("i",{className:"mui-vw-dot","aria-hidden":"true"}),le]}),e.jsx("span",{className:"mui-vw-timer",children:Ce(re)})]}),e.jsx("div",{className:"mui-vw-bars",role:"img","aria-label":t.waveformAria,children:Array.from({length:p},(n,c)=>e.jsx("span",{ref:m=>{Y.current[c]=m},className:"mui-vw-col",style:{transform:`scaleY(${U(c,p,d).toFixed(3)})`},"aria-hidden":"true"},c))})]}),e.jsx("div",{className:"mui-vw-controls",children:h?e.jsxs(e.Fragment,{children:[e.jsx("button",{type:"button",className:"mui-vw-btn",onClick:ue,children:N?t.resume:t.pause}),e.jsx("button",{type:"button",className:"mui-vw-btn primary",onClick:J,children:t.stop})]}):e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-vw-btn",disabled:!u||r,onClick:ce,children:[e.jsx(Me,{size:12}),e.jsx("span",{children:t.replay})]}),Q&&e.jsxs("button",{type:"button",className:"mui-vw-btn ghost",onClick:me,children:[e.jsx(Ae,{size:12}),e.jsx("span",{children:t.clear})]})]})})]}),e.jsxs("div",{className:"mui-vw-transcript",children:[e.jsxs("div",{className:"mui-vw-transcript-head",children:[e.jsx("span",{className:"mui-vw-micro",children:t.transcriptHeading}),e.jsx(Ne,{children:I.length>0&&e.jsx(ae.span,{className:"mui-vw-interim-tag",initial:o?!1:{opacity:0},animate:{opacity:1},exit:{opacity:0},transition:{duration:.15},children:t.interimBadge},"interim-pill")})]}),e.jsx("div",{className:"mui-vw-text-box","aria-live":"off",children:Q?e.jsxs("p",{className:"mui-vw-text",children:[F&&e.jsx("span",{className:"mui-vw-final",children:F}),I&&e.jsx("span",{className:"mui-vw-interim",children:I}),d&&e.jsx("i",{className:"mui-vw-caret","aria-hidden":"true"})]}):e.jsx("p",{className:"mui-vw-placeholder",children:d?t.listeningHint:t.emptyHint})})]})]})})}const Fe=`
.mui-vw,.mui-vw *{box-sizing:border-box}
.mui-vw{
  container:mui-vw / inline-size;
  --mui-vw-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-vw{--mui-vw-amber-text:var(--mui-amber)}
.mui-vw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-vw-bar{
  display:flex;
  align-items:center;
  gap:12px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}

.mui-vw-mic{
  position:relative;
  flex:none;
  width:38px;
  height:38px;
  padding:0;
  border-radius:50%;
  border:1px solid var(--mui-border-strong);
  background:var(--mui-bg);
  color:var(--mui-text);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  transition:background-color .16s ease-out,border-color .16s ease-out,color .16s ease-out,transform .14s ease-out;
}
.mui-vw-mic:hover{background:var(--mui-surface-2)}
.mui-vw-mic:active{transform:scale(.95)}
.mui-vw-mic.is-live{
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 42%,var(--mui-border));
  color:var(--mui-red);
}
.mui-vw-mic-glyph{position:relative;z-index:1;display:inline-flex}
.mui-vw-mic-pulse{
  position:absolute;
  inset:-4px;
  border-radius:50%;
  border:1.5px solid var(--mui-red);
  opacity:0;
  pointer-events:none;
}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-mic-pulse{animation:mui-vw-ring 1.6s cubic-bezier(.22,1,.36,1) infinite}
}
@keyframes mui-vw-ring{
  0%{transform:scale(.88);opacity:.55}
  100%{transform:scale(1.22);opacity:0}
}

.mui-vw-wave-wrap{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-vw-meta-row{
  display:flex;
  align-items:center;
  gap:8px;
}
.mui-vw-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:20px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:600;
}
.mui-vw-dot{width:6px;height:6px;border-radius:50%;display:inline-block}
.mui-vw-badge.rec{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vw-badge.rec .mui-vw-dot{background:var(--mui-red)}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-badge.rec .mui-vw-dot{animation:mui-vw-blink 1.2s ease-in-out infinite}
}
@keyframes mui-vw-blink{0%,100%{opacity:1}50%{opacity:.32}}

.mui-vw-badge.paused{background:var(--mui-amber-soft);color:var(--mui-vw-amber-text)}
.mui-vw-badge.paused .mui-vw-dot{background:var(--mui-amber)}
.mui-vw-badge.replay{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vw-badge.replay .mui-vw-dot{background:var(--mui-blue)}
.mui-vw-badge.ready{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vw-badge.ready .mui-vw-dot{background:var(--mui-green)}

.mui-vw-timer{
  font:600 12px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}

.mui-vw-bars{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:min(3px,1%);
  width:100%;
  height:26px;
}
.mui-vw-col{
  flex:1;
  min-width:1px;
  max-width:5px;
  height:100%;
  border-radius:99px;
  background:var(--mui-border-strong);
  transform-origin:50% 50%;
  will-change:transform;
  transition:background-color .18s ease-out;
}
.mui-vw.state-rec .mui-vw-col,
.mui-vw.state-replay .mui-vw-col{
  background:var(--mui-blue);
}
.mui-vw.state-paused .mui-vw-col{
  background:var(--mui-amber);
}

.mui-vw-controls{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-vw-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out,transform .14s ease-out;
}
.mui-vw-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-vw-btn:active:not(:disabled){transform:scale(.97)}
.mui-vw-btn:disabled{opacity:.4;cursor:not-allowed}
.mui-vw-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-vw-btn.primary:hover:not(:disabled){opacity:.9;background:var(--mui-primary)}
.mui-vw-btn.ghost{color:var(--mui-muted)}
.mui-vw-btn.ghost:hover:not(:disabled){color:var(--mui-text)}

.mui-vw-transcript{padding:12px 16px 15px}
.mui-vw-transcript-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  min-height:18px;
  margin-bottom:6px;
}
.mui-vw-micro{
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-vw-interim-tag{
  font-size:10.5px;
  font-weight:600;
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-vw-text-box{min-height:44px}
.mui-vw-text{margin:0;font-size:13.5px;line-height:1.62;overflow-wrap:anywhere}
.mui-vw-final{color:var(--mui-text)}
.mui-vw-interim{
  color:var(--mui-muted);
  border-bottom:1px dashed var(--mui-border-strong);
}
.mui-vw-caret{
  display:inline-block;
  width:1.5px;
  height:14px;
  margin-left:3px;
  vertical-align:-2px;
  background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-caret{animation:mui-vw-blink .95s steps(2,start) infinite}
}
.mui-vw-placeholder{margin:0;font-size:13px;color:var(--mui-faint)}

.mui-vw-mic:focus-visible,
.mui-vw-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@container mui-vw (max-width:480px){
  .mui-vw-bar{flex-wrap:wrap}
  .mui-vw-controls{width:100%;justify-content:flex-end}
}
@media (prefers-reduced-motion: reduce){
  .mui-vw-mic:active,.mui-vw-btn:active:not(:disabled){transform:none}
}
`;export{$e as VoiceWaveform};
