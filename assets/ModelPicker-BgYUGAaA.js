import{r as n,a0 as he,b as xe,j as e,u as ge,a1 as ve,C as $e,d as Te,m as Z,g as le,y as Be,A as fe,E as Ue,i as He,h as Ke}from"./index-Dav0p0B0.js";import{E as We,M as ze}from"./effort-control-78QS-h3F.js";import"./react-XC8JrA8A.js";const Le=e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M5.3 10.6h3.4M5.8 12.3h2.4M7 1.7a3.9 3.9 0 0 0-2.3 7c.4.3.6.7.6 1.1v.1h3.4v-.1c0-.4.2-.8.6-1.1A3.9 3.9 0 0 0 7 1.7Z",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),Qe=e.jsx("svg",{className:"mmp__chevron",width:"14",height:"14",viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"m3 4.5 3 3 3-3",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),Ge=e.jsx("svg",{className:"mmp__check",width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"m3.4 7.3 2.4 2.4 4.8-5.2",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round"})}),Ve=e.jsx("svg",{viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M6 1.5 7.1 4.9 10.5 6 7.1 7.1 6 10.5 4.9 7.1 1.5 6 4.9 4.9Z",fill:"currentColor"})}),Ze=e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",children:[e.jsx("circle",{cx:"7",cy:"7",r:"5.3",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"}),e.jsx("path",{d:"M1.9 7h10.2M7 1.7c1.4 1.5 2 3.3 2 5.3s-.6 3.8-2 5.3c-1.4-1.5-2-3.3-2-5.3s.6-3.8 2-5.3Z",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})]}),Xe=[{id:"opus",name:"Opus 5.5",desc:"Hardest problems",ratings:{speed:2,quality:5,cost:5},latencyMs:2100,pricePerM:25},{id:"sonnet",name:"Sonnet 5.5",desc:"Everyday work",ratings:{speed:4,quality:4,cost:3},latencyMs:900,pricePerM:15},{id:"haiku",name:"Haiku 5.5",desc:"Quick and light",ratings:{speed:5,quality:3,cost:1},latencyMs:400,pricePerM:4},{id:"auto",name:"Auto",desc:"Picks per message",icon:Ve}];function ce(t,a,o){const[f,b]=n.useState(a);return[t??f,j=>{t===void 0&&b(j),o==null||o(j)}]}function Pe({token:t,children:a}){const o=ge(),f=n.useRef({token:t,children:a}),[b,j]=n.useState(null);return n.useLayoutEffect(()=>{f.current.token!==t&&!o&&j(f.current.children),f.current={token:t,children:a}}),n.useEffect(()=>{if(!b)return;const D=window.setTimeout(()=>j(null),260);return()=>clearTimeout(D)},[b,t]),e.jsxs("span",{className:"mmp__swap",children:[b&&e.jsx("span",{className:"mmp__swap-item","data-out":"","aria-hidden":!0,children:b}),e.jsx("span",{className:"mmp__swap-item",dir:"auto",children:a},t)]})}function Ee(t){const a=ge(),[o,f]=n.useState(t),b=n.useRef(t);return n.useLayoutEffect(()=>{const j=b.current;if(a||j===t){b.current=t,f(t);return}const D=performance.now();let F;function A(E){const k=Math.min(1,Math.max(0,(E-D)/560));b.current=j+(t-j)*(1-(1-k)**4),f(b.current),k<1&&(F=requestAnimationFrame(A))}return F=requestAnimationFrame(A),()=>cancelAnimationFrame(F)},[t,a]),a?t:o}function Je({model:t,webHint:a,multiplier:o,open:f}){const b=((t==null?void 0:t.latencyMs)??0)*o/1e3,j=(t==null?void 0:t.pricePerM)??0,D=Ee(b),F=Ee(j),A=(t==null?void 0:t.latencyMs)!==void 0&&(t==null?void 0:t.pricePerM)!==void 0,E=a||(A?"":(t==null?void 0:t.desc)||(t==null?void 0:t.name)||""),k=a||(t?t.name+": "+(E||"about "+(Math.round(b*10)/10).toFixed(1)+"s to the first token, $"+j+" per million tokens"):"");return e.jsxs("div",{className:"mmp__foot",children:[e.jsx("span",{className:"mmp__caption","aria-hidden":!0,children:e.jsx(Pe,{token:E||"metrics",children:E||e.jsxs(e.Fragment,{children:[e.jsxs("span",{children:["~",e.jsxs("b",{children:[D.toFixed(1),"s"]})," first token"]}),e.jsx("span",{className:"mmp__dot",children:" · "}),e.jsxs("span",{children:[e.jsx("b",{children:"$"+Math.round(F)})," / M tokens"]})]})})}),e.jsxs("span",{className:"mmp__keys","aria-hidden":!0,children:[e.jsx("kbd",{children:"↑↓"}),e.jsx("kbd",{children:"↵"})]}),e.jsx("span",{className:"mmp__sr","aria-live":"polite",children:f?k:""})]})}function Ye({ratings:t}){return t?e.jsx("span",{className:"mmp__bars","aria-hidden":!0,children:[t.speed,t.quality,t.cost].map((a,o)=>e.jsx("span",{className:"mmp__meter",style:{"--c":o},children:[0,1,2,3,4].map(f=>e.jsx("span",{className:"mmp__seg","data-on":f<a?"":void 0,style:{"--s":f}},f))},o))}):e.jsx("span",{"aria-hidden":!0,className:"mmp__varies",children:"Varies"})}function Re({model:t}){return e.jsx("span",{className:"mmp__glyph","aria-hidden":!0,children:(t==null?void 0:t.icon)??(t==null?void 0:t.name.charAt(0).toUpperCase())})}function et(t){var J;const{models:a=Xe,labels:o,disabled:f,align:b="start",side:j="bottom"}=t,[D,F]=ce(t.open,t.defaultOpen??!1,t.onOpenChange),[A,E]=ce(t.value,t.defaultValue??((J=a.find(s=>!s.disabled))==null?void 0:J.id)??"",t.onChange),[k,u]=ce(t.thinking,t.defaultThinking??!1,t.onThinkingChange),[B,d]=ce(t.webSearch,t.defaultWebSearch??!1,t.onWebSearchChange),[w,X]=ce(t.effort,t.defaultEffort??"medium",t.onEffortChange),R=n.useId(),Q=n.useRef(null),g=n.useRef(null),_=n.useRef(null),N=a.find(s=>s.id===A)??a.find(s=>!s.disabled),[re,m]=n.useState(N==null?void 0:N.id),[U,P]=n.useState(!1),[O,H]=n.useState(!1),h=a.find(s=>s.id===re&&!s.disabled)??N,M=U?h:N,x=D&&!f,T=s=>R+"-opt-"+s,p=n.useRef(!1);function $(s=!0){var v;F(!1),H(!1),s&&((v=g.current)==null||v.focus({preventScroll:!0}))}function C(){m(N==null?void 0:N.id),P(!1),p.current=!0,F(!0)}n.useLayoutEffect(()=>{var s;x&&p.current&&(p.current=!1,requestAnimationFrame(()=>{var v;return(v=_.current)==null?void 0:v.focus({preventScroll:!0})})),x&&h&&he(_.current,(s=_.current)==null?void 0:s.children[a.indexOf(h)])},[x,h,a]),xe(x,()=>$(!1),{inside:()=>[Q.current],trigger:()=>g.current,onFocusOut:!0});function S(s){!s||s.disabled||(E(s.id),m(s.id),P(!1),$())}function K(s){if(s.key==="Enter"||s.key===" "){s.preventDefault(),S(h);return}const v=ve(s.key,h?a.indexOf(h):-1,a.length,{disabled:z=>a[z].disabled});v!==void 0&&(s.preventDefault(),m(a[v].id),P(!0))}const G=(N==null?void 0:N.name)??(o==null?void 0:o.placeholder)??"Select model";return e.jsxs("div",{className:"mmp","data-align":b,"data-side":j,"data-open":x?"":void 0,ref:Q,children:[e.jsxs("button",{ref:g,type:"button",disabled:f,className:"mmp__trigger","aria-haspopup":"dialog","aria-expanded":x,"aria-controls":R,"aria-label":"Model: "+G+(k?", extended thinking":""),onClick:()=>x?$():C(),onKeyDown:s=>{var v;s.key==="ArrowDown"&&(s.preventDefault(),x?(v=_.current)==null||v.focus():C())},children:[e.jsx(Re,{model:N}),e.jsx("span",{className:"mmp__name",title:G,children:e.jsx(Pe,{token:G,children:G})}),e.jsx("span",{className:"mmp__flag","aria-hidden":!0,"data-on":k?"":void 0,children:e.jsx("span",{children:Le})}),Qe]}),e.jsxs("div",{id:R,className:"mmp__pop",role:"dialog","aria-label":"Model settings",inert:!x,children:[e.jsxs("div",{className:"mmp__card",children:[e.jsxs("div",{className:"mmp__head","aria-hidden":!0,children:[e.jsx("span",{children:"Model"}),e.jsxs("span",{className:"mmp__cols",children:[e.jsx("span",{children:"Speed"}),e.jsx("span",{children:"Quality"}),e.jsx("span",{children:"Cost"})]})]}),e.jsxs("div",{ref:_,className:"mmp__list",role:"listbox","aria-label":(o==null?void 0:o.listboxAria)??"Model",tabIndex:0,"aria-activedescendant":x&&h?T(a.indexOf(h)):void 0,"data-pointing":U?"":void 0,onKeyDown:K,onPointerLeave:()=>P(!1),children:[a.map((s,v)=>{const z=s.ratings,q=s.name+(s.desc?", "+s.desc:"")+(z?". Speed "+z.speed+", quality "+z.quality+", cost "+z.cost+" of 5":"");return e.jsxs("div",{role:"option","aria-selected":N===s,"aria-disabled":s.disabled||void 0,id:T(v),"aria-label":q,className:"mmp__option","data-active":h===s?"":void 0,"data-lit":M===s?"":void 0,onPointerMove:()=>{s.disabled||(m(s.id),P(!0))},onClick:()=>S(s),children:[e.jsx(Re,{model:s}),e.jsxs("span",{className:"mmp__text",children:[e.jsxs("span",{className:"mmp__title",children:[e.jsx("span",{className:"mmp__title-name",dir:"auto",title:s.name,children:s.name}),s===N&&Ge]}),s.desc&&e.jsx("span",{className:"mmp__desc",dir:"auto",title:s.desc,children:s.desc})]}),e.jsx(Ye,{ratings:z})]},s.id)}),!a.length&&e.jsx("div",{className:"mmp__empty",children:(o==null?void 0:o.emptyModels)??"No models available"})]}),e.jsxs("div",{className:"mmp__settings",children:[e.jsxs("button",{type:"button",role:"switch","aria-checked":k,className:"mmp__toggle",onClick:()=>u(!k),children:[e.jsx("span",{className:"mmp__toggle-icon",children:Le}),e.jsx("span",{className:"mmp__toggle-label",children:(o==null?void 0:o.thinking)??"Extended thinking"}),e.jsx("span",{className:"mmp__switch","aria-hidden":!0})]}),e.jsx("div",{className:"mmp__fold","data-open":k?"":void 0,inert:!k,children:e.jsx("div",{className:"mmp__clip",children:e.jsx(We,{value:w,labels:{title:o==null?void 0:o.effort},levels:["low","medium","high"].map(s=>({id:s,label:(o==null?void 0:o[s])??s[0].toUpperCase()+s.slice(1)})),onChange:s=>X(s)})})}),e.jsxs("button",{type:"button",role:"switch","aria-checked":B,className:"mmp__toggle",onClick:()=>d(!B),onPointerEnter:()=>H(!0),onPointerLeave:()=>H(!1),children:[e.jsx("span",{className:"mmp__toggle-icon",children:Ze}),e.jsx("span",{className:"mmp__toggle-label",children:(o==null?void 0:o.webSearch)??"Web search"}),e.jsx("span",{className:"mmp__switch","aria-hidden":!0})]})]})]}),e.jsx(Je,{open:!!x,model:M,multiplier:k?{low:1.6,medium:2.5,high:4}[w]:1,webHint:O?B?"Looks things up on the web when it helps":"Answers from what it already knows":""})]})]})}const qe=["low","medium","high","xhigh"];function Ae(t){var a;return(a=t==null?void 0:t.reasoningEfforts)!=null&&a.length?t.reasoningEfforts:qe}const De={"":["Default","默认"],none:["None","无"],minimal:["Minimal","极低"],low:["Low","低"],medium:["Medium","中"],high:["High","高"],xhigh:["Max","Max"],max:["Maximum","最大"],ultra:["Ultra","极限"]};function ue(t){var a;return((a=t.name)==null?void 0:a.trim())||t.id}function dt({model:t,defaultModel:a,reasoningEffort:o,maxStepsInput:f,onModelChange:b,onEffortChange:j,onMaxStepsChange:D,catalog:F,loadCatalog:A,setupWaiting:E,catalogReady:k=!0,disabled:u,onSetup:B,revision:d,locale:w="en",side:X="bottom",align:R="start"}){var Se,Ce;const Q=w==="zh",g=(i,l)=>Q?l:i,_=i=>Object.hasOwn(De,i)?De[i][Q?1:0]:i,[N,re]=n.useState(!1),[m,U]=n.useState("root"),[P,O]=n.useState(""),[H,h]=n.useState(0),M=N&&!u,x=n.useId(),T=n.useRef(null),p=n.useRef(null),$=n.useRef(null),C=n.useRef("models"),[S,K]=n.useState(),[G,J]=n.useState(0),s=k&&!E,v=(S==null?void 0:S.revision)===d?S:void 0,z=!!(v!=null&&v.failed)&&!F,q=s?F??(v==null?void 0:v.data):void 0,se=!E&&(!k||!q&&!!A&&!z),ae=n.useRef(A);n.useLayoutEffect(()=>{ae.current=A},[A]),n.useEffect(()=>{if(s||K(void 0),!s||!se||!M||!ae.current)return;const i=new AbortController,{signal:l}=i;async function y(){try{const pe=await ae.current(l);l.aborted||K({data:pe,revision:d})}catch{l.aborted||K({failed:!0,revision:d})}}return y(),()=>i.abort()},[s,se,M,G,d]);const Y=(q==null?void 0:q.models)??[],r=(a==null?void 0:a.trim())||(q==null?void 0:q.defaultModel)||"",c=t||r,L=Y.find(i=>i.id===c),I=L?ue(L):c||g("Default model","默认模型"),ee=Ae(L),te=ee.includes(o)?o:"",ie=new Map,be=P.trim().toLowerCase();for(const i of Y){if(![i.id,i.name,i.group].some(y=>y==null?void 0:y.toLowerCase().includes(be)))continue;const l=((Se=i.group)==null?void 0:Se.trim())||g("Other models","其他模型");ie.has(l)||ie.set(l,[]),ie.get(l).push(i)}const Ie=Y.some(i=>!!i.group),W=m==="models"?[...!be&&q?[{id:"",name:g("Use system default","跟随系统默认")}]:[],...Array.from(ie.values()).flat()]:Array.from(new Set(["",...ee,...qe]),i=>({id:i,name:_(i),disabled:!!i&&!ee.includes(i)})),ye=m==="models"?t:te,V=W[H]&&!W[H].disabled?H:W.findIndex(i=>!i.disabled);function ne(i=!0){var l;re(!1),O(""),U("root"),C.current="models",i&&((l=p.current)==null||l.focus())}xe(M,()=>ne(!1),{inside:()=>[T.current],trigger:()=>p.current,onFocusOut:!0}),n.useEffect(()=>{u&&ne(!1)},[u]),n.useLayoutEffect(()=>{var l,y;if(!M)return;const i=m==="root"?'[data-view="'+C.current+'"]':m==="models"?"input":"[role=listbox]";(y=(l=$.current)==null?void 0:l.querySelector(i))==null||y.focus({preventScroll:!0})},[M,m]),n.useLayoutEffect(()=>{if(!M||m==="root"||V<0)return;const i=document.getElementById(x+"-opt-"+V);he(i==null?void 0:i.closest('[role="listbox"]'),i)},[M,m,V]);function je(i){C.current=i,O(""),U(i),h(Math.max(0,(i==="models"?[{id:""},...Array.from(ie.values()).flat()]:[{id:""},...ee.map(l=>({id:l}))]).findIndex(l=>l.id===(i==="models"?t:te))))}function we(i){if(!(i.disabled||u)){if(m==="models"){const l=Y.find(y=>y.id===(i.id||r));b(i.id,Ae(l).includes(te)?te:"")}else j(i.id);ne()}}function Oe(i){if(!M||i.nativeEvent.isComposing)return;if(i.key==="Escape"){i.preventDefault(),i.stopPropagation(),m==="root"?ne():(O(""),U("root"));return}if(m==="root"||V<0||!i.target.matches("input,[role=listbox]"))return;if(i.key==="Enter"||i.key===" "&&m==="efforts"){i.preventDefault(),we(W[V]);return}const l=ve(i.key,V,W.length,{disabled:y=>W[y].disabled});l!==void 0&&(i.preventDefault(),h(l))}const ke=g("Model","模型"),_e=g("Reasoning effort","推理等级"),Ne=V<0?void 0:x+"-opt-"+V,Me=m==="models"?ke:_e;function me(i,l){const y=i.id===""?r:i.name&&i.name!==i.id?i.id:"";return e.jsxs("div",{className:"mmp__option",role:"option",id:x+"-opt-"+l,"aria-selected":ye===i.id,"aria-disabled":i.disabled||void 0,"data-active":V===l?"":void 0,onPointerMove:()=>{i.disabled||h(l)},onMouseDown:pe=>pe.preventDefault(),onClick:()=>we(i),children:[m==="models"&&e.jsx("span",{className:"mmp__glyph","aria-hidden":!0,children:ue(i).slice(0,1)}),e.jsxs("span",{className:"mmp__text",children:[e.jsx("span",{className:"mmp__title-name",title:ue(i),children:ue(i)}),m==="models"&&y&&e.jsx("span",{className:"mmp__desc",title:y,children:y})]}),ye===i.id&&e.jsx("span",{"aria-hidden":!0,className:"mc-selected",children:"✓"})]},i.id)}return e.jsxs(e.Fragment,{children:[e.jsx(ze,{}),e.jsx($e,{name:"ModelCatalog",css:rt}),e.jsxs("div",{className:"mmp mc",ref:T,"data-open":M?"":void 0,"data-side":X,"data-align":R,onKeyDown:Oe,children:[e.jsxs("button",{type:"button",ref:p,className:"mmp__trigger",disabled:u,title:c||I,"aria-haspopup":"dialog","aria-controls":x,"aria-expanded":M,onClick:()=>M?ne():re(!0),children:[e.jsx("span",{className:"mmp__title-name",children:I}),te&&e.jsx("span",{children:_(te)}),f&&e.jsxs("span",{children:[f,g(" steps"," 步")]}),tt]}),e.jsx("div",{ref:$,className:"mmp__pop",role:"dialog","aria-label":g("Run settings","运行设置"),inert:!M,id:x,children:m==="root"?e.jsxs("div",{className:"mmp__card",children:[e.jsxs("button",{type:"button",className:"mmp__toggle","data-view":"models",onClick:()=>je("models"),children:[ke,e.jsx("span",{className:"mmp__title-name",children:I}),de]}),e.jsxs("button",{type:"button",className:"mmp__toggle","data-view":"efforts",onClick:()=>je("efforts"),disabled:se||E||z,children:[_e,e.jsx("span",{children:_(te)}),de]}),e.jsxs("label",{className:"mmp__toggle",children:[g("Step limit","步数上限"),e.jsx("input",{type:"number",min:1,max:200,value:f,placeholder:_(""),onChange:i=>D(i.currentTarget.value)})]})]}):e.jsxs("div",{className:"mmp__card",children:[e.jsxs("button",{type:"button",className:"mmp__toggle","aria-label":g("Back","返回"),onClick:()=>{O(""),U("root")},children:[it,Me]}),m==="models"&&e.jsx("input",{role:"combobox","aria-expanded":"true","aria-controls":x+"-list","aria-activedescendant":Ne,value:P,"aria-label":g("Search models","搜索模型"),placeholder:g("Search models…","搜索模型…"),onChange:i=>{O(i.target.value),h(0)}}),e.jsx("div",{role:"listbox",id:x+"-list",tabIndex:m==="models"?-1:0,"aria-label":Me,className:"mmp__list","aria-activedescendant":Ne,children:m==="models"&&Ie?e.jsxs(e.Fragment,{children:[((Ce=W[0])==null?void 0:Ce.id)===""&&me(W[0],0),Array.from(ie,([i,l])=>e.jsxs("div",{role:"group","aria-label":i,children:[e.jsx("div",{className:"mmp__head",children:i}),l.map(y=>me(y,W.indexOf(y)))]},i))]}):W.map(me)}),m==="models"&&e.jsx("div",{role:"status",className:"mc-state",children:E?e.jsxs(e.Fragment,{children:[g("Connect a model first","请先配置模型连接"),B&&e.jsx("button",{type:"button",onClick:()=>{ne(),B()},children:g("Settings","连接设置")})]}):z?e.jsx("button",{type:"button",onClick:()=>{var i,l;(l=(i=$.current)==null?void 0:i.querySelector("input"))==null||l.focus({preventScroll:!0}),K(void 0),J(y=>y+1)},children:g("Load failed. Retry","加载失败，重试")}):se?g("Loading…","加载中…"):ie.size?null:g("No matching models","没有匹配的模型")})]})})]})]})}const de=e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 14 14","aria-hidden":!0,children:e.jsx("path",{d:"m5 3 4 4-4 4",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})}),tt=e.jsx("span",{style:{transform:"rotate(90deg)"},children:de}),it=e.jsx("span",{style:{transform:"rotate(180deg)"},children:de}),rt=`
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
`,st={thinking:"Extended thinking",webSearch:"Web search",effort:"Effort",low:"Low",medium:"Medium",high:"High",placeholder:"Select model",searchPlaceholder:"Search models…",searchAria:"Search models",clearSearchAria:"Clear search",listboxAria:"Select model",groupSearchResults:"Search results",groupRecommended:"Recommended",groupAll:"All models",emptyModels:"No models available",noMatch:"No matching models",clearFilter:"Clear filter",foundAnnouncement:t=>`Found ${t} matching ${t===1?"model":"models"}`},at=[{id:"claude-sonnet",name:"Claude Sonnet",desc:"Balanced speed and code quality for everyday engineering",speed:"Balanced",price:"$3 / 1M",recommended:!0},{id:"claude-opus",name:"Claude Opus",desc:"Frontier reasoning for complex architecture and large refactors",speed:"Frontier",price:"$15 / 1M",recommended:!0},{id:"gpt-5",name:"GPT-5",desc:"Strong general reasoning with reliable tool calling",speed:"Balanced",price:"$1.25 / 1M"},{id:"gemini-flash",name:"Gemini Flash",desc:"Ultra-low latency for high-volume and lightweight tasks",speed:"Fast",price:"$0.30 / 1M"},{id:"deepseek",name:"DeepSeek",desc:"Cost-efficient coding and bilingual comprehension",speed:"Fast",price:"$0.27 / 1M"},{id:"qwen-local",name:"Qwen Local",desc:"Runs on-device — data stays local with zero marginal cost",speed:"Fast",price:"Free"}],oe=le.ease.out;function Fe(t){if(!t)return"plain";const a=t.trim().toLowerCase();return t==="快速"||a==="fast"||a==="instant"||a==="turbo"?"fast":t==="最强"||a==="frontier"||a==="strong"||a==="best"||a==="max"?"strong":t==="均衡"||a==="balanced"||a==="standard"?"balanced":"plain"}function mt(t){return t.variant!=="metrics"?e.jsx(nt,{...t}):e.jsxs(e.Fragment,{children:[e.jsx(ze,{}),e.jsx(et,{...t})]})}function nt({models:t=at,value:a,defaultValue:o,onChange:f,labels:b,thinking:j,onThinkingChange:D,effort:F,onEffortChange:A,webSearch:E,onWebSearchChange:k}){var ae,Y;const u=n.useMemo(()=>Te(st,b),[b]),B=n.useRef(u);B.current=u;const d=ge(),[w,X]=n.useState(!1),[R,Q]=n.useState(""),[g,_]=n.useState(0),[N,re]=n.useState(a??o??((ae=t.find(r=>r.recommended))==null?void 0:ae.id)??((Y=t[0])==null?void 0:Y.id)??""),m=a??N,U=n.useRef(null),P=n.useRef(null),O=n.useRef(null),H=n.useRef(null),h=n.useId(),[M,x]=n.useState(""),T=n.useRef(null),p=t.find(r=>r.id===m)??(a===void 0?t.find(r=>r.recommended)??t[0]:void 0),$=n.useMemo(()=>[...t.filter(r=>r.recommended).map(r=>({model:r,group:u.groupRecommended})),...t.filter(r=>!r.recommended).map(r=>({model:r,group:u.groupAll}))],[t,u]),C=n.useMemo(()=>{const r=R.trim().toLowerCase();return r?t.filter(c=>c.name.toLowerCase().includes(r)||(c.desc??"").toLowerCase().includes(r)).map(c=>({model:c,group:u.groupSearchResults})):$},[t,R,$,u]),S=C.length===0?-1:Math.min(Math.max(g,0),C.length-1),K=r=>{if(Q(""),r==="end"&&$.length>0)_($.length-1);else if(r==="start")_(0);else{const c=$.findIndex(L=>L.model.id===(p==null?void 0:p.id));_(c>=0?c:0)}X(!0)};n.useEffect(()=>{if(!w)return;const r=requestAnimationFrame(()=>{var c;return(c=O.current)==null?void 0:c.focus()});return()=>cancelAnimationFrame(r)},[w]),n.useEffect(()=>{if(!w){x("");return}return T.current&&clearTimeout(T.current),T.current=setTimeout(()=>{t.length===0?x(B.current.emptyModels):R.trim()?x(B.current.foundAnnouncement(C.length)):x("")},180),()=>{T.current&&clearTimeout(T.current)}},[w,R,C.length,t.length]),n.useEffect(()=>{var c;if(!w||S<0)return;const r=(c=H.current)==null?void 0:c.querySelector(`[data-row="${S}"]`);he(r==null?void 0:r.closest('[role="listbox"]'),r)},[S,w]),xe(w,()=>X(!1),{inside:()=>[U.current],trigger:()=>P.current,onFocusOut:!0});const G=()=>{var r;X(!1),(r=P.current)==null||r.focus()},J=r=>{a===void 0&&re(r),f==null||f(r),G()},s=()=>{var r;Q(""),_(0),(r=O.current)==null||r.focus()},v=r=>{w||(r.key==="ArrowDown"?(r.preventDefault(),K()):r.key==="ArrowUp"&&(r.preventDefault(),K("end")))},z=r=>{if(r.nativeEvent.isComposing||r.keyCode===229)return;const c=ve(r.key,S,C.length);if(c!==void 0)r.preventDefault(),_(c);else if(r.key==="Enter"){r.preventDefault();const L=S>=0?C[S]:void 0;L&&J(L.model.id)}else r.key==="Escape"&&(r.preventDefault(),R?s():G())},q=n.useMemo(()=>{const r=[];return C.forEach((c,L)=>{const I=r[r.length-1];!I||I.group!==c.group?r.push({group:c.group,id:`${h}-grp-${r.length}`,items:[{row:c,index:L}]}):I.items.push({row:c,index:L})}),r},[C,h]),se=S>=0?`${h}-opt-${S}`:void 0;return e.jsxs(Z.div,{className:"mui-anim mui-mp",ref:U,initial:d?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:d?{duration:0}:{duration:.2,ease:oe},children:[e.jsx($e,{name:"ModelPicker",css:ot}),e.jsx("span",{className:"mui-mp-sr",role:"status","aria-live":"polite",children:M}),e.jsxs("button",{ref:P,type:"button",className:`mui-mp-trigger ${w?"open":""}`,"aria-haspopup":"listbox","aria-expanded":w,"aria-controls":w?h:void 0,onClick:()=>w?X(!1):K(),onKeyDown:v,children:[e.jsx("span",{className:"mui-mp-current",children:(p==null?void 0:p.name)??u.placeholder}),(p==null?void 0:p.speed)&&e.jsx("span",{className:`mui-mp-speed ${Fe(p.speed)}`,children:p.speed}),(p==null?void 0:p.price)&&e.jsx("span",{className:"mui-mp-trigger-price",children:p.price}),e.jsx(Be,{size:15,className:`mui-mp-chevron ${w?"open":""}`})]}),e.jsx(fe,{children:w&&e.jsxs(Z.div,{className:"mui-mp-panel",ref:H,initial:d?{opacity:0}:{opacity:0,y:-4,scale:.985},animate:{opacity:1,y:0,scale:1},exit:d?{opacity:0}:{opacity:0,y:-4,scale:.985},transition:d?{duration:le.duration.instant}:{duration:.17,ease:oe},style:{transformOrigin:"top left"},children:[e.jsxs("div",{className:"mui-mp-search",children:[e.jsx(Ue,{size:14,className:"mui-mp-search-icon"}),e.jsx("input",{ref:O,role:"combobox","aria-label":u.searchAria,"aria-expanded":w,"aria-controls":h,"aria-autocomplete":"list","aria-activedescendant":se,className:"mui-mp-input",value:R,placeholder:u.searchPlaceholder,onChange:r=>{Q(r.target.value),_(0)},onKeyDown:z}),e.jsx(fe,{initial:!1,children:R.length>0&&e.jsx(Z.button,{type:"button",className:"mui-mp-clear","aria-label":u.clearSearchAria,onClick:s,initial:d?{opacity:0}:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:d?{opacity:0}:{opacity:0,scale:.8},transition:d?{duration:.08}:{duration:.14,ease:oe},children:e.jsx(He,{size:13})},"clear")})]}),e.jsx(Z.div,{id:h,className:"mui-mp-list",role:"listbox","aria-label":u.listboxAria,layoutScroll:!0,children:e.jsx(fe,{mode:"wait",initial:!1,children:C.length===0?e.jsxs(Z.div,{className:"mui-mp-empty",initial:d?{opacity:0}:{opacity:0,y:4},animate:{opacity:1,y:0},exit:d?{opacity:0}:{opacity:0,y:-4},transition:d?{duration:.08}:{duration:.15,ease:oe},children:[e.jsx("span",{children:t.length===0?u.emptyModels:u.noMatch}),R.trim()&&e.jsx("button",{type:"button",className:"mui-mp-empty-reset",onClick:s,children:u.clearFilter})]},"empty"):e.jsx(Z.div,{initial:d?!1:{opacity:.7},animate:{opacity:1},exit:d?{opacity:0}:{opacity:.7},transition:d?{duration:.08}:{duration:.14,ease:oe},children:q.map(r=>e.jsxs("div",{role:"group","aria-labelledby":r.id,children:[e.jsx("div",{id:r.id,className:"mui-mp-group",role:"presentation",children:r.group}),r.items.map(({row:c,index:L})=>{const I=c.model.id===(p==null?void 0:p.id),ee=L===S;return e.jsxs("button",{id:`${h}-opt-${L}`,type:"button",tabIndex:-1,role:"option","aria-selected":I,"data-row":L,className:`mui-mp-row ${I?"selected":""} ${ee?"highlight":""}`,onMouseEnter:()=>_(L),onClick:()=>J(c.model.id),children:[ee&&!d&&e.jsx(Z.span,{className:`mui-mp-row-hl ${I?"selected":""}`,layoutId:`${h}-hl`,"aria-hidden":"true",transition:le.spring.snappy}),e.jsxs("span",{className:"mui-mp-row-content",children:[e.jsxs("span",{className:"mui-mp-row-main",children:[e.jsx("span",{className:"mui-mp-row-name",children:c.model.name}),c.model.desc&&e.jsx("span",{className:"mui-mp-row-desc",children:c.model.desc})]}),c.model.speed&&e.jsx("span",{className:`mui-mp-speed ${Fe(c.model.speed)}`,children:c.model.speed}),c.model.price&&e.jsx("span",{className:"mui-mp-row-price",children:c.model.price}),e.jsx("span",{className:"mui-mp-row-check","aria-hidden":"true",children:I&&e.jsx(Z.span,{className:"mui-mp-check-icon",initial:d?!1:{scale:.72,opacity:0},animate:{scale:1,opacity:1},transition:d?{duration:0}:le.spring.snappy,children:e.jsx(Ke,{size:15})})})]})]},`${c.group}-${c.model.id}`)})]},r.group))},R.trim()?"filtered":"grouped")})}),(D||k)&&e.jsxs("div",{className:"mui-mp-settings",children:[D&&e.jsxs("button",{type:"button",role:"switch","aria-checked":!!j,onClick:()=>D(!j),children:[u.thinking,e.jsx("span",{"aria-hidden":"true"})]}),j&&A&&e.jsxs(Z.div,{role:"group","aria-label":u.effort,className:"mui-mp-effort",initial:d?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},transition:{duration:d?0:le.duration.base,ease:oe},children:[e.jsx("span",{children:u.effort}),["low","medium","high"].map(r=>e.jsx("button",{type:"button","aria-pressed":(F??"medium")===r,onClick:()=>A(r),children:u[r]},r))]}),k&&e.jsxs("button",{type:"button",role:"switch","aria-checked":!!E,onClick:()=>k(!E),children:[u.webSearch,e.jsx("span",{"aria-hidden":"true"})]})]})]},"panel")})]})}const ot=`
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
.mui-mp-trigger:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-mp-current{font-weight:var(--mui-weight-medium)}
.mui-mp-trigger-price{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-mp-chevron{color:var(--mui-muted);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-mp-chevron.open{transform:rotate(180deg)}
.mui-mp-speed{flex:none;padding:0 6px;border-radius:99px;font-size:11px;font-weight:var(--mui-weight-medium);line-height:18px;white-space:nowrap}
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
  box-shadow:var(--mui-shadow-pop);
  overflow:hidden;
}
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
.mui-mp-clear:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-mp-settings{padding:6px 10px;border-top:1px solid var(--mui-border)}
.mui-mp-settings button{border:none;border-radius:7px;background:transparent;cursor:pointer;color:inherit;font:inherit;min-height:32px}
.mui-mp-settings button:focus-visible{outline:2px solid var(--mui-focus)}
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
  font-weight:var(--mui-weight-medium);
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
.mui-mp-row:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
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
.mui-mp-row-name{font-weight:var(--mui-weight-medium);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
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
  font-weight:var(--mui-weight-medium);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-empty-reset:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-mp-empty-reset:active{transform:scale(.97)}
.mui-mp-empty-reset:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-mp-row.highlight{background:var(--mui-surface-2)}
  .mui-mp-row.selected.highlight{background:var(--mui-blue-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  .mui-mp-trigger,.mui-mp-clear,.mui-mp-row,.mui-mp-empty-reset,.mui-mp-chevron{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-mp-trigger:active,.mui-mp-clear:active,.mui-mp-row:active,.mui-mp-empty-reset:active{transform:none}
}
`;export{dt as ModelCatalogPicker,mt as ModelPicker,Ae as modelEfforts};
