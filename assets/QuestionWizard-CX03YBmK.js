import{r as c,u as xe,j as e,C as ke,d as Ee,e as Ce,c as Le,I as fe,M as De,A as we,m as pe,g as Re,h as ve,i as Me,q as Fe,t as Pe,o as He}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";const Ke={...Ce,actionFailed:"Could not complete the request. Please try again.",variantQuestion:"Question",variantPlan:"Plan review",variantDecision:"Decision",progress:(r,s)=>`${r} of ${s}`,reviewTitle:"Review your answers",reviewHint:"Check everything, then submit. You can jump back to change any answer.",stepAria:(r,s,p)=>`Step ${r}: ${s}${p==="done"?" (answered)":p==="current"?" (current)":""}`,optionsAria:r=>`Options for ${r}`,optionShortcutHint:"Press 1–9 to choose",freeTextPlaceholder:"Or answer in your own words…",freeTextAria:"Answer in your own words",back:"Back",skip:"Skip",next:"Next",review:"Review",submit:"Submit answers",submitting:"Submitting…",cancel:"Cancel",edit:"Edit",skippedValue:"Skipped",unansweredValue:"No answer",required:"Required",doneTitle:(r,s)=>`Answered ${r} of ${s} questions`,reopen:"Edit answers",announceStep:(r,s,p)=>`Question ${r} of ${s}: ${p}`,announceSubmitted:"Answers submitted"},be=Re.ease.out;function ee(r){var s,p;return!!r&&(!!((s=r.values)!=null&&s.length)||!!r.optionId||!!((p=r.text)!=null&&p.trim()))}function Ze(r){const s=r.questions.map(p=>{var u;return[p.id,p.kind,p.required,p.allowFreeText,(u=p.options)==null?void 0:u.map(h=>h.id)]});return e.jsx(Qe,{...r},JSON.stringify([r.requestId,r.layout,s]))}function Qe({questions:r,layout:s,receipt:p,locale:u,variant:h="question",title:k,onSubmit:v,onSkip:A,onCancel:z,submitting:m=!1,labels:N}){const b=u==="zh",j=s==="stepper"||r.some(t=>t.kind==="multi"||t.kind==="text"),a=c.useMemo(()=>Ee(Ke,b?{...We,...N}:N),[N,b]),f=xe(),I=c.useId(),y=r.length,Q=y,[x,D]=c.useState(0),[te,Y]=c.useState(1),[ie,se]=c.useState(0),[H,E]=c.useState(()=>new Map),K=Le({until:m||H}),q=m||K.busy,[O,J]=c.useState(()=>new Set),[C,Z]=c.useState(!1),[ae,re]=c.useState(""),P=c.useRef(!1),G=t=>{!t||!P.current||(P.current=!1,t.focus({preventScroll:!0}))},n=r[x],l=n&&H.get(n.id),R=r.filter(t=>ee(H.get(t.id))).length,L=r.findIndex(t=>(t.required||j&&!O.has(t.id))&&!ee(H.get(t.id))),X=t=>L===-1||t<=L,W=(t,i=!1)=>{const o=Math.max(0,Math.min(Q,t));q||o===x||!i&&!X(o)||(P.current=!0,re(o<y?a.announceStep(o+1,y,r[o].title):a.reviewTitle),Y(o>x?1:-1),D(o),se(g=>Math.max(g,o)))},U=(t,i)=>{J(o=>{const g=new Set(o);return g.delete(t),g}),E(o=>new Map(o).set(t,i))},je=!n||!n.required||ee(l),he=()=>{!n||n.required||(J(t=>new Set(t).add(n.id)),E(t=>new Map(t).set(n.id,{})),A==null||A(n.id),W(j&&le?Q:x+1,!0))},qe=()=>{if(q||K.waiting||L!==-1||!y)return;const t=r.map(i=>{var g,$;const o=H.get(i.id);return(g=o==null?void 0:o.values)!=null&&g.length?{questionId:i.id,values:[...o.values]}:o!=null&&o.optionId?{questionId:i.id,optionId:o.optionId}:($=o==null?void 0:o.text)!=null&&$.trim()?{questionId:i.id,text:o.text.trim()}:{questionId:i.id,skipped:!0}});K.run(()=>v(t),()=>{Z(!0),re(a.announceSubmitted)})},me=t=>{var o,g,$;const i=H.get(t.id);if((o=i==null?void 0:i.values)!=null&&o.length)return{text:i.values.map(T=>{var w,M;return((M=(w=t.options)==null?void 0:w.find(F=>F.id===T))==null?void 0:M.label)??T}).join(b?"、":", "),muted:!1};if(i!=null&&i.optionId){const T=(g=t.options)==null?void 0:g.find(w=>w.id===i.optionId);return{text:(T==null?void 0:T.label)??i.optionId,muted:!1}}return($=i==null?void 0:i.text)!=null&&$.trim()?{text:i.text.trim(),muted:!1}:{text:O.has(t.id)?a.skippedValue:a.unansweredValue,muted:!0}},Ne=t=>{var g,$,T,w;if(C||q||t.nativeEvent.isComposing)return;if(t.key==="Escape"&&z){t.stopPropagation(),z();return}const i=t.target,o=i.tagName==="INPUT"||i.tagName==="TEXTAREA";if(n&&!o&&!t.metaKey&&!t.ctrlKey&&!t.altKey&&/^[1-9]$/.test(t.key)){const M=(g=n.options)==null?void 0:g[Number(t.key)-1];M?(t.preventDefault(),U(n.id,{optionId:M.id}),($=t.currentTarget.querySelectorAll(".mui-qw-opt")[Number(t.key)-1])==null||$.focus()):Number(t.key)===(((T=n.options)==null?void 0:T.length)??0)+1&&((w=t.currentTarget.querySelector(".mui-qw-input"))==null||w.focus())}},ne=h==="plan"?a.variantPlan:h==="decision"?a.variantDecision:a.variantQuestion,[Se,de]=c.useState(),[Ae,Te]=c.useState(0),[oe,ze]=c.useState(!1),[le,ce]=c.useState(!1);if(j){if(!y)return null;const t=C?Q:x,i=!n||C,o=!i&&!ee(l)&&!O.has(n.id),g=o&&Se===x?n.required?a.required:b?"请回答或跳过本题":"Answer or skip this question":void 0,$=d=>{if(!(q||!n))if(n.kind==="multi"){const S=(l==null?void 0:l.values)??[];U(n.id,{values:S.includes(d)?S.filter(B=>B!==d):[...S,d]})}else U(n.id,{optionId:d})},T=d=>{de(void 0),ce(!1),W(d)},w=()=>{if(!(q||C)){if(o){de(x),Te(d=>d+1);return}i?L>=0?T(L):qe():T(le?Q:x+1)}},M=C?a.doneTitle(R,y):i?a.reviewTitle:n.title,F=(n==null?void 0:n.kind)==="text"?[]:(n==null?void 0:n.options)??[],V=!!n&&(!F.length||!!n.allowFreeText);return e.jsxs("div",{className:"mq-agent","aria-label":k??ne,role:"group",onKeyDown:d=>{var S,B;if(!(C||q||d.nativeEvent.isComposing||d.metaKey||d.ctrlKey||d.altKey)){if(d.key==="Escape"&&z){d.stopPropagation(),z();return}if(!i&&!oe&&/^[1-9]$/.test(d.key)&&!(d.target instanceof HTMLInputElement||d.target instanceof HTMLTextAreaElement)){const _=Number(d.key)-1;F[_]?(d.preventDefault(),$(F[_].id),(S=d.currentTarget.querySelectorAll("[data-pane=current] .mq-choice")[_])==null||S.focus()):V&&_===F.length&&((B=d.currentTarget.querySelector("[data-pane=current] input"))==null||B.focus())}}},children:[(k||z)&&e.jsxs("div",{className:"mq-toggle",children:[e.jsxs("button",{type:"button","aria-controls":I,"aria-expanded":!oe,onClick:()=>ze(d=>!d),children:[e.jsx(fe,{size:14}),k??ne]}),z&&!C&&!oe&&e.jsx("button",{type:"button",disabled:q,onClick:z,children:a.cancel})]}),e.jsx("div",{hidden:oe,id:I,children:e.jsx(Ve,{steps:[...r.map((d,S)=>d.stepLabel||(b?`问题 ${S+1}`:`Question ${S+1}`)),b?"复核":"Review"],index:t,zh:b,heading:M,description:C?p:i?a.reviewHint:n.description,primary:q?a.submitting:i?K.waiting?a.awaitingConfirmation:a.submit:le||x===y-1?a.review:a.next,back:a.back,complete:C,busy:q,invalid:o,onMove:T,onAdvance:w,notice:g,error:i&&!C&&K.failed?a.actionFailed:void 0,extra:!i&&!n.required?e.jsx("button",{type:"button",className:"mq-edit",disabled:q,onClick:()=>{de(void 0),ce(!1),he()},children:a.skip}):void 0,children:C?p==null&&e.jsx("button",{type:"button",className:"mq-btn mq-btn-secondary",onClick:()=>Z(!1),children:a.reopen}):i?e.jsx(Be,{edit:a.edit,busy:q,onEdit:d=>{T(d),ce(!0)},rows:r.map(d=>({label:d.stepLabel||d.title,answer:me(d).text}))}):e.jsxs(e.Fragment,{children:[!!F.length&&e.jsx(Ue,{label:a.optionsAria(n.title),options:F,multiple:n.kind==="multi",selected:(l==null?void 0:l.values)??(l!=null&&l.optionId?[l.optionId]:[]),onSelect:$,disabled:q}),V?e.jsx(Oe,{label:a.freeTextAria,error:g,attempt:Ae,children:d=>e.jsx("div",{className:"mq-input","data-invalid":!!g||void 0,children:e.jsx("input",{...d,disabled:q,maxLength:1e3,autoComplete:"off",placeholder:a.freeTextPlaceholder,value:(l==null?void 0:l.text)??"",onChange:S=>U(n.id,{text:S.target.value}),onKeyDown:S=>{S.key==="Enter"&&S.nativeEvent.isComposing&&S.preventDefault()}})})}):g&&e.jsx("p",{className:"mq-msg",role:"alert",children:g}),O.has(n.id)&&e.jsx("p",{className:"mq-hint",children:a.skippedValue})]})})})]})}const ge=f?0:28,Ie=t=>{const i=H.get(t.id),o=t.options??[],g=t.allowFreeText??o.length===0,$=o.length+1,T=`${I}-free-${t.id}`;return e.jsxs(e.Fragment,{children:[e.jsxs("h3",{className:"mui-qw-q",ref:G,tabIndex:-1,id:`${I}-q-${t.id}`,children:[t.title,t.required&&e.jsx("span",{className:"mui-qw-req",children:a.required})]}),t.description&&e.jsx("p",{className:"mui-qw-desc",children:t.description}),o.length>0&&e.jsx("div",{className:"mui-qw-opts",role:"radiogroup","aria-label":a.optionsAria(t.title),children:o.map((w,M)=>{const F=(i==null?void 0:i.optionId)===w.id;return e.jsxs("button",{type:"button",role:"radio","aria-checked":F,className:`mui-qw-opt${F?" on":""}`,tabIndex:F||!(i!=null&&i.optionId)&&M===0?0:-1,onClick:()=>U(t.id,{optionId:w.id}),onKeyDown:V=>{var B,_;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(V.key))return;V.preventDefault();const d=V.key==="ArrowLeft"||V.key==="ArrowUp"?-1:1,S=(M+d+o.length)%o.length;U(t.id,{optionId:o[S].id}),(_=(B=V.currentTarget.parentElement)==null?void 0:B.querySelectorAll("button")[S])==null||_.focus()},children:[e.jsx("span",{className:"mui-qw-num","aria-hidden":"true",children:F?e.jsx(ve,{size:12}):M+1}),e.jsxs("span",{className:"mui-qw-opt-body",children:[e.jsx("span",{className:"mui-qw-opt-label",children:w.label}),w.description&&e.jsx("span",{className:"mui-qw-opt-desc",children:w.description})]}),M<9&&e.jsx("kbd",{className:"mui-qw-kbd","aria-hidden":"true",children:M+1})]},w.id)})}),g&&e.jsxs("div",{className:`mui-qw-free${i!=null&&i.text?" on":""}`,children:[o.length>0&&e.jsx("span",{className:"mui-qw-num","aria-hidden":"true",children:$<=9?$:"…"}),e.jsx("label",{className:"mui-qw-sr",htmlFor:T,children:a.freeTextAria}),e.jsx("input",{id:T,className:"mui-qw-input",type:"text",autoComplete:"off",value:(i==null?void 0:i.text)??"",placeholder:a.freeTextPlaceholder,onChange:w=>U(t.id,{text:w.target.value}),onKeyDown:w=>{w.key==="Enter"&&!w.nativeEvent.isComposing&&ee(H.get(t.id))&&(w.preventDefault(),W(x+1))}})]}),o.length>0&&e.jsx("p",{className:"mui-qw-hint",children:a.optionShortcutHint})]})},$e=()=>e.jsxs(e.Fragment,{children:[e.jsx("h3",{className:"mui-qw-q",ref:G,tabIndex:-1,children:a.reviewTitle}),e.jsx("p",{className:"mui-qw-desc",children:a.reviewHint}),e.jsx("ul",{className:"mui-qw-sum",children:r.map((t,i)=>{const o=me(t);return e.jsxs("li",{className:"mui-qw-sum-row",children:[e.jsx("span",{className:"mui-qw-num small","aria-hidden":"true",children:i+1}),e.jsxs("span",{className:"mui-qw-sum-body",children:[e.jsx("span",{className:"mui-qw-sum-q",children:t.title}),e.jsx("span",{className:`mui-qw-sum-a${o.muted?" muted":""}`,children:o.text})]}),e.jsx("button",{type:"button",className:"mui-qw-link",onClick:()=>W(i),"aria-label":`${a.edit}: ${t.title}`,children:a.edit})]},t.id)})})]});return e.jsx(De,{reducedMotion:"user",children:e.jsxs("div",{className:`mui-anim mui-qw v-${h}`,role:"group","aria-label":k??ne,onKeyDown:Ne,children:[e.jsx(ke,{name:"QuestionWizard",css:Xe}),e.jsx("span",{className:"mui-qw-sr",role:"status","aria-live":"polite",children:ae}),e.jsx(we,{mode:"wait",initial:!1,children:C?e.jsxs(pe.div,{className:"mui-qw-done",initial:f?!1:{opacity:0,y:6},animate:{opacity:1,y:0},exit:{opacity:0},transition:{duration:f?0:.2,ease:be},children:[e.jsxs("div",{className:"mui-qw-done-head",children:[e.jsx("span",{className:"mui-qw-done-icon","aria-hidden":"true",children:e.jsx(ve,{size:13})}),e.jsx("span",{className:"mui-qw-done-title",children:a.doneTitle(R,y)}),e.jsx("button",{type:"button",className:"mui-qw-link",onClick:()=>{P.current=!0,Z(!1),W(Q)},children:a.reopen})]}),e.jsx("ul",{className:"mui-qw-done-list",children:r.map(t=>{const i=me(t);return e.jsxs("li",{children:[e.jsx("span",{className:"mui-qw-sum-q",children:t.title}),e.jsx("span",{className:`mui-qw-sum-a${i.muted?" muted":""}`,children:i.text})]},t.id)})})]},"done"):e.jsxs(pe.div,{initial:f?!1:{opacity:0},animate:{opacity:1},exit:{opacity:0},transition:{duration:f?0:.16},children:[e.jsxs("div",{className:"mui-qw-head",children:[e.jsx("span",{className:"mui-qw-badge",children:ne}),k&&e.jsx("span",{className:"mui-qw-title",children:k}),e.jsx("span",{className:"mui-qw-progress-text",children:a.progress(Math.min(x+1,y+1),y+1)}),z&&e.jsx("button",{type:"button",className:"mui-qw-x",disabled:q,onClick:z,"aria-label":a.cancel,children:e.jsx(Me,{size:14})})]}),e.jsx("ol",{className:"mui-qw-dots",children:Array.from({length:y+1},(t,i)=>{const o=i===x?"current":i<x?"done":"todo",g=i<y?r[i].title:a.reviewTitle,$=!q&&i<=ie&&X(i);return e.jsx("li",{className:"mui-qw-dot-li",children:e.jsx("button",{type:"button",className:`mui-qw-dot ${o}`,"aria-label":a.stepAria(i+1,g,o),"aria-current":o==="current"?"step":void 0,disabled:!$,onClick:()=>W(i)})},i)})}),e.jsx("div",{className:"mui-qw-stage",inert:q,children:e.jsx(we,{mode:"wait",initial:!1,custom:te,children:e.jsx(pe.div,{custom:te,className:"mui-qw-body",variants:{enter:t=>({opacity:0,x:t*ge}),center:{opacity:1,x:0},exit:t=>({opacity:0,x:t*-ge})},initial:"enter",animate:"center",exit:"exit",transition:{duration:f?0:.2,ease:be},children:n?Ie(n):$e()},x)})}),e.jsx(Fe,{state:K.state,labels:a}),e.jsxs("div",{className:"mui-qw-foot",children:[e.jsxs("button",{type:"button",className:"mui-qw-btn ghost",onClick:()=>W(x-1),disabled:x===0||q,children:[e.jsx(Pe,{size:13}),e.jsx("span",{children:a.back})]}),e.jsx("span",{className:"mui-qw-spacer"}),n&&!n.required&&e.jsx("button",{type:"button",className:"mui-qw-btn ghost",disabled:q,onClick:he,children:a.skip}),n?e.jsxs("button",{type:"button",className:"mui-qw-btn primary",disabled:q||!je,onClick:()=>W(x+1),children:[e.jsx("span",{children:x===y-1?a.review:a.next}),e.jsx(fe,{size:13})]}):e.jsx("button",{type:"button",className:"mui-qw-btn primary",disabled:q||L!==-1||!y,...He(K.state),onClick:qe,children:e.jsx("span",{children:q?a.submitting:a.submit})})]})]},"wizard")})]})})}const Xe=`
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
  background:var(--mui-qw-accent-soft);color:var(--mui-text);font-size:11px;font-weight:var(--mui-weight-medium);
  border:1px solid color-mix(in srgb,var(--mui-qw-accent) 35%,transparent);
}
.mui-qw-title{font-weight:var(--mui-weight-medium);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-qw-progress-text{flex:none;white-space:nowrap;margin-left:auto;font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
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
.mui-qw-q{margin:0;font:var(--mui-weight-medium) 15px/1.4 var(--mui-font);color:var(--mui-text);outline:none}
.mui-qw-req{margin-left:8px;padding:1px 6px;border-radius:5px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:var(--mui-weight-medium);vertical-align:middle}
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
  background:var(--mui-surface-2);color:var(--mui-muted);font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
}
.mui-qw-num.small{width:20px;height:20px;font-size:11px}
.mui-qw-opt.on .mui-qw-num{background:var(--mui-qw-accent);color:#fff}
.mui-qw-opt-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mui-qw-opt-label{font-weight:var(--mui-weight-medium)}
.mui-qw-opt-desc{color:var(--mui-muted);font-size:12.5px}
.mui-qw-kbd{
  flex:none;align-self:center;min-width:20px;height:20px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-surface);
  color:var(--mui-muted);font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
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
.mui-qw-sum-a{font-weight:var(--mui-weight-medium);overflow-wrap:anywhere}
.mui-qw-sum-a.muted{color:var(--mui-faint);font-weight:var(--mui-weight-medium)}
.mui-qw-link{
  border:0;background:transparent;padding:2px 6px;border-radius:6px;color:var(--mui-blue);font:var(--mui-weight-medium) 12px/1.4 var(--mui-font);cursor:pointer;
}
.mui-qw-link:hover{background:var(--mui-blue-soft)}

.mui-qw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 15px 14px}
.mui-qw-spacer{flex:1}
.mui-qw-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;height:32px;padding:0 13px;border-radius:9px;
  border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);cursor:pointer;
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
.mui-qw-done-title{flex:1;font-weight:var(--mui-weight-medium)}
.mui-qw-done-list{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-qw-done-list li{display:flex;flex-direction:column;padding:6px 10px;border-radius:9px;background:var(--mui-surface)}

.mui-qw-opt:focus-visible,.mui-qw-btn:focus-visible,.mui-qw-link:focus-visible,.mui-qw-x:focus-visible,.mui-qw-dot:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:2px;
}
.mui-qw-free:has(.mui-qw-input:focus-visible){outline:2px solid var(--mui-focus);outline-offset:2px}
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
`,We={variantQuestion:"提问",variantDecision:"决策",variantPlan:"计划复核",actionFailed:"提交失败，答案已保留，请重试。",awaitingConfirmation:"等待确认…",reviewTitle:"复核回答",reviewHint:"确认后提交，也可以返回修改。",optionsAria:r=>r,freeTextPlaceholder:"输入你的回答…",freeTextAria:"自填回答",back:"上一步",skip:"跳过",next:"继续",review:"复核",submit:"提交回答",submitting:"提交中…",cancel:"取消",edit:"编辑",skippedValue:"已跳过",unansweredValue:"未回答",required:"请先回答本题",doneTitle:(r,s)=>`已回答 ${r} / ${s} 题`,reopen:"修改回答",announceSubmitted:"已提交回答"};function ue(){return e.jsx("svg",{viewBox:"0 0 24 24",className:"mq-draw","aria-hidden":"true",children:e.jsx("path",{d:"M5.5 12.5l4 4L18.5 8",pathLength:"1"})})}function ye(r,s){const p=c.useRef(null),[u,h]=c.useState();return c.useLayoutEffect(()=>{const k=p.current;if(!k)return;const v=()=>h(r==="width"?k.offsetWidth:k.offsetHeight);v();const A=new ResizeObserver(v);return A.observe(k),()=>A.disconnect()},[r,s]),[p,u]}function Ve({steps:r,index:s,heading:p,description:u,children:h,onMove:k,onAdvance:v,primary:A,back:z="Back",busy:m,invalid:N,error:b,notice:j,extra:a,complete:f,zh:I,resetSummary:y}){const Q=c.useId(),x=r.length,D=f?x:s,te=xe(),[Y,ie]=ye("height",D),[se,H]=ye("width",A),[E,K]=c.useState({index:D,dir:1,first:!0}),q=c.useRef(null),O=(n,l,R)=>e.jsxs("div",{className:"mq-success",children:[e.jsx("span",{className:"mq-success-check",children:e.jsx(ue,{})}),e.jsx("h2",{className:"mq-heading",tabIndex:-1,children:n}),l&&e.jsx("p",{className:"mq-desc",children:l}),R&&e.jsx("div",{className:"mq-success-actions",children:R})]}),J=f?O(p,u,h):e.jsxs(e.Fragment,{children:[e.jsx("h2",{className:"mq-heading",id:Q+"-h"+s,tabIndex:-1,dir:"auto",children:p}),u&&e.jsx("p",{className:"mq-desc",dir:"auto",children:u}),e.jsx("div",{className:"mq-body",children:h})]});E.index!==D&&K({index:D,dir:D>E.index?1:-1,old:te?void 0:{index:E.index,body:q.current}}),c.useLayoutEffect(()=>{q.current=f&&y?O(y.heading,y.description,h):J}),c.useLayoutEffect(()=>{var n,l,R,L,X;E.first||E.index!==D||((l=(n=Y.current)==null?void 0:n.querySelector("input:not(:disabled), textarea:not(:disabled)"))==null||l.focus({preventScroll:!0}),(R=Y.current)!=null&&R.contains(document.activeElement)||(X=(L=Y.current)==null?void 0:L.querySelector("h2"))==null||X.focus({preventScroll:!0}))},[E.index]),c.useEffect(()=>{if(!E.old)return;const n=setTimeout(()=>K(l=>({...l,old:void 0})),420);return()=>clearTimeout(n)},[E.old]);const[C,Z]=c.useState(s);c.useLayoutEffect(()=>{Z(n=>{var l;return f||s===0&&((l=E.old)==null?void 0:l.index)===x?s:Math.max(n,s)})},[s,f]);const ae=I?`第 ${s+1} 步，共 ${x} 步`:`Step ${s+1} of ${x}`,re=f?I?"全部完成":"All done":E.first?"":ae+(I?"，":": ")+r[s],{old:P,dir:G}=E;return e.jsxs("div",{className:"mui-anim mq",style:{"--mq-n":x},children:[e.jsx(ke,{name:"QuestionStepper",css:_e}),e.jsxs("div",{className:"mq-head",children:[e.jsx("div",{className:"mq-steps",children:e.jsx("ol",{className:"mq-list","aria-label":I?"进度":"Progress",children:r.map((n,l)=>{const R=l<D,L=l===D,X=e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"mq-bar","aria-hidden":"true"}),e.jsx("span",{className:"mq-mark",children:R?e.jsx(ue,{}):e.jsx("span",{children:l+1})}),e.jsx("span",{className:"mq-step-label",dir:"auto",children:n}),e.jsx("span",{className:"mq-sr",children:R?I?"（已完成）":" (done)":L?I?"（当前）":" (current)":""})]});return e.jsx("li",{className:"mq-step","data-state":R?"done":L?"current":"upcoming","aria-current":L?"step":void 0,children:(R||!L&&l<=C&&(P==null?void 0:P.index)!==x)&&!m&&!f?e.jsx("button",{type:"button",className:"mq-step-btn",title:n,onClick:()=>k(l),children:X}):e.jsx("span",{className:"mq-step-btn",title:n,children:X})},l)})})}),e.jsx("div",{className:"mq-compact","aria-hidden":"true",children:e.jsx("span",{className:"mq-compact-text",children:f?I?`已完成全部 ${x} 步`:e.jsxs(e.Fragment,{children:["All ",x," steps done"]}):e.jsxs(e.Fragment,{children:[I?ae:e.jsxs(e.Fragment,{children:["Step ",s+1," of ",x]}),e.jsx("span",{className:"mq-compact-dot",children:"·"}),e.jsx("span",{className:"mq-compact-title",dir:"auto",children:r[s]})]})},D)})]}),e.jsxs("form",{className:"mq-card",noValidate:!0,"aria-labelledby":f?void 0:Q+"-h"+s,onSubmit:n=>{n.preventDefault(),!m&&!f&&v()},children:[e.jsxs("div",{className:"mq-viewport","data-ready":ie!=null?"1":void 0,style:{height:ie},children:[P&&P.index!==D&&e.jsx("div",{className:"mq-pane","data-pane":"leaving","data-dir":G,inert:!0,"aria-hidden":"true",children:P.body},P.index),e.jsx("div",{className:"mq-pane",ref:Y,"data-pane":"current","data-dir":G,"data-first":E.first||void 0,children:J},D)]}),e.jsx("div",{className:"mq-foot-fold","data-hidden":f||void 0,children:e.jsxs("div",{className:"mq-foot",inert:f||void 0,children:[e.jsxs("button",{className:"mq-btn mq-btn-ghost",type:"button","data-hidden":!s||void 0,disabled:!s||m,onClick:()=>k(s-1),children:[e.jsx("svg",{viewBox:"0 0 24 24",className:"mq-glyph","aria-hidden":"true",children:e.jsx("path",{d:"M14.5 6l-6 6 6 6"})}),z]}),a,b&&e.jsx("span",{className:"mq-submit-error",role:"alert",children:b}),e.jsx("button",{type:"submit",className:"mq-btn mq-btn-primary","aria-disabled":m||N||void 0,"data-busy":m||void 0,style:{width:H},children:e.jsxs("span",{className:"mq-btn-inner",ref:se,children:[m&&e.jsx("span",{className:"mq-spinner","aria-hidden":"true"}),e.jsx("span",{className:"mq-btn-label",title:A,children:A},A)]})})]})})]}),e.jsx("span",{className:"mq-sr","aria-live":"polite",children:j||re})]})}function Oe({label:r,hint:s,optional:p,error:u,attempt:h,children:k}){const v=c.useId(),A=c.useRef(null),z=xe(),[m,N]=c.useState(u);return c.useEffect(()=>{u&&N(u)},[u]),c.useLayoutEffect(()=>{var j,a;if(!u||!h||z)return;const b=(a=(j=A.current)==null?void 0:j.animate)==null?void 0:a.call(j,{transform:["none","translateX(-4px)","translateX(4px)","translateX(-2px)","none"]},{duration:340,easing:"ease-out"});return()=>b==null?void 0:b.cancel()},[h,z]),e.jsxs("div",{className:"mq-field","data-invalid":!!u||void 0,children:[e.jsxs("label",{className:"mq-label",htmlFor:v,dir:"auto",children:[e.jsx("span",{className:"mq-label-text",children:r}),p&&e.jsx("span",{className:"mq-optional",children:p})]}),e.jsx("div",{className:"mq-control",ref:A,children:k({id:v,"aria-invalid":u?!0:void 0,"aria-describedby":u?v+"-msg":s?v+"-hint":void 0})}),e.jsx("div",{className:"mq-fold","data-open":!!u||void 0,children:e.jsx("div",{children:e.jsx("p",{className:"mq-msg",dir:"auto",id:v+"-msg",children:u||m},u||m)})}),s&&e.jsx("div",{className:"mq-fold","data-open":!u||void 0,children:e.jsx("div",{children:e.jsx("p",{className:"mq-hint",dir:"auto",id:v+"-hint",children:s})})})]})}function Ue({options:r,label:s,selected:p,onSelect:u,multiple:h,disabled:k}){const v=c.useRef(null),A=c.useRef(null),z=h?void 0:p[0];return c.useLayoutEffect(()=>{var a;const m=A.current,N=(a=v.current)==null?void 0:a.querySelector("[aria-checked=true]");if(!m)return;if(!N){m.style.opacity="0";return}const b=()=>{m.dataset.ready||(m.style.transition="none"),m.style.width=N.offsetWidth+"px",m.style.height=N.offsetHeight+"px",m.style.transform=`translate(${N.offsetLeft}px, ${N.offsetTop}px)`,m.style.opacity="1",m.dataset.ready||(m.dataset.ready="1",m.offsetWidth,m.style.transition="")};b();const j=new ResizeObserver(b);return j.observe(N),j.observe(v.current),()=>j.disconnect()},[z,r]),e.jsxs("div",{className:"mq-choices",ref:v,role:h?"group":"radiogroup","aria-label":s,"data-multi":h||void 0,"data-list":r.length>3||void 0,children:[!h&&e.jsx("span",{className:"mq-ring",ref:A,"aria-hidden":"true"}),r.map((m,N)=>{const b=p.includes(m.id);return e.jsxs("button",{type:"button",role:h?"checkbox":"radio","aria-checked":b,disabled:k,"data-value":m.id,"data-index":N,tabIndex:h||b||!p.length&&N===0?0:-1,className:"mq-choice",onClick:()=>u(m.id),onKeyDown:j=>{var I,y;const a=["ArrowLeft","ArrowUp"].includes(j.key)?-1:["ArrowRight","ArrowDown"].includes(j.key)?1:0;if(!a&&!["Home","End"].includes(j.key))return;j.preventDefault();const f=a?(N+a+r.length)%r.length:j.key==="Home"?0:r.length-1;h||u(r[f].id),(y=(I=v.current)==null?void 0:I.querySelectorAll("button")[f])==null||y.focus()},children:[e.jsxs("span",{className:"mq-choice-top",children:[e.jsx("span",{className:"mq-choice-title",dir:"auto",title:m.label,children:m.label}),m.badge&&e.jsx("span",{className:"mq-badge",title:m.badge,children:m.badge}),e.jsx("span",{className:h?"mq-check":"mq-radio","aria-hidden":"true",children:h&&b&&e.jsx(ue,{})})]}),m.aside&&e.jsx("span",{className:"mq-choice-aside",children:m.aside}),m.description&&e.jsx("span",{className:"mq-choice-desc",children:m.description})]},m.id)})]})}function Be({rows:r,edit:s,onEdit:p,busy:u}){return e.jsx("dl",{className:"mq-review",children:r.map(({label:h,answer:k},v)=>e.jsxs("div",{className:"mq-review-row",children:[e.jsx("dt",{dir:"auto",children:h}),e.jsx("dd",{dir:"auto",children:k}),e.jsx("button",{type:"button",className:"mq-edit","aria-label":s+" "+h.toLowerCase(),"aria-disabled":u||void 0,onClick:()=>{u||p(v)},children:s})]},v))})}const _e=`
.mq { --mq-card:var(--mq-theme-surface, var(--mui-panel)); --mq-ink:var(--mq-theme-ink, var(--mui-text)); --mq-strong:var(--mq-theme-ink, var(--mui-strong)); --mq-text:var(--mq-theme-muted, var(--mui-muted)); --mq-muted:var(--mq-theme-muted, var(--mui-faint)); --mq-faint:var(--mq-theme-placeholder, var(--mui-placeholder)); --mq-icon:var(--mq-theme-muted, var(--mui-icon)); --mq-line:var(--mui-line); --mq-fill:var(--mui-fill); --mq-fill-strong: rgba(0, 0, 0, 0.1); --mq-wash:var(--mq-theme-subtle, var(--mui-wash)); --mq-wash-soft:var(--mui-wash-soft); --mq-accent:var(--mq-theme-blue, var(--mui-blue)); --mq-accent-soft: rgba(0, 96, 226, 0.08); --mq-accent-fill: rgba(0, 96, 226, 0.05); --mq-accent-line: rgba(0, 96, 226, 0.35); --mq-ok:var(--mq-theme-success, var(--mui-green-text)); --mq-ok-soft: color-mix(in srgb, var(--mq-theme-green, #5fc88a) 10%, transparent); --mq-danger:var(--mq-theme-red, var(--mui-red)); --mq-chip:var(--mq-theme-primary, var(--mui-primary)); --mq-chip-hover: rgba(0, 0, 0, 0.8); --mq-on-chip:var(--mq-theme-on-primary, var(--mui-primary-text)); --mq-white-hover: #fafafa; --mq-focus:var(--mq-theme-focus, var(--mui-focus)); --mq-shadow:var(--mui-shadow-card); --mq-shadow-hover: 0 0 0 0.5px rgba(0, 0, 0, 0.12), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mq-ease:var(--mq-theme-ease, var(--mui-ease-out)); position: relative; box-sizing: border-box; container-type: inline-size; display: grid; grid-template-columns: minmax(0px, 1fr); width: 100%; max-width: 520px; border-radius: var(--mq-theme-radius-lg, 10px); background: var(--mq-card); box-shadow: var(--mq-theme-shadow-card, var(--mq-shadow)); font-family: var(--mq-theme-font, var(--mui-font)); font-size: 13px; line-height: 20px; font-weight: var(--mui-weight-regular); color: var(--mq-ink); -webkit-font-smoothing: antialiased; }
.mq *, .mq ::before, .mq ::after { box-sizing: border-box; }
:where(.mq) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mq) svg { display: block; flex: 0 0 auto; }
:where(.mq) :is(h2, p, dl, dd, ul, ol) { margin: 0px; }
.mq button:focus-visible { outline: 2px solid var(--mq-focus); outline-offset: 2px; }
.mq-glyph { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.mq-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mq-draw { width: 14px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.mq-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mq-draw 360ms var(--mq-ease) 80ms forwards; }
.mq-head { padding: 16px 20px 0px; }
.mq-steps { position: relative; }
.mq-list { display: grid; grid-template-columns: repeat(var(--mq-n), minmax(0, 1fr)); gap: 8px; padding: 0px; list-style: none; }
.mq-step { position: relative; display: grid; min-width: 0px; }
.mq-step-btn { display: grid; grid-template-columns: auto minmax(0px, 1fr); align-items: center; gap: 6px; min-width: 0px; margin: -4px; padding: 4px 4px 2px; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); text-align: left; cursor: default; transition: background-color 100ms; }
button.mq-step-btn { cursor: pointer; }
button.mq-step-btn:hover { background: var(--mq-wash); }
.mq-bar { position: relative; grid-column: 1 / -1; height: 2px; overflow: hidden; border-radius: 1px; background: var(--mq-line); }
.mq-bar::after { content: ""; position: absolute; inset: 0px; border-radius: inherit; background: var(--mq-accent); transform: scaleX(0); transform-origin: left center; transition: transform 360ms var(--mq-ease); }
.mq-step:not([data-state="upcoming"]) .mq-bar::after { transform: none; }
.mq-mark { display: inline-flex; flex: 0 0 auto; align-items: center; justify-content: flex-start; min-width: 12px; height: 16px; font-size: 10px; font-weight: var(--mui-weight-medium); line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mq-faint); transition: color 200ms; }
.mq-mark > span { animation: mq-in 260ms var(--mq-ease) both; }
.mq-mark .mq-draw { width: 12px; height: 12px; stroke-width: 2.4; }
.mq-step[data-state="current"] .mq-mark { color: var(--mq-accent); }
.mq-step[data-state="done"] .mq-mark { color: var(--mq-accent); }
.mq-step-label { overflow: hidden; min-width: 0px; font-size: 10px; font-weight: var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; white-space: nowrap; text-overflow: ellipsis; color: var(--mq-muted); transition: color 200ms; }
.mq-step[data-state="done"] .mq-step-label { color: var(--mq-text); }
.mq-step[data-state="current"] .mq-step-label { color: var(--mq-strong); }
button.mq-step-btn:hover .mq-step-label { color: var(--mq-ink); }
.mq-compact { display: none; }
.mq-compact-text { display: flex; min-width: 0px; font-size: 10px; font-weight: var(--mui-weight-medium); line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; font-variant-numeric: tabular-nums; color: var(--mq-muted); white-space: nowrap; animation: mq-in 280ms var(--mq-ease) both; }
.mq-compact-dot { margin: 0px 6px; color: var(--mq-faint); }
.mq-compact-title { overflow: hidden; text-overflow: ellipsis; color: var(--mq-strong); }
.mq-card { display: grid; min-width: 0px; }
.mq-viewport { position: relative; overflow: hidden; transition: height 360ms var(--mq-ease); }
.mq-pane { padding: 20px; animation: mq-enter 360ms var(--mq-ease) both; }
.mq-pane[data-dir="-1"] { animation-name: mq-enter-back; }
.mq-pane[data-first] { animation: auto ease 0s 1 normal none running none; }
.mq-pane[data-pane="leaving"] { position: absolute; top: 0px; left: 0px; right: 0px; pointer-events: none; animation: mq-leave 280ms var(--mq-ease) both; }
.mq-pane[data-pane="leaving"][data-dir="-1"] { animation-name: mq-leave-back; }
.mq-heading { font-size: 15px; font-weight: var(--mui-weight-medium); line-height: 24px; color: var(--mq-strong); outline: none; overflow-wrap: anywhere; }
.mq-desc { color: var(--mq-text); text-wrap: pretty; white-space-collapse: preserve-breaks; overflow-wrap: anywhere; }
.mq-body { display: grid; gap: 16px; margin-top: 16px; }
.mq-field { display: grid; min-width: 0px; }
.mq-label { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0px 0px 6px 2px; font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mq-text); }
.mq-label-text { min-width: 0px; overflow-wrap: anywhere; }
.mq-optional { flex: 0 0 auto; font-weight: var(--mui-weight-regular); color: var(--mq-muted); }
.mq-control { min-width: 0px; }
.mq-input, .mq-tags { display: flex; align-items: center; min-width: 0px; height: 32px; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); background: var(--mq-card); box-shadow: var(--mq-shadow); transition: box-shadow 120ms; cursor: text; }
.mq-input:hover, .mq-tags:hover { box-shadow: var(--mq-shadow-hover); }
.mq-input:focus-within, .mq-tags:focus-within { outline: none; box-shadow: var(--mq-shadow-hover); }
.mq-input[data-invalid], .mq-tags[data-invalid] { box-shadow: 0 0 0 0.5px var(--mq-danger), 0 1px 2px 0 color-mix(in srgb, var(--mq-theme-red, #f04438) 8%, transparent); }
.mq-input[data-invalid]:focus-within, .mq-tags[data-invalid]:focus-within { box-shadow: 0 0 0 1px var(--mq-danger), 0 1px 2px 0 color-mix(in srgb, var(--mq-theme-red, #f04438) 8%, transparent); }
.mq-input input, .mq-tags-input { flex: 1 1 0%; min-width: 0px; height: 32px; margin: 0px; padding: 0px 10px; border: 0px; outline: none; background: none; font: inherit; color: var(--mq-ink); }
.mq-input input::placeholder, .mq-tags-input::placeholder { color: var(--mq-faint); }
.mq-prefix { flex: 0 1 auto; min-width: 0px; max-width: 60%; overflow: hidden; padding-left: 10px; color: var(--mq-muted); white-space: nowrap; text-overflow: ellipsis; user-select: none; }
.mq-prefix + input { padding-left: 0px; }
.mq-fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 260ms var(--mq-ease), opacity 200ms ease; }
.mq-fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.mq-fold > div { min-height: 0px; overflow: hidden; }
.mq-msg, .mq-hint { padding: 6px 0px 0px 2px; font-size: 12px; line-height: 16px; text-wrap: pretty; overflow-wrap: anywhere; }
.mq-msg { color: var(--mq-danger); animation: mq-in 240ms var(--mq-ease) both; }
.mq-hint { color: var(--mq-muted); }
.mq-tags { gap: 4px; padding: 0px 4px; overflow: auto hidden; scrollbar-width: none; overscroll-behavior-x: contain; }
.mq-tags::-webkit-scrollbar { display: none; }
.mq-chips { display: contents; padding: 0px; list-style: none; }
.mq-chip { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 2px; max-width: 220px; height: 24px; padding: 0px 3px 0px 8px; overflow: hidden; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); background: var(--mq-theme-subtle, var(--mq-fill)); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mq-ink); white-space: nowrap; animation: mq-chip 260ms var(--mq-ease) both; }
.mq-chip[data-leaving] { pointer-events: none; }
.mq-chip-text { overflow: hidden; text-overflow: ellipsis; }
.mq-chip-x { display: grid; place-items: center; flex: 0 0 auto; width: 18px; height: 18px; border-radius: calc(var(--mq-theme-radius-sm, 5px) - 1px); color: var(--mq-icon); transition: background-color 100ms, color 100ms; }
.mq-chip-x .mq-glyph { width: 12px; height: 12px; stroke-width: 1.9; }
.mq-chip-x:hover { background: var(--mq-fill); color: var(--mq-ink); }
.mq-chip[data-leaving] .mq-chip-x { background: none; }
.mq-tags-input { flex: 1 0 140px; height: 24px; padding: 0px 6px; }
.mq-tags-input:first-child { padding-left: 6px; }
.mq-choices { position: relative; display: grid; grid-auto-columns: minmax(0px, 1fr); grid-auto-flow: column; gap: 8px; }
.mq-ring { position: absolute; top: 0px; left: 0px; z-index: 2; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); box-shadow: 0 0 0 0.5px var(--mq-accent-line); opacity: 0; pointer-events: none; transition: transform 260ms var(--mq-ease), width 260ms var(--mq-ease), height 260ms var(--mq-ease), opacity 160ms ease; }
.mq-choice { position: relative; display: grid; align-content: start; gap: 2px; min-width: 0px; padding: 10px 12px 12px; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); background: var(--mq-card); box-shadow: var(--mq-shadow); text-align: left; transition: background-color 100ms; }
.mq-choice:hover { background: var(--mq-wash-soft); }
.mq-choice[aria-checked="true"] { background: var(--mq-accent-fill); }
.mq-choice:focus-visible { outline-offset: 2px; }
.mq-choice-top { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; min-width: 0px; }
.mq-choice-title { min-width: min(100%, 72px); overflow: hidden; font-weight: var(--mui-weight-medium); color: var(--mq-strong); white-space: nowrap; text-overflow: ellipsis; }
.mq-badge { flex: 0 1 auto; min-width: 0px; max-width: 50%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding: 0px 5px; border-radius: var(--mq-theme-radius-sm, 5px); background: var(--mq-accent-soft); font-size: 11px; font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mq-accent); }
.mq-radio { position: relative; flex: 0 0 auto; width: 14px; height: 14px; margin-left: auto; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--mq-theme-border-strong, var(--mq-fill-strong)); transition: box-shadow 200ms; }
.mq-radio::after { content: ""; position: absolute; inset: 3.5px; border-radius: 50%; background: var(--mq-accent); transform: scale(0); transition: transform 280ms var(--mui-ease-spring); }
.mq-choice[aria-checked="true"] .mq-radio { box-shadow: inset 0 0 0 1px var(--mq-accent); }
.mq-choice[aria-checked="true"] .mq-radio::after { transform: scale(1); }
.mq-choice-aside { font-variant-numeric: tabular-nums; color: var(--mq-ink); }
.mq-choice-desc { margin-top: 2px; font-size: 12px; line-height: 16px; color: var(--mq-text); text-wrap: pretty; overflow-wrap: anywhere; }
.mq-review { display: grid; border-radius: calc(var(--mq-theme-radius-lg, 10px) - 2px); box-shadow: var(--mq-shadow); }
.mq-review-row { display: grid; grid-template-columns: 96px minmax(0px, 1fr) auto; align-items: baseline; gap: 12px; padding: 10px 8px 10px 12px; }
.mq-review-row + .mq-review-row { border-top: 0.5px solid var(--mq-theme-border, var(--mq-line)); }
.mq-review dt { min-width: 0px; font-size: 12px; line-height: 20px; color: var(--mq-muted); overflow-wrap: anywhere; }
.mq-review dd { min-width: 0px; color: var(--mq-ink); overflow-wrap: anywhere; }
.mq-edit { height: 24px; margin: -2px 0px; padding: 0px 8px; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); font-size: 12px; font-weight: var(--mui-weight-medium); line-height: 16px; color: var(--mq-text); transition: background-color 100ms, color 100ms; }
.mq-edit:hover { background: var(--mq-wash); color: var(--mq-ink); }
.mq-success { display: grid; justify-items: center; padding: 16px 0px 8px; text-align: center; }
.mq-success-check { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 12px; border-radius: 50%; background: var(--mq-ok-soft); color: var(--mq-ok); animation: 520ms var(--mui-ease-spring) 120ms 1 normal both running mq-pop; }
.mq-success-check .mq-draw { width: 18px; height: 18px; stroke-width: 2; }
.mq-success-check .mq-draw path { animation-delay: 320ms; }
.mq-success .mq-heading { animation: mq-in 340ms var(--mq-ease) 220ms both; }
.mq-success .mq-desc { max-width: 40ch; text-wrap: balance; animation: mq-in 340ms var(--mq-ease) 290ms both; }
.mq-success-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; animation: mq-in 340ms var(--mq-ease) 360ms both; }
.mq-foot-fold { position: sticky; bottom: 0px; z-index: 3; display: grid; grid-template-rows: 1fr; border-radius: 0 0 var(--mq-theme-radius-lg, 10px) var(--mq-theme-radius-lg, 10px); background: var(--mq-card); transition: grid-template-rows 340ms var(--mq-ease), opacity 200ms ease; }
.mq-foot-fold[data-hidden] { grid-template-rows: 0fr; opacity: 0; }
.mq-foot { display: flex; align-items: center; gap: 12px; min-height: 0px; overflow: hidden; padding: 0px 12px; border-top: 0.5px solid var(--mq-theme-border, var(--mq-line)); }
.mq-foot::before { content: ""; flex: 0 0 auto; width: 0px; height: 48px; margin-right: -12px; }
.mq-btn { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; height: 28px; border-radius: calc(var(--mq-theme-radius, 7px) - 1px); font-size: 13px; font-weight: var(--mui-weight-medium); line-height: 20px; white-space: nowrap; transition: background-color 100ms ease, opacity 200ms ease, transform 120ms ease, width 300ms var(--mq-ease), visibility 200ms; }
.mq-btn-ghost, .mq-btn-secondary { gap: 6px; padding: 0px 10px 0px 8px; background: var(--mq-card); box-shadow: var(--mq-shadow); color: var(--mq-strong); }
.mq-btn-secondary { padding: 0px 10px; }
.mq-btn-ghost .mq-glyph { color: var(--mq-icon); }
.mq-btn-ghost:hover, .mq-btn-secondary:hover { background: var(--mq-white-hover); }
.mq-btn-ghost[data-hidden] { opacity: 0; visibility: hidden; }
.mq-btn-primary { margin-left: auto; overflow: hidden; background: var(--mq-chip); color: var(--mq-on-chip); }
.mq-btn-primary:hover { background: var(--mq-chip-hover); }
.mq-btn:active { transform: scale(0.97); }
.mq-btn-primary[aria-disabled="true"] { opacity: 0.35; }
.mq-btn-primary[data-busy] { opacity: 0.7; cursor: progress; }
.mq-btn-inner { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 6px; max-width: calc(100cqw - 112px); padding: 0px 10px; }
.mq-btn-label { min-width: 0px; overflow: hidden; text-overflow: ellipsis; animation: mq-in 240ms var(--mq-ease) both; }
.mq-spinner { width: 12px; height: 12px; border-radius: 50%; border-width: 1.5px; border-style: solid; border-color: currentcolor transparent currentcolor currentcolor; border-image: none; animation: 700ms linear 0s infinite normal none running mq-spin; }
.mq-submit-error { flex: 1 1 auto; min-width: 0px; overflow-wrap: anywhere; font-size: 12px; line-height: 16px; color: var(--mq-danger); animation: mq-in 240ms var(--mq-ease) both; }
@keyframes mq-in {
  0% { opacity: 0; transform: translateY(3px); filter: blur(2px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes mq-enter {
  0% { opacity: 0; transform: translateX(24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-enter-back {
  0% { opacity: 0; transform: translateX(-24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-leave {
  100% { opacity: 0; transform: translateX(-24px); }
}
@keyframes mq-leave-back {
  100% { opacity: 0; transform: translateX(24px); }
}
@keyframes mq-draw {
  100% { stroke-dashoffset: 0; }
}
@keyframes mq-pop {
  0% { opacity: 0; transform: scale(0.4); }
  60% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes mq-chip {
  0% { opacity: 0; transform: scale(0.85); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-spin {
  100% { transform: rotate(360deg); }
}
@container (max-width: 420px) {
  .mq-head { padding: 14px 16px 0px; }
  .mq-compact { display: flex; margin-bottom: 8px; }
  .mq-list { gap: min(8px, calc((100cqw - 32px) / (var(--mq-n) * 4))); }
  .mq-step-btn { row-gap: 0px; padding-bottom: 4px; }
  .mq-mark, .mq-step-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .mq-pane { padding: 16px; }
  .mq-foot { padding: 0px 12px; }
  .mq-choices { grid-template-columns: minmax(0px, 1fr); grid-auto-flow: row; }
  .mq-choice { grid-template-columns: minmax(0px, 1fr) auto; column-gap: 10px; padding: 10px 12px; }
  .mq-choice-top { grid-column: 1; }
  .mq-choice-aside { grid-area: 1 / 2; align-self: center; }
  .mq-choice-desc { grid-column: 1 / -1; margin-top: 0px; }
  .mq-radio { order: -1; margin-left: 0px; margin-right: 2px; }
  .mq-review-row { grid-template-columns: minmax(0px, 1fr) auto; row-gap: 0px; }
  .mq-review dt { grid-column: 1; }
  .mq-review dd { grid-area: 2 / 1; }
  .mq-edit { grid-area: 1 / 2 / span 2; align-self: center; margin: 0px; }
}
@media (hover: none) and (pointer: coarse) {
  .mq-input input, .mq-tags-input, .mq-prefix { font-size: 16px; }
  .mq-input, .mq-tags, .mq-input input { height: 40px; }
  .mq-chip { height: 30px; }
  .mq-chip-x { width: 26px; height: 26px; }
  .mq-tags-input { height: 30px; }
  .mq-btn { height: 36px; }
  .mq-foot::before { height: 56px; }
  .mq-edit { height: 34px; padding: 0px 12px; }
  .mq-step-btn { padding-top: 10px; padding-bottom: 8px; margin: -10px -4px -8px; }
}
@media (prefers-reduced-motion: reduce) {
  .mq *, .mq ::before, .mq ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mq { --mq-fill-strong: rgba(255, 255, 255, 0.16); --mq-accent-soft: rgba(77, 141, 255, 0.14); --mq-accent-fill: rgba(77, 141, 255, 0.09); --mq-accent-line: rgba(77, 141, 255, 0.5); --mq-ok-soft: color-mix(in srgb, var(--mq-theme-green, #7dcf9f) 14%, transparent); --mq-chip-hover: rgba(255, 255, 255, 0.8); --mq-white-hover: #232326; --mq-shadow-hover: 0 0 0 0.5px rgba(255, 255, 255, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.4); }
.mq-agent{width:100%;max-width:520px;min-width:0}
.mq-agent .mq-submit-error{overflow-wrap:anywhere}
.mq-toggle{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px}
.mq-toggle button{font:var(--mui-weight-medium) 12px/18px var(--mui-font);border:0;display:flex;align-items:center;gap:6px;color:var(--mui-muted);background:transparent;cursor:pointer;padding:4px;overflow-wrap:anywhere}
.mq-toggle button:hover{color:var(--mui-text)}
.mq-toggle svg{transition:transform 180ms ease}
.mq-toggle [aria-expanded=true] svg{transform:rotate(90deg)}
.mq-choices[data-list],.mq-agent .mq-choices{grid-template-columns:minmax(0,1fr);grid-auto-flow:row}
.mq-agent .mq-choice-title{white-space:normal;overflow-wrap:anywhere}
.mq-agent .mq-choice-top{display:grid;grid-template-columns:minmax(0,1fr) auto auto}
.mq-agent .mq-review-row{align-items:start}
.mq-agent .mq-radio,.mq-agent .mq-check{grid-column:3}
.mq-check{display:grid;place-items:center;width:14px;height:14px;border-radius:4px;margin-left:auto;box-shadow:inset 0 0 0 1px var(--mq-fill-strong)}
.mq-check .mq-draw{color:var(--mq-accent);width:12px;height:12px}
.mq-choices[data-multi] [aria-checked=true]{box-shadow:0 0 0 .5px var(--mq-accent-line)}
[aria-checked=true] .mq-check{box-shadow:inset 0 0 0 1px var(--mq-accent)}
@container(max-width:360px){
 .mq-agent .mq-foot{gap:6px;flex-wrap:wrap;padding-block:6px}
 .mq-agent .mq-foot::before{display:none}
 .mq-agent .mq-submit-error{order:3;flex:1 0 100%}
 .mq-agent .mq-btn-ghost{padding-inline:6px}
 .mq-agent .mq-btn-ghost .mq-glyph{display:none}
 .mq-agent .mq-edit{padding-inline:4px}
}
@media(prefers-reduced-motion:reduce){.mq-toggle svg{transition:none}}
.mq-heading:focus-visible{border-radius:6px}
.mq-agent .mq-choice-top{grid-template-columns:minmax(0,1fr) auto 14px}
.mq-agent .mq-badge{max-width:none;max-inline-size:110px}
.mq-agent .mq-radio,.mq-agent .mq-check{order:0;grid-row:1}
.mq-agent .mq-btn[aria-disabled=true]{cursor:not-allowed}
.mq-agent .mq-btn[data-busy]{cursor:progress}
`;export{Ve as QuestionStepper,Ze as QuestionWizard,Oe as WizardField,Ue as WizardOptions,Be as WizardReview};
