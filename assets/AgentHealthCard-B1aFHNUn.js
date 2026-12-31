import{r as c,a as X,u as _,j as e,M as K,m as f,b as V,C as G,A as C,o as J}from"./index-CJ1VxFDL.js";import{u as Q}from"./use-motion-value-CCVz4EDZ.js";import{a as W}from"./index-zdyuawxM.js";import"./react-DMLTzzU2.js";const Z={defaultName:"Mauvi Primary Agent",levelHealthy:"Healthy",levelDegraded:"Degraded",levelCritical:"Critical",runSuccess:"Succeeded",runFailed:"Failed",runRetry:"Succeeded on retry",legendSuccess:"Success",legendRetry:"Retried",legendFailed:"Failed",metricSuccessRate:"Success rate",metricAvgResponse:"Avg response",metricErrorRate:"Error rate",recentRunsHeading:a=>`Last ${a} ${a===1?"run":"runs"}`,recentRunsAria:a=>`Last ${a} run records`,emptyRuns:"No run records yet",runFallbackLabel:a=>`Run #${a}`,runBarAria:(a,o,u)=>`${a} ${o}${u?`, ${u}`:""}`,recentErrorsHeading:"Recent errors"},p=V.ease.out,H=a=>Number.isFinite(a)?Math.min(100,Math.max(0,a)):0;function ee(a,o){return a>=95&&o<2?"healthy":a>=85&&o<8?"degraded":"critical"}function B(a,o){const u=Q(a),h=c.useRef(null),s=c.useRef(`${a.toFixed(1)}%`);return c.useEffect(()=>{const d=j=>{h.current&&(h.current.textContent=`${j.toFixed(1)}%`)};return d(u.get()),u.on("change",d)},[u]),c.useEffect(()=>{if(o){u.jump(a);return}const d=W(u,a,{duration:.45,ease:p});return()=>d.stop()},[a,o,u]),{ref:h,initial:s.current}}function se({name:a,successRate:o,avgResponse:u="—",errorRate:h,runs:s=[],errors:d=[],labels:j}){const r=c.useMemo(()=>X(Z,j),[j]),D=a??r.defaultName,L={success:r.runSuccess,failed:r.runFailed,retry:r.runRetry},S={healthy:r.levelHealthy,degraded:r.levelDegraded,critical:r.levelCritical},l=_(),[k,P]=c.useState(!1),[i,b]=c.useState(null),y=c.useRef(null),$=c.useId(),I=c.useId(),w=o!==void 0&&Number.isFinite(o),E=h!==void 0&&Number.isFinite(h),x=w?H(o):0,R=E?H(h):0,m=w&&E?ee(x,R):null,A=B(x,l),M=B(R,l),g=()=>{y.current!==null&&(clearTimeout(y.current),y.current=null)},N=t=>{g(),y.current=setTimeout(()=>{y.current=null,b(n=>n===t?null:n)},80)};c.useEffect(()=>()=>g(),[]),c.useEffect(()=>{if(i===null)return;const t=n=>{n.key==="Escape"&&(n.preventDefault(),g(),b(null))};return document.addEventListener("keydown",t),()=>document.removeEventListener("keydown",t)},[i]),c.useEffect(()=>{b(t=>t!==null&&t>=s.length?null:t)},[s.length]);const v=i!==null?s[i]:null,F=i!==null?`${I}-tip-${i}`:void 0,T=m===null?"var(--mui-muted)":m==="healthy"?"var(--mui-green)":m==="degraded"?"var(--mui-amber)":"var(--mui-red)",Y=i!==null&&s.length>0?(i+.5)/s.length*100:50,q=i===null||s.length<=1?"-50%":i===0?"0%":i===s.length-1?"-100%":"-50%",O=i===null||s.length<=1?"50%":i===0?"0%":i===s.length-1?"100%":`${Y}%`;return e.jsx(K,{reducedMotion:"user",children:e.jsxs(f.div,{className:"mui-anim mui-ahc",initial:l?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:l?{duration:0}:{duration:.22,ease:p},children:[e.jsx(G,{name:"AgentHealthCard",css:ae}),e.jsxs("div",{className:"mui-ahc-head",children:[e.jsx("span",{className:"mui-ahc-name",children:D}),m&&e.jsxs("span",{className:`mui-ahc-level ${m}`,children:[e.jsx("i",{className:"mui-ahc-level-dot","aria-hidden":"true"}),S[m]]})]}),e.jsxs("div",{className:"mui-ahc-metrics",children:[e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:w?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"mui-ahc-sr",children:[x.toFixed(1),"%"]}),e.jsx("span",{ref:A.ref,"aria-hidden":"true",children:A.initial})]}):"—"}),e.jsx("div",{className:"mui-ahc-metric-label",children:r.metricSuccessRate})]}),e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:u}),e.jsx("div",{className:"mui-ahc-metric-label",children:r.metricAvgResponse})]}),e.jsxs("div",{className:"mui-ahc-metric",children:[e.jsx("div",{className:"mui-ahc-metric-value",children:E?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"mui-ahc-sr",children:[R.toFixed(1),"%"]}),e.jsx("span",{ref:M.ref,"aria-hidden":"true",children:M.initial})]}):"—"}),e.jsx("div",{className:"mui-ahc-metric-label",children:r.metricErrorRate})]})]}),w&&e.jsx("div",{className:"mui-ahc-rail",role:"progressbar","aria-label":r.metricSuccessRate,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(x),"aria-valuetext":`${x.toFixed(1)}%${m?", "+S[m]:""}`,children:e.jsx(f.span,{className:"mui-ahc-rail-fill",style:{backgroundColor:T},initial:l?!1:{scaleX:0},animate:{scaleX:x/100},transition:l?{duration:0}:{duration:.55,ease:p}})}),e.jsxs("div",{className:"mui-ahc-runs-head",children:[e.jsx("span",{children:r.recentRunsHeading(s.length)}),e.jsxs("span",{className:"mui-ahc-legend",children:[e.jsx("i",{className:"success","aria-hidden":"true"}),r.legendSuccess," ",e.jsx("i",{className:"retry","aria-hidden":"true"}),r.legendRetry," ",e.jsx("i",{className:"failed","aria-hidden":"true"}),r.legendFailed]})]}),s.length===0?e.jsx("div",{className:"mui-ahc-empty",children:r.emptyRuns}):e.jsxs("div",{className:"mui-ahc-bars-wrap",onMouseLeave:()=>{i!==null&&N(i)},children:[e.jsx(C,{children:v&&i!==null&&F&&e.jsxs(f.span,{id:F,role:"tooltip",className:"mui-ahc-tooltip",style:{left:O,x:q},initial:l?!1:{opacity:0,y:3,scale:.97},animate:{opacity:1,y:0,scale:1},exit:l?{opacity:0}:{opacity:0,y:2,scale:.97},transition:l?{duration:0}:{duration:.14,ease:p},onMouseEnter:g,onMouseLeave:()=>N(i),children:[e.jsxs("strong",{children:[v.label?`${v.label} · `:"",L[v.status]]}),v.detail&&e.jsx("span",{children:v.detail})]},i)}),e.jsx("div",{className:"mui-ahc-bars",role:"group","aria-label":r.recentRunsAria(s.length),children:s.map((t,n)=>{const z=i===n,U=i!==null&&!z;return e.jsx("button",{type:"button",className:`mui-ahc-bar-btn${U?" is-dimmed":""}`,"aria-label":r.runBarAria(t.label??r.runFallbackLabel(n+1),L[t.status],t.detail),"aria-describedby":z?F:void 0,onMouseEnter:()=>{g(),b(n)},onMouseLeave:()=>N(n),onFocus:()=>{g(),b(n)},onBlur:()=>N(n),children:e.jsx(f.span,{className:`mui-ahc-bar ${t.status}`,"aria-hidden":"true",initial:l?!1:{scaleY:0,opacity:.4},animate:{scaleY:1,opacity:1},transition:l?{duration:0}:{duration:.26,delay:Math.min(n*.02,.24),ease:p}})},n)})})]}),d.length>0&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",className:"mui-ahc-errors-toggle","aria-expanded":k,"aria-controls":$,onClick:()=>P(t=>!t),children:[e.jsx("span",{children:r.recentErrorsHeading}),e.jsx("span",{className:"mui-ahc-errors-count",children:d.length}),e.jsx(f.span,{className:"mui-ahc-chevron-wrap",animate:{rotate:k?180:0},transition:l?{duration:0}:{duration:.2,ease:p},"aria-hidden":"true",children:e.jsx(J,{size:15,className:"mui-ahc-chevron"})})]}),e.jsx(C,{initial:!1,children:k&&e.jsx(f.div,{id:$,style:{overflow:"hidden"},initial:l?!1:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:l?{opacity:0}:{height:0,opacity:0},transition:l?{duration:0}:{duration:.22,ease:p},children:e.jsx("ul",{className:"mui-ahc-errors",role:"list",children:d.map((t,n)=>e.jsxs("li",{className:"mui-ahc-error",children:[e.jsx("i",{className:"mui-ahc-error-dot","aria-hidden":"true"}),e.jsx("span",{className:"mui-ahc-error-title",children:t.title}),e.jsx("span",{className:"mui-ahc-error-time",children:t.time})]},n))})},"errors-panel")})]})]})})}const ae=`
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
.mui-ahc-bars{display:flex;align-items:flex-end;gap:4px;min-height:32px}
.mui-ahc-bar-btn{position:relative;flex:1;min-width:0;min-height:32px;display:flex;align-items:flex-end;padding:0;border:0;border-radius:4px;background:transparent;cursor:pointer;transition:opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ahc-bar-btn.is-dimmed{opacity:.42}
.mui-ahc-bar-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-ahc-bar{display:block;width:100%;height:28px;border-radius:4px;transform-origin:bottom center}
.mui-ahc-bar.success{background:var(--mui-green)}
.mui-ahc-bar.retry{background:var(--mui-amber);height:20px}
.mui-ahc-bar.failed{background:var(--mui-red);height:14px}
.mui-ahc-tooltip{position:absolute;bottom:calc(100% + 8px);display:flex;flex-direction:column;gap:1px;width:max-content;max-width:220px;padding:6px 10px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);font:inherit;font-size:11.5px;line-height:1.45;text-align:left;white-space:normal;z-index:10;box-shadow:var(--mui-shadow)}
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
`;export{se as AgentHealthCard};
