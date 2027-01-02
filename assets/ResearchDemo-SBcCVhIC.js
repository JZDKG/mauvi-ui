import{r as m,j as e,C as W,a as ne}from"./index-DFn4PPT9.js";import{S as se}from"./research-select-2DaAbOq4.js";import{S as de}from"./effort-control-CoHy7Nc4.js";import"./react-XC8JrA8A.js";function te({label:s,description:d,placement:a="start",size:h="md",className:f,id:l,disabled:o,ref:g,"aria-describedby":v,...w}){const C=m.useId(),t=l??`${C}-input`,_=`${C}-desc`;return e.jsxs("div",{className:["mrs-switch",f].filter(Boolean).join(" "),"data-placement":a==="end"?"end":"start","data-size":h==="sm"?"sm":"md","data-disabled":o||void 0,children:[e.jsx(W,{name:"research-switch",css:le}),e.jsxs("label",{className:"mrs-switch__row",htmlFor:t,children:[e.jsxs("span",{className:"mrs-switch__control",children:[e.jsx("input",{...w,ref:g,id:t,type:"checkbox",role:"switch",className:"mrs-switch__input",disabled:o,"aria-describedby":[v,d?_:null].filter(Boolean).join(" ")||void 0}),e.jsx("span",{className:"mrs-switch__track","aria-hidden":"true",children:e.jsx("span",{className:"mrs-switch__thumb"})})]}),(s!=null||d!=null)&&e.jsxs("span",{className:"mrs-switch__text",children:[s!=null&&e.jsx("span",{className:"mrs-switch__label",children:s}),d!=null&&e.jsx("span",{className:"mrs-switch__desc",id:_,children:d})]})]})]})}const le=`
/* Colors and motion as variables – override them on .mrs-switch (see Theming in the docs) */
.mrs-switch {
  --mrs-switch-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-switch-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-switch-off: rgba(0, 0, 0, 0.12);
  --mrs-switch-off-hover: rgba(0, 0, 0, 0.18);
  --mrs-switch-on: var(--mrs-theme-primary, rgba(0, 0, 0, 0.88));
  --mrs-switch-on-hover: rgba(0, 0, 0, 0.78);
  --mrs-switch-thumb: #ffffff;
  --mrs-switch-thumb-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.04);
  --mrs-switch-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-switch-ease: var(--mui-ease-out);

  /* The track: --w × --h, the thumb --h minus 4px */
  --w: 32px;
  --h: 20px;

  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  color: var(--mrs-switch-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-switch[data-size="sm"] { --w: 26px; --h: 16px; }

.mrs-switch__row { display: flex; align-items: flex-start; gap: 10px; min-width: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
/* At the end: the text first, the switch on the far right */
.mrs-switch[data-placement="end"] .mrs-switch__row { flex-direction: row-reverse; justify-content: space-between; gap: 16px; }
.mrs-switch[data-disabled] .mrs-switch__row { cursor: not-allowed; opacity: 0.5; }

/* The switch sits on the first line of the label, centered on it */
.mrs-switch__control { position: relative; display: grid; flex: none; place-items: center; height: max(var(--h), 20px); }
.mrs-switch__input { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); margin: 0; opacity: 0; cursor: inherit; }
.mrs-switch__track {
  position: relative;
  display: block;
  width: var(--w);
  height: var(--h);
  border-radius: 999px;
  background: var(--mrs-switch-off);
  pointer-events: none;
  transition: background-color 200ms ease;
}
.mrs-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: calc(var(--h) - 4px);
  height: calc(var(--h) - 4px);
  border-radius: 999px;
  background: var(--mrs-switch-thumb);
  box-shadow: var(--mrs-switch-thumb-shadow);
  transition: transform 260ms var(--mrs-switch-ease), width 160ms var(--mrs-switch-ease);
}
.mrs-switch__row:hover .mrs-switch__input:not(:disabled):not(:checked) + .mrs-switch__track { background: var(--mrs-switch-off-hover); }
.mrs-switch__input:checked + .mrs-switch__track { background: var(--mrs-switch-on); }
.mrs-switch__row:hover .mrs-switch__input:not(:disabled):checked + .mrs-switch__track { background: var(--mrs-switch-on-hover); }
.mrs-switch__input:checked + .mrs-switch__track .mrs-switch__thumb { transform: translateX(calc(var(--w) - var(--h))); }
/* Pressed: the thumb stretches toward where it's going */
.mrs-switch__input:active:not(:disabled) + .mrs-switch__track .mrs-switch__thumb { width: calc(var(--h) + 1px); }
.mrs-switch__input:active:not(:disabled):checked + .mrs-switch__track .mrs-switch__thumb { transform: translateX(calc(var(--w) - var(--h) - 5px)); }
.mrs-switch__input:focus-visible + .mrs-switch__track { outline: 2px solid var(--mrs-switch-focus); outline-offset: 2px; }

.mrs-switch__text { display: grid; flex: 1; min-width: 0; }
.mrs-switch__label { color: var(--mrs-switch-ink); overflow-wrap: anywhere; }
.mrs-switch__desc { font-size: 12px; line-height: 16px; color: var(--mrs-switch-subtle); overflow-wrap: anywhere; }

/* Touch screens: a bigger switch and 15px text */
@media (pointer: coarse) {
  .mrs-switch { --w: 40px; --h: 24px; font-size: 15px; line-height: 22px; }
  .mrs-switch[data-size="sm"] { --w: 34px; --h: 20px; }
  .mrs-switch__control { height: max(var(--h), 22px); }
}

@media (prefers-reduced-motion: reduce) {
  .mrs-switch__track, .mrs-switch__thumb { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-switch {
  --mrs-switch-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-switch-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-switch-off: rgba(255, 255, 255, 0.16);
  --mrs-switch-off-hover: rgba(255, 255, 255, 0.22);
  --mrs-switch-on: var(--mrs-theme-primary, rgba(255, 255, 255, 0.9));
  --mrs-switch-on-hover: rgba(255, 255, 255, 0.8);
  --mrs-switch-thumb: #ffffff;
  --mrs-switch-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrs-switch__input:checked + .mrs-switch__track .mrs-switch__thumb { background: #161618; box-shadow: none; }
.mrs-switch__input:focus-visible{outline:2px solid #a1a1a6;outline-offset:2px}
:where(.dark,[data-theme="dark"]) .mrs-switch__input:focus-visible{outline-color:#6b6b70}
.mrs-switch__input{font:inherit;color:inherit}
.mrs-switch:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`;function M({label:s,value:d,onChange:a,disabled:h,required:f,maxLength:l,error:o,placeholder:g,clearLabel:v="Clear",multiline:w,numeric:C}){const t=m.useId(),_=m.useRef(null),R=!!d&&!h&&!w;function i(){var c;a(""),(c=_.current)==null||c.focus()}const j={id:t+"-input",className:"mrs-field__input",value:d,maxLength:l,disabled:h,placeholder:g,required:f,"aria-invalid":o?!0:void 0,"aria-describedby":[o?t+"-message":"",l?t+"-count":""].filter(Boolean).join(" ")||void 0,dir:"auto",onChange:c=>a(c.currentTarget.value),onKeyDown:c=>{c.key==="Escape"&&R&&!c.nativeEvent.isComposing&&c.keyCode!==229&&(c.preventDefault(),i())},ref:c=>{_.current=c}};return e.jsxs("div",{className:"mrs-field","data-size":"md","data-invalid":!!o||void 0,"data-disabled":h||void 0,children:[e.jsx(W,{name:"research-field",css:ce}),e.jsx("div",{className:"mrs-field__head",children:e.jsx("label",{className:"mrs-field__label",htmlFor:j.id,children:s})}),e.jsxs("div",{className:"mrs-field__box",onPointerDown:c=>{var S;c.target!==_.current&&!c.target.closest("button")&&(c.preventDefault(),(S=_.current)==null||S.focus())},children:[w?e.jsx("textarea",{...j,rows:2}):e.jsx("input",{...j,type:"text",autoCapitalize:"none",spellCheck:!1,inputMode:C?"numeric":void 0}),R&&e.jsx("button",{type:"button",className:"mrs-field__action","aria-label":v,tabIndex:-1,onClick:i,children:e.jsx(me,{})})]}),(o||l!=null)&&e.jsxs("div",{className:"mrs-field__foot",children:[e.jsx("p",{className:"mrs-field__message",id:t+"-message",dir:"auto","aria-live":o?"polite":void 0,children:o}),l!=null&&e.jsxs("span",{className:"mrs-field__count",id:t+"-count","data-full":d.length===l||void 0,"data-over":d.length>l||void 0,children:[d.length,"/",l]})]})]})}function me(){return e.jsx("svg",{viewBox:"0 0 24 24",width:"16",height:"16",fill:"currentColor","aria-hidden":"true",children:e.jsx("path",{d:"M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm3.53 12.22a.75.75 0 1 1-1.06 1.06L12 13.06l-2.47 2.47a.75.75 0 0 1-1.06-1.06L10.94 12 8.47 9.53a.75.75 0 0 1 1.06-1.06L12 10.94l2.47-2.47a.75.75 0 1 1 1.06 1.06L13.06 12l2.47 2.47Z"})})}const ce=`
.mrs-field__box:has(textarea){height:auto;min-height:52px;padding-block:6px}
.mrs-field textarea.mrs-field__input{height:auto;resize:vertical;min-height:40px;white-space:pre-wrap}
 /* Colors and motion as variables – override them on .mrs-field (see Theming in the docs) */
.mrs-field {
  --mrs-field-title: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-field-ink: var(--mrs-theme-ink, rgba(0, 0, 0, 0.88));
  --mrs-field-muted: var(--mrs-theme-muted, rgba(0, 0, 0, 0.61));
  --mrs-field-subtle: var(--mrs-theme-muted, rgba(0, 0, 0, 0.45));
  --mrs-field-faint: var(--mrs-theme-placeholder, rgba(0, 0, 0, 0.3));
  --mrs-field-icon: var(--mrs-theme-muted, rgba(0, 0, 0, 0.447));
  --mrs-field-surface: var(--mrs-theme-surface, #ffffff);
  --mrs-field-wash: rgba(0, 0, 0, 0.04);
  --mrs-field-readonly: rgba(0, 0, 0, 0.02);
  --mrs-field-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(0, 0, 0, 0.08)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mrs-field-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.13)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-field-shadow-focus: 0 0 0 1px var(--mrs-theme-border-strong, rgba(0, 0, 0, 0.28)), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --mrs-field-danger: var(--mrs-theme-danger, #c4320a);
  --mrs-field-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #f04438) 55%, transparent);
  --mrs-field-danger-edge-focus: rgba(229, 72, 77, 0.8);
  --mrs-field-focus: var(--mrs-theme-focus, rgba(0, 96, 226, 0.7));
  --mrs-field-ease: var(--mui-ease-out);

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
  color: var(--mrs-field-ink);
  -webkit-font-smoothing: antialiased;
}
.mrs-field[data-size="sm"] { --h: 28px; --px: 8px; --fs: 13px; --radius: calc(var(--mrs-theme-radius, 7px) - 1px); }
.mrs-field[data-size="lg"] { --h: 36px; --px: 12px; --fs: 14px; --radius: calc(var(--mrs-theme-radius, 7px) + 1px); }
/* Touch screens: a comfortable tap height, and 16px text so iOS doesn't zoom in on focus */
@media (pointer: coarse) {
  .mrs-field { --fs: 16px; }
  .mrs-field[data-size="sm"] { --h: 34px; }
  .mrs-field[data-size="md"] { --h: 38px; }
  .mrs-field[data-size="lg"] { --h: 40px; }
}

.mrs-field__head { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.mrs-field__label { min-width: 0; font-weight: var(--mui-weight-medium); color: var(--mrs-field-title); overflow-wrap: anywhere; cursor: default; }

/* The box: white, a hairline shadow as its edge; hover and focus only make that edge firmer */
.mrs-field__box {
  display: flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: var(--h);
  min-width: 0;
  padding-block: 0;
  padding-inline: var(--px) calc(var(--px) - 4px);
  border-radius: var(--radius);
  background: var(--mrs-field-surface);
  box-shadow: var(--mrs-field-shadow);
  cursor: text;
  transition: box-shadow 140ms ease, background-color 140ms ease;
}
/* Without a button at the end, both sides sit at the same distance */
.mrs-field__box:not(:has(.mrs-field__action)) { padding-inline-end: var(--px); }
.mrs-field__box:hover { box-shadow: var(--mrs-field-shadow-hover); }
.mrs-field__box:focus-within { box-shadow: var(--mrs-field-shadow-focus); }
.mrs-field[data-invalid] .mrs-field__box { box-shadow: 0 0 0 1px var(--mrs-field-danger-edge), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-field[data-invalid] .mrs-field__box:focus-within { box-shadow: 0 0 0 1px var(--mrs-field-danger-edge-focus), 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
.mrs-field[data-disabled] .mrs-field__box { background: var(--mrs-field-readonly); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06); cursor: not-allowed; }
.mrs-field[data-disabled] { opacity: 0.55; }
.mrs-field[data-invalid] .mrs-field__box { animation: mrs-field-nudge 320ms var(--mrs-field-ease); }

.mrs-field__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: var(--fs);
  color: var(--mrs-field-ink);
  text-overflow: ellipsis;
  -webkit-appearance: none;
  appearance: none;
}
.mrs-field__input::placeholder { color: var(--mrs-field-faint); opacity: 1; }
.mrs-field__input:disabled { cursor: not-allowed; }
.mrs-field__action {
  display: grid;
  place-items: center;
  flex: none;
  width: calc(var(--h) - 8px);
  height: calc(var(--h) - 8px);
  position: relative;
  max-width: 26px;
  max-height: 26px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--mrs-field-icon);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 140ms ease, color 140ms ease;
}
/* Touch screens: bigger buttons and a hit area that reaches past them */
@media (pointer: coarse) {
  .mrs-field__action { width: 32px; height: 32px; max-width: none; max-height: none; }
  .mrs-field__action::before { content: ""; position: absolute; inset: -4px; }
}
.mrs-field__action:hover:not(:disabled) { background: var(--mrs-field-wash); color: var(--mrs-field-ink); }
.mrs-field__action:focus-visible { outline: 2px solid var(--mrs-field-focus); outline-offset: -2px; }
.mrs-field__action:disabled { opacity: 0.4; cursor: default; }
.mrs-field__action svg { display: block; }

/* Under the field: the hint, or the error in its place, and the count */
.mrs-field__foot { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.mrs-field__message {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  color: var(--mrs-field-subtle);
  overflow-wrap: anywhere;
  animation: mrs-field-message 260ms var(--mrs-field-ease);
}
.mrs-field[data-invalid] .mrs-field__message { color: var(--mrs-field-danger); }
.mrs-field__count { flex: none; margin-left: auto; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mrs-field-faint); transition: color 140ms ease; }
.mrs-field__count[data-over] { color: var(--mrs-field-danger); }
.mrs-field__count[data-full] { color: var(--mrs-field-muted); }

@keyframes mrs-field-nudge {
  30% { transform: translateX(-3px); }
  65% { transform: translateX(2px); }
}
@keyframes mrs-field-message {
  from { opacity: 0; transform: translateY(-3px); filter: blur(2px); }
}
@media (prefers-reduced-motion: reduce) {
  .mrs-field *, .mrs-field[data-invalid] .mrs-field__box { animation-duration: 1ms !important; }
  .mrs-field__box { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mrs-field {
  --mrs-field-title: var(--mrs-theme-ink, rgba(255, 255, 255, 0.92));
  --mrs-field-ink: var(--mrs-theme-ink, rgba(255, 255, 255, 0.9));
  --mrs-field-muted: var(--mrs-theme-muted, rgba(255, 255, 255, 0.62));
  --mrs-field-subtle: var(--mrs-theme-muted, rgba(255, 255, 255, 0.46));
  --mrs-field-faint: var(--mrs-theme-placeholder, rgba(255, 255, 255, 0.3));
  --mrs-field-icon: var(--mrs-theme-muted, rgba(255, 255, 255, 0.5));
  --mrs-field-surface: var(--mrs-theme-surface, #1c1c1e);
  --mrs-field-wash: rgba(255, 255, 255, 0.07);
  --mrs-field-readonly: rgba(255, 255, 255, 0.03);
  --mrs-field-shadow: 0 0 0 0.5px var(--mrs-theme-border, rgba(255, 255, 255, 0.14)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-shadow-hover: 0 0 0 0.5px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.2)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-shadow-focus: 0 0 0 1px var(--mrs-theme-border-strong, rgba(255, 255, 255, 0.3)), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mrs-field-danger: var(--mrs-theme-danger, #ff8a7a);
  --mrs-field-danger-edge: color-mix(in srgb, var(--mrs-theme-red, #ff6b5f) 50%, transparent);
  --mrs-field-danger-edge-focus: rgba(255, 99, 105, 0.75);
  --mrs-field-focus: var(--mrs-theme-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .mrs-field[data-disabled] .mrs-field__box { box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12); }
.mrs-field__action{font:inherit}
.mrs-field:not([data-agent-tones="reference"] *) {
  --mrs-theme-muted:var(--mui-muted); --mrs-theme-placeholder:var(--mui-placeholder);
  --mrs-theme-danger:var(--mui-red); font-family:var(--mui-font);
}
`,ie=[["scope","Scope","负责范围"],["inputs","Inputs","上游输入"],["deliverables","Deliverables","预期交付物"],["acceptance","Acceptance examples","验收样例"]],he={none:"无",minimal:"最低",low:"低",medium:"中",high:"高",xhigh:"特高",max:"最大",ultra:"极高"},re={text:"",enabled:!0};function fe(s,d){var h,f,l,o;const a={mode:"new_ticket",text:s.text.trim()};if(d||(s.model&&(a.model=s.model),s.reasoningEffort&&(a.reasoningEffort=s.reasoningEffort),(h=s.maxSteps)!=null&&h.trim()&&(a.maxSteps=Number(s.maxSteps))),s.enabled){const g={};for(const[v]of ie){const w=(l=(f=s.brief)==null?void 0:f[v])==null?void 0:l.trim();w&&(g[v]=w)}a.researchTask={verifyCommand:((o=s.verifyCommand)==null?void 0:o.trim())??"",...Object.keys(g).length?{brief:g}:{},...s.executorId?{executorId:s.executorId}:{},...s.reviewExecutorId?{reviewExecutorId:s.reviewExecutorId}:{},...s.maxAutoReviewFixes!==void 0?{maxAutoReviewFixes:s.maxAutoReviewFixes}:{}}}return a}function ue({value:s,defaultValue:d=re,onChange:a,workspace:h="",onChooseWorkspace:f,executors:l=[],models:o=[],defaultEfforts:g=[],onSubmit:v,busy:w=!1,locale:C="en"}){var Q,ee;const t=C==="zh",[_,R]=m.useState(d),i=s??_,[j,c]=m.useState(!1),[S,X]=m.useState(!1),[E,I]=m.useState("idle"),Y=m.useRef(null),L=m.useId(),z=m.useRef(null),A=m.useRef(null),[Z,ae]=m.useState(0),b=w||E==="sending",T=!!(i.enabled&&i.executorId&&i.executorId!=="builtin"),G=t?"跟随默认设置":"Use default",F=t?"当前选项不可用，请重新选择。":"This option is unavailable. Choose another.",$=l.map(({id:r,label:n,enabled:k,available:p,description:y})=>({value:r,label:n,description:y,disabled:k===!1||p===!1})),B=o.find(r=>r.id===i.model),q=(i.model?B==null?void 0:B.efforts:g)??[],H=r=>!r||$.some(n=>n.value===r&&!n.disabled),N=i.maxAutoReviewFixes,P=(Q=i.maxSteps)==null?void 0:Q.trim(),u={text:i.text.trim()?void 0:t?"请输入任务目标。":"Enter a task goal.",workspace:i.enabled&&!h.trim()?t?"请先选择项目目录。":"Choose a workspace first.":void 0,verify:i.enabled&&!((ee=i.verifyCommand)!=null&&ee.trim())?t?"请输入验证命令。":"Enter a verification command.":void 0,developer:i.enabled&&!H(i.executorId)?F:void 0,reviewer:i.enabled&&!H(i.reviewExecutorId)?F:void 0,model:!T&&i.model&&(!B||B.disabled)?F:void 0,effort:!T&&i.reasoningEffort&&!q.includes(i.reasoningEffort)?F:void 0,steps:!T&&P&&(!Number.isInteger(Number(P))||Number(P)<1||Number(P)>200)?t?"请输入 1 到 200 的整数。":"Enter a whole number from 1 to 200.":void 0,fixes:i.enabled&&N!==void 0&&(!Number.isInteger(N)||N<0||N>5)?F:void 0};m.useLayoutEffect(()=>(I("idle"),X(!1),A.current=null,()=>{var r;(r=z.current)==null||r.abort(),z.current=null}),[h]),m.useLayoutEffect(()=>{var r,n;Z&&((n=(r=Y.current)==null?void 0:r.querySelector('[aria-invalid="true"]'))==null||n.focus())},[Z]);function x(r){if(b)return;const n={...i,...r};s===void 0&&R(n),I("idle"),a==null||a(n)}async function oe(){var y;if(z.current||b||!v)return;if(Object.values(u).some(Boolean)){X(!0),(u.steps||u.fixes)&&c(!0),ae(D=>D+1);return}const r=fe(i,T),n=JSON.stringify(r),k=((y=A.current)==null?void 0:y.signature)===n?A.current.key:crypto.randomUUID();A.current={signature:n,key:k};const p=new AbortController;z.current=p,I("sending");try{const D=await ne(v({...r,idempotencyKey:k},p.signal));if(p.signal.aborted)return;if(!D){I("waiting");return}A.current=null,I("sent"),X(!1),s===void 0&&R(re)}catch{p.signal.aborted||I("failed")}finally{z.current===p&&(z.current=null)}}const U={disabled:b,clearLabel:t?"清空":"Clear"};function O(r,n,k,p,y,D=G){return e.jsx(se,{label:r,value:n??"",disabled:b,placeholder:n||D,options:[{value:"",label:D},...k],onChange:p,error:y})}const J=t?"推理强度":"Reasoning effort",K=q.map(r=>({value:r,label:t?he[r]:r[0].toUpperCase()+r.slice(1)})),V=S?u.workspace:void 0;return e.jsxs("form",{ref:Y,className:"mrs mui-anim",noValidate:!0,"aria-busy":b,onSubmit:r=>{r.preventDefault(),oe()},children:[e.jsx(W,{name:"ResearchTaskSettings",css:pe}),e.jsx(te,{placement:"end",label:t?"按研发任务派发":"Dispatch as research task",description:t?"指定开发、验证和评审方式":"Set how the task is built, verified and reviewed",checked:i.enabled,disabled:b,onChange:r=>x({enabled:r.target.checked})}),e.jsx(M,{...U,required:!0,multiline:!0,label:t?"任务目标":"Task goal",value:i.text,onChange:r=>x({text:r}),error:S?u.text:void 0}),i.enabled&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{children:[e.jsxs("button",{type:"button",className:"mrs-project","aria-invalid":!!V||void 0,"aria-describedby":V?L+"-error":void 0,"aria-disabled":b||!f,onClick:()=>{b||f==null||f()},children:[e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.6","aria-hidden":"true",children:[e.jsx("path",{d:"M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"}),e.jsx("path",{d:"M3 11h18"})]}),e.jsx("span",{title:h,children:h.trim()||(t?"选择项目目录":"Choose workspace")})]}),V&&e.jsx("div",{role:"alert",id:L+"-error",children:V})]}),e.jsx(M,{...U,required:!0,label:t?"验证命令":"Verification command",placeholder:"npm test",value:i.verifyCommand??"",onChange:r=>x({verifyCommand:r}),error:S?u.verify:void 0}),e.jsxs("div",{className:"mrs-grid",children:[O(t?"开发执行器":"Developer",i.executorId,$,r=>x({executorId:r}),u.developer,t?"默认内置执行器":"Built-in developer"),O(t?"评审执行器":"Reviewer",i.reviewExecutorId,$,r=>x({reviewExecutorId:r}),u.reviewer)]})]}),T?e.jsx("div",{className:"mrs-note",children:t?"模型、推理强度和步数由外部开发执行器管理。":"The external developer manages model, effort and step limit."}):e.jsxs(e.Fragment,{children:[O(t?"模型":"Model",i.model,o.map(r=>({...r,value:r.id})),r=>x({model:r,reasoningEffort:void 0}),u.model),(q.length>0||i.reasoningEffort)&&(q.length>3||u.effort?O(J,i.reasoningEffort,K,r=>x({reasoningEffort:r||void 0}),u.effort):e.jsx(de,{labels:{title:J},disabled:b,levels:[{id:"",label:t?"默认":"Default"},...K.map(r=>({id:r.value,label:r.label}))],value:i.reasoningEffort??"",onChange:r=>x({reasoningEffort:r||void 0})}))]}),e.jsxs("button",{className:"mrs-more",type:"button","aria-expanded":j,"aria-controls":L,onClick:()=>c(!j),children:[e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"m7.5 5 5 5-5 5"})}),t?"更多参数":"More options"]}),e.jsx("div",{id:L,hidden:!j,children:e.jsxs("div",{className:"mrs-grid",children:[!T&&e.jsx(M,{...U,numeric:!0,label:t?"步数上限":"Step limit",placeholder:G,value:i.maxSteps??"",onChange:r=>x({maxSteps:r}),error:S?u.steps:void 0}),i.enabled&&e.jsxs(e.Fragment,{children:[O(t?"自动返工上限":"Auto-fix limit",N==null?void 0:N.toString(),Array.from({length:6},(r,n)=>({value:String(n),label:String(n)})),r=>x({maxAutoReviewFixes:r===""?void 0:Number(r)}),u.fixes),ie.map(([r,n,k])=>{var p;return m.createElement(M,{...U,key:r,multiline:!0,label:t?k:n,value:((p=i.brief)==null?void 0:p[r])??"",onChange:y=>x({brief:{...i.brief,[r]:y}})})})]})]})}),e.jsxs("div",{className:"mrs-footer",children:[e.jsx("span",{role:"status",children:E==="failed"?t?"派发失败，草稿已保留。":"Dispatch failed. Draft saved.":E==="sent"?t?"已提交":"Submitted":E==="waiting"?t?"等待确认…":"Awaiting confirmation…":null}),e.jsx("button",{className:"mrs-submit",disabled:b||!v,type:"submit",children:E==="sending"?t?"派发中…":"Dispatching…":E==="failed"?t?"重试":"Retry":t?"派发任务":"Dispatch task"})]})]})}const pe=`
.mrs{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;width:100%;margin:auto;max-width:510px;padding:18px;container-type:inline-size;box-sizing:border-box;background:var(--mui-panel);color:var(--mui-text);font:13px/20px var(--mui-font);box-shadow:var(--mui-shadow-card);border-radius:var(--mui-radius);text-align:left;-webkit-font-smoothing:antialiased}
.mrs *{box-sizing:border-box}
.mrs .mmp-standalone{padding:0;box-shadow:none;background:transparent}
.mrs .mmp-standalone .mmp__effort{padding:0}
.mrs-grid{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.mrs-note,.mrs-footer{font-size:12px;line-height:16px;color:var(--mui-muted)}
.mrs [role=alert]{color:var(--mui-red);font-size:12px}
.mrs .mrs-project,.mrs .mrs-more,.mrs .mrs-submit{display:flex;gap:6px;align-items:center;max-width:100%;background:none;border:none;cursor:pointer;font:inherit;font-weight:var(--mui-weight-medium);color:var(--mui-muted);padding:0;transition:color 140ms ease,opacity 140ms ease}
.mrs .mrs-project{margin-top:-8px;font-size:12px}
.mrs-project svg{flex:none}
.mrs-project span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mrs .mrs-more{justify-self:start}
.mrs-more svg{transition:transform 200ms var(--mui-ease-out)}
.mrs-more[aria-expanded=true] svg{transform:rotate(90deg)}
.mrs-more+div:not([hidden]){animation:mrs-in 200ms var(--mui-ease-out)}
.mrs .mrs-more:hover,.mrs .mrs-project:hover{color:var(--mui-text)}
.mrs-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--mui-line);padding-top:14px}
.mrs .mrs-submit{font-size:13px;line-height:20px;background:var(--mui-primary);color:var(--mui-primary-text);padding:6px 13px;border-radius:8px;flex:none}
.mrs .mrs-submit:hover{opacity:.85}
.mrs .mrs-project[aria-disabled=true],.mrs .mrs-submit:disabled{cursor:default}
.mrs .mrs-submit:disabled{opacity:.5}
.mrs :is(.mrs-project,.mrs-more,.mrs-submit):focus-visible{outline:2px solid var(--mui-focus);outline-offset:3px}
@keyframes mrs-in{from{opacity:0;transform:translateY(-4px)}}
@container(max-width:360px){.mrs-grid{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.mrs .mrs-more svg,.mrs .mrs-more+div,.mrs .mrs-more,.mrs .mrs-project,.mrs .mrs-submit{animation:none;transition:none}}
`;function xe({kind:s}){const[d,a]=m.useState("Maya Labs");return s==="switch"?e.jsx(te,{placement:"end",label:"Daily digest",description:"Approvals waiting, runs that finished or failed",defaultChecked:!0}):s==="text-field"?e.jsx(M,{label:"Workspace name",value:d,onChange:a,maxLength:32}):e.jsx(se,{label:"Default model",defaultValue:"auto",options:[{value:"auto",label:"Auto",description:"Picks the model for each message"},{value:"opus",label:"Claude Opus 5.5",description:"Best for hard, long questions"},{value:"sonnet",label:"Claude Sonnet 5.5",description:"Fast and strong for most work"},{value:"haiku",label:"Claude Haiku 5.5",description:"Quickest, for short answers"},{value:"custom",label:"Your own model",description:"Add an endpoint in Models first",disabled:!0}]})}function ve({zh:s,external:d}){const[a,h]=m.useState("mauvi-ui"),[f,l]=m.useState();return e.jsxs(e.Fragment,{children:[e.jsx(ue,{locale:s?"zh":"en",workspace:a,onChooseWorkspace:()=>{h(a?"":"mauvi-ui"),l(void 0)},defaultValue:{text:s?"为登录表单补充键盘导航测试。":"Add keyboard navigation tests for the sign-in form.",enabled:!0,verifyCommand:"npm test",executorId:d?"codex":"",model:"gpt-5",reasoningEffort:"medium",maxSteps:"40",brief:{acceptance:s?"Tab 键按顺序移动焦点。":"Tab moves focus in order."}},executors:[{id:"builtin",label:s?"内置执行器":"Built-in"},{id:"codex",label:"Codex CLI"},{id:"claude",label:"Claude Code",available:!1,description:s?"尚未配置":"Not configured"}],models:[{id:"gpt-5",label:"GPT-5",efforts:["low","medium","high"]},{id:"gpt-5-mini",label:"GPT-5 mini",efforts:["minimal","low","medium","high"]}],defaultEfforts:["low","medium","high"],onChange:()=>l(void 0),onSubmit:o=>(l(o),!0)}),f&&e.jsxs("div",{style:{width:"100%",maxWidth:510,justifySelf:"center",font:"13px/20px var(--mui-font)",color:"var(--mui-text)"},children:[s?"本地请求预览，未发送":"Local request preview · Nothing was sent",e.jsx("pre",{dir:"ltr",style:{fontSize:12,whiteSpace:"pre-wrap",overflowWrap:"anywhere",textAlign:"left"},children:JSON.stringify(f,null,2)})]})]})}function ke({zh:s,detail:d}){const[a,h]=m.useState("task"),[f,l]=m.useState(0);return e.jsxs("div",{className:"mpde-demo-content",children:[d&&e.jsxs("div",{className:"mpic-controls",children:[e.jsxs("select",{"aria-label":s?"演示场景":"Example",value:a,onChange:o=>h(o.target.value),children:[e.jsx("option",{value:"task",children:s?"研发任务":"Research task"}),e.jsx("option",{value:"external",children:s?"外部开发执行器":"External developer"}),e.jsx("option",{value:"select",children:"Select"}),e.jsx("option",{value:"switch",children:"Switch"}),e.jsx("option",{value:"text-field",children:"Text Field"})]}),e.jsx("button",{type:"button",onClick:()=>l(o=>o+1),children:s?"重置":"Reset"})]}),a==="task"||a==="external"?e.jsx(ve,{zh:s,external:a==="external"},a+f):e.jsx("div",{style:{width:"100%",maxWidth:320,margin:"auto",textAlign:"left"},children:e.jsx(xe,{kind:a},a+f)})]})}export{xe as Reference,ke as default};
