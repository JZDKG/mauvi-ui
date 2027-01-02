import{r as n,j as e,c as $e,u as Re,v as me,M as ze,m as de,e as Ee,C as Te,i as pe,x as Ie,f as ce,A as Le}from"./index-DIXEUjx5.js";import"./react-XC8JrA8A.js";const Be={empty:"No browser steps",secureUrlAria:a=>`Secure page URL: ${a}`,reloadAria:"Reload preview and replay actions",replay:"Replay",replayAria:"Replay cursor sequence",playingBadge:"Live",doneBadge:"Done",viewportAria:a=>`Agent browser viewport: ${a}`,stepCounter:(a,m)=>`Step ${a}/${m}`,thumbnailsAria:"Captured step snapshots",thumbnailStepAria:(a,m)=>`#${a} ${m}`,cursorAgentBadge:"Agent",skeletonBrand:"Console",skeletonNavOverview:"Endpoints",skeletonNavEvents:"Deliveries",skeletonNavLogs:"Alerts",skeletonSearchPlaceholder:"Filter endpoints…",skeletonCard1Title:"billing.invoice.paid",skeletonCard1Meta:"99.8% · 142 ms avg",skeletonCard2Title:"Exponential backoff",skeletonCard2Meta:"5 retries · 30s timeout",skeletonPrimaryBtn:"Save policy",skeletonPrimaryDone:"Saved",replayingAnnouncement:"Replaying browser cursor sequence",stepSelectedAnnouncement:(a,m)=>`Selected step ${a}: ${m}`,completedAnnouncement:a=>`Completed ${a} browser steps`},Ce=[],K=Ee.ease.out,De=()=>e.jsxs("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("rect",{x:"4",y:"11",width:"16",height:"10",rx:"2.5"}),e.jsx("path",{d:"M8 11V7a4 4 0 0 1 8 0v4"})]}),Oe=()=>e.jsx("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none","aria-hidden":"true",className:"mui-bp-cursor-svg",children:e.jsx("path",{d:"M4.2 3.4 19.6 10.6c.9.4.8 1.7-.1 2l-6.1 1.9-2.4 5.9c-.4.9-1.7.9-2-.1L4.2 3.4Z",fill:"var(--mui-blue)",stroke:"#ffffff",strokeWidth:"1.6",strokeLinejoin:"round"})});function A(a){return Number.isFinite(a)?Math.min(96,Math.max(4,a)):50}function S(a){return a.targetId?a.targetId:a.y<25?"search":a.y>76?"submit":a.x<50?"card-1":"card-2"}function Fe(a){const m=a.replace(/^https?:\/\//i,""),s=m.indexOf("/");return s<0?{host:m,rest:""}:{host:m.slice(0,s),rest:m.slice(s)}}function We(a){const m=n.useMemo(()=>JSON.stringify(a.steps),[a.steps]);return e.jsx(Se,{...a},m)}function Se({url:a="",title:m=a,steps:s=Ce,autoPlay:P=!0,activeStep:p,onStepChange:b,onReplay:T,labels:J}){var te,oe;const t=n.useMemo(()=>$e(Be,J),[J]),c=Re(),l=Math.max(0,s.length-1),$=s.length>0,be=p!==void 0?Math.min(l,Math.max(0,p)):c||!P?l:0,[I,j]=n.useState(be),[f,k]=n.useState($&&!c&&P&&p===void 0),[X,Z]=n.useState(0),[xe,L]=n.useState(""),[he,ge]=n.useState(0),U=n.useRef(null),N=n.useRef(null),G=n.useRef([]),B=n.useRef([]),R=n.useRef(null),C=n.useRef(b);C.current=b;const Q=n.useRef(t);Q.current=t;const x=n.useCallback(()=>{B.current.forEach(i=>window.clearTimeout(i)),B.current=[],R.current&&(R.current.stop(),R.current=null)},[]),z=n.useCallback((i,r)=>{const o=U.current,u=o?o.clientWidth:480,y=o?o.clientHeight:224;return{x:A(i)/100*u,y:A(r)/100*y}},[]),h=n.useCallback(i=>{const r=s[Math.min(l,Math.max(0,i))];if(!r||!N.current)return;const{x:o,y:u}=z(r.x,r.y);N.current.style.transform=`translate3d(${o}px, ${u}px, 0) scale(1)`},[s,l,z]);n.useEffect(()=>{if(p===void 0)return;const i=Math.min(l,Math.max(0,p));x(),k(!1),j(i),h(i)},[p,l,x,h]),n.useEffect(()=>{const i=U.current;if(!i||typeof ResizeObserver>"u")return;const r=new ResizeObserver(()=>{f||h(I)});return r.observe(i),()=>r.disconnect()},[f,I,h]),n.useEffect(()=>{if(x(),c){const M=p!==void 0?Math.min(l,Math.max(0,p)):l;k(!1),j(M),h(M);return}if(!f){h(I);return}const i=N.current;if(!i||s.length===0){k(!1);return}const r=[],o=[],u=[],y=[],D=Math.max(650,s.length*820),ne=z(Math.max(12,s[0].x-16),Math.min(88,s[0].y+18));r.push(ne.x),o.push(ne.y),u.push(1),y.push(0),s.forEach((M,O)=>{const v=z(M.x,M.y),_=O/s.length,ue=_+.46/s.length,le=_+.62/s.length,we=_+.82/s.length,ye=(O+.96)/s.length;r.push(v.x,v.x,v.x,v.x),o.push(v.y,v.y,v.y,v.y),u.push(1,.86,1,1),y.push(Number(ue.toFixed(4)),Number(le.toFixed(4)),Number(we.toFixed(4)),Number(Math.min(1,ye).toFixed(4)));const je=Math.round(ue*D),Ne=Math.round(le*D),Me=window.setTimeout(()=>{var F;j(O),(F=C.current)==null||F.call(C,O,M)},je),Ae=window.setTimeout(()=>{Z(F=>F+1)},Ne);B.current.push(Me,Ae)}),R.current=me(i,{x:r,y:o,scale:u},{duration:D/1e3,times:y,ease:"easeInOut"});const ke=window.setTimeout(()=>{k(!1),L(Q.current.completedAnnouncement(s.length))},D+40);return B.current.push(ke),()=>x()},[he,c]),n.useEffect(()=>()=>x(),[x]);const Y=i=>{const r=Math.min(l,Math.max(0,i)),o=s[r];if(!o)return;if(p!==void 0){b==null||b(r,o);return}if(x(),k(!1),j(r),L(t.stepSelectedAnnouncement(r+1,o.label)),b==null||b(r,o),c||!N.current){h(r);return}const u=z(o.x,o.y);Z(y=>y+1),R.current=me(N.current,{x:u.x,y:u.y,scale:[1,.88,1]},{duration:.26,ease:K})},ee=()=>{if(T==null||T(),p===void 0){if(c){x(),k(!1),j(l),h(l),L(t.completedAnnouncement(s.length));return}j(0),k(!0),L(t.replayingAnnouncement),ge(i=>i+1)}},ve=(i,r)=>{var u;let o=r;if(i.key==="ArrowRight")o=Math.min(l,r+1);else if(i.key==="ArrowLeft")o=Math.max(0,r-1);else if(i.key==="Home")o=0;else if(i.key==="End")o=l;else return;i.preventDefault(),(u=G.current[o])==null||u.focus(),Y(o)},ie=p??I,g=Number.isFinite(ie)?Math.min(l,Math.max(0,Math.floor(ie))):0,d=s[g]??s[0],E=d?S(d):void 0,w=((te=s.slice(0,g+1).reverse().find(i=>i.url))==null?void 0:te.url)??a,q=/^https:\/\//i.test(w),{host:fe,rest:V}=Fe(w),re=$&&(p===void 0||T!==void 0),ae=((oe=s.slice(0,g+1).reverse().find(i=>S(i)==="search"&&i.value))==null?void 0:oe.value)??"",H=s.slice(0,g+1).some(i=>S(i)==="card-1"),se=s.slice(0,g+1).some(i=>S(i)==="card-2"),W=!f&&g===l&&E==="submit";return e.jsx(ze,{reducedMotion:"user",children:e.jsxs(de.div,{className:"mui-anim mui-bp",initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:K},children:[e.jsx(Te,{name:"BrowserPreview",css:Ue}),e.jsx("span",{className:"mui-bp-sr",role:"status","aria-live":"polite",children:xe}),e.jsxs("div",{className:"mui-bp-chrome",children:[e.jsxs("div",{className:"mui-bp-dots","aria-hidden":"true",children:[e.jsx("i",{className:"mui-bp-dot red"}),e.jsx("i",{className:"mui-bp-dot amber"}),e.jsx("i",{className:"mui-bp-dot green"})]}),e.jsxs("div",{className:"mui-bp-omnibox",role:"group","aria-label":q?t.secureUrlAria(w):w||void 0,title:w,children:[q&&e.jsx("span",{className:"mui-bp-lock",children:e.jsx(De,{})}),e.jsxs("span",{className:"mui-bp-url",children:[e.jsx("span",{className:"mui-bp-url-host",children:q?fe:w.slice(0,w.length-V.length)}),V&&e.jsx("span",{className:"mui-bp-url-path",children:V})]}),e.jsx("button",{type:"button",className:"mui-bp-reload",disabled:!re,"aria-label":t.reloadAria,onClick:ee,children:e.jsx(pe,{size:12,className:f?"is-spinning":void 0})})]}),$&&e.jsxs("div",{className:"mui-bp-chrome-right",children:[e.jsxs("span",{className:`mui-bp-status ${f?"live":"done"}`,children:[e.jsx("i",{className:"mui-bp-status-dot","aria-hidden":"true"}),f?t.playingBadge:t.doneBadge]}),e.jsxs("button",{type:"button",className:"mui-bp-replay",disabled:!re,"aria-label":t.replayAria,onClick:ee,children:[e.jsx(pe,{size:12}),e.jsx("span",{children:t.replay})]})]})]}),!$&&e.jsx("div",{className:"mui-bp-caption",role:"status",children:t.empty}),$&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{ref:U,className:"mui-bp-stage",role:"img","aria-label":t.viewportAria(m),children:[e.jsxs("div",{className:"mui-bp-sk-nav","aria-hidden":"true",children:[e.jsxs("span",{className:"mui-bp-sk-brand",children:[e.jsx("i",{className:"mui-bp-sk-logo"}),e.jsx("span",{children:t.skeletonBrand})]}),e.jsxs("span",{className:"mui-bp-sk-links",children:[e.jsx("span",{className:"active",children:t.skeletonNavOverview}),e.jsx("span",{children:t.skeletonNavEvents}),e.jsx("span",{children:t.skeletonNavLogs})]}),e.jsxs("div",{className:`mui-bp-sk-search ${E==="search"?"is-target":""}`,children:[e.jsx(Ie,{size:11}),e.jsx("span",{className:ae?"has-val":"",children:ae||t.skeletonSearchPlaceholder})]})]}),e.jsxs("div",{className:"mui-bp-sk-hero","aria-hidden":"true",children:[e.jsx("div",{className:"mui-bp-sk-bar w-38 strong"}),e.jsx("div",{className:"mui-bp-sk-bar w-56"})]}),e.jsxs("div",{className:"mui-bp-sk-grid","aria-hidden":"true",children:[e.jsxs("div",{className:`mui-bp-sk-card ${E==="card-1"?"is-target":""} ${H?"is-visited":""}`,children:[e.jsxs("div",{className:"mui-bp-sk-card-head",children:[e.jsx("span",{className:"mui-bp-sk-card-title",children:t.skeletonCard1Title}),e.jsx("span",{className:`mui-bp-sk-check ${H?"on":""}`,children:H&&e.jsx(ce,{size:10})})]}),e.jsx("div",{className:"mui-bp-sk-card-meta",children:t.skeletonCard1Meta}),e.jsxs("div",{className:"mui-bp-sk-lines",children:[e.jsx("span",{className:"mui-bp-sk-bar w-82"}),e.jsx("span",{className:"mui-bp-sk-bar w-60"})]})]}),e.jsxs("div",{className:`mui-bp-sk-card ${E==="card-2"?"is-target":""} ${se?"is-visited":""}`,children:[e.jsxs("div",{className:"mui-bp-sk-card-head",children:[e.jsx("span",{className:"mui-bp-sk-card-title",children:t.skeletonCard2Title}),e.jsx("span",{className:`mui-bp-sk-pill ${se?"on":""}`})]}),e.jsx("div",{className:"mui-bp-sk-card-meta",children:t.skeletonCard2Meta}),e.jsxs("div",{className:"mui-bp-sk-lines",children:[e.jsx("span",{className:"mui-bp-sk-bar w-74"}),e.jsx("span",{className:"mui-bp-sk-bar w-50"})]})]})]}),e.jsxs("div",{className:"mui-bp-sk-foot","aria-hidden":"true",children:[e.jsx("span",{className:"mui-bp-sk-bar w-32"}),e.jsxs("span",{className:`mui-bp-sk-cta ${E==="submit"?"is-target":""} ${W?"is-saved":""}`,children:[W&&e.jsx(ce,{size:11}),e.jsx("span",{children:W?t.skeletonPrimaryDone:t.skeletonPrimaryBtn})]})]}),e.jsx(Le,{children:!c&&X>0&&d&&e.jsx(de.span,{className:"mui-bp-ripple","aria-hidden":"true",style:{left:`${A(d.x)}%`,top:`${A(d.y)}%`},initial:{scale:.35,opacity:.85},animate:{scale:2.25,opacity:0},exit:{opacity:0},transition:{duration:.48,ease:K}},`${X}-${d.id}`)}),e.jsxs("div",{ref:N,className:"mui-bp-cursor","aria-hidden":"true",children:[e.jsx(Oe,{}),e.jsx("span",{className:"mui-bp-cursor-tag",children:t.cursorAgentBadge})]})]}),e.jsxs("div",{className:"mui-bp-caption",children:[e.jsx("span",{className:"mui-bp-step-badge",children:t.stepCounter(g+1,s.length)}),e.jsx("span",{className:"mui-bp-step-label",children:d==null?void 0:d.label}),(d==null?void 0:d.timeLabel)&&e.jsx("span",{className:"mui-bp-step-time",children:d.timeLabel})]}),e.jsx("div",{className:"mui-bp-strip",role:"group","aria-label":t.thumbnailsAria,children:s.map((i,r)=>{const o=r===g;return e.jsxs("button",{ref:u=>{G.current[r]=u},type:"button",className:`mui-bp-thumb ${o?"active":""}`,"aria-pressed":o,"aria-label":t.thumbnailStepAria(r+1,i.label),onClick:()=>Y(r),onKeyDown:u=>ve(u,r),children:[e.jsxs("span",{className:"mui-bp-thumb-shot","aria-hidden":"true",children:[e.jsx("i",{className:"mui-bp-thumb-nav"}),e.jsx("i",{className:"mui-bp-thumb-col left"}),e.jsx("i",{className:"mui-bp-thumb-col right"}),e.jsx("i",{className:"mui-bp-thumb-pin",style:{left:`${A(i.x)}%`,top:`${A(i.y)}%`}})]}),e.jsxs("span",{className:"mui-bp-thumb-meta",children:[e.jsxs("span",{className:"mui-bp-thumb-idx",children:["#",r+1]})," ",e.jsx("span",{className:"mui-bp-thumb-text",children:i.label})]})]},i.id)})})]})]})})}const Ue=`
.mui-bp,.mui-bp *{box-sizing:border-box}
.mui-bp{
  container:mui-bp / inline-size;
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-bp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-bp-chrome{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:44px;
  padding:6px 12px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bp-dots{display:inline-flex;align-items:center;gap:6px;flex:none;padding-left:2px}
.mui-bp-dot{width:9.5px;height:9.5px;border-radius:50%;display:block}
.mui-bp-dot.red{background:#ef4444;opacity:.82}
.mui-bp-dot.amber{background:#f59e0b;opacity:.82}
.mui-bp-dot.green{background:#22c55e;opacity:.82}

.mui-bp-omnibox{
  flex:1;
  min-width:0;
  display:flex;
  align-items:center;
  gap:6px;
  min-height:32px;
  padding:0 2px 0 9px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  font:12px/1 var(--mui-mono);
}
.mui-bp-lock{display:inline-flex;color:var(--mui-green);flex:none}
.mui-bp-url{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-bp-url-host{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-bp-url-path{color:var(--mui-muted)}
.mui-bp-reload{
  flex:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-reload:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-bp-reload:focus-visible,.mui-bp-replay:focus-visible,.mui-bp-thumb:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
@media (prefers-reduced-motion: no-preference){
  .mui-bp-reload .is-spinning{animation:mui-bp-spin 1.1s linear infinite}
}
@keyframes mui-bp-spin{to{transform:rotate(360deg)}}

.mui-bp-chrome-right{display:flex;align-items:center;gap:6px;flex:none}
.mui-bp-status{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.04em;
  text-transform:uppercase;
}
.mui-bp-status-dot{width:6px;height:6px;border-radius:50%;display:block}
.mui-bp-status.live{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-bp-status.live .mui-bp-status-dot{background:var(--mui-blue)}
.mui-bp-status.done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-bp-status.done .mui-bp-status-dot{background:var(--mui-green)}

.mui-bp-replay{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-replay:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-bp-replay:active{transform:scale(.97)}

.mui-bp-stage{
  position:relative;
  height:226px;
  padding:12px 14px;
  background:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--mui-border-strong) 45%, transparent) 1px, transparent 0) 0 0 / 16px 16px,
    var(--mui-bg);
  overflow:hidden;
  user-select:none;
}

.mui-bp-sk-nav{
  display:flex;
  align-items:center;
  gap:10px;
  height:32px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-panel);
}
.mui-bp-sk-brand{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:var(--mui-weight-strong);color:var(--mui-text)}
.mui-bp-sk-logo{width:11px;height:11px;border-radius:3px;background:var(--mui-primary);display:block}
.mui-bp-sk-links{display:inline-flex;align-items:center;gap:9px;font-size:11px;color:var(--mui-muted)}
.mui-bp-sk-links .active{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-bp-sk-search{
  margin-left:auto;
  display:inline-flex;
  align-items:center;
  gap:5px;
  width:142px;
  height:22px;
  padding:0 7px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  font-size:11px;
  color:var(--mui-faint);
  white-space:nowrap;
  overflow:hidden;
  transition:border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-search .has-val{color:var(--mui-text);font-family:var(--mui-mono);font-size:11.5px}

.mui-bp-sk-hero{margin-top:11px;display:flex;flex-direction:column;gap:6px;padding:0 2px}
.mui-bp-sk-bar{display:block;height:6px;border-radius:99px;background:var(--mui-surface-2)}
.mui-bp-sk-bar.strong{height:8px;background:var(--mui-border-strong)}
.mui-bp-sk-bar.w-32{width:32%}
.mui-bp-sk-bar.w-38{width:38%}
.mui-bp-sk-bar.w-50{width:50%}
.mui-bp-sk-bar.w-56{width:56%}
.mui-bp-sk-bar.w-60{width:60%}
.mui-bp-sk-bar.w-74{width:74%}
.mui-bp-sk-bar.w-82{width:82%}

.mui-bp-sk-grid{
  margin-top:11px;
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:10px;
}
.mui-bp-sk-card{
  padding:10px 11px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-panel);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-card.is-visited{border-color:color-mix(in srgb,var(--mui-blue) 36%,var(--mui-border))}
.mui-bp-sk-card-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
.mui-bp-sk-card-title{font-size:11.5px;font-weight:var(--mui-weight-medium);color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-bp-sk-card-meta{margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:11.5px/1.4 var(--mui-mono);color:var(--mui-muted)}
.mui-bp-sk-lines{margin-top:8px;display:flex;flex-direction:column;gap:5px}

.mui-bp-sk-check{
  width:15px;
  height:15px;
  border-radius:4px;
  border:1px solid var(--mui-border-strong);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  flex:none;
  color:#fff;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-check.on{background:var(--mui-blue);border-color:var(--mui-blue)}

.mui-bp-sk-pill{
  position:relative;
  width:24px;
  height:14px;
  border-radius:99px;
  background:var(--mui-surface-2);
  border:1px solid var(--mui-border-strong);
  flex:none;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-pill::after{
  content:"";
  position:absolute;
  top:2px;
  left:2px;
  width:8px;
  height:8px;
  border-radius:50%;
  background:var(--mui-bg);
  transition:transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-sk-pill.on{background:var(--mui-green);border-color:var(--mui-green)}
.mui-bp-sk-pill.on::after{transform:translateX(10px);background:#fff}

.mui-bp-sk-foot{
  margin-top:11px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:0 2px;
}
.mui-bp-sk-cta{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:25px;
  padding:0 11px;
  border-radius:7px;
  border:1px solid var(--mui-primary);
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bp-sk-cta.is-saved{
  background:var(--mui-green);
  border-color:var(--mui-green);
  color:var(--mui-primary-text);
}

.mui-bp-sk-search.is-target,
.mui-bp-sk-card.is-target,
.mui-bp-sk-cta.is-target{
  border-color:var(--mui-blue);
  box-shadow:0 0 0 3px var(--mui-blue-soft);
}

.mui-bp-ripple{
  position:absolute;
  width:26px;
  height:26px;
  margin-left:-13px;
  margin-top:-13px;
  border-radius:50%;
  border:2px solid var(--mui-blue);
  background:color-mix(in srgb,var(--mui-blue) 22%,transparent);
  pointer-events:none;
  z-index:4;
}

.mui-bp-cursor{
  position:absolute;
  top:0;
  left:0;
  z-index:5;
  display:inline-flex;
  align-items:flex-start;
  pointer-events:none;
  will-change:transform;
  margin-left:-3px;
  margin-top:-2px;
}
.mui-bp-cursor-svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.22));flex:none}
.mui-bp-cursor-tag{
  margin-top:12px;
  margin-left:-2px;
  padding:1.5px 6px;
  border-radius:99px;
  background:var(--mui-blue);
  color:var(--mui-primary-text);
  font-size:10px;
  font-weight:var(--mui-weight-strong);
  line-height:1.35;
  letter-spacing:.02em;
  box-shadow:0 2px 6px rgba(47,124,246,.32);
  white-space:nowrap;
}

.mui-bp-caption{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:34px;
  padding:6px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  font-size:12.5px;
}
.mui-bp-step-badge{
  flex:none;
  padding:1px 7px;
  border-radius:6px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11px/1.5 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}
.mui-bp-step-label{
  flex:1;
  min-width:0;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}
.mui-bp-step-time{
  flex:none;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-bp-strip{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(112px,1fr));
  gap:6px;
  padding:8px 12px 10px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-panel);
}
.mui-bp-thumb{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:42px;
  padding:5px 7px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  text-align:left;
  font:inherit;
  cursor:pointer;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bp-thumb:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-bp-thumb:active{transform:scale(.98)}
.mui-bp-thumb.active{
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}

.mui-bp-thumb-shot{
  position:relative;
  flex:none;
  width:38px;
  height:26px;
  border-radius:5px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  overflow:hidden;
}
.mui-bp-thumb-nav{
  position:absolute;
  top:2px;
  left:2px;
  right:2px;
  height:4px;
  border-radius:2px;
  background:var(--mui-surface-2);
}
.mui-bp-thumb-col{
  position:absolute;
  top:8px;
  bottom:3px;
  width:15px;
  border-radius:2px;
  background:var(--mui-surface);
  border:1px solid var(--mui-border);
}
.mui-bp-thumb-col.left{left:2px}
.mui-bp-thumb-col.right{right:2px}
.mui-bp-thumb-pin{
  position:absolute;
  width:5px;
  height:5px;
  margin-left:-2.5px;
  margin-top:-2.5px;
  border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2px color-mix(in srgb,var(--mui-blue) 28%,transparent);
}

.mui-bp-thumb-meta{display:flex;flex-direction:column;min-width:0;flex:1}
.mui-bp-thumb-idx{font:var(--mui-weight-medium) 10px/1.2 var(--mui-mono);color:var(--mui-muted)}
.mui-bp-thumb.active .mui-bp-thumb-idx{color:var(--mui-blue)}
.mui-bp-thumb-text{
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  line-height:1.3;
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

@container mui-bp (max-width:490px){
  .mui-bp-sk-links{display:none}
  .mui-bp-strip{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mui-bp-thumb{min-width:0}
  .mui-bp-cursor-tag{position:absolute;right:100%;margin-right:2px}
}
@container mui-bp (max-width:360px){
  .mui-bp-caption{flex-wrap:wrap;justify-content:space-between;row-gap:4px}
  .mui-bp-step-label{order:1;flex-basis:100%}
  .mui-bp-chrome{flex-wrap:wrap;justify-content:space-between;row-gap:6px}
  .mui-bp-omnibox{order:1;flex-basis:100%}
  .mui-bp-sk-grid{gap:6px}
  .mui-bp-sk-card{padding:10px 7px}
  .mui-bp-thumb{padding-inline:5px;gap:5px}
}
@media (prefers-reduced-motion: reduce){
  .mui-bp-replay:active,.mui-bp-thumb:active{transform:none}
}
`;export{We as BrowserPreview};
