import{r as h,a as Y,u as ee,j as e,M as ie,m as C,C as re,n as ae,A as te}from"./index-8y9aGANs.js";import"./react-DMLTzzU2.js";const oe={title:"System Prompt",templateHeading:"Template",editorAria:"Prompt template editor",variablesHeading:a=>`Variables (${a})`,noVariables:"Type {{name}} in the prompt to add a dynamic variable.",variableInputAria:a=>`Sample value for ${a}`,variablePlaceholder:a=>`Enter ${a}…`,previewHeading:"Resolved Preview",compareDiff:"Compare diff",hideDiff:"Hide diff",diffHeading:(a,m)=>`Changes from ${a} → ${m}`,diffIdentical:"No line differences against previous revision.",varsStat:a=>`${a} ${a===1?"variable":"variables"}`,charsStat:a=>`${a} chars`,tokensStat:a=>`~${a} tokens`},se=[],ne=[];function F(a){return new Map(a.map(({name:m,value:o})=>[m,o]))}const $=/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g,_=["blue","purple","green","amber"],B=[.22,1,.36,1];function pe(a){const m=new Set,o=[];$.lastIndex=0;let p;for(;(p=$.exec(a))!==null;){const s=p[1];m.has(s)||(m.add(s),o.push(s))}return o}function le(a){if(!a)return 0;let m=0,o=0;for(const p of a){const s=p.codePointAt(0)??0;s>=19968&&s<=40959?m+=1:o+=1}return Math.max(1,Math.round(m*1.4+o/3.8))}function ue(a,m){if(a===m)return[];const o=a.split(`
`),p=m.split(`
`),s=o.length,l=p.length;if(s*l>25e4||s+l>4e3){let r=0;for(;r<s&&r<l&&o[r]===p[r];)r++;let t=0;for(;t<Math.min(s,l)-r&&o[s-t-1]===p[l-t-1];)t++;return[...o.slice(r,s-t).map(y=>({type:"del",text:y})),...p.slice(r,l-t).map(y=>({type:"add",text:y}))]}const w=Array.from({length:s+1},()=>Array(l+1).fill(0));for(let r=s-1;r>=0;r--)for(let t=l-1;t>=0;t--)w[r][t]=o[r]===p[t]?1+w[r+1][t+1]:Math.max(w[r+1][t],w[r][t+1]);const v=[];let x=0,f=0;for(;x<s&&f<l;)o[x]===p[f]?(v.push({type:"ctx",text:o[x]}),x++,f++):w[x+1][f]>=w[x][f+1]?(v.push({type:"del",text:o[x]}),x++):(v.push({type:"add",text:p[f]}),f++);for(;x<s;)v.push({type:"del",text:o[x++]});for(;f<l;)v.push({type:"add",text:p[f++]});return v}function xe({title:a,value:m,defaultValue:o="",variables:p=se,version:s,versions:l=ne,defaultDiffOpen:w=!1,onChange:v,onVariablesChange:x,labels:f}){var L;const r=h.useMemo(()=>Y(oe,f),[f]),t=ee(),y=h.useId(),[P,U]=h.useState(o),u=m??P,[z,T]=h.useState(()=>F(p)),[j,Z]=h.useState(w),[E,H]=h.useState(null);h.useEffect(()=>{T(F(p))},[p]);const k=h.useMemo(()=>pe(u),[u]),M=h.useMemo(()=>{const i=new Map;return k.forEach((n,c)=>{i.set(n,_[c%_.length])}),i},[k]),W=i=>{m===void 0&&U(i),v==null||v(i)},q=(i,n)=>{const c=new Map(z).set(i,n);T(c),x==null||x(k.map(d=>({name:d,value:c.get(d)??""})))},G=h.useMemo(()=>{const i=[];let n=0,c=0;$.lastIndex=0;let d;for(;(d=$.exec(u))!==null;){d.index>n&&i.push(u.slice(n,d.index));const g=d[0],b=d[1],V=M.get(b)??"blue",S=E===b;i.push(e.jsx("mark",{className:`mui-pe-tok tone-${V} ${S?"is-focus":""}`,children:g},c++)),n=d.index+g.length}return n<u.length&&i.push(u.slice(n)),(u.endsWith(`
`)||u.length===0)&&i.push(`
`),i},[u,M,E]),A=h.useMemo(()=>{const i=[],n=[];let c=0,d=0;$.lastIndex=0;let g;for(;(g=$.exec(u))!==null;){if(g.index>c){const R=u.slice(c,g.index);i.push(R),n.push(R)}const b=g[1],V=M.get(b)??"blue",S=z.get(b),O=typeof S=="string"&&S.trim()?S:`{{${b}}}`,X=E===b;i.push(e.jsx("span",{className:`mui-pe-pill tone-${V} ${X?"is-focus":""}`,children:O},d++)),n.push(O),c=g.index+g[0].length}if(c<u.length){const b=u.slice(c);i.push(b),n.push(b)}return{nodes:i,plain:n.join("")}},[u,M,z,E]),I=s??((L=l[l.length-1])==null?void 0:L.version)??"",N=l.length>=2?l[l.length-2]:l[0],D=h.useMemo(()=>j&&N?ue(N.content,u):[],[j,N,u]),J=D.some(i=>i.type!=="ctx"),K=A.plain.length,Q=le(A.plain);return e.jsx(ie,{reducedMotion:"user",children:e.jsxs(C.div,{className:"mui-anim mui-pe",initial:t?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:t?0:.22,ease:B},children:[e.jsx(re,{name:"PromptEditor",css:de}),e.jsxs("div",{className:"mui-pe-head",children:[e.jsx("span",{className:"mui-pe-title",children:a??r.title}),I&&e.jsx("span",{className:"mui-pe-ver",children:I}),e.jsx("span",{className:"mui-pe-spacer"}),N&&e.jsxs("button",{type:"button",className:`mui-pe-diff-btn ${j?"active":""}`,"aria-expanded":j,onClick:()=>Z(i=>!i),children:[e.jsx("span",{children:j?r.hideDiff:r.compareDiff}),e.jsx(ae,{size:13,className:`mui-pe-chev ${j?"open":""}`})]})]}),e.jsx(te,{initial:!1,children:j&&N&&e.jsx(C.div,{initial:t?{opacity:0}:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:t?{opacity:0}:{height:0,opacity:0},transition:{duration:t?0:.22,ease:B},style:{overflow:"hidden"},children:e.jsxs("div",{className:"mui-pe-diff",children:[e.jsx("div",{className:"mui-pe-diff-title",children:r.diffHeading(N.version,I)}),J?e.jsx("div",{className:"mui-pe-diff-lines",children:D.map((i,n)=>e.jsxs("div",{className:`mui-pe-diff-row ${i.type}`,children:[e.jsx("span",{className:"mui-pe-diff-sign","aria-hidden":"true",children:i.type==="add"?"+":i.type==="del"?"−":" "}),e.jsx("span",{className:"mui-pe-diff-text",children:i.text||" "})]},n))}):e.jsx("div",{className:"mui-pe-diff-empty",children:r.diffIdentical})]})},"pe-diff")}),e.jsxs("div",{className:"mui-pe-grid",children:[e.jsxs("div",{className:"mui-pe-main",children:[e.jsx("div",{className:"mui-pe-subhead",children:e.jsx("label",{htmlFor:`${y}-editor`,className:"mui-pe-micro",children:r.templateHeading})}),e.jsx("div",{className:"mui-pe-editor-scroll",children:e.jsxs("div",{className:"mui-pe-overlay-stack",children:[e.jsx("div",{className:"mui-pe-backdrop","aria-hidden":"true",children:G}),e.jsx("textarea",{id:`${y}-editor`,name:"prompt-template",value:u,"aria-label":r.editorAria,spellCheck:!1,className:"mui-pe-textarea",onChange:i=>W(i.target.value)})]})}),e.jsxs("div",{className:"mui-pe-preview-wrap",children:[e.jsx("div",{className:"mui-pe-micro",children:r.previewHeading}),e.jsx("div",{className:"mui-pe-preview",children:A.nodes})]})]}),e.jsxs("aside",{className:"mui-pe-vars","aria-label":r.variablesHeading(k.length),children:[e.jsx("div",{className:"mui-pe-micro",children:r.variablesHeading(k.length)}),k.length===0?e.jsx("p",{className:"mui-pe-vars-empty",children:r.noVariables}):e.jsx("div",{className:"mui-pe-var-list",children:k.map(i=>{const n=M.get(i)??"blue",c=`${y}-var-${i}`;return e.jsxs("div",{className:"mui-pe-var-item",children:[e.jsx("label",{htmlFor:c,className:`mui-pe-var-tag tone-${n}`,children:`{{${i}}}`}),e.jsx("input",{id:c,name:`var-${i}`,type:"text",value:z.get(i)??"",placeholder:r.variablePlaceholder(i),"aria-label":r.variableInputAria(i),className:"mui-pe-var-input",onFocus:()=>H(i),onBlur:()=>H(d=>d===i?null:d),onChange:d=>q(i,d.target.value)})]},i)})})]})]}),e.jsxs("div",{className:"mui-pe-foot",children:[e.jsx("span",{children:r.varsStat(k.length)}),e.jsx("span",{className:"mui-pe-dot","aria-hidden":"true",children:"·"}),e.jsx("span",{children:r.charsStat(K)}),e.jsx("span",{className:"mui-pe-dot","aria-hidden":"true",children:"·"}),e.jsx("span",{className:"mui-pe-tokens",children:r.tokensStat(Q)})]})]})})}const de=`
.mui-pe,.mui-pe *{box-sizing:border-box}
.mui-pe{
  --mui-pe-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-pe{--mui-pe-amber-text:var(--mui-amber)}

.mui-pe-head{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:8px;
  min-height:44px;
  padding:6px 14px;
  border-bottom:1px solid var(--mui-border);
}
.mui-pe-title{font-size:13.5px;font-weight:600;color:var(--mui-text)}
.mui-pe-ver{
  padding:1.5px 7px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-text);
  font:600 11px/1.35 var(--mui-mono);
}
.mui-pe-spacer{flex:1}

.mui-pe-diff-btn{
  display:inline-flex;
  white-space:nowrap;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-muted);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color .15s ease-out,border-color .15s ease-out,color .15s ease-out;
}
.mui-pe-diff-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-pe-diff-btn.active{
  background:var(--mui-blue-soft);
  border-color:color-mix(in srgb,var(--mui-blue) 35%,var(--mui-border));
  color:var(--mui-blue);
}
.mui-pe-chev{transition:transform .18s ease-out}
.mui-pe-chev.open{transform:rotate(180deg)}

/* Inline version diff */
.mui-pe-diff{
  padding:10px 14px 12px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-pe-diff-title{
  font-size:11px;
  font-weight:600;
  letter-spacing:.04em;
  text-transform:uppercase;
  color:var(--mui-muted);
  margin-bottom:7px;
}
.mui-pe-diff-empty{font-size:12.5px;color:var(--mui-muted)}
.mui-pe-diff-lines{
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-bg);
  overflow:hidden;
  font:12px/1.6 var(--mui-mono);
}
.mui-pe-diff-row{
  display:flex;
  padding:2px 10px;
}
.mui-pe-diff-row.add{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-pe-diff-row.del{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-pe-diff-row.ctx{color:var(--mui-muted)}
.mui-pe-diff-sign{
  flex:none;
  width:16px;
  user-select:none;
  font-weight:700;
}
.mui-pe-diff-text{
  flex:1;
  min-width:0;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}

.mui-pe-grid{
  display:grid;
  grid-template-columns:minmax(0,1.45fr) minmax(185px,1fr);
}
.mui-pe-main{
  display:flex;
  flex-direction:column;
  min-width:0;
  border-right:1px solid var(--mui-border);
}
.mui-pe-subhead{padding:10px 14px 4px}
.mui-pe-micro{
  display:block;
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

/* Synchronized grid overlay editor: zero horizontal glyph drift */
.mui-pe-editor-scroll{
  margin:2px 14px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-bg);
  max-height:156px;
  overflow-y:auto;
  transition:border-color .15s ease-out,box-shadow .15s ease-out;
}
.mui-pe-editor-scroll:focus-within{
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-pe-overlay-stack{
  display:grid;
  min-height:94px;
}
.mui-pe-backdrop,
.mui-pe-textarea{
  grid-area:1 / 1;
  width:100%;
  min-height:94px;
  margin:0;
  padding:10px 12px;
  border:0;
  font:12.5px/1.68 var(--mui-mono);
  letter-spacing:0;
  word-spacing:0;
  tab-size:2;
  white-space:pre-wrap;
  overflow-wrap:break-word;
  word-break:break-word;
}
.mui-pe-backdrop{
  color:var(--mui-text);
  pointer-events:none;
}
.mui-pe-textarea{
  background:transparent;
  color:transparent;
  caret-color:var(--mui-text);
  resize:none;
  overflow:hidden;
  field-sizing:content;
}
.mui-pe-textarea:focus{outline:none}
.mui-pe-textarea::selection{
  background:rgba(47,124,246,.22);
  color:transparent;
}

/* Zero-horizontal-padding inline capsule so character offsets stay 1:1 with caret */
.mui-pe-tok{
  padding:1.5px 0;
  border-radius:4px;
  font:inherit;
}
.mui-pe-tok.tone-blue{
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 32%,transparent);
}
.mui-pe-tok.tone-purple{
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-purple) 32%,transparent);
}
.mui-pe-tok.tone-green{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-green) 32%,transparent);
}
.mui-pe-tok.tone-amber{
  background:var(--mui-amber-soft);
  color:var(--mui-pe-amber-text);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-amber) 38%,transparent);
}
.mui-pe-tok.is-focus{
  box-shadow:inset 0 0 0 1.5px currentColor;
}

/* Live resolved preview */
.mui-pe-preview-wrap{
  padding:10px 14px 12px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  flex:1;
}
.mui-pe-preview{
  margin-top:6px;
  font-size:13px;
  line-height:1.65;
  color:var(--mui-text);
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}
.mui-pe-pill{
  display:inline;
  padding:1px 6px;
  border-radius:5px;
  font-size:12.5px;
  font-weight:550;
  transition:box-shadow .15s ease-out;
}
.mui-pe-pill.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pe-pill.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pe-pill.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pe-pill.tone-amber{background:var(--mui-amber-soft);color:var(--mui-pe-amber-text)}
.mui-pe-pill.is-focus{box-shadow:0 0 0 1.5px currentColor}

/* Variables sidebar */
.mui-pe-vars{
  padding:10px 13px 12px;
  background:var(--mui-surface);
  display:flex;
  flex-direction:column;
  gap:8px;
}
.mui-pe-vars-empty{
  margin:4px 0 0;
  font-size:12px;
  line-height:1.5;
  color:var(--mui-muted);
}
.mui-pe-var-list{
  display:flex;
  flex-direction:column;
  gap:9px;
}
.mui-pe-var-item{
  display:flex;
  flex-direction:column;
  gap:4px;
}
.mui-pe-var-tag{
  align-self:flex-start;
  padding:1.5px 7px;
  border-radius:99px;
  font:600 11px/1.35 var(--mui-mono);
  cursor:pointer;
}
.mui-pe-var-tag.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pe-var-tag.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pe-var-tag.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pe-var-tag.tone-amber{background:var(--mui-amber-soft);color:var(--mui-pe-amber-text)}

.mui-pe-var-input{
  width:100%;
  height:29px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color .15s ease-out,box-shadow .15s ease-out;
}
.mui-pe-var-input::placeholder{color:var(--mui-faint)}
.mui-pe-var-input:focus-visible{
  outline:none;
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}

.mui-pe-foot{
  display:flex;
  align-items:center;
  gap:7px;
  padding:8px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-panel);
  font:11.5px/1.3 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-pe-dot{color:var(--mui-faint)}
.mui-pe-tokens{margin-left:auto;font-weight:600;color:var(--mui-text)}

.mui-pe-diff-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@media (max-width:560px){
  .mui-pe-grid{grid-template-columns:1fr}
  .mui-pe-main{border-right:0;border-bottom:1px solid var(--mui-border)}
}
@media (prefers-reduced-motion: reduce){
  .mui-pe-chev{transition:none}
}
`;export{xe as PromptEditor};
