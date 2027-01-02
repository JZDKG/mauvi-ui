import{j as t,C as nt,r as h,d as rt,a as it}from"./index-DFn4PPT9.js";import{C as st}from"./ChatComposer-KI4NlS8i.js";import{PlanWorkbench as dt}from"./PlanWorkbench-BbfH_jx1.js";import"./react-XC8JrA8A.js";import"./agent-ui-Br7uFNrq.js";import"./permission-host-BERLj_WB.js";import"./plan-steps-D-L6xEw7.js";import"./PlanInputContext-DvubiI-M.js";import"./plan-snapshot-CiQfpU57.js";function R({name:e}){return t.jsx("svg",{className:e==="down"||e==="right"?"mpdt__chev":void 0,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:pt[e].map(i=>t.jsx("path",{d:i},i))})}function J({done:e,total:i,state:n}){const u=n==="done"?1:i>0?Math.min(1,Math.max(0,e/i)):0,a=n==="paused"||n==="draft"||n==="cancelled"?"muted":n==="failed"?"error":n==="done"?"blue":n==="needs-you"?"amber":u<.3?"orange":u<.6?"amber":"teal";return t.jsxs("svg",{className:"mpdt__mark",viewBox:"0 0 14 14",width:"14",height:"14","aria-hidden":"true",style:{color:"var(--mpdt-"+a+")"},children:[t.jsx("circle",{cx:"7",cy:"7",r:"6",fill:"none",stroke:"currentColor",strokeWidth:"1.5"}),t.jsx("circle",{className:"mpdt__pie",cx:"7",cy:"7",r:"2",fill:"none",stroke:"currentColor",strokeWidth:"4",transform:"rotate(-90 7 7)",style:{strokeDasharray:[u*Math.PI*4,Math.PI*4].join(", ")}})]})}function K({name:e,value:i}){const[n,u]=h.useState({text:i});return n.text!==i&&u({text:i,old:n.text,fresh:!0}),h.useEffect(()=>{if(n.old===void 0)return;const a=setTimeout(()=>u({...n,old:void 0}),360);return()=>clearTimeout(a)},[n]),t.jsxs("span",{className:"mpdt__swap mpdt__"+e,children:[t.jsx("span",{"data-fresh":n.fresh,dir:"auto",title:n.text,children:n.text},n.text),n.old!==void 0&&t.jsx("span",{"data-out":"true","aria-hidden":"true",dir:"auto",children:n.old},n.old)]})}function X(e,i){const[n,u]=h.useState(),[a,r]=h.useState(),c=h.useRef(null),x=(d,l)=>!!(l==="pause"?e.onPause:e.onResume)&&i(d,l);h.useLayoutEffect(()=>{const d=c.current;d&&!x(d.id,d.action)&&(d.controller.abort(),c.current=null,u(void 0)),a&&!x(a.id,a.action)&&r(void 0)}),h.useEffect(()=>()=>{var d;return(d=c.current)==null?void 0:d.controller.abort()},[]);async function s(d,l){var v;const g=l==="pause"?e.onPause:e.onResume;if(!g||e.acting||c.current||!x(d,l))return;const o=new AbortController;c.current={id:d,action:l,controller:o},r(void 0),u(d);try{await it(g(d,o.signal))}catch(j){o.signal.aborted||r({id:d,action:l,message:j instanceof Error&&j.message?j.message:e.locale==="zh"?"操作失败，请重试":"Action failed. Try again."})}finally{((v=c.current)==null?void 0:v.controller)===o&&(c.current=null,u(void 0))}}return{send:s,locked:e.acting||n!==void 0,error:a==null?void 0:a.message}}function ot(e){const{tasks:i,onOpen:n,onOpenAll:u}=e,a=e.locale==="zh",r=h.useId(),[c,x]=h.useState(!!e.defaultOpen),s=e.open??c,d=h.useRef(null),l=h.useRef(null),g=h.useRef(null),o=h.useRef(null),[v,j]=h.useState(0);h.useLayoutEffect(()=>{const m=d.current,p=o.current;if(!s||!m||!p)return;function f(){if(!m||!p)return;const k=m.getBoundingClientRect(),N=p.offsetWidth,O=getComputedStyle(m).direction==="rtl",z=e.align==="start"!==O?k.left:k.right-N,P=document.documentElement.clientWidth-N-16;j(Math.round(Math.max(16,Math.min(z,P))-z))}f();const _=typeof ResizeObserver<"u"?new ResizeObserver(f):void 0;return _==null||_.observe(m),_==null||_.observe(p),window.addEventListener("resize",f),()=>{_==null||_.disconnect(),window.removeEventListener("resize",f)}},[s,e.align]);const[E,A]=h.useState(""),b=h.useRef(i),{locked:w,send:D,error:I}=X(e,(m,p)=>i.some(f=>f.id===m&&f.state===(p==="pause"?"running":"paused")));h.useEffect(()=>{const m=i.find(p=>p.state==="done"&&b.current.some(f=>f.id===p.id&&f.state!=="done"));m&&A(m.title+(a?"已完成":": done")),b.current=i},[i,a]);const S=m=>i.filter(p=>p.state===m).length,M=S("running"),y=S("needs-you"),B=S("paused"),L=a?"后台任务":"Background tasks",C=M||(y?0:B),F=M?a?"执行中":"running":a?"已暂停":"paused",H=a?"待你处理":y===1?"needs you":"need you",V=a?"没有运行中的任务":"No tasks running",Y=[C&&C+" "+F,y&&y+" "+H].filter(Boolean).join(", ")||V;function T(m){var p;m!==s&&(e.open===void 0&&x(m),(p=e.onOpenChange)==null||p.call(e,m))}function Z(m){var f,_,k;const p=(f=d.current)==null?void 0:f.querySelectorAll(".mpdt__main");p!=null&&p.length?p[(m+p.length)%p.length].focus():(k=(_=d.current)==null?void 0:_.querySelector("[role=dialog]"))==null||k.focus()}h.useLayoutEffect(()=>{s&&g.current!==null&&(Z(g.current),g.current=null)},[s]),rt(s,()=>T(!1),{inside:()=>[d.current],trigger:()=>l.current,onFocusOut:!0});function at(m){if(m.altKey||m.metaKey||m.ctrlKey||m.nativeEvent.isComposing)return;const p=m.key,f=m.target===l.current;if(f&&(p==="Enter"||p===" ")){m.preventDefault(),s||(g.current=0),T(!s);return}if(!["ArrowDown","ArrowUp","Home","End"].includes(p)||!s&&!f)return;m.preventDefault();const _=m.target.closest("li"),k=_?Array.from(_.parentElement.children).indexOf(_):-1,N=p==="Home"?0:p==="End"?-1:p==="ArrowDown"?k+1:k<0?-1:k-1;s?Z(N):(g.current=N,T(!0))}return t.jsxs("div",{ref:d,className:["mpdt",e.className].filter(Boolean).join(" "),"data-align":e.align??"end","data-open":s||void 0,"data-both":!!(C&&y)||void 0,"data-long":Y.length>26||void 0,onKeyDown:at,children:[t.jsxs("button",{ref:l,type:"button",className:"mpdt__trigger","aria-haspopup":"dialog","aria-expanded":s,"aria-controls":r,"aria-label":L+(a?"，":": ")+Y,onClick:()=>T(!s),children:[C>0&&t.jsxs("span",{className:"mpdt__part",children:[t.jsx("span",{className:"mpdt__ring","data-idle":!M||void 0,"aria-hidden":"true"}),t.jsx(K,{name:"n",value:String(C)}),t.jsx("span",{className:"mpdt__word",children:F})]}),!!(C&&y)&&t.jsx("span",{className:"mpdt__sep","aria-hidden":"true",children:"·"}),y>0&&t.jsxs("span",{className:"mpdt__part",children:[t.jsx("span",{className:"mpdt__dot","aria-hidden":"true"}),t.jsx(K,{name:"n",value:String(y)}),t.jsx("span",{className:"mpdt__word",children:H})]}),!C&&!y&&t.jsxs("span",{className:"mpdt__part",children:[t.jsx("span",{className:"mpdt__ring","data-idle":"true","aria-hidden":"true"}),V]}),t.jsx(R,{name:"down"})]}),t.jsxs("div",{ref:o,style:v?{translate:v+"px"}:void 0,id:r,className:"mpdt__panel",role:"dialog","aria-label":L,tabIndex:-1,hidden:!s,children:[t.jsxs("div",{className:"mpdt__head",children:[t.jsx("span",{className:"mpdt__label",children:L}),t.jsx("span",{className:"mpdt__count",children:i.length})]}),t.jsx("div",{className:"mpdt__body",children:i.length?t.jsx("ul",{className:"mpdt__list",children:i.map(m=>{const{id:p,title:f,state:_,step:k,done:N,total:O}=m,z=_==="needs-you",P=_==="done",W=_==="paused",G=a?"待你处理":"Needs you",q=z?G:P?a?"已完成":"Done":W?a?"已暂停":"Paused":a?"执行中":"running",Q=W?"resume":"pause",U=W?a?"恢复":"Resume":a?"暂停":"Pause";return t.jsxs("li",{className:"mpdt__row","data-state":_,"data-id":p,children:[t.jsxs("button",{type:"button",className:"mpdt__main","aria-label":a?[f,q,!P&&k,N+"/"+O].filter(Boolean).join("，"):f+" – "+q+". "+(P?"":k+". ")+N+" of "+O+" steps",onClick:()=>n==null?void 0:n(p),children:[t.jsx(J,{...m}),t.jsxs("span",{className:"mpdt__text",children:[t.jsx("span",{className:"mpdt__title",dir:"auto",title:f,children:f}),t.jsx(K,{name:"step",value:P?q:W?q+" · "+k:k})]}),z?t.jsx("span",{className:"mpdt__badge",children:G}):t.jsxs("span",{className:"mpdt__steps",children:[N,"/",O]})]}),t.jsx("span",{className:"mpdt__act",children:P?t.jsx("span",{className:"mpdt__btn","aria-hidden":"true",children:t.jsx(R,{name:"check"})}):z?n&&t.jsx("button",{className:"mpdt__btn mpdt__btn--text",type:"button","aria-label":a?"打开"+f:"Open "+f+" – needs you",onClick:()=>n(p),children:a?"打开":"Open"}):(W?e.onResume:e.onPause)&&t.jsx("button",{className:"mpdt__btn",type:"button","aria-label":U+" "+f,title:U,disabled:w,onClick:()=>void D(p,Q),children:t.jsx(R,{name:Q})})})]},p)})}):t.jsx("p",{className:"mpdt__empty",children:V})}),I&&t.jsx("div",{className:"mpdt__error",role:"alert",children:I}),u&&t.jsx("div",{className:"mpdt__foot",children:t.jsxs("button",{type:"button",className:"mpdt__all",onClick:()=>u(),children:[t.jsx(R,{name:"tasks"}),t.jsx("span",{children:a?"打开任务":"Open Tasks"}),t.jsx(R,{name:"right"})]})})]}),t.jsx("span",{className:"mpdt__sr",role:"status","aria-live":"polite",children:E})]})}function tt(e){return t.jsxs(t.Fragment,{children:[t.jsx(nt,{name:"plan-dock-tray",css:lt}),e.mode==="tasks"?t.jsx(ot,{...e}):t.jsx(ht,{...e})]})}const pt={down:["M18 9C18 9 13.58 15 12 15C10.42 15 6 9 6 9"],right:["M9 6C9 6 15 10.42 15 12C15 13.58 9 18 9 18"],tasks:["M13.5 2H8.5C7.67 2 7 2.67 7 3.5C7 4.33 7.67 5 8.5 5H13.5C14.33 5 15 4.33 15 3.5C15 2.67 14.33 2 13.5 2Z","M7 15H10.43M7 11H15","M19 13.5V9.48C19 6.65 19 5.24 18.12 4.36C17.48 3.72 16.55 3.55 15 3.5M12 22L9 22C6.17 22 4.76 22 3.88 21.12C3 20.24 3 18.83 3 16L3 9.48C3 6.65 3 5.24 3.88 4.36C4.52 3.72 5.44 3.55 7 3.5","M14 20C14 20 15 20 16 22C16 22 18.17 17 21 16"],pause:["M4 7C4 5.59 4 4.88 4.44 4.44C4.88 4 5.59 4 7 4C8.41 4 9.12 4 9.56 4.44C10 4.88 10 5.59 10 7V17C10 18.41 10 19.12 9.56 19.56C9.12 20 8.41 20 7 20C5.59 20 4.88 20 4.44 19.56C4 19.12 4 18.41 4 17V7Z","M14 7C14 5.59 14 4.88 14.44 4.44C14.88 4 15.59 4 17 4C18.41 4 19.12 4 19.56 4.44C20 4.88 20 5.59 20 7V17C20 18.41 20 19.12 19.56 19.56C19.12 20 18.41 20 17 20C15.59 20 14.88 20 14.44 19.56C14 19.12 14 18.41 14 17V7Z"],resume:["M18.89 12.85C18.54 14.19 16.87 15.14 13.53 17.04C10.3 18.87 8.68 19.79 7.38 19.42C6.84 19.27 6.35 18.98 5.96 18.58C5 17.61 5 15.74 5 12C5 8.26 5 6.39 5.96 5.42C6.35 5.02 6.84 4.73 7.38 4.58C8.68 4.21 10.3 5.13 13.53 6.96C16.87 8.86 18.54 9.81 18.89 11.15C19.04 11.71 19.04 12.29 18.89 12.85Z"],check:["M5 14L8.5 17.5L19 6.5"]},lt=`
.mpdt{--mpdt-error:#c03420}
.mpdt-dock{width:100%;min-width:0;box-sizing:border-box;padding:4px;border-radius:10px;background:color-mix(in srgb,rgba(0,0,0,.88) 4%,#fff);container-type:inline-size}
.mpdt.mpdt--plan{display:block;width:100%;padding:2px 4px 4px}
.mpdt__strip{display:flex;align-items:center;gap:2px;min-height:30px;padding-inline:0 2px;animation:mpdt-rise 360ms var(--mpdt-ease) both}
.mpdt__strip .mpdt__summary{display:flex;align-items:center;gap:8px;min-width:0;flex:1;height:30px;padding:0 4px 0 8px;border-radius:6px;font-size:12.5px;line-height:18px;transition:background-color 140ms}
.mpdt__goal{min-width:0;flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mpdt__phase{font-size:12px;line-height:16px;color:var(--mpdt-text)}
.mpdt__total{flex:none;font-size:11.5px;color:var(--mpdt-text);font-variant-numeric:tabular-nums}
.mpdt__strip .mpdt__btn{flex:none}
.mpdt__strip button.mpdt__summary:hover{background:var(--mpdt-hover)}
.mpdt__strip .mpdt__btn:last-child .mpdt__chev{transition:translate 200ms var(--mpdt-ease)}
.mpdt__strip .mpdt__btn:hover .mpdt__chev{translate:2px}
.mpdt__strip .mpdt__btn:dir(rtl) .mpdt__chev{scale:-1 1}
.mpdt__btn:disabled{opacity:.5;cursor:default}
.mpdt__error{font-size:12px;line-height:16px;color:var(--mpdt-error);padding:4px 8px;overflow-wrap:anywhere}
.mpdt[data-state=partial_failed] .mpdt__phase{color:var(--mpdt-error)}
:where(.dark,[data-theme=dark]) .mpdt{--mpdt-error:#ff8979}
:where(.dark,[data-theme=dark]) .mpdt-dock{background:color-mix(in srgb,rgba(255,255,255,.9) 5%,#1c1c1e)}
@container (max-width:350px){
 .mpdt__strip .mpdt__summary{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:0 7px;height:auto;min-height:44px}
 .mpdt__summary .mpdt__mark,.mpdt__total{grid-row:1/3}
 .mpdt__total{grid-column:3}
 .mpdt__goal,.mpdt__phase{grid-column:2}
 .mpdt__goal{align-self:end}
 .mpdt__phase{align-self:start}
}
@keyframes mpdt-rise{from{opacity:0;transform:translateY(6px);filter:blur(2px)}}

.mpdt {
  --mpdt-card: #ffffff;
  --mpdt-strong: var(--mui-plan-ink, #000000);
  --mpdt-ink: var(--mui-plan-ink, rgba(0, 0, 0, 0.88));
  --mpdt-text: var(--mui-plan-muted, rgba(0, 0, 0, 0.61));
  --mpdt-muted: var(--mui-plan-muted, rgba(0, 0, 0, 0.45));
  --mpdt-faint: var(--mui-reference-faint);
  --mpdt-icon: var(--mui-plan-muted, rgba(0, 0, 0, 0.447));
  --mpdt-line: var(--mui-plan-border, rgba(0, 0, 0, 0.06));
  --mpdt-hover: var(--mui-plan-subtle, rgba(0, 0, 0, 0.04));
  --mpdt-press: rgba(0, 0, 0, 0.07);
  --mpdt-focus: var(--mui-plan-focus, rgba(0, 96, 226, 0.7));
  --mpdt-teal: var(--mui-plan-teal, #13b3a0);
  --mpdt-amber: var(--mui-plan-amber, #e8b000);
  --mpdt-orange: var(--mui-plan-orange, #f28a2e);
  --mpdt-blue: var(--mui-plan-blue, #0190fe);
  --mpdt-badge: #8f6c00;
  --mpdt-badge-wash: color-mix(in srgb, var(--mui-plan-amber, #e8b000) 14%, transparent);
  --mpdt-shadow: var(--mui-plan-shadow-card, 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  --mpdt-pop: var(--mui-plan-shadow-popover, 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05));
  --mpdt-ease: var(--mui-plan-ease, var(--mui-ease-out));
  --mpdt-w: 340px;
  --mpdt-row: 52px;
  position: relative; display: inline-block; flex: 0 0 auto; box-sizing: border-box; max-width: 100%; font-family: var(--mui-plan-font, var(--mui-reference-font)); font-size: 13px; line-height: 20px; font-weight:var(--mui-weight-regular); color: var(--mpdt-ink); text-align: start; -webkit-font-smoothing: antialiased; }
.mpdt *, .mpdt ::before, .mpdt ::after { box-sizing: border-box; }
:where(.mpdt) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.mpdt button:focus-visible { outline: 2px solid var(--mpdt-focus); outline-offset: 2px; }
.mpdt :is(p, ul) { margin: 0px; padding: 0px; list-style: none; }
.mpdt svg { display: block; flex: 0 0 auto; }
.mpdt__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mpdt__trigger { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; height: 28px; padding: 0px 8px 0px 10px; border-radius: calc(var(--mui-plan-radius, 7px) - 1px); background: var(--mui-plan-surface, var(--mpdt-card)); box-shadow: var(--mpdt-shadow); font-size: 12px; line-height: 16px; color: var(--mpdt-text); white-space: nowrap; transition: background-color 140ms; }
.mpdt__trigger:hover { background: color-mix(in srgb, var(--mpdt-card), #000 2%); }
.mpdt__part { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 4px; }
.mpdt__n { flex: 0 0 auto; font-weight:var(--mui-weight-medium); color: var(--mpdt-ink); font-variant-numeric: tabular-nums; }
.mpdt__sep { flex: 0 0 auto; color: var(--mui-plan-placeholder, var(--mpdt-faint)); }
.mpdt__ring { flex: 0 0 auto; width: 8px; height: 8px; margin-right: 2px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--mpdt-teal); }
.mpdt__ring[data-idle] { box-shadow: inset 0 0 0 1.5px var(--mpdt-faint); }
.mpdt__dot { flex: 0 0 auto; width: 6px; height: 6px; margin: 0px 3px 0px 1px; border-radius: 50%; background: var(--mpdt-amber); }
.mpdt__trigger > .mpdt__chev { width: 12px; height: 12px; margin-left: -2px; color: var(--mpdt-icon); transition: rotate 200ms var(--mpdt-ease); }
.mpdt[data-open] .mpdt__trigger > .mpdt__chev { rotate: 180deg; }
.mpdt__panel { position: absolute; top: calc(100% + 6px); inset-inline-end: 0px; z-index: 50; width: min(var(--mpdt-w), calc(100vw - 32px)); padding: 4px; border-radius: var(--mui-plan-radius-lg, 10px); background: var(--mui-plan-overlay, var(--mpdt-card)); box-shadow: var(--mpdt-pop); transform-origin: right top; animation: mpdt-pop 180ms var(--mpdt-ease) both; }
.mpdt[data-align="start"] .mpdt__panel { inset-inline: 0px auto; transform-origin: left top; }
.mpdt:dir(rtl) .mpdt__panel { transform-origin: left top; }
.mpdt[data-align="start"]:dir(rtl) .mpdt__panel { transform-origin: right top; }
.mpdt__panel[hidden] { display: none; }
.mpdt__panel:focus { outline: none; }
.mpdt__head { display: flex; align-items: center; gap: 6px; height: 28px; padding: 0px 8px; }
.mpdt__label { font-size: 10px; font-weight:var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mpdt-muted); }
.mpdt__count { font-size: 10px; font-weight:var(--mui-weight-medium); line-height: 16px; color: var(--mui-plan-placeholder, var(--mpdt-faint)); font-variant-numeric: tabular-nums; }
.mpdt__body { display: grid; grid-template-columns: minmax(0px, 1fr); }
.mpdt__list { display: grid; grid-template-columns: minmax(0px, 1fr); max-height: min(calc(var(--mpdt-row) * 5.5), max(calc(var(--mpdt-row) * 2.5), calc(100dvh - 200px))); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.mpdt__empty { padding: 14px 8px 16px; font-size: 12px; line-height: 16px; color: var(--mpdt-muted); }
.mpdt__row { position: relative; display: flex; align-items: center; flex: 0 0 auto; height: var(--mpdt-row); border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); transition: background-color 140ms; }
.mpdt__row:hover { background: var(--mpdt-hover); }
.mpdt__main { display: flex; flex: 1 1 0%; align-items: center; gap: 10px; min-width: 0px; height: 100%; padding: 0px 6px 0px 9px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); }
.mpdt__main:focus-visible { background: var(--mpdt-hover); outline: 2px solid var(--mpdt-focus); outline-offset: -2px; }
.mpdt__mark { flex: 0 0 auto; transition: color 400ms; }
.mpdt__pie { transition: stroke-dasharray 700ms var(--mpdt-ease); }
.mpdt__text { display: grid; flex: 1 1 0%; min-width: 0px; }
.mpdt__title { overflow: hidden; font-weight:var(--mui-weight-medium); color: var(--mpdt-ink); white-space: nowrap; text-overflow: ellipsis; }
.mpdt__step { font-size: 12px; line-height: 16px; color: var(--mpdt-muted); }
.mpdt__row[data-state="done"] .mpdt__title { color: var(--mpdt-text); }
.mpdt__steps { flex: 0 0 auto; font-size: 12px; line-height: 16px; color: var(--mpdt-muted); font-variant-numeric: tabular-nums; }
.mpdt__badge { flex: 0 0 auto; height: 18px; padding: 0px 6px; border-radius: var(--mui-plan-radius-sm, 5px); background: var(--mpdt-badge-wash); font-size: 11px; font-weight:var(--mui-weight-medium); line-height: 18px; color: var(--mpdt-badge); white-space: nowrap; animation: mpdt-in 260ms var(--mpdt-ease) both; }
.mpdt__act { display: flex; flex: 0 0 auto; justify-content: flex-end; min-width: 40px; padding-right: 6px; }
.mpdt__btn { display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); color: var(--mpdt-icon); transition: background-color 140ms, color 140ms; }
.mpdt__btn svg { width: 14px; height: 14px; }
button.mpdt__btn:hover { background: var(--mpdt-press); color: var(--mpdt-ink); }
span.mpdt__btn { color: var(--mpdt-blue); }
.mpdt__btn--text { width: auto; padding: 0px 8px; background: var(--mui-plan-surface, var(--mpdt-card)); box-shadow: var(--mpdt-shadow); font-size: 12px; font-weight:var(--mui-weight-medium); line-height: 16px; color: var(--mpdt-ink); animation: mpdt-in 260ms var(--mpdt-ease) both; }
button.mpdt__btn--text:hover { background: color-mix(in srgb, var(--mpdt-card), #000 3%); }
.mpdt__swap { display: inline-grid; min-width: 0px; overflow: hidden; }
.mpdt__swap > * { grid-area: 1 / 1; min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.mpdt__swap > [data-fresh] { animation: mpdt-swap-in 340ms var(--mpdt-ease) both; }
.mpdt__swap > [data-out] { animation: mpdt-swap-out 340ms var(--mpdt-ease) both; }
.mpdt__foot { margin: 4px -4px -4px; padding: 4px; border-top: 0.5px solid var(--mpdt-line); }
.mpdt__all { display: flex; align-items: center; gap: 8px; width: 100%; height: 32px; padding: 0px 8px 0px 9px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); color: var(--mpdt-ink); transition: background-color 140ms; }
.mpdt__all:hover { background: var(--mpdt-hover); }
.mpdt__all > svg:first-child { width: 14px; height: 14px; color: var(--mpdt-icon); }
.mpdt__all > span { flex: 1 1 0%; }
.mpdt__all > .mpdt__chev { width: 12px; height: 12px; color: var(--mpdt-icon); transition: translate 200ms var(--mpdt-ease); }
.mpdt__all:hover > .mpdt__chev { translate: 2px; }
.mpdt:dir(rtl) .mpdt__all > .mpdt__chev { scale: -1 1; }
.mpdt:dir(rtl) .mpdt__all:hover > .mpdt__chev { translate: -2px; }
@keyframes mpdt-pop {
  0% { opacity: 0; transform: translateY(-4px) scale(0.98); }
}
@keyframes mpdt-in {
  0% { opacity: 0; transform: scale(0.92); }
}
@keyframes mpdt-swap-in {
  0% { opacity: 0; transform: translateY(60%); }
}
@keyframes mpdt-swap-out {
  100% { opacity: 0; transform: translateY(-60%); }
}
@media (max-width: 359px) {
  .mpdt[data-both] .mpdt__word { display: none; }
}
@media (max-width: 419px) {
  .mpdt[data-both][data-long] .mpdt__word { display: none; }
}
@media (hover: none) and (pointer: coarse) {
  .mpdt__trigger { height: 36px; }
  .mpdt {
  --mpdt-row: 56px; }
  .mpdt__btn { width: 36px; height: 36px; }
  .mpdt__btn--text { width: auto; }
  .mpdt__all { height: 40px; }
}
@media (prefers-reduced-motion: reduce) {
  .mpdt *, .mpdt ::before, .mpdt ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
  .mpdt__swap > [data-out] { visibility: hidden; }
}
:where(.dark, [data-theme="dark"]) .mpdt {
  --mpdt-card: #1c1c1e;
  --mpdt-strong: var(--mui-plan-ink, #ffffff);
  --mpdt-ink: var(--mui-plan-ink, rgba(255, 255, 255, 0.9));
  --mpdt-text: var(--mui-plan-muted, rgba(255, 255, 255, 0.62));
  --mpdt-muted: var(--mui-plan-muted, rgba(255, 255, 255, 0.46));
  --mpdt-faint: rgba(255, 255, 255, 0.3);
  --mpdt-icon: var(--mui-plan-muted, rgba(255, 255, 255, 0.46));
  --mpdt-line: var(--mui-plan-border, rgba(255, 255, 255, 0.08));
  --mpdt-hover: var(--mui-plan-subtle, rgba(255, 255, 255, 0.05));
  --mpdt-press: rgba(255, 255, 255, 0.09);
  --mpdt-focus: var(--mui-plan-focus, rgba(77, 141, 255, 0.8));
  --mpdt-teal: var(--mui-plan-teal, #4fc3b4);
  --mpdt-amber: var(--mui-plan-amber, #e6c24d);
  --mpdt-orange: var(--mui-plan-orange, #f2a15c);
  --mpdt-blue: var(--mui-plan-blue, #4fb0fe);
  --mpdt-badge: var(--mui-plan-amber, #e6c24d);
  --mpdt-badge-wash: color-mix(in srgb, var(--mui-plan-amber, #e6c24d) 16%, transparent);
  --mpdt-shadow: var(--mui-plan-shadow-card, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.4));
  --mpdt-pop: var(--mui-plan-shadow-popover, 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 16px 32px -12px rgba(0, 0, 0, 0.7)); }
:where(.dark, [data-theme="dark"]) .mpdt__trigger:hover { background: color-mix(in srgb, var(--mpdt-card), #fff 4%); }
:where(.dark, [data-theme="dark"]) button.mpdt__btn--text:hover { background: color-mix(in srgb, var(--mpdt-card), #fff 5%); }
.mpdt:not([data-agent-tones=reference] *){--mpdt-muted:var(--mui-muted);--mpdt-icon:var(--mui-muted);--mpdt-faint:var(--mui-muted)}
`;function mt(e,i){if(e.progress)return e.progress;const n=new Map;for(const a of i)for(const r of a.assignments??[]){const c=n.get(a.id);(!c||r.seq>c.seq)&&n.set(a.id,r)}return{done:e.items.filter(a=>{var r;return a.mergeStatus==="merged"||a.mergeStatus==="discarded"||a.ticketId&&((r=n.get(a.ticketId))==null?void 0:r.state)==="completed"&&a.verifyStatus!=="failed"&&!a.blockedReason}).length,total:e.items.length}}const ct={draft:["Draft","草稿"],running:["Running","执行中"],paused:["Paused","已暂停"],partial_failed:["Partially failed","部分失败"],completed:["Completed","已完成"],cancelled:["Cancelled","已取消"],approval:["Awaiting approval","待审批"],question:["Awaiting input","待回答"],attention:["Needs you","待你处理"],verify_running:["Verifying","验证中"],review_running:["In review","审阅中"]};function ut(e){var s,d,l,g;const{items:i,status:n}=e,u=n==="running"?i.find(o=>o.attentionKind==="approval"&&o.waitReason!=="user_input")??i.find(o=>o.attentionKind==="approval"):void 0,a=((s=e.progress)==null?void 0:s.activePhase)??((d=i.find(o=>o.overallPhase==="verify_running"))==null?void 0:d.overallPhase)??((l=i.find(o=>o.overallPhase==="review_running"))==null?void 0:l.overallPhase),r=i.find(o=>o.attentionKind!==void 0),c=u?u.waitReason==="user_input"?"question":"approval":a==="verify_running"||a==="review_running"?a:n==="completed"&&((g=e.progress)!=null&&g.needsAcceptance||r)?"attention":n,x=u??(a?i.find(o=>o.overallPhase===a):void 0)??r??i.find(o=>o.overallPhase==="awaiting_acceptance"||o.overallPhase==="waiting_user")??i.find(o=>{var v;return((v=o.overallPhase)==null?void 0:v.endsWith("failed"))||o.overallPhase==="blocked"})??i.find(o=>o.overallPhase==="running");return{key:c,target:x}}function ht(e){const{plan:i,onOpenPlanPanel:n,children:u}=e,a=e.locale==="zh",{status:r,id:c,title:x}=i,{done:s,total:d}=mt(i,e.tickets??[]),{key:l,target:g}=ut(i),o=ct[l][a?1:0],v=r==="draft"?a?i.items.length+" 项":i.items.length+(i.items.length===1?" item":" items"):s+"/"+d,j=l==="completed"?"done":l==="partial_failed"?"failed":l==="approval"||l==="attention"||l==="question"?"needs-you":l==="paused"||l==="draft"||l==="cancelled"?l:"running",{send:E,locked:A,error:b}=X(e,(L,C)=>c===L&&r===(C==="pause"?"running":"paused")),w=r==="running"&&e.onPause?"pause":r==="paused"&&e.onResume?"resume":void 0,D=w==="pause"?a?"暂停派发":"Pause dispatch":a?"恢复派发":"Resume dispatch",I=a?"已运行的任务会继续执行":"Active tasks will continue",S=a?"展开任务计划详情":"Open plan details",M=()=>n==null?void 0:n({planId:c,itemId:g==null?void 0:g.id,ticketId:g==null?void 0:g.ticketId}),y=h.useId(),B=t.jsxs(t.Fragment,{children:[t.jsx(J,{done:r==="draft"?0:s,total:d,state:j}),t.jsx("span",{className:"mpdt__goal",dir:"auto",title:x,children:x}),t.jsx(K,{name:"phase",value:o}),t.jsx("span",{className:"mpdt__total",children:v})]});return t.jsxs("div",{className:["mpdt-dock",e.className].filter(Boolean).join(" "),children:[t.jsxs("div",{className:"mpdt mpdt--plan","data-state":l,children:[t.jsxs("div",{className:"mpdt__strip",children:[n?t.jsx("button",{type:"button",className:"mpdt__summary",onClick:M,title:S,children:B}):t.jsx("div",{className:"mpdt__summary",children:B}),w&&t.jsx("button",{type:"button",className:"mpdt__btn",title:w==="pause"?D+" · "+I:D,"aria-label":D,"aria-describedby":w==="pause"?y:void 0,disabled:A,onClick:()=>void E(c,w),children:t.jsx(R,{name:w})}),n&&t.jsx("button",{type:"button",className:"mpdt__btn",onClick:M,"aria-label":a?"展开详情":"Show details",title:S,children:t.jsx(R,{name:"right"})})]}),t.jsx("span",{className:"mpdt__sr",id:y,children:I}),t.jsxs("span",{className:"mpdt__sr",role:"status","aria-atomic":"true",children:[x," · ",o," · ",v,r==="paused"?" · "+I:""]}),b&&t.jsx("div",{role:"alert",className:"mpdt__error",children:b})]}),u]})}const et=[{id:"ingest",title:"Ingest pipeline",step:"Embedding chunks",done:2,total:4,state:"running"},{id:"refund",title:"Refund review",step:"Approve a $240 refund to Acme",done:1,total:3,state:"needs-you"},{id:"report",title:"Weekly report",step:"Drafting the summary",done:1,total:5,state:"running"},{id:"deps",title:"Dependency upgrade",step:"Running 212 tests",done:1,total:4,state:"paused"},{id:"leads",title:"Lead enrichment",step:"Loading 420 leads",done:0,total:6,state:"running"}],$={ingest:["","","Embedding chunks","Writing the index"],refund:["","Checking the order","Sending the refund"],report:["","Drafting the summary","Building 4 charts","Checking numbers","Formatting the report"],deps:["","Running 212 tests","Reviewing changes","Writing release notes"],leads:["Loading 420 leads","Matching companies","Finding titles","Checking details","Merging results","Exporting leads"]};function gt({zh:e=!1,onSelect:i}){const[n,u]=h.useState(et);h.useEffect(()=>{let r=1;const c=setInterval(()=>{const x=r++;u(s=>{const d=s.filter(g=>g.state==="running");if(!d.length)return s;const l=s.indexOf(d[x%d.length]);return s.map((g,o)=>{if(l!==o)return g;const v=g.done+1;return{...g,step:$[g.id][v]??"",done:v,state:v===g.total?"done":"running"}})})},1900);return()=>clearInterval(c)},[]);function a(r,c){u(x=>x.map(s=>r===s.id?{...s,state:c,step:$[r][s.done]??s.step}:s))}return t.jsx(tt,{mode:"tasks",tasks:n,defaultOpen:!0,locale:e?"zh":"en",onPause:r=>a(r,"paused"),onResume:r=>a(r,"running"),onOpen:r=>{var c;((c=n.find(x=>x.id===r))==null?void 0:c.state)==="needs-you"&&a(r,"running"),i==null||i(r)},onOpenAll:()=>i==null?void 0:i()})}function xt({zh:e,detail:i}){const n=(b,w)=>e?w:b,[u,a]=h.useState(!1),[r,c]=h.useState(0),[x,s]=h.useState(),[d,l]=h.useState(""),g=[n("Read invoice filters","读取账单筛选条件"),n("Export the CSV","导出 CSV 文件"),n("Check the row count","核对行数"),n("Generate a link","生成下载链接")],o=n("Export filtered invoices","导出筛选后的账单"),v=g.map((b,w)=>({id:"task"+w,title:b,ticketId:"T"+(w+1),overallPhase:w===0?"merged":w===1?r===0?"running":"merged":w===2?r<2?"queued":r===2?"verify_running":"merged":r<3?"queued":r===3?"waiting_user":r===4?"awaiting_acceptance":"merged",waitReason:w===3&&r===3?"approval":void 0,executor:w===2?n("QA","测试"):n("Dev","开发")})),j=r===5?"completed":u?"paused":"running",E={id:"invoices",title:o,status:r===4?"completed":j,progress:{done:v.filter(b=>b.overallPhase==="merged").length,total:4,needsAcceptance:r===4},items:v.map(b=>({...b,attentionKind:b.waitReason}))},A=u&&r===1;return t.jsxs(t.Fragment,{children:[t.jsx(tt,{plan:E,locale:e?"zh":"en",onPause:()=>a(!0),onResume:()=>a(!1),onOpenPlanPanel:s,children:t.jsx(st,{variant:"agent",locale:e?"zh":"en",tray:!1,onSubmitPrompt:b=>l(b)})}),i&&t.jsxs("div",{className:"mpic-controls",children:[t.jsx("button",{type:"button",disabled:A,onClick:()=>{c(r===5?0:r+1),r===5&&a(!1)},children:r===5?n("Start again","重新开始"):r===3?n("Simulate approval","模拟审批"):r===4?n("Simulate acceptance","模拟验收"):n("Simulate next step","模拟下一步")}),u&&t.jsx("span",{role:"status",children:n("Active tasks continue. New tasks wait.","已运行任务继续，后续任务等待派发。")}),d&&t.jsxs("span",{role:"status",children:[n("Local draft","本地消息")," · ",d]})]}),x&&t.jsxs("div",{className:"mpde-demo-content",onKeyDown:b=>{b.key==="Escape"&&s(void 0)},children:[t.jsx(dt,{mode:"live",planId:E.id,title:o,status:r===4?"running":j,items:v,focusItemId:x.itemId,selectedTicketId:x.ticketId,defaultExpanded:!0,locale:e?"zh":"en"}),t.jsx("div",{className:"mpic-controls",children:t.jsx("button",{type:"button",onClick:()=>s(void 0),children:n("Close details","收起详情")})})]})]})}function Nt({zh:e,detail:i}){const[n,u]=h.useState("plan"),[a,r]=h.useState(0),[c,x]=h.useState("");return t.jsxs("div",{className:"mpde-demo-content mpdt-demo",children:[i&&t.jsxs("div",{className:"mpic-controls",children:[t.jsxs("select",{"aria-label":e?"演示场景":"Demo scenario",value:n,onChange:s=>{u(s.target.value),x("")},children:[t.jsx("option",{value:"plan",children:e?"计划进度托盘":"Plan dock"}),t.jsxs("option",{value:"tasks",children:["Running Now · ",e?"后台任务":"Background tasks"]})]}),t.jsx("button",{type:"button",onClick:()=>{r(a+1),x("")},children:e?"重置":"Reset"})]}),n==="plan"?t.jsx(xt,{zh:e,detail:i},a):t.jsxs("div",{className:"mpdt-example",children:[t.jsxs("div",{className:"mpdt-bar",children:[t.jsxs("span",{children:["Acme　/　",e?"智能体":"Agents"]}),t.jsx(gt,{zh:e,onSelect:s=>{var d;return x(s?((d=et.find(l=>l.id===s))==null?void 0:d.title)??"":e?"全部任务":"All tasks")}},a)]}),c&&t.jsx("span",{role:"status",children:c})]})]})}export{gt as TaskExample,Nt as default};
