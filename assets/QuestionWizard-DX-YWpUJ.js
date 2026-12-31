import{j as e,r as w,a as xe,u as we,ax as fe,M as be,C as he,A as X,m as C,b as ge,I as J,c as qe,h as ve,i as ye}from"./index-OufRr5Iu.js";import"./react-DMLTzzU2.js";const je={actionFailed:"Could not complete the request. Please try again.",variantQuestion:"Question",variantPlan:"Plan review",variantDecision:"Decision",progress:(a,s)=>`${a} of ${s}`,reviewTitle:"Review your answers",reviewHint:"Check everything, then submit. You can jump back to change any answer.",stepAria:(a,s,l)=>`Step ${a}: ${s}${l==="done"?" (answered)":l==="current"?" (current)":""}`,optionsAria:a=>`Options for ${a}`,optionShortcutHint:"Press 1–9 to choose",freeTextPlaceholder:"Or answer in your own words…",freeTextAria:"Answer in your own words",back:"Back",skip:"Skip",next:"Next",review:"Review",submit:"Submit answers",submitting:"Submitting…",cancel:"Cancel",edit:"Edit",skippedValue:"Skipped",unansweredValue:"No answer",required:"Required",doneTitle:(a,s)=>`Answered ${a} of ${s} questions`,reopen:"Edit answers",announceStep:(a,s,l)=>`Question ${a} of ${s}: ${l}`,announceSubmitted:"Answers submitted"},Y=ge.ease.out;function $(a){var s;return!!a&&(!!a.optionId||!!((s=a.text)!=null&&s.trim()))}function Ie(a){const s=a.questions.map(l=>{var j;return[l.id,l.required,l.allowFreeText,(j=l.options)==null?void 0:j.map(v=>v.id)]});return e.jsx(ke,{...a},JSON.stringify(s))}function ke({questions:a,variant:s="question",title:l,onSubmit:j,onSkip:v,onCancel:k,submitting:G=!1,labels:z}){const n=w.useMemo(()=>xe(je,z),[z]),q=we(),D=w.useId(),m=a.length,T=fe(),p=G||T.busy,E=m,[c,Z]=w.useState(0),[M,ee]=w.useState(1),[ie,te]=w.useState(0),[b,R]=w.useState(()=>new Map),[re,P]=w.useState(()=>new Set),[L,F]=w.useState(!1),[ne,Q]=w.useState(""),N=w.useRef(!1),K=i=>{!i||!N.current||(N.current=!1,i.focus({preventScroll:!0}))},o=a[c],ae=o&&b.get(o.id),oe=a.filter(i=>$(b.get(i.id))).length,S=a.findIndex(i=>i.required&&!$(b.get(i.id))),H=i=>S===-1||i<=S,h=i=>{const t=Math.max(0,Math.min(E,i));p||t===c||!H(t)||(N.current=!0,Q(t<m?n.announceStep(t+1,m,a[t].title):n.reviewTitle),ee(t>c?1:-1),Z(t),te(r=>Math.max(r,t)))},A=(i,t)=>{P(r=>{const u=new Set(r);return u.delete(i),u}),R(r=>new Map(r).set(i,t))},se=!o||!o.required||$(ae),ue=()=>{!o||o.required||(P(i=>new Set(i).add(o.id)),R(i=>new Map(i).set(o.id,{})),v==null||v(o.id),h(c+1))},de=()=>{if(p||S!==-1||!m)return;const i=a.map(t=>{var u;const r=b.get(t.id);return r!=null&&r.optionId?{questionId:t.id,optionId:r.optionId}:(u=r==null?void 0:r.text)!=null&&u.trim()?{questionId:t.id,text:r.text.trim()}:{questionId:t.id,skipped:!0}});T.run(()=>j(i),()=>{F(!0),Q(n.announceSubmitted)})},U=i=>{var r,u;const t=b.get(i.id);if(t!=null&&t.optionId){const x=(r=i.options)==null?void 0:r.find(g=>g.id===t.optionId);return{text:(x==null?void 0:x.label)??t.optionId,muted:!1}}return(u=t==null?void 0:t.text)!=null&&u.trim()?{text:t.text.trim(),muted:!1}:{text:re.has(i.id)?n.skippedValue:n.unansweredValue,muted:!0}},le=i=>{var u,x,g,d;if(L||p||i.nativeEvent.isComposing)return;if(i.key==="Escape"&&k){i.stopPropagation(),k();return}const t=i.target,r=t.tagName==="INPUT"||t.tagName==="TEXTAREA";if(o&&!r&&!i.metaKey&&!i.ctrlKey&&!i.altKey&&/^[1-9]$/.test(i.key)){const f=(u=o.options)==null?void 0:u[Number(i.key)-1];f?(i.preventDefault(),A(o.id,{optionId:f.id}),(x=i.currentTarget.querySelectorAll(".mui-qw-opt")[Number(i.key)-1])==null||x.focus()):Number(i.key)===(((g=o.options)==null?void 0:g.length)??0)+1&&((d=i.currentTarget.querySelector(".mui-qw-input"))==null||d.focus())}},O=s==="plan"?n.variantPlan:s==="decision"?n.variantDecision:n.variantQuestion,V=q?0:28,ce=i=>{const t=b.get(i.id),r=i.options??[],u=i.allowFreeText??r.length===0,x=r.length+1,g=`${D}-free-${i.id}`;return e.jsxs(e.Fragment,{children:[e.jsxs("h3",{className:"mui-qw-q",ref:K,tabIndex:-1,id:`${D}-q-${i.id}`,children:[i.title,i.required&&e.jsx("span",{className:"mui-qw-req",children:n.required})]}),i.description&&e.jsx("p",{className:"mui-qw-desc",children:i.description}),r.length>0&&e.jsx("div",{className:"mui-qw-opts",role:"radiogroup","aria-label":n.optionsAria(i.title),children:r.map((d,f)=>{const I=(t==null?void 0:t.optionId)===d.id;return e.jsxs("button",{type:"button",role:"radio","aria-checked":I,className:`mui-qw-opt${I?" on":""}`,tabIndex:I||!(t!=null&&t.optionId)&&f===0?0:-1,onClick:()=>A(i.id,{optionId:d.id}),onKeyDown:y=>{var _,B;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(y.key))return;y.preventDefault();const pe=y.key==="ArrowLeft"||y.key==="ArrowUp"?-1:1,W=(f+pe+r.length)%r.length;A(i.id,{optionId:r[W].id}),(B=(_=y.currentTarget.parentElement)==null?void 0:_.querySelectorAll("button")[W])==null||B.focus()},children:[e.jsx("span",{className:"mui-qw-num","aria-hidden":"true",children:I?e.jsx(J,{size:12}):f+1}),e.jsxs("span",{className:"mui-qw-opt-body",children:[e.jsx("span",{className:"mui-qw-opt-label",children:d.label}),d.description&&e.jsx("span",{className:"mui-qw-opt-desc",children:d.description})]}),f<9&&e.jsx("kbd",{className:"mui-qw-kbd","aria-hidden":"true",children:f+1})]},d.id)})}),u&&e.jsxs("div",{className:`mui-qw-free${t!=null&&t.text?" on":""}`,children:[r.length>0&&e.jsx("span",{className:"mui-qw-num","aria-hidden":"true",children:x<=9?x:"…"}),e.jsx("label",{className:"mui-qw-sr",htmlFor:g,children:n.freeTextAria}),e.jsx("input",{id:g,className:"mui-qw-input",type:"text",autoComplete:"off",value:(t==null?void 0:t.text)??"",placeholder:n.freeTextPlaceholder,onChange:d=>A(i.id,{text:d.target.value}),onKeyDown:d=>{d.key==="Enter"&&!d.nativeEvent.isComposing&&$(b.get(i.id))&&(d.preventDefault(),h(c+1))}})]}),r.length>0&&e.jsx("p",{className:"mui-qw-hint",children:n.optionShortcutHint})]})},me=()=>e.jsxs(e.Fragment,{children:[e.jsx("h3",{className:"mui-qw-q",ref:K,tabIndex:-1,children:n.reviewTitle}),e.jsx("p",{className:"mui-qw-desc",children:n.reviewHint}),e.jsx("ul",{className:"mui-qw-sum",children:a.map((i,t)=>{const r=U(i);return e.jsxs("li",{className:"mui-qw-sum-row",children:[e.jsx("span",{className:"mui-qw-num small","aria-hidden":"true",children:t+1}),e.jsxs("span",{className:"mui-qw-sum-body",children:[e.jsx("span",{className:"mui-qw-sum-q",children:i.title}),e.jsx("span",{className:`mui-qw-sum-a${r.muted?" muted":""}`,children:r.text})]}),e.jsx("button",{type:"button",className:"mui-qw-link",onClick:()=>h(t),"aria-label":`${n.edit}: ${i.title}`,children:n.edit})]},i.id)})})]});return e.jsx(be,{reducedMotion:"user",children:e.jsxs("div",{className:`mui-anim mui-qw v-${s}`,role:"group","aria-label":l??O,onKeyDown:le,children:[e.jsx(he,{name:"QuestionWizard",css:Ne}),e.jsx("span",{className:"mui-qw-sr",role:"status","aria-live":"polite",children:ne}),e.jsx(X,{mode:"wait",initial:!1,children:L?e.jsxs(C.div,{className:"mui-qw-done",initial:q?!1:{opacity:0,y:6},animate:{opacity:1,y:0},exit:{opacity:0},transition:{duration:q?0:.2,ease:Y},children:[e.jsxs("div",{className:"mui-qw-done-head",children:[e.jsx("span",{className:"mui-qw-done-icon","aria-hidden":"true",children:e.jsx(J,{size:13})}),e.jsx("span",{className:"mui-qw-done-title",children:n.doneTitle(oe,m)}),e.jsx("button",{type:"button",className:"mui-qw-link",onClick:()=>{N.current=!0,F(!1),h(E)},children:n.reopen})]}),e.jsx("ul",{className:"mui-qw-done-list",children:a.map(i=>{const t=U(i);return e.jsxs("li",{children:[e.jsx("span",{className:"mui-qw-sum-q",children:i.title}),e.jsx("span",{className:`mui-qw-sum-a${t.muted?" muted":""}`,children:t.text})]},i.id)})})]},"done"):e.jsxs(C.div,{initial:q?!1:{opacity:0},animate:{opacity:1},exit:{opacity:0},transition:{duration:q?0:.16},children:[e.jsxs("div",{className:"mui-qw-head",children:[e.jsx("span",{className:"mui-qw-badge",children:O}),l&&e.jsx("span",{className:"mui-qw-title",children:l}),e.jsx("span",{className:"mui-qw-progress-text",children:n.progress(Math.min(c+1,m+1),m+1)}),k&&e.jsx("button",{type:"button",className:"mui-qw-x",disabled:p,onClick:k,"aria-label":n.cancel,children:e.jsx(qe,{size:14})})]}),e.jsx("ol",{className:"mui-qw-dots",children:Array.from({length:m+1},(i,t)=>{const r=t===c?"current":t<c?"done":"todo",u=t<m?a[t].title:n.reviewTitle,x=!p&&t<=ie&&H(t);return e.jsx("li",{className:"mui-qw-dot-li",children:e.jsx("button",{type:"button",className:`mui-qw-dot ${r}`,"aria-label":n.stepAria(t+1,u,r),"aria-current":r==="current"?"step":void 0,disabled:!x,onClick:()=>h(t)})},t)})}),e.jsx("div",{className:"mui-qw-stage",inert:p,children:e.jsx(X,{mode:"wait",initial:!1,custom:M,children:e.jsx(C.div,{custom:M,className:"mui-qw-body",variants:{enter:i=>({opacity:0,x:i*V}),center:{opacity:1,x:0},exit:i=>({opacity:0,x:i*-V})},initial:"enter",animate:"center",exit:"exit",transition:{duration:q?0:.2,ease:Y},children:o?ce(o):me()},c)})}),T.failed&&e.jsx("p",{className:"mui-action-error",role:"alert",children:n.actionFailed}),e.jsxs("div",{className:"mui-qw-foot",children:[e.jsxs("button",{type:"button",className:"mui-qw-btn ghost",onClick:()=>h(c-1),disabled:c===0||p,children:[e.jsx(ve,{size:13}),e.jsx("span",{children:n.back})]}),e.jsx("span",{className:"mui-qw-spacer"}),o&&!o.required&&e.jsx("button",{type:"button",className:"mui-qw-btn ghost",disabled:p,onClick:ue,children:n.skip}),o?e.jsxs("button",{type:"button",className:"mui-qw-btn primary",disabled:p||!se,onClick:()=>h(c+1),children:[e.jsx("span",{children:c===m-1?n.review:n.next}),e.jsx(ye,{size:13})]}):e.jsx("button",{type:"button",className:"mui-qw-btn primary",disabled:p||S!==-1||!m,onClick:de,children:e.jsx("span",{children:p?n.submitting:n.submit})})]})]},"wizard")})]})})}const Ne=`
.mui-qw,.mui-qw *{box-sizing:border-box}
.mui-qw{
  container:mui-qw / inline-size;
  --mui-qw-accent:var(--mui-blue);
  --mui-qw-accent-soft:var(--mui-blue-soft);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-qw.v-plan{--mui-qw-accent:var(--mui-purple);--mui-qw-accent-soft:var(--mui-purple-soft)}
.mui-qw.v-decision{--mui-qw-accent:var(--mui-amber);--mui-qw-accent-soft:var(--mui-amber-soft)}
.mui-qw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-qw-head{display:flex;align-items:center;gap:8px;padding:12px 15px 0}
.mui-qw-badge{
  display:inline-flex;align-items:center;height:21px;padding:0 8px;border-radius:99px;
  background:var(--mui-qw-accent-soft);color:var(--mui-text);font-size:11px;font-weight:600;
  border:1px solid color-mix(in srgb,var(--mui-qw-accent) 35%,transparent);
}
.mui-qw-title{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-qw-progress-text{flex:none;white-space:nowrap;margin-left:auto;font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-qw-x{
  display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;
  border:0;background:transparent;color:var(--mui-muted);cursor:pointer;
}
.mui-qw-x:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-qw-dots{display:flex;gap:6px;list-style:none;margin:12px 15px 0;padding:0}
.mui-qw-dot-li{flex:1;display:flex}
.mui-qw-dot{
  flex:1;height:6px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);cursor:pointer;
  position:relative;transition:background var(--mui-dur-base);
}
.mui-qw-dot::after{content:"";position:absolute;inset:-10px 0}
.mui-qw-dot.done{background:color-mix(in srgb,var(--mui-qw-accent) 45%,var(--mui-surface-2))}
.mui-qw-dot.current{background:var(--mui-qw-accent)}
.mui-qw-dot:disabled{cursor:default}

.mui-qw-stage{padding:14px 15px 4px;overflow:hidden}
.mui-qw-q{margin:0;font:600 15px/1.4 var(--mui-font);color:var(--mui-text);outline:none}
.mui-qw-req{margin-left:8px;padding:1px 6px;border-radius:5px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;vertical-align:middle}
.mui-qw-desc{margin:4px 0 0;color:var(--mui-muted);font-size:13px}

.mui-qw-opts{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.mui-qw-opt{
  display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px 11px;text-align:left;
  border:1px solid var(--mui-border);border-radius:11px;background:var(--mui-panel);color:inherit;
  font:inherit;cursor:pointer;transition:border-color var(--mui-dur-fast),background var(--mui-dur-fast);
}
.mui-qw-opt:hover{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-qw-opt.on{border-color:var(--mui-qw-accent);background:var(--mui-qw-accent-soft)}
.mui-qw-num{
  flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;
  background:var(--mui-surface-2);color:var(--mui-icon);font:600 11.5px/1 var(--mui-mono);
}
.mui-qw-num.small{width:20px;height:20px;font-size:11px}
.mui-qw-opt.on .mui-qw-num{background:var(--mui-qw-accent);color:#fff}
.mui-qw-opt-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mui-qw-opt-label{font-weight:600}
.mui-qw-opt-desc{color:var(--mui-muted);font-size:12.5px}
.mui-qw-kbd{
  flex:none;align-self:center;min-width:20px;height:20px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-surface);
  color:var(--mui-muted);font:600 11.5px/1 var(--mui-mono);
}

.mui-qw-free{
  display:flex;align-items:center;gap:10px;margin-top:7px;padding:5px 11px;
  border:1px dashed var(--mui-border-strong);border-radius:11px;background:var(--mui-surface);
  transition:border-color var(--mui-dur-fast),background var(--mui-dur-fast);
}
.mui-qw-free:focus-within,.mui-qw-free.on{border-style:solid;border-color:var(--mui-qw-accent);background:var(--mui-panel)}
.mui-qw-free:first-child{margin-top:12px}
.mui-qw-input{
  flex:1;min-width:0;height:30px;border:0;outline:0;background:transparent;color:var(--mui-text);font:inherit;
}
.mui-qw-input::placeholder{color:var(--mui-faint)}
.mui-qw-hint{margin:8px 0 0;font-size:11.5px;color:var(--mui-faint)}

.mui-qw-sum{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-qw-sum-row{display:flex;align-items:flex-start;gap:9px;padding:8px 10px;border-radius:10px;background:var(--mui-surface)}
.mui-qw-sum-body{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-qw-sum-q{font-size:12px;color:var(--mui-muted)}
.mui-qw-sum-a{font-weight:600;overflow-wrap:anywhere}
.mui-qw-sum-a.muted{color:var(--mui-faint);font-weight:500}
.mui-qw-link{
  border:0;background:transparent;padding:2px 6px;border-radius:6px;color:var(--mui-blue);font:600 12px/1.4 var(--mui-font);cursor:pointer;
}
.mui-qw-link:hover{background:var(--mui-blue-soft)}

.mui-qw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 15px 14px}
.mui-qw-spacer{flex:1}
.mui-qw-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;height:32px;padding:0 13px;border-radius:9px;
  border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);font:600 12.5px/1 var(--mui-font);cursor:pointer;
  transition:opacity var(--mui-dur-fast),background var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-qw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-qw-btn:active:not(:disabled){transform:scale(.97)}
.mui-qw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-qw-btn.ghost{border-color:transparent;background:transparent;color:var(--mui-muted)}
.mui-qw-btn.ghost:hover:not(:disabled){background:var(--mui-surface-2);color:var(--mui-text)}
.mui-qw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-qw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}

.mui-qw-done{padding:12px 15px 14px}
.mui-qw-done-head{display:flex;align-items:center;gap:8px}
.mui-qw-done-icon{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-qw-done-title{flex:1;font-weight:600}
.mui-qw-done-list{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-qw-done-list li{display:flex;flex-direction:column;padding:6px 10px;border-radius:9px;background:var(--mui-surface)}

.mui-qw-opt:focus-visible,.mui-qw-btn:focus-visible,.mui-qw-link:focus-visible,.mui-qw-x:focus-visible,.mui-qw-dot:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
}
.mui-qw-free:has(.mui-qw-input:focus-visible){outline:2px solid var(--mui-blue);outline-offset:2px}
@container mui-qw (max-width:380px){
  .mui-qw-head{flex-wrap:wrap}
  .mui-qw-title{order:1;width:100%;white-space:normal;overflow-wrap:anywhere}
}
@container mui-qw (max-width:480px){
  .mui-qw-kbd{display:none}
  .mui-qw-hint{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-qw-btn:active:not(:disabled){transform:none}
}
`;export{Ie as QuestionWizard};
