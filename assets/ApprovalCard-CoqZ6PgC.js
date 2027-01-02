import{j as a,f as Je,r as t,e as Ve,u as We,C as Ze,b as Qe}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";const Xe={riskLow:"Low risk",riskMedium:"Medium risk",riskHigh:"High risk",agentRequest:i=>`${i} requests approval`,previewAria:i=>i?`${i} preview`:"Action preview",approve:"Approve",deny:"Deny",keyApprove:"approve",keyDeny:"deny",expired:"Timed out — awaiting decision",pausedSuffix:" · Paused",approved:"Approved",denied:"Denied",undo:"Undo",awaitingConfirmation:"Awaiting confirmation…",actionFailed:"Action failed. Please try again.",approvedAnnouncement:i=>`Approved: ${i}`,deniedAnnouncement:i=>`Denied: ${i}`,undoneAnnouncement:i=>`Decision undone: ${i}`,expiredAnnouncement:i=>`Timed out, awaiting decision: ${i}`};function ea(){return typeof navigator>"u"?!0:/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgent)}const aa={riskLow:"低风险",riskMedium:"中风险",riskHigh:"高风险",approve:"批准",deny:"拒绝",approved:"已批准",denied:"已拒绝",undo:"撤销",awaitingConfirmation:"等待确认…",expired:"已超时，等待决定",actionFailed:"操作失败，请重试。",agentRequest:i=>i+" 请求批准",previewAria:i=>i||"操作预览",approvedAnnouncement:i=>"已批准："+i,deniedAnnouncement:i=>"已拒绝："+i,undoneAnnouncement:i=>"已撤销："+i,expiredAnnouncement:i=>"已过期："+i};function sa(i){const d=i.requestId??JSON.stringify([i.title,i.risk,i.agent,typeof i.preview=="string"?i.preview:null,i.previewLabel,i.editableFields]);return a.jsx(ta,{...i},d)}function K(){return a.jsx("svg",{className:"mui-ac-spinner",viewBox:"0 0 16 16","aria-hidden":"true",children:a.jsx("circle",{cx:"8",cy:"8",r:"6"})})}function ia({content:i,command:d,zh:x}){const{copy:T,message:z}=Qe();return a.jsxs("details",{className:"mui-ac-tech",children:[a.jsx("summary",{children:x?"技术细节":"Technical details"}),i,d&&a.jsxs(a.Fragment,{children:[a.jsx("code",{children:d}),a.jsx("button",{type:"button",className:"mui-ac-link",onClick:()=>void T(d),children:x?"复制命令":"Copy command"}),a.jsx("span",{role:"status",children:z(x?"已复制":"Copied",x?"请手动复制":"Copy manually")})]})]})}function ta(i){const{title:d,risk:x,agent:T,previewLabel:z,details:j,editableFields:w=[],timeoutSec:Me=i.onDecision||i.expiresAt!==void 0?0:30,expiresIn:U,expiresAt:g,actions:q="card",shortcuts:me=!0,onUndo:pe,onRecheck:A,onExpire:Y,onDecision:E,onDecide:H}=i,u=i.locale==="zh",n=Je(Xe,{...u?aa:{},...i.labels}),N=t.useId(),J=t.useRef(null),he=t.useRef(null),V=t.useRef(null),[Re,De]=t.useState(!1);t.useEffect(()=>De(ea()),[]);const[Fe,Le]=t.useState(i.defaultStatus??"pending"),v=i.status??Fe,r=v==="pending",W=v==="approved",[$,Z]=t.useState(!1),[Q,xe]=t.useState(!1),[C,ge]=t.useState(()=>new Map),X=w.some(e=>C.has(e.key)&&C.get(e.key)!==e.value),ve=()=>{ge(new Map),Z(!1),xe(!1)},[Te,fe]=t.useState(!1),[ze,be]=t.useState(!1),[ee,we]=t.useState(!1),[ke,qe]=t.useState(""),[ae,ie]=t.useState(),I=Ve({until:v,again:!0}),{busy:m,failed:He,waiting:te}=I,p=m||te,P=We(),ne=U??Me,f=Number.isFinite(ne)&&ne>0?ne*1e3:0,k=g===void 0?1/0:typeof g=="number"?g:Date.parse(g),[B,$e]=t.useState(),[ye,re]=t.useState(f),O=t.useRef(!1),Ie=()=>i.expired||ee||g!==void 0&&(!Number.isFinite(k)||Date.now()>=k),S=i.expired||ee||g!==void 0&&(B===void 0||!Number.isFinite(k)||B>=k),y=f>0&&ye===0,G=y&&U!==void 0&&!A,l=S||y&&(!!A||!!E&&!G),oe=!E&&!H,je=p||!r||oe,se=Te||ze||p,M=t.useRef(!1),[Pe,_]=t.useState(""),[Be,ce]=t.useState(!1),[Oe,de]=t.useState(!1),ue=t.useRef(v),Ne=t.useRef(0);t.useLayoutEffect(()=>{var b;const e=J.current,s=Ne.current,c=()=>{e.style.height||(Ne.current=e.offsetHeight)},h=new ResizeObserver(c);if(h.observe(e),ue.current===v)return c(),()=>h.disconnect();if(ue.current=v,ce(r&&!P),de(!r&&!P),r?(_(""),ve(),re(f),O.current=!1):_(W?n.approvedAnnouncement(d):n.deniedAnnouncement(d)),M.current&&(!document.activeElement||document.activeElement===document.body||e.contains(document.activeElement))&&((b=r?V.current:he.current)==null||b.focus({preventScroll:!0})),M.current=!1,!P&&s){e.style.transition="none",e.style.height="";const Ye=e.offsetHeight;e.style.height=s+"px",e.offsetHeight,e.style.transition="",e.style.height=Ye+"px"}const o=setTimeout(()=>{e.style.height="",ce(!1),de(!1),c()},P?0:560);return()=>{h.disconnect(),clearTimeout(o),e.style.height=""}},[v]),t.useEffect(()=>{if(g===void 0)return;let e;function s(){const c=Date.now();$e(c),Number.isFinite(k)&&k>c&&(e=window.setTimeout(s,Math.min(k-c,2147483647)))}return s(),()=>clearTimeout(e)},[k,g]),t.useEffect(()=>{re(f),O.current=!1},[f]),t.useEffect(()=>{if(!r||!f||se||y||S)return;let e=Date.now();const s=setInterval(()=>{const c=Date.now(),h=c-e;e=c,re(o=>Math.max(0,o-h))},100);return()=>clearInterval(s)},[f,se,r,y,S]);const le=e=>{Le(e),_(e==="pending"?n.undoneAnnouncement(d):e==="approved"?n.approvedAnnouncement(d):n.deniedAnnouncement(d))},R=(e,s="user")=>{var h;if(je||l||Ie()||G&&s==="user")return;const c=e?X?{decision:"approve",scope:"once",editedArgs:Object.fromEntries(w.map(o=>[o.key,C.get(o.key)??o.value]))}:{decision:"approve",scope:$&&i.allowSessionGrant?"session":$&&i.allowAlways?"always":"once"}:{decision:"deny",reason:s};M.current=!!((h=J.current)!=null&&h.contains(document.activeElement)),ie(c.decision),I.run(async()=>{try{const o=E?E(c):H==null?void 0:H(e);if(o===void 0)return"unknown";const b=await o;return b==="approval_expired"||b&&typeof b=="object"&&"status"in b&&b.status==="expired"?(we(!0),!1):b}catch(o){return o&&typeof o=="object"&&("code"in o&&o.code==="approval_expired"||"message"in o&&o.message==="approval_expired")&&we(!0),!1}},()=>le(e?"approved":"denied"))};t.useEffect(()=>{!r||O.current||!y&&!S||m||g!==void 0&&B===void 0||(O.current=!0,_(n.expiredAnnouncement(d)),Y==null||Y(),!S&&U!==void 0&&!A&&R(!1,"timeout"))},[y,S,r,m,B]);const Ge=()=>{!A||m||!l||(ie("recheck"),I.run(async()=>{const e=await A();return e&&typeof e=="object"&&"status"in e&&e.status==="denied"&&(qe("reason"in e&&typeof e.reason=="string"?e.reason:""),M.current=!0,le("denied")),e}))};function _e(e){je||l||G||e.repeat||e.defaultPrevented||e.nativeEvent.isComposing||!(e.target instanceof HTMLElement)||e.target.closest(".mui-ac")!==e.currentTarget||e.target.isContentEditable||e.target.closest("textarea,select,input:not([type=checkbox]),[role=combobox]")||(e.key==="Escape"||e.key==="Enter"&&(e.ctrlKey||e.metaKey))&&(e.preventDefault(),R(e.key==="Enter"))}const D=i.preview??i.children,F=i.description??(T?n.agentRequest(T):null),Ae=x==="high"?n.riskHigh:x==="medium"?n.riskMedium:n.riskLow,L=Math.ceil(ye/1e3),Ke=i.grantLabel??(i.allowSessionGrant?u?"本会话允许同类":"Allow similar actions this session":u?"始终允许此操作":"Always allow this action"),Ee=!!E&&!X&&!l&&(i.allowAlways||i.allowSessionGrant)&&a.jsxs("label",{className:"mui-ac-always",children:[a.jsxs("span",{className:"mui-ac-box",children:[a.jsx("input",{type:"checkbox",checked:$,disabled:p,onChange:e=>Z(e.target.checked)}),a.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:a.jsx("path",{d:"M4 8.3 6.8 11 12 5.2"})})]}),a.jsx("span",{className:"mui-ac-always-label",children:Ke})]}),Ue=w.length?!!E:!!i.onEdit,Se=a.jsxs("div",{className:"mui-ac-foot",children:[q==="card"&&Ee,!!f&&!l&&a.jsxs(a.Fragment,{children:[a.jsx("span",{id:N+"-timer",className:"mui-ac-sr",children:y?n.expired:(u?`${L} 秒后到期`:`Expires in ${L} seconds`)+(se?u?"，已暂停":n.pausedSuffix:"")}),a.jsx("span",{className:"mui-ac-expires","data-low":L<=10||void 0,"aria-hidden":"true",children:y?n.expired:(u?"剩余 ":"Expires in ")+Math.floor(L/60)+":"+String(L%60).padStart(2,"0")})]}),a.jsx("div",{className:"mui-ac-actions",children:G&&!l?a.jsxs("button",{type:"button",className:"mui-ac-btn quiet",disabled:p,onClick:()=>R(!1,"timeout"),children:[n.deny,m&&a.jsx(K,{})]}):l?a.jsxs("button",{type:"button",ref:V,className:"mui-ac-btn primary",disabled:!A||m,onClick:Ge,children:[u?"重新检查":"Recheck",m&&a.jsx(K,{})]}):a.jsxs(a.Fragment,{children:[Ue&&a.jsx("button",{type:"button",className:"mui-ac-btn ghost",disabled:p,onClick:()=>{var e;w.length?Q?ve():xe(!0):(e=i.onEdit)==null||e.call(i)},children:Q?u?"还原":"Reset":u?"编辑":"Edit"}),a.jsxs("button",{type:"button",className:"mui-ac-btn quiet mui-ac-deny",disabled:oe,"aria-keyshortcuts":"Escape","aria-disabled":p||void 0,onClick:()=>R(!1),children:[n.deny,m&&ae==="deny"?a.jsx(K,{}):me&&a.jsx("kbd",{className:"mui-ac-kbd","aria-hidden":"true",children:"Esc"})]}),a.jsxs("button",{type:"button",ref:V,className:"mui-ac-btn primary mui-ac-approve",disabled:oe,"aria-keyshortcuts":"Meta+Enter Control+Enter","aria-disabled":p||void 0,onClick:()=>R(!0),children:[X?u?"修改并批准":"Approve edits":i.allowSessionGrant&&!$?u?"批准一次":"Approve once":n.approve,m&&ae==="approve"?a.jsx(K,{}):me&&a.jsxs("kbd",{className:"mui-ac-kbd","aria-hidden":"true",children:[Re?"⌘":"Ctrl"," ↵"]})]})]})})]});return a.jsxs("div",{ref:J,className:"mui-ac mui-anim "+(i.className??""),role:"group","data-status":v,"data-pending":r,"data-actions":q,"data-busy":m||void 0,"data-waiting":te&&!l||void 0,"aria-busy":m||void 0,"aria-labelledby":N+(r?"-title":"-row"),"aria-describedby":r&&[F?N+"-desc":"",f&&!l?N+"-timer":""].filter(Boolean).join(" ")||void 0,onKeyDown:_e,onMouseEnter:()=>fe(!0),onMouseLeave:()=>fe(!1),onFocus:()=>be(!0),onBlur:e=>{e.currentTarget.contains(e.relatedTarget)||be(!1)},children:[a.jsx(Ze,{name:"ApprovalCard",css:na}),i.label&&a.jsx("div",{className:"mui-ac-label",children:i.label}),(r||Oe||ue.current==="pending")&&a.jsxs("div",{className:"mui-ac-pending","data-leaving":!r||void 0,"data-entering":Be||void 0,inert:!r,"aria-hidden":!r||void 0,onAnimationEnd:e=>{e.target===e.currentTarget&&(de(!1),ce(!1))},children:[a.jsxs("div",{className:"mui-ac-card",children:[a.jsxs("div",{className:"mui-ac-head",children:[a.jsx("span",{className:"mui-ac-icon","aria-hidden":"true",children:i.icon??a.jsxs("svg",{viewBox:"0 0 24 24",children:[a.jsx("path",{d:"M12 3 4 6v6q0 5 8 9 8-4 8-9V6Z"}),a.jsx("path",{d:"m9 12 2 2 4-4"})]})}),a.jsxs("div",{className:"mui-ac-titles",children:[a.jsx("h3",{className:"mui-ac-title",dir:"auto",title:d,id:N+"-title",children:d}),F&&a.jsx("p",{className:"mui-ac-desc",dir:"auto",title:typeof F=="string"?F:void 0,id:N+"-desc",children:F})]}),x&&a.jsxs("span",{className:"mui-ac-risk","data-risk":x,children:[a.jsx("span",{className:"mui-ac-risk-dot","aria-hidden":"true"}),Ae.replace(/ risk$/,""),a.jsx("span",{className:"mui-ac-risk-word",children:Ae.endsWith(" risk")?" risk":""})]})]}),(D||!!w.length||!!(j!=null&&j.length)||i.technicalDetails||i.command)&&a.jsxs("div",{className:"mui-ac-preview",children:[(D||!!w.length)&&a.jsx("div",{className:"mui-ac-custom",children:w.length?w.map((e,s)=>a.jsxs("label",{className:"mui-ac-field",children:[e.label,Q&&!l?e.multiline?a.jsx("textarea",{...Ce(e,s),rows:Math.min(10,Math.max(3,(C.get(e.key)??e.value).split(`
`).length+1))}):a.jsx("input",{...Ce(e,s)}):a.jsx("pre",{children:e.value})]},e.key)):typeof D=="string"?a.jsxs(a.Fragment,{children:[z,a.jsx("pre",{tabIndex:0,"aria-label":n.previewAria(z),children:D})]}):D}),!!(j!=null&&j.length)&&a.jsx("dl",{className:"mui-ac-details",children:j.map(({label:e,value:s},c)=>a.jsxs("div",{className:"mui-ac-detail",children:[a.jsx("dt",{dir:"auto",title:e,children:e}),a.jsx("dd",{dir:"auto",children:s})]},c))}),(i.technicalDetails||i.command)&&a.jsx(ia,{content:i.technicalDetails,command:i.command,zh:u})]}),l&&a.jsx("p",{className:"mui-ac-notice",role:"status",children:u?"审批已过期，需重新检查后确认。":"Approval expired. Recheck before deciding."}),q==="card"?Se:Ee]}),q==="tray"&&Se]}),!r&&a.jsxs("div",{className:"mui-ac-card mui-ac-resolved",ref:he,tabIndex:-1,"data-status":v,children:[a.jsx("span",{className:"mui-ac-mark","aria-hidden":"true",children:a.jsx("svg",{viewBox:"0 0 16 16",children:a.jsx("path",{d:W?"M4.2 8.4 6.9 11 11.8 5.6":"M5.2 5.2 10.8 10.8M10.8 5.2 5.2 10.8",pathLength:"1"})})}),a.jsx("span",{className:"mui-ac-row-title",dir:"auto",title:d,id:N+"-row",children:d}),a.jsxs("span",{className:"mui-ac-resolved-text",children:[W?n.approved:n.denied,a.jsxs("span",{className:"mui-ac-row-time",children:[" · ",u?"刚刚":"just now"]})]}),pe&&a.jsx("button",{type:"button",className:"mui-ac-link","aria-disabled":p,onClick:()=>{p||(M.current=!0,ie("undo"),I.run(pe,()=>le("pending")))},children:n.undo})]}),!r&&(ke||i.receipt)&&a.jsx("div",{className:"mui-ac-notice",role:"status",children:ke||i.receipt}),te&&!(r&&l)&&a.jsx("div",{className:"mui-ac-notice",role:"status",children:n.awaitingConfirmation}),He&&(!ee||ae==="recheck")&&a.jsx("div",{role:"alert",className:"mui-ac-notice",children:n.actionFailed}),a.jsx("span",{className:"mui-ac-sr",role:"status","aria-live":"polite",children:Pe})]});function Ce(e,s){return{value:C.get(e.key)??e.value,disabled:p,autoFocus:s===0,onChange:c=>{const h=c.currentTarget.value;ge(o=>new Map(o).set(e.key,h)),Z(!1)}}}}const na=`
.mui-ac {
  --ac-tray: #f0f0f0;
  --ac-bg:var(--mui-panel);
  --ac-ink:var(--mui-text);
  --ac-text:var(--mui-muted);
  --ac-muted:var(--mui-faint);
  --ac-line:var(--mui-line-strong);
  --ac-hover: #e4e4e5;
  --ac-primary:var(--mui-primary);
  --ac-primary-hover: #2e2e2e;
  --ac-primary-ink:var(--mui-primary-text);
  --ac-primary-kbd: rgba(255, 255, 255, 0.14);
  --ac-primary-kbd-ink:var(--mui-primary-text);
  --ac-kbd: rgba(0, 0, 0, 0.055);
  --ac-box:var(--mui-border-strong);
  --ac-box-hover: #b5b5b5;
  --ac-focus:var(--mui-focus);
  --ac-timer-low:var(--mui-amber);
  --ac-low-bg:var(--mui-fill);
  --ac-low-ink:var(--mui-muted);
  --ac-med-bg:var(--mui-amber-soft);
  --ac-med-ink:var(--mui-amber);
  --ac-high-bg:var(--mui-red-soft);
  --ac-high-ink:var(--mui-red);
  --ac-ok-bg:var(--mui-green-soft);
  --ac-ok-ink:var(--mui-green-text);
  --ac-no-bg:var(--mui-fill);
  --ac-no-ink:var(--mui-muted);
  --ac-ease:var(--mui-ease-out);
  position: relative; box-sizing: border-box; width: 100%; min-width: 0; overflow: hidden; container-type: inline-size; padding: 4px; border-radius: 20px; background: var(--ac-tray); color: var(--ac-text); font-family: var(--mui-font); font-size: 13px; line-height: 1.45; letter-spacing: -0.006em; text-align: left; -webkit-font-smoothing: antialiased; transition: height 520ms var(--ac-ease); }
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
.mui-ac-title { margin: 0; overflow: hidden; color: var(--ac-ink); font-size: 14px; font-weight: var(--mui-weight-medium); line-height: 20px; letter-spacing: -0.011em; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-desc { margin: 1px 0 0; overflow: hidden; font-size: 13px; line-height: 18px; text-align: start; white-space: nowrap; text-overflow: ellipsis; }
.mui-ac-risk { display: inline-flex; align-items: center; gap: 6px; height: 22px; margin-top: 1px; padding: 0 7px; border-radius: 6px; background: var(--ac-low-bg); color: var(--ac-low-ink); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 1; white-space: nowrap; }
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
.mui-ac-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 34px; padding: 0 12px; border: 0; border-radius: 10px; font: inherit; font-size: 13px; font-weight: var(--mui-weight-medium); line-height: 1; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms ease, box-shadow 160ms ease, transform 160ms var(--ac-ease), opacity 160ms ease; }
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
.mui-ac-kbd { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 6px; background: var(--ac-kbd); color: var(--ac-muted); font: inherit; font-size: 11px; font-weight: var(--mui-weight-medium); line-height: 1; }
.mui-ac-btn.primary .mui-ac-kbd { background: var(--ac-primary-kbd); color: var(--ac-primary-kbd-ink); }
.mui-ac-spinner { width: 20px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.8; stroke-linecap: round; stroke-dasharray: 26, 38; transform-origin: 50% 50%; animation: 800ms linear 0s infinite normal none running mui-ac-spin; }
.mui-ac-resolved { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 12px 14px; outline: none; animation: mui-ac-in 420ms var(--ac-ease) 120ms both; }
.mui-ac-resolved:focus-visible { outline: 2px solid var(--ac-focus); outline-offset: -2px; }
.mui-ac-mark { display: grid; flex: 0 0 auto; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ac-ok-bg); color: var(--ac-ok-ink); animation: mui-ac-pop 460ms var(--ac-ease) 140ms both; }
.mui-ac-resolved[data-status="denied"] .mui-ac-mark { background: var(--ac-no-bg); color: var(--ac-no-ink); }
.mui-ac-mark svg { width: 14px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.mui-ac-mark path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mui-ac-draw 420ms var(--ac-ease) 300ms forwards; }
.mui-ac-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden; color: var(--ac-ink); font-size: 13.5px; font-weight: var(--mui-weight-medium); white-space: nowrap; text-overflow: ellipsis; }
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
  --ac-hover: #222225;
  --ac-primary-hover: #ffffff;
  --ac-primary-kbd: rgba(0, 0, 0, 0.08);
  --ac-kbd: rgba(255, 255, 255, 0.07);
  --ac-box-hover: rgba(255, 255, 255, 0.32); }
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
.mui-ac-link { font:var(--mui-weight-medium) 12px/1.5 var(--mui-font); color:var(--ac-ink); background:transparent; border:0; padding:3px 6px; border-radius:6px; cursor:pointer }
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
`;export{sa as ApprovalCard};
