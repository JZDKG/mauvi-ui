import{r as l,j as e,C as de,b as pe,u as he,A as ie,m as q,c as h,O as ge,n as xe,o as se,a as fe,P as ze,g as _e,e as ve}from"./index-FzI0B4i7.js";import"./react-XC8JrA8A.js";const A=1024*1024,be=[".pdf",".png",".jpg",".xlsx",".docx",".mp4"],ye=[["Q3-Board-Report.pdf",4.2],["Hero-Shot.png",2.6],["Budget-2027.xlsx",1.3],["Product-Demo.mp4",32]];function Z(r){return r>=A?+(r/A).toFixed(1)+" MB":r>=1024?+(r/1024).toFixed(1)+" KB":r+" B"}function ne(r,i){const m=i>=A?A:i>=1024?1024:1;return(r/m).toFixed(1)+" of "+Z(i)}function we({autoplay:r,disabled:i,onUpload:m,onChange:x,onRemove:p,onRetry:w,maxCount:c=1/0,accept:d=r?be:[],maxSize:j=25*A,hint:I}){const L=l.useId(),D=l.useRef(null),R=l.useRef(null),[n,N]=l.useState([]),[z,b]=l.useState(0),[C,H]=l.useState(""),y=l.useRef(new Map),O=l.useRef(new Set),P=l.useRef([]),me=l.useRef(0),S=l.useRef(0),f=n.filter(a=>!a.removing),F=f.filter(a=>a.status==="uploading"),le=f.filter(a=>a.status==="done").length,Y=f.filter(a=>a.status==="ready").length,B=le+Y,Q=Y?"added":"uploaded",J="Uploading "+F.length+" of "+f.length,U=l.useRef(x);l.useLayoutEffect(()=>{U.current=x},[x]),l.useEffect(()=>{var a;(a=U.current)==null||a.call(U,n.filter(s=>!s.removing).map(({id:s,name:t,size:o,file:_,status:T,progress:g,error:v})=>({id:s,name:t,size:o,file:_,status:T,progress:g,error:v})))},[n]),l.useLayoutEffect(()=>{const a=R.current,s=()=>{a.parentElement.style.height=a.offsetHeight+"px"};s();const t=new ResizeObserver(s);return t.observe(a),()=>t.disconnect()},[]);function $(a,s){const t=window.setTimeout(()=>{O.current.delete(t),a()},s);return O.current.add(t),t}function X(){P.current.forEach(a=>{clearTimeout(a),O.current.delete(a)}),P.current=[],b(0)}function W(a,s=!1){var te;const{id:t,file:o,name:_,size:T}=a;(te=y.current.get(t))==null||te.abort();const g=new AbortController;y.current.set(t,g);const{signal:v}=g,E=performance.now(),G=u=>N(k=>k.map(M=>M.id===t?{...M,...u}:M)),V=u=>{v.aborted||y.current.get(t)!==g||(y.current.delete(t),G(u?{status:"error",error:u}:{status:"done",progress:1}),H(_+(u?": upload failed":" uploaded")))},K=u=>{if(v.aborted||y.current.get(t)!==g||!Number.isFinite(u))return;const k=Math.max(0,Math.min(u,1));G({progress:k,seconds:k?Math.ceil((performance.now()-E)*(1-k)/k/1e3):void 0})};if(o&&!m)y.current.delete(t),G({status:"ready"}),H(_+" added");else if(o&&m)Promise.resolve().then(()=>v.aborted?void 0:m(o,K,v)).then(()=>V(),u=>V(u instanceof Error&&u.message||"Upload failed"));else{let u=function(){if(v.aborted)return;const M=(performance.now()-E)/k;s&&M>=.62?(K(.62),V("Connection lost")):M>=1?V():(K(M),$(u,100))};const k=2e3+T/A*400;$(u,100)}}function ee(a,s,t,o=!1,_=!1){const T=a.includes(".")?a.slice(a.lastIndexOf(".")).toLowerCase():"",g=_?"Too many files":s>j?"Too large – max "+Z(j):d.length&&!d.some(E=>E.toLowerCase()===T)?(T||"These")+" files aren't supported":void 0,v={id:L+"-"+me.current++,name:a,size:s,file:t,progress:0,status:g?"error":t&&!m?"ready":"uploading",error:g,rejected:!!g};N(E=>[...E,v]),g?H(a+": "+g):W(v,o)}l.useEffect(()=>{r&&!i&&(P.current.push($(()=>b(4),700)),ye.forEach(([t,o],_)=>P.current.push($(()=>{b(0),ee(t,Math.round(o*A),void 0,_===2,_>=c)},1901+_*130))));const a=O.current,s=y.current;return()=>{a.forEach(t=>clearTimeout(t)),a.clear(),s.forEach(t=>t.abort()),s.clear()}},[]);function ae(a){if(i||!(a!=null&&a.length))return;X();const s=f.filter(t=>!t.rejected).length;Array.from(a).forEach((t,o)=>ee(t.name,t.size,t,!1,s+o>=c))}function re(a){const s=new Set(a.map(t=>t.id));s.forEach(t=>{var o;(o=y.current.get(t))==null||o.abort(),y.current.delete(t)}),N(t=>t.map(o=>s.has(o.id)?{...o,removing:!0}:o)),$(()=>N(t=>t.filter(o=>!s.has(o.id))),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:460),s.forEach(t=>p==null?void 0:p(t))}function ce(a){N(s=>s.map(t=>t.id!==a.id?t:{...t,status:"uploading",progress:0,error:void 0,seconds:void 0})),W(a),w==null||w(a.id)}const ue=d.slice(0,3).map(a=>a.replace(/^\./,"").toUpperCase()).join(", ")+(d.length>3?" and more":"");return e.jsxs(e.Fragment,{children:[e.jsx(de,{name:"AttachmentDropzone",css:Be}),e.jsxs("div",{className:"mdz",children:[e.jsxs("div",{className:"mdz__card",children:[e.jsx("div",{className:"mdz__body",children:e.jsxs("div",{ref:R,className:"mdz__inner",children:[e.jsx("input",{type:"file",className:"mdz__input",accept:d.join(","),disabled:i,multiple:!0,ref:D,tabIndex:-1,onChange:a=>{ae(a.target.files),a.target.value=""}}),e.jsxs("button",{type:"button",disabled:i,"aria-describedby":L,className:"mdz__area","data-dragging":!!z||void 0,onClick:()=>{var a;X(),(a=D.current)==null||a.click()},onDragEnter:a=>{a.preventDefault(),!(i||!a.dataTransfer.types.includes("Files"))&&(X(),S.current++,b(a.dataTransfer.items.length||1))},onDragLeave:()=>{--S.current<=0&&(S.current=0,b(0))},onDragOver:a=>a.preventDefault(),onDrop:a=>{a.preventDefault(),S.current=0,b(0),ae(a.dataTransfer.files)},children:[e.jsxs("span",{className:"mdz__stack","aria-hidden":!0,children:[e.jsx("span",{className:"mdz__sheet mdz__sheet-l",children:je}),e.jsx("span",{className:"mdz__sheet mdz__sheet-r",children:ke}),e.jsx("span",{className:"mdz__sheet mdz__sheet-m",children:Ne})]}),e.jsx("span",{className:"mdz__title",children:z?"Release to upload "+z+(z===1?" file":" files"):e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"mdz__for-mouse",children:["Drop files here or ",e.jsx("span",{className:"mdz__browse",children:"browse"})]}),e.jsxs("span",{className:"mdz__for-touch",children:["Tap to ",e.jsx("span",{className:"mdz__browse",children:"choose files"})]})]})},z?"drag":"idle"),e.jsx("span",{className:"mdz__hint",id:L,children:I??(ue||"Any file")+" · up to "+Z(j)+" each"})]}),e.jsx("ul",{"aria-label":"Uploads",className:"mdz__list",children:n.map(a=>e.jsx("li",{className:"mdz__row","data-status":a.status,"data-removing":a.removing||void 0,children:e.jsxs("div",{className:"mdz__row-inner",children:[Me(a.name),e.jsxs("div",{className:"mdz__info",children:[e.jsxs("div",{className:"mdz__line",children:[e.jsx("span",{className:"mdz__name",dir:"auto",title:a.name,children:a.name}),a.status==="done"&&e.jsx("span",{"aria-label":"Uploaded",className:"mdz__done",children:Ae})]}),e.jsx("div",{className:"mdz__meta",children:a.error?e.jsx("span",{dir:"auto",className:"mdz__error",children:a.error}):a.status==="done"||a.status==="ready"?Z(a.size):e.jsxs(e.Fragment,{children:[ne(a.size*a.progress,a.size),e.jsx("span",{className:"mdz__dot",children:"·"}),a.seconds===void 0?"starting":a.seconds<=1?"almost done":a.seconds+"s left"]})},a.status),!a.rejected&&a.status!=="ready"&&e.jsx("div",{"aria-label":a.name+" upload","aria-valuemax":100,"aria-valuemin":0,"aria-valuenow":Math.round(a.progress*100),className:"mdz__bar","data-hidden":a.status==="done"||void 0,role:"progressbar",children:e.jsx("span",{style:{transform:"scaleX("+a.progress+")"}})})]}),e.jsxs("div",{className:"mdz__actions",children:[a.status==="error"&&!a.rejected&&e.jsx("button",{type:"button","aria-label":"Retry "+a.name,disabled:i||a.removing,className:"mdz__icon-btn mdz__retry",onClick:()=>ce(a),children:Ee}),e.jsx("button",{type:"button",className:"mdz__icon-btn","aria-label":"Remove "+a.name,disabled:i||a.removing,onClick:()=>re([a]),children:Te})]})]})},a.id))})]})}),e.jsxs("div",{className:"mdz__foot",children:[f.length?F.length?e.jsxs("span",{className:"mdz__summary",children:[e.jsx("span",{className:"mdz__shimmer","data-text":J,children:J}),e.jsx("span",{className:"mdz__dot",children:"·"}),ne(F.reduce((a,s)=>a+s.size*s.progress,0),F.reduce((a,s)=>a+s.size,0))]}):e.jsxs("span",{className:"mdz__summary mdz__summary-done",children:[B<f.length?Le:Y?null:Fe,B===f.length?B+(B===1?" file ":" files ")+Q:B+" of "+f.length+" "+Q]}):e.jsx("span",{className:"mdz__foot-idle",children:"No files yet"}),!!f.length&&!F.length&&e.jsx("button",{type:"button",className:"mdz__clear",disabled:i,onClick:()=>re(f),children:"Clear"})]})]}),e.jsx("span",{"aria-live":"polite",className:"mdz__live",children:C})]})]})}const je=e.jsxs("svg",{viewBox:"0 0 30 36",className:"mdz__badge","aria-hidden":"true",children:[e.jsx("path",{d:"M5 1h14l10 10v20a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z",className:"mdz__badge-sheet"}),e.jsx("path",{d:"M19 1v6a4 4 0 0 0 4 4h6",className:"mdz__badge-fold"}),e.jsx("rect",{x:"0",y:"19",width:"23.6",height:"11",rx:"3",fill:"#f04438",fillOpacity:"0.12"}),e.jsx("text",{x:"4",y:"27.2",className:"mdz__badge-text",fill:"#f04438",children:"PDF"})]}),ke=e.jsxs("svg",{viewBox:"0 0 30 36",className:"mdz__badge","aria-hidden":"true",children:[e.jsx("path",{d:"M5 1h14l10 10v20a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z",className:"mdz__badge-sheet"}),e.jsx("path",{d:"M19 1v6a4 4 0 0 0 4 4h6",className:"mdz__badge-fold"}),e.jsx("rect",{x:"6.399999999999999",y:"19",width:"23.6",height:"11",rx:"3",fill:"#a651f0",fillOpacity:"0.12"}),e.jsx("text",{x:"10.399999999999999",y:"27.2",className:"mdz__badge-text",fill:"#a651f0",children:"PNG"})]}),Ne=e.jsx("svg",{viewBox:"0 0 24 24",className:"mdz__glyph","aria-hidden":"true",children:e.jsx("path",{d:"M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15"})});function Me(r){var x;const i=((x=r.split(".").pop())==null?void 0:x.toLowerCase())??"",m=/^(png|jpg|jpeg|webp|gif)$/.test(i)?"#a651f0":/^(xlsx|xls|csv)$/.test(i)?"#1e8a4f":/^(mp4|mov)$/.test(i)?"#e8b000":i==="pdf"?"#f04438":"#0070d6";return e.jsxs("svg",{viewBox:"0 0 16 16",className:"mdz__file","aria-hidden":"true",children:[e.jsx("path",{className:"mdz__file-sheet",d:"M4 1.75h5l3.25 3.25v8A1.25 1.25 0 0 1 11 14.25H4A1.25 1.25 0 0 1 2.75 13V3A1.25 1.25 0 0 1 4 1.75Z"}),e.jsx("path",{className:"mdz__file-fold",d:"M9 1.75V4a1 1 0 0 0 1 1h2.25"}),e.jsx("rect",{x:"1",y:"8.5",width:"9",height:"4.5",rx:"1.25",fill:m})]})}const Ae=e.jsx("svg",{viewBox:"0 0 16 16",className:"mdz__glyph","data-solid":"true","aria-hidden":"true",children:e.jsx("path",{d:"M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm8.9-1.2a.5.5 0 0 0-.8-.6L7.44 9.23 6.35 8.15a.5.5 0 1 0-.7.7l1.5 1.5a.5.5 0 0 0 .76-.06l2.5-3.5Z"})}),Te=e.jsx("svg",{viewBox:"0 0 24 24",className:"mdz__glyph","aria-hidden":"true",children:e.jsx("path",{d:"M7 7l10 10M17 7 7 17"})}),Ee=e.jsx("svg",{viewBox:"0 0 24 24",className:"mdz__glyph","aria-hidden":"true",children:e.jsx("path",{d:"M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5"})}),Le=e.jsx("svg",{viewBox:"0 0 16 16",className:"mdz__glyph mdz__warn","data-solid":"true","aria-hidden":"true",children:e.jsx("path",{d:"M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0ZM8 4.6a.6.6 0 0 0-.6.6v3.2a.6.6 0 0 0 1.2 0V5.2a.6.6 0 0 0-.6-.6Zm0 6.9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"})}),Fe=e.jsx("svg",{viewBox:"0 0 16 16",className:"mdz__glyph mdz__ok","data-solid":"true","aria-hidden":"true",children:e.jsx("path",{d:"M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm8.9-1.2a.5.5 0 0 0-.8-.6L7.44 9.23 6.35 8.15a.5.5 0 1 0-.7.7l1.5 1.5a.5.5 0 0 0 .76-.06l2.5-3.5Z"})}),Be=`.mdz { --mdz-card: #ffffff; --mdz-ink: var(--aui-ink, rgba(0, 0, 0, 0.88)); --mdz-strong: #000000; --mdz-text: var(--aui-muted, rgba(0, 0, 0, 0.61)); --mdz-muted: var(--aui-muted, rgba(0, 0, 0, 0.45)); --mdz-faint: var(--aui-placeholder, rgba(0, 0, 0, 0.27)); --mdz-icon: var(--aui-muted, rgba(0, 0, 0, 0.447)); --mdz-line: var(--aui-border, rgba(0, 0, 0, 0.06)); --mdz-dash: rgba(0, 0, 0, 0.12); --mdz-dash-hover: rgba(0, 0, 0, 0.2); --mdz-sheet-line: rgba(0, 0, 0, 0.14); --mdz-track: rgba(0, 0, 0, 0.06); --mdz-wash: var(--aui-subtle, rgba(0, 0, 0, 0.03)); --mdz-wash-big: rgba(0, 0, 0, 0.015); --mdz-flash: rgba(0, 0, 0, 0.06); --mdz-accent: rgba(0, 96, 226, 0.765); --mdz-accent-soft: rgba(0, 96, 226, 0.035); --mdz-ok: var(--aui-success, #1e8a4f); --mdz-warn: var(--aui-amber, #e8b000); --mdz-danger: var(--aui-red, #f04438); --mdz-shine: rgba(255, 255, 255, 0.82); --mdz-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mdz-focus: var(--aui-focus, rgba(0, 96, 226, 0.7)); --mdz-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1)); position: relative; box-sizing: border-box; container-type: inline-size; display: grid; width: 100%; max-width: 520px; font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mdz-ink); -webkit-font-smoothing: antialiased; }
.mdz *, .mdz ::before, .mdz ::after { box-sizing: border-box; }
:where(.mdz) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mdz) svg { display: block; flex: 0 0 auto; }
.mdz button:focus-visible { outline: 2px solid var(--mdz-focus); outline-offset: 2px; }
.mdz__glyph { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.mdz__glyph[data-solid] { fill: currentcolor; stroke: none; }
.mdz__card { overflow: hidden; border-radius: var(--aui-radius-lg, 10px); background: var(--aui-surface, var(--mdz-card)); box-shadow: var(--aui-shadow-card, var(--mdz-shadow)); }
.mdz__body { overflow: hidden; transition: height 360ms var(--mdz-ease); }
.mdz__inner { display: flow-root; padding: 8px 8px 4px; }
.mdz__input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.mdz__area { position: relative; display: grid; justify-items: center; width: 100%; margin-bottom: 4px; padding: 24px 16px 20px; border: 1px dashed var(--mdz-dash); border-radius: var(--aui-radius-lg, 10px); background: var(--aui-surface, var(--mdz-card)); text-align: center; transition: background-color 160ms, border-color 160ms; }
.mdz__area:hover { border-color: var(--mdz-dash-hover); background-color: var(--mdz-wash-big); }
.mdz__area[data-dragging] { border-color: var(--mdz-accent); background-color: var(--mdz-accent-soft); }
.mdz__area:focus-visible { outline-offset: 2px; }
.mdz__stack { position: relative; width: 64px; height: 44px; margin-bottom: 12px; }
.mdz__sheet { position: absolute; left: 50%; bottom: 0px; width: 30px; height: 36px; margin-left: -15px; border-radius: 6px; background: var(--mdz-card); box-shadow: var(--mdz-shadow); transition: transform 420ms var(--mdz-ease); }
.mdz__sheet-l, .mdz__sheet-r { background: none; box-shadow: none; filter: drop-shadow(rgba(0, 0, 0, 0.05) 0px 1px 1.5px); }
.mdz__sheet .mdz__badge { width: 100%; height: 100%; }
.mdz__sheet-l { transform: translate(-12px, 2px) rotate(-10deg); }
.mdz__sheet-r { transform: translate(12px, 2px) rotate(10deg); }
.mdz__sheet-m { display: grid; place-items: center; transform: translateY(-2px); }
.mdz__sheet-m .mdz__glyph { color: var(--mdz-icon); transition: color 160ms; }
.mdz__area:hover .mdz__sheet-m { transform: translateY(-4px); }
.mdz__area:hover .mdz__sheet-m .mdz__glyph { color: var(--mdz-ink); }
.mdz__area[data-dragging] .mdz__sheet-l { transform: translate(-28px, 0px) rotate(-16deg); }
.mdz__area[data-dragging] .mdz__sheet-r { transform: translate(28px, 0px) rotate(16deg); }
.mdz__area[data-dragging] .mdz__sheet-m { transform: translateY(-8px) scale(1.05); }
.mdz__area[data-dragging] .mdz__sheet-m .mdz__glyph { color: var(--mdz-accent); animation: 900ms ease-in-out 0s infinite normal none running mdz-bob; }
.mdz__badge-sheet { fill: var(--mdz-card); stroke: var(--mdz-sheet-line); stroke-width: 0.9; }
.mdz__badge-fold { fill: none; stroke: var(--mdz-sheet-line); stroke-width: 0.9; stroke-linejoin: round; }
.mdz__badge-text { font-family: inherit; font-size: 6.5px; font-weight: 500; letter-spacing: 0.04em; }
.mdz__title { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-ink); animation: mdz-in 260ms var(--mdz-ease) both; }
.mdz__browse { color: var(--mdz-accent); }
.mdz__hint { font-size: 12px; line-height: 16px; color: var(--mdz-muted); overflow-wrap: anywhere; }
.mdz__list { display: grid; margin: 0px; padding: 0px; list-style: none; }
.mdz__list { max-height: 360px; overflow-y: auto; overscroll-behavior: contain; }
.mdz__row { display: grid; grid-template-rows: 1fr; animation: mdz-grow 420ms var(--mdz-ease) both; transition: grid-template-rows 260ms var(--mdz-ease), opacity 200ms ease; }
.mdz__row[data-removing] { grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 260ms var(--mdz-ease) 200ms, opacity 220ms ease 180ms; }
.mdz__row-inner { position: relative; isolation: isolate; display: flex; align-items: center; gap: 10px; min-height: 0px; overflow: hidden; padding: 8px 0px 8px 8px; }
.mdz__row-inner::before { content: ""; position: absolute; inset: 2px 0px; border-radius: 6px; background: var(--mdz-flash); opacity: 0; pointer-events: none; z-index: -1; }
.mdz__row[data-removing] .mdz__row-inner::before { animation: 280ms ease-out 0s 1 normal both running mdz-flash; }
.mdz__row[data-removing] { pointer-events: none; }
.mdz__row[data-removing] .mdz__icon-btn { background: none; }
.mdz__row + .mdz__row .mdz__row-inner { border-top: 0.5px solid var(--mdz-line); }
.mdz__file { align-self: flex-start; width: 16px; height: 16px; margin-top: 2px; overflow: visible; }
.mdz__file-sheet, .mdz__file-fold { fill: none; stroke: var(--mdz-icon); stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
.mdz__file-sheet { fill: var(--mdz-card); }
.mdz__info { flex: 1 1 0%; min-width: 0px; }
.mdz__line { display: flex; align-items: center; gap: 6px; min-width: 0px; }
.mdz__name { overflow: hidden; font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-ink); white-space: nowrap; text-overflow: ellipsis; }
.mdz__name:has(> .mdz__name-head) { display: flex; min-width: 0px; }
.mdz__name-head { min-width: 0px; overflow: hidden; text-overflow: ellipsis; }
.mdz__name-tail { flex: 0 0 auto; white-space: pre; }
.mdz__done { display: grid; place-items: center; flex: 0 0 auto; color: var(--mdz-ok); animation: 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 0s 1 normal both running mdz-pop; }
.mdz__done .mdz__glyph { width: 14px; height: 14px; }
.mdz__meta { font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mdz-muted); animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__dot { margin: 0px 5px; color: var(--mdz-faint); }
.mdz__error { color: var(--mdz-danger); overflow-wrap: anywhere; }
.mdz__row[data-status="error"] .mdz__row-inner { animation: 380ms ease 0s 1 normal both running mdz-shake; }
.mdz__bar { position: relative; height: 2px; margin-top: 6px; margin-bottom: 2px; overflow: hidden; border-radius: 1px; background: var(--mdz-track); transition: height 320ms var(--mdz-ease) 250ms, margin 320ms var(--mdz-ease) 250ms, opacity 200ms ease 200ms; }
.mdz__bar[data-hidden] { height: 0px; margin-top: 0px; margin-bottom: 0px; opacity: 0; }
.mdz__bar > span { position: absolute; inset: 0px; border-radius: inherit; background: var(--mdz-accent); transform-origin: left center; transition: transform 200ms linear, background-color 200ms; }
.mdz__row[data-status="error"] .mdz__bar > span { background: var(--mdz-danger); }
.mdz__actions { display: flex; flex: 0 0 auto; gap: 2px; }
.mdz__icon-btn { display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); color: var(--mdz-icon); transition: background-color 120ms, color 120ms; }
.mdz__icon-btn:hover { background: var(--mdz-wash); color: var(--mdz-ink); }
.mdz__retry:active .mdz__glyph { transform: rotate(120deg); transition: transform 300ms var(--mdz-ease); }
.mdz__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 44px; padding: 0px 8px 0px 16px; border-top: 0.5px solid var(--mdz-line); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mdz-muted); }
.mdz__foot > span { min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__summary { color: var(--mdz-text); }
.mdz__summary .mdz__dot { color: var(--mdz-faint); }
.mdz__summary-done { display: inline-flex; align-items: center; gap: 6px; color: var(--mdz-ink); }
.mdz__ok { color: var(--mdz-ok); }
.mdz__warn { color: var(--mdz-warn); }
.mdz__summary-done .mdz__glyph { width: 16px; height: 16px; }
.mdz__clear { flex: 0 0 auto; height: 28px; padding: 0px 10px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); background: var(--aui-surface, var(--mdz-card)); box-shadow: var(--mdz-shadow); font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-strong); transition: background-color 120ms; animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__clear:hover { background: rgb(250, 250, 250); }
.mdz__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mdz__shimmer { position: relative; }
.mdz__shimmer::after { content: attr(data-text) / ""; position: absolute; inset: 0px; white-space: nowrap; color: transparent; background:linear-gradient(90deg,transparent 38%,rgba(255,255,255,.82) 50%,transparent 62%) 0 0/300% 100%;background-clip:text; animation: 1.6s linear 0s infinite normal none running mdz-sweep; pointer-events: none; }
@keyframes mdz-in {
  0% { opacity: 0; transform: translateY(3px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mdz-grow {
  0% { grid-template-rows: 0fr; opacity: 0; }
  100% { grid-template-rows: 1fr; opacity: 1; }
}
@keyframes mdz-pop {
  0% { transform: scale(0.4); }
  60% { transform: scale(1.15); }
  100% { transform: scale(1); }
}
@keyframes mdz-bob {
  50% { transform: translateY(-3px); }
}
@keyframes mdz-flash {
  0% { opacity: 0; }
  35% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes mdz-shake {
  20%, 60% { transform: translateX(-3px); }
  40%, 80% { transform: translateX(3px); }
}
@keyframes mdz-sweep {
  0% { background-position: 100% 0px; }
  100% { background-position: 0% 0px; }
}
@container (max-width: 420px) {
  .mdz__area { padding: 20px 12px 16px; }
  .mdz__foot { padding-left: 12px; }
}
.mdz__for-touch { display: none; }
@media (hover: none) and (pointer: coarse) {
  .mdz__for-mouse { display: none; }
  .mdz__for-touch { display: inline; }
  .mdz__icon-btn { width: 36px; height: 36px; }
  .mdz__foot { height: 52px; }
  .mdz__clear { height: 34px; padding: 0px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .mdz *, .mdz ::before, .mdz ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mdz { --mdz-card: #1c1c1e; --mdz-ink: var(--aui-ink, rgba(255, 255, 255, 0.9)); --mdz-strong: #ffffff; --mdz-text: var(--aui-muted, rgba(255, 255, 255, 0.62)); --mdz-muted: var(--aui-muted, rgba(255, 255, 255, 0.46)); --mdz-faint: var(--aui-placeholder, rgba(255, 255, 255, 0.3)); --mdz-icon: var(--aui-muted, rgba(255, 255, 255, 0.5)); --mdz-line: var(--aui-border, rgba(255, 255, 255, 0.08)); --mdz-dash: rgba(255, 255, 255, 0.16); --mdz-dash-hover: rgba(255, 255, 255, 0.26); --mdz-sheet-line: rgba(255, 255, 255, 0.2); --mdz-track: rgba(255, 255, 255, 0.08); --mdz-wash: var(--aui-subtle, rgba(255, 255, 255, 0.05)); --mdz-wash-big: rgba(255, 255, 255, 0.02); --mdz-flash: rgba(255, 255, 255, 0.08); --mdz-accent: var(--aui-blue, #4fb0fe); --mdz-accent-soft: rgba(77, 141, 255, 0.07); --mdz-ok: var(--aui-green, #5fc88a); --mdz-danger: var(--aui-red, #ff6b5f); --mdz-shine: rgba(255, 255, 255, 0.82); --mdz-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --mdz-focus: var(--aui-focus, rgba(77, 141, 255, 0.8)); }
:where(.dark, [data-theme="dark"]) .mdz__clear:hover { background: rgb(35, 35, 38); }
`,$e={title:"Attachments",retry:"Retry",actionFailed:"Action failed. Try again.",truncated:"Truncated",parsing:"Parsing…",failed:"Upload failed",remove:r=>`Remove ${r}`,retryAria:r=>`Retry ${r}`,uploadingAria:(r,i)=>`Uploading ${r}, ${i}%`,count:(r,i)=>`${r}/${i}`,overLimit:r=>`Limit is ${r} attachments — remove some to send.`,empty:"No attachments"},Ie=[];function De(r){return r===void 0||!Number.isFinite(r)||r<0?"":r<1024?`${Math.round(r)} B`:r<1024*1024?`${Math.round(r/1024)} KB`:`${(r/1024/1024).toFixed(1)} MB`}function Re(r){const i=r.lastIndexOf(".");return i>0&&i<r.length-1?r.slice(i+1,i+5).toUpperCase():"FILE"}function Ce(r){let i=0;for(let m=0;m<r.length;m++)i=(i*31+r.charCodeAt(m))%360;return i}const oe=15;function Oe({item:r,labels:i,onRetry:m,onRemove:x}){const{busy:p,failed:w,run:c}=fe(),d=ze();return e.jsxs(e.Fragment,{children:[r.status==="error"&&m&&e.jsxs("button",{type:"button",className:"mui-tray-retry",disabled:r.disabled||p||!d,"aria-label":i.retryAria(r.name),onClick:()=>void c(()=>m(r.id)),children:[e.jsx(_e,{size:11})," ",i.retry]}),x&&e.jsx("button",{type:"button",className:"mui-tray-x",disabled:r.disabled||p||!d,"aria-label":i.remove(r.name),onClick:()=>void c(()=>x(r.id)),children:e.jsx(ve,{size:11})}),w&&e.jsx("span",{role:"alert",className:"mui-action-error",children:i.actionFailed})]})}function Ze(r){return r.variant==="dropzone"?e.jsx(we,{...r}):e.jsx(Pe,{...r})}function Pe({disabled:r,attachments:i=Ie,onRemove:m,onRetry:x,maxCount:p=5,labels:w}){const c=l.useMemo(()=>pe($e,w),[w]),d=he(),j=i.length,I=p>0&&j>p,L=d?{opacity:0}:{opacity:0,y:h.rise,scale:.96,filter:`blur(${h.blur}px)`},D={opacity:1,y:0,scale:1,filter:"blur(0px)"},R=d?{opacity:0}:{opacity:0,scale:.92,filter:`blur(${h.blur}px)`};return e.jsxs("section",{className:"mui-anim mui-tray","aria-label":c.title,children:[e.jsx(de,{name:"AttachmentTray",css:Se}),e.jsxs("div",{className:"mui-tray-head",children:[e.jsx("span",{className:"mui-tray-title",children:c.title}),e.jsx("span",{className:`mui-tray-count${I?" over":""}`,"aria-live":"polite",children:Number.isFinite(p)&&p>0?c.count(j,p):j})]}),j===0?e.jsx("p",{className:"mui-tray-empty",children:c.empty}):e.jsx("ul",{className:"mui-tray-grid",role:"list",children:e.jsx(ie,{initial:!0,children:i.map((n,N)=>{const z=Math.min(100,Math.max(0,Math.round(Number.isFinite(n.progress)?n.progress:0))),b=Ce(n.name),C=n.status==="error";return e.jsxs(q.li,{layout:d?!1:"position",className:`mui-tray-tile${C?" err":""}`,initial:L,animate:D,exit:R,transition:d?{duration:0}:{...h.spring.gentle,delay:Math.min(N,10)*h.stagger,opacity:{duration:h.duration.base,ease:h.ease.out},filter:{duration:h.duration.base,ease:h.ease.out}},children:[e.jsxs("div",{className:"mui-tray-thumb",style:n.kind==="image"?{background:`linear-gradient(135deg,hsl(${b} 70% 88%),hsl(${(b+50)%360} 65% 78%))`}:void 0,children:[n.kind==="image"?n.previewUrl?e.jsx("img",{src:n.previewUrl,alt:n.name,style:{width:"100%",height:"100%",objectFit:"cover"}}):e.jsx("span",{className:"mui-tray-img-glyph","aria-hidden":"true"}):e.jsxs("span",{className:"mui-tray-fileicon","aria-hidden":"true",children:[n.kind==="code"?e.jsx(ge,{size:18}):e.jsx(xe,{size:18}),e.jsx("span",{className:"mui-tray-ext",children:Re(n.name)})]}),n.status==="uploading"?e.jsxs("div",{className:"mui-tray-overlay",role:"progressbar","aria-label":c.uploadingAria(n.name,z),"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":z,children:[e.jsxs("svg",{width:"46",height:"46",viewBox:"0 0 38 38","aria-hidden":"true",children:[e.jsx("circle",{cx:"19",cy:"19",r:oe,className:"mui-tray-ring-bg"}),e.jsx(q.circle,{cx:"19",cy:"19",r:oe,className:"mui-tray-ring",transform:"rotate(-90 19 19)",initial:d?!1:{pathLength:0},animate:{pathLength:z/100},transition:d?{duration:0}:{duration:h.duration.slower,ease:h.ease.out}})]}),e.jsxs("span",{className:"mui-tray-pct","aria-hidden":"true",children:[z,"%"]})]}):null,n.status==="parsing"?e.jsx("span",{className:"mui-tray-shimmer","aria-hidden":"true"}):null]}),e.jsxs("div",{className:"mui-tray-meta",children:[e.jsx("span",{className:"mui-tray-name",title:n.name,children:n.name}),n.truncated&&e.jsx("span",{className:"mui-tray-badge",children:c.truncated}),e.jsx("span",{className:"mui-tray-sub",children:C?e.jsxs("span",{className:"mui-tray-fail",children:[e.jsx(se,{size:11})," ",n.error||c.failed]}):n.status==="parsing"?c.parsing:n.summary||De(n.size)})]}),e.jsx(Oe,{item:r?{...n,disabled:r}:n,labels:c,onRetry:x,onRemove:m})]},n.id)})})}),e.jsx(ie,{initial:!1,children:I?e.jsxs(q.p,{className:"mui-tray-warn",role:"alert",initial:d?{opacity:0}:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:d?{opacity:0}:{opacity:0,height:0},transition:{duration:d?0:h.duration.base,ease:h.ease.out},children:[e.jsx(se,{size:13})," ",c.overLimit(p)]},"over"):null})]})}const Se=`
.mui-tray{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:14px 16px;font:13px/1.45 var(--mui-font);color:var(--mui-text)}
.mui-tray-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.mui-tray-title{font-weight:600;font-size:13px}
.mui-tray-count{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;padding:1px 8px;border-radius:99px;background:var(--mui-surface-2);transition:background var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out)}
.mui-tray-count.over{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-tray-empty{margin:0;padding:18px 0;text-align:center;color:var(--mui-faint)}
.mui-tray-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(112px,100%),1fr));gap:10px}
.mui-tray-tile{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);min-width:0;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tray-tile:hover{border-color:var(--mui-border-strong)}
.mui-tray-tile.err{border-color:var(--mui-red);background:var(--mui-red-soft)}
.mui-tray-thumb{position:relative;height:64px;border-radius:8px;background:var(--mui-surface-2);display:grid;place-items:center;overflow:hidden}
.mui-tray-img-glyph{width:26px;height:18px;border-radius:4px;border:1.5px solid rgba(255,255,255,.85);background:linear-gradient(160deg,transparent 55%,rgba(255,255,255,.7) 56%);opacity:.9}
.mui-tray-fileicon{display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--mui-icon)}
.mui-tray-ext{font:600 11.5px/1 var(--mui-mono);letter-spacing:.04em;color:var(--mui-muted)}
.mui-tray-overlay{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--mui-panel) 72%,transparent);backdrop-filter:blur(2px)}
.mui-tray-overlay svg{grid-area:1/1}
.mui-tray-ring-bg{fill:none;stroke:var(--mui-border-strong);stroke-width:3}
.mui-tray-ring{fill:none;stroke:var(--mui-blue);stroke-width:3;stroke-linecap:round}
.mui-tray-pct{grid-area:1/1;font:600 11px/1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-tray-shimmer{position:absolute;left:8px;right:8px;bottom:8px;height:5px;border-radius:99px;background:linear-gradient(90deg,var(--mui-border) 0%,var(--mui-blue) 50%,var(--mui-border) 100%) 0 0/200% 100%;animation:mui-tray-shimmer 1.3s linear infinite}
@keyframes mui-tray-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-tray-badge{align-self:flex-start;max-width:100%;overflow-wrap:anywhere;margin:2px 0;padding:1px 6px;border-radius:99px;background:var(--mui-amber-soft);color:var(--mui-amber);border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font-size:11px;font-weight:600}
.mui-tray-meta{display:flex;flex-direction:column;min-width:0;padding:0 2px}
.mui-tray-name{font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-tray-sub{font-size:11px;color:var(--mui-muted);min-height:16px}
.mui-tray-fail{display:inline-flex;align-items:center;gap:3px;color:var(--mui-red)}
.mui-tray-retry{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid var(--mui-red);border-radius:7px;background:var(--mui-panel);color:var(--mui-red);font:600 11.5px var(--mui-font);padding:3px 0;cursor:pointer;transition:transform var(--mui-dur-instant) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tray-retry:hover{background:var(--mui-red-soft)}
.mui-tray-retry:active{transform:scale(var(--mui-press))}
.mui-tray-x{position:absolute;top:1px;right:1px;width:24px;height:24px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid var(--mui-border-strong);background:var(--mui-panel);color:var(--mui-icon);cursor:pointer;box-shadow:var(--mui-shadow-sm);opacity:0;transform:scale(.8);transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-spring)}
.mui-tray-tile:hover .mui-tray-x,.mui-tray-x:focus-visible{opacity:1;transform:scale(1)}
@media (hover:none){.mui-tray-x{opacity:1;transform:none}}
.mui-tray-x:hover{color:var(--mui-red)}
.mui-tray-x:focus-visible,.mui-tray-retry:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-tray-warn{display:flex;align-items:center;gap:6px;margin:10px 0 0;overflow:hidden;color:var(--mui-red);font-size:12.5px}
@media (prefers-reduced-motion: reduce){
  .mui-tray-shimmer{animation:none;background:var(--mui-blue);opacity:.5}
  .mui-tray-x{transform:none}
}
`;export{Ze as AttachmentTray};
