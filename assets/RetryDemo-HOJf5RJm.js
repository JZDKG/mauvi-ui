import{r as n,j as t,C as gt}from"./index-D1fMJjp4.js";import{S as Lt}from"./research-select-BoX0Gc7Q.js";import{Reference as Tt}from"./ResearchDemo-Be0cdiBs.js";import"./react-XC8JrA8A.js";import"./effort-control-CX5n2klT.js";const vt="cubic-bezier(0.25, 1, 0.5, 1)";function Y({variant:r="primary",size:s="md",loading:i=!1,icon:m,iconRight:h,children:c,className:d,disabled:C,onClick:I,onPointerEnter:g,type:B="button",ref:w,...R}){const b=typeof c=="string"?c:void 0,z=c!=null&&c!==!1&&c!=="",D=!z&&!!(m||h),tt=Bt.includes(r)?r:"primary",j=At.includes(s)?s:"md",K=n.useRef(null),A=n.useRef(0),[F,H]=n.useState(!1);n.useEffect(()=>H(!0),[]);const U=b??"label",o=i&&m?"spinner":Ct(m),W=Ct(h),q=`${U}|${o}|${W}`,u=n.useRef(q);return n.useLayoutEffect(()=>{const l=K.current;if(!l)return;const f=l.getBoundingClientRect().width,M=A.current,x=u.current!==q;A.current=f,u.current=q,!(!x||!M||Math.abs(M-f)<.5)&&(window.matchMedia("(prefers-reduced-motion: reduce)").matches||l.animate([{width:`${M}px`},{width:`${f}px`}],{duration:480,easing:vt}))}),t.jsxs(t.Fragment,{children:[t.jsx(gt,{name:"retry-button",css:Ft}),t.jsxs("button",{type:B,className:["mrt-button",d].filter(Boolean).join(" "),"data-variant":tt,"data-size":j,"data-loading":i||void 0,"data-icon-only":D||void 0,"data-icon-left":!D&&!!m||void 0,"data-icon-right":!D&&!!h||void 0,"data-ready":F||void 0,ref:l=>{K.current=l,typeof w=="function"?w(l):w&&(w.current=l)},disabled:C,"aria-busy":i||void 0,"aria-disabled":i||void 0,onClick:l=>{if(i){l.preventDefault();return}I==null||I(l)},onPointerEnter:l=>{const f=l.currentTarget.querySelector(".mrt-button__label");f&&b&&!R.title&&(f.title=f.scrollWidth>f.clientWidth+1?b:""),g==null||g(l)},...R,children:[m&&t.jsx("span",{className:"mrt-button__icon","aria-hidden":"true",onErrorCapture:Et,children:i?t.jsx(Wt,{}):m},`icon-${o}`),z&&t.jsx("span",{className:"mrt-button__label","data-text":b,dir:"auto",children:c},`label-${U}`),h&&t.jsx("span",{className:"mrt-button__icon","aria-hidden":"true",onErrorCapture:Et,children:h},`icon-right-${W}`)]})]})}const Bt=["primary","secondary","ghost","destructive"],At=["sm","md","lg"],Et=r=>{r.target instanceof HTMLImageElement&&(r.target.style.visibility="hidden")},Wt=()=>t.jsxs("svg",{className:"mrt-button__spinner",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",children:[t.jsx("circle",{cx:"12",cy:"12",r:"8.5",opacity:.2}),t.jsx("path",{d:"M12 3.5a8.5 8.5 0 0 1 8.5 8.5"})]}),ft=new WeakMap;let $t=1;function Ct(r){if(!n.isValidElement(r)||typeof r.type=="string")return 0;const s=r.type;return ft.has(s)||ft.set(s,$t++),ft.get(s)}const Ft=`
/* Colors and motion as variables – override them on .mrt-button (see Theming in the docs) */
.mrt-button {
  --mrt-btn-title: var(--mrt-theme-ink, #000);
  --mrt-btn-ink: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-btn-muted: var(--mrt-theme-muted, rgba(0, 0, 0, 0.61));
  --mrt-btn-icon: var(--mrt-theme-muted, rgba(0, 0, 0, 0.447));
  --mrt-btn-solid: var(--mrt-theme-primary, rgba(0, 0, 0, 0.88));
  --mrt-btn-solid-hover: rgba(0, 0, 0, 0.8);
  --mrt-btn-on-solid: var(--mrt-theme-on-primary, #fcfcfc);
  --mrt-btn-surface: var(--mrt-theme-surface, #ffffff);
  --mrt-btn-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrt-btn-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.1)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.07);
  --mrt-btn-wash: var(--mui-wash);
  --mrt-btn-danger: var(--mrt-theme-danger, #c4320a);
  --mrt-btn-danger-bg: color-mix(in srgb, var(--mrt-theme-red, #f04438) 8%, transparent);
  --mrt-btn-danger-bg-hover: color-mix(in srgb, var(--mrt-theme-red, #f04438) 12%, transparent);
  --mrt-btn-shine: rgba(255, 255, 255, 0.82);
  --mrt-btn-shine-on-solid: #ffffff;
  --mrt-btn-focus: var(--mrt-theme-focus, rgba(0, 96, 226, 0.7));
  --mrt-btn-ease: var(--mui-ease-out);
  --mrt-btn-load: 650ms;

  --h: 28px;
  --px: 10px;
  --gap: 6px;
  --fs: 13px;
  --lh: 20px;
  --icon: 16px;
  --radius: var(--mrt-theme-radius, 6px);

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--gap);
  box-sizing: border-box;
  height: var(--h);
  padding: 0 var(--px);
  margin: 0;
  border: 0;
  border-radius: var(--radius);
  font-family: var(--mui-reference-font);
  font-size: var(--fs);
  font-weight: var(--mui-weight-medium);
  line-height: var(--lh);
  letter-spacing: 0;
  max-width: 100%;
  min-width: 0;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-font-smoothing: antialiased;
  transition:
    background-color 140ms ease,
    color 140ms ease,
    box-shadow 140ms ease,
    transform 160ms var(--mrt-btn-ease),
    opacity 140ms ease;
}

/* Sizes: 24 · 28 · 32 high (taller on touch screens, see below) */
.mrt-button[data-size="sm"] {
  --h: 24px;
  --px: 8px;
  --gap: 4px;
  --fs: 12px;
  --lh: 16px;
  --icon: 14px;
  --radius: var(--mrt-theme-radius, 6px);
}
.mrt-button[data-size="lg"] {
  --h: 32px;
  --px: 12px;
  --gap: 6px;
  --fs: 13px;
  --icon: 16px;
  --radius: var(--mrt-theme-radius, 6px);
}
/* Touch screens: every size grows to a comfortable tap height – 32 · 34 · 36 – the look stays the same */
@media (pointer: coarse) {
  .mrt-button[data-size="sm"] { --h: 32px; }
  .mrt-button[data-size="md"] { --h: 34px; }
  .mrt-button[data-size="lg"] { --h: 36px; }
}
/* An icon sits closer to the edge than the text, so both look evenly spaced */
.mrt-button[data-icon-left] {
  padding-left: calc(var(--px) - 2px);
}
.mrt-button[data-icon-right] {
  padding-right: calc(var(--px) - 2px);
}
.mrt-button[data-icon-only] {
  width: var(--h);
  padding: 0;
}

/* primary: a dark chip */
.mrt-button[data-variant="primary"] {
  background: var(--mrt-btn-solid);
  color: var(--mrt-btn-on-solid);
}
.mrt-button[data-variant="primary"]:hover:not(:disabled) {
  background: var(--mrt-btn-solid-hover);
}

/* secondary: white with the card's hairline shadow */
.mrt-button[data-variant="secondary"] {
  background: var(--mrt-btn-surface);
  color: var(--mrt-btn-title);
  box-shadow: var(--mrt-btn-shadow);
}
.mrt-button[data-variant="secondary"] .mrt-button__icon {
  color: var(--mrt-btn-icon);
}
.mrt-button[data-variant="secondary"]:hover:not(:disabled) {
  box-shadow: var(--mrt-btn-shadow-hover);
}

/* ghost: a muted label, a soft wash appears on hover */
.mrt-button[data-variant="ghost"] {
  background: transparent;
  color: var(--mrt-btn-muted);
}
.mrt-button[data-variant="ghost"] .mrt-button__icon {
  color: var(--mrt-btn-icon);
}
.mrt-button[data-variant="ghost"]:hover:not(:disabled) {
  background: var(--mrt-btn-wash);
  color: var(--mrt-btn-ink);
}
.mrt-button[data-variant="ghost"]:hover:not(:disabled) .mrt-button__icon {
  color: var(--mrt-btn-ink);
}

/* destructive: red label on a minimal red fill, no stroke */
.mrt-button[data-variant="destructive"] {
  background: var(--mrt-btn-danger-bg);
  color: var(--mrt-btn-danger);
}
.mrt-button[data-variant="destructive"]:hover:not(:disabled) {
  background: var(--mrt-btn-danger-bg-hover);
}

.mrt-button .mrt-button__icon {
  transition: color 140ms ease;
}
.mrt-button:active:not(:disabled):not([data-loading]) {
  transform: scale(0.97);
}
.mrt-button:focus-visible {
  outline: 2px solid var(--mrt-btn-focus);
  outline-offset: 2px;
}
.mrt-button:disabled {
  opacity: 0.4;
  cursor: default;
}
.mrt-button[data-loading] {
  cursor: default;
}

.mrt-button__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--icon);
  height: var(--icon);
}
.mrt-button__icon {
  overflow: hidden;
}
.mrt-button__icon > svg,
.mrt-button__icon > img {
  display: block;
  width: 100%;
  height: 100%;
}
.mrt-button__icon > img {
  object-fit: contain;
}

/* Morph: the button clips while its width glides; changed parts blur in */
.mrt-button {
  overflow: clip;
}
.mrt-button[data-ready] .mrt-button__label {
  animation: mrt-button-label-in 480ms ${vt} both;
}
.mrt-button[data-ready] .mrt-button__icon {
  animation: mrt-button-icon-in 520ms ${vt} both;
}

/* Loading: a light band sweeps across a copy of the dimmed label */
/* A label too long for its parent ends in "…" – the full text shows on hover */
.mrt-button__label {
  position: relative;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mrt-button__label::after {
  content: attr(data-text);
  content: attr(data-text) / "";
  position: absolute;
  inset: 0;
  white-space: nowrap;
  color: transparent;
  background: linear-gradient(90deg, transparent 38%, var(--mrt-btn-shine) 50%, transparent 62%) 100% 0 / 300% 100%
    no-repeat;
  -webkit-background-clip: text;
  background-clip: text;
  opacity: 0;
  pointer-events: none;
}
.mrt-button[data-variant="primary"] .mrt-button__label::after {
  --mrt-btn-shine: var(--mrt-btn-shine-on-solid);
}
.mrt-button[data-loading] .mrt-button__label {
  color: color-mix(in srgb, currentColor 50%, transparent);
}
.mrt-button[data-loading] .mrt-button__label::after {
  opacity: 1;
  animation: mrt-button-sweep calc(var(--mrt-btn-load) * 1.6) linear infinite;
}
.mrt-button__spinner {
  animation: mrt-button-spin 900ms linear infinite;
}

@keyframes mrt-button-label-in {
  from {
    opacity: 0;
    filter: blur(3px);
    transform: translateY(25%);
  }
}
@keyframes mrt-button-icon-in {
  from {
    opacity: 0;
    filter: blur(2px);
    transform: scale(0.7);
  }
}

@keyframes mrt-button-spin {
  to {
    transform: rotate(1turn);
  }
}

@keyframes mrt-button-sweep {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: 0% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mrt-button[data-ready] .mrt-button__label,
  .mrt-button[data-ready] .mrt-button__icon {
    animation: none;
  }
  .mrt-button {
    transition-duration: 1ms;
  }
  .mrt-button[data-loading] .mrt-button__label::after {
    animation: none;
    opacity: 0;
  }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrt-button {
  /* primary inverts: a light chip with dark text */
  --mrt-btn-solid: var(--mrt-theme-primary, rgba(255, 255, 255, 0.9));
  --mrt-btn-solid-hover: rgba(255, 255, 255, 0.82);
  --mrt-btn-on-solid: var(--mrt-theme-on-primary, #161618);
  --mrt-btn-shine-on-solid: #ffffff;

  --mrt-btn-title: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-btn-ink: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-btn-muted: var(--mrt-theme-muted, rgba(255, 255, 255, 0.62));
  --mrt-btn-icon: var(--mrt-theme-muted, rgba(255, 255, 255, 0.5));
  --mrt-btn-surface: var(--mrt-theme-surface, #1c1c1e);
  --mrt-btn-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-btn-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.16)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-btn-wash: rgba(255, 255, 255, 0.06);
  --mrt-btn-danger: var(--mrt-theme-danger, #ff8a7a);
  --mrt-btn-danger-bg: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 14%, transparent);
  --mrt-btn-danger-bg-hover: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 20%, transparent);
  --mrt-btn-shine: #ffffff;
  --mrt-btn-focus: var(--mrt-theme-focus, rgba(77, 141, 255, 0.8));
}

/* Hover of the primary button follows its fill – also a brand color from --mrt-theme-primary. Browsers without
   color-mix() (Safari before 16.2) keep the fixed hover above */
@supports (color: color-mix(in srgb, red 50%, transparent)) {
  .mrt-button {
    --mrt-btn-solid-hover: color-mix(in srgb, var(--mrt-btn-solid) 91%, transparent);
  }
}
.mrt-button:not([data-agent-tones="reference"] *) {
  --mrt-theme-muted:var(--mui-muted); --mrt-theme-placeholder:var(--mui-placeholder);
  --mrt-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;function It({label:r,hint:s,error:i,optional:m=!1,counter:h=!1,softLimit:c,zh:d,minRows:C=3,maxRows:I=10,expandable:g=!1,expandedRows:B=16,expanded:w,onExpandedChange:R,onSubmitShortcut:b,className:z,inputClassName:D,id:tt,value:j,defaultValue:K,onChange:A,onKeyDown:F,disabled:H,readOnly:U,maxLength:o,ref:W,"aria-describedby":q,...u}){const l=n.useId(),f=tt??`${l}-input`,M=`${l}-message`,x=`${l}-count`,O=n.useRef(null),[V,it]=n.useState(String(K??"")),$=j!=null?String(j):V,[st,dt]=n.useState(!1),y=g&&(w??st),[et,rt]=n.useState(!1),p=n.useRef(0);n.useEffect(()=>()=>window.clearTimeout(p.current),[]);const lt=!!i||u["aria-invalid"]===!0||u["aria-invalid"]==="true",G=pt(i)?i:pt(s)?s:null,X=c??o,P=c==null?$.length:$.trim().length,k=h&&typeof X=="number",ht=r==null&&!u["aria-label"]&&!u["aria-labelledby"]&&typeof u.placeholder=="string"?u.placeholder:void 0,_=()=>{const e=O.current;if(!e)return;const v=getComputedStyle(e),S=parseFloat(v.lineHeight)||20,N=parseFloat(v.paddingTop)+parseFloat(v.paddingBottom),mt=(y?Math.max(B,C):C)*S+N,E=(y?Math.max(B,I):Math.max(I,C))*S+N,ct=e.style.height;e.style.height="auto";const Z=e.scrollHeight,at=Math.min(Math.max(Z,mt),E);e.style.height=ct,e.offsetHeight,e.style.height=`${at}px`,e.style.overflowY=Z>E+1?"auto":"hidden"};n.useLayoutEffect(_,[$,y,C,I,B]),n.useEffect(()=>{const e=O.current;if(!e||typeof ResizeObserver>"u")return;let v=e.clientWidth;const S=new ResizeObserver(()=>{e.clientWidth!==v&&(v=e.clientWidth,_())}),N=window.matchMedia("(pointer: coarse)");return N.addEventListener("change",_),S.observe(e),()=>{S.disconnect(),N.removeEventListener("change",_)}}),n.useEffect(()=>{var S;const e=(S=O.current)==null?void 0:S.form;if(!e||j!==void 0)return;const v=()=>window.setTimeout(()=>{var N;return it(((N=O.current)==null?void 0:N.value)??"")});return e.addEventListener("reset",v),()=>e.removeEventListener("reset",v)},[j]);const J=()=>{const e=!y;rt(!0),window.clearTimeout(p.current),p.current=window.setTimeout(()=>rt(!1),320),w===void 0&&dt(e),R==null||R(e)};return t.jsxs("div",{className:["mrt-area",z].filter(Boolean).join(" "),"data-invalid":lt||void 0,"data-disabled":H||void 0,"data-readonly":U||void 0,"data-expandable":g||void 0,children:[t.jsx(gt,{name:"retry-area",css:zt}),r!=null&&t.jsxs("div",{className:"mrt-area__head",children:[t.jsx("label",{className:"mrt-area__label",htmlFor:f,children:r}),m&&t.jsx("span",{className:"mrt-area__optional",children:d?"选填":"Optional"})]}),t.jsxs("div",{className:"mrt-area__box",children:[t.jsx("textarea",{...u,ref:e=>{O.current=e,typeof W=="function"?W(e):W&&(W.current=e)},id:f,className:["mrt-area__input",D].filter(Boolean).join(" "),rows:C,value:j,defaultValue:K,disabled:H,readOnly:U,maxLength:o,dir:u.dir??"auto","aria-label":u["aria-label"]??ht,"aria-invalid":lt||void 0,"aria-describedby":[q,G?M:null,k?x:null].filter(Boolean).join(" ")||void 0,"aria-keyshortcuts":b?"Meta+Enter Control+Enter":u["aria-keyshortcuts"],"data-gliding":et||void 0,onChange:e=>{j===void 0&&it(e.target.value),A==null||A(e)},onKeyDown:e=>{b&&e.key==="Enter"&&(e.metaKey||e.ctrlKey)&&!e.nativeEvent.isComposing&&e.keyCode!==229&&(e.preventDefault(),b(e.currentTarget.value)),F==null||F(e)}}),g&&!H&&t.jsx("button",{type:"button",className:"mrt-area__expand","aria-label":y?d?"收起输入框":"Less room":d?"展开输入框":"More room","aria-pressed":y,"aria-controls":f,onClick:J,children:t.jsx("span",{className:"mrt-area__swap",children:y?t.jsx(Ot,{}):t.jsx(qt,{})},y?"less":"more")})]}),(G||k)&&t.jsxs("div",{className:"mrt-area__foot",children:[t.jsx("p",{className:"mrt-area__message",id:M,dir:"auto","aria-live":pt(i)?"polite":void 0,children:G},pt(i)?"error":"hint"),k&&t.jsxs("span",{className:"mrt-area__count",id:x,"data-full":P===X||void 0,"data-over":P>X||void 0,children:[P.toLocaleString("en-US"),"/",X.toLocaleString("en-US")]})]})]})}const pt=r=>r!=null&&typeof r!="boolean"&&r!=="";function qt(){return t.jsx("svg",{viewBox:"0 0 24 24",width:"16",height:"16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M16.5 3h4.5v4.5M21 3l-6 6M7.5 21H3v-4.5M3 21l6-6"})})}function Ot(){return t.jsx("svg",{viewBox:"0 0 24 24",width:"16",height:"16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"M14.5 5v4.5H19M14.5 9.5 20 4M9.5 19v-4.5H5M9.5 14.5 4 20"})})}const zt=`
/* Colors and motion as variables – override them on .mrt-area (see Theming in the docs) */
.mrt-area {
  --mrt-area-title: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-area-ink: var(--mrt-theme-ink, rgba(0, 0, 0, 0.88));
  --mrt-area-muted: var(--mrt-theme-muted, rgba(0, 0, 0, 0.61));
  --mrt-area-subtle: var(--mrt-theme-muted, rgba(0, 0, 0, 0.45));
  --mrt-area-faint: var(--mrt-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrt-area-icon: var(--mrt-theme-muted, rgba(0, 0, 0, 0.447));
  --mrt-area-surface: var(--mrt-theme-surface, #ffffff);
  --mrt-area-wash: rgba(0, 0, 0, 0.04);
  --mrt-area-readonly: rgba(0, 0, 0, 0.02);
  --mrt-area-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrt-area-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrt-area-shadow-focus: 0 0 0 1px var(--mrt-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrt-area-danger: var(--mrt-theme-danger, #c4320a);
  --mrt-area-danger-edge: color-mix(in srgb, var(--mrt-theme-red, #f04438) 55%, transparent);
  --mrt-area-danger-edge-focus: rgba(229, 72, 77, 0.8);
  --mrt-area-focus: var(--mrt-theme-focus, rgba(0, 96, 226, 0.7));
  --mrt-area-ease: var(--mui-ease-out);

  --fs: 13px;
  --lh: 20px;

  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrt-area-ink);
  -webkit-font-smoothing: antialiased;
}
/* Touch screens: 16px text, so iOS doesn't zoom in on focus */
@media (pointer: coarse) {
  .mrt-area { --fs: 16px; --lh: 24px; }
}

.mrt-area__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrt-area__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrt-area-title); overflow-wrap: anywhere; cursor: default; }
.mrt-area__optional { flex: none; font-size: 12px; line-height: 16px; color: var(--mrt-area-subtle); }

/* The box: white, a hairline shadow as its edge; hover and focus only make that edge firmer */
.mrt-area__box {
  position: relative;
  display: flex;
  min-width: 0;
  border-radius: var(--mrt-theme-radius, 8px);
  background: var(--mrt-area-surface);
  box-shadow: var(--mrt-area-shadow);
  cursor: text;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
.mrt-area__box:hover { box-shadow: var(--mrt-area-shadow-hover); }
.mrt-area__box:focus-within { box-shadow: var(--mrt-area-shadow-focus); }
.mrt-area[data-invalid] .mrt-area__box { box-shadow: 0 0 0 1px var(--mrt-area-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); animation: mrt-area-nudge 320ms var(--mrt-area-ease); }
.mrt-area[data-invalid] .mrt-area__box:focus-within { box-shadow: 0 0 0 1px var(--mrt-area-danger-edge-focus), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrt-area[data-readonly] .mrt-area__box { background: var(--mrt-area-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.08); cursor: default; }
.mrt-area[data-disabled] .mrt-area__box { background: var(--mrt-area-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrt-area[data-disabled] { opacity: 0.55; }

.mrt-area__input {
  display: block;
  flex: 1;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 7px 10px;
  border: 0;
  border-radius: inherit;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: var(--fs);
  line-height: var(--lh);
  color: var(--mrt-area-ink);
  overflow-wrap: anywhere;
  resize: none;
  overflow-y: hidden;
  scrollbar-width: thin;
  -webkit-appearance: none;
  appearance: none;
}
/* The corner button keeps clear of the text */
.mrt-area[data-expandable] .mrt-area__input { padding-inline-end: 36px; }
.mrt-area__input::placeholder { color: var(--mrt-area-faint); opacity: 1; }
.mrt-area__input:disabled { cursor: not-allowed; }
.mrt-area__input[data-gliding] { transition: height 300ms var(--mrt-area-ease); }

/* More room: a small ghost button in the top corner */
.mrt-area__expand {
  font: inherit;
  position: absolute;
  top: 4px;
  inset-inline-end: 4px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--mrt-area-icon);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
.mrt-area__expand:hover { background: var(--mrt-area-wash); color: var(--mrt-area-ink); }
.mrt-area__expand:focus-visible { outline: 2px solid var(--mrt-area-focus); outline-offset: -2px; }
.mrt-area__expand svg { display: block; }
.mrt-area__swap { display: grid; animation: mrt-area-swap 280ms var(--mrt-area-ease); }
@media (pointer: coarse) {
  .mrt-area__expand { width: 32px; height: 32px; }
  .mrt-area__expand::before { content: ""; position: absolute; inset: -4px; }
  .mrt-area[data-expandable] .mrt-area__input { padding-inline-end: 42px; }
}

/* Under the field: the hint, or the error in its place, and the count */
.mrt-area__foot { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.mrt-area__message {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--mrt-area-subtle);
  overflow-wrap: anywhere;
  animation: mrt-area-message 260ms var(--mrt-area-ease);
}
.mrt-area[data-invalid] .mrt-area__message { color: var(--mrt-area-danger); }
.mrt-area__count { flex: none; margin-left: auto; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mrt-area-faint); transition: color 140ms ease; }
.mrt-area__count[data-full] { color: var(--mrt-area-muted); }
.mrt-area__count[data-over] { color: var(--mrt-area-danger); }

@keyframes mrt-area-nudge {
  30% { transform: translateX(-3px); }
  65% { transform: translateX(2px); }
}
@keyframes mrt-area-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}
@keyframes mrt-area-swap {
  from { opacity: 0; transform: scale(0.6); filter: blur(2px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrt-area *, .mrt-area[data-invalid] .mrt-area__box { animation-duration: 1ms !important; }
  .mrt-area__box, .mrt-area__input[data-gliding] { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrt-area {
  --mrt-area-title: var(--mrt-theme-ink, rgba(255, 255, 255, 0.92));
  --mrt-area-ink: var(--mrt-theme-ink, rgba(255, 255, 255, 0.9));
  --mrt-area-muted: var(--mrt-theme-muted, rgba(255, 255, 255, 0.62));
  --mrt-area-subtle: var(--mrt-theme-muted, rgba(255, 255, 255, 0.46));
  --mrt-area-faint: var(--mrt-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrt-area-icon: var(--mrt-theme-muted, rgba(255, 255, 255, 0.5));
  --mrt-area-surface: var(--mrt-theme-surface, #1c1c1e);
  --mrt-area-wash: rgba(255, 255, 255, 0.07);
  --mrt-area-readonly: rgba(255, 255, 255, 0.03);
  --mrt-area-shadow: 0 0 0 0.5px var(--mrt-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-shadow-hover: 0 0 0 0.5px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-shadow-focus: 0 0 0 1px var(--mrt-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrt-area-danger: var(--mrt-theme-danger, #ff8a7a);
  --mrt-area-danger-edge: color-mix(in srgb, var(--mrt-theme-red, #ff6b5f) 50%, transparent);
  --mrt-area-danger-edge-focus: rgba(255, 99, 105, 0.75);
  --mrt-area-focus: var(--mrt-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrt-area[data-readonly] .mrt-area__box,
:where(.dark, [data-theme="dark"]) .mrt-area[data-disabled] .mrt-area__box { box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12); }
.mrt-area:not([data-agent-tones="reference"] *) {
  --mrt-theme-muted:var(--mui-muted); --mrt-theme-placeholder:var(--mui-placeholder);
  --mrt-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;function xt(r){return JSON.stringify(r,Object.keys(r).sort())}function Ht(r){return t.jsx(Ut,{...r},xt(r.route))}function Ut({route:r,title:s,detail:i,initialExecutorId:m,initialFeedback:h="",executors:c,evidence:d,feedbackLabel:C,feedbackRows:I,feedbackLimit:g,feedbackRequired:B,executorLabel:w,triggerLabel:R,submitLabel:b,submitAriaLabel:z,id:D,ariaLabelledBy:tt,disabled:j=!1,locale:K,onDraftChange:A,onCancel:F,onRefresh:H,onSubmit:U}){var St,Nt;const o=K==="zh",W=r.kind==="independent_ticket",q=n.useId(),u=D??q,l=n.useRef(null),f=n.useRef(null),M=n.useRef(null),[x,O]=n.useState(!1),[V,it]=n.useState(!1),[$,st]=n.useState(!1),[dt,y]=n.useState(""),[et,rt]=n.useState(!1),[p,lt]=n.useState(m),[G,X]=n.useState(h),P=()=>({evidence:d,source:m}),[k,ht]=n.useState(P),_=n.useRef(null),J=n.useRef(null),e=$||j,v=G.trim(),S=!!k.evidence||B,N=k.evidence?Math.min(g??2e3,2e3):g,mt=N!=null&&v.length>N,E=(St=k.evidence)==null?void 0:St.target,ct=!!E!=!!d||E&&d&&(xt(E)!==xt(d.target)||k.source!==m||((Nt=k.evidence)==null?void 0:Nt.model)!==d.model),Z=!!_.current&&!et,at=!!ct||et,wt={builtin:o?"内置模型":"Built-in model",codex:"Codex CLI","claude-code":"Claude Code",agy:"AGY CLI"},Q=c.map(({id:a,label:L,enabled:ot,available:T,reason:ut})=>({value:a,label:L||wt[a]||a,disabled:!ot||!T,description:ot?T?void 0:ut||(o?"未安装":"Not installed"):o?"已停用":"Disabled"}));p&&!Q.some(a=>a.value===p)&&Q.unshift({value:p,label:wt[p]||p,disabled:!0,description:o?"当前执行器不可用":"Executor unavailable"});const nt=Q.find(a=>a.value===p),yt=!!U&&!e&&!!p.trim()&&!!nt&&!nt.disabled&&!mt&&(!S||!!v)&&(!at||Z);n.useLayoutEffect(()=>()=>{var a;return(a=J.current)==null?void 0:a.abort()},[]),n.useLayoutEffect(()=>{var a,L;V?(a=l.current)==null||a.focus():x&&!e&&((L=M.current)==null||L.focus())},[x,e,V]);function kt(a,L){(a!==p||L.trim()!==v)&&(_.current=null),lt(a),X(L),y(""),A==null||A(a,L)}function _t(){ht(P()),rt(!1),y(""),_.current=null}function bt(){var a;J.current||(O(!1),(a=f.current)==null||a.focus(),F==null||F())}function Rt(){if(x){bt();return}!_.current&&!et&&!G.trim()&&_t(),O(!0)}async function jt(){var L,ot;if(!yt||!x||J.current)return;const a=new AbortController;J.current=a,st(!0),y("");try{const T=p===k.source?(L=k.evidence)==null?void 0:L.model:void 0,ut=_.current??{route:{...r},body:{executorId:p,...v?{feedback:v}:{},...E?{feedbackTarget:{...E},requestId:crypto.randomUUID(),...T!==void 0?{model:T}:{}}:{}}};if(E&&(_.current=ut),await U(ut,a.signal),a.signal.aborted)return;_.current=null,it(!0),O(!1)}catch(T){if(a.signal.aborted)return;(ot=M.current)==null||ot.focus(),E&&(T==null?void 0:T.status)===409?(_.current=null,rt(!0)):y(T instanceof Error&&T.message||(o?"提交失败，已保留输入。":"Submission failed. Your draft is saved."))}finally{a.signal.aborted||(J.current=null,st(!1))}}const Mt=b??(E?o?"提交修改意见":"Request changes":o?"确认重试":"Confirm retry");return t.jsxs("div",{className:"mrt mui-anim",children:[t.jsx(gt,{name:"RetryTaskForm",css:Vt}),t.jsxs("div",{className:"mrt-row",children:[t.jsxs("div",{children:[t.jsx("div",{className:"mrt-title",id:q+"-title",children:s}),!V&&i&&t.jsx("div",{className:"mrt-detail",children:i})]}),t.jsx("span",{role:"status",ref:l,tabIndex:V?-1:void 0,children:V&&(o?"已提交":"Submitted")}),!V&&t.jsx(Y,{ref:f,variant:"secondary",disabled:$||!x&&j,"aria-controls":u,"aria-expanded":x,onClick:Rt,children:R??(d?o?"提出修改":"Give feedback":o?"重试":"Retry")})]}),t.jsx("div",{className:"mrt-slide","data-open":x,inert:!x,"aria-hidden":!x,children:t.jsx("div",{className:"mrt-clip",children:t.jsxs("form",{id:u,"aria-labelledby":tt??q+"-title","aria-busy":$,noValidate:!0,onKeyDown:a=>{a.key==="Escape"&&!a.defaultPrevented&&!a.nativeEvent.isComposing&&a.keyCode!==229&&(a.preventDefault(),a.stopPropagation(),bt())},onSubmit:a=>{a.preventDefault(),jt()},children:[k.evidence&&t.jsx("div",{className:"mrt-target",children:k.evidence.summary}),t.jsx(Lt,{label:w??(W?o?"研发执行器":"Developer":o?"执行器":"Executor"),options:Q,value:p,placeholder:o?"选择执行器":"Choose executor",disabled:e||!Q.length,error:(nt==null?void 0:nt.description)??(Q.length?void 0:o?"暂无可用执行器":"No executors available"),onChange:a=>kt(a,G)}),t.jsx(It,{ref:M,zh:o,label:C??(E?o?"修改意见":"Requested changes":o?"反馈":"Feedback"),optional:!S,required:S,softLimit:N,counter:!0,expandable:!0,expandedRows:12,minRows:I??(W?2:3),error:mt?o?"超出字数限制，请缩短内容。":"Shorten your feedback to fit the limit.":void 0,placeholder:o?"下一次尝试需要调整什么？":"What should change on the next attempt?",onSubmitShortcut:()=>void jt(),value:G,onChange:a=>kt(p,a.currentTarget.value),disabled:e}),dt&&t.jsx("div",{role:"alert",children:dt}),at&&t.jsxs("div",{className:"mrt-notice",role:"alert",children:[t.jsx("span",{children:Z?o?"证据已更新。可重发原请求，或核对最新版本。":"Evidence changed. Resend the original request or review the new version.":o?"证据已变化，请重新核对后提交。":"Evidence changed. Review the latest version before submitting."}),ct&&d?t.jsxs(t.Fragment,{children:[t.jsx("div",{children:d.summary}),t.jsx(Y,{disabled:e,variant:"secondary",onClick:()=>{var a;_t(),(a=M.current)==null||a.focus()},children:o?"使用最新版本":"Use latest"})]}):H&&t.jsx(Y,{disabled:e,variant:"secondary",onClick:()=>H(),children:o?"刷新证据":"Refresh evidence"})]}),t.jsxs("div",{className:"mrt-footer",children:[t.jsx(Y,{variant:"ghost",disabled:$,onClick:bt,children:o?"取消":"Cancel"}),t.jsx(Y,{type:"submit","aria-label":z,loading:$,disabled:!yt&&!$,children:Z&&at?o?"重发原请求":"Resend original":Mt})]})]})})})]})}const Vt=`
.mrt{width:100%;font:13px/20px var(--mui-font);color:var(--mui-text);overflow-wrap:anywhere}
.mrt-row,.mrt-footer{display:flex;align-items:center;gap:8px}
.mrt-row>div{min-width:0;flex:1}
.mrt-title{font-weight:var(--mui-weight-medium)}
.mrt-detail,.mrt-target,.mrt [role=status]{color:var(--mui-muted);font-size:12px}
.mrt [role=alert]{color:var(--mui-red);font-size:12px}
.mrt-row>button{flex-shrink:0;max-width:55%}
.mrt-slide{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 300ms var(--mui-ease-out),opacity 160ms var(--mui-ease-out)}
.mrt-slide[data-open=true]{grid-template-rows:1fr;opacity:1}
.mrt-clip{min-width:0;min-height:0;overflow:clip;overflow-clip-margin:5px}
.mrt form{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin:14px 0 0;padding:14px 0 0;border-top:1px solid var(--mui-line)}
.mrt-notice{display:grid;justify-items:start;gap:6px}
.mrt-footer{justify-content:flex-end;flex-wrap:wrap}
@media(prefers-reduced-motion:reduce){.mrt-slide{transition:none}}
`;function Gt({kind:r}){return r==="select"?t.jsx(Tt,{kind:"select"}):r==="text-area"?t.jsx(It,{label:"Company context",defaultValue:`We're Acme, a 40-person B2B company selling scheduling software to clinics in Germany and Austria.
Common terms: MRR, churn, onboarding call, practice (= customer).
Answer in English unless someone writes in German.`,hint:"Added to every chat in this workspace.",expandedRows:12,maxLength:2e3,expandable:!0,counter:!0}):t.jsxs(t.Fragment,{children:[t.jsx("style",{href:"mrt-demo",precedence:"default",children:'.mrt-actions{font:13px/1.42854 Inter,ui-sans-serif,system-ui,-apple-system,sans-serif;color:#0a0a0a}:where(.dark,[data-theme="dark"]) .mrt-actions{color:#ededed}'}),t.jsxs("div",{className:"mrt-actions",style:{display:"flex",alignItems:"center",justifyContent:"center",gap:8},children:[t.jsx("span",{children:t.jsx(Y,{variant:"ghost",children:"Cancel"})}),t.jsx("span",{children:t.jsx(Y,{variant:"secondary",icon:t.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:[t.jsx("path",{d:"M16.5 7.5S13.19 3 12 3 7.5 7.5 7.5 7.5M12 4v11"}),t.jsx("path",{d:"M3 16.5v1.5A3 3 0 0 0 6 21h12a3 3 0 0 0 3-3v-1.5"})]}),children:"Upload"})}),t.jsx("span",{children:t.jsx(Y,{iconRight:t.jsxs("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:[t.jsx("path",{d:"M12 5.5V19"}),t.jsx("path",{d:"M18 11s-4.42-6-6-6-6 6-6 6"})]}),children:"Send"})})]})]})}function Yt({scene:r,zh:s}){const[i,m]=n.useState(),[h,c]=n.useState(1),[d,C]=n.useState(!1),I=r==="task",g=["evidence","conflict","interrupted"].includes(r),B={threadId:"thread-7",ticketId:"ticket-42"};return t.jsxs("div",{style:{textAlign:"left",minWidth:0},children:[t.jsx(Ht,{title:s?"修复结账页的窄屏布局":"Fix checkout on narrow screens",detail:g?s?"等待复核 · 第 2 次交付":"Ready for review · Attempt 2":s?"验证失败 · 付款按钮超出屏幕":"Verification failed · Pay button is off screen",route:I?{...B,kind:"independent_ticket",assignmentId:"dev-2"}:{...B,kind:"plan_item",planId:"plan-1",itemId:"checkout"},initialExecutorId:"codex",locale:s?"zh":"en",executors:[{id:"codex",label:"Codex CLI",available:!0,enabled:!0},{id:"claude-code",label:"Claude Code",available:!0,enabled:!0},{id:"agy",label:"AGY CLI",available:!1,enabled:!0,reason:s?"此工作区未安装":"Not installed in this workspace"}],evidence:g?{target:{kind:"browser_case",sourceAssignmentId:"dev-2",verificationId:"check-2",caseId:"checkout",viewport:"390x844",contentId:"checkout-v"+h},summary:(s?"结账页":"Checkout")+" · 390 × 844 · v"+h,model:"gpt-5"}:void 0,onRefresh:()=>c(w=>w+1),onSubmit:async(w,R)=>{if(await new Promise(b=>{const z=window.setTimeout(b,650);R.addEventListener("abort",()=>{window.clearTimeout(z),b()},{once:!0})}),!R.aborted){if(!d){if(C(!0),r==="failure")throw Error(s?"请求超时，请重试。":"Request timed out. Try again.");if(r==="conflict")throw Object.assign(Error("Conflict"),{status:409});if(r==="interrupted")throw c(b=>b+1),Error(s?"未收到确认。":"No acknowledgement received.")}m(w)}}}),i&&t.jsxs("div",{style:{font:"13px/20px var(--mui-font)",marginTop:16,color:"var(--mui-text)"},children:[s?"本地请求预览，未发送":"Local request preview · Nothing was sent",t.jsx("pre",{style:{fontSize:12,whiteSpace:"pre-wrap",overflowWrap:"anywhere"},children:JSON.stringify(i,null,2)})]})]})}function Zt({zh:r,detail:s}){const[i,m]=n.useState("plan"),[h,c]=n.useState(0);return t.jsxs("div",{className:"mpde-demo-content",children:[s&&t.jsxs("div",{className:"mpic-controls",children:[t.jsxs("select",{"aria-label":r?"演示场景":"Example",value:i,onChange:d=>m(d.target.value),children:[t.jsx("option",{value:"plan",children:r?"计划项重试":"Plan item"}),t.jsx("option",{value:"task",children:r?"独立研发任务":"Independent task"}),t.jsx("option",{value:"failure",children:r?"首次提交失败":"First request fails"}),t.jsx("option",{value:"evidence",children:r?"针对证据提出修改":"Evidence feedback"}),t.jsx("option",{value:"conflict",children:r?"证据冲突":"Version conflict"}),t.jsx("option",{value:"interrupted",children:r?"回执丢失":"Lost response"}),t.jsx("option",{value:"select",children:"Select"}),t.jsx("option",{value:"text-area",children:"Text Area"}),t.jsx("option",{value:"button",children:"Button"})]}),t.jsx("button",{type:"button",onClick:()=>c(d=>d+1),children:r?"重置":"Reset"})]}),i==="select"||i==="text-area"||i==="button"?t.jsx("div",{style:{width:"100%",maxWidth:420,margin:"auto",textAlign:"left"},children:t.jsx(Gt,{kind:i},i+h)}):t.jsx(Yt,{scene:i,zh:r},i+h)]})}export{Gt as Reference,Zt as default};
