import{r as F,j as e,C as ce,b as pe,I as we,c as he}from"./index-DFn4PPT9.js";const O=r=>Math.floor(r/60)+":"+String(Math.floor(r%60)).padStart(2,"0"),R=r=>r?"":void 0,$=r=>!r.added&&!r.removed,V=["net","del","add"],te=[0,1,2,3,4],ie=r=>r<1e3?r:String(+(r/1e3).toFixed(1))+"k";function ne(r){const n=new Map;for(const s of r){let o=n.get(s.file);o||(o={file:s.file,add:0,del:0,parts:[]},n.set(s.file,o)),o.add+=s.added,o.del+=s.removed,o.parts.push(s)}return Array.from(n.values())}function G(r,n=1/0,s=1){let o=0,t=0;for(const i of r){if(i.at>n)break;const l=Math.min(1,(n-i.at)/s),x=l*l*(3-2*l);o+=i.added*x,t+=i.removed*x}return{add:o,del:t,net:o-t}}function xe(r,n){var v;const s=r.edits.filter(h=>Number.isFinite(h.at)&&h.at>=0).sort((h,I)=>h.at-I.at),o=((v=s.at(-1))==null?void 0:v.at)??0,t=Math.max(1,o,Number.isFinite(r.duration)?r.duration:Math.ceil(o/60)*60||60),i=Math.min(t,Math.max(0,Number.isFinite(r.elapsed)?r.elapsed:o)),l=s.filter(h=>h.at<=i),x=G(s),p=Math.max(x.add,x.del,4)/4,m=10**Math.floor(Math.log10(p)),w=([1,2,2.5,5,10].find(h=>h*m>=p)??10)*m,b=h=>156-Math.max(0,h)/(w*4)*156,c=h=>h/t*n,k=t*.03,f=c(i),j={add:"",del:"",net:""};for(let h=0;;h=Math.min(f,h+2)){const I=h===f&&r.elapsed===void 0?x:G(l,h/(n||1)*t,k);for(const u of V)j[u]+=(h?"L":"M")+h.toFixed(1)+" "+b(I[u]).toFixed(1);if(h===f)break}return{step:w,x:c,y:b,ramp:k,paths:j,end:f,elapsed:i,duration:t,visible:l,rows:ne(l),peak:Math.max(1,...ne(s).map(h=>h.add+h.del)),sums:G(l)}}function Z({file:r}){const n=r.lastIndexOf("/")+1;return e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"mrw-dir",children:r.slice(0,n)}),e.jsx("span",{className:"mrw-file",children:r.slice(n)})]})}function fe({file:r}){const n=/\.(png|jpe?g|gif|svg|webp|avif|ico)$/i.test(r)?"image":/\.(csv|xlsx?)$/i.test(r)?"sheet":"code";return e.jsxs("svg",{className:"mrw-glyph","data-type":n,width:"14",height:"14",viewBox:"0 0 12 12",fill:"none","aria-hidden":"true",children:[e.jsx("path",{d:"M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z",fill:"currentColor",opacity:"0.45"}),e.jsx("path",{d:"M7.2 1v1.8c0 .55.45 1 1 1H10Z",fill:"currentColor"}),e.jsx("path",{d:"M4 6.6h4M4 8.6h2.6",stroke:"currentColor",strokeWidth:"1.1",strokeLinecap:"round"})]})}function se({lines:r,zh:n,scroll:s=!1}){return e.jsx("pre",{className:"mrw-diff",tabIndex:s?0:void 0,"aria-label":n?"变更行":"Changed lines",children:r.map(({kind:o,text:t},i)=>e.jsxs("code",{"data-kind":o,children:[e.jsx("span",{"aria-hidden":"true",children:o==="ctx"?" ":o==="add"?"+":"−"}),t]},i))})}function ue({activity:r,zh:n}){var re,ae;const s=F.useId(),o=F.useRef(null),[t,i]=F.useState(0);F.useLayoutEffect(()=>{const a=o.current,g=()=>i(a.clientWidth);g();const S=new ResizeObserver(g);return S.observe(a),()=>S.disconnect()},[]);const[l,x]=F.useState(-1),p=F.useRef(!1),[m,w]=F.useState(""),{step:b,x:c,y:k,ramp:f,paths:j,end:v,elapsed:h,duration:I,visible:u,rows:y,peak:A,sums:P}=F.useMemo(()=>xe(r,t),[r,t]),{live:E=!1,agent:z,context:W}=r,d=u[l],M=m||(d==null?void 0:d.file),C=E?(re=u.at(-1))==null?void 0:re.file:void 0,L=Math.max(1,Math.min(Math.max(y.length,100),Math.floor(r.maxRows||7))),D=d?c(Math.min(d.at+f,h)):v,B=d?G(u.slice(0,l+1)):P,_=!d&&r.elapsed!==void 0?G(u,h,f):B,T=Math.min(236,t+40),K=D>t/2?Math.max(-36,D-T-14):Math.min(t-T,D+14),Y=n?"新增":"Added",J=n?"删除":"Removed",de=W?" · "+W:"",le=z.id&&z.id!=="frontend"?Array.from(z.id).reduce((a,g)=>a*31+g.charCodeAt(0)&511,0)|16:341;function Q(a){p.current=!1;const g=(a-o.current.getBoundingClientRect().left)/t*I;let S=-1;u.forEach((H,N)=>{(S===-1||Math.abs(H.at-g)<Math.abs(u[S].at-g))&&(S=N)}),x(S)}const ee=m&&u.filter(a=>a.file===m).map((a,g)=>e.jsx("span",{className:"mrw-pin","data-kind":$(a)?"bin":a.added>=a.removed?"add":"del","aria-hidden":"true",style:{left:c(a.at)}},g)),me=Math.max(7,...y.map(a=>String(a.add).length+String(a.del).length+3));return e.jsxs(e.Fragment,{children:[e.jsxs("header",{className:"mrw-head",children:[e.jsx("span",{className:"mrw-tile",children:e.jsx("span",{className:"mrw-mark","aria-hidden":"true","data-busy":R(E),children:Array.from({length:9},(a,g)=>e.jsx("i",{"data-on":R(!!(le&1<<g)),style:{animationDelay:(Math.floor(g/3)+g%3)*120+"ms"}},g))})}),e.jsxs("div",{className:"mrw-heading",children:[e.jsxs("h3",{className:"mrw-title",title:z.name+de,children:[e.jsx("span",{className:"mrw-name",children:z.name}),W&&e.jsxs("span",{className:"mrw-context",children:[" · ",W]})]}),e.jsx("p",{className:"mrw-status","aria-live":"polite",children:E?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"mrw-editing",children:n?"编辑中":"Editing"}),C&&e.jsx(Z,{file:C})]}):n?"完成 · "+u.length+" 次编辑，用时 "+O(h):"Done · "+u.length+(u.length===1?" edit":" edits")+" in "+O(h)})]}),e.jsxs("p",{className:"mrw-totals",children:[e.jsx("span",{className:"mrw-add",children:"+"+P.add}),e.jsx("span",{className:"mrw-del",children:"−"+P.del}),e.jsx("span",{className:"mrw-across",children:n?y.length+" 个文件":e.jsxs(e.Fragment,{children:["across ",y.length," ",y.length===1?"file":"files"]})})]})]}),e.jsxs("div",{className:"mrw-body",children:[e.jsx("div",{className:"mrw-scale","aria-hidden":"true",children:te.map(a=>e.jsx("span",{style:{top:a*25+"%"},children:ie((4-a)*b)},a))}),e.jsxs("div",{ref:o,className:"mrw-main",tabIndex:0,role:"group","aria-label":z.name+(n?" · 用方向键逐次查看编辑":" – lines added and removed over time; use the arrow keys to step through the edits"),"aria-describedby":s+"-tip","data-hover":R(!!d),onPointerMove:a=>Q(a.clientX),onPointerDown:a=>{a.pointerType==="touch"&&(a.currentTarget.focus({preventScroll:!0}),Q(a.clientX))},onPointerCancel:()=>x(-1),onPointerLeave:a=>{!p.current&&a.pointerType!=="touch"&&x(-1)},onBlur:()=>x(-1),onKeyDown:a=>{const g=u.length-1;switch(a.key){case"Escape":x(-1);break;case"Home":x(0);break;case"End":x(g);break;case"ArrowRight":x(l<0?g:Math.min(l+1,g));break;case"ArrowLeft":x(l<0?g:Math.max(l-1,0));break;default:return}p.current=a.key!=="Escape",a.preventDefault()},children:[e.jsxs("div",{className:"mrw-chart",children:[e.jsxs("svg",{className:"mrw-svg",width:t,height:"156","aria-hidden":"true",children:[e.jsx("defs",{children:["add","del"].map(a=>e.jsxs("linearGradient",{id:s+"-"+a,x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0",className:"mrw-stop-"+a}),e.jsx("stop",{offset:"1",className:"mrw-stop-"+a,stopOpacity:"0"})]},a))}),[.5,39.5,78.5,117.5,155.5].map(a=>e.jsx("line",{className:a===155.5?"mrw-base":"mrw-grid",x1:"0",x2:t,y1:a,y2:a},a)),["add","del"].map(a=>e.jsx("path",{d:j[a]+"L"+v.toFixed(1)+" 156L0 156Z",fill:"url(#"+s+"-"+a+")"},a)),V.map(a=>e.jsx("path",{className:"mrw-line","data-kind":a,d:j[a]},a)),E&&e.jsx("line",{className:"mrw-now",x1:v,x2:v,y1:"0",y2:"156"})]}),d&&ee,V.map(a=>d&&a==="net"?null:e.jsx("span",{className:"mrw-dot","data-kind":a,"data-glow":R(E&&!d&&a!=="net"),"aria-hidden":"true",style:{left:D,top:k(_[a])}},a)),!d&&ee]}),e.jsx("div",{className:"mrw-axis","aria-hidden":"true",children:te.map(a=>e.jsx("span",{"data-edge":a===0?"start":a===4?"end":void 0,style:{left:a*25+"%"},children:O(I*a/4)},a))}),d&&e.jsx("span",{className:"mrw-guide","aria-hidden":"true",style:{left:D}}),e.jsx("div",{id:s+"-tip",className:"mrw-tip",role:"status","aria-live":"polite",style:{left:d?K:0},"data-open":R(!!d),children:d&&e.jsxs(e.Fragment,{children:[e.jsxs("p",{className:"mrw-tip-head",children:[e.jsx("span",{className:"mrw-tip-path",children:e.jsx(Z,{file:d.file})}),e.jsx("span",{className:"mrw-tip-time",children:O(d.at)})]}),e.jsxs("dl",{className:"mrw-tip-rows",children:[e.jsxs("div",{"data-kind":"add",children:[e.jsx("dt",{children:Y}),e.jsxs("dd",{children:[e.jsx("b",{children:B.add}),e.jsx("span",{children:"+"+d.added})]})]}),e.jsxs("div",{"data-kind":"del",children:[e.jsx("dt",{children:J}),e.jsxs("dd",{children:[e.jsx("b",{children:B.del}),e.jsx("span",{children:"−"+d.removed})]})]})]}),(ae=d.diff)!=null&&ae.length?e.jsx(se,{lines:d.diff,zh:n}):$(d)&&e.jsx("p",{className:"mrw-tip-note",children:n?"二进制文件已更改":"Binary file changed"})]})})]})]}),e.jsx("div",{className:"mrw-files",style:{"--rw-rows":L,"--rw-count":me+"ch"},"data-hover":R(!!M),children:e.jsxs("div",{className:"mrw-scroll","data-more":R(y.length>L),children:[C&&e.jsx("span",{className:"mrw-current","aria-hidden":"true",style:{transform:"translateY("+y.findIndex(a=>a.file===C)*100+"%)"}}),e.jsxs("ul",{"aria-label":n?"文件":"Files",children:[y.map(({file:a,add:g,del:S,parts:H})=>e.jsxs("li",{className:"mrw-row","data-in":"","data-now":R(a===C),"data-on":R(m===a||(d==null?void 0:d.file)===a),onPointerEnter:()=>w(a),onPointerLeave:()=>w(""),children:[e.jsx(fe,{file:a}),e.jsx("span",{className:"mrw-path",title:a,children:e.jsx(Z,{file:a})}),e.jsx("span",{className:"mrw-track","aria-hidden":"true",children:e.jsx("span",{className:"mrw-bar",style:{width:Math.max(1,g+S)/A*100+"%"},children:H.map((N,q)=>$(N)?e.jsx("i",{className:"mrw-piece","data-kind":"bin","data-on":R(N===d),style:{flexGrow:0}},q):e.jsxs("span",{className:"mrw-edit",style:{flexGrow:N.added+N.removed},"data-on":R(N===d),children:[!!N.added&&e.jsx("i",{className:"mrw-piece","data-kind":"add",style:{flexGrow:N.added}}),!!N.removed&&e.jsx("i",{className:"mrw-piece","data-kind":"del",style:{flexGrow:N.removed}})]},q))})}),e.jsx("span",{className:"mrw-count",children:!g&&!S?e.jsx("span",{className:"mrw-bin",children:n?"二进制":"binary"}):[g,S].map((N,q)=>e.jsxs("span",{"data-kind":q?"del":"add","data-zero":R(!N),children:[e.jsx("span",{className:"mrw-full",children:(q?"−":"+")+N}),e.jsx("span",{className:"mrw-brief",children:(q?"−":"+")+ie(N)})]},q))})]},a)),Array.from({length:L-y.length},(a,g)=>e.jsx("li",{className:"mrw-row","aria-hidden":"true"},g))]})]})}),e.jsxs("footer",{className:"mrw-foot",children:[e.jsx("span",{className:"mrw-key","data-kind":"add",children:Y}),e.jsx("span",{className:"mrw-key","data-kind":"del",children:J}),e.jsxs("span",{className:"mrw-key","data-kind":"net",children:[n?"净增 ":"Net ",e.jsx("b",{children:(P.net<0?"−":"+")+Math.abs(P.net)})]})]})]})}function X(r){return r.length===1?r[0]:void 0}function ge(r,n,s,o){var b,c,k;const{target:t}=r,i=n?r.previous:r.current,l={snapshot:i,status:"missing"};if(!i)return t.kind==="artifact"?l:{status:"unverified"};if(!i.assignmentId||i.assignmentId!==(n?t.sourceAssignmentId:r.currentAssignmentId)||!((b=i.version)!=null&&b.contentId)||!i.recordId||!n&&r.currentAssignmentId===t.sourceAssignmentId||n&&(t.contentId&&t.contentId!==i.version.contentId||(t.kind==="artifact"?t.recordId!==i.recordId||t.artifactId!==i.artifactId:"verification:"+t.verificationId!==i.recordId)))return l;const x={artifact:"delivery",command:"verification",browser_case:"browser_verification"}[t.kind],p=X(s.filter(f=>{var j,v;return f.kind===x&&f.assignmentId===i.assignmentId&&f.recordId===i.recordId&&((j=f.version)==null?void 0:j.contentId)===((v=i.version)==null?void 0:v.contentId)}));if(!p)return l;if(t.kind==="browser_case"){if(!t.caseId||i.caseId!==t.caseId||t.viewport!==void 0&&i.viewport!==t.viewport)return l;const f=(c=p.evidence)==null?void 0:c.browserCases;if(f){const j=X(f.filter(v=>v.id===t.caseId&&(!t.viewport||v.viewport===t.viewport)));if(!j||i.viewport!==j.viewport||i.status==="passed"&&j.status!=="passed")return l}}if(t.kind!=="artifact")return{snapshot:i,record:p,status:i.status};if(!o||!i.artifactId||i.status!=="available")return l;const m=((k=p.evidence)==null?void 0:k.artifacts)??[],w=X(m.filter(f=>f.id===i.artifactId));return(w==null?void 0:w.status)!=="archived"?l:{snapshot:i,record:p,status:"available",archive:{threadId:o,recordId:i.recordId,artifact:w},uniquePath:!!w.path&&!!X(m.filter(f=>f.path===w.path))}}const oe=64*1024;async function ve(r,n,s){const{bytes:o,status:t,sha256:i}=await n(r,s);if(t!==200||o.byteLength!==r.artifact.sizeBytes||o.byteLength>oe||i!==r.artifact.sha256)throw new Error;const l=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}).decode(o);if(l.includes("\0"))throw new Error;return l}function be(r,n,s){const o=c=>c.match(/[^\n]*\n|[^\n]+$/g)??[],t=o(r),i=o(n);function l(c){for(;c.x<t.length&&t[c.x]===i[c.y];)c.x++,c.y++;return c}const x=r.endsWith(`
`)!==n.endsWith(`
`)&&r&&n,p=c=>c.replace(/\n$/,"").replaceAll("\r","␍")+(x&&!c.endsWith(`
`)?s?" （末尾无换行）":" (no final newline)":"");let m=l({x:0,y:0}),w=new Map([[0,m]]);for(let c=0;c<200&&(m.x<t.length||m.y<i.length);c++){const k=new Map;for(const f of w.values()){let j=function(I){var A;const u=I.x-I.y;if((((A=k.get(u))==null?void 0:A.x)??-1)>=I.x)return;const y=l(I);k.set(u,y),(y.x+y.y>m.x+m.y||y.x+y.y===m.x+m.y&&Math.abs(u)<Math.abs(m.x-m.y))&&(m=y)};const{x:v,y:h}=f;v<t.length&&j({x:v+1,y:h,parent:f,change:{kind:"del",text:p(t[v])}}),h<i.length&&j({x:v,y:h+1,parent:f,change:{kind:"add",text:p(i[h])}})}w=k}const b=[];for(let c=m;c!=null&&c.change;c=c.parent)b.push(c.change);return{lines:b.reverse(),truncated:m.x<t.length||m.y<i.length}}const ye=`
.mrw {
  --rw-muted:var(--mui-muted);--rw-faint:var(--mui-faint);--rw-paper:var(--mui-panel);--rw-pop:var(--mui-bg);
  --rw-grid:#ebebeb;--rw-rule:#dedede;--rw-net:#b2b2b2;--rw-rule-soft:rgba(0,0,0,.08);
  --rw-add:#5fc88a;--rw-del:#f04438;--rw-positive:var(--mui-green-text);--rw-negative:var(--mui-red);
  --rw-plus:rgba(95,200,138,.14);--rw-minus:rgba(240,68,56,.10);
  --rw-blue:#0190fe;--rw-pink:#ee3e9e;--rw-mark:rgba(0,96,226,.78);
  --rw-area:20%;--rw-area-del:14%;
  --rw-shadow:0 0 0 .5px rgba(0,0,0,.08),0 8px 24px -6px rgba(0,0,0,.14),0 2px 6px -2px rgba(0,0,0,.06);
  --rw-mono:ui-monospace,"SF Mono",Menlo,monospace;
  --rw-h:30px;
  width:100%;min-width:0;box-sizing:border-box;container:mrw / inline-size;
  background:var(--rw-paper);box-shadow:var(--mui-shadow-card);border-radius:10px;
  font-size:13px;line-height:20px;font-family:var(--mui-reference-font);font-variant-numeric:tabular-nums;
  color:var(--mui-text);text-align:start;-webkit-font-smoothing:antialiased
}
[data-agent-tones="reference"] .mrw {--rw-muted:var(--mui-faint);--rw-faint:rgba(0,0,0,.3);--rw-positive:#1e8a4f;--rw-negative:#c4320a}
:where(.dark,[data-theme="dark"]) .mrw {
  --rw-grid:#3c3c3e;--rw-rule:#49494b;--rw-net:#606062;--rw-pop:#1f1f22;--rw-rule-soft:rgba(255,255,255,.14);
  --rw-add:#7dcf9f;--rw-del:#ff6b5f;--rw-plus:rgba(125,207,159,.14);--rw-minus:rgba(255,107,95,.14);
  --rw-blue:#4fb0fe;--rw-pink:#f06db5;--rw-mark:rgba(77,141,255,.85);
  --rw-area:22%;--rw-area-del:18%;--rw-shadow:0 0 0 .5px rgba(255,255,255,.12),0 12px 32px -8px rgba(0,0,0,.6)
}
:where(.dark,[data-theme="dark"]) [data-agent-tones="reference"] .mrw{--rw-faint:rgba(255,255,255,.3);--rw-positive:#7dcf9f;--rw-negative:#ff8a7a}
.mrw :where(h3,p,ul,dl,dd,pre){margin:0;padding:0}
.mrw-head{display:flex;align-items:center;gap:10px;padding:14px 16px 0}
.mrw-tile{display:grid;place-items:center;width:16px;height:32px;flex:none}
.mrw-mark{width:16px;height:16px;display:grid;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;place-content:center;gap:1.5px;flex:none}
.mrw-mark i{border-radius:.75px;background:var(--rw-mark);opacity:0;transition:opacity 240ms}
.mrw-mark i[data-on]{opacity:1}
.mrw-mark[data-busy] i{animation:mrw-pixel 1.2s ease-in-out infinite both}
.mrw-mark[data-busy] i:not([data-on]){opacity:.16}
.mrw-heading{min-width:0;flex:1}
.mrw-title{overflow:hidden;font-size:13px;font-weight:var(--mui-weight-medium);line-height:18px;white-space:nowrap;text-overflow:ellipsis}
.mrw-name,.mrw-file{color:var(--mui-text)}
.mrw-context{color:var(--rw-muted);font-weight:var(--mui-weight-regular)}
.mrw-status,.mrw-path,.mrw-tip-path{display:flex;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.mrw-status{color:var(--rw-muted);font-size:12px;line-height:16px}
.mrw-editing{flex:none;margin-right:.3em}
.mrw-dir,.mrw-file{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:2em;flex:0 1 auto}
.mrw-dir{color:var(--rw-faint);min-width:0;flex-shrink:1000}
.mrw-dir:not(:empty){min-width:1.5em}
.mrw-totals{display:flex;align-items:center;flex:none;gap:6px;font-size:12px;line-height:16px;color:var(--rw-muted);white-space:nowrap}
.mrw-add,.mrw-del{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:5px;font-weight:var(--mui-weight-medium)}
.mrw-add{background:var(--rw-plus);color:var(--rw-positive)}
.mrw-del{background:var(--rw-minus);color:var(--rw-negative)}
.mrw-across{margin-left:2px}
.mrw-body{display:grid;grid-template-columns:40px minmax(0,1fr);padding:22px 16px 6px 0}
.mrw-scale,.mrw-chart{position:relative;height:156px}
.mrw-scale span,.mrw-axis span{position:absolute;font-size:11px;line-height:16px;color:var(--rw-faint)}
.mrw-scale span{right:10px;margin-top:-8px}
.mrw-main{position:relative;min-width:0;border-radius:4px;outline:none;cursor:crosshair;touch-action:pan-y}
.mrw :is(.mrw-main,.mrw-scroll,button,a,pre):focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mrw-svg{position:absolute;inset:0;overflow:visible}
.mrw-stop-add{stop-color:color-mix(in srgb,var(--rw-add) var(--rw-area),transparent)}
.mrw-stop-del{stop-color:color-mix(in srgb,var(--rw-del) var(--rw-area-del),transparent)}
.mrw-grid{stroke:var(--rw-grid);stroke-width:1;stroke-dasharray:2 4}
.mrw-base,.mrw-now{stroke:var(--rw-rule);stroke-width:1}
.mrw-now{stroke-dasharray:2 3}
.mrw-line{fill:none;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round;stroke:var(--rw-add)}
.mrw-line[data-kind=del]{stroke:var(--rw-del)}
.mrw-line[data-kind=net]{stroke:var(--rw-net);stroke-width:1;stroke-dasharray:3 3}
.mrw-dot,.mrw-pin{position:absolute;pointer-events:none;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;box-shadow:0 0 0 1.5px var(--rw-paper);background:var(--rw-add)}
.mrw-dot{z-index:1}
:is(.mrw-dot,.mrw-pin)[data-kind=del]{background:var(--rw-del)}
.mrw-dot[data-kind=net]{width:5px;height:5px;margin:-2.5px 0 0 -2.5px;background:var(--rw-net)}
.mrw-dot[data-glow]{color:var(--rw-add)}
.mrw-dot[data-glow][data-kind=del]{color:var(--rw-del)}
.mrw-dot[data-glow]::after{content:"";position:absolute;inset:-4px;border-radius:50%;background:currentColor;opacity:0;animation:mrw-glow 1.6s ease-out infinite}
.mrw-dot[data-kind=del]::after{animation-delay:.4s}
.mrw-pin{bottom:-2.5px;width:5px;height:5px;margin:0 0 0 -2.5px;box-shadow:0 0 0 2px var(--rw-paper);animation:mrw-fade 200ms ease both}
.mrw-pin[data-kind=bin]{background:var(--rw-faint)}
.mrw-axis{position:relative;height:24px}
.mrw-axis span{top:6px;transform:translateX(-50%)}
.mrw-axis [data-edge=start]{transform:none}
.mrw-axis [data-edge=end]{transform:translateX(-100%)}
.mrw-guide{position:absolute;top:0;bottom:24px;width:0;margin-left:-.5px;border-left:1px solid var(--rw-rule);pointer-events:none;transition:left 90ms ease-out}
.mrw-tip{position:absolute;top:-10px;z-index:3;width:236px;max-width:calc(100cqw - 16px);padding:8px 10px 10px;border-radius:10px;background:var(--rw-pop);box-shadow:var(--rw-shadow);pointer-events:none;opacity:0;transform:scale(.98);transform-origin:center top;transition:left 90ms ease-out,opacity 140ms ease,transform 180ms var(--mui-ease-out)}
.mrw-tip[data-open]{opacity:1;transform:none}
.mrw-tip-head{display:flex;align-items:baseline;gap:8px;font-size:12px;line-height:18px}
.mrw-tip-path{flex:1;font-weight:var(--mui-weight-medium)}
.mrw-tip-time{flex:none;color:var(--rw-muted)}
.mrw-tip-rows{display:grid;gap:4px;margin-top:6px;padding-top:6px;border-top:.5px solid var(--rw-rule-soft)}
.mrw-tip-rows>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:8px;padding-left:9px;box-shadow:inset 2px 0 0 var(--rw-add)}
.mrw-tip-rows>[data-kind=del]{box-shadow:inset 2px 0 0 var(--rw-del)}
.mrw-tip-rows dt,.mrw-tip-note{font-size:12px;line-height:18px;color:var(--rw-muted)}
.mrw-tip-rows dd{display:contents}
.mrw-tip-rows dd b{grid-row:2;font-size:13px;line-height:18px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mrw-tip-rows dd span{grid-area:2 / 2;font-size:12px;line-height:18px;font-weight:var(--mui-weight-medium);color:var(--rw-positive)}
.mrw-tip-rows [data-kind=del] dd span{color:var(--rw-negative)}
.mrw-tip-note{margin-top:8px;font-size:11.5px;line-height:16px}
.mrw-diff{display:grid;margin-top:8px;overflow:hidden;border-radius:5px;background:var(--mui-wash);box-shadow:inset 0 0 0 .5px var(--rw-rule-soft);font-size:10.5px;line-height:18px;font-family:var(--rw-mono);color:var(--rw-muted)}
.mrw-diff code{display:block;overflow:hidden;padding-right:8px;font:inherit;white-space:pre;text-overflow:ellipsis}
.mrw-diff code span{display:inline-block;width:18px;text-align:center;color:var(--rw-faint)}
.mrw-diff code[data-kind=add]{background:var(--rw-plus);color:var(--mui-text)}
.mrw-diff code[data-kind=del]{background:var(--rw-minus);color:var(--mui-text)}
.mrw-diff code[data-kind=add] span{color:var(--rw-positive)}
.mrw-diff code[data-kind=del] span{color:var(--rw-negative)}
.mrw-files{position:relative;margin:2px 8px 8px}
.mrw-scroll{position:relative;max-height:calc(var(--rw-h)*var(--rw-rows));overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:inherit}
.mrw-scroll[data-more]{mask:linear-gradient(#000 calc(100% - 20px),transparent);padding-bottom:12px;max-height:calc(var(--rw-h)*var(--rw-rows) - 4px)}
.mrw-files ul{position:relative;display:grid;grid-auto-rows:var(--rw-h);min-height:calc(var(--rw-h)*var(--rw-rows));list-style:none}
.mrw-current{position:absolute;inset:0 0 auto;height:var(--rw-h);border-radius:7px;background:var(--mui-wash);transition:transform 420ms var(--mui-ease-out);animation:mrw-fade 300ms ease both}
.mrw-row{display:grid;grid-template-columns:16px minmax(0,.9fr) minmax(0,1fr) var(--rw-count);align-items:center;column-gap:8px;padding:0 8px;border-radius:7px;transition:opacity 200ms}
.mrw-row[data-in]{animation:mrw-rise 520ms var(--mui-ease-out) both}
.mrw-files[data-hover] .mrw-row[data-in]:not([data-on]){opacity:.4}
.mrw-glyph{display:block;margin:1px;color:var(--rw-blue)}
.mrw-glyph[data-type=image]{color:var(--rw-pink)}
.mrw-glyph[data-type=sheet]{color:var(--rw-add)}
.mrw-path{font-size:12.5px;line-height:18px}
.mrw-track{display:flex;align-items:center;height:100%;min-width:0}
.mrw-bar{display:flex;gap:2px;height:6px;min-width:6px;transition:width 600ms var(--mui-ease-out);animation:mrw-grow 700ms var(--mui-ease-out) both;transform-origin:left center}
.mrw-edit{display:flex;min-width:3px;overflow:hidden;border-radius:2px;transition:flex-grow 600ms var(--mui-ease-out),opacity 200ms ease;animation:mrw-piece 600ms var(--mui-ease-out) both}
.mrw-piece{display:block;min-width:1px;height:100%;background:color-mix(in srgb,var(--rw-add) 75%,transparent)}
.mrw-piece[data-kind=del]{background:color-mix(in srgb,var(--rw-del) 75%,transparent)}
.mrw-piece[data-kind=bin]{flex:none;width:6px;border-radius:2px;background:var(--rw-faint);animation:mrw-fade 400ms ease both}
.mrw-row[data-on] .mrw-bar:has([data-on])>:not([data-on]){opacity:.3}
.mrw-count{display:flex;justify-content:flex-end;gap:6px;font-size:12px;line-height:16px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mrw-count [data-kind=add]{color:var(--rw-positive)}
.mrw-count [data-kind=del]{color:var(--rw-negative)}
.mrw-count [data-kind][data-zero]{color:var(--rw-faint)}
.mrw-bin{color:var(--rw-muted);font-weight:var(--mui-weight-regular)}
.mrw-brief{display:none}
.mrw-foot{display:flex;align-items:center;gap:16px;padding:6px 16px 14px;font-size:12px;line-height:16px;color:var(--rw-muted)}
.mrw-key{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.mrw-key::before{content:"";width:12px;height:2px;border-radius:1px;background:var(--rw-add)}
.mrw-key[data-kind=del]::before{background:var(--rw-del)}
.mrw-key[data-kind=net]::before{height:0;border-top:1px dashed var(--rw-net);background:none}
.mrw-key b{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
@keyframes mrw-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mrw-glow{from{opacity:.35;transform:scale(.4)}to{opacity:0;transform:scale(1.3)}}
@keyframes mrw-rise{from{opacity:0;transform:translateY(6px);filter:blur(3px)}}
@keyframes mrw-grow{from{transform:scaleX(0)}}
@keyframes mrw-piece{from{flex-grow:0;opacity:0}}
@keyframes mrw-fade{from{opacity:0}}
.mrw-evidence{display:grid;gap:10px;padding:12px 16px 16px;font-size:12.5px;line-height:18px;overflow-wrap:anywhere}
.mrw-foot+.mrw-evidence{border-top:1px solid var(--rw-rule-soft)}
.mrw-toolbar,.mrw-result{display:flex;align-items:center;gap:8px;color:var(--mui-muted);font-size:12px}
.mrw-toolbar h3{margin-right:auto;color:var(--mui-text)}
.mrw-evidence :is(button,a){display:inline-flex;align-items:center;justify-content:center;border:none;background:none;border-radius:6px;min-height:26px;padding:2px 6px;color:var(--mui-text);font:inherit;font-size:12px;cursor:pointer;text-decoration:none;transition:background 140ms ease}
.mrw-evidence :is(button,a):hover{background:var(--mui-fill)}
.mrw-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-block:1px solid var(--rw-rule-soft);padding-block:12px}
.mrw-pair>div{display:grid;grid-template-rows:18px 16px 20px 1fr;gap:5px;align-items:start;justify-items:start;min-width:0;color:var(--mui-muted)}
.mrw-pair>div:first-child{padding-right:12px}
.mrw-pair>div+div{padding-left:12px;border-left:1px solid var(--rw-rule-soft)}
.mrw-pair :is(button,a){grid-row:5;margin-left:-6px}
.mrw-version,.mrw-pair time{display:block;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mrw-version{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mrw-pair time{font-size:11px;line-height:16px}
.mrw-notice,.mrw-transition{border-radius:6px;background:var(--mui-wash);padding:6px 8px}
.mrw-result{display:block}
.mrw-result>div>button{margin-left:-6px}
.mrw-changes{animation:mrw-rise 240ms var(--mui-ease-out) both}
.mrw-changes .mrw-diff{max-height:240px;overflow:auto;grid-template-columns:minmax(max-content,1fr);font-size:12px;line-height:20px;color:var(--mui-muted)}
.mrw-changes .mrw-diff code{overflow:visible}
@container mrw (max-width:440px){
.mrw-path .mrw-dir,.mrw-count .mrw-full,.mrw-across{display:none}
.mrw-row{grid-template-columns:16px minmax(0,1fr) minmax(0,.7fr) 7ch}
.mrw-count .mrw-brief{display:inline}
.mrw-head{flex-wrap:wrap}
.mrw-totals{order:3;width:100%;padding-left:26px}
.mrw-foot{gap:12px}
}
@media(prefers-reduced-motion:reduce){.mrw *,.mrw ::before,.mrw ::after{animation:none!important;transition:none!important}}
`;function ke({pair:r,load:n,zh:s}){const[o,t]=F.useState(),i=F.useRef(null),l=F.useId(),x=F.useRef(void 0);F.useEffect(()=>()=>{var w;return(w=x.current)==null?void 0:w.abort()},[]);function p(){var w,b;(w=x.current)==null||w.abort(),t(void 0),(b=i.current)==null||b.focus()}async function m(){const w=new AbortController;x.current=w,t("loading");try{const[b,c]=await Promise.all(r.map(k=>ve(k,n,w.signal)));w.signal.aborted||t(be(b,c,s))}catch{if(w.signal.aborted)return;w.abort(),t("error")}}return e.jsxs("div",{onKeyDown:w=>{w.key==="Escape"&&o&&(w.stopPropagation(),w.preventDefault(),p())},children:[e.jsx("button",{ref:i,type:"button","aria-expanded":!!o,"aria-controls":o?l:void 0,onClick:o?p:m,children:o?s?"收起差异":"Hide changes":s?"查看逐行差异":"Compare lines"}),o&&e.jsx("div",{id:l,className:"mrw-changes",children:o==="loading"?e.jsx("p",{role:"status",children:s?"正在读取两轮归档…":"Reading both archives…"}):o==="error"?e.jsx("p",{role:"alert",children:s?"无法核实两份 UTF-8 原件，请下载核对。":"Could not verify both UTF-8 originals. Check the downloads."}):e.jsxs(e.Fragment,{children:[e.jsx(se,{lines:o.lines,zh:s,scroll:!0}),o.truncated&&e.jsx("p",{role:"status",children:s?"仅显示前 200 行变更，请下载原件核对。":"Showing the first 200 changes. Download the originals for the rest."})]})})]})}function je({sides:r,load:n,zh:s}){const[o,t]=r,i=o.archive,l=t.archive;if(!i||!l)return null;if(!o.uniquePath||!t.uniquePath||i.artifact.path!==l.artifact.path)return e.jsx("p",{children:s?"无法唯一匹配同路径文件":"No unique match at this path"});const x=[i.artifact,l.artifact];if(x.some(m=>!m.sha256))return e.jsx("p",{children:s?"缺少文件校验信息":"Missing file checksum"});if(i.artifact.sha256===l.artifact.sha256)return e.jsx("p",{children:s?"内容相同":"Identical contents"});let p;return x.some(m=>m.kind!=="text"&&m.kind!=="markdown")?p=s?"非文本文件":"Binary file":x.some(m=>!Number.isSafeInteger(m.sizeBytes)||m.sizeBytes<0)?p=s?"文件大小未知":"Unknown file size":x.some(m=>m.sizeBytes>oe)&&(p=s?"原件超过 64 KiB":"Over 64 KiB"),e.jsxs("div",{className:"mrw-result",children:[e.jsxs("p",{children:[s?"内容已变化":"Contents changed",p&&" · "+p]}),!p&&n&&e.jsx(ke,{pair:[i,l],load:n,zh:s},JSON.stringify([s,i,l,r.map(m=>{var w,b,c;return[(w=m.snapshot)==null?void 0:w.assignmentId,(c=(b=m.snapshot)==null?void 0:b.version)==null?void 0:c.contentId]})]))]})}const U=r=>r.replace(/\s+/g," ").trim();function Ne(r){if(r)try{if(["https:","http:","blob:"].includes(new URL(r,"https://localhost/").protocol))return r}catch{return}}function Ie({comparison:r,locale:n,timeline:s=[],threadId:o,loadArchive:t,getArchiveUrl:i,onOpenRecord:l}){const x=n==="zh",p=(d,M)=>x?M:d,m=x?{passed:"通过",failed:"失败",running:"进行中",missing:"证据缺失",available:"已归档",unverified:"未验证"}:{passed:"Passed",failed:"Failed",running:"Running",missing:"Missing evidence",available:"Archived",unverified:"Unverified"},w=p("Rework comparison","返工对照"),b=[p("Previous","上轮"),p("Current","本轮")],c=[!0,!1].map(d=>ge(r,d,s,o)),k=r.target.kind==="artifact",f=c.every(d=>d.record&&d.status!=="missing"),j=r.comparability==="comparable"&&f,v=r.remainingChecks.map(U).filter(Boolean),h=r.missingEvidence.map(U).filter(Boolean),I=k?p("Waiting for the new archive","等待本轮归档"):p("Waiting for verification","等待本轮验证");let u="";r.comparability==="spec_changed"?u=p("Criteria changed. Review the original request again.","验收条件已变，原意见仍待核对"):r.comparability==="pending"?u=v.includes(I)?"":I:j||(u=p("Insufficient evidence for comparison","证据不足，无法直接对照"));const y=v.length?p("Still to check","仍需核对")+" · "+v.join(" · "):"",A=h.length?p("Evidence gaps","证据缺口")+" · "+h.join(" · "):"",P=[w,...c.map((d,M)=>{var C,L;return[b[M],U(((L=(C=d.snapshot)==null?void 0:C.version)==null?void 0:L.label)??""),m[d.status]].filter(Boolean).join(" · ")}),u,y,A].filter(Boolean).join(`
`),E=pe({resetKey:P}),z=p("Copy comparison","复制返工对照"),W=k?p("Artifact","交付文件"):r.target.kind==="command"?p("Command","本命令"):p("Browser case","本用例");return e.jsxs("div",{className:"mrw-evidence","data-rework-comparison":r.comparability,children:[e.jsxs("div",{className:"mrw-toolbar",children:[e.jsxs("h3",{className:"mrw-title",children:[w," ",e.jsxs("span",{className:"mrw-context",children:[" · ",W]})]}),e.jsx("span",{role:"status",children:E.message(p("Copied","已复制"),p("Copy failed","复制失败"))}),e.jsx("button",{type:"button","aria-label":z,title:z,onClick:()=>E.copy(P),children:E.state==="copied"?e.jsx(we,{size:14}):e.jsx(he,{size:14})})]}),e.jsx("p",{children:r.feedback}),u&&e.jsx("p",{className:"mrw-notice",children:u}),j&&!k&&e.jsxs("p",{className:"mrw-transition",children:[W," · ",m[c[0].status]," → ",m[c[1].status]]}),e.jsx("div",{className:"mrw-pair",children:c.map(({snapshot:d,record:M,archive:C,status:L},D)=>{var T,K;const B=b[D],_=C&&Ne(i==null?void 0:i(C));return e.jsxs("div",{"data-rework-side":D?"current":"previous","data-rework-status":L,children:[e.jsxs("p",{className:"mrw-version",title:(T=d==null?void 0:d.version)==null?void 0:T.contentId,children:[B," · ",((K=d==null?void 0:d.version)==null?void 0:K.label)||"—"]}),e.jsx("time",{dateTime:M==null?void 0:M.at,children:(M==null?void 0:M.at)||"—"}),e.jsx("p",{children:e.jsx("span",{className:L==="passed"?"mrw-add":L==="failed"?"mrw-del":void 0,children:m[L]})}),M&&(d==null?void 0:d.summary)&&e.jsx("p",{children:d.summary}),_&&C&&e.jsx("a",{href:_,download:C.artifact.name,title:C.artifact.path,children:x?"下载"+B+"原件":"Download "+B.toLowerCase()}),!k&&M&&d&&l&&e.jsx("button",{type:"button",onClick:()=>l(d),children:x?"查看"+B+"记录":"View "+B.toLowerCase()+" record"})]},B)})}),k&&j&&e.jsx(je,{sides:c,load:t,zh:x}),y&&e.jsx("p",{children:y}),A&&e.jsx("p",{children:A})]})}function Ce(r){const{activity:n,comparison:s,locale:o,className:t}=r;return!n&&!s?null:e.jsxs(e.Fragment,{children:[e.jsx(ce,{name:"ReworkComparison",css:ye}),e.jsxs("section",{className:"mrw mui-anim"+(t?" "+t:""),"data-live":n!=null&&n.live?"":void 0,"aria-label":s?o==="zh"?"返工对照":"Rework comparison":void 0,children:[n&&e.jsx(ue,{activity:n,zh:o==="zh"}),s&&e.jsx(Ie,{...r,comparison:s})]})]})}export{Ce as R};
