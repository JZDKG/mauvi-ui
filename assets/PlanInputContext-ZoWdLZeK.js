import{j as i,C as T,r as d,u as N}from"./index-Dav0p0B0.js";function b({remove:e=!1}){return i.jsx("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none","aria-hidden":"true",children:i.jsx("path",{d:e?"m5 5 6 6m0-6-6 6":"m5 6.75 3 3 3-3",stroke:"currentColor",strokeWidth:"1.1",strokeLinecap:"round",strokeLinejoin:"round"})})}function S({id:e,open:t,children:n}){return i.jsx("div",{id:e,className:"mpic-fold","data-open":t?"":void 0,inert:!t,"aria-hidden":!t||void 0,children:i.jsx("div",{className:"mpic-clip",children:n})})}function g({label:e,value:t,hint:n,shade:r,children:a,initial:o=!1}){const s=d.useId(),[m,l]=d.useState(o),c=i.jsxs(i.Fragment,{children:[i.jsx("span",{className:"mpic-swatch",style:{background:"var(--pi-"+r+")"}}),i.jsxs("span",{className:"mpic-label",title:e,children:[i.jsx("span",{dir:"auto",children:e}),a&&i.jsx("span",{className:"mpic-arrow","data-open":m?"":void 0,children:i.jsx(b,{})})]}),t&&i.jsx("span",{className:"mpic-value",title:n,children:t})]});return i.jsxs(i.Fragment,{children:[i.jsx("div",{className:"mpic-row",children:a?i.jsx("button",{type:"button",className:"mpic-main","aria-controls":s,"aria-expanded":m,onClick:()=>l(!m),children:c}):i.jsx("div",{className:"mpic-main",children:c})}),a&&i.jsx(S,{id:s,open:m,children:a})]})}const C=e=>e>=1e3?Number((e/1e3).toFixed(1))+"K":String(Math.round(e)),F=(e,t)=>e.toLocaleString("en-US")+(t?" 个词元":" tokens");function A({value:e}){const t=d.useRef(e),[n,r]=d.useState(e),a=N();return d.useEffect(()=>{const o=t.current;if(o===e)return;if(a){t.current=e,r(e);return}let s;const m=performance.now();function l(c){const h=Math.min(1,Math.max(0,(c-m)/520));t.current=e+(o-e)*(1-h)**3,r(t.current),h<1&&(s=requestAnimationFrame(l))}return s=requestAnimationFrame(l),()=>cancelAnimationFrame(s)},[e,a]),i.jsx(i.Fragment,{children:C(n)})}function R({item:e,zh:t,remove:n}){const[r,a]=d.useState(!1),o=d.useRef(n);o.current=n;const s=N(),m=d.useRef(void 0);return d.useEffect(()=>()=>window.clearTimeout(m.current),[]),i.jsx("li",{className:"mpic-fold mpic-file","data-open":r?void 0:"",children:i.jsx("div",{className:"mpic-clip",children:i.jsxs("div",{className:"mpic-item",children:[i.jsx("span",{className:"mpic-name",title:e.label,dir:"auto",children:e.label}),i.jsx("span",{className:"mpic-amount",title:F(e.tokens,t),children:C(e.tokens)}),n&&i.jsx("button",{type:"button",className:"mpic-remove","aria-label":(t?"移除 ":"Remove ")+e.label,onClick:()=>{r||(a(!0),m.current=window.setTimeout(()=>{var l;a(!1),(l=o.current)==null||l.call(o)},s?0:240))},children:i.jsx(b,{remove:!0})})]})})})}function z({sections:e}){const[t,n]=d.useState(),r=e.some(a=>a.id===t)?t:void 0;return i.jsx("ul",{className:"mpic-list",children:e.map(({id:a,body:o})=>i.jsx("li",{className:"mpic-part","data-hot":r===a?"":void 0,"data-dim":r!==void 0&&r!==a?"":void 0,onPointerEnter:s=>{s.pointerType!=="touch"&&n(a)},onPointerLeave:()=>n(void 0),onFocus:s=>{s.target.matches(".mpic-main")&&n(a)},onBlur:s=>{s.currentTarget.matches(":hover")||n(void 0)},children:o},a))})}function L({parts:e,onRemoveItem:t,locale:n}){const r=n==="zh";return i.jsx(z,{sections:e.map(({id:a,label:o,items:s,tokens:m},l)=>{const c=s?s.reduce((h,f)=>h+f.tokens,0):m??0;return{id:a,body:i.jsx(g,{label:o,shade:1+l%4,value:i.jsx(A,{value:c}),hint:F(c,r),children:s&&i.jsxs("ul",{className:"mpic-items",children:[s.map(h=>i.jsx(R,{item:h,zh:r,remove:t?()=>t(a,h.id):void 0},h.id)),!s.length&&i.jsx("li",{className:"mpic-empty",children:r?"暂无文件":"No files"})]})})}})})}function P({text:e,zh:t}){const[n,r]=d.useState(!1),a=e.replace(/\s+/g," ").trim(),o=Array.from(a);return o.length<=120?i.jsx("span",{dir:"auto",children:a}):i.jsxs("span",{dir:"auto",children:[n?e:o.slice(0,119).join("")+"…"," ",i.jsx("button",{className:"mpic-link",type:"button","aria-expanded":n,onClick:()=>r(!n),children:t?n?"收起":"全文":n?"Less":"Show more"})]})}function E(e){const{context:t,locale:n,title:r,onOpenAttachment:a}=e,[o,s]=d.useState(e.defaultOpen??!1),m=d.useId();if(!t)return null;const l=e.open??o,c=n==="zh",h=c?"已截断":"Truncated",{goal:f,threadContext:v=[],attachments:w=[],refinements:j=[]}=t,u=[];return f.trim()&&u.push({id:"goal",body:i.jsx(g,{shade:1,label:c?"原始目标":"Original goal",initial:!0,children:i.jsx("p",{className:"mpic-detail",dir:"auto",children:f})})}),v.length&&u.push({id:"turns",body:i.jsx(g,{shade:2,label:c?"纳入的对话轮次":"Conversation",value:String(v.length)+(t.threadContextTruncated?" · "+h:""),initial:!0,children:i.jsx("ul",{className:"mpic-detail",children:v.map((p,x)=>i.jsxs("li",{children:[i.jsx("b",{children:p.role==="user"?c?"用户":"User":c?"助手":"Assistant"}),i.jsx(P,{text:p.text,zh:c},p.text)]},p.seq??x))})})}),w.length&&u.push({id:"attachments",body:i.jsx(g,{shade:3,label:c?"附件":"Attachments",value:String(w.length),initial:!0,children:i.jsx("ul",{className:"mpic-detail",children:w.map((p,x)=>{var k;const y=[(k=p.summary)==null?void 0:k.trim(),p.truncated?h:null].filter(Boolean).join(" · ");return i.jsxs("li",{className:"mpic-attachment",children:[a?i.jsx("button",{type:"button",className:"mpic-link",dir:"auto",onClick:()=>a(p,x),children:p.name}):i.jsx("strong",{dir:"auto",children:p.name}),y&&i.jsx("span",{dir:"auto",children:y})]},x)})})})}),j.length&&u.push({id:"edits",body:i.jsx(g,{shade:4,label:c?"精修记录":"Refinements",value:String(j.length),initial:!0,children:i.jsx("ol",{className:"mpic-detail",children:j.map((p,x)=>i.jsx("li",{dir:"auto",children:p},x))})})}),u.length?i.jsxs(i.Fragment,{children:[i.jsxs("button",{type:"button",className:"mpic-toggle","aria-expanded":l,"aria-controls":m,onClick:()=>{var p;e.open===void 0&&s(!l),(p=e.onOpenChange)==null||p.call(e,!l)},children:[r??(c?"规划依据":"Plan inputs"),i.jsx("span",{className:"mpic-arrow","data-open":l?"":void 0,children:i.jsx(b,{})})]}),i.jsx(S,{open:l,id:m,children:i.jsx(z,{sections:u})})]}):null}function q(e){var r,a,o;const t="parts"in e,n=!t&&e.context;return(t?!e.parts.length:!n||!(n.goal.trim()||(r=n.threadContext)!=null&&r.length||(a=n.attachments)!=null&&a.length||(o=n.refinements)!=null&&o.length))?null:i.jsxs("div",{className:"mpic mui-anim "+(e.className??""),role:"group","aria-label":e.locale==="zh"?"规划依据":"Plan inputs",children:[i.jsx(T,{name:"plan-input-context",css:M}),i.jsx("div",{className:t?"mpic-card":"mpic-history",children:t?i.jsx(L,{...e}):i.jsx(E,{...e})})]},e.contextId)}const M=`
.mpic{
 --pi-1:var(--mui-accent);--pi-2:rgba(0,96,226,.5);--pi-3:rgba(0,96,226,.26);--pi-4:rgba(166,81,240,.8);
 --pi-card:var(--mui-panel);--pi-ink:var(--mui-text);--pi-text:var(--mui-muted);--pi-icon:var(--mui-icon);--pi-muted:var(--mui-faint);
 --pi-wash:var(--mui-wash);--pi-focus:var(--mui-focus);--pi-red:var(--mui-red);--pi-alert:var(--mui-red-soft);
 --pi-shadow:var(--mui-shadow-card);
 --pi-ease:var(--mui-ease-out);
 container-type:inline-size;width:100%;max-width:360px;min-width:0;border-radius:10px;background:var(--pi-card);box-shadow:var(--pi-shadow);
 font:var(--mui-weight-regular) 13px/20px var(--mui-font);
 color:var(--pi-ink);text-align:left;letter-spacing:normal;-webkit-font-smoothing:antialiased
}
:where(.dark,[data-theme=dark]) .mpic{--pi-2:rgba(77,141,255,.7);--pi-3:rgba(77,141,255,.46);--pi-4:#b98af0;}
:where(.mpic) button{border:0;padding:0;margin:0;background:none;color:inherit;text-align:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mpic button:focus-visible{outline:2px solid var(--pi-focus);outline-offset:2px}
.mpic svg{display:block;flex:none}
.mpic ul{margin:0;padding:0;list-style:none}
.mpic-card{position:relative;padding:14px 16px 8px}
.mpic .mpic-list{margin-top:10px}
.mpic-part{margin:0 -8px;padding:0 8px;border-radius:6px;transition:background-color 120ms ease-out,opacity 220ms}
.mpic-part[data-hot]{background:var(--pi-wash)}
.mpic-part[data-dim]{opacity:.5}
.mpic-row{display:flex;align-items:center;gap:8px;min-height:32px}
.mpic-main{display:flex;align-items:center;gap:10px;flex:1;min-width:0;height:32px;border-radius:6px}
.mpic-swatch{flex:none;width:8px;height:8px;border-radius:2px}
.mpic-label{display:flex;align-items:center;gap:2px;flex:1;color:var(--pi-ink);white-space:nowrap}
.mpic-label,.mpic-label>span:first-child,.mpic-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
.mpic-value,.mpic-amount{flex:none;font-variant-numeric:tabular-nums}
.mpic-value{min-width:52px;text-align:right;color:var(--pi-text);transition:color 160ms}
.mpic-part[data-hot] .mpic-value{color:var(--pi-ink)}
.mpic-arrow,.mpic-remove{display:grid;flex:none;place-items:center;width:16px;height:16px;color:var(--pi-icon)}
.mpic-arrow svg{transition:transform 300ms var(--pi-ease)}
.mpic-arrow[data-open] svg{transform:rotate(180deg)}
.mpic-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 420ms var(--pi-ease),opacity 240ms}
.mpic-fold[data-open]{grid-template-rows:1fr;opacity:1;transition: grid-template-rows 420ms var(--pi-ease),opacity 320ms ease 80ms}
.mpic-file{transition-duration:240ms,180ms}
.mpic-clip{overflow:hidden;min-height:0}
.mpic .mpic-items{padding:0 0 6px 18px}
.mpic-item{display:flex;align-items:center;gap:8px;height:28px;margin-right:-4px;font-size:12px;line-height:16px}
.mpic-name{flex:1;white-space:nowrap;color:var(--pi-text)}
.mpic-amount,.mpic-empty{color:var(--pi-muted)}
.mpic-empty{font-size:12px;line-height:28px}
.mpic-remove{width:24px;height:24px;border-radius:6px;transition:background-color 160ms,color 160ms}
.mpic-remove:hover{background:var(--pi-alert);color:var(--pi-red)}
.mpic-history{padding:6px 16px}
.mpic-history .mpic-list{margin:2px 0 4px;padding:0 8px}
.mpic-history .mpic-toggle{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:32px;gap:8px;font-weight:var(--mui-weight-medium);overflow-wrap:anywhere;border-radius:6px}
.mpic-toggle:hover{color:var(--pi-text)}
.mpic-history .mpic-detail{margin:0;padding:2px 5px 10px 18px;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--pi-text);font-size:12px;line-height:18px;list-style-position:inside}
.mpic-detail li+li{margin-top:6px}
.mpic-detail b,.mpic-detail strong{color:var(--pi-ink);font-weight:var(--mui-weight-medium);margin-inline-end:6px}
.mpic-detail .mpic-link{color:var(--mui-blue);overflow-wrap:anywhere;max-width:100%;border-radius:2px}
.mpic-link:hover{text-decoration:underline}
.mpic-attachment>*{display:block}
.mpic-attachment>span{margin-top:1px}
@container(max-width:310px){.mpic-card{padding:12px 14px 6px}}
@media(pointer:coarse){.mpic-row{min-height:38px}.mpic-main,.mpic-toggle{height:38px}.mpic-item{height:34px}.mpic-remove{width:30px;height:30px}}
@media(prefers-reduced-motion:reduce){.mpic *{transition:none!important}}
`;export{q as P};
