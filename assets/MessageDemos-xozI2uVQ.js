import{r as l,j as e}from"./index-DFn4PPT9.js";import{T as u,M as p}from"./MarkdownMessage-DnKp0JcV.js";import"./react-XC8JrA8A.js";const h={header:["Tool","Category","Website","Renews"],rows:[["Figma","Design","figma.com","Mar 12, 2026"],["Linear","Issue tracking","linear.app","Jan 4, 2026"],["Vercel","Hosting","vercel.com","Aug 21, 2026"],["Framer","Website","framer.com","May 2, 2026"],["Loom","Video","loom.com","Nov 18, 2026"]]},x=[{type:"title",width:"30%"},{type:"tag",width:"26%",options:h.rows.map(t=>t[1]),tones:{Design:"violet","Issue tracking":"blue",Hosting:"gray",Website:"pink",Video:"green"}},{type:"link"},{type:"text",width:"18%",icon:e.jsx("svg",{viewBox:"0 0 16 16",width:"14",height:"14",fill:"none",stroke:"currentColor",strokeWidth:"1.1",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M3 4.5h10v9H3zM3 7.5h10M6 2.5v3M10 2.5v3"})})}];function g(){return e.jsx(u,{title:"Design Stack",table:h,columns:x,editable:!0,logos:Object.values(f)})}const f={figma:e.jsxs("svg",{viewBox:"0 0 38 57","aria-hidden":"true",children:[e.jsx("path",{d:"M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0Z",fill:"#1ABCFE"}),e.jsx("path",{d:"M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0Z",fill:"#0ACF83"}),e.jsx("path",{d:"M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z",fill:"#FF7262"}),e.jsx("path",{d:"M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z",fill:"#F24E1E"}),e.jsx("path",{d:"M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z",fill:"#A259FF"})]}),linear:e.jsx("svg",{viewBox:"0 0 24 24",fill:"#5E6AD2","aria-hidden":"true",children:e.jsx("path",{d:"M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z"})}),vercel:e.jsx("svg",{viewBox:"0 0 24 24",fill:"#171717",className:"mtb-mono","aria-hidden":"true",children:e.jsx("path",{d:"M24 22.525H0l12-21.05 12 21.05z"})}),framer:e.jsx("svg",{viewBox:"0 0 24 24",fill:"#171717",className:"mtb-mono","aria-hidden":"true",children:e.jsx("path",{d:"M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z"})}),loom:e.jsx("svg",{viewBox:"0 0 24 24",fill:"#625DF5","aria-hidden":"true",children:e.jsx("path",{d:"M24 10.665h-7.018l6.078-3.509-1.335-2.312-6.078 3.509 3.508-6.077L16.843.94l-3.508 6.077V0h-2.67v7.018L7.156.94 4.844 2.275l3.509 6.077-6.078-3.508L.94 7.156l6.078 3.509H0v2.67h7.017L.94 16.844l1.335 2.313 6.077-3.508-3.509 6.077 2.312 1.335 3.509-6.078V24h2.67v-7.017l3.508 6.077 2.312-1.335-3.509-6.078 6.078 3.509 1.335-2.313-6.077-3.508h7.017v-2.67H24zm-12 4.966a3.645 3.645 0 1 1 0-7.29 3.645 3.645 0 0 1 0 7.29z"})})};function j(){return e.jsx(p,{highlightLines:[8,9],text:m})}const m=`\`\`\`ts agents/reviewer.ts
import { defineAgent } from "@acme/agents";

export const reviewer = defineAgent({
  name: "Code reviewer",
  model: "claude-opus",
  tools: ["github", "linear"],
  // Ask before anything leaves the repo
  approval: { required: true, timeout: "2h" },
  maxSteps: 24,
});
\`\`\``,M=`**Alfama** is the best fit for the 12-person offsite. The plan fits within budget.

| Area | Room | Cost |
|---|---|---:|
| **Alfama** | Studio | €480 |
| Chiado | Loft | €620 |

See \`pli_2026\` for availability.`,w=`**阿尔法玛**适合这次 12 人的团队活动。场地费用在预算内。

| 街区 | 场地 | 日租 |
|---|---|---:|
| **阿尔法玛** | 工作室 | €480 |
| 希亚多 | 阁楼 | €620 |

查看 \`pli_2026\` 的预订进度。`;function k({zh:t,stream:n}){const[a,i]=l.useState(0),[c,d]=l.useState(""),r=n?(t?"**检查完成**，以下是本次审查采用的配置。":"**Review complete.** Here is the configuration I used.")+`

`+m:t?w:M;return l.useEffect(()=>{if(!n)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches){i(r.length);return}let s=0;const o=setInterval(()=>{s+=3,i(s),s>=r.length&&clearInterval(o)},48);return()=>clearInterval(o)},[r,n]),e.jsxs("div",{style:{width:"100%",minWidth:0},children:[e.jsx(p,{text:n?r.slice(0,a):r,locale:t?"zh":"en",streaming:n&&a<r.length,highlightLines:[8,9],onOpenTaskReference:s=>d(s.rowId)}),c&&e.jsxs("p",{role:"status",style:{fontSize:13},children:[c," · ",t?"已确认预订":"Booking confirmed"]})]})}function L({zh:t,table:n,detail:a}){const[i,c]=l.useState(a?"reference":"report"),[d,r]=l.useState(0),s=t?"zh":"en",o=i==="reference";return e.jsxs("div",{className:"b5-wrap mui-anim",children:[e.jsx("div",{style:{width:"100%",minWidth:0,maxWidth:n?720:o?480:590},children:n?o?e.jsx(g,{}):e.jsx(u,{table:h,title:t?"设计工具":"Design Stack",locale:s,onCopy:i==="failure"?()=>Promise.reject(new Error("Clipboard unavailable")):void 0}):o?e.jsx(j,{}):e.jsx(k,{zh:t,stream:i==="stream"})},i+d),a&&e.jsxs("div",{className:"b5-controls",children:[e.jsxs("label",{children:[t?"演示场景":"Demo scenario"," ",e.jsxs("select",{value:i,onChange:v=>c(v.target.value),children:[e.jsx("option",{value:"reference",children:n?"Design Stack":"agents/reviewer.ts"}),e.jsx("option",{value:"report",children:n?t?"Mauvi · 只读导出":"Mauvi · Export":t?"Mauvi · 表格与任务":"Mauvi · Report"}),n?e.jsx("option",{value:"failure",children:t?"复制失败":"Copy failure"}):e.jsx("option",{value:"stream",children:t?"流式代码":"Stream code"})]})]}),e.jsx("button",{type:"button",onClick:()=>r(d+1),children:t?"重播":"Replay"})]})]})}export{j as CodeDemo,g as DesignStack,L as default};
