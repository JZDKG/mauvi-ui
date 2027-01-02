import{r as n,a as de,j as t,C as pe}from"./index-D1fMJjp4.js";function ve({options:r,value:D,defaultValue:ee=null,onChange:E,placeholder:T="Choose…",label:v,hint:A,error:b,optional:se=!1,size:B="md",disabled:u=!1,name:O,required:te,id:re,className:ae,"aria-label":I,ref:k}){const w=n.useId(),L=re??`${w}-trigger`,R=`${w}-list`,S=`${w}-label`,W=`${w}-message`,Y=e=>`${w}-option-${e}`,[oe,ie]=n.useState(ee),p=D!==void 0?D:oe,c=r.find(e=>e.value===p)??null,[o,q]=n.useState(!1),[l,m]=n.useState(-1),[i,F]=n.useState(null),[C,U]=n.useState(null),y=n.useRef(null),_=n.useRef(null),f=n.useRef({text:"",at:0}),G=!!b,M=N(b)?b:N(A)?A:null,ne=he.includes(B)?B:"md",j=e=>e>=0&&e<r.length&&!r[e].disabled,$=()=>r.findIndex(e=>!e.disabled),le=()=>{for(let e=r.length-1;e>=0;e--)if(!r[e].disabled)return e;return-1},V=(e,s)=>{for(let a=e+s;a>=0&&a<r.length;a+=s)if(!r[a].disabled)return a;return e},Z=e=>{if(u||!r.length)return;const s=r.findIndex(a=>a.value===p);m(j(s)?s:$()),q(!0)},x=(e=!0)=>{var s;q(!1),U(null),F(null),e&&((s=y.current)==null||s.focus({preventScroll:!0}))},H=e=>{if(!j(e))return;const s=r[e];D===void 0&&ie(s.value),s.value!==p&&(E==null||E(s.value,s)),x()},J=()=>{var X;const e=y.current;if(!e)return;const s=e.getBoundingClientRect(),a=4,h=8,z=window.innerHeight-s.bottom-a-h,g=s.top-a-h,d=Math.min(((X=_.current)==null?void 0:X.scrollHeight)??280,288),K=z<Math.min(d,160)&&g>z,Q=Math.min(window.innerWidth-h*2,Math.max(s.width,180)),me=Math.min(Math.max(h,s.left),window.innerWidth-Q-h);F({top:K?s.top-a:s.bottom+a,left:me,width:Q,maxHeight:Math.max(120,Math.min(288,K?g:z)),up:K})};n.useLayoutEffect(()=>{if(!o)return;const e=_.current;e&&"showPopover"in e&&!e.matches(":popover-open")&&e.showPopover(),J();const s=()=>J();return window.addEventListener("resize",s),window.addEventListener("scroll",s,!0),()=>{window.removeEventListener("resize",s),window.removeEventListener("scroll",s,!0),e&&"hidePopover"in e&&e.matches(":popover-open")&&e.hidePopover()}},[o]),de(o,e=>x(e==="escape"),{inside:()=>[_.current],trigger:()=>y.current,onFocusOut:!0}),n.useEffect(()=>{o&&(u||!r.length)?x(!1):o&&!j(l)&&m($())},[o,u,r,l]),n.useLayoutEffect(()=>{var s;if(!o||l<0)return;const e=(s=_.current)==null?void 0:s.querySelector(`[data-index="${l}"]`);e&&(U({top:e.offsetTop,height:e.offsetHeight}),e.scrollIntoView({block:"nearest"}))},[l,o,i]);const P=e=>{const s=Date.now();f.current.text=s-f.current.at>700?e:f.current.text+e,f.current.at=s;const a=f.current.text.toLowerCase(),h=o?l:r.findIndex(d=>d.value===p),g=[...r.keys()].map(d=>(d+h+(a.length===1?1:0)+r.length)%r.length).find(d=>j(d)&&r[d].label.toLowerCase().startsWith(a));g!==void 0&&(o?m(g):H(g))},ce=e=>{if(!(u||e.nativeEvent.isComposing||e.keyCode===229)){if(!o){e.key==="ArrowDown"||e.key==="ArrowUp"||e.key==="Enter"||e.key===" "?(e.preventDefault(),Z()):e.key.length===1&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&P(e.key);return}switch(e.key){case"ArrowDown":e.preventDefault(),m(s=>V(s,1));break;case"ArrowUp":e.preventDefault(),m(s=>V(s,-1));break;case"Home":case"PageUp":e.preventDefault(),m($());break;case"End":case"PageDown":e.preventDefault(),m(le());break;case"Enter":case" ":e.preventDefault(),e.key===" "&&Date.now()-f.current.at<700?P(" "):H(l);break;case"Escape":e.preventDefault(),x();break;case"Tab":x(!1);break;default:e.key.length===1&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&P(e.key)}}};return t.jsxs("div",{className:["mrs-select",ae].filter(Boolean).join(" "),"data-size":ne,"data-open":o||void 0,"data-invalid":G||void 0,"data-disabled":u||void 0,children:[t.jsx(pe,{name:"research-select",css:xe}),v!=null&&t.jsxs("div",{className:"mrs-select__head",children:[t.jsx("label",{className:"mrs-select__label",id:S,htmlFor:L,children:v}),se&&t.jsx("span",{className:"mrs-select__optional",children:"Optional"})]}),t.jsxs("button",{ref:e=>{y.current=e,typeof k=="function"?k(e):k&&(k.current=e)},id:L,type:"button",className:"mrs-select__trigger",role:"combobox","aria-haspopup":"listbox","aria-expanded":o,"aria-controls":R,"aria-activedescendant":o&&l>=0?Y(l):void 0,"aria-label":I,"aria-labelledby":I?void 0:v!=null?`${S} ${L}`:void 0,"aria-describedby":M?W:void 0,"aria-invalid":G||void 0,"aria-required":te||void 0,disabled:u,onClick:()=>o?x():Z(),onKeyDown:ce,children:[(c==null?void 0:c.icon)&&t.jsx("span",{className:"mrs-select__icon","aria-hidden":"true",children:c.icon}),t.jsx("span",{className:"mrs-select__value","data-empty":c?void 0:"",title:c==null?void 0:c.label,children:c?c.label:T}),t.jsx("span",{className:"mrs-select__chevron","aria-hidden":"true",children:t.jsx(ue,{})})]}),O&&t.jsx("input",{type:"hidden",name:O,value:p??""}),o&&t.jsxs("div",{ref:_,id:R,className:"mrs-select__list",role:"listbox","aria-labelledby":v!=null?S:void 0,"aria-label":v==null?I??T:void 0,popover:"manual","data-up":(i==null?void 0:i.up)||void 0,style:i?{top:i.up?void 0:i.top,bottom:i.up?window.innerHeight-i.top:void 0,left:i.left,width:i.width,maxHeight:i.maxHeight}:void 0,onPointerLeave:()=>m(-1),children:[C&&t.jsx("span",{className:"mrs-select__glow","aria-hidden":"true",style:{transform:`translateY(${C.top}px)`,height:C.height}}),r.map((e,s)=>t.jsxs("div",{id:Y(s),className:"mrs-select__option",role:"option","data-index":s,"aria-selected":e.value===p,"aria-disabled":e.disabled||void 0,"data-active":s===l||void 0,onPointerMove:()=>e.disabled||s===l||m(s),onPointerDown:a=>a.preventDefault(),onClick:()=>H(s),children:[e.icon&&t.jsx("span",{className:"mrs-select__icon","aria-hidden":"true",children:e.icon}),t.jsxs("span",{className:"mrs-select__text",children:[t.jsx("span",{className:"mrs-select__option-label",children:e.label}),e.description&&t.jsx("span",{className:"mrs-select__option-hint",children:e.description})]}),t.jsx("span",{className:"mrs-select__check","aria-hidden":"true",children:e.value===p&&t.jsx(fe,{})})]},e.value))]}),M&&t.jsx("p",{className:"mrs-select__message",id:W,"aria-live":N(b)?"polite":void 0,children:M},N(b)?"error":"hint")]})}const he=["sm","md","lg"],N=r=>r!=null&&typeof r!="boolean"&&r!=="";function ue(){return t.jsx("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{d:"m7 10 5 5 5-5"})})}function fe(){return t.jsx("svg",{viewBox:"0 0 24 24",width:"14",height:"14",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:t.jsx("path",{className:"mrs-select__tick",d:"M5 12.5 9.5 17 19 7",pathLength:1})})}const xe=`
/* Colors and motion as variables – override them on .mrs-select (see Theming in the docs) */
.mrs-select {
  --mrs-select-title: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-select-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-select-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-select-faint: var(--mrs-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrs-select-icon: var(--mrs-theme-muted, rgba(0, 0, 0, 0.447));
  --mrs-select-surface: var(--mrs-theme-surface, #ffffff);
  --mrs-select-menu: var(--mrs-theme-surface, #ffffff);
  --mrs-select-glow: rgba(0, 0, 0, 0.045);
  --mrs-select-readonly: rgba(0, 0, 0, 0.02);
  --mrs-select-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrs-select-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-select-shadow-open: 0 0 0 1px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-select-shadow-menu: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 8px 24px -6px rgba(0, 0, 0, 0.14), 0 2px 6px -2px rgba(0, 0, 0, 0.06);
  --mrs-select-danger: var(--mrs-theme-danger, #c4320a);
  --mrs-select-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #f04438) 55%, transparent);
  --mrs-select-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-select-ease: var(--mui-ease-out);

  --h: 32px;
  --px: 10px;
  --fs: 13px;
  --radius: var(--mrs-theme-radius, 7px);

  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrs-select-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-select[data-size="sm"] { --h: 28px; --px: 8px; --radius: calc(var(--mrs-theme-radius, 7px) - 1px); }
.mrs-select[data-size="lg"] { --h: 36px; --px: 12px; --fs: 14px; --radius: calc(var(--mrs-theme-radius, 7px) + 1px); }
/* Touch screens: a comfortable tap height and 16px text */
@media (pointer: coarse) {
  .mrs-select { --fs: 16px; }
  .mrs-select[data-size="sm"] { --h: 34px; }
  .mrs-select[data-size="md"] { --h: 38px; }
  .mrs-select[data-size="lg"] { --h: 40px; }
}

.mrs-select__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrs-select__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrs-select-title); overflow-wrap: anywhere; cursor: default; }
.mrs-select__optional { flex: none; font-size: 12px; line-height: 16px; color: var(--mrs-select-subtle); }

/* The field: the Text Field's look – white, a hairline edge that firms up on hover and while open */
.mrs-select__trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  height: var(--h);
  min-width: 0;
  margin: 0;
  padding: 0 calc(var(--px) - 2px) 0 var(--px);
  border: 0;
  border-radius: var(--radius);
  background: var(--mrs-select-surface);
  box-shadow: var(--mrs-select-shadow);
  font: inherit;
  font-size: var(--fs);
  color: var(--mrs-select-ink);
  text-align: start;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
.mrs-select__trigger:hover { box-shadow: var(--mrs-select-shadow-hover); }
.mrs-select[data-open] .mrs-select__trigger { box-shadow: var(--mrs-select-shadow-open); }
.mrs-select__trigger:focus-visible { outline: 2px solid var(--mrs-select-focus); outline-offset: 2px; }
.mrs-select[data-invalid] .mrs-select__trigger { box-shadow: 0 0 0 1px var(--mrs-select-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-select__trigger:disabled { background: var(--mrs-select-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrs-select[data-disabled] { opacity: 0.55; }

.mrs-select__value { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mrs-select__value[data-empty] { color: var(--mrs-select-faint); }
.mrs-select__icon { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-icon); }
.mrs-select__icon > svg, .mrs-select__icon > img { display: block; width: 16px; height: 16px; }
.mrs-select__chevron { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-icon); transition: transform 240ms var(--mrs-select-ease); }
.mrs-select[data-open] .mrs-select__chevron { transform: rotate(180deg); }

/* The list: a white card in the top layer, at the field's edge */
.mrs-select__list {
  position: fixed;
  inset: auto;
  z-index: 1000;
  box-sizing: border-box;
  margin: 0;
  padding: 4px;
  border: 0;
  border-radius: 10px;
  background: var(--mrs-select-menu);
  box-shadow: var(--mrs-select-shadow-menu);
  color: var(--mrs-select-ink);
  font: inherit;
  overflow-x: hidden; overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  transform-origin: top center;
  animation: mrs-select-in 200ms var(--mrs-select-ease) both;
}
.mrs-select__list[data-up] { transform-origin: bottom center; }
.mrs-select__list::backdrop { display: none; }

/* One soft highlight that glides between the rows */
.mrs-select__glow {
  position: absolute;
  top: 0;
  left: 4px;
  right: 4px;
  border-radius: 6px;
  background: var(--mrs-select-glow);
  pointer-events: none;
  transition: transform 180ms var(--mrs-select-ease), height 180ms var(--mrs-select-ease);
}

.mrs-select__option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 6px 8px;
  box-sizing: border-box;
  border-radius: 6px;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  user-select: none;
}
.mrs-select__option[aria-disabled] { color: var(--mrs-select-faint); cursor: default; }
.mrs-select__option[aria-disabled] .mrs-select__icon { opacity: 0.5; }
.mrs-select__text { display: grid; flex: 1; min-width: 0; }
.mrs-select__option-label { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mrs-select__option[aria-selected="true"] .mrs-select__option-label { font-weight: var(--mui-weight-medium); }
.mrs-select__option-hint { overflow: hidden; font-size: 12px; line-height: 16px; white-space: nowrap; text-overflow: ellipsis; color: var(--mrs-select-subtle); }
.mrs-select__check { display: grid; flex: none; place-items: center; width: 16px; height: 16px; color: var(--mrs-select-ink); }
.mrs-select__tick { stroke-dasharray: 1; animation: mrs-select-draw 280ms 40ms var(--mrs-select-ease) both; }
@media (pointer: coarse) {
  .mrs-select__option { min-height: 40px; font-size: 15px; }
}

.mrs-select__message { margin: 0; font-size: 12px; line-height: 16px; color: var(--mrs-select-subtle); overflow-wrap: anywhere; animation: mrs-select-message 260ms var(--mrs-select-ease); }
.mrs-select[data-invalid] .mrs-select__message { color: var(--mrs-select-danger); }

@keyframes mrs-select-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
}
.mrs-select__list[data-up] { animation-name: mrs-select-in-up; }
@keyframes mrs-select-in-up {
  from { opacity: 0; transform: translateY(4px) scale(0.98); }
}
@keyframes mrs-select-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes mrs-select-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrs-select *, .mrs-select__list { animation-duration: 1ms !important; }
  .mrs-select__glow, .mrs-select__chevron, .mrs-select__trigger { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-select {
  --mrs-select-title: var(--mrs-theme-ink, rgba(255, 255, 255, 0.92));
  --mrs-select-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-select-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-select-faint: var(--mrs-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrs-select-icon: var(--mrs-theme-muted, rgba(255, 255, 255, 0.5));
  --mrs-select-surface: var(--mrs-theme-surface, #1c1c1e);
  --mrs-select-menu: var(--mrs-theme-surface, #1f1f22);
  --mrs-select-glow: rgba(255, 255, 255, 0.07);
  --mrs-select-readonly: rgba(255, 255, 255, 0.03);
  --mrs-select-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-open: 0 0 0 1px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-select-shadow-menu: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 32px -8px rgba(0, 0, 0, 0.6);
  --mrs-select-danger: var(--mrs-theme-danger, #ff8a7a);
  --mrs-select-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #ff6b5f) 50%, transparent);
  --mrs-select-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
.mrs-select:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;export{ve as S};
