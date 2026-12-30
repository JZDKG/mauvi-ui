import{r as o,a as X,u as J,j as r,m as x,C as W,n as Y,A as D,p as Z,b as ee,I as ie}from"./index-CnTrDJ9t.js";import"./react-DMLTzzU2.js";const re={placeholder:"Select model",searchPlaceholder:"Search models…",searchAria:"Search models",clearSearchAria:"Clear search",listboxAria:"Select model",groupSearchResults:"Search results",groupRecommended:"Recommended",groupAll:"All models",emptyModels:"No models available",noMatch:"No matching models",clearFilter:"Clear filter",foundAnnouncement:t=>`Found ${t} matching ${t===1?"model":"models"}`},te=[{id:"claude-sonnet",name:"Claude Sonnet",desc:"Balanced speed and code quality for everyday engineering",speed:"Balanced",price:"$3 / 1M",recommended:!0},{id:"claude-opus",name:"Claude Opus",desc:"Frontier reasoning for complex architecture and large refactors",speed:"Frontier",price:"$15 / 1M",recommended:!0},{id:"gpt-5",name:"GPT-5",desc:"Strong general reasoning with reliable tool calling",speed:"Balanced",price:"$1.25 / 1M"},{id:"gemini-flash",name:"Gemini Flash",desc:"Ultra-low latency for high-volume and lightweight tasks",speed:"Fast",price:"$0.30 / 1M"},{id:"deepseek",name:"DeepSeek",desc:"Cost-efficient coding and bilingual comprehension",speed:"Fast",price:"$0.27 / 1M"},{id:"qwen-local",name:"Qwen Local",desc:"Runs on-device — data stays local with zero marginal cost",speed:"Fast",price:"Free"}],w=[.22,1,.36,1];function q(t){if(!t)return"plain";const u=t.trim().toLowerCase();return t==="快速"||u==="fast"||u==="instant"||u==="turbo"?"fast":t==="最强"||u==="frontier"||u==="strong"||u==="best"||u==="max"?"strong":t==="均衡"||u==="balanced"||u==="standard"?"balanced":"plain"}function se({models:t=te,value:u,onChange:N,labels:z}){var I,T;const c=o.useMemo(()=>X(re,z),[z]),S=o.useRef(c);S.current=c;const s=J(),[l,b]=o.useState(!1),[f,M]=o.useState(""),[U,d]=o.useState(0),[B,K]=o.useState(u??((I=t.find(e=>e.recommended))==null?void 0:I.id)??((T=t[0])==null?void 0:T.id)??""),O=u??B,k=o.useRef(null),A=o.useRef(null),E=o.useRef(null),C=o.useRef(null),h=o.useId(),[H,j]=o.useState(""),v=o.useRef(null),a=t.find(e=>e.id===O)??(u===void 0?t.find(e=>e.recommended)??t[0]:void 0),y=o.useMemo(()=>[...t.filter(e=>e.recommended).map(e=>({model:e,group:c.groupRecommended})),...t.filter(e=>!e.recommended).map(e=>({model:e,group:c.groupAll}))],[t,c]),m=o.useMemo(()=>{const e=f.trim().toLowerCase();return e?t.filter(i=>i.name.toLowerCase().includes(e)||(i.desc??"").toLowerCase().includes(e)).map(i=>({model:i,group:c.groupSearchResults})):y},[t,f,y,c]),g=m.length===0?-1:Math.min(Math.max(U,0),m.length-1),$=e=>{if(M(""),e==="end"&&y.length>0)d(y.length-1);else if(e==="start")d(0);else{const i=y.findIndex(n=>n.model.id===(a==null?void 0:a.id));d(i>=0?i:0)}b(!0)};o.useEffect(()=>{if(!l)return;const e=requestAnimationFrame(()=>{var i;return(i=E.current)==null?void 0:i.focus()});return()=>cancelAnimationFrame(e)},[l]),o.useEffect(()=>{if(!l){j("");return}return v.current&&clearTimeout(v.current),v.current=setTimeout(()=>{t.length===0?j(S.current.emptyModels):f.trim()?j(S.current.foundAnnouncement(m.length)):j("")},180),()=>{v.current&&clearTimeout(v.current)}},[l,f,m.length,t.length]),o.useEffect(()=>{var e,i;!l||g<0||(i=(e=C.current)==null?void 0:e.querySelector(`[data-row="${g}"]`))==null||i.scrollIntoView({block:"nearest"})},[g,l]),o.useEffect(()=>{if(!l)return;const e=n=>{n.target instanceof Node&&k.current&&!k.current.contains(n.target)&&b(!1)},i=n=>{var p;n.defaultPrevented||n.isComposing||n.keyCode===229||n.key==="Escape"&&(n.preventDefault(),b(!1),(p=A.current)==null||p.focus())};return document.addEventListener("mousedown",e),document.addEventListener("keydown",i),()=>{document.removeEventListener("mousedown",e),document.removeEventListener("keydown",i)}},[l]);const L=()=>{var e;b(!1),(e=A.current)==null||e.focus()},F=e=>{u===void 0&&K(e),N==null||N(e),L()},R=()=>{var e;M(""),d(0),(e=E.current)==null||e.focus()},_=e=>{l||(e.key==="ArrowDown"?(e.preventDefault(),$()):e.key==="ArrowUp"&&(e.preventDefault(),$("end")))},G=e=>{if(!(e.nativeEvent.isComposing||e.keyCode===229))if(e.key==="ArrowDown"){if(e.preventDefault(),m.length===0)return;d(i=>Math.min(m.length-1,Math.max(0,i)+1))}else if(e.key==="ArrowUp"){if(e.preventDefault(),m.length===0)return;d(i=>Math.max(0,Math.min(m.length-1,i)-1))}else if(e.key==="Home")e.preventDefault(),m.length>0&&d(0);else if(e.key==="End")e.preventDefault(),m.length>0&&d(m.length-1);else if(e.key==="Enter"){e.preventDefault();const i=g>=0?m[g]:void 0;i&&F(i.model.id)}else e.key==="Escape"&&(e.preventDefault(),e.nativeEvent.stopPropagation(),f?R():L())},Q=o.useMemo(()=>{const e=[];return m.forEach((i,n)=>{const p=e[e.length-1];!p||p.group!==i.group?e.push({group:i.group,id:`${h}-grp-${e.length}`,items:[{row:i,index:n}]}):p.items.push({row:i,index:n})}),e},[m,h]),V=g>=0?`${h}-opt-${g}`:void 0;return r.jsxs(x.div,{className:"mui-anim mui-mp",ref:k,initial:s?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:s?{duration:0}:{duration:.2,ease:w},onBlur:e=>{var i;l&&e.relatedTarget instanceof Node&&!((i=k.current)!=null&&i.contains(e.relatedTarget))&&b(!1)},children:[r.jsx(W,{name:"ModelPicker",css:oe}),r.jsx("span",{className:"mui-mp-sr",role:"status","aria-live":"polite",children:H}),r.jsxs("button",{ref:A,type:"button",className:`mui-mp-trigger ${l?"open":""}`,"aria-haspopup":"listbox","aria-expanded":l,"aria-controls":l?h:void 0,onClick:()=>l?b(!1):$(),onKeyDown:_,children:[r.jsx("span",{className:"mui-mp-current",children:(a==null?void 0:a.name)??c.placeholder}),(a==null?void 0:a.speed)&&r.jsx("span",{className:`mui-mp-speed ${q(a.speed)}`,children:a.speed}),(a==null?void 0:a.price)&&r.jsx("span",{className:"mui-mp-trigger-price",children:a.price}),r.jsx(Y,{size:15,className:`mui-mp-chevron ${l?"open":""}`})]}),r.jsx(D,{children:l&&r.jsxs(x.div,{className:"mui-mp-panel",ref:C,initial:s?{opacity:0}:{opacity:0,y:-4,scale:.985},animate:{opacity:1,y:0,scale:1},exit:s?{opacity:0}:{opacity:0,y:-4,scale:.985},transition:s?{duration:.1}:{duration:.17,ease:w},style:{transformOrigin:"top left"},children:[r.jsxs("div",{className:"mui-mp-search",children:[r.jsx(Z,{size:14,className:"mui-mp-search-icon"}),r.jsx("input",{ref:E,role:"combobox","aria-label":c.searchAria,"aria-expanded":l,"aria-controls":h,"aria-autocomplete":"list","aria-activedescendant":V,className:"mui-mp-input",value:f,placeholder:c.searchPlaceholder,onChange:e=>{M(e.target.value),d(0)},onKeyDown:G}),r.jsx(D,{initial:!1,children:f.length>0&&r.jsx(x.button,{type:"button",className:"mui-mp-clear","aria-label":c.clearSearchAria,onClick:R,initial:s?{opacity:0}:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:s?{opacity:0}:{opacity:0,scale:.8},transition:s?{duration:.08}:{duration:.14,ease:w},children:r.jsx(ee,{size:13})},"clear")})]}),r.jsx(x.div,{id:h,className:"mui-mp-list",role:"listbox","aria-label":c.listboxAria,layoutScroll:!0,children:r.jsx(D,{mode:"wait",initial:!1,children:m.length===0?r.jsxs(x.div,{className:"mui-mp-empty",initial:s?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:s?{opacity:0}:{opacity:0,y:-4},transition:s?{duration:.08}:{duration:.15,ease:w},children:[r.jsx("span",{children:t.length===0?c.emptyModels:c.noMatch}),f.trim()&&r.jsx("button",{type:"button",className:"mui-mp-empty-reset",onClick:R,children:c.clearFilter})]},"empty"):r.jsx(x.div,{initial:s?!1:{opacity:.7},animate:{opacity:1},exit:s?{opacity:0}:{opacity:.7},transition:s?{duration:.08}:{duration:.14,ease:w},children:Q.map(e=>r.jsxs("div",{role:"group","aria-labelledby":e.id,children:[r.jsx("div",{id:e.id,className:"mui-mp-group",role:"presentation",children:e.group}),e.items.map(({row:i,index:n})=>{const p=i.model.id===(a==null?void 0:a.id),P=n===g;return r.jsxs("button",{id:`${h}-opt-${n}`,type:"button",tabIndex:-1,role:"option","aria-selected":p,"data-row":n,className:`mui-mp-row ${p?"selected":""} ${P?"highlight":""}`,onMouseEnter:()=>d(n),onClick:()=>F(i.model.id),children:[P&&!s&&r.jsx(x.span,{className:`mui-mp-row-hl ${p?"selected":""}`,layoutId:`${h}-hl`,"aria-hidden":"true",transition:{type:"spring",stiffness:520,damping:38}}),r.jsxs("span",{className:"mui-mp-row-content",children:[r.jsxs("span",{className:"mui-mp-row-main",children:[r.jsx("span",{className:"mui-mp-row-name",children:i.model.name}),i.model.desc&&r.jsx("span",{className:"mui-mp-row-desc",children:i.model.desc})]}),i.model.speed&&r.jsx("span",{className:`mui-mp-speed ${q(i.model.speed)}`,children:i.model.speed}),i.model.price&&r.jsx("span",{className:"mui-mp-row-price",children:i.model.price}),r.jsx("span",{className:"mui-mp-row-check","aria-hidden":"true",children:p&&r.jsx(x.span,{className:"mui-mp-check-icon",initial:s?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:s?{duration:0}:{type:"spring",stiffness:520,damping:28},children:r.jsx(ie,{size:15})})})]})]},`${i.group}-${i.model.id}`)})]},e.group))},f.trim()?"filtered":"grouped")})})]},"panel")})]})}const oe=`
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
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .15s ease-out;
}
.mui-mp-trigger:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-mp-trigger.open{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-mp-trigger:active{transform:scale(.97)}
.mui-mp-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-mp-current{font-weight:600}
.mui-mp-trigger-price{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-mp-chevron{color:var(--mui-muted);transition:transform .2s cubic-bezier(.22,1,.36,1)}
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
  transition:box-shadow .15s ease-out;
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
  transition:background-color .15s ease-out,color .15s ease-out,transform .15s ease-out;
}
.mui-mp-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-mp-clear:active{transform:scale(.97)}
.mui-mp-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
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
  transition:background-color .15s ease-out,transform .15s ease-out;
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
  transition:background-color .15s ease-out,border-color .15s ease-out,transform .15s ease-out;
}
.mui-mp-empty-reset:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-mp-empty-reset:active{transform:scale(.97)}
.mui-mp-empty-reset:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-mp-row.highlight{background:var(--mui-surface-2)}
  .mui-mp-row.selected.highlight{background:var(--mui-blue-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  .mui-mp-trigger,.mui-mp-clear,.mui-mp-row,.mui-mp-empty-reset,.mui-mp-chevron{transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out!important}
  .mui-mp-trigger:active,.mui-mp-clear:active,.mui-mp-row:active,.mui-mp-empty-reset:active{transform:none}
}
`;export{se as ModelPicker};
