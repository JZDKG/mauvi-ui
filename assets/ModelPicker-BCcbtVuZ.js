import{r as a,j as e,u as he,C as De,a as ze,m as X,b as le,o as Ie,A as fe,t as qe,d as He,c as Oe}from"./index-DfLb0BEp.js";import{E as Be,M as Re}from"./effort-control-CHNdO3lB.js";import"./react-XC8JrA8A.js";const Me=e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M5.3 10.6h3.4M5.8 12.3h2.4M7 1.7a3.9 3.9 0 0 0-2.3 7c.4.3.6.7.6 1.1v.1h3.4v-.1c0-.4.2-.8.6-1.1A3.9 3.9 0 0 0 7 1.7Z",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),Ue=e.jsx("svg",{className:"mmp__chevron",width:"14",height:"14",viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"m3 4.5 3 3 3-3",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),Ke=e.jsx("svg",{className:"mmp__check",width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"m3.4 7.3 2.4 2.4 4.8-5.2",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round"})}),We=e.jsx("svg",{viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M6 1.5 7.1 4.9 10.5 6 7.1 7.1 6 10.5 4.9 7.1 1.5 6 4.9 4.9Z",fill:"currentColor"})}),Ve=e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:[e.jsx("circle",{cx:"7",cy:"7",r:"5.3",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"}),e.jsx("path",{d:"M1.9 7h10.2M7 1.7c1.4 1.5 2 3.3 2 5.3s-.6 3.8-2 5.3c-1.4-1.5-2-3.3-2-5.3s.6-3.8 2-5.3Z",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})]}),Qe=[{id:"opus",name:"Opus 5.5",desc:"Hardest problems",ratings:{speed:2,quality:5,cost:5},latencyMs:2100,pricePerM:25},{id:"sonnet",name:"Sonnet 5.5",desc:"Everyday work",ratings:{speed:4,quality:4,cost:3},latencyMs:900,pricePerM:15},{id:"haiku",name:"Haiku 5.5",desc:"Quick and light",ratings:{speed:5,quality:3,cost:1},latencyMs:400,pricePerM:4},{id:"auto",name:"Auto",desc:"Picks per message",icon:We}];function ce(t,s,c){const[h,j]=a.useState(s);return[t??h,_=>{t===void 0&&j(_),c==null||c(_)}]}function Te({token:t,children:s}){const c=he(),h=a.useRef({token:t,children:s}),[j,_]=a.useState(null);return a.useLayoutEffect(()=>{h.current.token!==t&&!c&&_(h.current.children),h.current={token:t,children:s}}),a.useEffect(()=>{if(!j)return;const P=window.setTimeout(()=>_(null),260);return()=>clearTimeout(P)},[j,t]),e.jsxs("span",{className:"mmp__swap",children:[j&&e.jsx("span",{className:"mmp__swap-item","data-out":"","aria-hidden":!0,children:j}),e.jsx("span",{className:"mmp__swap-item",dir:"auto",children:s},t)]})}function Ee(t){const s=he(),[c,h]=a.useState(t),j=a.useRef(t);return a.useLayoutEffect(()=>{const _=j.current;if(s||_===t){j.current=t,h(t);return}const P=performance.now();let z;function $(D){const M=Math.min(1,Math.max(0,(D-P)/560));j.current=_+(t-_)*(1-(1-M)**4),h(j.current),M<1&&(z=requestAnimationFrame($))}return z=requestAnimationFrame($),()=>cancelAnimationFrame(z)},[t,s]),s?t:c}function Ge({model:t,webHint:s,multiplier:c,open:h}){const j=((t==null?void 0:t.latencyMs)??0)*c/1e3,_=(t==null?void 0:t.pricePerM)??0,P=Ee(j),z=Ee(_),$=(t==null?void 0:t.latencyMs)!==void 0&&(t==null?void 0:t.pricePerM)!==void 0,D=s||($?"":(t==null?void 0:t.desc)||(t==null?void 0:t.name)||""),M=s||(t?t.name+": "+(D||"about "+(Math.round(j*10)/10).toFixed(1)+"s to the first token, $"+_+" per million tokens"):"");return e.jsxs("div",{className:"mmp__foot",children:[e.jsx("span",{className:"mmp__caption","aria-hidden":!0,children:e.jsx(Te,{token:D||"metrics",children:D||e.jsxs(e.Fragment,{children:[e.jsxs("span",{children:["~",e.jsxs("b",{children:[P.toFixed(1),"s"]})," first token"]}),e.jsx("span",{className:"mmp__dot",children:" · "}),e.jsxs("span",{children:[e.jsx("b",{children:"$"+Math.round(z)})," / M tokens"]})]})})}),e.jsxs("span",{className:"mmp__keys","aria-hidden":!0,children:[e.jsx("kbd",{children:"↑↓"}),e.jsx("kbd",{children:"↵"})]}),e.jsx("span",{className:"mmp__sr","aria-live":"polite",children:h?M:""})]})}function Ze({ratings:t}){return t?e.jsx("span",{className:"mmp__bars","aria-hidden":!0,children:[t.speed,t.quality,t.cost].map((s,c)=>e.jsx("span",{className:"mmp__meter",style:{"--c":c},children:[0,1,2,3,4].map(h=>e.jsx("span",{className:"mmp__seg","data-on":h<s?"":void 0,style:{"--s":h}},h))},c))}):e.jsx("span",{"aria-hidden":!0,className:"mmp__varies",children:"Varies"})}function Se({model:t}){return e.jsx("span",{className:"mmp__glyph","aria-hidden":!0,children:(t==null?void 0:t.icon)??(t==null?void 0:t.name.charAt(0).toUpperCase())})}function Xe(t){var Y;const{models:s=Qe,labels:c,disabled:h,align:j="start",side:_="bottom"}=t,[P,z]=ce(t.open,t.defaultOpen??!1,t.onOpenChange),[$,D]=ce(t.value,t.defaultValue??((Y=s.find(n=>!n.disabled))==null?void 0:Y.id)??"",t.onChange),[M,u]=ce(t.thinking,t.defaultThinking??!1,t.onThinkingChange),[U,p]=ce(t.webSearch,t.defaultWebSearch??!1,t.onWebSearchChange),[b,K]=ce(t.effort,t.defaultEffort??"medium",t.onEffortChange),R=a.useId(),Q=a.useRef(null),k=a.useRef(null),N=a.useRef(null),S=s.find(n=>n.id===$)??s.find(n=>!n.disabled),[ae,f]=a.useState(S==null?void 0:S.id),[I,q]=a.useState(!1),[O,W]=a.useState(!1),g=s.find(n=>n.id===ae&&!n.disabled)??S,L=I?g:S,v=P&&!h,B=n=>R+"-opt-"+n,x=a.useRef(!1);function F(n=!0){var l;z(!1),W(!1),n&&((l=k.current)==null||l.focus({preventScroll:!0}))}function w(){f(S==null?void 0:S.id),q(!1),x.current=!0,z(!0)}a.useLayoutEffect(()=>{if(v&&x.current&&(x.current=!1,requestAnimationFrame(()=>{var n;return(n=N.current)==null?void 0:n.focus({preventScroll:!0})})),v&&g){const n=N.current,l=n.children[s.indexOf(g)];l&&l.offsetTop<n.scrollTop?n.scrollTop=l.offsetTop:l&&l.offsetTop+l.offsetHeight>n.scrollTop+n.clientHeight&&(n.scrollTop=l.offsetTop+l.offsetHeight-n.clientHeight)}},[v,g,s]),a.useEffect(()=>{if(!v)return;const n=E=>{var C;(C=Q.current)!=null&&C.contains(E.target)||F(!1)},l=E=>{E.key==="Escape"&&!E.defaultPrevented&&(E.preventDefault(),F())};return document.addEventListener("pointerdown",n),document.addEventListener("keydown",l),()=>{document.removeEventListener("pointerdown",n),document.removeEventListener("keydown",l)}});function A(n){!n||n.disabled||(D(n.id),f(n.id),q(!1),F())}function V(n){if(n.key==="Enter"||n.key===" "){n.preventDefault(),A(g);return}const l=s.filter(J=>!J.disabled);if(!l.length||!["Home","End","ArrowDown","ArrowUp"].includes(n.key))return;n.preventDefault();const E=g?l.indexOf(g):0,C=n.key==="Home"?0:n.key==="End"?l.length-1:(E+(n.key==="ArrowDown"?1:-1)+l.length)%l.length;f(l[C].id),q(!0)}const G=(S==null?void 0:S.name)??(c==null?void 0:c.placeholder)??"Select model";return e.jsxs("div",{className:"mmp","data-align":j,"data-side":_,"data-open":v?"":void 0,ref:Q,children:[e.jsxs("button",{ref:k,type:"button",disabled:h,className:"mmp__trigger","aria-haspopup":"dialog","aria-expanded":v,"aria-controls":R,"aria-label":"Model: "+G+(M?", extended thinking":""),onClick:()=>v?F():w(),onKeyDown:n=>{var l;n.key==="ArrowDown"&&(n.preventDefault(),v?(l=N.current)==null||l.focus():w())},children:[e.jsx(Se,{model:S}),e.jsx("span",{className:"mmp__name",title:G,children:e.jsx(Te,{token:G,children:G})}),e.jsx("span",{className:"mmp__flag","aria-hidden":!0,"data-on":M?"":void 0,children:e.jsx("span",{children:Me})}),Ue]}),e.jsxs("div",{id:R,className:"mmp__pop",role:"dialog","aria-label":"Model settings",inert:!v,children:[e.jsxs("div",{className:"mmp__card",children:[e.jsxs("div",{className:"mmp__head","aria-hidden":!0,children:[e.jsx("span",{children:"Model"}),e.jsxs("span",{className:"mmp__cols",children:[e.jsx("span",{children:"Speed"}),e.jsx("span",{children:"Quality"}),e.jsx("span",{children:"Cost"})]})]}),e.jsxs("div",{ref:N,className:"mmp__list",role:"listbox","aria-label":(c==null?void 0:c.listboxAria)??"Model",tabIndex:0,"aria-activedescendant":v&&g?B(s.indexOf(g)):void 0,"data-pointing":I?"":void 0,onKeyDown:V,onPointerLeave:()=>q(!1),children:[s.map((n,l)=>{const E=n.ratings,C=n.name+(n.desc?", "+n.desc:"")+(E?". Speed "+E.speed+", quality "+E.quality+", cost "+E.cost+" of 5":"");return e.jsxs("div",{role:"option","aria-selected":S===n,"aria-disabled":n.disabled||void 0,id:B(l),"aria-label":C,className:"mmp__option","data-active":g===n?"":void 0,"data-lit":L===n?"":void 0,onPointerMove:()=>{n.disabled||(f(n.id),q(!0))},onClick:()=>A(n),children:[e.jsx(Se,{model:n}),e.jsxs("span",{className:"mmp__text",children:[e.jsxs("span",{className:"mmp__title",children:[e.jsx("span",{className:"mmp__title-name",dir:"auto",title:n.name,children:n.name}),n===S&&Ke]}),n.desc&&e.jsx("span",{className:"mmp__desc",dir:"auto",title:n.desc,children:n.desc})]}),e.jsx(Ze,{ratings:E})]},n.id)}),!s.length&&e.jsx("div",{className:"mmp__empty",children:(c==null?void 0:c.emptyModels)??"No models available"})]}),e.jsxs("div",{className:"mmp__settings",children:[e.jsxs("button",{type:"button",role:"switch","aria-checked":M,className:"mmp__toggle",onClick:()=>u(!M),children:[e.jsx("span",{className:"mmp__toggle-icon",children:Me}),e.jsx("span",{className:"mmp__toggle-label",children:(c==null?void 0:c.thinking)??"Extended thinking"}),e.jsx("span",{className:"mmp__switch","aria-hidden":!0})]}),e.jsx("div",{className:"mmp__fold","data-open":M?"":void 0,inert:!M,children:e.jsx("div",{className:"mmp__clip",children:e.jsx(Be,{value:b,labels:{title:c==null?void 0:c.effort},levels:["low","medium","high"].map(n=>({id:n,label:(c==null?void 0:c[n])??n[0].toUpperCase()+n.slice(1)})),onChange:n=>K(n)})})}),e.jsxs("button",{type:"button",role:"switch","aria-checked":U,className:"mmp__toggle",onClick:()=>p(!U),onPointerEnter:()=>W(!0),onPointerLeave:()=>W(!1),children:[e.jsx("span",{className:"mmp__toggle-icon",children:Ve}),e.jsx("span",{className:"mmp__toggle-label",children:(c==null?void 0:c.webSearch)??"Web search"}),e.jsx("span",{className:"mmp__switch","aria-hidden":!0})]})]})]}),e.jsx(Ge,{open:!!v,model:L,multiplier:M?{low:1.6,medium:2.5,high:4}[b]:1,webHint:O?U?"Looks things up on the web when it helps":"Answers from what it already knows":""})]})]})}const $e=["low","medium","high","xhigh"];function Le(t){var s;return(s=t==null?void 0:t.reasoningEfforts)!=null&&s.length?t.reasoningEfforts:$e}const Ce={"":["Default","默认"],none:["None","无"],minimal:["Minimal","极低"],low:["Low","低"],medium:["Medium","中"],high:["High","高"],xhigh:["Max","Max"],max:["Maximum","最大"],ultra:["Ultra","极限"]};function de(t){var s;return((s=t.name)==null?void 0:s.trim())||t.id}function ct({model:t,defaultModel:s,reasoningEffort:c,maxStepsInput:h,onModelChange:j,onEffortChange:_,onMaxStepsChange:P,catalog:z,loadCatalog:$,setupWaiting:D,catalogReady:M=!0,disabled:u,onSetup:U,revision:p,locale:b="en",side:K="bottom",align:R="start"}){var _e,Ne;const Q=b==="zh",k=(i,d)=>Q?d:i,N=i=>Object.hasOwn(Ce,i)?Ce[i][Q?1:0]:i,[S,ae]=a.useState(!1),[f,I]=a.useState("root"),[q,O]=a.useState(""),[W,g]=a.useState(0),L=S&&!u,v=a.useId(),B=a.useRef(null),x=a.useRef(null),F=a.useRef(null),w=a.useRef("models"),[A,V]=a.useState(),[G,Y]=a.useState(0),n=M&&!D,l=(A==null?void 0:A.revision)===p?A:void 0,E=!!(l!=null&&l.failed)&&!z,C=n?z??(l==null?void 0:l.data):void 0,J=!D&&(!M||!C&&!!$&&!E),se=a.useRef($);a.useLayoutEffect(()=>{se.current=$},[$]),a.useEffect(()=>{if(n||V(void 0),!n||!J||!L||!se.current)return;const i=new AbortController,{signal:d}=i;async function m(){try{const pe=await se.current(d);d.aborted||V({data:pe,revision:p})}catch{d.aborted||V({failed:!0,revision:p})}}return m(),()=>i.abort()},[n,J,L,G,p]);const ee=(C==null?void 0:C.models)??[],r=(s==null?void 0:s.trim())||(C==null?void 0:C.defaultModel)||"",o=t||r,y=ee.find(i=>i.id===o),T=y?de(y):o||k("Default model","默认模型"),te=Le(y),ie=te.includes(c)?c:"",re=new Map,xe=q.trim().toLowerCase();for(const i of ee){if(![i.id,i.name,i.group].some(m=>m==null?void 0:m.toLowerCase().includes(xe)))continue;const d=((_e=i.group)==null?void 0:_e.trim())||k("Other models","其他模型");re.has(d)||re.set(d,[]),re.get(d).push(i)}const Fe=ee.some(i=>!!i.group),H=f==="models"?[...!xe&&C?[{id:"",name:k("Use system default","跟随系统默认")}]:[],...Array.from(re.values()).flat()]:Array.from(new Set(["",...te,...$e]),i=>({id:i,name:N(i),disabled:!!i&&!te.includes(i)})),ge=f==="models"?t:ie,Z=H[W]&&!H[W].disabled?W:H.findIndex(i=>!i.disabled);function ne(i=!0){var d;ae(!1),O(""),I("root"),w.current="models",i&&((d=x.current)==null||d.focus())}a.useEffect(()=>{if(!L)return;const i=d=>{var m;(m=B.current)!=null&&m.contains(d.target)||ne(!1)};return document.addEventListener("pointerdown",i),()=>document.removeEventListener("pointerdown",i)},[L]),a.useEffect(()=>{u&&ne(!1)},[u]),a.useLayoutEffect(()=>{var d,m;if(!L)return;const i=f==="root"?'[data-view="'+w.current+'"]':f==="models"?"input":"[role=listbox]";(m=(d=F.current)==null?void 0:d.querySelector(i))==null||m.focus({preventScroll:!0})},[L,f]),a.useLayoutEffect(()=>{var i;L&&f!=="root"&&Z>=0&&((i=document.getElementById(v+"-opt-"+Z))==null||i.scrollIntoView({block:"nearest"}))},[L,f,Z]);function ve(i){w.current=i,O(""),I(i),g(Math.max(0,(i==="models"?[{id:""},...Array.from(re.values()).flat()]:[{id:""},...te.map(d=>({id:d}))]).findIndex(d=>d.id===(i==="models"?t:ie))))}function be(i){if(!(i.disabled||u)){if(f==="models"){const d=ee.find(m=>m.id===(i.id||r));j(i.id,Le(d).includes(ie)?ie:"")}else _(i.id);ne()}}function Pe(i){if(!L||i.nativeEvent.isComposing)return;if(i.key==="Escape"){i.preventDefault(),i.stopPropagation(),f==="root"?ne():(O(""),I("root"));return}if(f==="root"||Z<0||!i.target.matches("input,[role=listbox]"))return;if(i.key==="Enter"||i.key===" "&&f==="efforts"){i.preventDefault(),be(H[Z]);return}if(!["ArrowDown","ArrowUp","Home","End"].includes(i.key))return;i.preventDefault();const d=["ArrowDown","Home"].includes(i.key)?1:-1;let m=i.key==="Home"?-1:i.key==="End"?H.length:Z;do m=(m+d+H.length)%H.length;while(H[m].disabled);g(m)}const we=k("Model","模型"),ye=k("Reasoning effort","推理等级"),je=Z<0?void 0:v+"-opt-"+Z,ke=f==="models"?we:ye;function me(i,d){const m=i.id===""?r:i.name&&i.name!==i.id?i.id:"";return e.jsxs("div",{className:"mmp__option",role:"option",id:v+"-opt-"+d,"aria-selected":ge===i.id,"aria-disabled":i.disabled||void 0,"data-active":Z===d?"":void 0,onPointerMove:()=>{i.disabled||g(d)},onMouseDown:pe=>pe.preventDefault(),onClick:()=>be(i),children:[f==="models"&&e.jsx("span",{className:"mmp__glyph","aria-hidden":!0,children:de(i).slice(0,1)}),e.jsxs("span",{className:"mmp__text",children:[e.jsx("span",{className:"mmp__title-name",title:de(i),children:de(i)}),f==="models"&&m&&e.jsx("span",{className:"mmp__desc",title:m,children:m})]}),ge===i.id&&e.jsx("span",{"aria-hidden":!0,className:"mc-selected",children:"✓"})]},i.id)}return e.jsxs(e.Fragment,{children:[e.jsx(Re,{}),e.jsx(De,{name:"ModelCatalog",css:et}),e.jsxs("div",{className:"mmp mc",ref:B,"data-open":L?"":void 0,"data-side":K,"data-align":R,onKeyDown:Pe,onBlur:i=>{i.relatedTarget&&!i.currentTarget.contains(i.relatedTarget)&&ne(!1)},children:[e.jsxs("button",{type:"button",ref:x,className:"mmp__trigger",disabled:u,title:o||T,"aria-haspopup":"dialog","aria-controls":v,"aria-expanded":L,onClick:()=>L?ne():ae(!0),children:[e.jsx("span",{className:"mmp__title-name",children:T}),ie&&e.jsx("span",{children:N(ie)}),h&&e.jsxs("span",{children:[h,k(" steps"," 步")]}),Je]}),e.jsx("div",{ref:F,className:"mmp__pop",role:"dialog","aria-label":k("Run settings","运行设置"),inert:!L,id:v,children:f==="root"?e.jsxs("div",{className:"mmp__card",children:[e.jsxs("button",{type:"button",className:"mmp__toggle","data-view":"models",onClick:()=>ve("models"),children:[we,e.jsx("span",{className:"mmp__title-name",children:T}),ue]}),e.jsxs("button",{type:"button",className:"mmp__toggle","data-view":"efforts",onClick:()=>ve("efforts"),disabled:J||D||E,children:[ye,e.jsx("span",{children:N(ie)}),ue]}),e.jsxs("label",{className:"mmp__toggle",children:[k("Step limit","步数上限"),e.jsx("input",{type:"number",min:1,max:200,value:h,placeholder:N(""),onChange:i=>P(i.currentTarget.value)})]})]}):e.jsxs("div",{className:"mmp__card",children:[e.jsxs("button",{type:"button",className:"mmp__toggle","aria-label":k("Back","返回"),onClick:()=>{O(""),I("root")},children:[Ye,ke]}),f==="models"&&e.jsx("input",{role:"combobox","aria-expanded":"true","aria-controls":v+"-list","aria-activedescendant":je,value:q,"aria-label":k("Search models","搜索模型"),placeholder:k("Search models…","搜索模型…"),onChange:i=>{O(i.target.value),g(0)}}),e.jsx("div",{role:"listbox",id:v+"-list",tabIndex:f==="models"?-1:0,"aria-label":ke,className:"mmp__list","aria-activedescendant":je,children:f==="models"&&Fe?e.jsxs(e.Fragment,{children:[((Ne=H[0])==null?void 0:Ne.id)===""&&me(H[0],0),Array.from(re,([i,d])=>e.jsxs("div",{role:"group","aria-label":i,children:[e.jsx("div",{className:"mmp__head",children:i}),d.map(m=>me(m,H.indexOf(m)))]},i))]}):H.map(me)}),f==="models"&&e.jsx("div",{role:"status",className:"mc-state",children:D?e.jsxs(e.Fragment,{children:[k("Connect a model first","请先配置模型连接"),U&&e.jsx("button",{type:"button",onClick:()=>{ne(),U()},children:k("Settings","连接设置")})]}):E?e.jsx("button",{type:"button",onClick:()=>{var i,d;(d=(i=F.current)==null?void 0:i.querySelector("input"))==null||d.focus({preventScroll:!0}),V(void 0),Y(m=>m+1)},children:k("Load failed. Retry","加载失败，重试")}):J?k("Loading…","加载中…"):re.size?null:k("No matching models","没有匹配的模型")})]})})]})]})}const ue=e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 14 14","aria-hidden":!0,children:e.jsx("path",{d:"m5 3 4 4-4 4",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})}),Je=e.jsx("span",{style:{transform:"rotate(90deg)"},children:ue}),Ye=e.jsx("span",{style:{transform:"rotate(180deg)"},children:ue}),et=`
.mc .mmp__pop{max-width:calc(100vw - 48px)}
.mc .mmp__toggle{height:38px;white-space:nowrap}
.mc .mmp__toggle[data-view]>span,.mc input[type=number]{margin-left:auto;color:var(--mmp-text)}
.mc input{font:inherit;color:var(--mmp-ink);border:0;outline-color:var(--mmp-accent);background:var(--mmp-wash);padding:6px 10px;border-radius:6px}
.mc input[type=number]{width:92px}
.mc input[role=combobox]{width:calc(100% - 12px);margin:2px 6px 6px}
.mc .mmp__option[data-active]{background:var(--mmp-fill)}
.mc .mmp__list{max-height:265px}
.mc .mc-selected,.mc-state button{color:var(--mmp-accent)}
.mc-state:not(:empty){padding:12px;font-size:12px;color:var(--mmp-text)}
.mc-state button{margin-inline-start:8px}
.mc .mmp__trigger>span:not(.mmp__title-name){flex:none}
`,tt={thinking:"Extended thinking",webSearch:"Web search",effort:"Effort",low:"Low",medium:"Medium",high:"High",placeholder:"Select model",searchPlaceholder:"Search models…",searchAria:"Search models",clearSearchAria:"Clear search",listboxAria:"Select model",groupSearchResults:"Search results",groupRecommended:"Recommended",groupAll:"All models",emptyModels:"No models available",noMatch:"No matching models",clearFilter:"Clear filter",foundAnnouncement:t=>`Found ${t} matching ${t===1?"model":"models"}`},it=[{id:"claude-sonnet",name:"Claude Sonnet",desc:"Balanced speed and code quality for everyday engineering",speed:"Balanced",price:"$3 / 1M",recommended:!0},{id:"claude-opus",name:"Claude Opus",desc:"Frontier reasoning for complex architecture and large refactors",speed:"Frontier",price:"$15 / 1M",recommended:!0},{id:"gpt-5",name:"GPT-5",desc:"Strong general reasoning with reliable tool calling",speed:"Balanced",price:"$1.25 / 1M"},{id:"gemini-flash",name:"Gemini Flash",desc:"Ultra-low latency for high-volume and lightweight tasks",speed:"Fast",price:"$0.30 / 1M"},{id:"deepseek",name:"DeepSeek",desc:"Cost-efficient coding and bilingual comprehension",speed:"Fast",price:"$0.27 / 1M"},{id:"qwen-local",name:"Qwen Local",desc:"Runs on-device — data stays local with zero marginal cost",speed:"Fast",price:"Free"}],oe=le.ease.out;function Ae(t){if(!t)return"plain";const s=t.trim().toLowerCase();return t==="快速"||s==="fast"||s==="instant"||s==="turbo"?"fast":t==="最强"||s==="frontier"||s==="strong"||s==="best"||s==="max"?"strong":t==="均衡"||s==="balanced"||s==="standard"?"balanced":"plain"}function lt(t){return t.variant!=="metrics"?e.jsx(rt,{...t}):e.jsxs(e.Fragment,{children:[e.jsx(Re,{}),e.jsx(Xe,{...t})]})}function rt({models:t=it,value:s,defaultValue:c,onChange:h,labels:j,thinking:_,onThinkingChange:P,effort:z,onEffortChange:$,webSearch:D,onWebSearchChange:M}){var se,ee;const u=a.useMemo(()=>ze(tt,j),[j]),U=a.useRef(u);U.current=u;const p=he(),[b,K]=a.useState(!1),[R,Q]=a.useState(""),[k,N]=a.useState(0),[S,ae]=a.useState(s??c??((se=t.find(r=>r.recommended))==null?void 0:se.id)??((ee=t[0])==null?void 0:ee.id)??""),f=s??S,I=a.useRef(null),q=a.useRef(null),O=a.useRef(null),W=a.useRef(null),g=a.useId(),[L,v]=a.useState(""),B=a.useRef(null),x=t.find(r=>r.id===f)??(s===void 0?t.find(r=>r.recommended)??t[0]:void 0),F=a.useMemo(()=>[...t.filter(r=>r.recommended).map(r=>({model:r,group:u.groupRecommended})),...t.filter(r=>!r.recommended).map(r=>({model:r,group:u.groupAll}))],[t,u]),w=a.useMemo(()=>{const r=R.trim().toLowerCase();return r?t.filter(o=>o.name.toLowerCase().includes(r)||(o.desc??"").toLowerCase().includes(r)).map(o=>({model:o,group:u.groupSearchResults})):F},[t,R,F,u]),A=w.length===0?-1:Math.min(Math.max(k,0),w.length-1),V=r=>{if(Q(""),r==="end"&&F.length>0)N(F.length-1);else if(r==="start")N(0);else{const o=F.findIndex(y=>y.model.id===(x==null?void 0:x.id));N(o>=0?o:0)}K(!0)};a.useEffect(()=>{if(!b)return;const r=requestAnimationFrame(()=>{var o;return(o=O.current)==null?void 0:o.focus()});return()=>cancelAnimationFrame(r)},[b]),a.useEffect(()=>{if(!b){v("");return}return B.current&&clearTimeout(B.current),B.current=setTimeout(()=>{t.length===0?v(U.current.emptyModels):R.trim()?v(U.current.foundAnnouncement(w.length)):v("")},180),()=>{B.current&&clearTimeout(B.current)}},[b,R,w.length,t.length]),a.useEffect(()=>{var r,o;!b||A<0||(o=(r=W.current)==null?void 0:r.querySelector(`[data-row="${A}"]`))==null||o.scrollIntoView({block:"nearest"})},[A,b]),a.useEffect(()=>{if(!b)return;const r=y=>{y.target instanceof Node&&I.current&&!I.current.contains(y.target)&&K(!1)},o=y=>{var T;y.defaultPrevented||y.isComposing||y.keyCode===229||y.key==="Escape"&&(y.preventDefault(),K(!1),(T=q.current)==null||T.focus())};return document.addEventListener("mousedown",r),document.addEventListener("keydown",o),()=>{document.removeEventListener("mousedown",r),document.removeEventListener("keydown",o)}},[b]);const G=()=>{var r;K(!1),(r=q.current)==null||r.focus()},Y=r=>{s===void 0&&ae(r),h==null||h(r),G()},n=()=>{var r;Q(""),N(0),(r=O.current)==null||r.focus()},l=r=>{b||(r.key==="ArrowDown"?(r.preventDefault(),V()):r.key==="ArrowUp"&&(r.preventDefault(),V("end")))},E=r=>{if(!(r.nativeEvent.isComposing||r.keyCode===229))if(r.key==="ArrowDown"){if(r.preventDefault(),w.length===0)return;N(o=>Math.min(w.length-1,Math.max(0,o)+1))}else if(r.key==="ArrowUp"){if(r.preventDefault(),w.length===0)return;N(o=>Math.max(0,Math.min(w.length-1,o)-1))}else if(r.key==="Home")r.preventDefault(),w.length>0&&N(0);else if(r.key==="End")r.preventDefault(),w.length>0&&N(w.length-1);else if(r.key==="Enter"){r.preventDefault();const o=A>=0?w[A]:void 0;o&&Y(o.model.id)}else r.key==="Escape"&&(r.preventDefault(),r.nativeEvent.stopPropagation(),R?n():G())},C=a.useMemo(()=>{const r=[];return w.forEach((o,y)=>{const T=r[r.length-1];!T||T.group!==o.group?r.push({group:o.group,id:`${g}-grp-${r.length}`,items:[{row:o,index:y}]}):T.items.push({row:o,index:y})}),r},[w,g]),J=A>=0?`${g}-opt-${A}`:void 0;return e.jsxs(X.div,{className:"mui-anim mui-mp",ref:I,initial:p?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:p?{duration:0}:{duration:.2,ease:oe},onBlur:r=>{var o;b&&r.relatedTarget instanceof Node&&!((o=I.current)!=null&&o.contains(r.relatedTarget))&&K(!1)},children:[e.jsx(De,{name:"ModelPicker",css:nt}),e.jsx("span",{className:"mui-mp-sr",role:"status","aria-live":"polite",children:L}),e.jsxs("button",{ref:q,type:"button",className:`mui-mp-trigger ${b?"open":""}`,"aria-haspopup":"listbox","aria-expanded":b,"aria-controls":b?g:void 0,onClick:()=>b?K(!1):V(),onKeyDown:l,children:[e.jsx("span",{className:"mui-mp-current",children:(x==null?void 0:x.name)??u.placeholder}),(x==null?void 0:x.speed)&&e.jsx("span",{className:`mui-mp-speed ${Ae(x.speed)}`,children:x.speed}),(x==null?void 0:x.price)&&e.jsx("span",{className:"mui-mp-trigger-price",children:x.price}),e.jsx(Ie,{size:15,className:`mui-mp-chevron ${b?"open":""}`})]}),e.jsx(fe,{children:b&&e.jsxs(X.div,{className:"mui-mp-panel",ref:W,initial:p?{opacity:0}:{opacity:0,y:-4,scale:.985},animate:{opacity:1,y:0,scale:1},exit:p?{opacity:0}:{opacity:0,y:-4,scale:.985},transition:p?{duration:le.duration.instant}:{duration:.17,ease:oe},style:{transformOrigin:"top left"},children:[e.jsxs("div",{className:"mui-mp-search",children:[e.jsx(qe,{size:14,className:"mui-mp-search-icon"}),e.jsx("input",{ref:O,role:"combobox","aria-label":u.searchAria,"aria-expanded":b,"aria-controls":g,"aria-autocomplete":"list","aria-activedescendant":J,className:"mui-mp-input",value:R,placeholder:u.searchPlaceholder,onChange:r=>{Q(r.target.value),N(0)},onKeyDown:E}),e.jsx(fe,{initial:!1,children:R.length>0&&e.jsx(X.button,{type:"button",className:"mui-mp-clear","aria-label":u.clearSearchAria,onClick:n,initial:p?{opacity:0}:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:p?{opacity:0}:{opacity:0,scale:.8},transition:p?{duration:.08}:{duration:.14,ease:oe},children:e.jsx(He,{size:13})},"clear")})]}),e.jsx(X.div,{id:g,className:"mui-mp-list",role:"listbox","aria-label":u.listboxAria,layoutScroll:!0,children:e.jsx(fe,{mode:"wait",initial:!1,children:w.length===0?e.jsxs(X.div,{className:"mui-mp-empty",initial:p?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:p?{opacity:0}:{opacity:0,y:-4},transition:p?{duration:.08}:{duration:.15,ease:oe},children:[e.jsx("span",{children:t.length===0?u.emptyModels:u.noMatch}),R.trim()&&e.jsx("button",{type:"button",className:"mui-mp-empty-reset",onClick:n,children:u.clearFilter})]},"empty"):e.jsx(X.div,{initial:p?!1:{opacity:.7},animate:{opacity:1},exit:p?{opacity:0}:{opacity:.7},transition:p?{duration:.08}:{duration:.14,ease:oe},children:C.map(r=>e.jsxs("div",{role:"group","aria-labelledby":r.id,children:[e.jsx("div",{id:r.id,className:"mui-mp-group",role:"presentation",children:r.group}),r.items.map(({row:o,index:y})=>{const T=o.model.id===(x==null?void 0:x.id),te=y===A;return e.jsxs("button",{id:`${g}-opt-${y}`,type:"button",tabIndex:-1,role:"option","aria-selected":T,"data-row":y,className:`mui-mp-row ${T?"selected":""} ${te?"highlight":""}`,onMouseEnter:()=>N(y),onClick:()=>Y(o.model.id),children:[te&&!p&&e.jsx(X.span,{className:`mui-mp-row-hl ${T?"selected":""}`,layoutId:`${g}-hl`,"aria-hidden":"true",transition:le.spring.snappy}),e.jsxs("span",{className:"mui-mp-row-content",children:[e.jsxs("span",{className:"mui-mp-row-main",children:[e.jsx("span",{className:"mui-mp-row-name",children:o.model.name}),o.model.desc&&e.jsx("span",{className:"mui-mp-row-desc",children:o.model.desc})]}),o.model.speed&&e.jsx("span",{className:`mui-mp-speed ${Ae(o.model.speed)}`,children:o.model.speed}),o.model.price&&e.jsx("span",{className:"mui-mp-row-price",children:o.model.price}),e.jsx("span",{className:"mui-mp-row-check","aria-hidden":"true",children:T&&e.jsx(X.span,{className:"mui-mp-check-icon",initial:p?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:p?{duration:0}:le.spring.snappy,children:e.jsx(Oe,{size:15})})})]})]},`${o.group}-${o.model.id}`)})]},r.group))},R.trim()?"filtered":"grouped")})}),(P||M)&&e.jsxs("div",{className:"mui-mp-settings",children:[P&&e.jsxs("button",{type:"button",role:"switch","aria-checked":!!_,onClick:()=>P(!_),children:[u.thinking,e.jsx("span",{"aria-hidden":"true"})]}),_&&$&&e.jsxs(X.div,{role:"group","aria-label":u.effort,className:"mui-mp-effort",initial:p?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},transition:{duration:p?0:le.duration.base,ease:oe},children:[e.jsx("span",{children:u.effort}),["low","medium","high"].map(r=>e.jsx("button",{type:"button","aria-pressed":(z??"medium")===r,onClick:()=>$(r),children:u[r]},r))]}),M&&e.jsxs("button",{type:"button",role:"switch","aria-checked":!!D,onClick:()=>M(!D),children:[u.webSearch,e.jsx("span",{"aria-hidden":"true"})]})]})]},"panel")})]})}const nt=`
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
`;export{ct as ModelCatalogPicker,lt as ModelPicker,Le as modelEfforts};
