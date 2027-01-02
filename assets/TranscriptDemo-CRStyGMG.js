import{j as e,r as m,C as j,a as M,u as N}from"./index-FzI0B4i7.js";import{ApprovalCard as S}from"./ApprovalCard-B-CJZRQA.js";import{C as q}from"./ContextCompaction-UmySgjGM.js";import{M as I}from"./MarkdownMessage-DoJX2vzA.js";import{R}from"./ReasoningSummary-D9Obt0Xd.js";import"./react-XC8JrA8A.js";function C(t){const a=new Map;for(const i of t){const r=a.get(i.id);(!r||(i.revision??0)>=(r.revision??0))&&a.set(i.id,i)}return[...a.values()].sort((i,r)=>i.seq-r.seq||(i.id<r.id?-1:i.id>r.id?1:0))}const T={check:[{d:"M5 14L8.5 17.5L19 6.5",cap:!0,join:!0}],right:[{d:"M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18",cap:!0,join:!0}],file:[{d:"M8 17H16",cap:!0,join:!0},{d:"M8 13H12",cap:!0,join:!0},{d:"M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",cap:!0,join:!0}],list:[{d:"M11 6L21 6",cap:!0,join:!1},{d:"M11 12L21 12",cap:!0,join:!1},{d:"M11 18L21 18",cap:!0,join:!1},{d:"M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4",cap:!0,join:!0},{d:"M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15",cap:!0,join:!0}],chat:[{d:"M8.5 14.5H15.5M8.5 9.5H12",cap:!0,join:!0},{d:"M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z",cap:!1,join:!0}],terminal:[{d:"M19 4H5C4.06812 4 3.60218 4 3.23463 4.15224C2.74458 4.35523 2.35523 4.74458 2.15224 5.23463C2 5.60218 2 6.06812 2 7C2 7.93188 2 8.39782 2.15224 8.76537C2.35523 9.25542 2.74458 9.64477 3.23463 9.84776C3.60218 10 4.06812 10 5 10H19C19.9319 10 20.3978 10 20.7654 9.84776C21.2554 9.64477 21.6448 9.25542 21.8478 8.76537C22 8.39782 22 7.93188 22 7C22 6.06812 22 5.60218 21.8478 5.23463C21.6448 4.74458 21.2554 4.35523 20.7654 4.15224C20.3978 4 19.9319 4 19 4Z",cap:!0,join:!0},{d:"M19 14H5C4.06812 14 3.60218 14 3.23463 14.1522C2.74458 14.3552 2.35523 14.7446 2.15224 15.2346C2 15.6022 2 16.0681 2 17C2 17.9319 2 18.3978 2.15224 18.7654C2.35523 19.2554 2.74458 19.6448 3.23463 19.8478C3.60218 20 4.06812 20 5 20H19C19.9319 20 20.3978 20 20.7654 19.8478C21.2554 19.6448 21.6448 19.2554 21.8478 18.7654C22 18.3978 22 17.9319 22 17C22 16.0681 22 15.6022 21.8478 15.2346C21.6448 14.7446 21.2554 14.3552 20.7654 14.1522C20.3978 14 19.9319 14 19 14Z",cap:!0,join:!0},{d:"M6.125 7H6M6.25 7C6.25 7.13807 6.13807 7.25 6 7.25C5.86193 7.25 5.75 7.13807 5.75 7C5.75 6.86193 5.86193 6.75 6 6.75C6.13807 6.75 6.25 6.86193 6.25 7Z",cap:!0,join:!0},{d:"M10.125 7H10M10.25 7C10.25 7.13807 10.1381 7.25 10 7.25C9.86193 7.25 9.75 7.13807 9.75 7C9.75 6.86193 9.86193 6.75 10 6.75C10.1381 6.75 10.25 6.86193 10.25 7Z",cap:!0,join:!0},{d:"M6.125 17H6M6.25 17C6.25 17.1381 6.13807 17.25 6 17.25C5.86193 17.25 5.75 17.1381 5.75 17C5.75 16.8619 5.86193 16.75 6 16.75C6.13807 16.75 6.25 16.8619 6.25 17Z",cap:!0,join:!0},{d:"M10.125 17H10M10.25 17C10.25 17.1381 10.1381 17.25 10 17.25C9.86193 17.25 9.75 17.1381 9.75 17C9.75 16.8619 9.86193 16.75 10 16.75C10.1381 16.75 10.25 16.8619 10.25 17Z",cap:!0,join:!0}],search:[{d:"M17 17L21 21",cap:!0,join:!0},{d:"M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z",cap:!0,join:!0}],cross:[{d:"M6 6L18 18M18 6L6 18",cap:!0,join:!0}]};function b({name:t,size:a=13,weight:i=1.9}){return e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",color:"currentColor",stroke:"currentColor",strokeWidth:i,"aria-hidden":"true",children:T[t].map(({d:r,cap:s,join:n},o)=>e.jsx("path",{d:r,stroke:"currentColor",strokeWidth:i,strokeLinecap:s?"round":void 0,strokeLinejoin:n?"round":void 0},o))})}function y({status:t,size:a}){return t==="running"?e.jsxs("svg",{className:"mtt-spin",viewBox:"0 0 16 16",width:a,height:a,"aria-hidden":"true",children:[e.jsx("circle",{cx:"8",cy:"8",r:"6",fill:"none",stroke:"currentColor",strokeOpacity:"0.18",strokeWidth:"1.8"}),e.jsx("path",{d:"M8 2a6 6 0 0 1 6 6",fill:"none",stroke:"currentColor",strokeLinecap:"round",strokeWidth:"1.8"})]}):t==="stopped"?e.jsx("i",{className:"mtt-stop"}):e.jsx(b,{name:t==="failed"?"cross":"check",size:a,weight:a===14?2.2:2.4})}const w=t=>(Math.max(0,t)/1e3).toFixed(1)+"s";function P({part:t,zh:a}){const i=m.useId(),r=[...new Map(t.tools.map(l=>[l.id,l])).values()],s=r.length,n=r.filter(l=>l.status==="failed").length,o=r.some(l=>l.status==="running"),c=o?"running":n?"failed":r.some(l=>l.status==="stopped")?"stopped":"done",[p,u]=m.useState(),[v,f]=m.useState(o||!!n);if(m.useEffect(()=>{if(o||n){f(!0);return}const l=setTimeout(()=>f(!1),650);return()=>clearTimeout(l)},[o,n]),!s)return null;const g=p??v,x=w(Math.max(...r.map(l=>l.ms))),d=a?{running:"运行中",done:"完成",failed:"失败",stopped:"已停止"}:{running:"running",done:"done",failed:"failed",stopped:"stopped"},h=t.title??(o?a?`正在运行 ${s} 个工具`:s===1?"Running 1 tool":`Running ${s} tools in parallel`:a?`已运行 ${s} 个工具 · ${x}`:`Ran ${s} tool${s===1?"":"s"} · ${x}`)+(n?a?` · ${n} 项失败`:` · ${n} failed`:c==="stopped"?" · "+d.stopped:"");return e.jsxs("div",{className:"mtt-tools","data-open":g,"data-state":c,children:[e.jsxs("button",{type:"button",className:"mtt-head","aria-expanded":g,"aria-controls":i,onClick:()=>u(!g),children:[e.jsx("span",{className:"mtt-glyph","aria-hidden":"true",children:e.jsx(y,{status:c,size:14})}),e.jsx("span",{className:"mtt-title","data-text":h,"data-shimmer":o||void 0,children:h},h),e.jsx("span",{className:"mtt-chevron","aria-hidden":"true",children:e.jsx(b,{name:"right",size:12})})]}),e.jsx("div",{className:"mtt-wrap",id:i,inert:!g,children:e.jsx("ul",{className:"mtt-list",children:r.map(l=>e.jsxs("li",{className:"mtt-tool","data-status":l.status,children:[e.jsx("span",{className:"mtt-mark","aria-hidden":"true",children:e.jsx(y,{status:l.status,size:12})}),e.jsx("span",{className:"mtt-icon","aria-hidden":"true",children:e.jsx(b,{name:l.icon??"file"})}),e.jsxs("span",{className:"mtt-label",dir:"auto",title:l.error?l.label+" · "+l.error:l.label,children:[l.label,l.error&&e.jsxs("span",{className:"mtt-error",children:[" · ",l.error]})]}),e.jsx("span",{className:"mtt-time",children:w(l.ms)}),e.jsx("span",{className:"mtt-sr",children:", "+d[l.status]})]},l.id))})})]})}function L({part:t,zh:a}){const{title:i,status:r,total:s,done:n,onOpen:o}=t,c=a?`共 ${s} 步，完成 ${n} 步`:`${n} of ${s} steps`,p=s>0?Math.min(1,Math.max(0,n/s)):0;return e.jsxs("div",{className:"mtt-card",onClick:o,"data-action":!!o,children:[e.jsxs("svg",{className:"mtt-ring",viewBox:"0 0 14 14",width:"14",height:"14","aria-hidden":"true",style:{color:t.color==="orange"?"var(--tt-orange)":"var(--tt-amber)"},children:[e.jsx("circle",{cx:"7",cy:"7",r:"6",fill:"none",stroke:"currentColor",strokeWidth:"1.5"}),e.jsx("circle",{cx:"7",cy:"7",r:"2",fill:"none",stroke:"currentColor",strokeWidth:"4",strokeDasharray:`${p*4*Math.PI} ${4*Math.PI}`,transform:"rotate(-90 7 7)"})]}),e.jsxs("span",{className:"mtt-main",children:[e.jsx("span",{className:"mtt-name",dir:"auto",title:i,children:i}),e.jsx("span",{className:"mtt-status",dir:"auto",children:r})]}),s>0&&e.jsxs("span",{className:"mtt-count","aria-label":c,children:[n,"/",s]}),o&&e.jsx("button",{type:"button",className:"mtt-button","aria-label":(a?"打开 "+i+"，":`Open ${i} in Tasks – `)+r+(s>0?", "+c:""),children:a?"打开":"Open"})]})}function A({part:t,zh:a}){const{run:i,busy:r,failed:s}=M(),n=t.kind==="receipt",o=n?t.status==="unknown"?t.onRecover:void 0:t.onRetry,c=a?{accepted:"已接收，等待读取","picked-up":"已读取",unknown:"回执待确认",rejected:"未接收"}:{accepted:"Accepted, awaiting pickup","picked-up":"Picked up",unknown:"Receipt unknown",rejected:"Rejected"};return e.jsxs("div",{className:"mtt-note","data-error":!n||t.status==="rejected",children:[e.jsxs("span",{children:[n&&c[t.status]+" · ",t.text]}),o&&e.jsx("button",{className:"mtt-button",type:"button",disabled:r,onClick:()=>void i(o),children:r?"…":n?a?"核对回执":"Check receipt":a?"重试":"Retry"}),s&&o&&e.jsx("span",{role:"alert",children:a?"未成功，请重试":"Failed. Try again."})]})}function $({part:t,zh:a,streaming:i,markdown:r}){const s=a?"zh":"en";switch(t.kind){case"text":{if(t.format==="markdown")return e.jsx(I,{...r,text:t.text,streaming:i,locale:s});const n=t.text.split(/\n\n+/);return e.jsx("div",{className:"mtt-text",dir:"auto",children:n.map((o,c)=>e.jsxs("p",{children:[o,i&&c===n.length-1&&e.jsx("span",{className:"mtt-caret","aria-hidden":"true"})]},c))})}case"tools":return e.jsx(P,{part:t,zh:a});case"task":return e.jsx(L,{part:t,zh:a});case"reasoning":return e.jsx(R,{...t.summary,locale:s});case"compaction":return e.jsx(q,{event:{...t.event,id:t.id},locale:s});case"approval":{const n=t.request;return!n.onDecision&&(!n.status||n.status==="pending")?e.jsxs("div",{className:"mtt-note",children:[a?"等待审批":"Approval pending"," · ",n.title]}):e.jsx(S,{...n,requestId:t.id,locale:s,timeoutSec:0,shortcuts:!1})}case"receipt":case"error":return e.jsx(A,{part:t,zh:a});case"custom":return e.jsx(e.Fragment,{children:t.content})}}function D({turn:t,zh:a,markdown:i}){const r=C(t.parts);return e.jsxs(e.Fragment,{children:[t.prompt!=null&&e.jsxs("div",{className:"mtt-user","data-status":"sent",children:[e.jsx("span",{className:"mtt-sr",children:a?"你说：":"You said:"}),e.jsx("p",{dir:"auto",className:"mtt-bubble",children:t.prompt})]}),(r.length>0||t.streaming)&&e.jsxs("div",{className:"mtt-agent","data-streaming":t.streaming||void 0,children:[e.jsxs("span",{className:"mtt-who",children:[e.jsx("span",{className:"mtt-avatar","aria-hidden":"true","data-busy":t.streaming||void 0,children:Array.from({length:9},(s,n)=>e.jsx("i",{"data-on":n%2===0||void 0,style:{animationDelay:(Math.floor(n/3)+n%3)*90+"ms"}},n))}),t.agent??(a?"协调助手":"Orchestrator"),t.at&&e.jsx("time",{className:"mtt-at",dateTime:t.dateTime,children:t.at})]}),r.map((s,n)=>e.jsx($,{part:s,zh:a,streaming:!!t.streaming&&n===r.length-1,markdown:i},s.id))]})]})}function k(t){return e.jsx(E,{...t},t.threadId)}function E({turns:t,locale:a,label:i,maxHeight:r,markdown:s}){const n=a==="zh",o=C(t),c=m.useRef(null),p=m.useRef(null),u=m.useRef(!0),[v,f]=m.useState(!1),g=d=>d.scrollHeight-d.clientHeight-d.scrollTop<24;function x(){const d=c.current;u.current=!0,d.scrollTop=d.scrollHeight,f(!1)}return m.useLayoutEffect(()=>{r!=null&&u.current&&x()},[t,r]),m.useLayoutEffect(()=>{if(r==null)return;const d=new ResizeObserver(()=>{(u.current||g(c.current))&&x()});return d.observe(p.current),d.observe(c.current),x(),()=>d.disconnect()},[r]),e.jsxs("div",{className:"mtt mui-anim",children:[e.jsx(j,{name:"thread-transcript",css:H}),e.jsx("div",{ref:c,style:{maxHeight:r},className:"mtt-scroll",tabIndex:r!=null?0:void 0,onKeyDown:d=>{d.key==="End"&&d.target===d.currentTarget&&(d.preventDefault(),x())},onScroll:d=>{const h=d.currentTarget;u.current=g(h),f(!u.current)},children:e.jsx("div",{className:"mtt-col",ref:p,role:"log","aria-live":"polite","aria-label":i??(n?"对话记录":"Conversation"),"aria-busy":o.some(d=>d.streaming),children:o.map(d=>e.jsx(D,{turn:d,zh:n,markdown:s},d.id))})}),v&&r!=null&&e.jsxs("button",{type:"button",className:"mtt-jump","aria-keyshortcuts":"End",onClick:()=>{var d;x(),(d=c.current)==null||d.focus({preventScroll:!0})},children:[n?"回到最新消息":"Jump to latest"," ↓"]})]})}const H=`
.mtt{
 --tt-ink:rgba(0,0,0,.88);--tt-text:rgba(0,0,0,.61);--tt-muted:var(--mui-muted);--tt-faint:var(--mui-faint);
 --tt-chip:rgba(0,0,0,.04);--tt-hover:rgba(0,0,0,.03);--tt-line:rgba(0,0,0,.06);--tt-card:#fff;
 --tt-purple:#a651f0;--tt-green:#5fc88a;--tt-orange:#f28a2e;--tt-amber:#e8b000;--tt-red:#f04438;--tt-focus:rgba(0,96,226,.7);
 --tt-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --tt-raised:0 0 0 .5px rgba(0,0,0,.1),0 2px 6px -1px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.05);
 --tt-out:cubic-bezier(.23,1,.32,1);
 container:mtt / inline-size;position:relative;min-width:0;width:100%;text-align:left;letter-spacing:normal;
 font:400 14px/1.6 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tt-ink)
}
[data-agent-tones="reference"] .mtt{background:#fff;--tt-muted:rgba(0,0,0,.45);--tt-faint:rgba(0,0,0,.27)}
[data-theme=dark] .mtt{
 --tt-ink:rgba(255,255,255,.9);--tt-text:rgba(255,255,255,.62);--tt-chip:rgba(255,255,255,.06);--tt-hover:rgba(255,255,255,.05);--tt-line:rgba(255,255,255,.08);--tt-card:#1b1b1e;
 --tt-purple:#b98af0;--tt-green:#7dcf9f;--tt-orange:#f2a15c;--tt-amber:#e6c24d;--tt-red:#ff6b5f;--tt-focus:rgba(77,141,255,.8);
 --tt-shadow:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4);
 --tt-raised:0 0 0 .5px rgba(255,255,255,.16),0 2px 6px rgba(0,0,0,.4)
}
[data-theme=dark] [data-agent-tones=reference] .mtt,[data-theme=dark][data-agent-tones=reference] .mtt{background:#141416;--tt-muted:rgba(255,255,255,.45);--tt-faint:rgba(255,255,255,.28)}
.mtt :where([class^=mtt-],.mtt-tools *,.mtt-avatar i){box-sizing:border-box}
.mtt-scroll{overflow:auto;overscroll-behavior:contain;overflow-anchor:none}
.mtt-col,.mtt-user,.mtt-agent,.mtt-tools,.mtt-main{display:flex;flex-direction:column;min-width:0}
.mtt-col{max-width:728px;margin:0 auto;gap:24px;padding:24px 24px 32px}
.mtt-user,.mtt-agent{animation:mtt-in 420ms var(--tt-out) both;overflow-wrap:anywhere}
.mtt-user{align-items:flex-end;gap:6px}
.mtt-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mtt .mtt-bubble{max-width:80%;margin:0;padding:8px 14px;background:var(--tt-chip);border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;transition:opacity .2s}
.mtt-agent{gap:12px}
.mtt-who,.mtt-tool,.mtt-card,.mtt-note{display:flex;align-items:center;gap:8px}
.mtt-who{height:22px;font-size:13px;font-weight:500}
.mtt-avatar{display:grid;flex:none;place-content:center;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;gap:1.5px;width:16px;height:16px}
.mtt-avatar i{background:var(--tt-purple);border-radius:.75px;opacity:0}
.mtt-avatar i[data-on]{opacity:1}
.mtt-avatar[data-busy] i{animation:mtt-pixel 1.2s ease-in-out both infinite}
.mtt-avatar[data-busy] i:not([data-on]){opacity:.16}
.mtt-at,.mtt-time,.mtt-count{color:var(--tt-faint);font-size:12px;font-weight:400;font-variant-numeric:tabular-nums;flex:none}
.mtt-text{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.mtt-text p{margin:0;white-space:pre-line}
.mtt-caret{display:inline-block;width:2px;height:1.05em;margin-left:3px;vertical-align:-.16em;border-radius:1px;background:var(--tt-ink);animation:mtt-caret 1.1s ease-in-out infinite}
.mtt-tools{align-items:flex-start}
.mtt :is(.mtt-head,.mtt-button,.mtt-jump){
 cursor:pointer;display:inline-flex;align-items:center;font:inherit;font-size:13px;
 border:none;background:none;box-shadow:none;border-radius:6px;height:28px;max-width:100%;margin:0
}
.mtt :is(.mtt-head,.mtt-button,.mtt-jump,.mtt-scroll):focus-visible{outline:2px solid var(--tt-focus);outline-offset:2px}
.mtt .mtt-scroll:focus-visible{outline-offset:-2px}
.mtt .mtt-head{margin-left:-8px;padding:0 8px;gap:8px;color:var(--tt-muted);transition:color 140ms,background-color 140ms}
.mtt .mtt-head:hover{color:var(--tt-text);background:var(--tt-hover)}
.mtt-glyph,.mtt-chevron,.mtt-mark,.mtt-icon{display:grid;flex:none;place-items:center;color:var(--tt-faint)}
.mtt-glyph,.mtt-mark{width:14px;height:14px;color:var(--tt-muted)}
.mtt-mark{width:12px;height:12px}
.mtt-tools[data-state=done] .mtt-glyph,.mtt-tool[data-status=done] .mtt-mark{color:var(--tt-green)}
.mtt-tools[data-state=failed] .mtt-glyph,.mtt-tool[data-status=failed] .mtt-mark{color:var(--tt-red)}
.mtt-title,.mtt-label,.mtt-name{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
.mtt-title{position:relative;animation:mtt-fade 320ms ease both}
.mtt-title[data-shimmer]::after{content:attr(data-text) / "";position:absolute;inset:0;color:transparent;background:linear-gradient(90deg,transparent 38%,var(--tt-card) 50%,transparent 62%) no-repeat 0 0/300% 100%;background-clip:text;pointer-events:none;animation:mtt-sweep 1.8s linear infinite}
.mtt-chevron{opacity:0;transition:opacity 140ms,transform 240ms var(--tt-out)}
.mtt-head:is(:hover,:focus-visible) .mtt-chevron{opacity:1}
.mtt-tools[data-open=true] .mtt-chevron{transform:rotate(90deg)}
.mtt-wrap{display:grid;grid-template-rows:1fr;width:100%;transition:grid-template-rows 460ms var(--tt-out),opacity 300ms}
.mtt-tools[data-open=false] .mtt-wrap{grid-template-rows:0fr;opacity:0}
.mtt .mtt-list{min-height:0;list-style:none;margin:0 0 0 7px;padding:0 0 0 12px;overflow:hidden;box-shadow:inset 1px 0 0 var(--tt-line)}
.mtt-tool{height:28px;font-size:13px;color:var(--tt-text);transition:transform 460ms var(--tt-out)}
.mtt-tools[data-open=false] .mtt-tool{transform:translateY(-4px)}
.mtt-tool[data-status=done] .mtt-mark{animation:mtt-pop 320ms var(--tt-out) both}
.mtt-tool[data-status=running] .mtt-label{color:var(--tt-ink)}
.mtt-label,.mtt-main{flex:1}
.mtt-error{color:var(--tt-muted)}
.mtt-spin{animation:mtt-spin .8s linear infinite}
.mtt-stop{width:7px;height:7px;border-radius:1.5px;background:var(--tt-faint)}
.mtt-card{min-height:52px;gap:12px;padding:8px 8px 8px 12px;border-radius:10px;background:var(--tt-card);box-shadow:var(--tt-shadow);transition:box-shadow 140ms;animation:mtt-in 380ms var(--tt-out) both}
.mtt-card[data-action=true]{cursor:pointer}
.mtt-card[data-action=true]:hover{box-shadow:var(--tt-raised)}
.mtt-card+.mtt-card{margin-top:-4px}
.mtt-ring{flex:none}
.mtt-name{font-size:13px;font-weight:500;line-height:20px}
.mtt-status{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;line-height:16px;color:var(--tt-muted)}
.mtt .mtt-button,.mtt .mtt-jump{justify-content:center;flex:none;gap:6px;padding:0 10px;font-weight:500;color:var(--tt-text);white-space:nowrap;transition:box-shadow 140ms,background-color 140ms,filter 140ms}
.mtt .mtt-button:hover{color:var(--tt-ink);background:var(--tt-chip)}
.mtt .mtt-button:active{transform:scale(.97)}
.mtt .mtt-jump{background:var(--tt-card);box-shadow:var(--tt-raised);border-radius:18px;position:absolute;bottom:12px;left:50%;translate:-50% 0;animation:mtt-in 240ms var(--tt-out) both}
.mtt-note{flex-wrap:wrap;font-size:13px;color:var(--mui-muted)}
.mtt-note::before{content:"";width:6px;height:6px;background:var(--tt-purple);border-radius:50%}
.mtt-note[data-error=true]::before{background:var(--tt-red)}
.mtt-note span{min-width:0;flex:1 1 140px}
.mtt-note [role=alert]{color:var(--mui-red)}
.mtt-agent> :is(.mrs,.mui-ac,.mcx){margin-inline:0}
@keyframes mtt-spin{to{rotate:360deg}}
@keyframes mtt-in{from{opacity:0;transform:translateY(8px)}}
@keyframes mtt-pixel{50%{opacity:.35}}
@keyframes mtt-caret{0%,100%{opacity:.6}50%{opacity:.12}}
@keyframes mtt-pop{from{opacity:0;transform:scale(.4)}}
@keyframes mtt-fade{from{opacity:0}}
@keyframes mtt-sweep{0%{background-position:100% 0}100%{background-position:0 0}}
@container mtt (max-width:560px){.mtt-col{padding:16px 12px 24px;gap:20px}.mtt .mtt-bubble{max-width:88%}}
@container mtt (max-width:400px){.mtt-count{display:none}}
@media(pointer:coarse){.mtt .mtt-button{min-height:36px}}
@media(prefers-reduced-motion:reduce){
 .mtt :is(.mtt-agent,.mtt-user,.mtt-card,.mtt-avatar i,.mtt-title,.mtt-tool .mtt-mark,.mtt-caret,.mtt-jump){animation:none}
 .mtt-tools[data-open=false] .mtt-tool{transform:none}
 .mtt :is(.mtt-wrap,.mtt-tool,.mtt-chevron){transition:none}
 .mtt-title[data-shimmer]::after{display:none}.mtt-caret{opacity:.45}.mtt-spin{animation-duration:2s}
}
`;function K(t,a){return{id:"northwind",seq:1,at:"2:58 PM",prompt:t?"早上好。本周优先处理 Northwind 的数据管道、客户仪表盘和每周更新。API 迁移也别停。":"Morning. Northwind first this week – the ingest pipeline, the client dashboard and the weekly update. Keep the API migration moving on the side.",parts:[{id:"parallel",seq:1,kind:"tools",tools:[{id:"brief",icon:"file",label:t?"阅读 Northwind 简报":"Read the Northwind brief",ms:800,status:"done"},{id:"tasks",icon:"list",label:t?"查看待办任务":"Looked through the open tasks",ms:1400,status:"done"},{id:"history",icon:"chat",label:t?"阅读上周的对话":"Read last week's thread",ms:2100,status:"done"}]},{id:"reply",seq:2,kind:"text",text:t?"已拆成四项任务并行推进。遇到需要你决定的事项时，我再来确认。":"On it. I split it into four tasks and started them side by side – you'll only hear from me when something needs a decision."},{id:"dashboard",seq:3,kind:"task",title:t?"客户仪表盘":"Client dashboard",status:t?"正在绘制空状态":"Drawing the empty states",done:1,total:3,onOpen:()=>a(0)},{id:"api",seq:4,kind:"task",title:t?"API 迁移":"API migration",status:t?"正在迁移内部应用":"Moving our own apps",done:1,total:4,color:"orange",onOpen:()=>a(1)}]}}function O(t,a){const i=[{id:"doc",icon:"file",label:t?"阅读 ingest-design.md":"Read ingest-design.md",ms:1200,status:"done"},{id:"cluster",icon:"terminal",label:t?"检查预发集群":"Checked the staging cluster",ms:2600,status:"done"},{id:"search",icon:"search",label:t?"比较 Kafka、SQS 和 Postgres 队列":"Compared Kafka, SQS and a Postgres queue",ms:4200,status:"done"}],r=t?"预发环境已就绪，负载测试也通过了。还需要你决定服务使用哪种队列。Kafka 能保留一天的事件，方便部署失败后重放。SQS 维护更简单，但无法重放。我建议用 Kafka。":"Staging is ready and the load test holds. One thing I can't decide for you: which queue the service runs on. Kafka keeps a day of events to replay after a bad deploy; SQS is less to run but can't replay. I'd pick Kafka.",s=[];if(a>=0&&s.push({id:"parallel",seq:1,kind:"tools",tools:i.map(n=>a<n.ms?{...n,status:"running",ms:a}:n)}),a>=5200){const n=t?[...r]:r.split(" "),o=2+Math.floor((a-5200)/60*n.length/33);s.push({id:"answer",kind:"text",seq:2,text:n.slice(0,o).join(t?"":" ")})}return a>=7220&&s.push({id:"pipeline",kind:"task",seq:3,title:t?"数据管道":"Ingest pipeline",status:t?"选择队列":"Picking a queue",done:2,total:4}),{id:"deploy",seq:2,at:"6:49 PM",prompt:t?"好，今天把数据管道部署到预发环境，需要我做什么就告诉我。":"Good. Get ingest onto staging today – and tell me what you need from me.",streaming:a>=0&&a<7220,parts:s}}function Z({zh:t}){const a=N(),[i,r]=m.useState(-750);return m.useEffect(()=>{if(a)return;const s=performance.now(),n=setInterval(()=>{const o=performance.now()-s-750;r(o),o>=7220&&clearInterval(n)},60);return()=>clearInterval(n)},[a]),e.jsx(k,{locale:t?"zh":"en",turns:[O(t,a?7500:i)]})}function W({zh:t}){const[a,i]=m.useState("pending"),[r,s]=m.useState(!1),n=a==="approved",o=[{kind:"reasoning",id:"reason",seq:1,summary:{text:t?"先核对支付接口的兼容性，再运行迁移检查。发布范围仅限预发环境。":"Check payment API compatibility, then validate the migration. Limit deployment to staging."}},{kind:"tools",id:"checks",seq:2,tools:[{id:"diff",label:t?"核对接口变更":"Reviewed API changes",status:"done",ms:800,icon:"search"},{id:"tests",label:t?"运行迁移测试":"Ran migration tests",status:"done",ms:2300,icon:"terminal"}]},{kind:"receipt",id:"note",seq:3,status:r?"picked-up":"unknown",text:t?"保留旧版支付接口":"Keep the previous payment endpoint",onRecover:async()=>{await new Promise(c=>setTimeout(c,350)),s(!0)}},{kind:"approval",id:"stage",seq:4,request:{title:t?"部署到预发环境？":"Deploy to staging?",risk:"medium",agent:"Mauvi",command:"deploy payments --env staging",actions:"card",status:a,onDecision:c=>i(c.decision==="approve"?"approved":"denied")}}];return a!=="pending"&&o.push({kind:"compaction",id:"compressed",seq:5,event:{trigger:"auto",beforeTokens:18500,afterTokens:2100,summary:t?"支付接口兼容性测试通过。部署范围限于预发环境。":"Compatibility checks passed. Deployment is scoped to staging."}},{kind:"text",id:"reply",seq:6,format:"markdown",text:n?t?"**预发部署完成。** 24 项测试全部通过。":"**Staging deployed.** All 24 tests passed.":t?"**已取消部署。** 预发环境未改动。":"**Deployment cancelled.** Staging is unchanged."}),e.jsx(k,{maxHeight:530,locale:t?"zh":"en",turns:[{id:"scope",seq:0,agent:"Mauvi",at:"10:18",prompt:t?"支付接口迁移还差什么？":"What remains for the payment API migration?",parts:[{id:"reply",seq:1,kind:"text",text:t?"新接口已经就绪。还要验证旧客户端的兼容性，并在预发环境完成部署检查。":"The new endpoint is ready. We still need to verify older clients and check the deployment in staging."}]},{id:"payments",seq:1,agent:"Mauvi",at:"10:24",prompt:t?"验证支付接口迁移，测试通过后部署到预发环境。":"Verify the payment API migration and deploy to staging if the tests pass.",parts:o}]})}function U({zh:t,detail:a}){const[i,r]=m.useState("history"),[s,n]=m.useState(0);return e.jsxs("div",{className:"mtt-demo",children:[e.jsx(j,{name:"transcript-demo",css:`
          .mtt-demo {
            width: 100%;
            min-width: 0;
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            color: var(--mui-text);
            font: 13px/1.5 var(--mui-font);
          }
          .mtt-controls {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin: 0 12px 8px;
          }
          .mtt-controls :is(button, select),
          .mtt-detail button {
            border: 1px solid var(--mui-border);
            color: inherit;
            background: var(--mui-bg);
            font: inherit;
            border-radius: 8px;
            padding: 5px 9px;
            min-width: 0;
            cursor: pointer;
          }
          .mtt-controls button {
            flex: none;
          }
          .mtt-detail {
            display: grid;
            gap: 6px;
            padding: 14px;
            margin: 0 16px;
            border-radius: 10px;
            background: var(--mui-bg);
            box-shadow: var(--mui-shadow-sm);
            text-align: left;
          }
          .mtt-detail button {
            justify-self: start;
          }
        `}),a&&e.jsxs("div",{className:"mtt-controls",children:[e.jsxs("select",{"aria-label":t?"演示场景":"Demo scenario",value:i,onChange:o=>{r(o.target.value)},children:[e.jsx("option",{value:"history",children:t?"对话与任务":"Conversation and tasks"}),e.jsx("option",{value:"live",children:t?"并行工具与流式回答":"Parallel tools and streaming"}),e.jsx("option",{value:"business",children:t?"Mauvi · 审批与回执":"Mauvi · Approval and receipts"})]}),e.jsx("button",{onClick:()=>{n(o=>o+1)},type:"button",children:t?"重播":"Replay"})]}),i==="live"?e.jsx(Z,{zh:t},s):i==="business"?e.jsx(W,{zh:t},s):e.jsx(B,{zh:t},s)]})}function B({zh:t}){const[a,i]=m.useState(),r=m.useRef(null),s=m.useRef(null),n=K(t,p=>{s.current=document.activeElement instanceof HTMLButtonElement?document.activeElement:null,i(p)}),o=a===void 0?void 0:n.parts[a+2];m.useLayoutEffect(()=>{var p,u;a!==void 0&&(window.matchMedia("(max-width: 900px)").matches||(p=s.current)!=null&&p.matches(":focus-visible"))&&((u=r.current)==null||u.focus())},[a]);function c(){var p;i(void 0),(p=s.current)==null||p.focus()}return e.jsxs(e.Fragment,{children:[e.jsx(k,{turns:[n],locale:t?"zh":"en"}),(o==null?void 0:o.kind)==="task"&&e.jsxs("div",{className:"mtt-detail",ref:r,tabIndex:-1,onKeyDown:p=>{p.key==="Escape"&&c()},role:"region","aria-label":o.title,children:[e.jsx("strong",{children:o.title}),o.status," · ",o.done,"/",o.total,e.jsx("progress",{value:o.done,max:o.total}),e.jsx("span",{children:a===0?t?"下一步：检查无数据和加载失败时的界面。":"Next, review empty and failed states.":t?"下一步：验证客户端兼容性。":"Next, verify client compatibility."}),e.jsx("button",{type:"button",onClick:c,children:t?"关闭":"Close"})]})]})}export{B as History,U as default,O as liveTurn,K as referenceTurn};
