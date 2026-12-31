import{r as a,a as J,u as W,j as r,m as x,b as N,C as Y,o as Z,A as C,q as ee,c as ie,I as re}from"./index-OufRr5Iu.js";import"./react-DMLTzzU2.js";const te={placeholder:"Select model",searchPlaceholder:"Search models…",searchAria:"Search models",clearSearchAria:"Clear search",listboxAria:"Select model",groupSearchResults:"Search results",groupRecommended:"Recommended",groupAll:"All models",emptyModels:"No models available",noMatch:"No matching models",clearFilter:"Clear filter",foundAnnouncement:t=>`Found ${t} matching ${t===1?"model":"models"}`},ae=[{id:"claude-sonnet",name:"Claude Sonnet",desc:"Balanced speed and code quality for everyday engineering",speed:"Balanced",price:"$3 / 1M",recommended:!0},{id:"claude-opus",name:"Claude Opus",desc:"Frontier reasoning for complex architecture and large refactors",speed:"Frontier",price:"$15 / 1M",recommended:!0},{id:"gpt-5",name:"GPT-5",desc:"Strong general reasoning with reliable tool calling",speed:"Balanced",price:"$1.25 / 1M"},{id:"gemini-flash",name:"Gemini Flash",desc:"Ultra-low latency for high-volume and lightweight tasks",speed:"Fast",price:"$0.30 / 1M"},{id:"deepseek",name:"DeepSeek",desc:"Cost-efficient coding and bilingual comprehension",speed:"Fast",price:"$0.27 / 1M"},{id:"qwen-local",name:"Qwen Local",desc:"Runs on-device — data stays local with zero marginal cost",speed:"Fast",price:"Free"}],w=N.ease.out;function U(t){if(!t)return"plain";const c=t.trim().toLowerCase();return t==="快速"||c==="fast"||c==="instant"||c==="turbo"?"fast":t==="最强"||c==="frontier"||c==="strong"||c==="best"||c==="max"?"strong":t==="均衡"||c==="balanced"||c==="standard"?"balanced":"plain"}function ue({models:t=ae,value:c,onChange:M,labels:z}){var T,P;const l=a.useMemo(()=>J(te,z),[z]),S=a.useRef(l);S.current=l;const s=W(),[u,v]=a.useState(!1),[f,A]=a.useState(""),[B,d]=a.useState(0),[K,O]=a.useState(c??((T=t.find(e=>e.recommended))==null?void 0:T.id)??((P=t[0])==null?void 0:P.id)??""),H=c??K,k=a.useRef(null),E=a.useRef(null),$=a.useRef(null),L=a.useRef(null),h=a.useId(),[_,j]=a.useState(""),b=a.useRef(null),o=t.find(e=>e.id===H)??(c===void 0?t.find(e=>e.recommended)??t[0]:void 0),y=a.useMemo(()=>[...t.filter(e=>e.recommended).map(e=>({model:e,group:l.groupRecommended})),...t.filter(e=>!e.recommended).map(e=>({model:e,group:l.groupAll}))],[t,l]),m=a.useMemo(()=>{const e=f.trim().toLowerCase();return e?t.filter(i=>i.name.toLowerCase().includes(e)||(i.desc??"").toLowerCase().includes(e)).map(i=>({model:i,group:l.groupSearchResults})):y},[t,f,y,l]),g=m.length===0?-1:Math.min(Math.max(B,0),m.length-1),R=e=>{if(A(""),e==="end"&&y.length>0)d(y.length-1);else if(e==="start")d(0);else{const i=y.findIndex(n=>n.model.id===(o==null?void 0:o.id));d(i>=0?i:0)}v(!0)};a.useEffect(()=>{if(!u)return;const e=requestAnimationFrame(()=>{var i;return(i=$.current)==null?void 0:i.focus()});return()=>cancelAnimationFrame(e)},[u]),a.useEffect(()=>{if(!u){j("");return}return b.current&&clearTimeout(b.current),b.current=setTimeout(()=>{t.length===0?j(S.current.emptyModels):f.trim()?j(S.current.foundAnnouncement(m.length)):j("")},180),()=>{b.current&&clearTimeout(b.current)}},[u,f,m.length,t.length]),a.useEffect(()=>{var e,i;!u||g<0||(i=(e=L.current)==null?void 0:e.querySelector(`[data-row="${g}"]`))==null||i.scrollIntoView({block:"nearest"})},[g,u]),a.useEffect(()=>{if(!u)return;const e=n=>{n.target instanceof Node&&k.current&&!k.current.contains(n.target)&&v(!1)},i=n=>{var p;n.defaultPrevented||n.isComposing||n.keyCode===229||n.key==="Escape"&&(n.preventDefault(),v(!1),(p=E.current)==null||p.focus())};return document.addEventListener("mousedown",e),document.addEventListener("keydown",i),()=>{document.removeEventListener("mousedown",e),document.removeEventListener("keydown",i)}},[u]);const F=()=>{var e;v(!1),(e=E.current)==null||e.focus()},I=e=>{c===void 0&&O(e),M==null||M(e),F()},D=()=>{var e;A(""),d(0),(e=$.current)==null||e.focus()},G=e=>{u||(e.key==="ArrowDown"?(e.preventDefault(),R()):e.key==="ArrowUp"&&(e.preventDefault(),R("end")))},Q=e=>{if(!(e.nativeEvent.isComposing||e.keyCode===229))if(e.key==="ArrowDown"){if(e.preventDefault(),m.length===0)return;d(i=>Math.min(m.length-1,Math.max(0,i)+1))}else if(e.key==="ArrowUp"){if(e.preventDefault(),m.length===0)return;d(i=>Math.max(0,Math.min(m.length-1,i)-1))}else if(e.key==="Home")e.preventDefault(),m.length>0&&d(0);else if(e.key==="End")e.preventDefault(),m.length>0&&d(m.length-1);else if(e.key==="Enter"){e.preventDefault();const i=g>=0?m[g]:void 0;i&&I(i.model.id)}else e.key==="Escape"&&(e.preventDefault(),e.nativeEvent.stopPropagation(),f?D():F())},V=a.useMemo(()=>{const e=[];return m.forEach((i,n)=>{const p=e[e.length-1];!p||p.group!==i.group?e.push({group:i.group,id:`${h}-grp-${e.length}`,items:[{row:i,index:n}]}):p.items.push({row:i,index:n})}),e},[m,h]),X=g>=0?`${h}-opt-${g}`:void 0;return r.jsxs(x.div,{className:"mui-anim mui-mp",ref:k,initial:s?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:s?{duration:0}:{duration:.2,ease:w},onBlur:e=>{var i;u&&e.relatedTarget instanceof Node&&!((i=k.current)!=null&&i.contains(e.relatedTarget))&&v(!1)},children:[r.jsx(Y,{name:"ModelPicker",css:oe}),r.jsx("span",{className:"mui-mp-sr",role:"status","aria-live":"polite",children:_}),r.jsxs("button",{ref:E,type:"button",className:`mui-mp-trigger ${u?"open":""}`,"aria-haspopup":"listbox","aria-expanded":u,"aria-controls":u?h:void 0,onClick:()=>u?v(!1):R(),onKeyDown:G,children:[r.jsx("span",{className:"mui-mp-current",children:(o==null?void 0:o.name)??l.placeholder}),(o==null?void 0:o.speed)&&r.jsx("span",{className:`mui-mp-speed ${U(o.speed)}`,children:o.speed}),(o==null?void 0:o.price)&&r.jsx("span",{className:"mui-mp-trigger-price",children:o.price}),r.jsx(Z,{size:15,className:`mui-mp-chevron ${u?"open":""}`})]}),r.jsx(C,{children:u&&r.jsxs(x.div,{className:"mui-mp-panel",ref:L,initial:s?{opacity:0}:{opacity:0,y:-4,scale:.985},animate:{opacity:1,y:0,scale:1},exit:s?{opacity:0}:{opacity:0,y:-4,scale:.985},transition:s?{duration:N.duration.instant}:{duration:.17,ease:w},style:{transformOrigin:"top left"},children:[r.jsxs("div",{className:"mui-mp-search",children:[r.jsx(ee,{size:14,className:"mui-mp-search-icon"}),r.jsx("input",{ref:$,role:"combobox","aria-label":l.searchAria,"aria-expanded":u,"aria-controls":h,"aria-autocomplete":"list","aria-activedescendant":X,className:"mui-mp-input",value:f,placeholder:l.searchPlaceholder,onChange:e=>{A(e.target.value),d(0)},onKeyDown:Q}),r.jsx(C,{initial:!1,children:f.length>0&&r.jsx(x.button,{type:"button",className:"mui-mp-clear","aria-label":l.clearSearchAria,onClick:D,initial:s?{opacity:0}:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:s?{opacity:0}:{opacity:0,scale:.8},transition:s?{duration:.08}:{duration:.14,ease:w},children:r.jsx(ie,{size:13})},"clear")})]}),r.jsx(x.div,{id:h,className:"mui-mp-list",role:"listbox","aria-label":l.listboxAria,layoutScroll:!0,children:r.jsx(C,{mode:"wait",initial:!1,children:m.length===0?r.jsxs(x.div,{className:"mui-mp-empty",initial:s?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:s?{opacity:0}:{opacity:0,y:-4},transition:s?{duration:.08}:{duration:.15,ease:w},children:[r.jsx("span",{children:t.length===0?l.emptyModels:l.noMatch}),f.trim()&&r.jsx("button",{type:"button",className:"mui-mp-empty-reset",onClick:D,children:l.clearFilter})]},"empty"):r.jsx(x.div,{initial:s?!1:{opacity:.7},animate:{opacity:1},exit:s?{opacity:0}:{opacity:.7},transition:s?{duration:.08}:{duration:.14,ease:w},children:V.map(e=>r.jsxs("div",{role:"group","aria-labelledby":e.id,children:[r.jsx("div",{id:e.id,className:"mui-mp-group",role:"presentation",children:e.group}),e.items.map(({row:i,index:n})=>{const p=i.model.id===(o==null?void 0:o.id),q=n===g;return r.jsxs("button",{id:`${h}-opt-${n}`,type:"button",tabIndex:-1,role:"option","aria-selected":p,"data-row":n,className:`mui-mp-row ${p?"selected":""} ${q?"highlight":""}`,onMouseEnter:()=>d(n),onClick:()=>I(i.model.id),children:[q&&!s&&r.jsx(x.span,{className:`mui-mp-row-hl ${p?"selected":""}`,layoutId:`${h}-hl`,"aria-hidden":"true",transition:N.spring.snappy}),r.jsxs("span",{className:"mui-mp-row-content",children:[r.jsxs("span",{className:"mui-mp-row-main",children:[r.jsx("span",{className:"mui-mp-row-name",children:i.model.name}),i.model.desc&&r.jsx("span",{className:"mui-mp-row-desc",children:i.model.desc})]}),i.model.speed&&r.jsx("span",{className:`mui-mp-speed ${U(i.model.speed)}`,children:i.model.speed}),i.model.price&&r.jsx("span",{className:"mui-mp-row-price",children:i.model.price}),r.jsx("span",{className:"mui-mp-row-check","aria-hidden":"true",children:p&&r.jsx(x.span,{className:"mui-mp-check-icon",initial:s?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:s?{duration:0}:N.spring.snappy,children:r.jsx(re,{size:15})})})]})]},`${i.group}-${i.model.id}`)})]},e.group))},f.trim()?"filtered":"grouped")})})]},"panel")})]})}const oe=`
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
`;export{ue as ModelPicker};
