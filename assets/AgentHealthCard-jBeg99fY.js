import{r as l,a as q,u as O,j as e,M as U,m as f,b as X,C as _,A as C,o as K}from"./index-DAYXtmRh.js";import{u as V}from"./use-motion-value-CEAAlBMm.js";import{a as G}from"./index-C0YqtivJ.js";import"./react-DMLTzzU2.js";const J={defaultName:"Mauvi Primary Agent",levelHealthy:"Healthy",levelDegraded:"Degraded",levelCritical:"Critical",runSuccess:"Succeeded",runFailed:"Failed",runRetry:"Succeeded on retry",legendSuccess:"Success",legendRetry:"Retried",legendFailed:"Failed",metricSuccessRate:"Success rate",metricAvgResponse:"Avg response",metricErrorRate:"Error rate",recentRunsHeading:a=>`Last ${a} ${a===1?"run":"runs"}`,recentRunsAria:a=>`Last ${a} run records`,emptyRuns:"No run records yet",runFallbackLabel:a=>`Run #${a}`,runBarAria:(a,c,o)=>`${a} ${c}${o?`, ${o}`:""}`,recentErrorsHeading:"Recent errors"},x=X.ease.out,H=a=>Number.isFinite(a)?Math.min(100,Math.max(0,a)):0;function Q(a,c){return a>=95&&c<2?"healthy":a>=85&&c<8?"degraded":"critical"}function B(a,c){const o=V(a),h=l.useRef(null),u=l.useRef(`${a.toFixed(1)}%`);return l.useEffect(()=>{const d=j=>{h.current&&(h.current.textContent=`${j.toFixed(1)}%`)};return d(o.get()),o.on("change",d)},[o]),l.useEffect(()=>{if(c){o.jump(a);return}const d=G(o,a,{duration:.45,ease:x});return()=>d.stop()},[a,c,o]),{ref:h,initial:u.current}}function re({name:a,successRate:c,avgResponse:o="—",errorRate:h,runs:u=[],errors:d=[],labels:j}){const i=l.useMemo(()=>q(J,j),[j]),D=a??i.defaultName,A={success:i.runSuccess,failed:i.runFailed,retry:i.runRetry},L={healthy:i.levelHealthy,degraded:i.levelDegraded,critical:i.levelCritical},n=O(),[k,I]=l.useState(!1),[s,g]=l.useState(null),b=l.useRef(null),S=l.useId(),T=l.useId(),w=c!==void 0&&Number.isFinite(c),E=h!==void 0&&Number.isFinite(h),v=w?H(c):0,F=E?H(h):0,m=w&&E?Q(v,F):null,M=B(v,n),$=B(F,n),p=()=>{b.current!==null&&(clearTimeout(b.current),b.current=null)},N=r=>{p(),b.current=setTimeout(()=>{b.current=null,g(t=>t===r?null:t)},80)};l.useEffect(()=>()=>p(),[]),l.useEffect(()=>{if(s===null)return;const r=t=>{t.key==="Escape"&&(t.preventDefault(),p(),g(null))};return document.addEventListener("keydown",r),()=>document.removeEventListener("keydown",r)},[s]),l.useEffect(()=>{g(r=>r!==null&&r>=u.length?null:r)},[u.length]);const y=s!==null?u[s]:null,R=s!==null?`${T}-tip-${s}`:void 0,P=m===null?"var(--mui-muted)":m==="healthy"?"var(--mui-green)":m==="degraded"?"var(--mui-amber)":"var(--mui-red)";return e.jsx(U,{reducedMotion:"user",children:e.jsxs(f.div,{className:"mui-anim mui-ahc",initial:n?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:n?{duration:0}:{duration:.22,ease:x},children:[e.jsx(_,{name:"AgentHealthCard",css:W}),e.jsxs("div",{className:"mui-ahc-head",children:[e.jsx("span",{className:"mui-ahc-name",children:D}),m&&e.jsxs("span",{className:`mui-ahc-level ${m}`,children:[e.jsx("i",{className:"mui-ahc-level-dot","aria-hidden":"true"}),L[m]]})]}),e.jsxs("div",{className:"mui-ahc-metrics",children:[e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:w?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"mui-ahc-sr",children:[v.toFixed(1),"%"]}),e.jsx("span",{ref:M.ref,"aria-hidden":"true",children:M.initial})]}):"—"}),e.jsx("div",{className:"mui-ahc-metric-label",children:i.metricSuccessRate})]}),e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:o}),e.jsx("div",{className:"mui-ahc-metric-label",children:i.metricAvgResponse})]}),e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:E?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"mui-ahc-sr",children:[F.toFixed(1),"%"]}),e.jsx("span",{ref:$.ref,"aria-hidden":"true",children:$.initial})]}):"—"}),e.jsx("div",{className:"mui-ahc-metric-label",children:i.metricErrorRate})]})]}),w&&e.jsx("div",{className:"mui-ahc-rail",role:"progressbar","aria-label":i.metricSuccessRate,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(v),"aria-valuetext":`${v.toFixed(1)}%${m?", "+L[m]:""}`,children:e.jsx(f.span,{className:"mui-ahc-rail-fill",style:{backgroundColor:P},initial:n?!1:{scaleX:0},animate:{scaleX:v/100},transition:n?{duration:0}:{duration:.55,ease:x}})}),e.jsxs("div",{className:"mui-ahc-runs-head",children:[e.jsx("span",{children:i.recentRunsHeading(u.length)}),e.jsxs("span",{className:"mui-ahc-legend",children:[e.jsx("i",{className:"success","aria-hidden":"true"}),i.legendSuccess," ",e.jsx("i",{className:"retry","aria-hidden":"true"}),i.legendRetry," ",e.jsx("i",{className:"failed","aria-hidden":"true"}),i.legendFailed]})]}),u.length===0?e.jsx("div",{className:"mui-ahc-empty",children:i.emptyRuns}):e.jsxs("div",{className:"mui-ahc-bars-wrap",onMouseLeave:()=>{s!==null&&N(s)},children:[e.jsx(C,{children:y&&s!==null&&R&&e.jsxs(f.span,{id:R,role:"tooltip",className:"mui-ahc-tooltip",style:{left:"50%",x:"-50%"},initial:n?!1:{opacity:0,y:3,scale:.97},animate:{opacity:1,y:0,scale:1},exit:n?{opacity:0}:{opacity:0,y:2,scale:.97},transition:n?{duration:0}:{duration:.14,ease:x},onMouseEnter:p,onMouseLeave:()=>N(s),children:[e.jsxs("strong",{children:[y.label||i.runFallbackLabel(s+1)," ·"," ",A[y.status]]}),y.detail&&e.jsx("span",{children:y.detail})]},s)}),e.jsx("div",{className:"mui-ahc-bars",role:"group","aria-label":i.recentRunsAria(u.length),children:u.map((r,t)=>{const z=s===t,Y=s!==null&&!z;return e.jsx("button",{type:"button",className:`mui-ahc-bar-btn${Y?" is-dimmed":""}`,"aria-label":i.runBarAria(r.label??i.runFallbackLabel(t+1),A[r.status],r.detail),"aria-describedby":z?R:void 0,onMouseEnter:()=>{p(),g(t)},onMouseLeave:()=>N(t),onFocus:()=>{p(),g(t)},onClick:()=>{p(),g(t)},onBlur:()=>N(t),children:e.jsx(f.span,{className:`mui-ahc-bar ${r.status}`,"aria-hidden":"true",initial:n?!1:{scaleY:0,opacity:.4},animate:{scaleY:1,opacity:1},transition:n?{duration:0}:{duration:.26,delay:Math.min(t*.02,.24),ease:x}})},t)})})]}),d.length>0&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-ahc-errors-toggle","aria-expanded":k,"aria-controls":S,onClick:()=>I(r=>!r),children:[e.jsx("span",{children:i.recentErrorsHeading}),e.jsx("span",{className:"mui-ahc-errors-count",children:d.length}),e.jsx(f.span,{className:"mui-ahc-chevron-wrap",animate:{rotate:k?180:0},transition:n?{duration:0}:{duration:.2,ease:x},"aria-hidden":"true",children:e.jsx(K,{size:15,className:"mui-ahc-chevron"})})]}),e.jsx(C,{initial:!1,children:k&&e.jsx(f.div,{id:S,style:{overflow:"hidden"},initial:n?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:n?{opacity:0}:{height:0,opacity:0},transition:n?{duration:0}:{duration:.22,ease:x},children:e.jsx("ul",{className:"mui-ahc-errors",role:"list",children:d.map((r,t)=>e.jsxs("li",{className:"mui-ahc-error",children:[e.jsx("i",{className:"mui-ahc-error-dot","aria-hidden":"true"}),e.jsx("span",{className:"mui-ahc-error-title",children:r.title}),e.jsx("span",{className:"mui-ahc-error-time",children:r.time})]},t))})},"errors-panel")})]})]})})}const W=`
.mui-ahc{
  container:mui-ahc / inline-size;
  --mui-ahc-amber-text:#b45309;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-ahc{--mui-ahc-amber-text:var(--mui-amber)}
.mui-ahc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ahc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-ahc-name{font-size:14px;font-weight:600;color:var(--mui-text)}
.mui-ahc-level{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.mui-ahc-level-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ahc-level.healthy{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ahc-level.healthy .mui-ahc-level-dot{background:var(--mui-green)}
.mui-ahc-level.degraded{background:var(--mui-amber-soft);color:var(--mui-ahc-amber-text)}
.mui-ahc-level.degraded .mui-ahc-level-dot{background:var(--mui-amber)}
.mui-ahc-level.critical{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ahc-level.critical .mui-ahc-level-dot{background:var(--mui-red)}
.mui-ahc-metrics{display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;padding:12px 0;border-top:1px solid var(--mui-border)}
.mui-ahc-metric{padding:0 min(4cqi,14px);min-width:0}
.mui-ahc-metric:first-child{padding-left:0}
.mui-ahc-metric:last-child{padding-right:0}
.mui-ahc-metric + .mui-ahc-metric{border-left:1px solid var(--mui-border)}
.mui-ahc-metric-value{font-size:clamp(20px,8cqi,24px);line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--mui-text)}
.mui-ahc-metric-label{margin-top:2px;font-size:12px;color:var(--mui-muted)}
.mui-ahc-rail{height:4px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-ahc-rail-fill{display:block;width:100%;height:100%;border-radius:inherit;transform-origin:left center}
.mui-ahc-runs-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:14px;font-size:12.5px;font-weight:600;color:var(--mui-text)}
.mui-ahc-legend{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:500;color:var(--mui-muted);white-space:nowrap}
.mui-ahc-legend i{width:7px;height:7px;border-radius:2px;margin-left:7px}
.mui-ahc-legend i:first-child{margin-left:0}
.mui-ahc-legend i.success{background:var(--mui-green)}
.mui-ahc-legend i.retry{background:var(--mui-amber)}
.mui-ahc-legend i.failed{background:var(--mui-red)}
.mui-ahc-empty{margin-top:8px;padding:12px;border:1px dashed var(--mui-border-strong);border-radius:10px;font-size:12.5px;color:var(--mui-muted);text-align:center}
.mui-ahc-bars-wrap{position:relative;margin-top:8px}
.mui-ahc-bars{display:flex;align-items:flex-end;gap:4px;min-height:32px;overflow-x:auto;scrollbar-width:thin;scroll-snap-type:x proximity;scroll-padding-inline:4px;padding:4px;margin:-4px}
.mui-ahc-bar-btn{position:relative;flex:1;min-width:24px;scroll-snap-align:start;min-height:32px;display:flex;align-items:flex-end;padding:0;border:0;border-radius:4px;background:transparent;cursor:pointer;transition:opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ahc-bar-btn.is-dimmed{opacity:.42}
.mui-ahc-bar-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-ahc-bar{display:block;width:100%;height:28px;border-radius:4px;transform-origin:bottom center}
.mui-ahc-bar.success{background:var(--mui-green)}
.mui-ahc-bar.retry{background:var(--mui-amber);height:20px}
.mui-ahc-bar.failed{background:var(--mui-red);height:14px}
.mui-ahc-tooltip{position:absolute;bottom:calc(100% + 8px);display:flex;flex-direction:column;gap:1px;width:max-content;max-width:min(100%,260px);overflow-wrap:anywhere;padding:6px 10px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);font:inherit;font-size:11.5px;line-height:1.45;text-align:left;white-space:normal;z-index:10;box-shadow:var(--mui-shadow)}
.mui-ahc-tooltip span{opacity:.8}
.mui-ahc-errors-toggle{display:flex;align-items:center;gap:7px;width:100%;min-height:34px;margin-top:14px;padding:6px 0;border:0;border-top:1px solid var(--mui-border);background:transparent;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:600;transition:color var(--mui-dur-fast) var(--mui-ease-out),transform .12s ease-out}
.mui-ahc-errors-toggle:hover{color:var(--mui-muted)}
.mui-ahc-errors-toggle:active{transform:scale(.99)}
.mui-ahc-errors-toggle:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;border-radius:6px}
.mui-ahc-errors-count{padding:0 6px;border-radius:99px;background:var(--mui-red-soft);color:var(--mui-red);font-size:11px;font-weight:600;line-height:17px;font-variant-numeric:tabular-nums}
.mui-ahc-chevron-wrap{margin-left:auto;display:inline-flex;align-items:center;color:var(--mui-muted)}
.mui-ahc-chevron{display:block}
.mui-ahc-errors{list-style:none;margin:0;padding:8px 2px 2px;display:flex;flex-direction:column;gap:2px}
.mui-ahc-error{display:flex;align-items:baseline;gap:9px;padding:5px 0;font-size:13px}
.mui-ahc-error-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--mui-red);transform:translateY(-1px)}
.mui-ahc-error-title{flex:1;min-width:0;color:var(--mui-muted);word-break:break-word}
.mui-ahc-error-time{flex:none;color:var(--mui-muted);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
`;export{re as AgentHealthCard};
