import{r as N,a as ye,u as $e,j as i,M as ke,m as D,b as Me,C as je,A as ue,H as Ne,l as Ie}from"./index-DwnWy8i6.js";import"./react-DMLTzzU2.js";const Ae={title:"Plan workbench",progress:(n,O)=>`${n} / ${O} merged`,progressAria:(n,O)=>`${n} of ${O} items merged`,statusQueued:"Queued",statusRunning:"Running",statusVerifying:"Verifying",statusReview:"In review",statusMerged:"Merged",statusDiscarded:"Discarded",statusFailed:"Failed",verify:"Verify",review:"Review",merge:"Merge",discard:"Discard",retry:"Retry",pauseDispatch:"Pause dispatch",resumeDispatch:"Resume dispatch",dispatchPausedNote:"Dispatch paused — queued items will not start.",blockedBy:n=>`Waiting for ${n}`,dependsOnAria:n=>`Depends on ${n}`,conflictsHeading:n=>`Conflicts (${n})`,conflictFileAria:n=>`Conflicting file ${n}`,empty:"No work items yet.",actionAria:(n,O)=>`${n}: ${O}`,statusAnnouncement:(n,O)=>`${n} is now ${O}`},F=Me.ease.out,pe=22,G=20,Se=34,J=10,Re=9,Oe=14,Q=6,de=2.75,ce=2.5;function Ce({items:n,onVerify:O,onReview:le,onMerge:me,onDiscard:L,onRetry:fe,dispatchPaused:X=!1,onToggleDispatch:K,labels:Z}){const a=N.useMemo(()=>ye(Ae,Z),[Z]),A=$e(),W=N.useRef(null),P=N.useRef(new Map),[ge,ee]=N.useState([]),[we,ie]=N.useState([]),[xe,he]=N.useState(""),te=N.useRef(new Map),C=N.useMemo(()=>new Map(n.map(e=>[e.id,e])),[n]),V=e=>({queued:a.statusQueued,running:a.statusRunning,verifying:a.statusVerifying,review:a.statusReview,merged:a.statusMerged,discarded:a.statusDiscarded,failed:a.statusFailed})[e],ne=N.useMemo(()=>{const e=new Map(n.map((h,b)=>[h.id,b])),r=new Map,s=new Map;for(const h of n){const b=new Set,S=[];for(const I of h.dependsOn??[])if(I!==h.id&&C.has(I)&&!b.has(I)){b.add(I),S.push(I);const k=s.get(I)??[];k.push(h.id),s.set(I,k)}S.length>0&&r.set(h.id,S)}const m=[],v=new Map;for(let h=0;h<n.length;h++){const b=n[h],S=s.get(b.id);if(!S||S.length===0)continue;const k=r.has(b.id)?h*2+1:h*2;let t=k,y=k;for(const g of S){const M=e.get(g);if(M===void 0)continue;const o=M*2;o<t&&(t=o),o>y&&(y=o)}let u=-1;for(let g=0;g<m.length;g++)if(m[g]<t){u=g,m[g]=y;break}u<0&&(u=m.length,m.push(y)),v.set(b.id,u)}const l=m.length,$=l>5?7:Re,Y=l>0?J+(l-1)*$+Oe:0;return{inDepsById:r,outTargetsById:s,laneBySource:v,laneStep:$,gw:Y}},[n,C]),{gw:H}=ne,ve=e=>{switch(e){case"merged":return"met";case"running":return"running";case"verifying":return"verifying";case"review":return"review";case"failed":return"failed";default:return"pending"}},ae=()=>{if(!W.current||H===0){ee(t=>t.length===0?t:[]),ie(t=>t.length===0?t:[]);return}const{inDepsById:e,outTargetsById:r,laneBySource:s,laneStep:m}=ne,v=H+.5,l=new Map,$=new Map,Y=new Map,h=new Map,b=[];for(const t of n){const y=P.current.get(t.id);if(!y)continue;const u=e.get(t.id),g=r.get(t.id),M=!!(u&&u.length>0),o=!!(g&&g.length>0);if(!M&&!o)continue;const c=Math.round(y.offsetTop),w=Math.round(y.offsetHeight),x=M&&o;if(M&&u){const f=c+(x?G:pe),p=u.every(d=>{var j;return((j=C.get(d))==null?void 0:j.status)==="merged"})?"met":"pending";l.set(t.id,f),Y.set(t.id,p),b.push({key:`in-${t.id}`,cx:v,cy:f,tone:p})}if(o){const f=x?Math.max(G+12,Math.min(Se,Math.max(G+12,w-14))):pe,E=c+f,p=ve(t.status);$.set(t.id,E),h.set(t.id,p),b.push({key:`out-${t.id}`,cx:v,cy:E,tone:p})}}const S=t=>t==="pending"?v-ce:v-de+.5,I=new Map;for(const[t,y]of e.entries()){const u=l.get(t),g=Y.get(t);if(u===void 0||!g)continue;const M=S(g),o=y.map(c=>{const w=$.get(c),x=s.get(c);if(w===void 0||x===void 0||w===u)return null;const f=J+x*m,E=Math.max(2,Math.min(Q,Math.floor(Math.abs(u-w)/2),Math.floor((M-f)/2)));return{depId:c,lx:f,rIn:E,elbowEndX:f+E}}).filter(c=>c!==null).sort((c,w)=>c.elbowEndX-w.elbowEndX);for(let c=0;c<o.length;c++){const w=o[c],x=o[c+1],f=x?Math.max(w.elbowEndX,x.elbowEndX):M;I.set(`${w.depId}>${t}`,{rIn:w.rIn,stopX:f,ty:u})}}const k=[];for(const t of n){const y=r.get(t.id),u=$.get(t.id),g=h.get(t.id),M=s.get(t.id);if(!y||u===void 0||!g||M===void 0)continue;const o=J+M*m,c=S(g),w=t.status==="merged",x=[],f=[];for(const p of y){const d=I.get(`${t.id}>${p}`);d&&(d.ty>u?x.push({tId:p,spec:d}):d.ty<u&&f.push({tId:p,spec:d}))}x.sort((p,d)=>p.spec.ty-d.spec.ty),f.sort((p,d)=>d.spec.ty-p.spec.ty);let E=!1;if(x.length>0){const p=x[x.length-1],d=Math.max(2,Math.min(Q,Math.floor((p.spec.ty-u)/2),Math.floor((c-o)/2))),j=p.spec.rIn;k.push({key:`${t.id}>down-trunk`,d:`M ${c} ${u} H ${o+d} A ${d} ${d} 0 0 0 ${o} ${u+d} V ${p.spec.ty-j} A ${j} ${j} 0 0 0 ${o+j} ${p.spec.ty} H ${p.spec.stopX}`,met:w}),E=!0;for(let z=0;z<x.length-1;z++){const T=x[z],R=T.spec.rIn;k.push({key:`${t.id}>${T.tId}`,d:`M ${o} ${T.spec.ty-R} A ${R} ${R} 0 0 0 ${o+R} ${T.spec.ty} H ${T.spec.stopX}`,met:w})}}if(f.length>0){const p=f[f.length-1],d=Math.max(2,Math.min(Q,Math.floor((u-p.spec.ty)/2),Math.floor((c-o)/2))),j=p.spec.rIn,z=E?`M ${o+d} ${u}`:`M ${c} ${u} H ${o+d}`;k.push({key:`${t.id}>up-trunk`,d:`${z} A ${d} ${d} 0 0 1 ${o} ${u-d} V ${p.spec.ty+j} A ${j} ${j} 0 0 1 ${o+j} ${p.spec.ty} H ${p.spec.stopX}`,met:w});for(let T=0;T<f.length-1;T++){const R=f[T],U=R.spec.rIn;k.push({key:`${t.id}>${R.tId}`,d:`M ${o} ${R.spec.ty+U} A ${U} ${U} 0 0 1 ${o+U} ${R.spec.ty} H ${R.spec.stopX}`,met:w})}}}ee(t=>JSON.stringify(t)===JSON.stringify(k)?t:k),ie(t=>JSON.stringify(t)===JSON.stringify(b)?t:b)};N.useLayoutEffect(ae),N.useEffect(()=>{const e=W.current;if(!e||typeof ResizeObserver>"u")return;const r=new ResizeObserver(()=>ae());r.observe(e);for(const s of P.current.values())r.observe(s);return()=>r.disconnect()},[n,H]),N.useEffect(()=>{const e=te.current,r=[];for(const s of n){const m=e.get(s.id);m&&m!==s.status&&r.push(s)}if(te.current=new Map(n.map(s=>[s.id,s.status])),r.length){const s=r[r.length-1];he(a.statusAnnouncement(s.title,V(s.status)))}},[n]);const _=n.filter(e=>e.status!=="discarded"),q=_.filter(e=>e.status==="merged").length,se=_.length?Math.round(q/_.length*100):0,re=e=>n.filter(r=>r.status===e).length,oe=e=>(e.dependsOn??[]).filter(r=>{var s;return((s=C.get(r))==null?void 0:s.status)!=="merged"}),B=(e,r,s,m,v=!1)=>m?i.jsx("button",{type:"button",className:`mui-pw-btn${s==="merge"||s==="retry"?" primary":""}${s==="discard"?" danger":""}`,disabled:v,"aria-label":a.actionAria(e,r.title),onClick:()=>m(r.id),children:e},s):null,be=e=>{const r=oe(e).length>0;switch(e.status){case"queued":return[B(a.discard,e,"discard",L)];case"running":return[B(a.verify,e,"verify",O),B(a.discard,e,"discard",L)];case"verifying":return[B(a.review,e,"review",le),B(a.discard,e,"discard",L)];case"review":return[B(a.merge,e,"merge",me,r),B(a.discard,e,"discard",L)];case"failed":return[B(a.retry,e,"retry",fe),B(a.discard,e,"discard",L)];default:return[]}};return i.jsx(ke,{reducedMotion:"user",children:i.jsxs(D.div,{className:"mui-anim mui-pw",initial:A?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:A?0:.22,ease:F},children:[i.jsx(je,{name:"PlanWorkbench",css:Be}),i.jsx("span",{className:"mui-pw-sr",role:"status","aria-live":"polite",children:xe}),i.jsxs("div",{className:"mui-pw-head",children:[i.jsxs("div",{className:"mui-pw-head-top",children:[i.jsx("span",{className:"mui-pw-title",children:a.title}),i.jsx("span",{className:"mui-pw-count",children:a.progress(q,_.length)}),K&&i.jsxs("button",{type:"button",role:"switch","aria-checked":X,className:`mui-pw-switch${X?" on":""}`,onClick:()=>K(!X),children:[i.jsx("span",{className:"mui-pw-track","aria-hidden":"true",children:i.jsx("span",{className:"mui-pw-thumb"})}),i.jsx("span",{children:X?a.resumeDispatch:a.pauseDispatch})]})]}),i.jsx("div",{className:"mui-pw-bar",role:"progressbar","aria-label":a.title,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":se,"aria-valuetext":a.progressAria(q,_.length),children:i.jsx(D.span,{className:"mui-pw-fill",initial:!1,animate:{scaleX:se/100},transition:{duration:A?0:.3,ease:F}})}),i.jsx("div",{className:"mui-pw-chips","aria-hidden":"true",children:["running","verifying","review","failed"].map(e=>re(e)>0&&i.jsxs("span",{className:`mui-pw-mini ${e}`,children:[i.jsx("i",{className:"mui-pw-dot"}),re(e)," ",V(e)]},e))}),i.jsx(ue,{initial:!1,children:X&&i.jsx(D.p,{className:"mui-pw-paused",initial:A?!1:{opacity:0,height:0},animate:{opacity:1,height:"auto"},exit:{opacity:0,height:0},transition:{duration:A?0:.18,ease:F},children:a.dispatchPausedNote},"paused")})]}),n.length===0?i.jsx("p",{className:"mui-pw-empty",children:a.empty}):i.jsxs("ul",{className:"mui-pw-list",ref:W,style:{paddingLeft:H||15},children:[H>0&&i.jsxs("svg",{className:"mui-pw-lines",width:H,height:"100%","aria-hidden":"true",focusable:"false",children:[ge.map(e=>i.jsx("path",{className:e.met?"met":"pending",d:e.d},e.key)),we.map(e=>i.jsx("circle",{className:`mui-pw-node ${e.tone}`,cx:e.cx,cy:e.cy,r:e.tone==="pending"?ce:de},e.key))]}),i.jsx(ue,{initial:!1,children:n.map(e=>{const r=oe(e),s=(e.status==="queued"||e.status==="review")&&r.length>0,m=be(e).filter(Boolean),v=(e.dependsOn??[]).map(l=>{var $;return(($=C.get(l))==null?void 0:$.title)??l}).filter(Boolean).join(", ");return i.jsxs(D.li,{layout:A?!1:"position",ref:l=>{l?P.current.set(e.id,l):P.current.delete(e.id)},className:`mui-pw-card s-${e.status}${s?" is-blocked":""}`,initial:A?!1:{opacity:0,y:6},animate:{opacity:e.status==="discarded"?.6:1,y:0},exit:{opacity:0},transition:{duration:A?0:.2,ease:F},"aria-label":`${e.title}: ${V(e.status)}`,children:[i.jsxs("div",{className:"mui-pw-row",children:[i.jsxs("div",{className:"mui-pw-main",children:[i.jsx("span",{className:"mui-pw-name",children:e.title}),i.jsxs("span",{className:"mui-pw-meta",children:[e.executor&&i.jsx("span",{className:"mui-pw-exec",children:e.executor}),v&&i.jsxs("span",{className:"mui-pw-dep","aria-label":a.dependsOnAria(v),children:[i.jsx("svg",{"aria-hidden":"true",viewBox:"0 0 12 12",width:"12",height:"12",fill:"none",stroke:"currentColor",strokeWidth:"1.3",strokeLinecap:"round",strokeLinejoin:"round",children:i.jsx("path",{d:"M2 2v5h8m-3-3 3 3-3 3"})}),v]})]})]}),i.jsxs(D.span,{className:`mui-pw-pill ${e.status}`,initial:A?!1:{opacity:0,scale:.9},animate:{opacity:1,scale:1},transition:{duration:A?0:.18,ease:F},children:[i.jsx("i",{className:"mui-pw-dot","aria-hidden":"true"}),V(e.status)]},e.status)]}),s&&i.jsx("p",{className:"mui-pw-note",children:a.blockedBy(r.map(l=>{var $;return(($=C.get(l))==null?void 0:$.title)??l}).join(", "))}),e.verifyCommand&&(e.status==="verifying"||e.status==="review"||e.status==="failed")&&i.jsxs("div",{className:"mui-pw-cmd",children:[i.jsx(Ne,{size:12}),i.jsx("code",{children:e.verifyCommand})]}),e.conflictFiles&&e.conflictFiles.length>0&&e.status!=="merged"&&e.status!=="discarded"&&i.jsxs("details",{className:"mui-pw-conflicts",open:e.conflictFiles.length<=2,children:[i.jsx("summary",{className:"mui-pw-micro",children:a.conflictsHeading(e.conflictFiles.length)}),i.jsx("ul",{className:"mui-pw-files",children:e.conflictFiles.map(l=>i.jsxs("li",{className:"mui-pw-file","aria-label":a.conflictFileAria(l),children:[i.jsx(Ie,{size:11}),i.jsx("span",{children:l})]},l))})]}),m.length>0&&i.jsx("div",{className:"mui-pw-actions",children:m})]},e.id)})})]})]})})}const Be=`
.mui-pw,.mui-pw *{box-sizing:border-box}
.mui-pw{
  container:mui-pw / inline-size;
  --mui-pw-amber-text:var(--mui-amber);
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-pw{--mui-pw-amber-text:var(--mui-amber)}
.mui-pw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-pw-head{padding:12px 15px;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-pw-head-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mui-pw-title{font-weight:600}
.mui-pw-count{font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-pw-switch{
  margin-left:auto;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 4px 0 2px;
  border:0;background:transparent;color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;border-radius:8px;
}
.mui-pw-track{width:30px;height:18px;border-radius:99px;background:var(--mui-border-strong);padding:2px;display:inline-flex;transition:background var(--mui-dur-fast)}
.mui-pw-thumb{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:var(--mui-shadow-sm);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-pw-switch.on .mui-pw-track{background:var(--mui-amber)}
.mui-pw-switch.on .mui-pw-thumb{transform:translateX(12px)}
.mui-pw-bar{margin-top:10px;height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-pw-fill{display:block;width:100%;height:100%;border-radius:99px;background:var(--mui-green);transform-origin:left center}
.mui-pw-chips{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;min-height:0}
.mui-pw-chips:empty{display:none}
.mui-pw-mini{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mui-muted);font-weight:500}
.mui-pw-paused{margin:8px 0 0;padding:6px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);font-size:12px;font-weight:500;overflow:hidden}

.mui-pw-dot{width:6px;height:6px;border-radius:50%;display:inline-block;background:var(--mui-faint);flex:none}
.running .mui-pw-dot{background:var(--mui-blue);animation:mui-pw-pulse 1.6s ease-in-out infinite}
.verifying .mui-pw-dot{background:var(--mui-purple);animation:mui-pw-pulse 1.6s ease-in-out infinite}
.review .mui-pw-dot{background:var(--mui-amber)}
.merged .mui-pw-dot{background:var(--mui-green)}
.failed .mui-pw-dot{background:var(--mui-red)}
@keyframes mui-pw-pulse{0%,100%{opacity:1}50%{opacity:.35}}

.mui-pw-list{position:relative;list-style:none;margin:0;padding:14px 15px 14px 15px;display:flex;flex-direction:column;gap:10px}
.mui-pw-lines{position:absolute;left:0;top:0;z-index:2;height:100%;overflow:visible;pointer-events:none}
.mui-pw-lines path{fill:none;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:round}
.mui-pw-lines path.pending{stroke:var(--mui-border-strong)}
.mui-pw-lines path.met{stroke:var(--mui-rail)}
.mui-pw-node.pending{fill:var(--mui-panel);stroke:var(--mui-border-strong);stroke-width:1.5}
.mui-pw-node.met{fill:var(--mui-green)}
.mui-pw-node.running{fill:var(--mui-blue)}
.mui-pw-node.verifying{fill:var(--mui-purple)}
.mui-pw-node.review{fill:var(--mui-amber)}
.mui-pw-node.failed{fill:var(--mui-red)}

.mui-pw-card{
  position:relative;padding:11px 12px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
}
.mui-pw-card.s-review{border-color:color-mix(in srgb,var(--mui-amber) 45%,var(--mui-border))}
.mui-pw-card.s-failed{border-color:color-mix(in srgb,var(--mui-red) 40%,var(--mui-border))}
.mui-pw-card.s-merged{background:var(--mui-surface)}
.mui-pw-card.s-discarded .mui-pw-name{text-decoration:line-through;color:var(--mui-muted)}
.mui-pw-card.is-blocked{border-style:dashed}
.mui-pw-row{display:flex;align-items:flex-start;gap:10px;min-height:20px}
.mui-pw-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-pw-name{font-weight:600;overflow-wrap:anywhere}
.mui-pw-dep svg{vertical-align:-1px;margin-right:3px}
.mui-pw-meta{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--mui-muted)}
.mui-pw-exec{font-family:var(--mui-mono);font-size:11.5px}
.mui-pw-pill{
  flex:none;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:99px;
  font-size:11px;font-weight:600;background:var(--mui-surface-2);color:var(--mui-muted);
}
.mui-pw-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pw-pill.verifying{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pw-pill.review{background:var(--mui-amber-soft);color:var(--mui-pw-amber-text)}
.mui-pw-pill.merged{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pw-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-pw-note{margin:6px 0 0;font-size:12px;color:var(--mui-muted)}
.mui-pw-cmd{
  display:flex;align-items:center;gap:6px;min-width:0;margin-top:8px;padding:5px 8px;border-radius:8px;
  background:var(--mui-surface);color:var(--mui-muted);
}
.mui-pw-cmd svg{flex:none}
.mui-pw-cmd code{min-width:0;font:12px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-conflicts{margin-top:6px}
.mui-pw-conflicts summary{cursor:pointer;line-height:28px;border-radius:4px}
.mui-pw-conflicts summary:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-pw-micro{font-size:12px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--mui-muted)}
.mui-pw-files{list-style:none;margin:5px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.mui-pw-file{
  display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 7px;border-radius:6px;
  background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);
  border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font:11.5px/1.4 var(--mui-mono);
}
.mui-pw-file svg{flex:none}
.mui-pw-file span{overflow-wrap:anywhere}
.mui-pw-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.mui-pw-btn{
  height:28px;padding:0 11px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);
  color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;transition:background var(--mui-dur-fast),opacity var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-pw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-pw-btn:active:not(:disabled){transform:scale(.97)}
.mui-pw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-pw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-pw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}
.mui-pw-btn.danger{color:var(--mui-red)}
.mui-pw-empty{margin:0;padding:22px 15px;text-align:center;color:var(--mui-muted)}

.mui-pw-btn:focus-visible,.mui-pw-switch:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@container mui-pw (max-width:420px){
  .mui-pw-row{flex-direction:column;gap:6px}
  .mui-pw-main{width:100%;gap:3px}
  .mui-pw-meta,.mui-pw-note{overflow-wrap:anywhere}
  .mui-pw-card{padding-inline:10px}
  .mui-pw-actions{flex-wrap:wrap}
}
@media (prefers-reduced-motion: reduce){
  .mui-pw-btn:active:not(:disabled){transform:none}
  .mui-pw-dot{animation:none!important}
}
`;export{Ce as PlanWorkbench};
