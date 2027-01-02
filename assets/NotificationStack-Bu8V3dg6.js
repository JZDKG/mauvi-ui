import{r,j as e,C as q,b as V,u as Y,A as Q,m as G,c as I,d as J,t as Z,e as ee}from"./index-FzI0B4i7.js";import"./react-XC8JrA8A.js";const W=12;function te({items:n,onDismiss:o,onAction:p,labels:m,autoDismissMs:y=0}){var L;const _=r.useId(),[S,v]=r.useState(new Set),[d,k]=r.useState(new Set),f=r.useRef(new Map),[j,$]=r.useState(!1),[T,A]=r.useState(!1),F=r.useRef(!1),B=n.filter(t=>!S.has(t.id));r.useEffect(()=>{const t=f.current;return()=>{t.forEach(c=>clearTimeout(c)),t.clear()}},[]),r.useEffect(()=>{const t=new Set(n.map(s=>s.id));for(const[s,u]of f.current)t.has(s)||(clearTimeout(u),f.current.delete(s));const c=s=>[...s].some(u=>!t.has(u))?new Set([...s].filter(u=>t.has(u))):s;k(c),v(c)},[n]);const[P,O]=r.useState({}),E=r.useRef(new Map),N=B.filter(t=>!d.has(t.id)),x=Math.min(N.length-1,2);r.useLayoutEffect(()=>{const t=()=>{const s=Object.create(null);E.current.forEach((u,M)=>s[M]=u.scrollHeight+u.offsetHeight-u.clientHeight),O(s)};t();const c=new ResizeObserver(t);return E.current.forEach(s=>c.observe(s)),()=>c.disconnect()},[n,S,d]);const l=(L=N[0])==null?void 0:L.id,h=t=>{f.current.has(t)||(k(c=>new Set(c).add(t)),f.current.set(t,window.setTimeout(()=>{f.current.delete(t),v(c=>new Set(c).add(t)),k(c=>{const s=new Set(c);return s.delete(t),s})},320)),o==null||o(t))},C=r.useRef(h);r.useLayoutEffect(()=>{var t,c;C.current=h,F.current&&(F.current=!1,l!==void 0&&((c=(t=E.current.get(l))==null?void 0:t.querySelector("button"))==null||c.focus({preventScroll:!0})))}),r.useEffect(()=>{if(l===void 0||j||T||!Number.isFinite(y)||y<=0)return;const t=window.setTimeout(()=>C.current(l),y);return()=>clearTimeout(t)},[l,j,T,y]);const g=N[0]?P[N[0].id]??0:0;return e.jsxs(e.Fragment,{children:[e.jsx("style",{href:"mauvi-notification-stack-clean",precedence:"default",children:ae}),e.jsx("section",{className:"mui-nsc",onPointerEnter:()=>$(!0),onPointerLeave:()=>$(!1),onFocus:()=>A(!0),onBlur:t=>{t.currentTarget.contains(t.relatedTarget)||A(!1)},"aria-label":(m==null?void 0:m.regionAria)??"Notifications",style:{height:N.length?g+x*W:0},children:B.map(t=>{var i;const c=N.findIndex(a=>a.id===t.id),s=c===-1,u=Math.max(0,c);if(!s&&u>3)return null;const M=!s&&u>0,K=s||u===0?0:g-Math.min(P[t.id]??g,g)+Math.min(u,2)*W,U=s?1:1-Math.min(u,2)*.05;return e.jsxs("article",{ref:a=>{a?E.current.set(t.id,a):E.current.delete(t.id)},className:"mui-nsc__card","data-depth":s?void 0:u,"data-leaving":s||void 0,"aria-labelledby":`${_}-${t.id}-title`,"aria-hidden":M||void 0,inert:M||s,style:{zIndex:s?10:10-u,transform:s?void 0:`translateY(${K}px) scale(${U})`,opacity:u>2?0:void 0,maxHeight:M&&g?g:void 0},children:[e.jsx(ie,{kind:t.pattern??"orbit"}),e.jsxs("div",{className:"mui-nsc__body",children:[e.jsxs("div",{className:"mui-nsc__top",children:[t.badge?e.jsx("span",{className:"mui-nsc__badge",dir:"auto",title:t.badge,children:t.badge}):e.jsx("span",{}),e.jsx("button",{type:"button",className:"mui-nsc__close","aria-label":((i=m==null?void 0:m.closeAria)==null?void 0:i.call(m,t.title))??`Dismiss ${t.title}`,onClick:a=>{a.stopPropagation(),F.current=a.detail===0,h(t.id)},children:e.jsx(re,{})})]}),e.jsx("h3",{id:`${_}-${t.id}-title`,className:"mui-nsc__title",dir:"auto",children:t.title}),e.jsx("p",{className:"mui-nsc__text",dir:"auto",children:t.detail}),t.actionLabel&&(t.href?e.jsxs("a",{className:"mui-nsc__btn",dir:"auto",href:t.href,onClick:()=>p==null?void 0:p(t.id),...t.external?{target:"_blank",rel:"noreferrer"}:{},children:[t.actionLabel,t.external&&e.jsx(ne,{})]}):e.jsx("button",{type:"button",className:"mui-nsc__btn",dir:"auto",onClick:()=>p==null?void 0:p(t.id),children:t.actionLabel}))]})]},t.id)})})]})}function ie({kind:n}){return e.jsxs("svg",{className:"mui-nsc__pattern",viewBox:"0 0 220 160",fill:"none","aria-hidden":"true",children:[n==="orbit"&&e.jsxs(e.Fragment,{children:[e.jsx("circle",{cx:"190",cy:"10",r:"46"}),e.jsx("circle",{cx:"190",cy:"10",r:"86"}),e.jsx("circle",{cx:"190",cy:"10",r:"128"}),e.jsx("path",{d:"M60 160 220 0M0 58h220M150 0v160"}),e.jsx("circle",{cx:"150",cy:"58",r:"3.5",className:"mui-nsc__dot"})]}),n==="grid"&&e.jsxs(e.Fragment,{children:[[30,60,90,120,150,180,210].map(o=>e.jsx("path",{d:`M${o} 0v160`},`x${o}`)),[20,50,80,110,140].map(o=>e.jsx("path",{d:`M0 ${o}h220`},`y${o}`)),e.jsx("rect",{x:"150",y:"50",width:"30",height:"30",className:"mui-nsc__fill"}),e.jsx("circle",{cx:"180",cy:"50",r:"3.5",className:"mui-nsc__dot"})]}),n==="rays"&&e.jsxs(e.Fragment,{children:[[0,1,2,3,4,5,6,7].map(o=>e.jsx("path",{d:`M210 6 L${210-Math.cos(o*Math.PI/16)*230} ${6+Math.sin(o*Math.PI/16)*230}`},o)),e.jsx("path",{d:"M120 6a90 90 0 0 0 90 90"}),e.jsx("circle",{cx:"146",cy:"70",r:"3.5",className:"mui-nsc__dot"})]})]})}const re=()=>e.jsx("svg",{viewBox:"0 0 16 16",width:"16",height:"16",fill:"none",stroke:"currentColor",strokeWidth:"1.1",strokeLinecap:"round","aria-hidden":"true",children:e.jsx("path",{d:"m4 4 8 8M12 4l-8 8"})}),ne=()=>e.jsx("svg",{viewBox:"0 0 16 16",width:"16",height:"16",fill:"none",stroke:"currentColor",strokeWidth:"1.1",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M5 11 11 5M6 5h5v5"})}),ae=`
/* Colors and motion as variables – override them on .mui-nsc */
.mui-nsc {
  --mui-nsc-card: var(--aui-surface, #ffffff);
  --mui-nsc-strong: var(--aui-ink, #000000);
  --mui-nsc-ink: var(--aui-ink, rgba(0, 0, 0, 0.88));
  --mui-nsc-text: var(--aui-muted, rgba(0, 0, 0, 0.61));
  --mui-nsc-icon: var(--aui-muted, rgba(0, 0, 0, 0.447));
  --mui-nsc-line: var(--aui-border, rgba(0, 0, 0, 0.06));
  --mui-nsc-wash: var(--aui-subtle, rgba(0, 0, 0, 0.03));
  --mui-nsc-fill: var(--aui-subtle, rgba(0, 0, 0, 0.06));
  --mui-nsc-art: rgba(0, 0, 0, 0.07);
  --mui-nsc-accent: rgba(0, 96, 226, 0.765);
  --mui-nsc-accent-bg: rgba(0, 96, 226, 0.05);
  --mui-nsc-focus: var(--aui-focus, rgba(0, 96, 226, 0.7));
  /* Strokes are shadows: a 0.5px hairline plus a soft lift */
  --mui-nsc-shadow: 0 0 0 0.5px var(--aui-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-nsc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(0, 0, 0, 0.1)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.07);
  --mui-nsc-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1));
  position: relative;
  box-sizing: border-box;
  container-type: inline-size;
  width: 100%;
  max-width: 380px;
  font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--mui-nsc-ink);
  text-align: left;
  -webkit-font-smoothing: antialiased;
  transition: height 460ms var(--mui-nsc-ease);
}
.mui-nsc *, .mui-nsc *::before, .mui-nsc *::after { box-sizing: border-box; }
:where(.mui-nsc) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
:where(.mui-nsc) svg { flex: none; }
.mui-nsc button:focus-visible,
.mui-nsc a:focus-visible { outline: 2px solid var(--mui-nsc-focus); outline-offset: 2px; }

/* One white card per notice – the edge is a shadow, not a border */
.mui-nsc__card {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  overflow: hidden;
  border-radius: var(--aui-radius-lg, 10px);
  background: var(--mui-nsc-card);
  box-shadow: var(--aui-shadow-card, var(--mui-nsc-shadow));
  transform-origin: 50% 100%;
  transition:
    transform 460ms var(--mui-nsc-ease),
    opacity 300ms ease,
    box-shadow 300ms ease;
}
/* Cards behind show only their edge */
.mui-nsc__card > * { transition: opacity 260ms ease; }
.mui-nsc__card:not([data-depth="0"]) > * { opacity: 0; }
.mui-nsc__card[data-leaving] {
  opacity: 0;
  transform: translateX(40px) scale(0.98) !important;
  transition: transform 320ms var(--mui-nsc-ease), opacity 240ms ease;
}

/* Quiet hairline art in the top-right corner, with one blue mark */
.mui-nsc__pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: 220px;
  height: 160px;
  stroke: var(--mui-nsc-art);
  stroke-width: 0.75;
  pointer-events: none;
  -webkit-mask-image: radial-gradient(120% 110% at 100% 0%, #000 20%, transparent 70%);
  mask-image: radial-gradient(120% 110% at 100% 0%, #000 20%, transparent 70%);
}
.mui-nsc__dot { fill: var(--mui-nsc-accent); stroke: none; }
.mui-nsc__fill { fill: var(--mui-nsc-accent-bg); }

.mui-nsc__body {
  position: relative;
  padding: 12px 12px 16px 16px;
}
.mui-nsc__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 28px;
  margin-bottom: 8px;
}
/* Tiny label: tinted fill, 10px uppercase */
.mui-nsc__badge {
  padding: 2px 6px;
  border-radius: var(--aui-radius-sm, 5px);
  background: var(--mui-nsc-fill);
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--mui-nsc-text);
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* Ghost icon button */
.mui-nsc__close {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: calc(var(--aui-radius-sm, 5px) + 1px);
  transition: background-color 140ms ease, color 140ms ease;
}
:where(.mui-nsc) .mui-nsc__close { color: var(--mui-nsc-icon); }
.mui-nsc__close:hover { background: var(--mui-nsc-wash); color: var(--mui-nsc-ink); }
.mui-nsc__title {
  margin: 0;
  padding-right: 4px;
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
  color: var(--mui-nsc-strong);
  text-align: start;
  overflow-wrap: anywhere;
}
.mui-nsc__text {
  margin: 2px 0 0;
  padding-right: 4px;
  max-width: 38ch;
  font-size: 13px;
  line-height: 20px;
  color: var(--mui-nsc-text);
  text-align: start;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
/* Secondary button: white with the card's hairline shadow */
.mui-nsc__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  /* Grows with a long label instead of leaving the card */
  min-height: 28px;
  max-width: 100%;
  margin-top: 12px;
  padding: 4px 10px;
  border-radius: calc(var(--aui-radius, 7px) - 1px);
  text-align: start;
  overflow-wrap: anywhere;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-decoration: none;
  transition: background-color 140ms ease, box-shadow 140ms ease, transform 160ms var(--mui-nsc-ease);
}
:where(.mui-nsc) .mui-nsc__btn { background: var(--mui-nsc-card); box-shadow: var(--mui-nsc-shadow); color: var(--mui-nsc-strong); }
.mui-nsc__btn:has(svg) { padding: 4px 8px 4px 10px; }
.mui-nsc__btn:hover { box-shadow: var(--mui-nsc-shadow-hover); }
.mui-nsc__btn:active { transform: scale(0.97); }
.mui-nsc__btn svg { color: var(--mui-nsc-icon); }

/* Narrow stacks (phones) */
@container (max-width: 340px) {
  .mui-nsc__body { padding: 10px 10px 14px 14px; }
  .mui-nsc__text { max-width: none; }
}
/* Touch screens: bigger tap targets */
@media (pointer: coarse) {
  .mui-nsc__close { width: 36px; height: 36px; margin: -4px -4px -4px 0; }
  .mui-nsc__btn { min-height: 36px; padding: 8px 14px; }
  .mui-nsc__btn:has(svg) { padding: 8px 12px 8px 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .mui-nsc, .mui-nsc__card, .mui-nsc__card > * { transition: none; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mui-nsc {
  --mui-nsc-card: var(--aui-surface, #1c1c1e);
  --mui-nsc-strong: var(--aui-ink, #ffffff);
  --mui-nsc-ink: var(--aui-ink, rgba(255, 255, 255, 0.9));
  --mui-nsc-text: var(--aui-muted, rgba(255, 255, 255, 0.62));
  --mui-nsc-icon: var(--aui-muted, rgba(255, 255, 255, 0.46));
  --mui-nsc-line: var(--aui-border, rgba(255, 255, 255, 0.08));
  --mui-nsc-wash: var(--aui-subtle, rgba(255, 255, 255, 0.04));
  --mui-nsc-fill: var(--aui-subtle, rgba(255, 255, 255, 0.08));
  --mui-nsc-art: rgba(255, 255, 255, 0.07);
  --mui-nsc-accent: var(--aui-blue, #4fb0fe);
  --mui-nsc-accent-bg: rgba(77, 141, 255, 0.1);
  --mui-nsc-focus: var(--aui-focus, rgba(77, 141, 255, 0.8));
  --mui-nsc-shadow: 0 0 0 0.5px var(--aui-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mui-nsc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(255, 255, 255, 0.16)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
}
:where(.dark, [data-theme="dark"]) .mui-nsc .mui-nsc__btn { background: rgba(255, 255, 255, 0.04); }
`;function se({tone:n="info",title:o,children:p,action:m,busy:y}){return e.jsxs(e.Fragment,{children:[e.jsx(q,{name:"InlineNotice",css:ce}),e.jsxs("div",{className:"mui-inline","data-tone":n,"aria-busy":y,children:[e.jsxs("div",{className:"mui-inline-copy",role:n==="error"?"alert":"status","aria-atomic":"true",children:[o!=null&&e.jsx("strong",{children:o}),p]}),m]})]})}function fe(n){return e.jsx(oe,{...n},typeof n.message=="string"?n.message:void 0)}function oe({message:n,stale:o=!1,onRetry:p,busy:m=!1,locale:y="en",retryError:_}){const[S,v]=r.useState("idle"),d=r.useRef(!1),k=r.useRef(!0);r.useEffect(()=>(k.current=!0,()=>{k.current=!1}),[]);const f=m||S==="busy",j=y==="zh";async function $(){if(!(!p||f||d.current)){d.current=!0,v("busy");try{await p(),k.current&&v("idle")}catch{k.current&&v("failed")}finally{d.current=!1}}}const T=o?j?"刷新失败":"Refresh failed":j?"加载失败":"Loading failed";return e.jsxs(se,{tone:"error",busy:f,title:T,action:p&&e.jsx("button",{type:"button",onClick:$,"aria-disabled":f,children:f?j?"重试中…":"Retrying…":j?"重试":"Retry"}),children:[e.jsx("div",{children:n}),o&&e.jsx("div",{children:j?"仍显示上次成功获取的数据。":"Showing the last available data."}),S==="failed"&&!m&&e.jsx("div",{children:_??(j?"重试失败，请稍后再试。":"Retry failed. Please try again.")})]})}const ce=`
.mui-inline{
 --notice-color:#0060e2;
 display:flex;align-items:center;justify-content:space-between;gap:10px;
 box-sizing:border-box;min-width:0;width:100%;border-radius:10px;
 padding:12px 14px;font:400 13px/20px var(--mui-font);
 background:color-mix(in srgb,var(--notice-color) 4%,var(--mui-panel));
 box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--notice-color) 14%,transparent);
 color:var(--mui-muted);container-type:inline-size;
}
.mui-inline[data-tone=error]{--notice-color:#e04840}
.mui-inline[data-tone=success]{--notice-color:#168861}
.mui-inline-copy{min-width:0;overflow-wrap:anywhere}
.mui-inline-copy strong{color:var(--mui-text);display:block;font-weight:500}
.mui-inline-copy strong:before{content:"";display:inline-block;vertical-align:2px;width:6px;height:6px;border-radius:50%;margin-inline-end:7px;background:var(--notice-color)}
.mui-inline>button{
 color:var(--mui-text);background:var(--mui-panel);font:500 12px/18px var(--mui-font);
 border:0;box-shadow:0 0 0 .5px var(--mui-border),0 1px 2px rgba(0,0,0,.06);
 padding:4px 9px;border-radius:6px;flex:none;cursor:pointer;
 transition:box-shadow 140ms ease, transform 160ms cubic-bezier(.22,1,.36,1)
}
.mui-inline>button:hover{box-shadow:0 0 0 .5px var(--mui-border-strong),0 1px 3px rgba(0,0,0,.1)}
.mui-inline>button:active{transform:scale(.97)}
.mui-inline>button:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-inline>button[aria-disabled=true]{color:var(--mui-muted);cursor:progress}
@media(prefers-reduced-motion:reduce){.mui-inline>button{transition:none}}
`,ue={regionAria:"Notifications",empty:"No new notifications",countAria:n=>`${n} ${n===1?"notification":"notifications"} total`,closeAria:n=>`Dismiss notification: ${n}`,dismissedNextAnnouncement:(n,o)=>`Dismissed notification: ${n}. Next: ${o}`,dismissedEmptyAnnouncement:n=>`Dismissed notification: ${n}. No new notifications`},D={info:"var(--mui-blue)",success:"var(--mui-green)",warning:"var(--mui-amber)",error:"var(--mui-red)"},de=I.ease.out,le=I.spring.gentle;function ge(n){return n.variant==="cards"?e.jsx(te,{...n}):e.jsx(me,{...n})}function me({items:n,autoDismissMs:o=0,onDismiss:p,onAction:m,labels:y}){const _=r.useMemo(()=>V(ue,y),[y]),S=r.useRef(_);S.current=_;const v=Y(),d=Number.isFinite(o)&&o>0?o:0,[k,f]=r.useState(()=>new Set),[j,$]=r.useState(!1),[T,A]=r.useState(!1),[F,B]=r.useState(""),P=r.useRef(null),O=r.useRef(null),E=r.useRef(null),N=r.useRef(!1),x=r.useRef(null),l=r.useRef({id:null,ms:d,duration:d,startedAt:0});r.useEffect(()=>{const i=new Set(n.map(a=>a.id));f(a=>{let b=!1;const R=new Set(a);for(const w of a)i.has(w)||(R.delete(w),b=!0);return b?R:a})},[n]);const h=r.useMemo(()=>n.filter(i=>!k.has(i.id)),[n,k]),C=h[0]??null,g=(C==null?void 0:C.id)??null,L=j||T,t=L&&h.length>1;r.useEffect(()=>()=>{x.current&&clearTimeout(x.current)},[]);const c=r.useRef(p);r.useEffect(()=>{c.current=p},[p]);const s=r.useCallback(i=>{var b,R;const a=h.find(w=>w.id===i);if(x.current&&(clearTimeout(x.current),x.current=null),N.current=!!((b=P.current)!=null&&b.contains(document.activeElement)),f(w=>{if(w.has(i))return w;const z=new Set(w);return z.add(i),z}),a){const z=h.filter(X=>X.id!==i)[0];B(z?S.current.dismissedNextAnnouncement(a.title,z.title):S.current.dismissedEmptyAnnouncement(a.title))}(R=c.current)==null||R.call(c,i)},[h]);r.useEffect(()=>{N.current&&(N.current=!1,requestAnimationFrame(()=>{var i,a;h.length>0?(i=E.current)==null||i.focus({preventScroll:!0}):(a=O.current)==null||a.focus({preventScroll:!0})}))},[g,h.length]),r.useEffect(()=>{if(x.current&&(clearTimeout(x.current),x.current=null),!d||!g){l.current={id:null,ms:d,duration:d,startedAt:0};return}if((l.current.id!==g||l.current.duration!==d)&&(l.current={id:g,ms:d,duration:d,startedAt:0}),L)return;const i=Math.max(0,l.current.ms);return l.current.startedAt=Date.now(),x.current=setTimeout(()=>{x.current=null,s(g)},i),()=>{if(x.current&&(clearTimeout(x.current),x.current=null),l.current.id===g&&l.current.startedAt>0){const a=Date.now()-l.current.startedAt;l.current.ms=Math.max(0,l.current.ms-a),l.current.startedAt=0}}},[g,d,L,s]);const u=(i,a)=>{i.key==="Escape"&&!i.defaultPrevented&&(i.preventDefault(),i.stopPropagation(),s(a))},M=h.slice(0,3),K=t?13:9,U=t?.025:.035;return e.jsxs("div",{ref:P,className:"mui-anim mui-ns-wrap",role:"region","aria-label":_.regionAria,onMouseEnter:()=>$(!0),onMouseLeave:()=>$(!1),onFocus:()=>A(!0),onBlur:i=>{i.relatedTarget instanceof Node&&i.currentTarget.contains(i.relatedTarget)||A(!1)},children:[e.jsx(q,{name:"NotificationStack",css:pe}),e.jsx("span",{className:"mui-ns-sr",role:"status","aria-live":"polite","aria-atomic":"true",children:F}),e.jsx("div",{className:"mui-ns",children:e.jsx(Q,{initial:!1,mode:"popLayout",children:M.length===0?e.jsxs(G.div,{ref:O,className:"mui-ns-empty",role:"status",tabIndex:-1,initial:v?{opacity:0}:{opacity:0,y:6,scale:.98},animate:{opacity:1,y:0,scale:1},exit:{opacity:0},transition:v?{duration:I.duration.instant}:{duration:I.duration.base,ease:de},children:[e.jsx("span",{className:"mui-ns-empty-check","aria-hidden":"true",children:e.jsx(J,{size:12})}),e.jsx("span",{children:_.empty})]},"empty"):M.map((i,a)=>{const b=a===0,R=i.kind??"info",w=a*K,z=1-a*U,X=b?1:t?1-a*.05:1-a*.08;return e.jsxs(G.article,{layout:!1,className:`mui-ns-card depth-${a}`,style:{zIndex:10-a,transformOrigin:"center bottom"},initial:v?{opacity:0}:{opacity:0,y:w+10,scale:Math.max(.9,z-.02)},animate:{opacity:X,y:w,scale:z},exit:v?{opacity:0,transition:{duration:I.duration.fast}}:{opacity:0,x:56,y:-14,scale:.96,rotate:1.5,transition:{duration:I.duration.slow,ease:[.32,0,.67,0]}},transition:v?{duration:I.duration.fast}:le,"aria-hidden":!b||void 0,inert:!b,onKeyDown:b?H=>u(H,i.id):void 0,children:[e.jsxs("svg",{className:"mui-ns-deco",width:"150",height:"150",viewBox:"0 0 150 150","aria-hidden":"true",children:[[24,44,64,84].map(H=>e.jsx("circle",{cx:"150",cy:"0",r:H,fill:"none",stroke:"currentColor",strokeWidth:"1"},H)),e.jsx("circle",{cx:"106",cy:"34",r:"3",fill:D[R],stroke:"none"})]}),e.jsxs("div",{className:"mui-ns-meta",children:[i.badge&&e.jsxs("span",{className:"mui-ns-badge",children:[e.jsx("span",{className:"mui-ns-dot",style:{background:D[R]},"aria-hidden":"true"}),i.badge]}),b&&h.length>1&&e.jsxs("span",{className:"mui-ns-count","aria-label":_.countAria(h.length),children:["1/",h.length]})]}),e.jsx("div",{className:"mui-ns-title",children:i.title}),i.detail&&e.jsx("p",{className:"mui-ns-detail",children:i.detail}),i.actionLabel&&e.jsxs("button",{type:"button",className:"mui-ns-action",onClick:()=>m==null?void 0:m(i.id),children:[i.actionLabel,e.jsx(Z,{size:13})]}),b&&e.jsx("button",{ref:E,type:"button",className:"mui-ns-close",onClick:()=>s(i.id),"aria-label":_.closeAria(i.title),children:e.jsx(ee,{size:14})}),b&&d>0&&e.jsx("span",{className:"mui-ns-progress",style:{background:D[R],animationDuration:`${d}ms`,animationPlayState:L?"paused":"running"},"aria-hidden":"true"},`${i.id}-${d}`)]},i.id)})})})]})}const pe=`
.mui-ns-wrap{position:relative;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ns{position:relative;min-height:198px}
.mui-ns-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ns-card{
  position:absolute;
  inset:0 0 auto 0;
  min-height:172px;
  padding:18px;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}
.mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.06)}
.mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}
[data-theme="dark"] .mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.36)}
[data-theme="dark"] .mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.45),0 12px 32px rgba(0,0,0,.42)}
.mui-ns-deco{position:absolute;top:0;right:0;color:var(--mui-border);opacity:.6;pointer-events:none}
.mui-ns-meta{
  position:relative;
  display:flex;
  align-items:center;
  gap:8px;
  padding-right:30px;
}
.mui-ns-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  padding:2px 8px;
  border-radius:6px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:600;
  letter-spacing:.06em;
  text-transform:uppercase;
}
.mui-ns-dot{width:6px;height:6px;border-radius:50%;flex:none}
.mui-ns-count{
  font-size:11px;
  font-weight:600;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ns-title{
  position:relative;
  margin:10px 0 0;
  font-size:15px;
  font-weight:600;
  line-height:1.4;
  padding-right:26px;
  overflow-wrap:anywhere;
}
.mui-ns-detail{
  position:relative;
  margin:5px 0 0;
  font-size:13.5px;
  line-height:20px;
  color:var(--mui-muted);
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.mui-ns-action{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  margin-top:14px;
  padding:0 12px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  font-weight:500;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ns-action:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ns-action:active{transform:scale(.97)}
.mui-ns-action:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-close{
  position:absolute;
  top:9px;
  right:9px;
  display:grid;
  place-items:center;
  min-width:32px;
  min-height:32px;
  border:0;
  border-radius:7px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ns-close:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ns-close:active{transform:scale(.97)}
.mui-ns-close:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-progress{
  position:absolute;
  left:0;
  bottom:0;
  height:2px;
  width:100%;
  transform-origin:left;
  opacity:.65;
  animation:mui-ns-bar linear forwards;
}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-empty{
  position:absolute;
  inset:0 0 auto 0;
  display:flex;
  align-items:center;
  gap:9px;
  min-height:172px;
  justify-content:center;
  border:1px dashed var(--mui-border-strong);
  border-radius:16px;
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:13.5px/1.5 var(--mui-font);
  outline:none;
}
.mui-ns-empty:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-empty-check{
  display:grid;
  place-items:center;
  width:22px;
  height:22px;
  border-radius:50%;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
@media (prefers-reduced-motion: reduce){
  .mui-ns-action,.mui-ns-close{transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ns-action:active,.mui-ns-close:active{transform:none}
  .mui-ns-progress{animation:none!important;opacity:.35}
}
`;export{fe as ErrorNotice,se as InlineNotice,ge as NotificationStack};
