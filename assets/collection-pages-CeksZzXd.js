import{r as u,j as a,C as X}from"./index-DFn4PPT9.js";const t=new Intl.NumberFormat("en-US");function Q({zh:r=!1,cursor:o=!1,page:l,onPageChange:c,total:m,pageSize:_=20,pageCount:w,pageSizes:h,onPageSizeChange:f,siblings:B=1,compact:k=!1,disabled:g=!1,className:P,"aria-label":q=r?"分页":"Pagination",ref:b,...$}){const A=u.useId(),d=Math.max(1,Math.floor(_)||1),n=m!=null&&Number.isFinite(m)?Math.max(0,Math.floor(m)):null,p=Math.max(1,n!=null?Math.ceil(n/d):Math.floor(w??1)||1),s=Math.min(p,Math.max(1,Math.floor(l)||1)),R=Math.max(0,Math.floor(B)||0),v=u.useRef(null),[C,j]=u.useState(!1),W=u.useRef(0),y=`${p}|${R}|${k}`,[D,O]=u.useState(y);D!==y&&(O(y),j(!1)),u.useLayoutEffect(()=>{const e=v.current;!e||C||k||e.scrollWidth>e.clientWidth+1&&(W.current=e.clientWidth,j(!0))}),u.useEffect(()=>{const e=v.current;if(!e||typeof ResizeObserver>"u")return;const i=new ResizeObserver(()=>{e.clientWidth>W.current+1&&j(!1)});return i.observe(e),()=>i.disconnect()},[]);const M=u.useRef(!1);u.useLayoutEffect(()=>{var e,i;M.current&&(M.current=!1,(i=(e=v.current)==null?void 0:e.querySelector(`[data-page="${s}"]`))==null||i.focus({preventScroll:!0}))},[s]);const N=(e,i=!1)=>{var F;if(g)return;const x=Math.min(p,Math.max(1,e));x!==s&&(M.current=i&&!!((F=v.current)!=null&&F.contains(document.activeElement)),c(x))},E=n===0?0:(s-1)*d+1,L=n==null?0:Math.min(s*d,n),U=!k&&!C,T=h!=null&&h.length?[...new Set([...h,d])].filter(e=>e>0).sort((e,i)=>e-i):null;return a.jsxs("nav",{...$,ref:e=>{v.current=e,typeof b=="function"?b(e):b&&(b.current=e)},"aria-label":q,className:["mui-pages",P].filter(Boolean).join(" "),"data-disabled":g||void 0,style:{...$.style,"--mui-pages-digits":t.format(p).length},children:[a.jsx(X,{name:"CollectionPages",css:J}),a.jsxs("div",{className:"mui-pages__info",children:[T&&a.jsxs("label",{className:"mui-pages__size",children:[a.jsx("span",{className:"mui-pages__size-label",children:r?"每页条数":"Rows per page"}),a.jsxs("span",{className:"mui-pages__select",children:[a.jsx("select",{id:`${A}-size`,value:d,disabled:g,onChange:e=>{const i=Number(e.target.value);f==null||f(i);const x=Math.floor((s-1)*d/i)+1;x!==s&&c(x)},children:T.map(e=>a.jsx("option",{value:e,children:t.format(e)},e))}),a.jsx(H,{})]})]}),a.jsx("span",{className:"mui-pages__range","aria-live":"polite","aria-atomic":"true",children:o?r?`第 ${s} 页`:`Page ${s}`:r?n==null?`第 ${s} / ${p} 页`:`${t.format(E)}–${t.format(L)} / ${t.format(n)}`:n!=null?n===0?"0 of 0":a.jsxs(a.Fragment,{children:[t.format(E),"–",t.format(L)," ",a.jsx("span",{className:"mui-pages__of",children:"of"})," ",t.format(n)]}):a.jsxs(a.Fragment,{children:["Page ",t.format(s)," ",a.jsx("span",{className:"mui-pages__of",children:"of"})," ",t.format(p)]})})]}),a.jsxs("ul",{className:"mui-pages__pages",children:[a.jsx("li",{children:a.jsx("button",{type:"button",className:"mui-pages__step","aria-label":r?"上一页":"Previous page","aria-disabled":g||s<=1||void 0,onClick:()=>N(s-1),children:a.jsx(I,{dir:"left"})})}),U&&G(s,p,R).map((e,i)=>e===0?a.jsx("li",{className:"mui-pages__gap","aria-hidden":"true",children:"…"},i):a.jsx("li",{children:a.jsx("button",{type:"button",className:"mui-pages__num","data-page":e,"aria-label":r?`第 ${t.format(e)} 页`:`Page ${t.format(e)}`,"aria-current":e===s?"page":void 0,"aria-disabled":g||void 0,onClick:()=>N(e,!0),children:t.format(e)})},i)),a.jsx("li",{children:a.jsx("button",{type:"button",className:"mui-pages__step","aria-label":r?"下一页":"Next page","aria-disabled":g||s>=p||void 0,onClick:()=>N(s+1),children:a.jsx(I,{dir:"right"})})})]})]})}function G(r,o,l){const c=2*l+5,m=(_,w)=>Array.from({length:w-_+1},(h,f)=>_+f);return o<=c?m(1,o):r-l<=3?[...m(1,c-2),0,o]:r+l>=o-2?[1,0,...m(o-(c-3),o)]:[1,0,...m(r-l,r+l),0,o]}function I({dir:r}){return a.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",focusable:"false","aria-hidden":"true",children:a.jsx("path",{d:r==="left"?"M15 6s-6 4.42-6 6 6 6 6 6":"M9 6s6 4.42 6 6-6 6-6 6"})})}function H(){return a.jsx("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",focusable:"false","aria-hidden":"true",children:a.jsx("path",{d:"M18 9s-4.42 6-6 6-6-6-6-6"})})}const J=`
/* Colors as variables – override them on .mui-pages (see Theming in the docs) */
.mui-pages {
  --mui-pages-ink: var(--mcp-theme-ink, rgba(0, 0, 0, 0.88));
  --mui-pages-text: var(--mui-muted);
  --mui-pages-muted: var(--mcp-theme-muted, rgba(0, 0, 0, 0.45));
  --mui-pages-faint: var(--mcp-theme-placeholder, rgba(0, 0, 0, 0.27));
  --mui-pages-wash: rgba(0, 0, 0, 0.04);
  --mui-pages-active: var(--mcp-theme-subtle, rgba(0, 0, 0, 0.06));
  --mui-pages-surface: var(--mcp-theme-surface, #ffffff);
  --mui-pages-shadow: 0 0 0 0.5px var(--mcp-theme-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-pages-shadow-hover: 0 0 0 0.5px var(--mcp-theme-border-strong, rgba(0, 0, 0, 0.1)), 0 2px 6px -1px rgba(0, 0, 0, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mui-pages-focus: var(--mcp-theme-focus, rgba(0, 96, 226, 0.7));
  --mui-pages-radius: var(--mcp-theme-radius, 6px);
  --mui-pages-h: 28px;

  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-width: 0;
  font-family: var(--mui-reference-font);
  font-size: 13px;
  line-height: 20px;
  font-weight: var(--mui-weight-regular);
  font-variant-numeric: tabular-nums;
  color: var(--mui-pages-muted);
  white-space: nowrap;
  -webkit-font-smoothing: antialiased;
}
.mui-pages *, .mui-pages *::before, .mui-pages *::after { box-sizing: border-box; }
.mui-pages svg { display: block; flex: none; }

.mui-pages__info { display: flex; align-items: center; gap: 16px; min-width: 0; }
.mui-pages__range { color: var(--mui-pages-text); }
.mui-pages__of { color: var(--mui-pages-muted); }

/* Rows per page: a quiet label and a small white field – the browser's own list opens from it */
.mui-pages__size { display: inline-flex; align-items: center; gap: 8px; cursor: default; }
.mui-pages__select { position: relative; display: inline-flex; align-items: center; }
.mui-pages__select > select {
  appearance: none;
  height: var(--mui-pages-h);
  margin: 0;
  padding: 0 26px 0 10px;
  border: 0;
  border-radius: var(--mui-pages-radius);
  background: var(--mui-pages-surface);
  box-shadow: var(--mui-pages-shadow);
  font: inherit;
  font-weight: var(--mui-weight-medium);
  color: var(--mui-pages-ink);
  cursor: pointer;
  transition: box-shadow 140ms ease;
}
.mui-pages__select > select:hover:not(:disabled) { box-shadow: var(--mui-pages-shadow-hover); }
.mui-pages__select > svg { position: absolute; right: 8px; width: 12px; height: 12px; color: var(--mui-pages-muted); pointer-events: none; }
.mui-pages__select > select:dir(rtl) { padding: 0 10px 0 26px; }
.mui-pages__select > select:dir(rtl) + svg { right: auto; left: 8px; }

/* The arrows and the numbers: one row, every number as wide as the longest */
.mui-pages__pages { display: flex; align-items: center; gap: 2px; margin: 0 0 0 auto; padding: 0; list-style: none; }
.mui-pages__pages > li { display: flex; }
.mui-pages__num,
.mui-pages__step {
  position: relative;
  display: inline-grid;
  place-items: center;
  height: var(--mui-pages-h);
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--mui-pages-radius);
  background: none;
  font: inherit;
  color: var(--mui-pages-text);
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 120ms ease, color 120ms ease;
}
.mui-pages__num { min-width: max(var(--mui-pages-h), calc(var(--mui-pages-digits, 1) * 1ch + 14px)); padding: 0 7px; }
.mui-pages__step { width: var(--mui-pages-h); color: var(--mui-pages-muted); }
.mui-pages__step > svg { width: 14px; height: 14px; }
.mui-pages__step > svg:dir(rtl) { transform: scaleX(-1); }
.mui-pages__num:hover:not([aria-disabled]),
.mui-pages__step:hover:not([aria-disabled]) { background: var(--mui-pages-wash); color: var(--mui-pages-ink); }
/* The page you're on: a gray fill, like an active tab */
.mui-pages__num[aria-current="page"],
.mui-pages__num[aria-current="page"]:hover { background: var(--mui-pages-active); color: var(--mui-pages-ink); font-weight: var(--mui-weight-medium); cursor: default; }
.mui-pages__step[aria-disabled] { opacity: 0.4; cursor: default; }
.mui-pages__num:focus-visible,
.mui-pages__step:focus-visible,
.mui-pages__select > select:focus-visible { outline: 2px solid var(--mui-pages-focus); outline-offset: 2px; }
.mui-pages__select > select:focus:not(:focus-visible) { outline: none; }
.mui-pages__gap { display: grid; place-items: center; min-width: 20px; height: var(--mui-pages-h); color: var(--mui-pages-faint); user-select: none; }

/* While rows load: everything stays, nothing can be pressed */
.mui-pages[data-disabled] .mui-pages__pages,
.mui-pages[data-disabled] .mui-pages__size { opacity: 0.5; }
.mui-pages[data-disabled] button { cursor: default; }
.mui-pages[data-disabled] .mui-pages__num[aria-current="page"] { background: var(--mui-pages-active); }

/* Touch screens: every number and arrow a finger can hit */
@media (pointer: coarse) {
  .mui-pages { --mui-pages-h: 36px; font-size: 15px; }
}

@media (prefers-reduced-motion: reduce) {
  .mui-pages__num, .mui-pages__step, .mui-pages__select > select { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .mui-pages {
  --mui-pages-ink: var(--mcp-theme-ink, rgba(255, 255, 255, 0.9));
  --mui-pages-text: var(--mui-muted);
  --mui-pages-muted: var(--mcp-theme-muted, rgba(255, 255, 255, 0.45));
  --mui-pages-faint: var(--mcp-theme-placeholder, rgba(255, 255, 255, 0.28));
  --mui-pages-wash: var(--mcp-theme-wash,rgba(255,255,255,.06));
  --mui-pages-active: var(--mcp-theme-subtle, rgba(255, 255, 255, 0.09));
  --mui-pages-surface: var(--mcp-theme-surface, #1b1b1e);
  --mui-pages-shadow: 0 0 0 0.5px var(--mcp-theme-border, rgba(255, 255, 255, 0.1)), 0 1px 2px rgba(0, 0, 0, 0.4);
  --mui-pages-shadow-hover: 0 0 0 0.5px var(--mcp-theme-border-strong, rgba(255, 255, 255, 0.16)), 0 2px 6px rgba(0, 0, 0, 0.4);
  --mui-pages-focus: var(--mcp-theme-focus, rgba(77, 141, 255, 0.8));
  color-scheme: dark;
}
.mui-pages:not([data-agent-tones="reference"] *){--mcp-theme-muted:var(--mui-muted);--mcp-theme-placeholder:var(--mui-faint)}
`;export{Q as P};
