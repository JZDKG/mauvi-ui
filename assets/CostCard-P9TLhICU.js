import{r as g,f as O,u as X,z as Y,B as H,h as U,j as e,m as N,C as V}from"./index-DFn4PPT9.js";import"./react-XC8JrA8A.js";const _={monthSpendTitle:"Monthly Spend",deltaTooltip:"Today vs. yesterday",vsYesterday:"vs. yesterday",monthSpendSr:a=>`Monthly spend ${a}`,todayPrefix:"Today",yesterdayText:a=>`Yesterday ${a}`,budgetAria:"Budget usage",budgetValueText:(a,c)=>`${a}% used${c?`, over budget by ${c}`:""}`,usedPrefix:"Used",overBudgetSuffix:a=>` · Over by ${a}`,budgetTotal:a=>`Budget ${a}`,breakdownHeading:"By Model"},B=["var(--mui-blue)","var(--mui-purple)","var(--mui-green)","var(--mui-amber)","var(--mui-red)"],f=U.ease.out;function I({monthCost:a,todayCost:c,yesterdayCost:b,budget:k=0,breakdown:R=[],currency:M="$",labels:$}){const i=g.useMemo(()=>O(_,$),[$]),o=X(),w=a!==void 0&&Number.isFinite(a),s=w?Math.max(0,a):0,l=c!==void 0&&Number.isFinite(c)?Math.max(0,c):null,n=b!==void 0&&Number.isFinite(b)?Math.max(0,b):null,d=Number.isFinite(k)?k:0,p=Y(o?s:0),y=g.useRef(null),E=g.useRef((o?s:0).toFixed(2));g.useEffect(()=>{const t=m=>{y.current&&(y.current.textContent=m.toFixed(2))};return t(p.get()),p.on("change",t)},[p]),g.useEffect(()=>{if(o){p.jump(s);return}const t=H(p,s,{duration:.72,ease:f});return()=>t.stop()},[s,o,p]);const x=l!==null&&n!==null&&n>0?(l-n)/n*100:null,F=x!==null&&Math.abs(x)<.05,T=x!==null&&x>=.05,u=d>0?s/d*100:0,A=Math.min(1,Math.max(0,u/100)),h=u>100?"over":u>80?"warn":"ok",C=h==="over"?"var(--mui-red)":h==="warn"?"var(--mui-amber)":"var(--mui-blue)",v=R.map(t=>({...t,cost:Number.isFinite(t.cost)?Math.max(0,t.cost):0})),S=Math.max(...v.map(t=>t.cost),0),j=v.reduce((t,m)=>t+m.cost,0),r=t=>`${M}${(Number.isFinite(t)?t:0).toFixed(2)}`;return e.jsxs(N.div,{className:"mui-anim mui-cost",initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:o?{duration:0}:{duration:.22,ease:f},children:[e.jsx(V,{name:"CostCard",css:D}),e.jsxs("div",{className:"mui-cost-head",children:[e.jsx("span",{className:"mui-cost-title",children:i.monthSpendTitle}),x!==null&&e.jsxs("span",{className:`mui-cost-pill ${F?"flat":T?"up":"down"}`,title:i.deltaTooltip,children:[e.jsx("span",{className:"mui-cost-pill-val",children:F?"0.0%":`${T?"↑":"↓"} ${Math.abs(x).toFixed(1)}%`}),e.jsx("span",{className:"mui-cost-pill-note",children:i.vsYesterday})]})]}),e.jsx("div",{className:"mui-cost-amount",children:w?e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"mui-cost-sr",children:i.monthSpendSr(r(s))}),e.jsx("span",{className:"mui-cost-currency","aria-hidden":"true",children:M}),e.jsx("span",{ref:y,"aria-hidden":"true",children:E.current})]}):"—"}),(l!==null||n!==null)&&e.jsxs("div",{className:"mui-cost-today",children:[l!==null&&e.jsxs(e.Fragment,{children:[i.todayPrefix," ",e.jsx("strong",{children:r(l)})]}),l!==null&&n!==null&&e.jsx("span",{className:"mui-cost-today-sep","aria-hidden":"true",children:"·"}),n!==null&&i.yesterdayText(r(n))]}),w&&d>0&&e.jsxs("div",{className:"mui-cost-budget",children:[e.jsx("div",{className:"mui-cost-budget-track",role:"progressbar","aria-valuenow":Math.min(100,Math.max(0,Math.round(u))),"aria-valuemin":0,"aria-valuemax":100,"aria-valuetext":i.budgetValueText(u.toFixed(0),u>100?r(s-d):void 0),"aria-label":i.budgetAria,children:e.jsx(N.span,{className:"mui-cost-budget-fill",style:{backgroundColor:C},initial:o?!1:{scaleX:0},animate:{scaleX:A},transition:o?{duration:0}:{duration:.65,ease:f}})}),e.jsxs("div",{className:"mui-cost-budget-meta",children:[e.jsxs("span",{children:[i.usedPrefix," ",e.jsxs("strong",{className:`mui-cost-budget-pct ${h}`,children:[u.toFixed(0),"%"]}),h==="over"&&e.jsx("span",{className:"mui-cost-over",children:i.overBudgetSuffix(r(s-d))})]}),e.jsx("span",{children:i.budgetTotal(r(d))})]})]}),v.length>0&&e.jsxs("div",{className:"mui-cost-breakdown",children:[e.jsxs("div",{className:"mui-cost-breakdown-head",children:[e.jsx("span",{children:i.breakdownHeading}),e.jsx("span",{className:"mui-cost-breakdown-total",children:r(j)})]}),e.jsx("ul",{className:"mui-cost-rows",role:"list",children:v.map((t,m)=>{const z=t.color??B[m%B.length],L=S>0?Math.min(1,Math.max(0,t.cost/S)):0,P=j>0?t.cost/j*100:0;return e.jsxs("li",{className:"mui-cost-row",title:`${t.label} · ${r(t.cost)} (${P.toFixed(1)}%)`,children:[e.jsxs("span",{className:"mui-cost-row-name",children:[e.jsx("span",{className:"mui-cost-row-dot",style:{background:z},"aria-hidden":"true"}),e.jsx("span",{className:"mui-cost-row-label",children:t.label})]}),e.jsx("span",{className:"mui-cost-row-track","aria-hidden":"true",children:e.jsx(N.span,{className:"mui-cost-row-bar",style:{backgroundColor:z},initial:o?!1:{scaleX:0},animate:{scaleX:L},transition:o?{duration:0}:{duration:.52,delay:m*.05,ease:f}})}),e.jsx("span",{className:"mui-cost-row-cost",children:r(t.cost)})]},`${t.label}-${m}`)})})]})]})}const D=`
.mui-cost,.mui-cost *{box-sizing:border-box}
.mui-cost{
  
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-cost-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-cost-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cost-title{font-size:14px;font-weight:var(--mui-weight-medium)}
.mui-cost-pill{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 8px;
  border-radius:99px;
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-cost-pill.up{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cost-pill.down{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cost-pill.flat{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-cost-pill-val{letter-spacing:-.01em}
.mui-cost-pill-note{font-weight:var(--mui-weight-medium)}
.mui-cost-amount{
  display:flex;
  align-items:baseline;
  gap:2px;
  margin-top:10px;
  font-size:30px;
  line-height:1.12;
  font-weight:var(--mui-weight-strong);
  letter-spacing:-.025em;
  font-variant-numeric:tabular-nums;
}
.mui-cost-currency{
  font-size:18px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
}
.mui-cost-today{
  margin-top:5px;
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-cost-today strong{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-cost-today-sep{margin:0 6px;color:var(--mui-faint)}
.mui-cost-budget{margin-top:15px}
.mui-cost-budget-track{
  height:7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cost-budget-fill{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cost-budget-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-top:6px;
  font-size:12px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-cost-budget-pct{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-cost-budget-pct.warn{color:var(--mui-amber)}
.mui-cost-budget-pct.over{color:var(--mui-red)}
.mui-cost-over{color:var(--mui-red);font-weight:var(--mui-weight-medium)}
.mui-cost-breakdown{
  margin-top:16px;
  padding-top:14px;
  border-top:1px solid var(--mui-border);
}
.mui-cost-breakdown-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-cost-breakdown-total{
  font-family:var(--mui-mono);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:0;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-cost-rows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.mui-cost-row{
  display:grid;
  grid-template-columns:minmax(84px,112px) 1fr auto;
  align-items:center;
  gap:10px;
  padding:5px 8px;
  margin:0 -8px;
  border-radius:8px;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cost-row:hover{background:var(--mui-surface)}
.mui-cost-row-name{display:flex;align-items:center;gap:7px;min-width:0}
.mui-cost-row-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-cost-row-label{
  min-width:0;
  font-size:12.5px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cost-row:hover .mui-cost-row-label{color:var(--mui-text)}
.mui-cost-row-track{
  height:6px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cost-row-bar{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
}
.mui-cost-row-cost{
  min-width:56px;
  font-family:var(--mui-mono);
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  text-align:right;
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
@media (prefers-reduced-motion: reduce){
  .mui-cost-budget-fill{transition:background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cost-row,.mui-cost-row-label{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
}
`;export{I as CostCard};
