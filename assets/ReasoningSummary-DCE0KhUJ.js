import{j as s,C as ar,r as d}from"./index-DIXEUjx5.js";function ir(e,a){var c,p;const i=e.replace(/\r\n?/g,`
`).split(`
`);if(!a)return(c=i.find(n=>n.trim()))==null?void 0:c.trim();for(let n=i.length-2;n>=0;n--)if(i[n].trim()&&!((p=i[n-1])!=null&&p.trim()))return i[n].trim();return e.trim()}function T({id:e,open:a,children:i}){return s.jsx("div",{className:"mrs-more",id:e,"data-open":a||void 0,"aria-hidden":!a,inert:!a,children:s.jsx("div",{className:"mrs-more-in",children:i})})}function U({busy:e}){return s.jsx("span",{className:"mrs-mark","data-busy":e||void 0,"aria-hidden":"true",children:Array.from({length:9},(a,i)=>s.jsx("i",{"data-on":[1,3,5,6,8].includes(i)||void 0,style:{animationDelay:(Math.floor(i/3)+i%3)*120+"ms"}},i))})}function A({active:e,children:a}){return s.jsx("span",{className:e?"mrs-live":void 0,children:a})}function tr({text:e="",streaming:a,compact:i,locale:c,evidence:p,footer:n,renderBody:S,onInteract:k}){const[h,l]=d.useState(!1),[C,L]=d.useState(!1),u=d.useRef(null),w=d.useId(),x=ir(e,a);return d.useEffect(()=>{u.current&&(u.current.scrollLeft=i&&a?u.current.scrollWidth:0)},[x,a,i]),e.trim()?s.jsxs("div",{className:"mui-anim mrs mrs-single",lang:c,onKeyDown:g=>{var R;g.key==="Escape"&&h&&((R=g.currentTarget.querySelector("button"))==null||R.focus(),l(!1))},children:[s.jsxs("button",{className:"mrs-summary",type:"button","aria-expanded":h,"aria-controls":w,onClick:()=>{L(!0),l(!h),k==null||k()},children:[s.jsx(U,{busy:a}),s.jsxs(A,{active:a,children:[c==="zh"?"思考":"Reasoning",i&&" ·"]}),s.jsx("span",{className:"mrs-preview","data-tail":i&&a||void 0,ref:u,children:x}),s.jsx("svg",{width:"14",height:"14",viewBox:"0 0 16 16","aria-hidden":"true",children:s.jsx("path",{d:"m5 3 5 5-5 5",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})]}),s.jsx(T,{open:h,id:w,children:C&&s.jsxs("div",{className:"mrs-body",children:[S&&!i?S(e):s.jsx("div",{style:{whiteSpace:"pre-wrap"},children:e}),n,p&&s.jsx("blockquote",{children:p})]})})]}):null}const N=e=>(e/1e3).toFixed(e>=1e4?0:1)+"s",I=e=>e.reduce((a,i)=>a+i.durationMs,0),M=(e="var(--mrs-blue)")=>({"--mrs-k":e}),H=["low","medium","high","max"];function P(e,a,i){const c=e.currentTarget.closest("ul").querySelectorAll("button"),p={ArrowDown:a+i,ArrowUp:a-i,Home:0,End:c.length-1,...i>1?{ArrowLeft:a-1,ArrowRight:a+1}:{}};Object.hasOwn(p,e.key)&&(e.preventDefault(),c[Math.max(0,Math.min(c.length-1,p[e.key]))].focus())}function nr({steps:e=[],models:a=[],sources:i=[],sourceCount:c,locale:p="en",streaming:n,totalMs:S,onInteract:k}){const h=d.useId(),l=p==="zh",[C,L]=d.useState(),[u,w]=d.useState(),[x,g]=d.useState(),[R,z]=d.useState(),[Y,_]=d.useState(0),[J,Q]=d.useState(0),D=[...new Set(e.map(r=>r.kind))].map(r=>{const t=e.filter(o=>o.kind===r);return{kind:r,duration:N(I(t)),icon:t[0].icon,color:t[0].color}}),j=I(e),F=Math.max(j,S??j),O=n?N(j):Math.round(F/1e3)+"s",K=n?l?"思考中":"Reasoning":l?"思考用时":"Reasoned for",f=Math.max(i.length,c??0),G=r=>l?r+" 步":r+(r===1?" step":" steps"),B=l?"步骤":"Steps",V=d.useRef(new Set(e.map(r=>r.id))),v=n?e.at(-1):void 0,E=R??C,q=r=>x?r.kind===x:!E||r.modelId===E,X=a.map(r=>e.filter(t=>t.modelId===r.id)),Z=Math.ceil(D.length/2)*28+12;return s.jsxs("section",{className:"mui-anim mrs","aria-label":l?"思考摘要":"Reasoning summary",lang:p,onClick:k,onKeyDown:r=>{r.key==="Escape"&&(L(void 0),w(void 0))},children:[s.jsxs("div",{className:"mrs-block",children:[s.jsxs("div",{className:"mrs-head",children:[s.jsxs("p",{className:"mrs-title",children:[s.jsx(U,{busy:n}),s.jsx("span",{className:"mrs-label",children:n?s.jsx(A,{active:!0,children:K}):K})]}),s.jsx("p",{className:"mrs-total",children:s.jsx("b",{children:O})})]}),s.jsxs("div",{className:"mrs-bar",role:"img","aria-label":D.map(r=>r.kind+" "+r.duration).join(", "),children:[e.map(r=>s.jsx("span",{className:"mrs-seg","data-fresh":r===v&&!V.current.has(r.id)&&r.durationMs<700||void 0,"data-running":r===v||void 0,"data-dim":!q(r)||void 0,title:r.label+" · "+N(r.durationMs),style:{...M(r.color),flexGrow:r.durationMs}},r.id)),F>j&&s.jsx("span",{className:"mrs-rest","aria-hidden":"true",style:{flexGrow:F-j}})]}),s.jsx("div",{className:"mrs-grow",style:{height:Z},children:s.jsx("div",{children:s.jsx("ul",{className:"mrs-kinds","aria-label":l?"分类用时":"Time per kind",children:D.map((r,t)=>s.jsx("li",{children:s.jsxs("button",{type:"button",className:"mrs-kind",style:M(r.color),"aria-pressed":x===r.kind,"data-dim":!e.some(o=>o.kind===r.kind&&q(o))||void 0,tabIndex:t===Math.min(Y,D.length-1)?0:-1,onKeyDown:o=>P(o,t,2),onMouseEnter:()=>g(r.kind),onMouseLeave:()=>g(void 0),onFocus:o=>{o.target.matches(":focus-visible")&&(_(t),g(r.kind))},onBlur:()=>g(void 0),children:[s.jsx("span",{className:"mrs-icon","aria-hidden":"true",children:r.icon??r.kind.slice(0,1)}),s.jsx("span",{className:"mrs-kind-name",children:r.kind}),s.jsx("span",{className:"mrs-kind-time",children:r.duration})]})},r.kind))})})})]}),!!a.length&&s.jsx("ul",{className:"mrs-block mrs-models","aria-label":l?"模型":"Models",children:a.map((r,t)=>{var W;const o=X[t],$=N(I(o)),y=C===r.id,rr=r.id===(v==null?void 0:v.modelId),sr=y||(x?o.some(q):E===r.id),er=[r.provider,G(o.length),r.tokens&&r.tokens+" tokens",r.cost].filter(Boolean);return s.jsxs("li",{className:"mrs-model","data-dim":!!(x||E)&&!sr||void 0,style:M((W=o.reduce((m,b)=>!m||b.durationMs>m.durationMs?b:m,void 0))==null?void 0:W.color),children:[s.jsxs("button",{type:"button",className:"mrs-model-btn",tabIndex:t===Math.min(J,a.length-1)?0:-1,onKeyDown:m=>P(m,t,1),"aria-expanded":y,"aria-controls":h+"-model-"+t,"aria-description":r.effort&&r.effort+(l?" 强度":" effort"),onMouseEnter:()=>z(r.id),onMouseLeave:()=>z(void 0),onFocus:m=>{m.target.matches(":focus-visible")&&(Q(t),z(r.id))},onBlur:()=>z(void 0),onClick:()=>L(y?void 0:r.id),children:[s.jsx("span",{className:"mrs-logo","aria-hidden":"true",children:r.logo??r.name.slice(0,1)}),s.jsx("span",{className:"mrs-model-name",dir:"auto",title:r.name,children:r.name}),r.effort&&s.jsx("span",{className:"mrs-effort","aria-hidden":"true",children:H.map((m,b)=>s.jsx("i",{"data-on":b<=H.indexOf(r.effort)||void 0,style:{height:4.5+b*1.5}},m))}),s.jsx("span",{className:"mrs-role",dir:"auto",title:r.role,children:s.jsx(A,{active:rr,children:r.role})}),s.jsx("b",{className:"mrs-mtime",children:$})]}),s.jsx(T,{open:y,id:h+"-model-"+t,children:y&&s.jsxs("div",{className:"mrs-md",children:[s.jsx("div",{className:"mrs-md-bar","aria-hidden":"true",children:o.map(m=>s.jsx("i",{style:{...M(m.color),flexGrow:m.durationMs}},m.id))}),s.jsx("p",{className:"mrs-md-facts",children:er.map((m,b)=>s.jsx("span",{children:m},b))}),r.note&&s.jsx("p",{className:"mrs-md-note",dir:"auto",children:r.note})]})})]},r.id)})}),s.jsxs("div",{className:"mrs-block mrs-foot",children:[f>0&&s.jsxs("button",{type:"button",className:"mrs-sources","aria-expanded":u==="sources","aria-controls":h+"-sources",onClick:()=>w(u==="sources"?void 0:"sources"),children:[s.jsx("span",{className:"mrs-stack","aria-hidden":"true",children:i.slice(0,4).map(r=>s.jsx("span",{className:"mrs-src",title:r.name,children:r.icon??r.name.slice(0,1)},r.id))}),s.jsx("span",{children:l?s.jsxs(s.Fragment,{children:["已搜索 ",f," 个来源"]}):s.jsxs(s.Fragment,{children:["Searched ",f," ",f===1?"source":"sources"]})})]}),s.jsx("button",{type:"button",className:"mrs-toggle","aria-label":B,title:B,"aria-expanded":u==="steps","aria-controls":h+"-steps",onClick:()=>w(u==="steps"?void 0:"steps"),children:s.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:s.jsx("path",{d:"M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"})})})]}),s.jsx(T,{id:h+"-steps",open:u==="steps",children:s.jsx("ol",{className:"mrs-steps","aria-label":B,children:e.map(r=>{const t=a.find(o=>o.id===r.modelId);return s.jsxs("li",{className:"mrs-step","data-running":r===v||void 0,style:M(r.color),children:[s.jsx("span",{className:"mrs-icon","aria-hidden":"true",children:r.icon??r.kind.slice(0,1)}),s.jsx("span",{className:"mrs-step-label",dir:"auto",title:r.label,children:s.jsx(A,{active:r===v,children:r.label})}),t&&s.jsx("span",{className:"mrs-step-model",title:t.name,children:t.logo??t.name.slice(0,1)}),s.jsx("span",{className:"mrs-step-time",children:N(r.durationMs)})]},r.id)})})}),f>0&&s.jsx(T,{id:h+"-sources",open:u==="sources",children:s.jsxs("ul",{className:"mrs-steps","aria-label":l?"来源":"Sources",children:[i.map(r=>s.jsxs("li",{className:"mrs-step",children:[s.jsx("span",{className:"mrs-src","aria-hidden":"true",children:r.icon??r.name.slice(0,1)}),s.jsx("span",{className:"mrs-step-label",dir:"auto",title:r.name,children:r.name}),r.detail&&s.jsx("span",{className:"mrs-src-detail",dir:"auto",title:r.detail,children:r.detail})]},r.id)),f>i.length&&s.jsxs("li",{className:"mrs-step mrs-src-more",children:["+",f-i.length,l?" 个来源":" more"]})]})}),s.jsx("span",{className:"mrs-sr","aria-live":"polite",children:!n&&K+" "+O+", "+G(e.length)})]})}function lr(e){var a;return s.jsxs(s.Fragment,{children:[s.jsx(ar,{name:"reasoning-summary",css:or}),(a=e.steps)!=null&&a.length?s.jsx(nr,{...e}):s.jsx(tr,{...e})]})}const or=`
.mrs{
 --mrs-ink:var(--mui-strong);--mrs-mid:var(--mui-muted);--mrs-sub:var(--mui-faint);--mrs-strong:var(--mui-text);
 --mrs-card:var(--mui-panel);--mrs-hair:var(--mui-line);--mrs-hover:var(--mui-wash);--mrs-rest:var(--mui-fill);
 --mrs-blue:var(--mui-blue);--mrs-focus:var(--mui-focus);--mrs-shadow:var(--mui-shadow-card);
 --mrs-ease:var(--mui-ease-glide);
 container:mrs / inline-size;display:grid;grid-template-columns:minmax(0,1fr);position:relative;width:100%;max-width:420px;margin-inline:auto;
 background:var(--mrs-card);border-radius:12px;box-shadow:var(--mrs-shadow);color:var(--mrs-mid);
 font:var(--mui-weight-regular) 13px/20px var(--mui-font);letter-spacing:normal;font-variant-numeric:tabular-nums;text-align:left;
}
[data-agent-tones=reference] .mrs{
 -webkit-font-smoothing:antialiased;text-size-adjust:100%;
}
.mrs :is(p,ul,ol){margin:0;padding:0;list-style:none}
.mrs button{border:0;background:transparent;color:inherit;padding:0;cursor:pointer;font:inherit;letter-spacing:inherit;border-radius:6px;-webkit-tap-highlight-color:transparent}
.mrs button:focus-visible{outline:2px solid var(--mrs-focus);outline-offset:-2px}
.mrs svg{display:block;flex:none}
.mrs :is(.mrs-block,.mrs-md,.mrs-steps){display:grid;grid-template-columns:minmax(0,1fr)}
.mrs .mrs-block{gap:12px;padding:14px 16px}
.mrs-head,.mrs-title,.mrs .mrs-foot,.mrs button:not(.mrs-toggle),.mrs-step{display:flex;align-items:center;gap:8px}
.mrs-head,.mrs .mrs-foot{justify-content:space-between;gap:12px}
.mrs .mrs-title{gap:6px;min-width:0}
.mrs :is(.mrs-label,.mrs-kind-name,.mrs-role,.mrs-model-name,.mrs-step-label,.mrs-src-detail,.mrs-preview){white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0}
.mrs .mrs-total,.mrs-mtime,.mrs-kind-time{flex:none}
.mrs b,.mrs-model-name{font-weight:var(--mui-weight-medium);color:var(--mrs-ink)}
.mrs-mark{width:16px;height:16px;display:grid;flex:none;place-content:center;grid-template-columns:repeat(3,3px);gap:1.5px}
.mrs-mark i{height:3px;border-radius:.75px;background:var(--mrs-blue);opacity:0;transition:opacity .24s}
.mrs-mark i[data-on]{opacity:1}
.mrs-mark[data-busy] i{animation:mrs-pixel 1.2s ease-in-out infinite both}
.mrs-live{background:linear-gradient(90deg,var(--mrs-mid) 0,var(--mrs-mid) 35%,var(--mrs-ink) 50%,var(--mrs-mid) 65%,var(--mrs-mid) 100%) 100% 0/260% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:mrs-shine 2s linear infinite}
.mrs-bar,.mrs-md-bar{display:flex;gap:2px;height:7px}
.mrs-seg,.mrs-rest,.mrs-md-bar i{flex-basis:0;border-radius:2px;background:var(--mrs-k)}
.mrs-seg{position:relative;min-width:4px;overflow:hidden;transition:opacity .2s}
.mrs-rest{background:var(--mrs-rest)}
.mrs-seg[data-dim]{opacity:.25}
.mrs-seg[data-running]::before,.mrs-seg[data-running]::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent) -48px 0/48px 100% no-repeat;animation:mrs-sweep 2.4s linear infinite}
.mrs-seg[data-running]::after{left:auto;width:12px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4));animation:mrs-glow 1.6s ease-in-out alternate infinite}
.mrs-grow{margin:-12px -8px 0;overflow:hidden;transition:height .36s var(--mrs-ease)}
.mrs-grow>div{display:flow-root;padding-top:12px}
.mrs-kinds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.mrs-kinds li{animation:mrs-in .36s var(--mrs-ease) both}
.mrs button.mrs-kind{cursor:default;width:100%;padding:4px 8px;text-align:left;transition:opacity .2s}
.mrs .mrs-kind[aria-pressed=true],.mrs .mrs-toggle:hover,.mrs .mrs-summary:hover{background:var(--mrs-hover)}
.mrs-kind[data-dim]{opacity:.45}
.mrs-kind-name,.mrs-step-label{flex:1}
.mrs-kind-time,.mrs-step-label{color:var(--mrs-strong)}
.mrs-icon,.mrs-logo,.mrs-src,.mrs-step-model,.mrs-toggle{display:grid;place-items:center;flex:none}
.mrs-icon{width:20px;height:20px;border-radius:5px;color:var(--mrs-k);background:color-mix(in srgb,var(--mrs-k) 12%,transparent)}
.mrs-icon svg,.mrs-logo svg{width:13px;height:13px}
.mrs .mrs-models,.mrs .mrs-foot,.mrs .mrs-steps{border-top:1px solid var(--mrs-hair)}
.mrs .mrs-models{padding-block:8px;gap:0}
.mrs-model{transition:opacity .24s}
.mrs-model[data-dim]{opacity:.4}
.mrs button.mrs-model-btn{width:calc(100% + 16px);margin-inline:-8px;padding:5px 8px;text-align:left}
.mrs-logo,.mrs-src{width:22px;height:22px;border-radius:6px;background:var(--mrs-card);box-shadow:var(--mrs-shadow)}
.mrs-model-name{max-width:62%}
.mrs-effort{display:flex;align-items:flex-end;gap:1.5px;padding-inline:2px;flex:none}
.mrs-effort i{width:2.5px;border-radius:.75px;background:color-mix(in srgb,var(--mrs-ink) 14%,transparent)}
.mrs-effort i[data-on]{background:var(--mrs-k)}
.mrs-role{margin-left:auto;flex-shrink:3}
.mrs-mtime{margin-left:-2px}
.mrs-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--mrs-ease)}
.mrs-more[data-open]{grid-template-rows:1fr}
.mrs-more-in{overflow:hidden;min-height:0}
.mrs .mrs-md{gap:6px;padding:2px 0 8px 30px}
.mrs-md-bar{height:4px}
.mrs-md-facts{display:flex;flex-wrap:wrap;gap:0 6px;font-size:12px;line-height:18px}
.mrs-md-facts span+span:before{content:"·";color:var(--mrs-sub);margin-right:6px}
.mrs-md-note{font-size:12px;line-height:17px;color:var(--mrs-sub)}
.mrs .mrs-foot{padding-block:10px}
.mrs button.mrs-sources{white-space:nowrap;min-width:0;height:30px;margin-left:-6px;padding:0 8px 0 6px}
.mrs :is(.mrs-sources,.mrs-toggle):is(:hover,[aria-expanded=true]){color:var(--mrs-strong)}
.mrs-stack{display:flex}
.mrs-src{overflow:hidden}
.mrs-stack .mrs-src+.mrs-src{margin-left:-4px}
.mrs-src svg,.mrs-step-model svg{width:12px;height:12px}
.mrs button.mrs-toggle{width:28px;height:28px;margin:0 -6px 0 auto}
.mrs .mrs-steps{padding:4px 12px 12px;gap:2px}
.mrs-step{min-height:30px;padding:0 4px;font-size:12px}
.mrs-step-model{width:14px;height:14px;opacity:.8}
.mrs-step-time,.mrs-src-detail,.mrs-src-more{color:var(--mrs-sub)}
.mrs-step[data-running] .mrs-step-time{color:var(--mrs-strong)}
.mrs-step-time{min-width:36px;text-align:right;flex:none}
.mrs-src-detail{max-width:45%;flex:none}
.mrs-sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
.mrs button.mrs-summary{padding:10px 12px;text-align:left;white-space:nowrap}
.mrs-preview{flex:1;color:var(--mrs-sub)}
.mrs .mrs-preview[data-tail]{text-overflow:clip}
.mrs-summary svg{transition:transform .32s var(--mrs-ease)}
.mrs-summary[aria-expanded=true] svg{transform:rotate(90deg)}
.mrs-body{padding:0 16px 12px 36px;overflow-wrap:anywhere;color:var(--mrs-strong)}
.mrs-body blockquote{margin:8px 0 0;padding-left:10px;border-left:2px solid var(--mrs-hair);color:var(--mrs-mid);white-space:pre-wrap}
@container mrs (max-width:340px){
 .mrs .mrs-block{padding-inline:14px}
 .mrs-role{display:none}
 .mrs-mtime{margin-left:auto}
}
.mrs-seg[data-fresh]{animation:mrs-reveal .7s var(--mrs-ease) both}
@keyframes mrs-reveal{from{clip-path:inset(0 100% 0 0 round 2px)}to{clip-path:inset(0 round 2px)}}
@keyframes mrs-in{from{opacity:0;transform:translateY(4px)}}
@keyframes mrs-shine{from{background-position:100% 0}to{background-position:0 0}}
@keyframes mrs-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mrs-glow{from{opacity:.45}to{opacity:1}}
@keyframes mrs-sweep{to{background-position:calc(100% + 48px) 0}}
@media(prefers-reduced-motion:reduce){.mrs .mrs-live{background:none;-webkit-text-fill-color:currentColor}.mrs-seg[data-running]:before,.mrs-seg[data-running]:after{display:none}}
`;export{lr as R};
