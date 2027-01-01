import{r as o,a as te,u as ae,j as r,m as h,b as k,C as oe,o as ne,A as F,q as se,d as ue,c as me}from"./index-DAYXtmRh.js";import"./react-DMLTzzU2.js";const le={thinking:"Extended thinking",webSearch:"Web search",effort:"Effort",low:"Low",medium:"Medium",high:"High",placeholder:"Select model",searchPlaceholder:"Search models…",searchAria:"Search models",clearSearchAria:"Clear search",listboxAria:"Select model",groupSearchResults:"Search results",groupRecommended:"Recommended",groupAll:"All models",emptyModels:"No models available",noMatch:"No matching models",clearFilter:"Clear filter",foundAnnouncement:t=>`Found ${t} matching ${t===1?"model":"models"}`},ce=[{id:"claude-sonnet",name:"Claude Sonnet",desc:"Balanced speed and code quality for everyday engineering",speed:"Balanced",price:"$3 / 1M",recommended:!0},{id:"claude-opus",name:"Claude Opus",desc:"Frontier reasoning for complex architecture and large refactors",speed:"Frontier",price:"$15 / 1M",recommended:!0},{id:"gpt-5",name:"GPT-5",desc:"Strong general reasoning with reliable tool calling",speed:"Balanced",price:"$1.25 / 1M"},{id:"gemini-flash",name:"Gemini Flash",desc:"Ultra-low latency for high-volume and lightweight tasks",speed:"Fast",price:"$0.30 / 1M"},{id:"deepseek",name:"DeepSeek",desc:"Cost-efficient coding and bilingual comprehension",speed:"Fast",price:"$0.27 / 1M"},{id:"qwen-local",name:"Qwen Local",desc:"Runs on-device — data stays local with zero marginal cost",speed:"Fast",price:"Free"}],b=k.ease.out;function _(t){if(!t)return"plain";const c=t.trim().toLowerCase();return t==="快速"||c==="fast"||c==="instant"||c==="turbo"?"fast":t==="最强"||c==="frontier"||c==="strong"||c==="best"||c==="max"?"strong":t==="均衡"||c==="balanced"||c==="standard"?"balanced":"plain"}function he({models:t=ce,value:c,defaultValue:G,onChange:M,labels:I,thinking:S,onThinkingChange:E,effort:Q,onEffortChange:P,webSearch:T,onWebSearchChange:A}){var H,K;const a=o.useMemo(()=>te(le,I),[I]),$=o.useRef(a);$.current=a;const n=ae(),[m,v]=o.useState(!1),[f,R]=o.useState(""),[X,d]=o.useState(0),[V,J]=o.useState(c??G??((H=t.find(e=>e.recommended))==null?void 0:H.id)??((K=t[0])==null?void 0:K.id)??""),Y=c??V,j=o.useRef(null),D=o.useRef(null),z=o.useRef(null),q=o.useRef(null),g=o.useId(),[Z,N]=o.useState(""),y=o.useRef(null),s=t.find(e=>e.id===Y)??(c===void 0?t.find(e=>e.recommended)??t[0]:void 0),w=o.useMemo(()=>[...t.filter(e=>e.recommended).map(e=>({model:e,group:a.groupRecommended})),...t.filter(e=>!e.recommended).map(e=>({model:e,group:a.groupAll}))],[t,a]),l=o.useMemo(()=>{const e=f.trim().toLowerCase();return e?t.filter(i=>i.name.toLowerCase().includes(e)||(i.desc??"").toLowerCase().includes(e)).map(i=>({model:i,group:a.groupSearchResults})):w},[t,f,w,a]),x=l.length===0?-1:Math.min(Math.max(X,0),l.length-1),C=e=>{if(R(""),e==="end"&&w.length>0)d(w.length-1);else if(e==="start")d(0);else{const i=w.findIndex(u=>u.model.id===(s==null?void 0:s.id));d(i>=0?i:0)}v(!0)};o.useEffect(()=>{if(!m)return;const e=requestAnimationFrame(()=>{var i;return(i=z.current)==null?void 0:i.focus()});return()=>cancelAnimationFrame(e)},[m]),o.useEffect(()=>{if(!m){N("");return}return y.current&&clearTimeout(y.current),y.current=setTimeout(()=>{t.length===0?N($.current.emptyModels):f.trim()?N($.current.foundAnnouncement(l.length)):N("")},180),()=>{y.current&&clearTimeout(y.current)}},[m,f,l.length,t.length]),o.useEffect(()=>{var e,i;!m||x<0||(i=(e=q.current)==null?void 0:e.querySelector(`[data-row="${x}"]`))==null||i.scrollIntoView({block:"nearest"})},[x,m]),o.useEffect(()=>{if(!m)return;const e=u=>{u.target instanceof Node&&j.current&&!j.current.contains(u.target)&&v(!1)},i=u=>{var p;u.defaultPrevented||u.isComposing||u.keyCode===229||u.key==="Escape"&&(u.preventDefault(),v(!1),(p=D.current)==null||p.focus())};return document.addEventListener("mousedown",e),document.addEventListener("keydown",i),()=>{document.removeEventListener("mousedown",e),document.removeEventListener("keydown",i)}},[m]);const U=()=>{var e;v(!1),(e=D.current)==null||e.focus()},B=e=>{c===void 0&&J(e),M==null||M(e),U()},L=()=>{var e;R(""),d(0),(e=z.current)==null||e.focus()},W=e=>{m||(e.key==="ArrowDown"?(e.preventDefault(),C()):e.key==="ArrowUp"&&(e.preventDefault(),C("end")))},ee=e=>{if(!(e.nativeEvent.isComposing||e.keyCode===229))if(e.key==="ArrowDown"){if(e.preventDefault(),l.length===0)return;d(i=>Math.min(l.length-1,Math.max(0,i)+1))}else if(e.key==="ArrowUp"){if(e.preventDefault(),l.length===0)return;d(i=>Math.max(0,Math.min(l.length-1,i)-1))}else if(e.key==="Home")e.preventDefault(),l.length>0&&d(0);else if(e.key==="End")e.preventDefault(),l.length>0&&d(l.length-1);else if(e.key==="Enter"){e.preventDefault();const i=x>=0?l[x]:void 0;i&&B(i.model.id)}else e.key==="Escape"&&(e.preventDefault(),e.nativeEvent.stopPropagation(),f?L():U())},ie=o.useMemo(()=>{const e=[];return l.forEach((i,u)=>{const p=e[e.length-1];!p||p.group!==i.group?e.push({group:i.group,id:`${g}-grp-${e.length}`,items:[{row:i,index:u}]}):p.items.push({row:i,index:u})}),e},[l,g]),re=x>=0?`${g}-opt-${x}`:void 0;return r.jsxs(h.div,{className:"mui-anim mui-mp",ref:j,initial:n?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:n?{duration:0}:{duration:.2,ease:b},onBlur:e=>{var i;m&&e.relatedTarget instanceof Node&&!((i=j.current)!=null&&i.contains(e.relatedTarget))&&v(!1)},children:[r.jsx(oe,{name:"ModelPicker",css:pe}),r.jsx("span",{className:"mui-mp-sr",role:"status","aria-live":"polite",children:Z}),r.jsxs("button",{ref:D,type:"button",className:`mui-mp-trigger ${m?"open":""}`,"aria-haspopup":"listbox","aria-expanded":m,"aria-controls":m?g:void 0,onClick:()=>m?v(!1):C(),onKeyDown:W,children:[r.jsx("span",{className:"mui-mp-current",children:(s==null?void 0:s.name)??a.placeholder}),(s==null?void 0:s.speed)&&r.jsx("span",{className:`mui-mp-speed ${_(s.speed)}`,children:s.speed}),(s==null?void 0:s.price)&&r.jsx("span",{className:"mui-mp-trigger-price",children:s.price}),r.jsx(ne,{size:15,className:`mui-mp-chevron ${m?"open":""}`})]}),r.jsx(F,{children:m&&r.jsxs(h.div,{className:"mui-mp-panel",ref:q,initial:n?{opacity:0}:{opacity:0,y:-4,scale:.985},animate:{opacity:1,y:0,scale:1},exit:n?{opacity:0}:{opacity:0,y:-4,scale:.985},transition:n?{duration:k.duration.instant}:{duration:.17,ease:b},style:{transformOrigin:"top left"},children:[r.jsxs("div",{className:"mui-mp-search",children:[r.jsx(se,{size:14,className:"mui-mp-search-icon"}),r.jsx("input",{ref:z,role:"combobox","aria-label":a.searchAria,"aria-expanded":m,"aria-controls":g,"aria-autocomplete":"list","aria-activedescendant":re,className:"mui-mp-input",value:f,placeholder:a.searchPlaceholder,onChange:e=>{R(e.target.value),d(0)},onKeyDown:ee}),r.jsx(F,{initial:!1,children:f.length>0&&r.jsx(h.button,{type:"button",className:"mui-mp-clear","aria-label":a.clearSearchAria,onClick:L,initial:n?{opacity:0}:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:n?{opacity:0}:{opacity:0,scale:.8},transition:n?{duration:.08}:{duration:.14,ease:b},children:r.jsx(ue,{size:13})},"clear")})]}),r.jsx(h.div,{id:g,className:"mui-mp-list",role:"listbox","aria-label":a.listboxAria,layoutScroll:!0,children:r.jsx(F,{mode:"wait",initial:!1,children:l.length===0?r.jsxs(h.div,{className:"mui-mp-empty",initial:n?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:n?{opacity:0}:{opacity:0,y:-4},transition:n?{duration:.08}:{duration:.15,ease:b},children:[r.jsx("span",{children:t.length===0?a.emptyModels:a.noMatch}),f.trim()&&r.jsx("button",{type:"button",className:"mui-mp-empty-reset",onClick:L,children:a.clearFilter})]},"empty"):r.jsx(h.div,{initial:n?!1:{opacity:.7},animate:{opacity:1},exit:n?{opacity:0}:{opacity:.7},transition:n?{duration:.08}:{duration:.14,ease:b},children:ie.map(e=>r.jsxs("div",{role:"group","aria-labelledby":e.id,children:[r.jsx("div",{id:e.id,className:"mui-mp-group",role:"presentation",children:e.group}),e.items.map(({row:i,index:u})=>{const p=i.model.id===(s==null?void 0:s.id),O=u===x;return r.jsxs("button",{id:`${g}-opt-${u}`,type:"button",tabIndex:-1,role:"option","aria-selected":p,"data-row":u,className:`mui-mp-row ${p?"selected":""} ${O?"highlight":""}`,onMouseEnter:()=>d(u),onClick:()=>B(i.model.id),children:[O&&!n&&r.jsx(h.span,{className:`mui-mp-row-hl ${p?"selected":""}`,layoutId:`${g}-hl`,"aria-hidden":"true",transition:k.spring.snappy}),r.jsxs("span",{className:"mui-mp-row-content",children:[r.jsxs("span",{className:"mui-mp-row-main",children:[r.jsx("span",{className:"mui-mp-row-name",children:i.model.name}),i.model.desc&&r.jsx("span",{className:"mui-mp-row-desc",children:i.model.desc})]}),i.model.speed&&r.jsx("span",{className:`mui-mp-speed ${_(i.model.speed)}`,children:i.model.speed}),i.model.price&&r.jsx("span",{className:"mui-mp-row-price",children:i.model.price}),r.jsx("span",{className:"mui-mp-row-check","aria-hidden":"true",children:p&&r.jsx(h.span,{className:"mui-mp-check-icon",initial:n?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:n?{duration:0}:k.spring.snappy,children:r.jsx(me,{size:15})})})]})]},`${i.group}-${i.model.id}`)})]},e.group))},f.trim()?"filtered":"grouped")})}),(E||A)&&r.jsxs("div",{className:"mui-mp-settings",children:[E&&r.jsxs("button",{type:"button",role:"switch","aria-checked":!!S,onClick:()=>E(!S),children:[a.thinking,r.jsx("span",{"aria-hidden":"true"})]}),S&&P&&r.jsxs(h.div,{role:"group","aria-label":a.effort,className:"mui-mp-effort",initial:n?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},transition:{duration:n?0:k.duration.base,ease:b},children:[r.jsx("span",{children:a.effort}),["low","medium","high"].map(e=>r.jsx("button",{type:"button","aria-pressed":(Q??"medium")===e,onClick:()=>P(e),children:a[e]},e))]}),A&&r.jsxs("button",{type:"button",role:"switch","aria-checked":!!T,onClick:()=>A(!T),children:[a.webSearch,r.jsx("span",{"aria-hidden":"true"})]})]})]},"panel")})]})}const pe=`
.mui-mp,.mui-mp *{box-sizing:border-box}
.mui-mp{position:relative;display:inline-block;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-mp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-mp-trigger{
  display:inline-flex;
  align-items:center;
  gap:8px;
  min-height:36px;
  padding:6px 11px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-trigger:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-mp-trigger.open{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-mp-trigger:active{transform:scale(.97)}
.mui-mp-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-mp-current{font-weight:600}
.mui-mp-trigger-price{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-mp-chevron{color:var(--mui-muted);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-mp-chevron.open{transform:rotate(180deg)}
.mui-mp-speed{flex:none;padding:0 6px;border-radius:99px;font-size:11px;font-weight:600;line-height:18px;white-space:nowrap}
.mui-mp-speed.fast{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mp-speed.balanced{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mp-speed.strong{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-mp-speed.plain{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-mp-panel{
  position:absolute;
  top:calc(100% + 6px);
  left:0;
  z-index:50;
  width:min(368px,92vw);
  border:1px solid var(--mui-border);
  border-radius:14px;
  background:var(--mui-panel);
  box-shadow:0 12px 32px rgba(0,0,0,.1),var(--mui-shadow);
  overflow:hidden;
}
[data-theme="dark"] .mui-mp-panel{box-shadow:0 14px 36px rgba(0,0,0,.45),var(--mui-shadow)}
.mui-mp-search{
  display:flex;
  align-items:center;
  gap:8px;
  padding:9px 10px 9px 12px;
  border-bottom:1px solid var(--mui-border);
  transition:box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-search:focus-within{box-shadow:inset 0 -2px 0 var(--mui-blue)}
@media (forced-colors: active){.mui-mp-search:focus-within{outline:2px solid Highlight;outline-offset:-2px}}
.mui-mp-search-icon{color:var(--mui-faint);flex:none}
.mui-mp-input{flex:1;min-width:0;border:0;outline:none;background:none;color:var(--mui-text);font:inherit;font-size:13.5px}
.mui-mp-input::placeholder{color:var(--mui-faint)}
.mui-mp-clear{
  flex:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:24px;
  min-height:24px;
  padding:0;
  border:0;
  border-radius:6px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-mp-clear:active{transform:scale(.97)}
.mui-mp-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-mp-settings{padding:6px 10px;border-top:1px solid var(--mui-border)}
.mui-mp-settings button{border:none;border-radius:7px;background:transparent;cursor:pointer;color:inherit;font:inherit;min-height:32px}
.mui-mp-settings button:focus-visible{outline:2px solid var(--mui-blue)}
.mui-mp-settings [role=switch]{display:flex;justify-content:space-between;align-items:center;width:100%}
.mui-mp-settings [role=switch] span{display:block;width:28px;height:16px;border-radius:99px;padding:2px;background:var(--mui-faint)}
.mui-mp-settings [role=switch] span::before{content:"";display:block;width:12px;height:12px;border-radius:50%;background:var(--mui-panel);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-mp-settings [aria-checked=true] span{background:var(--mui-blue)}
.mui-mp-settings [aria-checked=true] span::before{transform:translateX(12px)}
.mui-mp-effort{display:flex;align-items:center;flex-wrap:wrap;gap:2px;padding-inline:6px;overflow:hidden;font-size:12px;color:var(--mui-muted)}
.mui-mp-effort span{margin-right:auto}
.mui-mp-effort button[aria-pressed=true]{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mp-list{
  position:relative;
  max-height:320px;
  overflow-y:auto;
  padding:6px;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-mp-list::-webkit-scrollbar{width:6px}
.mui-mp-list::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-mp-group{
  padding:7px 8px 4px;
  font-size:11px;
  font-weight:600;
  letter-spacing:.05em;
  color:var(--mui-muted);
}
.mui-mp-row{
  position:relative;
  isolation:isolate;
  display:block;
  width:100%;
  padding:8px;
  border:0;
  border-radius:8px;
  background:none;
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  text-align:left;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-row:active{transform:scale(.985)}
.mui-mp-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-mp-row.selected{background:var(--mui-blue-soft)}
.mui-mp-row-hl{
  position:absolute;
  inset:0;
  z-index:0;
  border-radius:8px;
  background:var(--mui-surface-2);
  pointer-events:none;
}
.mui-mp-row-hl.selected{
  background:var(--mui-blue-soft);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent);
}
.mui-mp-row-content{
  position:relative;
  z-index:1;
  display:flex;
  align-items:center;
  gap:8px;
}
.mui-mp-row-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-mp-row-name{font-weight:550;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-desc{font-size:12px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-price{flex:none;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-mp-row-check{flex:none;width:16px;display:inline-flex;justify-content:center;color:var(--mui-blue)}
.mui-mp-check-icon{display:inline-flex}
.mui-mp-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  padding:22px 12px;
  text-align:center;
  font-size:13px;
  color:var(--mui-muted);
}
.mui-mp-empty-reset{
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  font-size:12px;
  font-weight:500;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-empty-reset:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-mp-empty-reset:active{transform:scale(.97)}
.mui-mp-empty-reset:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-mp-row.highlight{background:var(--mui-surface-2)}
  .mui-mp-row.selected.highlight{background:var(--mui-blue-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  .mui-mp-trigger,.mui-mp-clear,.mui-mp-row,.mui-mp-empty-reset,.mui-mp-chevron{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-mp-trigger:active,.mui-mp-clear:active,.mui-mp-row:active,.mui-mp-empty-reset:active{transform:none}
}
`;export{he as ModelPicker};
