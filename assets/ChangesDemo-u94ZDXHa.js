import{r as _,j as a,C as ia,u as sa,a as da}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";function ma(n){const p=Math.round(n/1e3);return Math.floor(p/60)+":"+String(p%60).padStart(2,"0")}function la(n){return n>0&&n<.005?"<$0.01":"$"+n.toFixed(2)}const B=n=>n?"":void 0;function Q(n,p){return{"--s":n,"--d":p-n}}function ha(n,p){const c=new Map;return n.map((m,k)=>{const l=m.deps??[],f=Math.max(0,...l.map(o=>{var g;return((g=c.get(o))==null?void 0:g.plan)??0})),d=f+m.plan,s=m.start??Math.max(p,...l.map(o=>{var g;return((g=c.get(o))==null?void 0:g.eta)??0})),i=m.start==null?"waiting":m.end==null?"running":"done",t=i==="waiting"?0:Math.max(0,(m.end??p)-s),u=s+(i==="done"?t:Math.max(m.plan,t));return c.set(m.id,{plan:d,eta:u}),{...m,index:k,deps:l,base:f,plannedEnd:d,start:s,elapsed:t,status:i,eta:u}})}function ua(n,p,c){const m=sa(),k=_.useRef(null),l=_.useRef(null),[f,d]=_.useState(0),[s,i]=_.useState(),t=JSON.stringify([p,c,n.map(u=>[u.id,u.start,u.status])]);return _.useLayoutEffect(()=>{var W;const u=performance.now();((W=k.current)==null?void 0:W.time)!==u&&(l.current=k.current);const o=l.current,g=!o||m||o.now>p?1:1-Math.exp(-Math.min(64,u-o.time)/110);let D=!1;function O(x,y){return x===void 0||g===1||Math.abs(y-x)<1?y:(D=!0,x+(y-x)*g)}const M={values:new Map(n.filter(x=>x.status==="waiting").map(x=>[x.id,O(o==null?void 0:o.values.get(x.id),x.start)])),finish:O(o==null?void 0:o.finish,c),time:u,now:p};if(k.current=M,i(M),D){const x=requestAnimationFrame(()=>d(y=>y+1));return()=>cancelAnimationFrame(x)}},[t,f,m]),s}function fa({status:n}){const p=n==="running";return a.jsx("svg",{width:"14",height:"14",viewBox:"0 0 14 14",fill:"none","aria-hidden":"true",className:p?"mpch__spin":void 0,children:p?a.jsxs(a.Fragment,{children:[a.jsx("circle",{cx:"7",cy:"7",r:"5",stroke:"currentColor",strokeWidth:"1.5",strokeOpacity:"0.22"}),a.jsx("path",{d:"M7 2a5 5 0 0 1 5 5",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"})]}):n==="waiting"?a.jsx("circle",{cx:"7",cy:"7",r:"4.5",stroke:"currentColor",strokeWidth:"1.2",strokeDasharray:"2 2"}):a.jsx("path",{d:"M3 7.4 5.7 10 11 4.2",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round"})})}function ga({steps:n,now:p,budget:c,task:m,locale:k,title:l,className:f,formatTime:d=ma,formatCost:s=la}){const i=k==="zh",t=l??(i?"计划与实际":"Plan vs actual"),u=_.useId(),[o,g]=_.useState(),[D,O]=_.useState(),P=_.useRef(null),[M,W]=_.useState(0);_.useLayoutEffect(()=>{const r=P.current;if(!r)return;const h=()=>W(r.clientWidth);h();const C=new ResizeObserver(h);return C.observe(r),()=>C.disconnect()},[]);const x=ha(n,p),y=Math.max(0,...x.map(r=>r.plannedEnd)),F=Math.max(0,...x.map(r=>r.eta)),v=x.every(r=>r.status==="done"),S=n.reduce((r,h)=>r+(h.cost??0),0),N=ua(x,p,F),e=(N==null?void 0:N.finish)??F,I=x.map(r=>{const h=r.status==="waiting"?(N==null?void 0:N.values.get(r.id))??r.start:r.start;return{...r,start:h,end:h+(r.eta-r.start)}}),b=I.find(r=>r.id===(o??D)),A=b?[...b.deps.flatMap(r=>{const h=I.find(C=>C.id===r);return h?[[h,b]]:[]}),...I.filter(r=>r.deps.includes(b.id)).map(r=>[b,r])]:[],j=Math.round((F-y)/1e3),T=j<0?"early":j>0?"late":"on",z=j<0,E=j===0?i?"按计划":"On plan":i?(z?"提前":"延迟")+Math.abs(j)+" 秒":z?-j+"s "+(v?"early":"ahead"):"+"+j+"s "+(v?"late":"behind"),K=Math.max(1e3,y,F),w=[1e3,2e3,5e3,1e4,15e3,3e4,6e4,12e4,3e5,6e5,18e5,36e5].find(r=>K<=r*7.5)??Math.ceil(K/7),R=Math.ceil(K*1.23/w)*w;function J(r,h,C,U=!1){return a.jsxs("div",{className:"mpch__stat","data-over":B(U),children:[a.jsx("dt",{children:r}),a.jsxs("dd",{children:[a.jsx("b",{className:"mpch__live","data-live":B(!v),children:h}),C&&a.jsxs("span",{children:[" / ",C]})]})]})}return a.jsxs(a.Fragment,{children:[a.jsx(ia,{name:"plan-actual",css:xa}),a.jsxs("div",{className:["mpch mui-anim",f].filter(Boolean).join(" "),style:{"--mpch-range":R,"--mpch-rows":n.length},children:[a.jsxs("header",{className:"mpch__head",children:[a.jsx("span",{className:"mpch__mark",children:a.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none","aria-hidden":"true",children:[a.jsx("rect",{x:"1.5",y:"2.5",width:"7",height:"3",rx:"1.5",fill:"currentColor"}),a.jsx("rect",{x:"5",y:"6.5",width:"8",height:"3",rx:"1.5",fill:"currentColor",opacity:"0.6"}),a.jsx("rect",{x:"8.5",y:"10.5",width:"6",height:"3",rx:"1.5",fill:"currentColor",opacity:"0.32"})]})}),a.jsx("span",{className:"mpch__title",id:u,dir:"auto",title:t,children:t}),a.jsx("span",{className:"mpch__task",dir:"auto",title:m,children:m}),a.jsxs("dl",{className:"mpch__stats",children:[J(i?"用时":"Time",d(v?F:p),d(y)),(c!=null||n.some(r=>r.cost!=null))&&J(i?"费用":"Cost",s(S),c!=null?s(c):void 0,c!=null&&S>c)]}),a.jsx("span",{className:"mpch__verdict","data-state":T,children:E})]}),a.jsxs("div",{className:"mpch__body",role:"list","aria-labelledby":u,"data-focus":B(!!b),children:[a.jsxs("div",{ref:P,className:"mpch__layer","aria-hidden":"true",children:[Array.from({length:R/w-1},(r,h)=>a.jsx("span",{className:"mpch__tick","data-flip":B(M>0&&(R-(h+1)*w)*M/R<40),style:{"--v":(h+1)*w},children:a.jsx("span",{children:d((h+1)*w)})},(h+1)*w)),j!==0&&a.jsx("span",{className:"mpch__gap","data-state":T,style:Q(Math.min(e,y),Math.max(e,y))}),a.jsx("span",{className:"mpch__finish","data-kind":"plan","data-side":z?"right":"left",style:{"--v":y},children:a.jsxs("span",{children:[i?"计划 ":"Plan ",d(y)]})}),a.jsx("span",{className:"mpch__finish","data-kind":"eta","data-side":z?"left":"right","data-state":T,"data-hidden":B(!j),style:{"--v":e},children:a.jsxs("span",{children:[v?i?"完成":"Done":i?"预计":"ETA"," ",d(F)]})}),!v&&a.jsx("span",{className:"mpch__now",style:{"--v":p}})]}),a.jsx("div",{className:"mpch__axis","aria-hidden":"true",children:i?"步骤":"Step"}),I.map(r=>{const{status:h,start:C,end:U,elapsed:V,plan:L}=r,q=h==="waiting",H=h==="running",X=b===r,Y=r.cost==null||q?null:s(r.cost),G=Math.round((V-L)/1e3),$=V>L,aa=!q&&Math.abs(G)>=2&&(!H||$),Z=Math.max(U,r.plannedEnd),ea=36+(aa?27+7*String(Math.abs(G)).length:0)+(X&&Y?45:0),ta=M>0&&(1-Z/R)*M<ea+3&&Math.min(C,r.base)>R-Z,na=d(Math.max(0,C-p)),oa=i?q?"约 "+na+" 后开始":(H?"已运行 ":"用时 ")+d(V)+"，计划 "+d(L):q?"starts in about "+na:H?"running for "+d(V)+" of "+d(L)+" planned":"took "+d(V)+", planned "+d(L);return a.jsxs("div",{className:"mpch__row",role:"listitem",tabIndex:0,"aria-label":r.title+(i?"，":": ")+oa+(Y?", "+Y:""),"data-status":h,"data-focus":B(X),"data-lit":B(X||A.some(pa=>pa.includes(r))),onPointerEnter:()=>g(r.id),onPointerLeave:()=>g(void 0),onFocus:()=>O(r.id),onBlur:()=>O(void 0),children:[a.jsxs("span",{className:"mpch__name",children:[a.jsx("span",{className:"mpch__state","data-status":h,children:a.jsx(fa,{status:h},String(H))}),r.icon&&a.jsx("span",{className:"mpch__icon",children:r.icon}),a.jsx("span",{className:"mpch__label",dir:"auto",title:r.title,children:r.title})]}),a.jsxs("span",{className:"mpch__track",children:[(q||H&&V<L)&&a.jsx("span",{className:"mpch__bar","data-kind":"forecast","data-rest":B(H),style:Q(C+V,U)}),!q&&a.jsx("span",{className:"mpch__bar","data-kind":"actual","data-status":h,"data-over":B($),style:Q(C,C+V)}),$&&a.jsx("span",{className:"mpch__bar","data-kind":"over","data-status":h,style:Q(C+L,U)}),a.jsx("span",{className:"mpch__ghost",style:Q(r.base,r.plannedEnd)}),a.jsxs("span",{className:"mpch__tag","data-side":ta?"before":"after","data-status":h,style:{"--s":ta?Math.min(C,r.base):Z,"--tw":ea},children:[q?d(L):a.jsx("span",{className:"mpch__took",children:d(V)}),aa&&a.jsx("span",{className:"mpch__diff","data-late":B($),children:($?"+":"−")+Math.abs(G)+(i?"秒":"s")}),X&&Y&&a.jsx("span",{className:"mpch__cost",children:Y})]})]})]},r.id)}),a.jsx("div",{className:"mpch__links","aria-hidden":"true",children:A.map(([r,h])=>a.jsx("span",{className:"mpch__link",style:{"--a0":r.start,"--a1":r.end,"--b0":h.start,"--from":r.index,"--to":h.index}},r.id+"-"+h.id))}),a.jsxs("div",{className:"mpch__foot","aria-hidden":"true",children:[a.jsx("span",{className:"mpch__key","data-kind":"plan",children:i?"计划":"Plan"}),a.jsx("span",{className:"mpch__key","data-kind":"actual",children:i?"实际":"Actual"}),a.jsx("span",{className:"mpch__key","data-kind":"over",children:i?"超时":"Over plan"})]})]})]})]})}const xa=`
@property --mpch-range { syntax: "<number>"; inherits: true; initial-value: 60000; }
.mpch {
  --mpch-card: #ffffff;
  --mpch-strong: var(--mui-plan-ink, #000000);
  --mpch-ink: var(--mui-plan-ink, rgba(0, 0, 0, 0.88));
  --mpch-text: var(--mui-plan-muted, rgba(0, 0, 0, 0.61));
  --mpch-muted: var(--mui-plan-muted, rgba(0, 0, 0, 0.45));
  --mpch-faint: var(--mui-plan-placeholder, rgba(0, 0, 0, 0.27));
  --mpch-line: var(--mui-plan-border, rgba(0, 0, 0, 0.06));
  --mpch-grid: rgba(0, 0, 0, 0.04);
  --mpch-hover: var(--mui-plan-subtle, rgba(0, 0, 0, 0.018));
  --mpch-accent: var(--mui-accent);
  --mpch-now: rgba(0, 96, 226, 0.4);
  --mpch-ghost: rgba(0, 0, 0, 0.26);
  --mpch-link: color-mix(in srgb, #000000 50%, var(--mpch-card));
  --mpch-actual-bg: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 10%, transparent);
  --mpch-actual-edge: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 30%, transparent);
  --mpch-actual-mark: color-mix(in srgb, var(--mui-plan-purple, #a651f0) 72%, transparent);
  --mpch-over-bg: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 15%, transparent);
  --mpch-over-edge: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 42%, transparent);
  --mpch-over-ink: var(--mui-plan-warning, #b25e00);
  --mpch-forecast-bg: rgba(0, 0, 0, 0.035);
  --mpch-forecast-edge: rgba(0, 0, 0, 0.07);
  --mpch-early-ink: #007d2ee0;
  --mpch-early-fill: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 10%, transparent);
  --mpch-shine: rgba(0, 0, 0, 0.1);
  --mpch-late-bg: color-mix(in srgb, var(--mui-plan-orange, #f28a2e) 7%, transparent);
  --mpch-early-bg: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 6%, transparent);
  --mpch-focus: var(--mui-plan-focus, rgba(0, 96, 226, 0.7));
  --mpch-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mpch-row: 32px;
  --mpch-bar: 14px;
  --mpch-axis: 30px;
  --mpch-foot: 40px;
  --mpch-name: 188px;
  --mpch-pad: 16px;
  --mpch-gap: 14px;
  --mpch-end: 16px;
  --mpch-ease: var(--mui-ease-glide);
  position: relative;
  box-sizing: border-box;
  width: 100%;
  border-radius: calc(var(--mui-plan-radius-lg, 10px) + 2px);
  background: var(--mui-plan-surface, var(--mpch-card));
  box-shadow: var(--mui-plan-shadow-card, var(--mpch-shadow));
  container: mpch / inline-size;
  font-family: var(--mui-plan-font, var(--mui-reference-font));
  font-size: 13px;
  font-weight: var(--mui-weight-regular);
  line-height: 20px;
  color: var(--mpch-text);
  text-align: left;
  -webkit-font-smoothing: antialiased;
  transition: --mpch-range 700ms var(--mpch-ease);
  }
.mpch *, .mpch ::before, .mpch ::after { box-sizing: border-box; }
.mpch svg { display: block; flex: 0 0 auto; }
.mpch__head { display: flex; align-items: center; gap: 8px; min-width: 0px; padding: 12px 14px 12px 16px; border-bottom: 0.5px solid var(--mpch-line); }
.mpch__mark { display: grid; flex: 0 0 auto; place-items: center; width: 16px; color: var(--mpch-accent); }
.mpch__title { flex: 0 1 auto; min-width: 0px; overflow: hidden; font-weight: var(--mui-weight-medium); color: var(--mpch-strong); white-space: nowrap; text-overflow: ellipsis; }
.mpch__task { flex: 1 1 0%; min-width: 0px; overflow: hidden; color: var(--mpch-muted); white-space: nowrap; text-overflow: ellipsis; }
.mpch__stats { display: flex; flex: 0 0 auto; align-items: center; gap: 14px; margin: 0px 4px 0px 0px; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.mpch__stat { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.mpch__stat dt { color: var(--mpch-muted); }
.mpch__stat dd { margin: 0px; font-weight: var(--mui-weight-medium); color: var(--mpch-ink); transition: color 300ms; }
.mpch__stat dd > span { font-weight: var(--mui-weight-regular); color: var(--mpch-muted); }
.mpch__stat[data-over] dd { color: var(--mpch-over-ink); }
.mpch__live { font-weight: inherit; }
.mpch__live[data-live] { background: linear-gradient(90deg,currentColor 0%,currentColor 38%,var(--mpch-shine) 50%,currentColor 62%,currentColor 100%) 0 0 / 300% 100%; background-clip: text; -webkit-text-fill-color: transparent; animation: 900ms linear 0s infinite normal none running mpch-shine; }
.mpch__verdict { flex: 0 0 auto; min-width: 92px; height: 22px; padding: 0px 8px; border-radius: calc(var(--mui-plan-radius-sm, 5px) + 1px); background: var(--mui-plan-subtle, rgba(0, 0, 0, 0.045)); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 22px; color: var(--mpch-text); text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap; transition: background-color 300ms, color 300ms; }
.mpch__verdict[data-state="late"] { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__verdict[data-state="early"] { background: var(--mpch-early-fill); color: var(--mpch-early-ink); }
.mpch__body { position: relative; padding-bottom: 0px; }
.mpch__layer { position: absolute; top: 0px; bottom: 0px; left: calc(var(--mpch-pad) + var(--mpch-name) + var(--mpch-gap)); right: var(--mpch-end); pointer-events: none; }
.mpch__tick { position: absolute; top: 0px; bottom: var(--mpch-foot); left: calc(var(--v) * 100% / var(--mpch-range)); width: 0.5px; background: var(--mpch-grid); animation: 420ms ease 0s 1 normal both running mpch-fade; }
.mpch__tick[data-flip] > span { left: auto; right: 6px; }
.mpch__tick > span { position: absolute; top: 7px; left: 6px; font-size: 12px; line-height: 16px; color: var(--mpch-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.mpch__now { position: absolute; top: var(--mpch-axis); bottom: var(--mpch-foot); left: calc(var(--v) * 100% / var(--mpch-range)); width: 1px; background: var(--mpch-now); }
.mpch__now::before { content: ""; position: absolute; top: -2.5px; left: -2px; width: 5px; height: 5px; border-radius: 50%; background: var(--mpch-accent); box-shadow: 0 0 0 3px var(--mui-plan-surface, var(--mpch-card)); }
.mpch__gap { position: absolute; top: var(--mpch-axis); bottom: calc(var(--mpch-foot) - 1px); left: calc(var(--s) * 100% / var(--mpch-range)); width: calc(var(--d) * 100% / var(--mpch-range)); background: var(--mpch-late-bg); animation: 300ms ease 0s 1 normal both running mpch-fade; }
.mpch__gap[data-state="early"] { background: var(--mpch-early-bg); }
.mpch__finish { position: absolute; top: var(--mpch-axis); bottom: calc(var(--mpch-foot) - 6px); left: calc(var(--v) * 100% / var(--mpch-range)); width: 0px; border-left: 1px dashed var(--mpch-ghost); }
.mpch__finish[data-kind="eta"] { border-left: 1px solid var(--mpch-over-edge); }
.mpch__finish[data-kind="eta"][data-state="early"] { border-left-color: color-mix(in srgb, var(--mui-plan-green, #5fc88a) 45%, transparent); }
.mpch__finish[data-kind="eta"][data-hidden] { opacity: 0; }
.mpch__finish > span { position: absolute; top: calc(100% + 2px); height: 20px; padding: 0px 6px; border-radius: var(--mui-plan-radius-sm, 5px); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 20px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.mpch__finish[data-side="left"] > span { right: -1px; border-top-right-radius: 0px; }
.mpch__finish[data-side="right"] > span { left: -1px; border-top-left-radius: 0px; }
.mpch__finish[data-kind="plan"] > span { background: var(--mui-plan-subtle, rgba(0, 0, 0, 0.045)); color: var(--mpch-text); }
.mpch__finish[data-kind="eta"] > span { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__finish[data-kind="eta"][data-state="early"] > span { background: var(--mpch-early-fill); color: var(--mpch-early-ink); }
.mpch__finish[data-kind="plan"]:has(~ .mpch__finish[data-hidden]) > span { right: auto; left: 50%; transform: translateX(-50%); border-radius: var(--mui-plan-radius-sm, 5px); }
.mpch__links { position: absolute; top: 0px; bottom: 0px; z-index: 1; left: calc(var(--mpch-pad) + var(--mpch-name) + var(--mpch-gap)); right: var(--mpch-end); pointer-events: none; }
.mpch__link { position: absolute; top: calc(var(--mpch-axis) + var(--from) * var(--mpch-row) + var(--mpch-row) / 2 + var(--mpch-bar) / 2); --x0: max(calc(var(--a0) * 100% / var(--mpch-range) + 3px), min(calc(var(--a1) * 100% / var(--mpch-range)), calc(var(--b0) * 100% / var(--mpch-range) - 12px))); left: calc(var(--x0) - 0.5px); width: calc(var(--b0) * 100% / var(--mpch-range) - var(--x0) + 0.5px); height: calc((var(--to) - var(--from)) * var(--mpch-row) - var(--mpch-bar) / 2); border-bottom-left-radius: 5px; border-left: 1px solid var(--mpch-link); border-bottom: 1px solid var(--mpch-link); animation: mpch-draw 260ms var(--mpch-ease) both; }
.mpch__link::before, .mpch__link::after { content: ""; position: absolute; width: 5px; height: 5px; border: 1px solid var(--mpch-link); border-radius: 1px; background: var(--mui-plan-surface, var(--mpch-card)); }
.mpch__link::before { top: -2.5px; left: -3px; }
.mpch__link::after { right: -2.5px; bottom: -3px; background: var(--mpch-link); }
.mpch__axis { display: flex; align-items: center; height: var(--mpch-axis); padding-left: var(--mpch-pad); border-bottom: 0.5px solid var(--mpch-line); font-size: 10px; font-weight: var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mpch-muted); }
.mpch__row { position: relative; display: grid; grid-template-columns: var(--mpch-name) minmax(0, 1fr); column-gap: var(--mpch-gap); height: var(--mpch-row); padding: 0 var(--mpch-end) 0 var(--mpch-pad); outline: none; transition: background-color 140ms, opacity 200ms; }
.mpch__row:hover, .mpch__row[data-focus] { background: var(--mpch-hover); }
.mpch__row:focus-visible { border-radius:6px; outline: 2px solid var(--mpch-focus); outline-offset: -2px; }
.mpch__body[data-focus] .mpch__row:not([data-lit]) { opacity: 0.45; }
.mpch__name { display: flex; align-items: center; gap: 8px; min-width: 0px; }
.mpch__state { display: grid; flex: 0 0 auto; place-items: center; width: 16px; color: var(--mpch-faint); transition: color 240ms; }
.mpch__state[data-status="running"] { color: var(--mpch-accent); }
.mpch__state[data-status="done"] { color: var(--mpch-muted); }
.mpch__state > svg { animation: mpch-pop 240ms var(--mpch-ease) both; }
.mpch__spin { animation: 900ms linear 0s infinite normal none running mpch-spin !important; }
.mpch__icon { display: grid; flex: 0 0 auto; place-items: center; width: 20px; height: 20px; border-radius: 5px; background: var(--mpch-card); box-shadow: var(--mpch-shadow); }
.mpch__icon > :is(svg, img) { width: 12px; height: 12px; object-fit: contain; }
.mpch__label { min-width: 0px; overflow: hidden; color: var(--mpch-ink); text-align: start; white-space: nowrap; text-overflow: ellipsis; transition: color 240ms; }
.mpch__row[data-status="waiting"] .mpch__label { color: var(--mpch-text); }
.mpch__track { position: relative; min-width: 0px; height: var(--mpch-row); }
.mpch__bar, .mpch__ghost { position: absolute; top: calc(50% - var(--mpch-bar) / 2); left: calc(var(--s) * 100% / var(--mpch-range)); width: max(2px, calc(var(--d) * 100% / var(--mpch-range))); height: var(--mpch-bar); border-radius: 4px; }
.mpch__bar { overflow: hidden; background: var(--k-bg); box-shadow: inset 0 0 0 0.5px var(--k-edge); }
.mpch__bar[data-kind="actual"] { --k-bg: var(--mpch-actual-bg); --k-edge: var(--mpch-actual-edge); }
.mpch__row:is(:hover, [data-focus]) .mpch__bar[data-kind="actual"] { box-shadow: inset 0 0 0 1px var(--mpch-actual-mark); }
.mpch__bar[data-kind="over"] { --k-bg: var(--mpch-over-bg); --k-edge: var(--mpch-over-edge); border-top-left-radius: 0px; border-bottom-left-radius: 0px; background: linear-gradient(var(--k-bg), var(--k-bg)), var(--mui-plan-surface, var(--mpch-card)); animation: 200ms ease 0s 1 normal both running mpch-fade; }
.mpch__bar[data-kind="forecast"] { --k-bg: var(--mpch-forecast-bg); --k-edge: var(--mpch-forecast-edge); animation: 320ms ease 0s 1 normal both running mpch-fade; }
.mpch__bar[data-rest] { border-top-left-radius: 0px; border-bottom-left-radius: 0px; animation: none; }
.mpch__bar[data-status="running"]:not([data-over])::before, .mpch__bar[data-kind="over"][data-status="running"]::before { content: ""; position: absolute; inset: 0px; background: linear-gradient(90deg, transparent, var(--mpch-card), transparent) -60px 0 / 60px 100% no-repeat; opacity: 0.7; animation: 1500ms linear 0s infinite normal none running mpch-sweep; }
.mpch__bar[data-status="running"]:not([data-over])::after, .mpch__bar[data-kind="over"][data-status="running"]::after { content: ""; position: absolute; top: 0px; right: 0px; bottom: 0px; width: min(28px, 100%); background: linear-gradient(90deg, transparent, var(--k-edge)); animation: 1100ms ease-in-out 0s infinite alternate none running mpch-glow; }
.mpch__ghost { border: 1px dashed var(--mpch-ghost); pointer-events: none; }
.mpch__tag { position: absolute; top: calc(50% - 9px); display: flex; align-items: center; gap: 5px; height: 18px; padding: 0px 4px; border-radius: calc(var(--mui-plan-radius-sm, 5px) - 1px); background: var(--mui-plan-surface, var(--mpch-card)); font-size: 12px; line-height: 16px; color: var(--mpch-text); white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }
.mpch__tag[data-side="after"] { left: max(0px, min(calc(var(--s) * 100% / var(--mpch-range) + 3px), calc(100% - var(--tw) * 1px))); }
.mpch__tag[data-side="before"] { right: max(0px, min(calc(100% - var(--s) * 100% / var(--mpch-range) + 3px), calc(100% - var(--tw) * 1px))); }
.mpch__tag[data-status="waiting"] { color: var(--mpch-faint); }
.mpch__cost { color: var(--mpch-text); animation: mpch-pop 180ms var(--mpch-ease) both; }
.mpch__cost::before { content: "·"; margin-right: 5px; color: var(--mpch-faint); }
.mpch__row:is(:hover, [data-focus]) .mpch__tag { background: none; }
.mpch__took { color: var(--mpch-ink); }
.mpch__diff { height: 16px; padding: 0px 4px; border-radius: calc(var(--mui-plan-radius-sm, 5px) - 1px); background: var(--mpch-early-fill); font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mpch-early-ink); animation: mpch-pop 220ms var(--mpch-ease) both; }
.mpch__diff[data-late] { background: var(--mpch-over-bg); color: var(--mpch-over-ink); }
.mpch__foot { display: flex; align-items: center; gap: 14px; height: var(--mpch-foot); margin-top: 4px; padding-left: var(--mpch-pad); border-top: 0.5px solid var(--mpch-line); font-size: 12px; line-height: 16px; color: var(--mpch-muted); }
.mpch__key { display: flex; align-items: center; gap: 6px; }
.mpch__key::before { content: ""; width: 14px; height: 8px; border-radius: 2.5px; }
.mpch__key[data-kind="plan"]::before { border: 1px dashed var(--mpch-ghost); }
.mpch__key[data-kind="actual"]::before { background: var(--mpch-actual-bg); box-shadow: inset 0 0 0 0.5px var(--mpch-actual-edge); }
.mpch__key[data-kind="over"]::before { background: var(--mpch-over-bg); box-shadow: inset 0 0 0 0.5px var(--mpch-over-edge); }
@container mpch (max-width: 560px) {
  .mpch__body { --mpch-name: 120px; --mpch-pad: 12px; --mpch-gap: 10px; --mpch-end: 12px; --mpch-foot: 14px; }
  .mpch__finish > span, .mpch__foot { visibility: hidden; }
  .mpch__head { padding: 10px 12px; }
  .mpch__task { display: none; }
  .mpch__head { flex-wrap: wrap; row-gap: 6px; }
  .mpch__verdict { margin-left: auto; }
  .mpch__stats { order: 3; flex-basis: 100%; flex-wrap: wrap; gap: 4px 16px; margin: 0px; }
  .mpch__icon { display: none; }
  .mpch__foot .mpch__key { display: none; }
  .mpch__tick:nth-child(2n) > span { display: none; }
}
/* Keep hidden finish labels inside small cards. Thin the axis before adjacent times collide. */
@container mpch (max-width: 350px) {
  .mpch__body { overflow: clip; }
  .mpch__tick:not(:nth-child(4n+1)) > span { display: none; }
}
@container mpch (max-width: 465px) {
  .mpch:not([data-agent-tones=reference] *) .mpch__tick[data-flip] > span { display:none; }
}
@keyframes mpch-fade {
  0% { opacity: 0; }
}
@keyframes mpch-pop {
  0% { opacity: 0; transform: scale(0.85); }
}
@keyframes mpch-draw {
  0% { opacity: 0; clip-path: inset(0px 100% 0px 0px); }
  100% { opacity: 1; clip-path: inset(-4px); }
}
@keyframes mpch-sweep {
  100% { background-position: calc(100% + 60px) 0px; }
}
@keyframes mpch-glow {
  0% { opacity: 0.45; }
  100% { opacity: 1; }
}
@keyframes mpch-spin {
  100% { transform: rotate(360deg); }
}
@keyframes mpch-shine {
  0% { background-position: 100% 0px; }
  100% { background-position: 0px 0px; }
}
@media (prefers-reduced-motion: reduce) {
  .mpch { transition: none; }
  .mpch *, .mpch ::before, .mpch ::after { animation: none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mpch {
  --mpch-card: #1c1c1f;
  --mpch-strong: var(--mui-plan-ink, #ffffff);
  --mpch-ink: var(--mui-plan-ink, rgba(255, 255, 255, 0.9));
  --mpch-text: var(--mui-plan-muted, rgba(255, 255, 255, 0.62));
  --mpch-muted: var(--mui-plan-muted, rgba(255, 255, 255, 0.45));
  --mpch-faint: var(--mui-plan-placeholder, rgba(255, 255, 255, 0.28));
  --mpch-line: var(--mui-plan-border, rgba(255, 255, 255, 0.08));
  --mpch-grid: rgba(255, 255, 255, 0.05);
  --mpch-hover: var(--mui-plan-subtle, rgba(255, 255, 255, 0.025));
  --mpch-accent: var(--mui-plan-blue, #4fb0fe);
  --mpch-now: color-mix(in srgb, var(--mui-plan-blue, #4fb0fe) 55%, transparent);
  --mpch-ghost: rgba(255, 255, 255, 0.3);
  --mpch-link: color-mix(in srgb, #ffffff 55%, var(--mpch-card));
  --mpch-actual-bg: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 16%, transparent);
  --mpch-actual-edge: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 38%, transparent);
  --mpch-actual-mark: color-mix(in srgb, var(--mui-plan-purple, #b98af0) 80%, transparent);
  --mpch-over-bg: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 18%, transparent);
  --mpch-over-edge: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 45%, transparent);
  --mpch-over-ink: var(--mui-plan-warning, #ffb35c);
  --mpch-forecast-bg: rgba(255, 255, 255, 0.05);
  --mpch-forecast-edge: rgba(255, 255, 255, 0.09);
  --mpch-early-ink: var(--mui-plan-green, #5fc88a);
  --mpch-early-fill: color-mix(in srgb, var(--mui-plan-green, #7dcf9f) 14%, transparent);
  --mpch-shine: rgba(255, 255, 255, 0.4);
  --mpch-late-bg: color-mix(in srgb, var(--mui-plan-orange, #f2a15c) 7%, transparent);
  --mpch-early-bg: color-mix(in srgb, var(--mui-plan-green, #7dcf9f) 6%, transparent);
  --mpch-focus: var(--mui-plan-focus, rgba(77, 141, 255, 0.8));
  --mpch-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  }
:where(.dark, [data-theme="dark"]) .mpch :is(.mpch__verdict, .mpch__finish[data-kind="plan"] > span) { background: var(--mui-plan-subtle, rgba(255, 255, 255, 0.07)); }
.mpch:not([data-agent-tones=reference] *) {
  --mpch-strong:var(--mui-strong);
  --mpch-ink:var(--mui-text);
  --mpch-text:var(--mui-muted);
  --mpch-muted:var(--mui-muted);
  --mpch-faint:var(--mui-faint);
  --mpch-card:var(--mui-panel);
  --mpch-over-ink:var(--mui-amber);
  --mpch-early-ink:var(--mui-green-text);
  --mpch-shadow:var(--mui-shadow-card);
  font-family:var(--mui-font);
}
.mpch:not([data-agent-tones=reference] *) .mpch__live { -webkit-text-fill-color:currentColor; background:none; animation:none; }
`;function ca(n){return n.mode==="actual"?a.jsx(ga,{...n}):_.createElement(ba,{...n,key:n.plan.id})}function ra(n){return n==null?"":typeof n!="object"?String(n):JSON.stringify(n,(p,c)=>c&&typeof c=="object"&&!Array.isArray(c)?Object.fromEntries(Object.keys(c).sort().map(m=>[m,c[m]])):c,2)}function va(n,p,c,m){var P,M,W,x,y,F;const k=n.changeKind==="independent",l=k?n.materializedItemId:n.targetItemId??n.materializedItemId??((P=n.affectedItemIds)==null?void 0:P[0]),f=p.find(v=>v.id===l),d=[...n.history??[]].reverse(),s=n.status==="pending_confirmation"?f:((M=d.find(v=>v.priorSnapshot))==null?void 0:M.priorSnapshot)??(["deferred","cancelled"].includes(n.status)?f:void 0),i=n.status!=="pending_confirmation"&&n.changeKind==="supplement"?((x=(W=d.find(v=>v.supplementRollback))==null?void 0:W.supplementRollback)==null?void 0:x.before)??s:s,t=n.proposedItem,u=[];function o(v,S,N,e){if(e===void 0)return;const I=ra(N),b=ra(e);I!==b&&u.push({label:c?S:v,old:I,value:b})}const g=v=>v?m(v):void 0;o("Task","任务",s==null?void 0:s.title,t==null?void 0:t.title),o("Executor","执行器",g(i==null?void 0:i.executorId),g(t==null?void 0:t.executorId)),o("Model","模型",i==null?void 0:i.executorModel,t==null?void 0:t.executorModel),o("Reviewer","审阅者",g(i==null?void 0:i.reviewExecutorId),g(t==null?void 0:t.reviewExecutorId));const D=v=>v.map(S=>{var N;return((N=p.find(e=>e.id===S))==null?void 0:N.title)??S}).join(c?"、":", "),O=[...new Set([...k?[]:(i==null?void 0:i.dependsOn)??[],...n.dependsOn??[],...(t==null?void 0:t.dependsOn)??[]])];if((n.dependsOn||t!=null&&t.dependsOn)&&o("Depends on","前置任务",D((i==null?void 0:i.dependsOn)??[]),D(O)),o("Requirements","要求",s==null?void 0:s.prompt,t==null?void 0:t.prompt),o("Deliverables","交付物",s==null?void 0:s.deliverables,t==null?void 0:t.deliverables),o("Acceptance","验收标准",s==null?void 0:s.acceptance,t==null?void 0:t.acceptance),o("Files","文件",(y=s==null?void 0:s.scopeFiles)==null?void 0:y.join(`
`),(F=(t==null?void 0:t.scopeFiles)??n.scopeFiles)==null?void 0:F.join(`
`)),o("Verify","验证命令",s==null?void 0:s.verifyCommand,t==null?void 0:t.verifyCommand),(t==null?void 0:t.browserVerify)!==void 0){const v=(s==null?void 0:s.browserVerify)??{},S=t.browserVerify??{},N={startCommand:"启动命令",testCommand:"测试命令",scenarios:"验收场景",viewport:"视口",readyPath:"就绪地址",readyUrl:"就绪地址",timeoutMs:"总时限",mobile:"移动端",requiredCases:"必过用例",hostOnly:"仅宿主运行"};for(const e of new Set([...Object.keys(v),...Object.keys(S)]))o("Browser · "+e,"浏览器 · "+(N[e]??e),Object.hasOwn(v,e)?Reflect.get(v,e):null,Object.hasOwn(S,e)?Reflect.get(S,e):null)}return u}function ba({plan:n,busy:p,onAction:c,locale:m,className:k,executorLabel:l=String}){const{changes:f=[],handoffs:d=[],items:s=[]}=n,i=m==="zh",t=(e,I)=>i?I:e,u={pending_confirmation:t("Needs review","待确认"),confirmed:t("Confirmed","已确认"),dispatched:t("Dispatched","已派发"),deferred:t("Next release","排入下版"),cancelled:t("Cancelled","已取消"),completed:t("Completed","已完成"),pending:t("Pending","待执行")},o={supplement:t("Supplement","任务补充"),independent:t("New task","独立交付"),reorder:t("Reorder","调整顺序"),defer:t("Defer","推迟下版")},g=[...f,...d].filter(e=>e.status==="pending_confirmation").length,D=_.useRef(g>0),O=_.useRef(null);_.useLayoutEffect(()=>{g&&O.current&&(O.current.open=!0)},[g]);const[P,M]=_.useState(),[W,x]=_.useState(),y=_.useRef(null),F=JSON.stringify([f.map(e=>[e.id,e.status,e.updatedAt]),d,s.map(e=>[e.id,e.ticketId])]);_.useLayoutEffect(()=>(M(void 0),x(void 0),()=>{var e;(e=y.current)==null||e.abort(),y.current=null}),[F]);async function v(e,I){if(!c||y.current||p)return;const b=new AbortController;y.current=b,M(e),x(void 0);try{await da(c(I,b.signal))}catch{b.signal.aborted||x(e)}finally{y.current===b&&(y.current=null,M(void 0))}}function S(e,I,b){return!c||!b.length?null:a.jsxs(a.Fragment,{children:[a.jsxs("div",{className:"mpcr-buttons","aria-busy":P===e,children:[b.map(([A,j])=>a.jsx("button",{type:"button","aria-label":A+" "+I,"data-action":j.action,disabled:p||!!P,onClick:()=>void v(e,j),children:A},j.action)),P===e&&a.jsx("span",{role:"status",children:t("Submitting…","提交中…")})]}),W===e&&a.jsx("span",{role:"alert",children:t("Could not submit. Try again.","提交失败，请重试。")})]})}function N(e){return e.some(Boolean)&&a.jsx("small",{children:e.filter(Boolean).join(" · ")})}return!f.length&&!d.length?null:a.jsxs(a.Fragment,{children:[a.jsx(ia,{name:"plan-changes",css:_a}),a.jsxs("details",{className:["mpcr mui-anim",k].filter(Boolean).join(" "),ref:O,open:D.current,children:[a.jsxs("summary",{children:[t("Changes and handoffs","计划变更与交接")," ",a.jsx("span",{children:g?g+t(" pending"," 项待确认"):f.length+d.length})]}),d.map(e=>{var j,T,z;const I="handoff:"+e.id,b=((j=s.find(E=>E.id===e.planItemId))==null?void 0:j.title)??e.planItemId,A={kind:"handoff",handoffId:e.id,planId:n.id,planItemId:e.planItemId};return a.jsxs("article",{"data-handoff-id":e.id,children:[a.jsxs("header",{children:[a.jsx("strong",{children:b}),a.jsx("span",{"data-state":e.status,children:e.status==="completed"?t("Handed off","已交接"):u[e.status]})]}),a.jsxs("div",{children:[l(e.fromExecutorId)," → ",l(e.toExecutorId),e.toModel&&" · "+e.toModel]}),N([e.reviewId&&t("Review ","审阅 ")+e.reviewId,e.sourceContentId&&t("Revision ","版本 ")+e.sourceContentId,e.reReviewExecutorId&&t("Re-review ","再次审阅 ")+l(e.reReviewExecutorId),e.confirmedAt]),!!((T=e.findings)!=null&&T.length)&&a.jsx("ol",{children:e.findings.map((E,K)=>a.jsx("li",{children:E},K))}),(z=e.actions)==null?void 0:z.map(E=>a.jsxs("div",{className:"mpcr-receipt",children:[E.label,a.jsx("span",{children:u[E.status]})]},E.kind)),e.status==="pending_confirmation"&&S(I,b,[[t("Reassign and hand off","确认改派并交接"),{...A,action:"confirm"}],[t("Cancel handoff","取消交接"),{...A,action:"cancel"}]])]},I)}),f.map(e=>{var E,K;const I="change:"+e.id,b={kind:"change",changeId:e.id,planId:n.id,expectedUpdatedAt:e.updatedAt},A=[],j=e.status==="pending_confirmation",T=e.status==="confirmed"&&!s.some(w=>w.id===e.materializedItemId&&w.ticketId!==void 0);j&&A.push([t("Confirm change","确认变更"),{...b,action:"confirm"}]),(j||T)&&A.push([t("Next release","排入下版"),{...b,action:"defer"}]),(j||T||e.status==="deferred")&&A.push([t("Cancel change","取消变更"),{...b,action:"cancel"}]);const z=va(e,s,i,l);return a.jsxs("article",{"data-change-id":e.id,children:[a.jsxs("header",{children:[a.jsx("strong",{children:e.title}),a.jsx("span",{"data-state":e.status,children:u[e.status]})]}),N([o[e.changeKind],e.demandKey,e.basePlanVersion&&t("Baseline ","基线 ")+e.basePlanVersion,e.sourceMessageId,e.sourceReceiptId,e.confirmedAt,e.dispatchedAt]),e.summary&&a.jsx("div",{children:e.summary}),z.length>0&&a.jsx("dl",{children:z.map(({label:w,old:R,value:J})=>{const r=a.jsxs(a.Fragment,{children:[R&&a.jsx("del",{children:R}),a.jsx("ins",{children:J||t("Removed","已移除")})]});return a.jsxs("div",{children:[a.jsx("dt",{children:w}),a.jsx("dd",{children:R.length+J.length>180?a.jsxs("details",{children:[a.jsx("summary",{children:t("View full change","查看完整变更")}),r]}):r})]},w)})}),e.milestoneImpact&&a.jsxs("div",{children:[t("Milestone","里程碑")," · ",e.milestoneImpact]}),(E=e.tradeoffOptions)==null?void 0:E.map((w,R)=>a.jsxs("div",{children:[w.label,w.recommended&&t(" (recommended)","（推荐）")," · ",w.impact]},R)),e.startCondition&&a.jsxs("div",{children:[t("Start when","开工条件")," · ",e.startCondition]}),S(I,e.title,A),!!((K=e.history)!=null&&K.length)&&a.jsxs("details",{children:[a.jsxs("summary",{children:[t("History","变更历史")," (",e.history.length,")"]}),a.jsx("ol",{children:e.history.map((w,R)=>a.jsx("li",{children:[w.at,w.changeKind&&o[w.changeKind],u[w.status],w.summary,w.sourceMessageId].filter(Boolean).join(" · ")},R))})]})]},I)})]})]})}const _a=`
.mpcr{width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere;text-align:start;color:var(--mui-text);background:var(--mui-panel);box-shadow:var(--mui-shadow-card);border-radius:12px;font:var(--mui-weight-regular) 13px/20px var(--mui-font);container-type:inline-size}
.mpcr *{box-sizing:border-box}
.mpcr summary{cursor:pointer;color:var(--mui-muted);font-size:12px}
.mpcr>summary{padding:12px 16px;font-size:13px;font-weight:var(--mui-weight-medium);color:var(--mui-strong)}
.mpcr>summary span{float:right;color:var(--mui-muted);font-size:12px}
.mpcr article{display:grid;gap:7px;padding:12px 16px;border-top:1px solid var(--mui-line);grid-template-columns:minmax(0,1fr);animation:mpcr-in 220ms var(--mui-ease-glide)}
.mpcr header,.mpcr-receipt,.mpcr-buttons{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
.mpcr strong,.mpcr button{font-weight:var(--mui-weight-medium)}
.mpcr [data-state]{padding:1px 7px;color:var(--mui-muted);background:var(--mui-wash);border-radius:6px;font-size:12px}
.mpcr [data-state=pending_confirmation]{color:var(--mui-amber);background:var(--mui-amber-soft)}
.mpcr :is([data-state=completed],[data-state=confirmed],[data-state=dispatched]){color:var(--mui-green-text);background:var(--mui-green-soft)}
.mpcr small,.mpcr dt,.mpcr-receipt span{color:var(--mui-muted);font-size:12px}
.mpcr ol{padding-inline-start:18px;margin:0}
.mpcr dl,.mpcr dd{margin:0;min-width:0}
.mpcr dl>div{display:grid;grid-template-columns:104px minmax(0,1fr);gap:6px;padding:5px 0;border-top:1px solid var(--mui-line)}
.mpcr del,.mpcr ins{display:block;white-space:pre-wrap}
.mpcr del{color:var(--mui-muted)}
.mpcr ins{text-decoration:none;color:var(--mui-green-text)}
.mpcr .mpcr-buttons{justify-content:flex-start;margin-top:4px}
.mpcr button{font-family:inherit;font-size:12px;line-height:18px;border:none;padding:6px 10px;cursor:pointer;border-radius:7px;color:var(--mui-text);background:var(--mui-fill);transition:background var(--mui-dur-fast),transform var(--mui-dur-instant)}
.mpcr button:hover{background:var(--mui-line-strong)}
.mpcr button[data-action=confirm]{color:var(--mui-primary-text);background:var(--mui-primary)}
.mpcr button[data-action=confirm]:hover{opacity:.86}
.mpcr button:disabled{cursor:default;opacity:.6}
.mpcr button:active:not(:disabled){transform:scale(var(--mui-press))}
.mpcr :focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mpcr [role=alert]{color:var(--mui-red)}
@keyframes mpcr-in{from{opacity:0;transform:translateY(4px)}}
@container (max-width:440px){.mpcr dl>div{grid-template-columns:minmax(0,1fr);gap:0}}
@media(prefers-reduced-motion:reduce){.mpcr article,.mpcr button{animation:none;transition:none}}
`,ka=[["brief","Read the brief","阅读需求",20,0,16,.03,[]],["copy","Draft the copy","撰写文案",40,17,69,.23,["brief"]],["layout","Build the layout","搭建布局",60,17,102,.47,["brief"]],["tests","Write the tests","编写测试",30,70,98,.09,["copy"]],["stripe","Wire up Stripe","接入 Stripe",45,103,141,.14,["layout"]],["fix","Run tests and fix","运行测试并修复",35,142,197,.31,["stripe","tests"]],["pr","Open the pull request","创建合并请求",15,198,212,.03,["fix"]]];function wa({time:n,zh:p=!1}){const c=Math.min(212e3,n),m=ka.map(([k,l,f,d,s,i,t,u])=>{const o=s*1e3,g=i*1e3;return{id:k,title:p?f:l,plan:d*1e3,deps:u,start:c>=o?o:void 0,end:c>=g?g:void 0,cost:t*Math.min(1,Math.max(0,(c-o)/(g-o)))}});return a.jsx(ca,{mode:"actual",steps:m,now:c,budget:1.03,task:p?"上线定价页面":"Ship the pricing page",locale:p?"zh":"en"})}function ya(n){return{id:"release",items:[{id:"draft",title:n?"定价页文案":"Pricing copy",executorId:"Writer"},{id:"pay",title:n?"结账流程":"Checkout",verifyCommand:"npm test",executorId:"Atlas",dependsOn:["draft"]}],changes:[{id:"c1",demandKey:"PAY-18",updatedAt:"v2",basePlanVersion:"v1",targetItemId:"pay",changeKind:"supplement",status:"pending_confirmation",title:n?"增加移动端结账验收":"Check mobile checkout",summary:n?"发布前验证窄屏下的支付按钮。":"Verify the payment button on narrow screens before release.",proposedItem:{verifyCommand:"npm run test:checkout",acceptance:n?"在 390px 宽度下可完成支付":"Pay at 390px without horizontal scrolling"},sourceReceiptId:"QA-14"}],handoffs:[{id:"h1",planItemId:"draft",reviewId:"R-21",fromExecutorId:"Writer",toExecutorId:"Atlas",status:"pending_confirmation",findings:[n?"试用期限与结账页不一致。":"The trial period differs from checkout."],actions:[{kind:"review",status:"pending",label:n?"复核试用条款":"Review the trial terms"}]}]}}function ja({zh:n}){const[p,c]=_.useState(()=>ya(n));function m(k){c(l=>{var d,s;if(k.kind==="handoff"){const i=k.action==="confirm"?"completed":"cancelled";return{...l,handoffs:(d=l.handoffs)==null?void 0:d.map(t=>{var u;return{...t,status:i,actions:(u=t.actions)==null?void 0:u.map(o=>({...o,status:i}))}})}}const f={confirm:"confirmed",defer:"deferred",cancel:"cancelled"}[k.action];return{...l,changes:(s=l.changes)==null?void 0:s.map(i=>{var t;return{...i,status:f,updatedAt:i.updatedAt+"+",history:[...i.history??[],{at:i.updatedAt,status:f,summary:i.title,priorSnapshot:(t=l.items)==null?void 0:t[1]}]}})}})}return a.jsx(ca,{plan:p,onAction:m,locale:n?"zh":"en"})}function Ia({zh:n,detail:p}){const c=sa(),[m,k]=_.useState(0),[l,f]=_.useState(!1);return _.useEffect(()=>{if(l||c)return;let d=performance.now(),s=requestAnimationFrame(function i(t){if(t-d>=30){const u=(t-d)*10;k(o=>(o+u)%252e3),d=t}s=requestAnimationFrame(i)});return()=>cancelAnimationFrame(s)},[l,c]),a.jsxs(a.Fragment,{children:[a.jsx(wa,{time:c?12e4:m,zh:n}),p&&!c&&a.jsxs("div",{className:"mpic-controls",children:[a.jsx("button",{type:"button",onClick:()=>f(!l),children:l?n?"继续":"Resume":n?"暂停":"Pause"}),a.jsx("button",{type:"button",onClick:()=>{k(212e3),f(!0)},children:n?"查看结果":"Show result"})]})]})}function Ma({zh:n,detail:p}){const[c,m]=_.useState(!1),[k,l]=_.useState(0);return a.jsxs("div",{className:"mpde-demo-content mpch-demo",children:[p&&a.jsxs("div",{className:"mpic-controls",children:[a.jsxs("select",{"aria-label":n?"演示场景":"Example",value:c?"review":"actual",onChange:f=>m(f.target.value==="review"),children:[a.jsx("option",{value:"actual",children:n?"计划与实际":"Plan vs actual"}),a.jsx("option",{value:"review",children:n?"变更与交接":"Changes and handoffs"})]}),a.jsx("button",{type:"button",onClick:()=>l(f=>f+1),children:n?"重置":"Reset"})]}),c?a.jsx(ja,{zh:n},k):a.jsx(Ia,{zh:n,detail:p},k)]})}export{wa as Timeline,Ma as default};
