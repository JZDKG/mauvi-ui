import{j as a,b as Ye,r as t,a as Je,u as Ve,C as We}from"./index-FzI0B4i7.js";import"./react-XC8JrA8A.js";const Ze={riskLow:"Low risk",riskMedium:"Medium risk",riskHigh:"High risk",agentRequest:i=>`${i} requests approval`,previewAria:i=>i?`${i} preview`:"Action preview",approve:"Approve",deny:"Deny",keyApprove:"approve",keyDeny:"deny",expired:"Timed out — awaiting decision",pausedSuffix:" · Paused",approved:"Approved",denied:"Denied",undo:"Undo",awaitingConfirmation:"Awaiting confirmation…",actionFailed:"Action failed. Please try again.",approvedAnnouncement:i=>`Approved: ${i}`,deniedAnnouncement:i=>`Denied: ${i}`,undoneAnnouncement:i=>`Decision undone: ${i}`,expiredAnnouncement:i=>`Timed out, awaiting decision: ${i}`};function Qe(){return typeof navigator>"u"?!0:/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgent)}const Xe={riskLow:"低风险",riskMedium:"中风险",riskHigh:"高风险",approve:"批准",deny:"拒绝",approved:"已批准",denied:"已拒绝",undo:"撤销",awaitingConfirmation:"等待确认…",expired:"已超时，等待决定",actionFailed:"操作失败，请重试。",agentRequest:i=>i+" 请求批准",previewAria:i=>i||"操作预览",approvedAnnouncement:i=>"已批准："+i,deniedAnnouncement:i=>"已拒绝："+i,undoneAnnouncement:i=>"已撤销："+i,expiredAnnouncement:i=>"已过期："+i};function ra(i){const c=i.requestId??JSON.stringify([i.title,i.risk,i.agent,typeof i.preview=="string"?i.preview:null,i.previewLabel,i.editableFields]);return a.jsx(aa,{...i},c)}function U(){return a.jsx("svg",{className:"mui-ac-spinner",viewBox:"0 0 16 16","aria-hidden":"true",children:a.jsx("circle",{cx:"8",cy:"8",r:"6"})})}function ea({content:i,command:c,zh:g}){const[N,E]=t.useState();t.useEffect(()=>{if(N!==void 0){const p=setTimeout(()=>E(void 0),2200);return()=>clearTimeout(p)}},[N]);async function f(){if(c)try{await navigator.clipboard.writeText(c),E(!0)}catch{E(!1)}}return a.jsxs("details",{className:"mui-ac-tech",children:[a.jsx("summary",{children:g?"技术细节":"Technical details"}),i,c&&a.jsxs(a.Fragment,{children:[a.jsx("code",{children:c}),a.jsx("button",{type:"button",className:"mui-ac-link",onClick:f,children:g?"复制命令":"Copy command"}),a.jsx("span",{role:"status",children:N===!0?g?"已复制":"Copied":N===!1?g?"请手动复制":"Copy manually":""})]})]})}function aa(i){const{title:c,risk:g,agent:N,previewLabel:E,details:f,editableFields:p=[],timeoutSec:Ce=i.onDecision||i.expiresAt!==void 0?0:30,expiresIn:_,expiresAt:b,actions:q="card",shortcuts:ue=!0,onUndo:le,onRecheck:S,onExpire:K,onDecision:M,onDecide:me}=i,u=i.locale==="zh",n=Ye(Ze,{...u?Xe:{},...i.labels}),A=t.useId(),Y=t.useRef(null),pe=t.useRef(null),J=t.useRef(null),[Me,Re]=t.useState(!1);t.useEffect(()=>Re(Qe()),[]);const[De,Te]=t.useState(i.defaultStatus??"pending"),v=i.status??De,r=v==="pending",V=v==="approved",[H,W]=t.useState(!1),[Z,xe]=t.useState(!1),[R,he]=t.useState(()=>new Map),Q=p.some(e=>R.has(e.key)&&R.get(e.key)!==e.value),ge=()=>{he(new Map),W(!1),xe(!1)},[Fe,fe]=t.useState(!1),[Le,be]=t.useState(!1),[X,ve]=t.useState(!1),[we,ze]=t.useState(""),[ee,ae]=t.useState(),I=Je({until:v}),{busy:m,failed:qe,waiting:ie}=I,x=m||ie,$=Ve(),te=_??Ce,w=Number.isFinite(te)&&te>0?te*1e3:0,y=b===void 0?1/0:typeof b=="number"?b:Date.parse(b),[P,He]=t.useState(),[ke,ne]=t.useState(w),B=t.useRef(!1),Ie=()=>i.expired||X||b!==void 0&&(!Number.isFinite(y)||Date.now()>=y),C=i.expired||X||b!==void 0&&(P===void 0||!Number.isFinite(y)||P>=y),j=w>0&&ke===0,O=j&&_!==void 0&&!S,l=C||j&&(!!S||!!M&&!O),ye=x||!r,re=Fe||Le||x,D=t.useRef(!1),[$e,G]=t.useState(""),[Pe,oe]=t.useState(!1),[Be,ce]=t.useState(!1),se=t.useRef(v),je=t.useRef(0);t.useLayoutEffect(()=>{var k;const e=Y.current,s=je.current,d=()=>{e.style.height||(je.current=e.offsetHeight)},h=new ResizeObserver(d);if(h.observe(e),se.current===v)return d(),()=>h.disconnect();if(se.current=v,oe(r&&!$),ce(!r&&!$),r?(G(""),ge(),ne(w),B.current=!1):G(V?n.approvedAnnouncement(c):n.deniedAnnouncement(c)),D.current&&(!document.activeElement||document.activeElement===document.body||e.contains(document.activeElement))&&((k=r?J.current:pe.current)==null||k.focus({preventScroll:!0})),D.current=!1,!$&&s){e.style.transition="none",e.style.height="";const Ke=e.offsetHeight;e.style.height=s+"px",e.offsetHeight,e.style.transition="",e.style.height=Ke+"px"}const o=setTimeout(()=>{e.style.height="",oe(!1),ce(!1),d()},$?0:560);return()=>{h.disconnect(),clearTimeout(o),e.style.height=""}},[v]),t.useEffect(()=>{if(b===void 0)return;let e;function s(){const d=Date.now();He(d),Number.isFinite(y)&&y>d&&(e=window.setTimeout(s,Math.min(y-d,2147483647)))}return s(),()=>clearTimeout(e)},[y,b]),t.useEffect(()=>{ne(w),B.current=!1},[w]),t.useEffect(()=>{if(!r||!w||re||j||C)return;let e=Date.now();const s=setInterval(()=>{const d=Date.now(),h=d-e;e=d,ne(o=>Math.max(0,o-h))},100);return()=>clearInterval(s)},[w,re,r,j,C]);const de=e=>{Te(e),G(e==="pending"?n.undoneAnnouncement(c):e==="approved"?n.approvedAnnouncement(c):n.deniedAnnouncement(c))},T=(e,s="user")=>{var h;if(ye||l||Ie()||O&&s==="user")return;const d=e?Q?{decision:"approve",scope:"once",editedArgs:Object.fromEntries(p.map(o=>[o.key,R.get(o.key)??o.value]))}:{decision:"approve",scope:H&&i.allowSessionGrant?"session":H&&i.allowAlways?"always":"once"}:{decision:"deny",reason:s};D.current=!!((h=Y.current)!=null&&h.contains(document.activeElement)),ae(d.decision),I.run(async()=>{try{const o=M?M(d):me?me(e):!0;if(o===void 0)return"unknown";const k=await o;return k==="approval_expired"||k&&typeof k=="object"&&"status"in k&&k.status==="expired"?(ve(!0),!1):k}catch(o){return o&&typeof o=="object"&&("code"in o&&o.code==="approval_expired"||"message"in o&&o.message==="approval_expired")&&ve(!0),!1}},()=>de(e?"approved":"denied"))};t.useEffect(()=>{!r||B.current||!j&&!C||m||b!==void 0&&P===void 0||(B.current=!0,G(n.expiredAnnouncement(c)),K==null||K(),!C&&_!==void 0&&!S&&T(!1,"timeout"))},[j,C,r,m,P]);const Oe=()=>{!S||m||!l||(ae("recheck"),I.run(async()=>{const e=await S();return e&&typeof e=="object"&&"status"in e&&e.status==="denied"&&(ze("reason"in e&&typeof e.reason=="string"?e.reason:""),D.current=!0,de("denied")),e}))};function Ge(e){ye||l||O||e.repeat||e.defaultPrevented||e.nativeEvent.isComposing||!(e.target instanceof HTMLElement)||e.target.closest(".mui-ac")!==e.currentTarget||e.target.isContentEditable||e.target.closest("textarea,select,input:not([type=checkbox]),[role=combobox]")||(e.key==="Escape"||e.key==="Enter"&&(e.ctrlKey||e.metaKey))&&(e.preventDefault(),T(e.key==="Enter"))}const F=i.preview??i.children,L=i.description??(N?n.agentRequest(N):null),Ne=g==="high"?n.riskHigh:g==="medium"?n.riskMedium:n.riskLow,z=Math.ceil(ke/1e3),Ue=i.grantLabel??(i.allowSessionGrant?u?"本会话允许同类":"Allow similar actions this session":u?"始终允许此操作":"Always allow this action"),Ae=!!M&&!Q&&!l&&(i.allowAlways||i.allowSessionGrant)&&a.jsxs("label",{className:"mui-ac-always",children:[a.jsxs("span",{className:"mui-ac-box",children:[a.jsx("input",{type:"checkbox",checked:H,disabled:x,onChange:e=>W(e.target.checked)}),a.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:a.jsx("path",{d:"M4 8.3 6.8 11 12 5.2"})})]}),a.jsx("span",{className:"mui-ac-always-label",children:Ue})]}),_e=p.length?!!M:!!i.onEdit,Ee=a.jsxs("div",{className:"mui-ac-foot",children:[q==="card"&&Ae,!!w&&!l&&a.jsxs(a.Fragment,{children:[a.jsx("span",{id:A+"-timer",className:"mui-ac-sr",children:j?n.expired:(u?`${z} 秒后到期`:`Expires in ${z} seconds`)+(re?u?"，已暂停":n.pausedSuffix:"")}),a.jsx("span",{className:"mui-ac-expires","data-low":z<=10||void 0,"aria-hidden":"true",children:j?n.expired:(u?"剩余 ":"Expires in ")+Math.floor(z/60)+":"+String(z%60).padStart(2,"0")})]}),a.jsx("div",{className:"mui-ac-actions",children:O&&!l?a.jsxs("button",{type:"button",className:"mui-ac-btn quiet",disabled:x,onClick:()=>T(!1,"timeout"),children:[n.deny,m&&a.jsx(U,{})]}):l?a.jsxs("button",{type:"button",ref:J,className:"mui-ac-btn primary",disabled:!S||m,onClick:Oe,children:[u?"重新检查":"Recheck",m&&a.jsx(U,{})]}):a.jsxs(a.Fragment,{children:[_e&&a.jsx("button",{type:"button",className:"mui-ac-btn ghost",disabled:x,onClick:()=>{var e;p.length?Z?ge():xe(!0):(e=i.onEdit)==null||e.call(i)},children:Z?u?"还原":"Reset":u?"编辑":"Edit"}),a.jsxs("button",{type:"button",className:"mui-ac-btn quiet mui-ac-deny","aria-keyshortcuts":"Escape","aria-disabled":x||void 0,onClick:()=>T(!1),children:[n.deny,m&&ee==="deny"?a.jsx(U,{}):ue&&a.jsx("kbd",{className:"mui-ac-kbd","aria-hidden":"true",children:"Esc"})]}),a.jsxs("button",{type:"button",ref:J,className:"mui-ac-btn primary mui-ac-approve","aria-keyshortcuts":"Meta+Enter Control+Enter","aria-disabled":x||void 0,onClick:()=>T(!0),children:[Q?u?"修改并批准":"Approve edits":i.allowSessionGrant&&!H?u?"批准一次":"Approve once":n.approve,m&&ee==="approve"?a.jsx(U,{}):ue&&a.jsxs("kbd",{className:"mui-ac-kbd","aria-hidden":"true",children:[Me?"⌘":"Ctrl"," ↵"]})]})]})})]});return a.jsxs("div",{ref:Y,className:"mui-ac mui-anim "+(i.className??""),role:"group","data-status":v,"data-pending":r,"data-actions":q,"data-busy":m||void 0,"data-waiting":ie&&!l||void 0,"aria-busy":m||void 0,"aria-labelledby":A+(r?"-title":"-row"),"aria-describedby":r&&[L?A+"-desc":"",w&&!l?A+"-timer":""].filter(Boolean).join(" ")||void 0,onKeyDown:Ge,onMouseEnter:()=>fe(!0),onMouseLeave:()=>fe(!1),onFocus:()=>be(!0),onBlur:e=>{e.currentTarget.contains(e.relatedTarget)||be(!1)},children:[a.jsx(We,{name:"ApprovalCard",css:ia}),i.label&&a.jsx("div",{className:"mui-ac-label",children:i.label}),(r||Be||se.current==="pending")&&a.jsxs("div",{className:"mui-ac-pending","data-leaving":!r||void 0,"data-entering":Pe||void 0,inert:!r,"aria-hidden":!r||void 0,onAnimationEnd:e=>{e.target===e.currentTarget&&(ce(!1),oe(!1))},children:[a.jsxs("div",{className:"mui-ac-card",children:[a.jsxs("div",{className:"mui-ac-head",children:[a.jsx("span",{className:"mui-ac-icon","aria-hidden":"true",children:i.icon??a.jsxs("svg",{viewBox:"0 0 24 24",children:[a.jsx("path",{d:"M12 3 4 6v6q0 5 8 9 8-4 8-9V6Z"}),a.jsx("path",{d:"m9 12 2 2 4-4"})]})}),a.jsxs("div",{className:"mui-ac-titles",children:[a.jsx("h3",{className:"mui-ac-title",dir:"auto",title:c,id:A+"-title",children:c}),L&&a.jsx("p",{className:"mui-ac-desc",dir:"auto",title:typeof L=="string"?L:void 0,id:A+"-desc",children:L})]}),g&&a.jsxs("span",{className:"mui-ac-risk","data-risk":g,children:[a.jsx("span",{className:"mui-ac-risk-dot","aria-hidden":"true"}),Ne.replace(/ risk$/,""),a.jsx("span",{className:"mui-ac-risk-word",children:Ne.endsWith(" risk")?" risk":""})]})]}),(F||!!p.length||!!(f!=null&&f.length)||i.technicalDetails||i.command)&&a.jsxs("div",{className:"mui-ac-preview",children:[(F||!!p.length)&&a.jsx("div",{className:"mui-ac-custom",children:p.length?p.map((e,s)=>a.jsxs("label",{className:"mui-ac-field",children:[e.label,Z&&!l?e.multiline?a.jsx("textarea",{...Se(e,s),rows:Math.min(10,Math.max(3,(R.get(e.key)??e.value).split(`
`).length+1))}):a.jsx("input",{...Se(e,s)}):a.jsx("pre",{children:e.value})]},e.key)):typeof F=="string"?a.jsxs(a.Fragment,{children:[E,a.jsx("pre",{tabIndex:0,"aria-label":n.previewAria(E),children:F})]}):F}),!!(f!=null&&f.length)&&a.jsx("dl",{className:"mui-ac-details",children:f.map(({label:e,value:s},d)=>a.jsxs("div",{className:"mui-ac-detail",children:[a.jsx("dt",{dir:"auto",title:e,children:e}),a.jsx("dd",{dir:"auto",children:s})]},d))}),(i.technicalDetails||i.command)&&a.jsx(ea,{content:i.technicalDetails,command:i.command,zh:u})]}),l&&a.jsx("p",{className:"mui-ac-notice",role:"status",children:u?"审批已过期，需重新检查后确认。":"Approval expired. Recheck before deciding."}),q==="card"?Ee:Ae]}),q==="tray"&&Ee]}),!r&&a.jsxs("div",{className:"mui-ac-card mui-ac-resolved",ref:pe,tabIndex:-1,"data-status":v,children:[a.jsx("span",{className:"mui-ac-mark","aria-hidden":"true",children:a.jsx("svg",{viewBox:"0 0 16 16",children:a.jsx("path",{d:V?"M4.2 8.4 6.9 11 11.8 5.6":"M5.2 5.2 10.8 10.8M10.8 5.2 5.2 10.8",pathLength:"1"})})}),a.jsx("span",{className:"mui-ac-row-title",dir:"auto",title:c,id:A+"-row",children:c}),a.jsxs("span",{className:"mui-ac-resolved-text",children:[V?n.approved:n.denied,a.jsxs("span",{className:"mui-ac-row-time",children:[" · ",u?"刚刚":"just now"]})]}),le&&a.jsx("button",{type:"button",className:"mui-ac-link","aria-disabled":x,onClick:()=>{x||(D.current=!0,ae("undo"),I.run(le,()=>de("pending")))},children:n.undo})]}),!r&&(we||i.receipt)&&a.jsx("div",{className:"mui-ac-notice",role:"status",children:we||i.receipt}),ie&&!(r&&l)&&a.jsx("div",{className:"mui-ac-notice",role:"status",children:n.awaitingConfirmation}),qe&&(!X||ee==="recheck")&&a.jsx("div",{role:"alert",className:"mui-ac-notice",children:n.actionFailed}),a.jsx("span",{className:"mui-ac-sr",role:"status","aria-live":"polite",children:$e})]});function Se(e,s){return{value:R.get(e.key)??e.value,disabled:x,autoFocus:s===0,onChange:d=>{const h=d.currentTarget.value;he(o=>new Map(o).set(e.key,h)),W(!1)}}}}const ia=`
.mui-ac {
  --ac-tray: #f0f0f0;
  --ac-bg: #ffffff;
  --ac-ink: #171717;
  --ac-text: #6b6b6b;
  --ac-muted: #8a8a8a;
  --ac-line: #ececec;
  --ac-hover: #e4e4e5;
  --ac-primary: #171717;
  --ac-primary-hover: #2e2e2e;
  --ac-primary-ink: #ffffff;
  --ac-primary-kbd: rgba(255, 255, 255, 0.14);
  --ac-primary-kbd-ink: rgba(255, 255, 255, 0.72);
  --ac-kbd: rgba(0, 0, 0, 0.055);
  --ac-box: #d4d4d4;
  --ac-box-hover: #b5b5b5;
  --ac-focus: rgba(0, 96, 226, 0.7);
  --ac-timer-low: #b25e00;
  --ac-low-bg: #f2f2f2;
  --ac-low-ink: #6b6b6b;
  --ac-med-bg: #fbf5e2;
  --ac-med-ink: #8f6c00;
  --ac-high-bg: #fdedeb;
  --ac-high-ink: #c4320a;
  --ac-ok-bg: #e9f6ee;
  --ac-ok-ink: #1e8a4f;
  --ac-no-bg: #f2f2f2;
  --ac-no-ink: #6b6b6b;
  --ac-ease: cubic-bezier(0.22, 1, 0.36, 1);
  position: relative; box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; container-type: inline-size; padding: 4px; border-radius: 20px; background: var(--ac-tray); color: var(--ac-text); font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 1.45; letter-spacing: -0.006em; text-align: left; -webkit-font-smoothing: antialiased; transition: height 520ms var(--ac-ease); }
.mui-ac *, .mui-ac ::before, .mui-ac ::after { box-sizing: border-box; }
.mui-ac-card { position: relative; border-radius: 16px; background: var(--ac-bg); box-shadow: 0 0 0 1px var(--ac-line), 0 1px 2px rgba(0, 0, 0, 0.04); }
.mui-ac-pending > .mui-ac-card { padding: 16px; }
.mui-ac-pending[data-leaving] { position: absolute; top: 4px; left: 4px; right: 4px; pointer-events: none; animation: mui-ac-out 280ms var(--ac-ease) both; }
.mui-ac-pending[data-entering] { animation: mui-ac-in 420ms var(--ac-ease) 80ms both; }
.mui-ac[data-busy] .mui-ac-pending { pointer-events: none; }
.mui-ac-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start; gap: 12px; }
.mui-ac-icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; background: transparent; box-shadow: inset 0 0 0 1px var(--ac-line); color: var(--ac-ink); }
.mui-ac-icon svg { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-titles { min-width: 0; padding-top: 1px; }
.mui-ac-title { margin: 0; overflow: hidden; color: var(--ac-ink); font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.011em; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-desc { margin: 1px 0 0; overflow: hidden; font-size: 13px; line-height: 18px; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-risk { display: inline-flex; align-items: center; gap: 6px; height: 22px; margin-top: 1px; padding: 0 7px; border-radius: 6px; background: var(--ac-low-bg); color: var(--ac-low-ink); font-size: 12px; font-weight: 500; line-height: 1; white-space: nowrap; }
.mui-ac-risk-dot { display: none; }
.mui-ac-risk-word { white-space: pre; }
.mui-ac-risk[data-risk="medium"] { background: var(--ac-med-bg); color: var(--ac-med-ink); }
.mui-ac-risk[data-risk="high"] { background: var(--ac-high-bg); color: var(--ac-high-ink); }
.mui-ac-preview { display: grid; gap: 12px; max-height: 360px; overflow-y: auto; overscroll-behavior: contain; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--ac-line); }
.mui-ac-custom { min-width: 0; }
.mui-ac-custom + .mui-ac-details { padding-top: 2px; }
.mui-ac-details { display: grid; grid-template-columns: fit-content(min(40%, 180px)) minmax(0, 1fr); gap: 6px 16px; margin: 0; }
.mui-ac-detail { display: contents; }
.mui-ac-detail dt { min-width: 0; overflow: hidden; color: var(--ac-muted); overflow-wrap: normal; text-overflow: ellipsis; }
.mui-ac-detail dd { min-width: 0; margin: 0; overflow-x: auto; color: var(--ac-ink); text-align: start; overflow-wrap: anywhere; }
.mui-ac-always { display: flex; width: fit-content; max-width: 100%; margin-top: 14px; align-items: flex-start; gap: 8px; min-width: 0; cursor: pointer; user-select: none; }
.mui-ac-always-label { min-width: 0; overflow-wrap: anywhere; }
.mui-ac-box { position: relative; display: grid; flex: 0 0 auto; margin-top: 1.5px; width: 16px; height: 16px; }
.mui-ac-box input { appearance: none; width: 16px; height: 16px; margin: 0; border-radius: 5px; background: var(--ac-bg); box-shadow: inset 0 0 0 1px var(--ac-box); cursor: pointer; transition: background-color 160ms, box-shadow 160ms; }
.mui-ac-box input:hover { box-shadow: inset 0 0 0 1px var(--ac-box-hover); }
.mui-ac-box input:checked { background: var(--ac-primary); box-shadow: inset 0 0 0 1px var(--ac-primary); }
.mui-ac-box input:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: 2px; }
.mui-ac-box svg { position: absolute; inset: 0; width: 16px; height: 16px; fill: none; stroke: var(--ac-primary-ink); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; opacity: 0; transform: scale(0.6); transition: opacity 160ms ease, transform 260ms var(--ac-ease); pointer-events: none; }
.mui-ac-box input:checked + svg { opacity: 1; transform: none; }
.mui-ac-label { overflow: hidden; padding: 6px 8px 4px; color: var(--ac-muted); font-size: 12.5px; line-height: 16px; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac[data-label] .mui-ac-pending[data-leaving] { top: 30px; }
.mui-ac[data-actions="card"] { padding: 0; border-radius: 16px; background: transparent; }
.mui-ac[data-actions="card"] .mui-ac-card { box-shadow: inset 0 0 0 1px var(--ac-line); }
.mui-ac[data-actions="card"] .mui-ac-pending[data-leaving] { top: 0; left: 0; right: 0; }
.mui-ac[data-actions="card"][data-label] .mui-ac-pending[data-leaving] { top: 26px; }
.mui-ac[data-actions="card"] .mui-ac-label { padding-left: 2px; }
.mui-ac-card > .mui-ac-foot { min-height: 0; margin-top: 16px; padding: 14px 0 0; border-top: 1px solid var(--ac-line); }
.mui-ac-card > .mui-ac-foot .mui-ac-always { margin-top: 0; }
.mui-ac-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; min-height: 44px; padding: 6px 2px 2px 10px; }
.mui-ac-expires { display: inline-flex; align-items: center; gap: 6px; min-width: 0; color: var(--ac-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; transition: color 300ms; }
.mui-ac-expires svg { width: 14px; height: 14px; flex: 0 0 auto; fill: none; stroke: currentcolor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-expires[data-low] { color: var(--ac-timer-low); }
.mui-ac-actions { display: flex; flex: 0 1 auto; flex-wrap: wrap; justify-content: flex-end; gap: 4px; min-width: 0; margin-left: auto; }
.mui-ac-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 34px; padding: 0 12px; border: 0; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 500; line-height: 1; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms ease, box-shadow 160ms ease, transform 160ms var(--ac-ease), opacity 160ms ease; }
.mui-ac-btn:active, .mui-ac-btn[data-pressed] { transform: scale(0.97); }
.mui-ac-btn:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: 2px; }
.mui-ac-btn.primary { padding-right: 8px; background: var(--ac-primary); color: var(--ac-primary-ink); box-shadow: rgba(0, 0, 0, 0.12) 0 1px 2px; }
.mui-ac-btn.primary:hover, .mui-ac-btn.primary[data-pressed] { background: var(--ac-primary-hover); }
.mui-ac-btn.quiet { padding-right: 8px; background: transparent; color: var(--ac-ink); }
.mui-ac-btn.quiet:hover, .mui-ac-btn.quiet[data-pressed] { background: var(--ac-hover); }
.mui-ac-btn.ghost { background: transparent; color: var(--ac-text); }
.mui-ac-btn.ghost:hover { background: var(--ac-hover); color: var(--ac-ink); }
.mui-ac[data-busy] .mui-ac-btn:not(.mui-ac-approve), .mui-ac[data-busy] .mui-ac-always,
.mui-ac[data-waiting] .mui-ac-btn, .mui-ac[data-waiting] .mui-ac-always { opacity: 0.5; }
.mui-ac[data-busy] .mui-ac-approve { cursor: progress; }
.mui-ac[data-waiting] .mui-ac-btn, .mui-ac[data-waiting] .mui-ac-link { cursor: default; }
.mui-ac-kbd { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 6px; background: var(--ac-kbd); color: var(--ac-muted); font: inherit; font-size: 11px; font-weight: 500; line-height: 1; }
.mui-ac-btn.primary .mui-ac-kbd { background: var(--ac-primary-kbd); color: var(--ac-primary-kbd-ink); }
.mui-ac-spinner { width: 20px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-dasharray: 26, 38; transform-origin: 50% 50%; animation: 800ms linear 0s infinite normal none running mui-ac-spin; }
.mui-ac-resolved { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 14px; outline: none; animation: mui-ac-in 420ms var(--ac-ease) 120ms both; }
.mui-ac-resolved:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: -2px; }
.mui-ac-mark { display: grid; flex: 0 0 auto; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ac-ok-bg); color: var(--ac-ok-ink); animation: mui-ac-pop 460ms var(--ac-ease) 140ms both; }
.mui-ac-resolved[data-status="denied"] .mui-ac-mark { background: var(--ac-no-bg); color: var(--ac-no-ink); }
.mui-ac-mark svg { width: 14px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-mark path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mui-ac-draw 420ms var(--ac-ease) 300ms forwards; }
.mui-ac-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden; color: var(--ac-ink); font-size: 13.5px; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-resolved-text { flex: 0 0 auto; color: var(--ac-muted); white-space: nowrap; }
.mui-ac-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@container (max-width: 400px) {
  .mui-ac-actions { flex: 1 1 100%; margin-left: 0; }
  .mui-ac-foot { padding-left: 2px; }
  .mui-ac-expires { padding-left: 8px; }
  .mui-ac-actions .mui-ac-btn { flex: 1 1 0; padding: 0 10px; }
  .mui-ac-kbd { display: none; }
}
@container (max-width: 340px) {
  .mui-ac-pending > .mui-ac-card { padding: 14px; }
  .mui-ac-head { gap: 10px; }
  .mui-ac-risk-word { display: none; }
  .mui-ac-row-time { display: none; }
  .mui-ac-details { column-gap: 12px; }
}
@media (hover: none) {
  .mui-ac-kbd { display: none; }
}
@keyframes mui-ac-out {
  100% { opacity: 0; transform: translateY(-6px) scale(0.985); filter: blur(2px); }
}
@keyframes mui-ac-in {
  0% { opacity: 0; transform: translateY(4px); filter: blur(2px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes mui-ac-pop {
  0% { opacity: 0; transform: scale(0.5); }
  100% { opacity: 1; transform: none; }
}
@keyframes mui-ac-draw {
  100% { stroke-dashoffset: 0; }
}
@keyframes mui-ac-spin {
  100% { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .mui-ac, .mui-ac *, .mui-ac ::before, .mui-ac ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition-duration: 1ms !important; }
  .mui-ac-spinner { animation: 1.6s linear 0s infinite normal none running mui-ac-spin !important; }
  .mui-ac-mark path { stroke-dashoffset: 0; }
}
:where(.dark, [data-theme="dark"]) .mui-ac {
  --ac-tray: #111113;
  --ac-bg: #19191b;
  --ac-ink: #ededed;
  --ac-text: #a1a1a1;
  --ac-muted: #8b8b92;
  --ac-line: #2a2a2e;
  --ac-hover: #222225;
  --ac-primary: #ededed;
  --ac-primary-hover: #ffffff;
  --ac-primary-ink: #19191b;
  --ac-primary-kbd: rgba(0, 0, 0, 0.08);
  --ac-primary-kbd-ink: rgba(25, 25, 27, 0.6);
  --ac-kbd: rgba(255, 255, 255, 0.07);
  --ac-box: rgba(255, 255, 255, 0.2);
  --ac-box-hover: rgba(255, 255, 255, 0.32);
  --ac-focus: rgba(77, 141, 255, 0.8);
  --ac-timer-low: #e6c24d;
  --ac-low-bg: rgba(255, 255, 255, 0.07);
  --ac-low-ink: #a1a1a1;
  --ac-med-bg: color-mix(in srgb, #e6c24d 12%, transparent);
  --ac-med-ink: #e6c24d;
  --ac-high-bg: color-mix(in srgb, #ff6b5f 12%, transparent);
  --ac-high-ink: #ff8a7a;
  --ac-ok-bg: color-mix(in srgb, #7dcf9f 13%, transparent);
  --ac-ok-ink: #5fc88a;
  --ac-no-bg: rgba(255, 255, 255, 0.07);
  --ac-no-ink: #a1a1a1; }
.mui-ac-box input { font:inherit; color:inherit; padding:0; border:0 }
.mui-ac-btn:disabled { opacity:.55;cursor:not-allowed }
.mui-ac-field { display:grid; gap:6px; min-width:0 }
.mui-ac-field + .mui-ac-field { margin-top:10px }
.mui-ac-custom pre,.mui-ac-field input,.mui-ac-field textarea,.mui-ac-tech code {
 display:block; width:100%; min-width:0; margin:0; padding:9px 10px; border:0; border-radius:9px;
 background:var(--mui-surface); box-shadow:inset 0 0 0 1px var(--ac-line); color:var(--ac-ink);
 font:12px/1.55 var(--mui-mono); resize:vertical; overflow-wrap:anywhere; white-space:pre-wrap;
}
.mui-ac-field :is(textarea,input):focus,.mui-ac-link:focus-visible,.mui-ac-tech summary:focus-visible { outline:2px solid var(--ac-focus);outline-offset:-2px }
.mui-ac-tech { min-width:0; overflow-wrap:anywhere; font-size:12px }
.mui-ac-tech summary { cursor:pointer; padding:4px 0 }
.mui-ac-tech code { user-select:all; margin:6px 0 }
.mui-ac-link { font:500 12px/1.5 var(--mui-font); color:var(--ac-ink); background:transparent; border:0; padding:3px 6px; border-radius:6px; cursor:pointer }
.mui-ac-link:hover { background:var(--ac-hover) }
.mui-ac-notice { color:var(--mui-muted); font-size:12px; padding:8px 12px; margin:0; overflow-wrap:anywhere }
.mui-ac-notice[role=alert] { color:var(--mui-red) }
.mui-ac:has(>.mui-ac-label) .mui-ac-pending[data-leaving] { top:30px }
.mui-ac[data-actions=card]:has(>.mui-ac-label) .mui-ac-pending[data-leaving] { top:26px }
.mui-ac:not([data-status=pending]) .mui-ac-resolved:has(.mui-ac-link) { flex-wrap:wrap }
.mui-ac-preview { grid-template-columns:minmax(0,1fr) }
.mui-ac-preview:has(.mui-ac-tech[open]) { max-height:480px }
.mui-ac-actions:has(.ghost) .mui-ac-btn { min-width:max-content }
@container (max-width: 340px) {
 .mui-ac-actions:has(.ghost) .mui-ac-btn { flex-basis:auto }
}
.mui-ac-btn.ghost { padding-inline:9px }
@container (max-width: 340px) {
 .mui-ac-actions:has(.ghost) .mui-ac-btn {padding-inline:6px}
}
.mui-ac-box input:disabled {border-color:rgba(118,118,118,.3)}
.mui-ac:not([data-agent-tones=reference] *) {
 --ac-text:var(--mui-muted);--ac-muted:var(--mui-muted);--ac-line:var(--mui-border);--ac-bg:var(--mui-panel);
 --ac-med-ink:var(--mui-amber);--ac-med-bg:var(--mui-amber-soft);--ac-low-ink:var(--mui-muted);
 --ac-ink:var(--mui-text);--ac-timer-low:var(--mui-amber);--ac-primary:var(--mui-primary);
 --ac-primary-ink:var(--mui-primary-text);--ac-primary-kbd-ink:var(--mui-primary-text);
}
`;export{ra as ApprovalCard};
