import{r as g,a as O,u as X,b as Y,j as t,m as N,C as H}from"./index-By9J8rpX.js";import{u as U}from"./use-motion-value-CmqETDc3.js";import{a as V}from"./index-BBL5bb5H.js";import"./react-DMLTzzU2.js";const _={monthSpendTitle:"Monthly Spend",deltaTooltip:"Today vs. yesterday",vsYesterday:"vs. yesterday",monthSpendSr:a=>`Monthly spend ${a}`,todayPrefix:"Today",yesterdayText:a=>`Yesterday ${a}`,budgetAria:"Budget usage",budgetValueText:(a,l)=>`${a}% used${l?`, over budget by ${l}`:""}`,usedPrefix:"Used",overBudgetSuffix:a=>` · Over by ${a}`,budgetTotal:a=>`Budget ${a}`,breakdownHeading:"By Model"},B=["var(--mui-blue)","var(--mui-purple)","var(--mui-green)","var(--mui-amber)","var(--mui-red)"],f=Y.ease.out;function K({monthCost:a,todayCost:l,yesterdayCost:v,budget:k=0,breakdown:R=[],currency:M="$",labels:$}){const i=g.useMemo(()=>O(_,$),[$]),o=X(),w=a!==void 0&&Number.isFinite(a),s=w?Math.max(0,a):0,m=l!==void 0&&Number.isFinite(l)?Math.max(0,l):null,n=v!==void 0&&Number.isFinite(v)?Math.max(0,v):null,d=Number.isFinite(k)?k:0,p=U(o?s:0),y=g.useRef(null),E=g.useRef((o?s:0).toFixed(2));g.useEffect(()=>{const e=c=>{y.current&&(y.current.textContent=c.toFixed(2))};return e(p.get()),p.on("change",e)},[p]),g.useEffect(()=>{if(o){p.jump(s);return}const e=V(p,s,{duration:.72,ease:f});return()=>e.stop()},[s,o,p]);const x=m!==null&&n!==null&&n>0?(m-n)/n*100:null,F=x!==null&&Math.abs(x)<.05,T=x!==null&&x>=.05,u=d>0?s/d*100:0,A=Math.min(1,Math.max(0,u/100)),h=u>100?"over":u>80?"warn":"ok",C=h==="over"?"var(--mui-red)":h==="warn"?"var(--mui-amber)":"var(--mui-blue)",b=R.map(e=>({...e,cost:Number.isFinite(e.cost)?Math.max(0,e.cost):0})),S=Math.max(...b.map(e=>e.cost),0),j=b.reduce((e,c)=>e+c.cost,0),r=e=>`${M}${(Number.isFinite(e)?e:0).toFixed(2)}`;return t.jsxs(N.div,{className:"mui-anim mui-cost",initial:o?!1:{opacity:0,y:6},animate:{opacity:1,y:0},transition:o?{duration:0}:{duration:.22,ease:f},children:[t.jsx(H,{name:"CostCard",css:D}),t.jsxs("div",{className:"mui-cost-head",children:[t.jsx("span",{className:"mui-cost-title",children:i.monthSpendTitle}),x!==null&&t.jsxs("span",{className:`mui-cost-pill ${F?"flat":T?"up":"down"}`,title:i.deltaTooltip,children:[t.jsx("span",{className:"mui-cost-pill-val",children:F?"0.0%":`${T?"↑":"↓"} ${Math.abs(x).toFixed(1)}%`}),t.jsx("span",{className:"mui-cost-pill-note",children:i.vsYesterday})]})]}),t.jsx("div",{className:"mui-cost-amount",children:w?t.jsxs(t.Fragment,{children:[t.jsx("span",{className:"mui-cost-sr",children:i.monthSpendSr(r(s))}),t.jsx("span",{className:"mui-cost-currency","aria-hidden":"true",children:M}),t.jsx("span",{ref:y,"aria-hidden":"true",children:E.current})]}):"—"}),(m!==null||n!==null)&&t.jsxs("div",{className:"mui-cost-today",children:[m!==null&&t.jsxs(t.Fragment,{children:[i.todayPrefix," ",t.jsx("strong",{children:r(m)})]}),m!==null&&n!==null&&t.jsx("span",{className:"mui-cost-today-sep","aria-hidden":"true",children:"·"}),n!==null&&i.yesterdayText(r(n))]}),w&&d>0&&t.jsxs("div",{className:"mui-cost-budget",children:[t.jsx("div",{className:"mui-cost-budget-track",role:"progressbar","aria-valuenow":Math.min(100,Math.max(0,Math.round(u))),"aria-valuemin":0,"aria-valuemax":100,"aria-valuetext":i.budgetValueText(u.toFixed(0),u>100?r(s-d):void 0),"aria-label":i.budgetAria,children:t.jsx(N.span,{className:"mui-cost-budget-fill",style:{backgroundColor:C},initial:o?!1:{scaleX:0},animate:{scaleX:A},transition:o?{duration:0}:{duration:.65,ease:f}})}),t.jsxs("div",{className:"mui-cost-budget-meta",children:[t.jsxs("span",{children:[i.usedPrefix," ",t.jsxs("strong",{className:`mui-cost-budget-pct ${h}`,children:[u.toFixed(0),"%"]}),h==="over"&&t.jsx("span",{className:"mui-cost-over",children:i.overBudgetSuffix(r(s-d))})]}),t.jsx("span",{children:i.budgetTotal(r(d))})]})]}),b.length>0&&t.jsxs("div",{className:"mui-cost-breakdown",children:[t.jsxs("div",{className:"mui-cost-breakdown-head",children:[t.jsx("span",{children:i.breakdownHeading}),t.jsx("span",{className:"mui-cost-breakdown-total",children:r(j)})]}),t.jsx("ul",{className:"mui-cost-rows",role:"list",children:b.map((e,c)=>{const z=e.color??B[c%B.length],L=S>0?Math.min(1,Math.max(0,e.cost/S)):0,P=j>0?e.cost/j*100:0;return t.jsxs("li",{className:"mui-cost-row",title:`${e.label} · ${r(e.cost)} (${P.toFixed(1)}%)`,children:[t.jsxs("span",{className:"mui-cost-row-name",children:[t.jsx("span",{className:"mui-cost-row-dot",style:{background:z},"aria-hidden":"true"}),t.jsx("span",{className:"mui-cost-row-label",children:e.label})]}),t.jsx("span",{className:"mui-cost-row-track","aria-hidden":"true",children:t.jsx(N.span,{className:"mui-cost-row-bar",style:{backgroundColor:z},initial:o?!1:{scaleX:0},animate:{scaleX:L},transition:o?{duration:0}:{duration:.52,delay:c*.05,ease:f}})}),t.jsx("span",{className:"mui-cost-row-cost",children:r(e.cost)})]},`${e.label}-${c}`)})})]})]})}const D=`
.mui-cost,.mui-cost *{box-sizing:border-box}
.mui-cost{
  --mui-cost-amber-text:#b45309;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-cost{--mui-cost-amber-text:var(--mui-amber)}
.mui-cost-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-cost-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cost-title{font-size:14px;font-weight:600}
.mui-cost-pill{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 8px;
  border-radius:99px;
  font-size:11.5px;
  font-weight:600;
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-cost-pill.up{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cost-pill.down{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cost-pill.flat{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-cost-pill-val{letter-spacing:-.01em}
.mui-cost-pill-note{font-weight:500}
.mui-cost-amount{
  display:flex;
  align-items:baseline;
  gap:2px;
  margin-top:10px;
  font-size:30px;
  line-height:1.12;
  font-weight:700;
  letter-spacing:-.025em;
  font-variant-numeric:tabular-nums;
}
.mui-cost-currency{
  font-size:18px;
  font-weight:600;
  color:var(--mui-muted);
}
.mui-cost-today{
  margin-top:5px;
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-cost-today strong{color:var(--mui-text);font-weight:600}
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
.mui-cost-budget-pct{font-weight:600;color:var(--mui-text)}
.mui-cost-budget-pct.warn{color:var(--mui-cost-amber-text)}
.mui-cost-budget-pct.over{color:var(--mui-red)}
.mui-cost-over{color:var(--mui-red);font-weight:600}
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
  font-weight:600;
  letter-spacing:.05em;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-cost-breakdown-total{
  font-family:var(--mui-mono);
  font-size:11.5px;
  font-weight:500;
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
  font-weight:500;
  text-align:right;
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
@media (prefers-reduced-motion: reduce){
  .mui-cost-budget-fill{transition:background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cost-row,.mui-cost-row-label{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
}
`;export{K as CostCard};
