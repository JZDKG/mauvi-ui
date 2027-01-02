import{j as e,C as ue,r,u as ge,b as fe,a as ve,O as be}from"./index-D1fMJjp4.js";const ne={en:{system:"System prompt",tools:"Tool definitions",user:"You",assistant:"Agent",tool:"Tool result",file:"File",summary:"Summary"},zh:{system:"系统提示",tools:"工具定义",user:"你",assistant:"助手",tool:"工具结果",file:"文件",summary:"摘要"}},we=["user","assistant","tool","file","summary"],k=a=>Number.isFinite(a)?Math.max(0,Math.round(a)):0,K=a=>a.reduce((l,p)=>l+k(p.tokens),0),s=a=>a<1e3?String(a):Number((a/1e3).toFixed(a<1e5?1:0))+"K",z=a=>({"--mcx-color":a.color??"var(--mcx-"+(a.kind??"tool")+")"});function ce({solid:a,busy:l}){return e.jsx("span",{className:"mcx-mark","data-busy":l||void 0,"aria-hidden":"true",children:Array.from({length:9},(p,i)=>e.jsx("i",{"data-on":a||[1,3,5,6,8].includes(i)||void 0,style:{animationDelay:(Math.floor(i/3)+i%3)*120+"ms"}},i))})}function G({item:a}){return e.jsx("span",{className:"mcx-icon","data-person":a.kind==="user"||void 0,children:a.icon??(a.kind==="user"||a.kind==="assistant"?e.jsx(ce,{solid:a.kind==="user"}):e.jsx("span",{className:"mcx-swatch"}))})}function oe({app:a}){return e.jsx("span",{className:"mcx-app",style:{background:a.background},children:a.icon??a.name.slice(0,1)})}function ye({item:a,top:l,zh:p}){var g;const i=a.entries??[];return e.jsxs("div",{className:"mcx-card",role:"tooltip",style:{...z(a),top:l},children:[e.jsxs("span",{className:"mcx-card-head",children:[e.jsx("span",{className:"mcx-card-title",dir:"auto",children:i.length?p?i.length+" 条记录合并为摘要":i.length+" entries in one summary":a.label}),e.jsx("span",{className:"mcx-card-meta",children:i.length?e.jsxs(e.Fragment,{children:[s(K(i))," → ",s(a.tokens)]}):e.jsxs(e.Fragment,{children:[s(a.tokens)," tokens"]})})]}),i.length?e.jsx("ul",{className:"mcx-card-list",children:i.slice(0,8).map(o=>e.jsxs("li",{style:z(o),children:[e.jsx(G,{item:o}),e.jsx("span",{className:"mcx-card-name",dir:"auto",children:o.label}),e.jsx("span",{className:"mcx-card-num",children:s(k(o.tokens))})]},o.id))}):e.jsx("ul",{className:"mcx-card-apps",children:(g=a.apps)==null?void 0:g.map(o=>e.jsxs("li",{children:[e.jsx(oe,{app:o}),e.jsx("span",{className:"mcx-card-name",dir:"auto",children:o.name})]},o.name))}),i.length>8&&e.jsx("span",{className:"mcx-card-more",children:p?"另有 "+(i.length-8)+" 条":e.jsxs(e.Fragment,{children:["and ",i.length-8," more"]})})]})}function ke({event:a,renderSummary:l,locale:p}){var u;const[i,g]=r.useState(!1),o=r.useId(),j=p==="zh",h=a.status??"compacted",c=(u=a.summary)!=null&&u.trim()?a.summary:void 0,f=k(a.beforeTokens).toLocaleString("en-US"),b=a.afterTokens==null?"":" → "+k(a.afterTokens).toLocaleString("en-US"),n=e.jsxs(e.Fragment,{children:[e.jsx("span",{children:a.trigger==="manual"?j?"手动压缩":"Manual compaction":j?"自动压缩":"Auto compaction"}),e.jsxs("span",{className:"mcx-count",children:[f,h==="compacted"&&b," tokens"]}),h!=="compacted"&&e.jsx("span",{children:h==="pending"?j?"压缩中":"Compacting":h==="failed"?j?"压缩失败":"Failed":j?"无需压缩":"No change"})]});return e.jsxs("div",{className:"mui-anim mcx mcx-history",lang:p,onKeyDown:M=>{var w;M.key==="Escape"&&i&&(g(!1),(w=M.currentTarget.querySelector("button"))==null||w.focus())},children:[e.jsx("div",{className:"mcx-divider",children:c?e.jsxs("button",{className:"mcx-event",type:"button","aria-controls":o,"aria-expanded":i,onClick:()=>g(!i),children:[n,e.jsx("svg",{"aria-hidden":"true",width:"14",height:"14",viewBox:"0 0 16 16",children:e.jsx("path",{d:"m5 3 5 5-5 5",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",fill:"none"})})]}):e.jsx("span",{className:"mcx-event",children:n})}),c&&e.jsx("div",{id:o,className:"mcx-details","data-open":i||void 0,"aria-hidden":!i,inert:!i,children:e.jsx("div",{children:e.jsx("div",{className:"mcx-summary-body",children:l?l(c):c})})})]})}function je(a,l){const p=r.useRef(a),[i,g]=r.useState(),[o,j]=r.useState();r.useLayoutEffect(()=>{const c=p.current;if(p.current=a,c===a)return;const f=a.find(b=>{var n;return((n=b.entries)==null?void 0:n.length)&&!c.some(u=>u.id===b.id)&&b.entries.some(u=>c.some(M=>M.id===u.id))});f&&(j(f),l||g({id:f.id,remaining:1}))},[a,l]);const h=!l&&a.some(c=>c.id===(i==null?void 0:i.id))?i==null?void 0:i.id:void 0;return r.useLayoutEffect(()=>{if(!h){g(void 0);return}const c=performance.now();let f;function b(n){const u=Math.max(0,(n-c)/950);if(u>=1){g(void 0);return}g({id:h,remaining:(1-u)**3}),f=requestAnimationFrame(b)}return f=requestAnimationFrame(b),()=>cancelAnimationFrame(f)},[h]),{fold:h?i:void 0,receipt:!h&&a.some(c=>c.id===(o==null?void 0:o.id))?o:void 0}}function Ne({segments:a=[],title:l,model:p,locale:i="en",limit:g=2e5,threshold:o,rows:j=7,onCompact:h,status:c,compactingIds:f}){var $,ee;const b=r.useId(),n=i==="zh",u=ge(),M=fe(),w=M.busy||c==="pending",q=!w&&(c==="failed"||c===void 0&&M.failed),y=k(g)||2e5,O=Math.min(y,k(o??y*.8)),{fold:m,receipt:L}=je(a,u),P=a.map(t=>{const x=k(t.tokens);return m&&m.id===t.id?x+(K(t.entries??[])-x)*m.remaining:x}),S=Math.round(P.reduce((t,x)=>t+x,0)),J=S>=O,B=a.filter(t=>f?f.includes(t.id):t.kind!=="system"&&t.kind!=="tools"),T=r.useRef(null),[Q,A]=r.useState(),[I,V]=r.useState(),[E,U]=r.useState(),[re,D]=r.useState(),[se,me]=r.useState(0);r.useEffect(()=>{E&&!a.some(t=>t.id===E)&&U(void 0)},[E,a]);const R=a.some(t=>t.id===Q)?Q:a.some(t=>t.id===I)?I:void 0,xe=a.some(t=>t.id===I)?I:($=a.at(-1))==null?void 0:$.id,X=t=>{var x,N;return!!((x=t.apps)!=null&&x.length||(N=t.entries)!=null&&N.length)&&t.id!==(m==null?void 0:m.id)},v=a.find(t=>t.id===(E??R)&&t.id!==re&&X(t)),de=(ee=a.at(-1))==null?void 0:ee.id;r.useLayoutEffect(()=>{const t=T.current;t&&t.scrollTo({top:w?0:t.scrollHeight,behavior:u?"instant":"smooth"})},[de,w,u]),r.useLayoutEffect(()=>{const t=T.current;if(!t||!v)return;const x=t.children[a.indexOf(v)],N=()=>me(t.offsetTop+x.offsetTop+x.offsetHeight-t.scrollTop+2);return N(),t.addEventListener("scroll",N),()=>t.removeEventListener("scroll",N)},[v,a]),ve(!!v,t=>{t==="escape"&&D(v==null?void 0:v.id),U(void 0)},{inside:()=>{var t;return Array.from(((t=T.current)==null?void 0:t.querySelectorAll(".mcx-row[data-card]"))??[])}});const Z=t=>{D(E===t?t:void 0),U(E===t?void 0:t)},le=l??(n?"上下文用量":"Context window"),W=(L==null?void 0:L.entries)??[],pe=L?(n?"已将 "+W.length+" 条记录压缩，":"Compacted "+W.length+" entries, ")+s(K(W))+(n?" → ":" to ")+s(L.tokens)+" tokens":"";return e.jsxs("section",{className:"mui-anim mcx",lang:i,"aria-labelledby":b,children:[e.jsxs("header",{className:"mcx-bar",children:[e.jsx("span",{className:"mcx-title",id:b,dir:"auto",children:le}),p&&e.jsx("span",{className:"mcx-model",dir:"auto",children:p}),e.jsxs("span",{className:"mcx-state",children:[w?e.jsxs("span",{className:"mcx-badge","data-tone":"busy",children:[e.jsx(ce,{busy:!0}),n?"压缩中 ":"Compacting ",B.length]},"busy"):(q||J||c==="noop")&&e.jsx("span",{className:"mcx-badge","data-tone":"warn",children:q?n?"压缩失败":"Failed":c==="noop"?n?"无需压缩":"No change":n?"接近上限":"Near the limit"},"notice"),e.jsxs("span",{className:"mcx-pct","data-over":J||void 0,children:[Math.round(100*S/y),"%"]})]})]}),e.jsxs("div",{className:"mcx-meter",role:"meter","aria-label":n?"已用上下文":"Context used","aria-valuemin":0,"aria-valuemax":y,"aria-valuenow":Math.min(S,y),"aria-valuetext":s(S)+" of "+s(y)+" tokens",children:[e.jsx("div",{className:"mcx-track",children:a.map((t,x)=>e.jsx("span",{className:"mcx-slice","data-on":R===t.id||void 0,"data-dim":R&&R!==t.id||void 0,"data-fold":(m==null?void 0:m.id)===t.id||void 0,"data-going":w&&B.includes(t)||void 0,onMouseEnter:()=>{A(t.id),D(void 0)},onMouseLeave:()=>A(void 0),style:{...z(t),width:P[x]/Math.max(S,y)*100+"%"}},t.id))}),e.jsx("span",{className:"mcx-mark-line","aria-hidden":"true",style:{left:O/y*100+"%"}})]}),e.jsxs("div",{className:"mcx-meta",children:[e.jsxs("span",{children:[e.jsx("b",{children:s(S)}),n?" / ":" of ",s(y)]}),e.jsx("span",{className:"mcx-meta-end",children:s(Math.max(0,y-S))+(n?" 可用 · 压缩阈值 ":" left · compacts at ")+s(O)})]}),e.jsxs("ul",{className:"mcx-list",ref:T,style:{height:32*Math.max(1,k(j))},"aria-label":n?"上下文条目":"Entries in the context",children:[!a.length&&e.jsx("li",{className:"mcx-empty",children:n?"暂无记录":"No entries"}),a.map((t,x)=>{const{kind:N="tool",entries:C=[],apps:H=[],label:_,id:F}=t,ae=w&&B.includes(t),te=(m==null?void 0:m.id)===F,Y=X(t),ie=s(K(C));return e.jsxs("li",{className:"mcx-row","data-kind":N,"data-on":R===F||void 0,"data-going":ae||void 0,"data-fold":te||void 0,"data-card":Y||void 0,"aria-expanded":Y?(v==null?void 0:v.id)===F:void 0,tabIndex:xe===F?0:-1,"aria-label":ne[i][N]+", "+_+", "+s(k(t.tokens))+" tokens"+(C.length?", was "+ie:"")+(ae?n?"，压缩中":", being compacted":""),style:z(t),onMouseEnter:()=>{A(F),D(void 0)},onMouseLeave:()=>A(void 0),onClick:()=>{Y&&Z(F)},onFocus:d=>{d.target.matches(":focus-visible")&&(V(F),D(void 0))},onBlur:()=>V(void 0),onKeyDown:d=>{be(d,T.current,".mcx-row",{loop:!1})?A(void 0):Y&&(d.key==="Enter"||d.key===" ")&&(d.preventDefault(),Z(F))},children:[e.jsxs("span",{className:"mcx-line",children:[e.jsx(G,{item:t}),e.jsx("span",{className:"mcx-label",dir:"auto",title:H.length?void 0:_,children:_}),!!H.length&&e.jsxs("span",{className:"mcx-apps","aria-hidden":"true",children:[H.slice(0,3).map(d=>e.jsx(oe,{app:d},d.name)),H.length>3&&e.jsxs("span",{className:"mcx-app-more",children:["+",H.length-3]})]}),!!C.length&&e.jsxs("span",{className:"mcx-was",children:[C.length,n?" 条 · ":e.jsxs(e.Fragment,{children:[" ",C.length===1?"entry":"entries"," · "]}),e.jsx("s",{children:ie})]}),e.jsx("span",{className:"mcx-tokens",children:s(Math.round(P[x]))})]}),te&&e.jsx("span",{className:"mcx-ghosts","aria-hidden":"true",style:{height:C.length*32*m.remaining},children:C.map((d,he)=>e.jsxs("span",{className:"mcx-ghost",style:{...z(d),opacity:Math.max(0,1.3*m.remaining-.3),transform:"translateY("+-32*(he+1)*(1-m.remaining)+"px)"},children:[e.jsx(G,{item:d}),e.jsx("span",{className:"mcx-label",dir:"auto",children:d.label}),e.jsx("span",{className:"mcx-tokens",children:s(k(d.tokens))})]},d.id))})]},F)})]}),e.jsxs("footer",{className:"mcx-foot",children:[e.jsx("span",{className:"mcx-legend","aria-hidden":"true",children:we.map(t=>e.jsxs("span",{className:"mcx-key",style:z({kind:t}),children:[e.jsx("span",{className:"mcx-swatch"}),!n&&t==="tool"?"Tools":!n&&t==="file"?"Files":ne[i][t]]},t))}),h&&e.jsx("button",{type:"button",className:"mcx-btn",disabled:w||!a.length,onClick:()=>void M.run(()=>h(a)),children:q?n?"重试":"Retry":n?"立即压缩":"Compact now"})]}),v&&e.jsx(ye,{item:v,top:se,zh:n}),e.jsx("span",{className:"mcx-sr",role:"status","aria-live":"polite",children:q?n?"压缩失败":"Compaction failed":pe})]})}function Se(a){return e.jsxs(e.Fragment,{children:[e.jsx(ue,{name:"context-compaction",css:Fe}),a.event?e.jsx(ke,{...a,event:a.event},a.event.id):e.jsx(Ne,{...a})]})}const Fe=`
.mcx{
 --mcx-card:var(--mui-panel);--mcx-strong:var(--mui-strong);--mcx-ink:var(--mui-text);--mcx-text:var(--mui-muted);--mcx-muted:var(--mui-faint);
 --mcx-track:var(--mui-fill);--mcx-edge:var(--mui-line);--mcx-hover:var(--mui-wash);--mcx-faint:var(--mui-placeholder);
 --mcx-blue:var(--mui-blue);--mcx-amber:var(--mui-amber);--mcx-focus:var(--mui-focus);--mcx-sheen:rgba(255,255,255,.7);--mcx-system:var(--mui-placeholder);
 --mcx-tools:var(--mui-warning);--mcx-user:#ee3e9e;--mcx-assistant:#0190fe;--mcx-tool:#13b3a0;--mcx-file:#a651f0;--mcx-summary:#5fc88a;
 --mcx-paper:var(--mui-bg);--mcx-outline:var(--mui-border-strong);--mcx-flap:#ececef;--mcx-app-edge:var(--mui-line-strong);
 --mcx-shadow:var(--mui-shadow-card);--mcx-pop:var(--mui-shadow-pop);--mcx-ease:var(--mui-ease-glide);
 position:relative;display:grid;min-width:0;width:100%;max-width:460px;margin-inline:auto;padding:14px 16px 6px;
 border-radius:10px;box-shadow:var(--mcx-shadow);background:var(--mcx-card);container:mcx / inline-size;
 font:var(--mui-weight-regular) 13px/20px var(--mui-font);text-align:left;color:var(--mcx-text);letter-spacing:normal;
}
:is(.dark,[data-theme="dark"]) .mcx{--mcx-user:#f06db5;--mcx-assistant:#4fb0fe;--mcx-tool:#4fc3b4;--mcx-file:#b98af0;--mcx-summary:#7dcf9f;
 --mcx-paper:#3a3a3e;--mcx-flap:#4a4a50;--mcx-outline:rgba(255,255,255,.16);--mcx-sheen:rgba(255,255,255,.14)
}
.mcx ul{margin:0;padding:0;list-style:none}
.mcx :is(.mcx-bar,.mcx-state,.mcx-line,.mcx-ghost,.mcx-foot,.mcx-event,.mcx-divider){display:flex;align-items:center;gap:8px;min-width:0}
.mcx :is(.mcx-model,.mcx-title,.mcx-meta-end,.mcx-label,.mcx-card-title,.mcx-card-name){min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-app-more,.mcx-card-num,.mcx-card-meta,.mcx-count){font-variant-numeric:tabular-nums}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-card-meta,.mcx-legend,.mcx-card-more){font-size:12px;line-height:16px;color:var(--mcx-muted)}
.mcx-bar{min-height:20px;margin-bottom:12px}
.mcx-title{font-weight:var(--mui-weight-medium);color:var(--mcx-strong)}
.mcx-model,.mcx-badge{height:20px;border-radius:6px;font-size:12px;font-weight:var(--mui-weight-medium)}
.mcx-model{max-width:40%;padding-inline:6px;background:var(--mcx-track)}
.mcx-state{flex:none;margin-left:auto}
.mcx-badge{display:inline-flex;align-items:center;gap:5px;padding:0 7px 0 5px;white-space:nowrap;background:color-mix(in srgb,var(--mcx-blue) 11%,transparent);color:color-mix(in srgb,var(--mcx-blue) 85%,var(--mcx-strong));animation:mcx-fade .24s ease both}
.mcx-badge[data-tone=warn]{padding-left:7px;background:color-mix(in srgb,var(--mcx-amber) 14%,transparent);color:var(--mcx-amber)}
.mcx .mcx-pct,.mcx-meta b{font-weight:var(--mui-weight-medium);color:var(--mcx-ink)}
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
.mcx-doc-ext{font-family:inherit;font-weight:var(--mui-weight-strong);letter-spacing:.02em;fill:#0070d6}
:is(.dark,[data-theme="dark"]) .mcx-doc-ext{fill:#4fb0fe}
.mcx .mcx-label{min-width:min(64px,30%);color:var(--mcx-ink);transition:color .2s}
.mcx-row:is([data-kind=system],[data-kind=tools]) .mcx-label{color:var(--mcx-text)}
.mcx-row[data-kind=summary] .mcx-label{font-weight:var(--mui-weight-medium)}
.mcx-apps{display:inline-flex;flex:none;align-items:center;margin-left:-5px}
.mcx-app{width:18px;height:18px;border-radius:5px;background:var(--mcx-card);margin-left:-4px;box-shadow:0 0 0 1.5px var(--mcx-card),inset 0 0 0 .5px var(--mcx-app-edge);color:var(--mcx-ink)}
.mcx-app:first-child{margin-left:0}
.mcx-app svg{width:11px;height:11px}
.mcx-app-more{flex:none;margin-left:4px;height:18px;font-size:12px;line-height:18px;font-weight:var(--mui-weight-medium);color:var(--mcx-muted)}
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
.mcx button.mcx-btn{flex:none;height:28px;padding-inline:10px;border-radius:6px;background:var(--mcx-card);box-shadow:var(--mcx-shadow);font-weight:var(--mui-weight-medium);color:var(--mcx-strong);transition:background-color .16s,opacity .16s}
.mcx button.mcx-btn:hover{background:#fafafa}
:is(.dark,[data-theme="dark"]) .mcx button.mcx-btn:hover{background:rgba(255,255,255,.06)}
.mcx button.mcx-btn:disabled{opacity:.45;cursor:default}
.mcx button.mcx-btn:focus-visible{outline-offset:2px}
.mcx-card{position:absolute;left:8px;z-index:5;display:grid;gap:6px;width:min(300px,100% - 16px);padding:10px 12px 11px;border-radius:10px;background:var(--mcx-card);box-shadow:var(--mcx-pop);pointer-events:none;animation:mcx-card .16s var(--mcx-ease) both}
.mcx-card-head{display:flex;align-items:baseline;gap:8px;min-width:0}
.mcx-card-title{flex:auto;font-weight:var(--mui-weight-medium);color:var(--mcx-ink)}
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
`;export{Se as C};
