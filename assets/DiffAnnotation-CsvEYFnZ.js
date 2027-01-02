import{j as e,r as d,d as Y,e as Z,u as ee,c as J,M as ie,m as E,g as ae,C as re,y as te,w as oe,A as T,q as ne,o as L}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const de={...Z,actionFailed:"Could not complete the request. Please try again.",kindFix:"Fix",kindQuestion:"Question",kindNit:"Nit",annotate:r=>`Annotate line ${r}`,kindPickerAria:"Annotation type",placeholder:"Describe what should change…",add:"Add annotation",cancel:"Cancel",composerHint:"⌘/Ctrl + Enter to add · Esc to cancel",fileToggleAria:(r,u)=>`${u?"Collapse":"Expand"} ${r}`,fileStats:(r,u)=>`+${r} −${u}`,lineAdded:"Added",lineRemoved:"Removed",threadAria:r=>`${r} annotation${r===1?"":"s"} on this line`,summaryEmpty:"No annotations yet. Hover a line and press + to start.",summary:(r,u,b,l)=>`${r} annotation${r===1?"":"s"} · ${u} fix · ${b} question${b===1?"":"s"} · ${l} nit${l===1?"":"s"}`,submit:"Submit rework",submitted:"Rework requested",announceAdded:r=>`${r} annotation added`,announceSubmitted:r=>`Rework request submitted with ${r} annotation${r===1?"":"s"}`,empty:"No changed files."},C=["fix","question","nit"],M=ae.ease.out;function se(){return e.jsx("svg",{width:"12",height:"12",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round","aria-hidden":"true",children:e.jsx("path",{d:"M8 3v10M3 8h10"})})}function ue({L:r,kindLabel:u,onAdd:b,onCancel:l,state:y}){const[o,c]=d.useState("fix"),[k,D]=d.useState(""),p=d.useRef(null),N=d.useId();d.useEffect(()=>{var i;(i=p.current)==null||i.focus()},[]);const w=()=>{if(L(y))return;const i=k.trim();i&&b(o,i)},R=i=>{i.nativeEvent.isComposing||(i.key==="Escape"?(i.stopPropagation(),l()):i.key==="Enter"&&(i.metaKey||i.ctrlKey)&&(i.preventDefault(),w()))},I=i=>{if(i.key!=="ArrowRight"&&i.key!=="ArrowLeft"&&i.key!=="ArrowDown"&&i.key!=="ArrowUp")return;i.preventDefault();const h=i.key==="ArrowRight"||i.key==="ArrowDown"?1:-1,j=C[(C.indexOf(o)+h+C.length)%C.length];c(j);const $=i.currentTarget.parentElement;window.requestAnimationFrame(()=>{var A;(A=$==null?void 0:$.querySelector(`[data-kind="${j}"]`))==null||A.focus()})};return e.jsxs("div",{className:"mui-da-composer",onKeyDown:R,children:[e.jsx("div",{className:"mui-da-kinds",role:"radiogroup","aria-label":r.kindPickerAria,children:C.map(i=>e.jsx("button",{type:"button",role:"radio","data-kind":i,"aria-checked":o===i,tabIndex:o===i?0:-1,className:`mui-da-kind ${i} ${o===i?"on":""}`,onClick:()=>c(i),onKeyDown:I,children:u(i)},i))}),e.jsx("textarea",{ref:p,id:`${N}-t`,className:"mui-da-input",readOnly:y==="busy",rows:2,value:k,placeholder:r.placeholder,"aria-label":r.placeholder,onChange:i=>D(i.target.value)}),e.jsxs("div",{className:"mui-da-composer-foot",children:[e.jsx("span",{className:"mui-da-hint",children:r.composerHint}),e.jsx("button",{type:"button",className:"mui-da-btn",onClick:l,children:r.cancel}),e.jsx("button",{type:"button",className:"mui-da-btn primary",disabled:!k.trim(),...L(y),onClick:w,children:r.add})]})]})}function xe(r){return e.jsx(me,{...r},JSON.stringify(r.files))}function me({files:r,annotations:u,onAddAnnotation:b,onSubmitRework:l,labels:y}){const o=d.useMemo(()=>Y(de,y),[y]),c=ee(),[k,D]=d.useState(()=>new Set),[p,N]=d.useState(null),[w,R]=d.useState([]),[I,i]=d.useState(),h=J({until:JSON.stringify(u??w)}),j=d.useRef(null),[$,A]=d.useState(""),Q=d.useRef(0),v=d.useMemo(()=>{const a=new Map(r.map(t=>[t.path,t.lines.length]));return(u??w).filter(t=>Number.isInteger(t.lineIndex)&&t.lineIndex>=0&&t.lineIndex<(a.get(t.file)??0))},[u,w,r]),S=JSON.stringify(v),K=I===S,F=J({until:S,of:S}),z=a=>a==="fix"?o.kindFix:a==="question"?o.kindQuestion:o.kindNit,U=d.useMemo(()=>{const a=new Map;for(const t of v){const n=`${t.file}\0${t.lineIndex}`,m=a.get(n);m?m.push(t):a.set(n,[t])}return a},[v]),f=d.useMemo(()=>{let a=0,t=0,n=0;for(const m of v)m.kind==="fix"?a+=1:m.kind==="question"?t+=1:n+=1;return{fix:a,question:t,nit:n,total:v.length}},[v]),O=()=>{var a;N(null),(a=j.current)==null||a.focus({preventScroll:!0})},B=a=>{p!=null&&p.startsWith(a+"\0")&&N(null),D(t=>{const n=new Set(t);return n.has(a)?n.delete(a):n.add(a),n})},W=(a,t,n,m)=>{h.run(()=>b?b(a,t,n,m):!0,()=>{if(u===void 0){const s=`local-${++Q.current}`;R(g=>[...g,{id:s,file:a,lineIndex:t,kind:n,text:m}])}O(),A(o.announceAdded(z(n)))})},_=()=>{!l||!v.length||K||p||F.run(l,()=>{i(S),A(o.announceSubmitted(f.total))})};return e.jsx(ie,{reducedMotion:"user",children:e.jsxs(E.section,{className:"mui-anim mui-da",initial:c?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:c?0:.22,ease:M},children:[e.jsx(re,{name:"DiffAnnotation",css:le}),e.jsx("span",{className:"mui-da-sr",role:"status","aria-live":"polite",children:$}),r.length===0&&e.jsx("p",{className:"mui-da-empty",children:o.empty}),r.map(a=>{const t=k.has(a.path);let n=0,m=0;for(const s of a.lines)s.type==="add"?n+=1:s.type==="del"&&(m+=1);return e.jsxs("div",{className:"mui-da-file",children:[e.jsxs("button",{type:"button",className:"mui-da-file-head","aria-expanded":!t,disabled:h.busy,title:o.fileToggleAria(a.path,!t),onClick:()=>B(a.path),children:[e.jsx("span",{className:`mui-da-chev ${t?"":"open"}`,children:e.jsx(te,{size:14})}),e.jsx(oe,{size:14}),e.jsx("span",{className:"mui-da-path",children:a.path}),e.jsxs("span",{className:"mui-da-stats",children:[e.jsxs("span",{className:"add",children:["+",n]})," ",e.jsxs("span",{className:"del",children:["−",m]})]})]}),e.jsx(T,{initial:!1,children:!t&&e.jsx(E.div,{className:"mui-da-body",initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:c?0:.22,ease:M},children:e.jsx("div",{className:"mui-da-scroll",children:a.lines.map((s,g)=>{const G=`${a.path}\0${g}`,q=U.get(G)??[],H=`${a.path}\0${g}`,P=p===H,V=s.newNo??s.oldNo??g+1;return e.jsxs("div",{className:"mui-da-block",children:[e.jsxs("div",{className:`mui-da-line ${s.type} ${q.length?"has-notes":""}`,children:[e.jsx("button",{type:"button",className:"mui-da-plus","aria-label":o.annotate(V),"aria-expanded":P,disabled:h.busy||u!==void 0&&!b,onClick:x=>{j.current=x.currentTarget,N(P?null:H)},children:e.jsx(se,{})}),e.jsx("span",{className:"mui-da-no","aria-hidden":"true",children:s.oldNo??""}),e.jsx("span",{className:"mui-da-no","aria-hidden":"true",children:s.newNo??""}),e.jsx("span",{className:"mui-da-sign","aria-label":s.type==="add"?o.lineAdded:s.type==="del"?o.lineRemoved:void 0,children:s.type==="add"?"+":s.type==="del"?"−":""}),e.jsx("code",{className:"mui-da-text",children:s.text||" "})]}),q.length>0&&e.jsx("ul",{className:"mui-da-thread","aria-label":o.threadAria(q.length),children:e.jsx(T,{initial:!1,children:q.map(x=>e.jsx(E.li,{className:`mui-da-note ${x.kind}`,initial:c?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:{opacity:0,height:0},transition:{duration:c?0:.2,ease:M},children:e.jsxs("div",{className:"mui-da-note-in",children:[e.jsx("span",{className:`mui-da-tag ${x.kind}`,children:z(x.kind)}),e.jsx("span",{className:"mui-da-note-text",children:x.text})]})},x.id))})}),e.jsx(T,{initial:!1,children:P&&e.jsx(E.div,{className:"mui-da-composer-wrap",initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:c?0:.2,ease:M},children:e.jsx(ue,{L:o,kindLabel:z,onAdd:(x,X)=>W(a.path,g,x,X),onCancel:O,state:h.state})},"composer")})]},g)})})},"body")})]},a.path)}),e.jsx(ne,{state:F.state??h.state,labels:o}),e.jsxs("div",{className:"mui-da-foot",children:[e.jsx("span",{className:"mui-da-summary",children:f.total===0?o.summaryEmpty:o.summary(f.total,f.fix,f.question,f.nit)}),e.jsx("button",{type:"button",className:"mui-da-btn primary",disabled:!l||f.total===0||K||!!p||h.busy,...L(F.state),onClick:_,children:K?o.submitted:o.submit})]})]})})}const le=`
.mui-da{
  container:mui-da / inline-size;
  --mui-da-add-bg:rgba(22,163,74,.09);
  --mui-da-del-bg:rgba(220,38,38,.08);
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
:is(.dark,[data-theme="dark"]) .mui-da{--mui-da-add-bg:rgba(34,197,94,.12);--mui-da-del-bg:rgba(248,113,113,.12);}
.mui-da-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-da-empty{margin:0;padding:28px 16px;text-align:center;color:var(--mui-muted)}
.mui-da-file + .mui-da-file{border-top:1px solid var(--mui-border)}
.mui-da-file-head{
  display:flex;align-items:center;gap:8px;width:100%;padding:9px 14px;
  border:0;background:var(--mui-surface);color:var(--mui-icon);font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-file-head:hover{background:var(--mui-surface-2)}
.mui-da-file-head:focus-visible,.mui-da-plus:focus-visible,.mui-da-kind:focus-visible,.mui-da-btn:focus-visible,.mui-da-input:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-da-chev{display:inline-flex;transition:transform var(--mui-dur-base) var(--mui-ease-out);transform:rotate(-90deg);color:var(--mui-faint)}
.mui-da-chev.open{transform:none}
.mui-da-path{flex:1;min-width:0;font:var(--mui-weight-medium) 12.5px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-da-stats{font:var(--mui-weight-medium) 12px/1 var(--mui-mono);white-space:nowrap}
.mui-da-stats .add{color:var(--mui-green-text)}
.mui-da-stats .del{color:var(--mui-red)}
.mui-da-body{overflow:hidden}
.mui-da-scroll{overflow-x:auto;border-top:1px solid var(--mui-border)}
.mui-da-block{min-width:max-content}
.mui-da-thread,.mui-da-composer-wrap{position:sticky;left:0;width:100cqi;max-width:100%}
@container mui-da (max-width:480px){
  .mui-da-thread .mui-da-note-in,.mui-da-composer-wrap .mui-da-composer{margin-inline:8px}
  .mui-da-note-in{flex-wrap:wrap}
  .mui-da-kinds{flex-wrap:wrap}
  .mui-da-composer{grid-template-columns:minmax(0,1fr)}
}
.mui-da-line{
  display:grid;grid-template-columns:30px 38px 38px 18px 1fr;align-items:stretch;
  font:12px/26px var(--mui-mono);
}
.mui-da-line.add{background:var(--mui-da-add-bg)}
.mui-da-line.del{background:var(--mui-da-del-bg)}
.mui-da-line:hover{background:var(--mui-surface-2)}
.mui-da-line.add:hover{background:color-mix(in srgb,var(--mui-green) 16%,var(--mui-panel))}
.mui-da-line.del:hover{background:color-mix(in srgb,var(--mui-red) 14%,var(--mui-panel))}
.mui-da-no{padding-right:8px;text-align:right;color:var(--mui-faint);user-select:none;font-variant-numeric:tabular-nums}
.mui-da-sign{text-align:center;user-select:none;color:var(--mui-muted)}
.mui-da-line.add .mui-da-sign{color:var(--mui-green-text)}
.mui-da-line.del .mui-da-sign{color:var(--mui-red)}
.mui-da-text{font:inherit;white-space:pre;padding-right:16px}
.mui-da-plus{
  display:inline-flex;align-items:center;justify-content:center;align-self:center;
  width:26px;height:26px;margin-left:2px;padding:0;border:4px solid transparent;border-radius:9px;
  background:var(--mui-blue) padding-box;color:var(--mui-primary-text);cursor:pointer;opacity:0;
  transition:opacity var(--mui-dur-instant) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-da-line:hover .mui-da-plus,.mui-da-plus:focus-visible,.mui-da-plus[aria-expanded="true"],.mui-da-line.has-notes .mui-da-plus{opacity:1}
@media (hover:hover){.mui-da-line.has-notes:not(:hover) .mui-da-plus:not(:focus-visible):not([aria-expanded="true"]){opacity:.65}}
.mui-da-plus:active{transform:scale(.9)}
@media (hover:none){
  .mui-da-line .mui-da-plus{opacity:1}
  .mui-da-line .mui-da-plus:not(:focus-visible):not([aria-expanded="true"]){
    background:var(--mui-blue-soft) padding-box;color:var(--mui-blue);opacity:1;
  }
}

.mui-da-thread{list-style:none;margin:0;padding:0}
.mui-da-note{overflow:hidden}
.mui-da-note-in{
  display:flex;align-items:flex-start;gap:8px;margin:4px 12px 4px 64px;padding:7px 10px;
  border:1px solid var(--mui-border);border-left-width:3px;border-radius:8px;background:var(--mui-panel);
  font:13px/1.5 var(--mui-font);white-space:normal;max-width:560px;
}
.mui-da-note.fix .mui-da-note-in{border-left-color:var(--mui-red)}
.mui-da-note.question .mui-da-note-in{border-left-color:var(--mui-blue)}
.mui-da-note.nit .mui-da-note-in{border-left-color:var(--mui-amber)}
.mui-da-note-text{flex:1;min-width:0;word-break:break-word}
.mui-da-tag{flex:none;padding:0 8px;border-radius:999px;font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-da-tag.fix{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-da-tag.question{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-da-tag.nit{background:var(--mui-amber-soft);color:var(--mui-amber)}

.mui-da-composer-wrap{overflow:hidden}
.mui-da-composer{
  display:grid;gap:8px;margin:6px 12px 8px 64px;padding:10px;max-width:560px;
  border:1px solid var(--mui-border-strong);border-radius:10px;background:var(--mui-panel);box-shadow:var(--mui-shadow-sm);
  font:13px/1.5 var(--mui-font);white-space:normal;
}
.mui-da-kinds{display:inline-flex;gap:4px}
.mui-da-kind{
  padding:2px 11px;border:1px solid var(--mui-border);border-radius:999px;background:var(--mui-bg);color:var(--mui-muted);
  font:var(--mui-weight-medium) 12px/20px var(--mui-font);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-kind:hover{background:var(--mui-surface-2)}
.mui-da-kind.on.fix{background:var(--mui-red-soft);color:var(--mui-red);border-color:color-mix(in srgb,var(--mui-red) 35%,var(--mui-border))}
.mui-da-kind.on.question{background:var(--mui-blue-soft);color:var(--mui-blue);border-color:color-mix(in srgb,var(--mui-blue) 35%,var(--mui-border))}
.mui-da-kind.on.nit{background:var(--mui-amber-soft);color:var(--mui-amber);border-color:color-mix(in srgb,var(--mui-amber) 40%,var(--mui-border))}
.mui-da-input{
  width:100%;resize:vertical;min-height:48px;padding:8px 10px;border:1px solid var(--mui-border);border-radius:8px;
  background:var(--mui-bg);color:var(--mui-text);font:13px/1.5 var(--mui-font);
}
.mui-da-input:focus-visible{outline-offset:0;border-color:var(--mui-blue)}
.mui-da-composer-foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.mui-da-hint{flex:1;min-width:120px;font-size:11px;color:var(--mui-faint)}

.mui-da-foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-da-summary{flex:1;min-width:160px;font-size:12.5px;color:var(--mui-muted)}
.mui-da-btn{
  display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 12px;
  border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-da-btn:active:not(:disabled){transform:scale(.97)}
.mui-da-btn:disabled{opacity:.5;cursor:not-allowed}
.mui-da-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-da-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.88}
`;export{xe as DiffAnnotation};
