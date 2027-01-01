import{j as e,r as i,a as ae,u as ie,m as w,b as X,C as te,A as ne,c as oe,d as se}from"./index-DwnWy8i6.js";import"./react-DMLTzzU2.js";const ue={riskLow:"Low risk",riskMedium:"Medium risk",riskHigh:"High risk",agentRequest:a=>`${a} requests approval`,previewAria:a=>a?`${a} preview`:"Action preview",approve:"Approve",deny:"Deny",keyApprove:"approve",keyDeny:"deny",expired:"Timed out — awaiting decision",pausedSuffix:" · Paused",approved:"Approved",denied:"Denied",undo:"Undo",actionFailed:"Action failed. Please try again.",approvedAnnouncement:a=>`Approved: ${a}`,deniedAnnouncement:a=>`Denied: ${a}`,undoneAnnouncement:a=>`Decision undone: ${a}`,expiredAnnouncement:a=>`Timed out, awaiting decision: ${a}`},ce={low:"var(--mui-green)",medium:"var(--mui-amber)",high:"var(--mui-red)"},_=X.ease.out;function de(){return typeof navigator>"u"?!0:/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgent)}function fe(a){const x=a.requestId??JSON.stringify([a.agent,a.title,a.risk,a.preview,a.previewLabel]);return e.jsx(le,{...a},x)}function le({title:a,agent:x,risk:b,preview:T,previewLabel:k,timeoutSec:j=30,onDecide:A,onUndo:d,labels:z}){const t=i.useMemo(()=>ae(ue,z),[z]),l=i.useRef(t);l.current=t;const J=b==="low"?t.riskLow:b==="medium"?t.riskMedium:t.riskHigh,c=ie(),n=Number.isFinite(j)&&j>0?j:0,[s,G]=i.useState(null),[N,E]=i.useState(n*1e3),[Q,D]=i.useState(!1),[V,F]=i.useState(!1),[W,M]=i.useState(""),[Y,Z]=i.useState(!1);i.useEffect(()=>{Z(de())},[]);const[m,I]=i.useState(!1),[U,R]=i.useState(!1),S=i.useRef(!1),C=i.useRef(null),h=i.useRef(null),p=i.useRef(null),g=i.useRef(!1),ee=i.useCallback(r=>{var u;if(!r||p.current!=="approve")return;p.current=null;const o=document.activeElement;(!o||o===document.body||(u=h.current)!=null&&u.contains(o))&&r.focus({preventScroll:!0})},[]),L=i.useCallback(r=>{var u;if(!r||p.current!=="undo")return;p.current=null;const o=document.activeElement;(!o||o===document.body||(u=h.current)!=null&&u.contains(o))&&r.focus({preventScroll:!0})},[]),v=async r=>{var y;const o=r===null;if(S.current||(o?!d||C.current===null:C.current!==null))return;S.current=!0,I(!0),R(!1);const u=(y=h.current)==null?void 0:y.contains(document.activeElement);try{if(await(o?d==null?void 0:d():A==null?void 0:A(r))===!1){R(!0);return}p.current=u?o?"approve":"undo":null,C.current=r,G(r),o?(g.current=!1,E(n*1e3),M(l.current.undoneAnnouncement(a))):M(r?l.current.approvedAnnouncement(a):l.current.deniedAnnouncement(a))}catch{R(!0)}finally{S.current=!1,I(!1)}},P=i.useRef(n);i.useEffect(()=>{P.current!==n&&(P.current=n,g.current=!1,E(n*1e3))},[n]);const f=n>0&&N<=0,$=Q||V||m;i.useEffect(()=>{if(n<=0||$||s!==null||f)return;let r=Date.now();const o=setInterval(()=>{const u=Date.now(),y=u-r;r=u,E(O=>Math.max(0,O-y))},100);return()=>clearInterval(o)},[n,$,s,f]),i.useEffect(()=>{f&&s===null&&!g.current&&(g.current=!0,M(l.current.expiredAnnouncement(a)))},[f,s,a]);const re=r=>{s!==null||r.defaultPrevented||r.nativeEvent.isComposing||r.repeat||!(r.target instanceof HTMLElement)||r.target.closest(".mui-ac")!==r.currentTarget||r.target.isContentEditable||r.target.closest("input,textarea,select,[role=combobox]")||(r.key==="Enter"&&(r.metaKey||r.ctrlKey)?(r.preventDefault(),v(!0)):r.key==="Escape"&&(r.preventDefault(),v(!1)))},H=f&&s===null,q=n>0?Math.min(100,Math.max(0,N/(n*1e3)*100)):0,K=H?"expired":q<25?"warn":"active",B=c?{duration:.12}:{duration:.24,ease:_};return e.jsxs(w.div,{ref:h,onKeyDown:re,"aria-busy":m,className:`mui-anim mui-ac ${s!==null?"resolved":""}`,"data-pending":s===null?"true":"false",initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:c?{duration:0}:{duration:.22,ease:_},onMouseEnter:()=>D(!0),onMouseLeave:()=>D(!1),onFocus:()=>F(!0),onBlur:r=>{r.relatedTarget instanceof Node&&r.currentTarget.contains(r.relatedTarget)||F(!1)},children:[e.jsx(te,{name:"ApprovalCard",css:me}),U&&e.jsx("div",{className:"mui-ac-failed",role:"alert",children:t.actionFailed}),e.jsx("span",{className:"mui-ac-sr",role:"status","aria-live":"polite",children:W}),n>0&&s===null&&e.jsx("div",{className:"mui-ac-track","aria-hidden":"true",children:e.jsx("div",{className:`mui-ac-bar ${K}`,style:{transform:`scaleX(${q/100})`}})}),e.jsx(ne,{mode:"wait",initial:!1,children:s===null?e.jsx(w.div,{className:"mui-ac-fold",initial:c?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:c?{opacity:0}:{height:0,opacity:0},transition:B,style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ac-body",children:[e.jsxs("div",{className:"mui-ac-head",children:[e.jsx("span",{className:"mui-ac-title",children:a}),e.jsxs("span",{className:`mui-ac-risk risk-${b}`,children:[e.jsx("span",{className:"mui-ac-risk-dot",style:{background:ce[b]},"aria-hidden":"true"}),J]})]}),x&&e.jsx("div",{className:"mui-ac-agent",children:t.agentRequest(x)}),T&&e.jsxs(e.Fragment,{children:[k&&e.jsx("div",{className:"mui-ac-preview-label",children:k}),e.jsx("pre",{className:"mui-ac-preview",tabIndex:0,"aria-label":t.previewAria(k),children:T})]}),e.jsxs("div",{className:"mui-ac-actions",children:[e.jsx("button",{ref:ee,type:"button",className:"mui-ac-btn primary","aria-disabled":m,"aria-keyshortcuts":"Control+Enter Meta+Enter",onClick:()=>v(!0),children:t.approve}),e.jsx("button",{type:"button",className:"mui-ac-btn","aria-disabled":m,"aria-keyshortcuts":"Escape",onClick:()=>v(!1),children:t.deny}),e.jsxs("span",{className:"mui-ac-keys","aria-hidden":"true",children:[e.jsx("kbd",{children:Y?"⌘":"Ctrl"}),e.jsx("kbd",{children:"⏎"}),e.jsx("span",{children:t.keyApprove}),e.jsx("kbd",{children:"Esc"}),e.jsx("span",{children:t.keyDeny})]}),n>0&&e.jsx("span",{className:`mui-ac-timer ${K}`,children:H?t.expired:`${Math.ceil(N/1e3)}s${$?t.pausedSuffix:""}`})]})]})},"pending"):e.jsx(w.div,{className:"mui-ac-fold",initial:c?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:c?{opacity:0}:{height:0,opacity:0},transition:B,style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-ac-resolved",ref:d?void 0:L,tabIndex:-1,children:[e.jsx(w.span,{className:`mui-ac-resolved-icon ${s?"ok":"no"}`,"aria-hidden":"true",initial:c?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:c?{duration:0}:X.spring.snappy,children:s?e.jsx(oe,{size:12}):e.jsx(se,{size:12})}),e.jsx("span",{className:"mui-ac-resolved-text",children:s?t.approved:t.denied}),e.jsx("span",{className:"mui-ac-resolved-title",children:a}),d&&e.jsx("button",{ref:L,type:"button",className:"mui-ac-undo","aria-disabled":m,onClick:()=>v(null),children:t.undo})]})},"resolved")})]})}const me=`
.mui-ac,.mui-ac *{box-sizing:border-box}
.mui-ac{
  --mui-ac-amber-text:#b45309;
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
.mui-ac.resolved{border-color:var(--mui-border)}
[data-theme="dark"] .mui-ac{--mui-ac-amber-text:var(--mui-amber)}
.mui-ac-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ac-track{position:absolute;top:0;left:0;right:0;height:2.5px;background:var(--mui-surface-2);overflow:hidden}
.mui-ac-bar{
  height:100%;
  width:100%;
  transform-origin:left;
  background:var(--mui-blue);
  transition:transform var(--mui-dur-instant) linear,background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ac-bar.warn{background:var(--mui-amber)}
.mui-ac-bar.expired{background:var(--mui-red)}
.mui-ac-fold{min-width:0}
.mui-ac-failed{padding:12px 18px 0;color:var(--mui-red)}
.mui-ac button[aria-disabled=true]{cursor:wait}
.mui-ac-body{padding:16px 18px}
.mui-ac-head{display:flex;align-items:flex-start;gap:10px}
.mui-ac-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.mui-ac-risk{
  flex:none;
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 9px;
  border-radius:99px;
  font-size:11.5px;
  font-weight:600;
  line-height:22px;
  white-space:nowrap;
}
.mui-ac-risk-dot{width:6px;height:6px;border-radius:50%;flex:none}
.mui-ac-risk.risk-low{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ac-risk.risk-medium{background:var(--mui-amber-soft);color:var(--mui-ac-amber-text)}
.mui-ac-risk.risk-high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ac-agent{margin-top:3px;font-size:12.5px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ac-preview-label{
  margin-top:12px;
  font-size:11px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-ac-preview{
  margin:6px 0 0;
  padding:11px 13px;
  border:1px solid var(--mui-border);
  border-radius:12px;
  background:var(--mui-surface);
  font:12.5px/1.6 var(--mui-mono);
  color:var(--mui-text);
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  word-break:break-word;
  max-height:180px;
  overflow:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-ac-preview:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-ac-preview::-webkit-scrollbar{width:6px;height:6px}
.mui-ac-preview::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-ac-actions{display:flex;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap}
.mui-ac-btn{
  min-height:30px;
  padding:0 14px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  font-weight:500;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ac-btn:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ac-btn:active{transform:scale(.97)}
.mui-ac-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ac-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ac-btn.primary:hover{opacity:.88;background:var(--mui-primary);border-color:var(--mui-primary)}
.mui-ac-keys{
  display:inline-flex;
  align-items:center;
  gap:4px;
  margin-left:4px;
  font-size:12px;
  color:var(--mui-muted);
}
.mui-ac-keys kbd{
  padding:1px 5px;
  border:1px solid var(--mui-border);
  border-bottom-width:2px;
  border-radius:5px;
  background:var(--mui-surface);
  font:11px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-ac-keys span{margin-right:6px}
.mui-ac-timer{
  margin-left:auto;
  font-size:12px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-ac-timer.warn{color:var(--mui-ac-amber-text);font-weight:500}
.mui-ac-timer.expired{color:var(--mui-red);font-weight:600}
.mui-ac-resolved{display:flex;align-items:center;gap:9px;padding:13px 18px}
.mui-ac-resolved-icon{
  display:grid;
  place-items:center;
  flex:none;
  width:22px;
  height:22px;
  border-radius:50%;
  color:var(--mui-primary-text);
}
.mui-ac-resolved-icon.ok{background:var(--mui-green)}
.mui-ac-resolved-icon.no{background:var(--mui-red)}
.mui-ac-resolved-text{flex:none;font-weight:600;white-space:nowrap}
.mui-ac-resolved-title{
  flex:1;
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  color:var(--mui-muted);
}
.mui-ac-undo{
  flex:none;
  min-height:26px;
  padding:0 10px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:500;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ac-undo:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ac-undo:active{transform:scale(.97)}
.mui-ac-undo:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-ac,.mui-ac-bar{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ac-btn,.mui-ac-undo{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ac-btn:active,.mui-ac-undo:active{transform:none}
}
`;export{fe as ApprovalCard};
