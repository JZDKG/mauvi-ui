import{j as e,C as fe,r as s,u as be,a as ve}from"./index-FzI0B4i7.js";const oe={en:{system:"System prompt",tools:"Tool definitions",user:"You",assistant:"Agent",tool:"Tool result",file:"File",summary:"Summary"},zh:{system:"系统提示",tools:"工具定义",user:"你",assistant:"助手",tool:"工具结果",file:"文件",summary:"摘要"}},we=["user","assistant","tool","file","summary"],N=a=>Number.isFinite(a)?Math.max(0,Math.round(a)):0,q=a=>a.reduce((l,p)=>l+N(p.tokens),0),x=a=>a<1e3?String(a):Number((a/1e3).toFixed(a<1e5?1:0))+"K",z=a=>({"--mcx-color":a.color??"var(--mcx-"+(a.kind??"tool")+")"});function se({solid:a,busy:l}){return e.jsx("span",{className:"mcx-mark","data-busy":l||void 0,"aria-hidden":"true",children:Array.from({length:9},(p,n)=>e.jsx("i",{"data-on":a||[1,3,5,6,8].includes(n)||void 0,style:{animationDelay:(Math.floor(n/3)+n%3)*120+"ms"}},n))})}function G({item:a}){return e.jsx("span",{className:"mcx-icon","data-person":a.kind==="user"||void 0,children:a.icon??(a.kind==="user"||a.kind==="assistant"?e.jsx(se,{solid:a.kind==="user"}):e.jsx("span",{className:"mcx-swatch"}))})}function me({app:a}){return e.jsx("span",{className:"mcx-app",style:{background:a.background},children:a.icon??a.name.slice(0,1)})}function ye({item:a,top:l,zh:p}){var f;const n=a.entries??[];return e.jsxs("div",{className:"mcx-card",role:"tooltip",style:{...z(a),top:l},children:[e.jsxs("span",{className:"mcx-card-head",children:[e.jsx("span",{className:"mcx-card-title",dir:"auto",children:n.length?p?n.length+" 条记录合并为摘要":n.length+" entries in one summary":a.label}),e.jsx("span",{className:"mcx-card-meta",children:n.length?e.jsxs(e.Fragment,{children:[x(q(n))," → ",x(a.tokens)]}):e.jsxs(e.Fragment,{children:[x(a.tokens)," tokens"]})})]}),n.length?e.jsx("ul",{className:"mcx-card-list",children:n.slice(0,8).map(o=>e.jsxs("li",{style:z(o),children:[e.jsx(G,{item:o}),e.jsx("span",{className:"mcx-card-name",dir:"auto",children:o.label}),e.jsx("span",{className:"mcx-card-num",children:x(N(o.tokens))})]},o.id))}):e.jsx("ul",{className:"mcx-card-apps",children:(f=a.apps)==null?void 0:f.map(o=>e.jsxs("li",{children:[e.jsx(me,{app:o}),e.jsx("span",{className:"mcx-card-name",dir:"auto",children:o.name})]},o.name))}),n.length>8&&e.jsx("span",{className:"mcx-card-more",children:p?"另有 "+(n.length-8)+" 条":e.jsxs(e.Fragment,{children:["and ",n.length-8," more"]})})]})}function ke({event:a,renderSummary:l,locale:p}){var g;const[n,f]=s.useState(!1),o=s.useId(),E=p==="zh",u=a.status??"compacted",i=(g=a.summary)!=null&&g.trim()?a.summary:void 0,b=N(a.beforeTokens).toLocaleString("en-US"),v=a.afterTokens==null?"":" → "+N(a.afterTokens).toLocaleString("en-US"),c=e.jsxs(e.Fragment,{children:[e.jsx("span",{children:a.trigger==="manual"?E?"手动压缩":"Manual compaction":E?"自动压缩":"Auto compaction"}),e.jsxs("span",{className:"mcx-count",children:[b,u==="compacted"&&v," tokens"]}),u!=="compacted"&&e.jsx("span",{children:u==="pending"?E?"压缩中":"Compacting":u==="failed"?E?"压缩失败":"Failed":E?"无需压缩":"No change"})]});return e.jsxs("div",{className:"mui-anim mcx mcx-history",lang:p,onKeyDown:S=>{var y;S.key==="Escape"&&n&&(f(!1),(y=S.currentTarget.querySelector("button"))==null||y.focus())},children:[e.jsx("div",{className:"mcx-divider",children:i?e.jsxs("button",{className:"mcx-event",type:"button","aria-controls":o,"aria-expanded":n,onClick:()=>f(!n),children:[c,e.jsx("svg",{"aria-hidden":"true",width:"14",height:"14",viewBox:"0 0 16 16",children:e.jsx("path",{d:"m5 3 5 5-5 5",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})})]}):e.jsx("span",{className:"mcx-event",children:c})}),i&&e.jsx("div",{id:o,className:"mcx-details","data-open":n||void 0,"aria-hidden":!n,inert:!n,children:e.jsx("div",{children:e.jsx("div",{className:"mcx-summary-body",children:l?l(i):i})})})]})}function je(a,l){const p=s.useRef(a),[n,f]=s.useState(),[o,E]=s.useState();s.useLayoutEffect(()=>{const i=p.current;if(p.current=a,i===a)return;const b=a.find(v=>{var c;return((c=v.entries)==null?void 0:c.length)&&!i.some(g=>g.id===v.id)&&v.entries.some(g=>i.some(S=>S.id===g.id))});b&&(E(b),l||f({id:b.id,remaining:1}))},[a,l]);const u=!l&&a.some(i=>i.id===(n==null?void 0:n.id))?n==null?void 0:n.id:void 0;return s.useLayoutEffect(()=>{if(!u){f(void 0);return}const i=performance.now();let b;function v(c){const g=Math.max(0,(c-i)/950);if(g>=1){f(void 0);return}f({id:u,remaining:(1-g)**3}),b=requestAnimationFrame(v)}return b=requestAnimationFrame(v),()=>cancelAnimationFrame(b)},[u]),{fold:u?n:void 0,receipt:!u&&a.some(i=>i.id===(o==null?void 0:o.id))?o:void 0}}function Ne({segments:a=[],title:l,model:p,locale:n="en",limit:f=2e5,threshold:o,rows:E=7,onCompact:u,status:i,compactingIds:b}){var ee,ae;const v=s.useId(),c=n==="zh",g=be(),S=ve(),y=S.busy||i==="pending",K=!y&&(i==="failed"||i===void 0&&S.failed),k=N(f)||2e5,P=Math.min(k,N(o??k*.8)),{fold:d,receipt:T}=je(a,g),B=a.map(t=>{const r=N(t.tokens);return d&&d.id===t.id?r+(q(t.entries??[])-r)*d.remaining:r}),C=Math.round(B.reduce((t,r)=>t+r,0)),J=C>=P,V=a.filter(t=>b?b.includes(t.id):t.kind!=="system"&&t.kind!=="tools"),A=s.useRef(null),[Q,D]=s.useState(),[O,X]=s.useState(),[M,I]=s.useState(),[xe,L]=s.useState(),[de,le]=s.useState(0);s.useEffect(()=>{M&&!a.some(t=>t.id===M)&&I(void 0)},[M,a]);const R=a.some(t=>t.id===Q)?Q:a.some(t=>t.id===O)?O:void 0,pe=a.some(t=>t.id===O)?O:(ee=a.at(-1))==null?void 0:ee.id,Z=t=>{var r,h;return!!((r=t.apps)!=null&&r.length||(h=t.entries)!=null&&h.length)&&t.id!==(d==null?void 0:d.id)},w=a.find(t=>t.id===(M??R)&&t.id!==xe&&Z(t)),he=(ae=a.at(-1))==null?void 0:ae.id;s.useLayoutEffect(()=>{const t=A.current;t&&t.scrollTo({top:y?0:t.scrollHeight,behavior:g?"instant":"smooth"})},[he,y,g]),s.useLayoutEffect(()=>{const t=A.current;if(!t||!w)return;const r=t.children[a.indexOf(w)],h=()=>le(t.offsetTop+r.offsetTop+r.offsetHeight-t.scrollTop+2);return h(),t.addEventListener("scroll",h),()=>t.removeEventListener("scroll",h)},[w,a]),s.useEffect(()=>{if(!M)return;const t=h=>{var j;(!(h.target instanceof Element)||!((j=A.current)!=null&&j.contains(h.target.closest(".mcx-row[data-card]"))))&&I(void 0)};function r(h){h.key==="Escape"&&(L(M),I(void 0))}return document.addEventListener("pointerdown",t),document.addEventListener("keydown",r),()=>{document.removeEventListener("pointerdown",t),document.removeEventListener("keydown",r)}},[M]);const $=t=>{L(M===t?t:void 0),I(M===t?void 0:t)},ue=l??(c?"上下文用量":"Context window"),W=(T==null?void 0:T.entries)??[],ge=T?(c?"已将 "+W.length+" 条记录压缩，":"Compacted "+W.length+" entries, ")+x(q(W))+(c?" → ":" to ")+x(T.tokens)+" tokens":"";return e.jsxs("section",{className:"mui-anim mcx",lang:n,"aria-labelledby":v,onKeyDown:t=>{t.key==="Escape"&&(L(w==null?void 0:w.id),I(void 0))},children:[e.jsxs("header",{className:"mcx-bar",children:[e.jsx("span",{className:"mcx-title",id:v,dir:"auto",children:ue}),p&&e.jsx("span",{className:"mcx-model",dir:"auto",children:p}),e.jsxs("span",{className:"mcx-state",children:[y?e.jsxs("span",{className:"mcx-badge","data-tone":"busy",children:[e.jsx(se,{busy:!0}),c?"压缩中 ":"Compacting ",V.length]},"busy"):(K||J||i==="noop")&&e.jsx("span",{className:"mcx-badge","data-tone":"warn",children:K?c?"压缩失败":"Failed":i==="noop"?c?"无需压缩":"No change":c?"接近上限":"Near the limit"},"notice"),e.jsxs("span",{className:"mcx-pct","data-over":J||void 0,children:[Math.round(100*C/k),"%"]})]})]}),e.jsxs("div",{className:"mcx-meter",role:"meter","aria-label":c?"已用上下文":"Context used","aria-valuemin":0,"aria-valuemax":k,"aria-valuenow":Math.min(C,k),"aria-valuetext":x(C)+" of "+x(k)+" tokens",children:[e.jsx("div",{className:"mcx-track",children:a.map((t,r)=>e.jsx("span",{className:"mcx-slice","data-on":R===t.id||void 0,"data-dim":R&&R!==t.id||void 0,"data-fold":(d==null?void 0:d.id)===t.id||void 0,"data-going":y&&V.includes(t)||void 0,onMouseEnter:()=>{D(t.id),L(void 0)},onMouseLeave:()=>D(void 0),style:{...z(t),width:B[r]/Math.max(C,k)*100+"%"}},t.id))}),e.jsx("span",{className:"mcx-mark-line","aria-hidden":"true",style:{left:P/k*100+"%"}})]}),e.jsxs("div",{className:"mcx-meta",children:[e.jsxs("span",{children:[e.jsx("b",{children:x(C)}),c?" / ":" of ",x(k)]}),e.jsx("span",{className:"mcx-meta-end",children:x(Math.max(0,k-C))+(c?" 可用 · 压缩阈值 ":" left · compacts at ")+x(P)})]}),e.jsxs("ul",{className:"mcx-list",ref:A,style:{height:32*Math.max(1,N(E))},"aria-label":c?"上下文条目":"Entries in the context",children:[!a.length&&e.jsx("li",{className:"mcx-empty",children:c?"暂无记录":"No entries"}),a.map((t,r)=>{const{kind:h="tool",entries:j=[],apps:H=[],label:_,id:F}=t,te=y&&V.includes(t),ne=(d==null?void 0:d.id)===F,U=Z(t),ce=x(q(j));return e.jsxs("li",{className:"mcx-row","data-kind":h,"data-on":R===F||void 0,"data-going":te||void 0,"data-fold":ne||void 0,"data-card":U||void 0,"aria-expanded":U?(w==null?void 0:w.id)===F:void 0,tabIndex:pe===F?0:-1,"aria-label":oe[n][h]+", "+_+", "+x(N(t.tokens))+" tokens"+(j.length?", was "+ce:"")+(te?c?"，压缩中":", being compacted":""),style:z(t),onMouseEnter:()=>{D(F),L(void 0)},onMouseLeave:()=>D(void 0),onClick:()=>{U&&$(F)},onFocus:m=>{m.target.matches(":focus-visible")&&(X(F),L(void 0))},onBlur:()=>X(void 0),onKeyDown:m=>{var ie,re;const Y={Home:0,End:a.length-1,ArrowUp:r-1,ArrowDown:r+1};Object.hasOwn(Y,m.key)?(m.preventDefault(),D(void 0),(re=(ie=A.current)==null?void 0:ie.children[Math.max(0,Math.min(a.length-1,Y[m.key]))])==null||re.focus()):U&&(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),$(F))},children:[e.jsxs("span",{className:"mcx-line",children:[e.jsx(G,{item:t}),e.jsx("span",{className:"mcx-label",dir:"auto",title:H.length?void 0:_,children:_}),!!H.length&&e.jsxs("span",{className:"mcx-apps","aria-hidden":"true",children:[H.slice(0,3).map(m=>e.jsx(me,{app:m},m.name)),H.length>3&&e.jsxs("span",{className:"mcx-app-more",children:["+",H.length-3]})]}),!!j.length&&e.jsxs("span",{className:"mcx-was",children:[j.length,c?" 条 · ":e.jsxs(e.Fragment,{children:[" ",j.length===1?"entry":"entries"," · "]}),e.jsx("s",{children:ce})]}),e.jsx("span",{className:"mcx-tokens",children:x(Math.round(B[r]))})]}),ne&&e.jsx("span",{className:"mcx-ghosts","aria-hidden":"true",style:{height:j.length*32*d.remaining},children:j.map((m,Y)=>e.jsxs("span",{className:"mcx-ghost",style:{...z(m),opacity:Math.max(0,1.3*d.remaining-.3),transform:"translateY("+-32*(Y+1)*(1-d.remaining)+"px)"},children:[e.jsx(G,{item:m}),e.jsx("span",{className:"mcx-label",dir:"auto",children:m.label}),e.jsx("span",{className:"mcx-tokens",children:x(N(m.tokens))})]},m.id))})]},F)})]}),e.jsxs("footer",{className:"mcx-foot",children:[e.jsx("span",{className:"mcx-legend","aria-hidden":"true",children:we.map(t=>e.jsxs("span",{className:"mcx-key",style:z({kind:t}),children:[e.jsx("span",{className:"mcx-swatch"}),!c&&t==="tool"?"Tools":!c&&t==="file"?"Files":oe[n][t]]},t))}),u&&e.jsx("button",{type:"button",className:"mcx-btn",disabled:y||!a.length,onClick:()=>void S.run(()=>u(a)),children:K?c?"重试":"Retry":c?"立即压缩":"Compact now"})]}),w&&e.jsx(ye,{item:w,top:de,zh:c}),e.jsx("span",{className:"mcx-sr",role:"status","aria-live":"polite",children:K?c?"压缩失败":"Compaction failed":ge})]})}function Fe(a){return e.jsxs(e.Fragment,{children:[e.jsx(fe,{name:"context-compaction",css:Ee}),a.event?e.jsx(ke,{...a,event:a.event},a.event.id):e.jsx(Ne,{...a})]})}const Ee=`
.mcx{
 --mcx-card:var(--mui-bg);--mcx-strong:var(--mui-text);--mcx-ink:var(--mui-text);--mcx-text:var(--mui-muted);--mcx-muted:var(--mui-faint);
 --mcx-track:var(--mui-surface-2);--mcx-edge:var(--mui-border);--mcx-hover:var(--mui-surface-2);--mcx-faint:var(--mui-border-strong);
 --mcx-blue:var(--mui-blue);--mcx-amber:var(--mui-amber);--mcx-focus:var(--mui-blue);--mcx-sheen:#ffffff80;--mcx-system:var(--mui-faint);
 --mcx-tools:#e8b000;--mcx-user:#ee3e9e;--mcx-assistant:#0190fe;--mcx-tool:#13b3a0;--mcx-file:#a651f0;--mcx-summary:#5fc88a;
 --mcx-paper:var(--mui-bg);--mcx-outline:var(--mui-border-strong);--mcx-flap:var(--mui-surface-2);--mcx-app-edge:var(--mui-border);
 --mcx-shadow:var(--mui-shadow-sm);--mcx-pop:var(--mui-shadow);--mcx-ease:cubic-bezier(.32,.72,.24,1);
 position:relative;display:grid;min-width:0;width:100%;max-width:460px;margin-inline:auto;padding:14px 16px 6px;
 border-radius:10px;box-shadow:var(--mcx-shadow);background:var(--mcx-card);container:mcx / inline-size;
 font:400 13px/20px var(--mui-font);text-align:left;color:var(--mcx-text);letter-spacing:normal;
}
[data-agent-tones=reference] .mcx{
 --mcx-card:#fff;--mcx-strong:#000;--mcx-ink:rgba(0,0,0,.88);--mcx-text:rgba(0,0,0,.61);--mcx-muted:rgba(0,0,0,.45);
 --mcx-faint:rgba(0,0,0,.27);--mcx-track:rgba(0,0,0,.04);--mcx-edge:rgba(0,0,0,.06);--mcx-hover:rgba(0,0,0,.03);
 --mcx-blue:rgba(0,96,226,.78);--mcx-amber:#e08a00;--mcx-focus:rgba(0,96,226,.7);--mcx-sheen:rgba(255,255,255,.7);
 --mcx-system:rgba(0,0,0,.3);--mcx-flap:#ececef;--mcx-outline:rgba(0,0,0,.2);--mcx-app-edge:rgba(0,0,0,.1);
 --mcx-shadow:0 0 0 .5px var(--mcx-edge),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --mcx-pop:0 0 0 .5px rgba(0,0,0,.08),0 8px 20px -8px rgba(0,0,0,.14),0 2px 6px -2px rgba(0,0,0,.06);
 font-family:Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased
}
[data-theme=dark] .mcx{
 --mcx-tools:#e6c24d;--mcx-user:#f06db5;--mcx-assistant:#4fb0fe;--mcx-tool:#4fc3b4;--mcx-file:#b98af0;--mcx-summary:#7dcf9f;
 --mcx-paper:#3a3a3e;--mcx-flap:#4a4a50;--mcx-outline:rgba(255,255,255,.16);--mcx-sheen:rgba(255,255,255,.14)
}
[data-theme=dark] [data-agent-tones=reference] .mcx,[data-theme=dark][data-agent-tones=reference] .mcx{
 --mcx-card:#1c1c1e;--mcx-strong:#fff;--mcx-ink:rgba(255,255,255,.9);--mcx-text:rgba(255,255,255,.62);--mcx-muted:rgba(255,255,255,.46);
 --mcx-faint:rgba(255,255,255,.3);--mcx-track:rgba(255,255,255,.06);--mcx-edge:rgba(255,255,255,.08);--mcx-hover:rgba(255,255,255,.05);
 --mcx-blue:rgba(77,141,255,.85);--mcx-amber:#ffb35c;--mcx-focus:rgba(77,141,255,.8);--mcx-system:rgba(255,255,255,.4);
 --mcx-flap:#4a4a50;--mcx-outline:rgba(255,255,255,.16);--mcx-app-edge:rgba(255,255,255,.14);--mcx-sheen:rgba(255,255,255,.14);
 --mcx-shadow:0 0 0 .5px var(--mcx-edge),0 1px 2px rgba(0,0,0,.4);
 --mcx-pop:0 0 0 .5px rgba(255,255,255,.1),0 8px 20px -8px rgba(0,0,0,.5),0 2px 6px -2px rgba(0,0,0,.3)
}
.mcx ul{margin:0;padding:0;list-style:none}
.mcx :is(.mcx-bar,.mcx-state,.mcx-line,.mcx-ghost,.mcx-foot,.mcx-event,.mcx-divider){display:flex;align-items:center;gap:8px;min-width:0}
.mcx :is(.mcx-model,.mcx-title,.mcx-meta-end,.mcx-label,.mcx-card-title,.mcx-card-name){min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-app-more,.mcx-card-num,.mcx-card-meta,.mcx-count){font-variant-numeric:tabular-nums}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-card-meta,.mcx-legend,.mcx-card-more){font-size:12px;line-height:16px;color:var(--mcx-muted)}
.mcx-bar{min-height:20px;margin-bottom:12px}
.mcx-title{font-weight:500;color:var(--mcx-strong)}
.mcx-model,.mcx-badge{height:20px;border-radius:6px;font-size:12px;font-weight:500}
.mcx-model{max-width:40%;padding-inline:6px;background:var(--mcx-track)}
.mcx-state{flex:none;margin-left:auto}
.mcx-badge{display:inline-flex;align-items:center;gap:5px;padding:0 7px 0 5px;white-space:nowrap;background:color-mix(in srgb,var(--mcx-blue) 11%,transparent);color:color-mix(in srgb,var(--mcx-blue) 85%,var(--mcx-strong));animation:mcx-fade .24s ease both}
.mcx-badge[data-tone=warn]{padding-left:7px;background:color-mix(in srgb,var(--mcx-amber) 14%,transparent);color:var(--mcx-amber)}
.mcx .mcx-pct,.mcx-meta b{font-weight:500;color:var(--mcx-ink)}
.mcx-pct{min-width:34px;text-align:right;transition:color .2s}
.mcx .mcx-pct[data-over]{color:var(--mcx-amber)}
.mcx-mark{display:grid;flex:none;width:16px;height:16px;place-content:center;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;gap:1.5px}
.mcx-mark i{background:var(--mcx-color,var(--mcx-blue));border-radius:.75px;opacity:0}
.mcx-mark i[data-on]{opacity:1}
.mcx-mark[data-busy] i[data-on]{animation:mcx-pixel 1.2s ease-in-out infinite both}
.mcx-meter{position:relative;padding-block:4px}
.mcx-track{display:flex;gap:1px;height:8px;overflow:hidden;border-radius:3px;background:var(--mcx-track)}
.mcx-slice{position:relative;flex:none;min-width:0;overflow:hidden;background:var(--mcx-color);transition:opacity .2s,filter .2s;animation:mcx-grow .7s var(--mcx-ease) both}
.mcx-slice[data-on]{filter:saturate(1.15) brightness(.95)}
.mcx-slice[data-dim]{opacity:.35}
.mcx-mark-line{position:absolute;inset-block:0;width:0;margin-left:-.5px;border-left:1px dashed var(--mcx-amber);opacity:.8;pointer-events:none}
.mcx-meta{display:flex;justify-content:space-between;gap:12px;min-width:0;margin:4px 0 10px;white-space:nowrap}
.mcx .mcx-list{position:relative;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;margin-inline:-8px}
.mcx-empty{display:grid;height:100%;place-items:center;color:var(--mcx-muted)}
.mcx-row{position:relative;display:block;border-radius:6px;outline:none;cursor:default;transition:background-color .16s;animation:mcx-in .32s var(--mcx-ease) both}
.mcx-row[data-on],.mcx-event:is(button):hover{background:var(--mcx-hover)}
.mcx-row[data-card]{cursor:pointer}
.mcx-row:focus-visible,.mcx button:focus-visible{outline:2px solid var(--mcx-focus);outline-offset:-2px}
.mcx-line,.mcx-ghost{height:32px;padding-inline:8px}
.mcx-line{isolation:isolate}
.mcx-icon,.mcx-app{display:grid;flex:none;place-items:center;color:var(--mcx-color)}
.mcx-icon{width:16px;height:20px}
.mcx-icon[data-person]{--mcx-color:var(--mcx-ink)}
.mcx-glyph{display:block;width:16px;height:16px}
.mcx-doc{display:block;width:16px;height:20px;overflow:visible;filter:drop-shadow(0 .5px .5px rgba(0,0,0,.1))}
.mcx-doc-page,.mcx-doc-fold{stroke:var(--mcx-outline);stroke-width:.75;fill:var(--mcx-paper)}
.mcx-doc-fold{fill:var(--mcx-flap);stroke-linejoin:round}
.mcx-doc-ext{font-family:inherit;font-weight:700;letter-spacing:.02em;fill:#0070d6}
[data-theme=dark] .mcx-doc-ext{fill:#4fb0fe}
.mcx .mcx-label{min-width:min(64px,30%);color:var(--mcx-ink);transition:color .2s}
.mcx-row:is([data-kind=system],[data-kind=tools]) .mcx-label{color:var(--mcx-text)}
.mcx-row[data-kind=summary] .mcx-label{font-weight:500}
.mcx-apps{display:inline-flex;flex:none;align-items:center;margin-left:-5px}
.mcx-app{width:18px;height:18px;border-radius:5px;background:var(--mcx-card);margin-left:-4px;box-shadow:0 0 0 1.5px var(--mcx-card),inset 0 0 0 .5px var(--mcx-app-edge);color:var(--mcx-ink)}
.mcx-app:first-child{margin-left:0}
.mcx-app svg{width:11px;height:11px}
.mcx-app-more{flex:none;margin-left:4px;height:18px;font-size:12px;line-height:18px;font-weight:500;color:var(--mcx-muted)}
.mcx-was{flex:none;white-space:nowrap}
.mcx-was s{text-decoration-color:var(--mcx-faint)}
.mcx-tokens{flex:none;min-width:40px;margin-left:auto;text-align:right}
.mcx-row[data-going] .mcx-label,.mcx-ghost .mcx-label{color:var(--mcx-muted)}
.mcx [data-going]::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 20%,var(--mcx-sheen) 50%,transparent 80%) -150% 0/60% 100% no-repeat;animation:mcx-sheen 1.3s ease-in-out infinite}
.mcx-row[data-going]::after{border-radius:inherit;background-image:linear-gradient(100deg,transparent 25%,color-mix(in srgb,var(--mcx-blue) 9%,transparent) 50%,transparent 75%)}
.mcx [data-fold]{animation:none}
.mcx-ghosts{display:block;position:relative;z-index:0}
.mcx-ghost{position:relative;will-change:transform,opacity}
.mcx-row[data-fold] .mcx-line{position:relative;z-index:1;border-radius:inherit;background:var(--mcx-card)}
.mcx .mcx-foot{gap:12px;margin-top:6px;padding:8px 0 4px;border-top:.5px solid var(--mcx-edge)}
.mcx-legend{display:flex;flex:auto;flex-wrap:wrap;gap:4px 12px;min-width:0}
.mcx-key{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}
.mcx-swatch{flex:none;width:10px;height:10px;margin-inline:3px;border-radius:3px;background:var(--mcx-color)}
.mcx-key .mcx-swatch{width:8px;height:8px;border-radius:2px}
.mcx button{cursor:pointer;font:inherit;border:0}
.mcx button.mcx-btn{flex:none;height:28px;padding-inline:10px;border-radius:6px;background:var(--mcx-card);box-shadow:var(--mcx-shadow);font-weight:500;color:var(--mcx-strong);transition:background-color .16s,opacity .16s}
.mcx button.mcx-btn:hover{background:#fafafa}
[data-theme=dark] .mcx button.mcx-btn:hover{background:rgba(255,255,255,.06)}
.mcx button.mcx-btn:disabled{opacity:.45;cursor:default}
.mcx button.mcx-btn:focus-visible{outline-offset:2px}
.mcx-card{position:absolute;left:8px;z-index:5;display:grid;gap:6px;width:min(300px,100% - 16px);padding:10px 12px 11px;border-radius:10px;background:var(--mcx-card);box-shadow:var(--mcx-pop);pointer-events:none;animation:mcx-card .16s var(--mcx-ease) both}
.mcx-card-head{display:flex;align-items:baseline;gap:8px;min-width:0}
.mcx-card-title{flex:auto;font-weight:500;color:var(--mcx-ink)}
.mcx-card-meta,.mcx-card-num{flex:none;color:var(--mcx-muted)}
.mcx-card-list,.mcx-card-apps{display:grid;gap:2px}
.mcx-card-apps{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px}
.mcx-card li{display:flex;align-items:center;gap:7px;min-width:0;height:22px;font-size:12px;line-height:16px}
.mcx-card-apps .mcx-app{box-shadow:inset 0 0 0 .5px var(--mcx-app-edge)}
.mcx-card-name{flex:auto}
.mcx-app-icon{display:grid;place-items:center;width:12px;height:12px;color:var(--mcx-text)}
.mcx-app-icon svg{display:block;width:100%;height:100%}
.mcx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mcx.mcx-history{padding:0;box-shadow:none;background:transparent}
.mcx-divider::before,.mcx-divider::after{content:"";height:1px;flex:1;background:var(--mcx-edge)}
.mcx .mcx-event{background:transparent;color:var(--mcx-text);border-radius:6px;flex-wrap:wrap;justify-content:center;padding:4px 6px;font-size:12px;gap:2px 6px}
.mcx-event svg{transition:transform .32s var(--mcx-ease)}
.mcx-event[aria-expanded=true] svg{transform:rotate(90deg)}
.mcx-details{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--mcx-ease)}
.mcx-details[data-open]{grid-template-rows:1fr}
.mcx-details>div{overflow:hidden}
.mcx-summary-body{margin:6px 12px 10px;padding-left:12px;border-left:2px solid var(--mcx-edge);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--mcx-ink)}
@container mcx (max-width:420px){
 .mcx-legend,.mcx-was{display:none}
 .mcx .mcx-foot{justify-content:flex-end}
}
@keyframes mcx-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mcx-sheen{from{background-position:-150% 0}to{background-position:250% 0}}
@keyframes mcx-in{from{opacity:0;transform:translateY(6px)}}
@keyframes mcx-grow{from{width:0}}
@keyframes mcx-fade{from{opacity:0}}
@keyframes mcx-card{from{opacity:0;transform:translateY(-3px) scale(.98)}}
`;export{Fe as C};
