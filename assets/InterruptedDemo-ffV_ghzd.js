import{j as e,r as s,c as le,b as pe,C as de,U as he,u as xe}from"./index-Dav0p0B0.js";import"./react-XC8JrA8A.js";function J({id:r,busy:a}){const c=Array.from(r).reduce((u,p)=>u*31+p.charCodeAt(0)>>>0,0),m=r==="travel"?488:c|16;return e.jsx("span",{className:"mir-mark","data-busy":a?"":void 0,"aria-hidden":"true",children:Array.from({length:9},(u,p)=>e.jsx("i",{"data-on":m&1<<p?"":void 0,style:{animationDelay:120*(Math.floor(p/3)+p%3)+"ms"}},p))})}function fe(r){var a;return typeof Intl.Segmenter!="function"?((a=r.match(/\S+/gu))==null?void 0:a.length)??0:Array.from(new Intl.Segmenter(void 0,{granularity:"word"}).segment(r)).filter(c=>c.isWordLike).length}function ge(r){const a=Math.max(0,Math.round(r));return Math.floor(a/60)+":"+String(a%60).padStart(2,"0")}function ve(r){return e.jsx(be,{...r},r.runId)}function be(r){var ie;const{agent:a={id:"agent",name:"Agent"},prompt:c,answer:m="",status:u="idle",steers:p=[],queue:b=[],took:n,context:N,locale:f}=r,t=f==="zh",x=s.useId(),q=s.useRef(null),v=s.useRef(null),P=s.useRef(null),w=s.useRef(null),[V,A]=s.useState(""),[R,k]=s.useState(!1),[E,B]=s.useState(r.defaultMode??"act"),[T,W]=s.useState(r.defaultPermission??"ask"),C=r.mode??E,y=r.permission??T,{busy:j,failed:o,run:g}=le(),d=u==="running",M=u==="stopped"||u==="error",L=u==="error",F=V.trim(),H=d?m?(t?"正在撰写":"Writing")+(p.length?t?" · 已调整":" · steered":""):t?"正在思考":"Thinking":L?t?"连接中断":"Connection lost":u==="stopped"?t?"已停止":"Stopped":u==="done"?t?"已完成":"Done":"",K=Math.min(1,Math.max(0,N??0)),O=Math.round(K*100)+"%",U=12*Math.PI,Y=["ask","edits","full"],z={ask:t?"先询问":"Ask first",edits:t?"自动编辑":"Auto-edit",full:t?"完全访问":"Full access"},h={ask:t?"每次更改前询问":"Asks before every change",edits:t?"自动编辑文件，其他操作需询问":"Edits files, asks for the rest",full:t?"无需询问即可执行命令":"Runs commands without asking"},D={ask:e.jsx(je,{}),edits:e.jsx(Se,{}),full:e.jsx(Ne,{})},S=M?fe(m):0,Z=M?S?H+(t?" · "+S+" 个词":" at "+S+(S===1?" word":" words")):L?H:t?"回答前已停止":"Stopped before it answered":u==="done"&&n!=null?(t?"用时 ":"Done in ")+ge(n):H,G=[...p].sort((i,l)=>i.at-l.at).map(i=>({...i,at:Math.max(0,Math.min(m.length,i.at))})),$=s.useRef(0);s.useLayoutEffect(()=>{const i=q.current,l=i.scrollHeight-i.clientHeight;Math.min($.current,l)-i.scrollTop<20&&(i.scrollTop=i.scrollHeight),$.current=l},[c,m,u,p.length]),s.useLayoutEffect(()=>{var i,l;if(R){if(C==="chat"){k(!1);return}(l=(i=P.current)==null?void 0:i.querySelector("[aria-checked=true]"))==null||l.focus({preventScroll:!0})}},[R,C]),pe(R,()=>k(!1),{inside:()=>[P.current],trigger:()=>w.current,onFocusOut:!0});function ee(){var i;k(!1),(i=w.current)==null||i.focus({preventScroll:!0})}function Q(i){!j&&i&&g(i)}function _(i=!1){const l=d?i?r.onQueue:r.onSteer:r.onSend;!F||!l||j||g(()=>l(F),()=>{var I;A(te=>te.trim()===F?"":te),(I=v.current)==null||I.focus()})}function ue(i){i.defaultPrevented||i.nativeEvent.isComposing||i.keyCode===229||(i.key==="Escape"&&(R||d)?(i.preventDefault(),i.stopPropagation(),R?ee():i.repeat||Q(r.onStop)):i.key==="Enter"&&i.target===v.current&&!i.shiftKey?(i.preventDefault(),i.repeat||_(i.altKey)):R&&he(i,P.current,"button"))}function re(i){var l;C!==i&&(B(i),(l=r.onModeChange)==null||l.call(r,i))}return e.jsxs("section",{className:"mir mui-anim "+(r.className??""),"data-status":u,"aria-label":a.name+(t?" 运行":" run"),onKeyDown:ue,children:[e.jsx(de,{name:"InterruptedPanel",css:ce}),e.jsx("div",{className:"mir-log",ref:q,tabIndex:0,role:"region","aria-label":t?"对话":"Conversation",onScroll:i=>{const l=i.currentTarget;$.current=l.scrollHeight-l.clientHeight},children:c?e.jsxs("div",{className:"mir-turn",children:[e.jsx("p",{className:"mir-you",children:c}),e.jsxs("div",{className:"mir-agent",children:[e.jsx(J,{id:a.id,busy:d}),e.jsx("span",{className:"mir-name",title:a.name,children:a.name}),e.jsx("span",{className:"mir-state","data-tone":L?"alert":void 0,children:H})]}),e.jsx("div",{className:"mir-answer","data-empty":m?void 0:"",children:m?e.jsxs(e.Fragment,{children:[G.map((i,l)=>{var I;return e.jsxs(s.Fragment,{children:[e.jsx("span",{children:m.slice(((I=G[l-1])==null?void 0:I.at)??0,i.at)}),e.jsxs("span",{className:"mir-steer",title:(t?"已调整指令：":"You steered: ")+i.text,children:[e.jsx(se,{}),e.jsx("span",{children:i.text})]})]},l)}),e.jsx("span",{children:m.slice(((ie=G.at(-1))==null?void 0:ie.at)??0)}),d?e.jsx("span",{className:"mir-caret","aria-hidden":"true"}):M?e.jsx("span",{className:"mir-cut","data-tone":L?"alert":void 0,"aria-hidden":"true"}):null]}):d?e.jsxs("span",{className:"mir-dots","aria-hidden":"true",children:[e.jsx("i",{}),e.jsx("i",{}),e.jsx("i",{})]}):null}),e.jsxs("div",{className:"mir-after",children:[e.jsx("span",{className:"mir-note","data-keys":d?"":void 0,children:d?e.jsxs(e.Fragment,{children:[e.jsx("kbd",{children:"Esc"}),t?" 停止":" to stop"]}):Z}),(M||u==="done")&&e.jsxs("span",{className:"mir-acts",children:[M&&e.jsxs("button",{type:"button",className:"mir-act","data-main":"",disabled:j||!r.onResume,onClick:()=>Q(r.onResume),children:[e.jsx(me,{}),t?"继续":"Resume"]}),e.jsxs("button",{type:"button",className:"mir-act",disabled:j||!r.onRetry,onClick:()=>Q(r.onRetry),children:[e.jsx(Me,{}),t?"重试":"Retry"]}),M&&e.jsxs("button",{type:"button",className:"mir-act",disabled:j||!r.onDismiss,onClick:()=>Q(r.onDismiss),children:[e.jsx(ne,{}),t?"关闭":"Dismiss"]})]})]})]},c):e.jsxs("div",{className:"mir-empty",children:[e.jsx(J,{id:a.id}),e.jsx("p",{children:t?"向 "+a.name+" 提问，随时调整指令或停止。":e.jsxs(e.Fragment,{children:["Ask ",a.name," anything – steer it or stop it while it works."]})})]})}),e.jsxs("div",{className:"mir-composer",children:[!!b.length&&e.jsx("ul",{className:"mir-queue","aria-label":t?"排队消息":"Queued messages",children:b.map((i,l)=>e.jsxs("li",{className:"mir-queued",children:[e.jsx(ae,{}),e.jsx("span",{className:"mir-queued-text",title:i.text,children:i.text}),e.jsx("span",{className:"mir-queued-n",children:l?"#"+(l+1):t?"下一条":"Next"}),e.jsx("button",{className:"mir-icon",type:"button",disabled:j||!r.onUnqueue,"aria-label":t?"移除“"+i.text+"”":"Remove “"+i.text+"” from the queue",onClick:()=>Q(()=>{var I;return(I=r.onUnqueue)==null?void 0:I.call(r,i.id)}),children:e.jsx(ne,{})})]},i.id))}),e.jsxs("div",{className:"mir-write",onClick:i=>{var l;i.target===i.currentTarget&&((l=v.current)==null||l.focus())},children:[e.jsx("textarea",{ref:v,className:"mir-field",rows:2,value:V,onChange:i=>A(i.target.value),"aria-describedby":x+"-keys","aria-label":d?t?"调整指令或排队":"Steer or queue a message":t?"消息":"Message",placeholder:r.placeholder??(d?t?"调整指令，或将下一条消息排队…":"Steer the agent, or queue what's next…":t?"向智能体提问…":"Ask the agent…")}),e.jsx("span",{className:"mir-sr",id:x+"-keys",children:d?t?"回车调整指令，Alt 回车排队，Esc 停止":"Enter steers the agent now, Option Enter queues the message, Escape stops the run":t?"回车发送，Shift 回车换行":"Enter sends, Shift Enter adds a line"}),e.jsxs("div",{className:"mir-tools",children:[e.jsxs("div",{className:"mir-left",children:[e.jsx("div",{role:"radiogroup","aria-label":t?"模式":"Mode",className:"mir-mode",onKeyDown:i=>{var l;if(i.key==="ArrowLeft"||i.key==="ArrowRight"){i.preventDefault();const I=C==="act"?"chat":"act";re(I),(l=i.currentTarget.querySelector("[data-mode="+I+"]"))==null||l.focus()}},children:["chat","act"].map(i=>e.jsx("button",{type:"button","data-mode":i,role:"radio","aria-checked":C===i,tabIndex:C===i?0:-1,onClick:()=>re(i),children:i==="chat"?t?"聊天":"Chat":t?"执行":"Act"},i))}),e.jsxs("div",{className:"mir-perm-wrap",children:[e.jsxs("button",{type:"button",ref:w,className:"mir-perm","aria-haspopup":"menu","aria-expanded":R,"aria-controls":x+"-menu","aria-label":(t?"权限：":"Permissions: ")+z[y],"data-tone":y==="full"?"alert":void 0,title:C==="chat"?t?"聊天模式不会执行操作":"Chat only answers – it never changes anything":h[y],disabled:C==="chat",onClick:()=>k(!R),children:[D[y],e.jsx("span",{className:"mir-perm-label",children:z[y]}),e.jsx(ke,{})]}),R&&e.jsx("div",{className:"mir-menu",id:x+"-menu",ref:P,role:"menu","aria-label":t?"智能体权限":"What the agent may do",children:Y.map(i=>e.jsxs("button",{type:"button",role:"menuitemradio",tabIndex:-1,className:"mir-item","aria-checked":i===y,"data-tone":i==="full"?"alert":void 0,onClick:()=>{var l;W(i),(l=r.onPermissionChange)==null||l.call(r,i),ee()},children:[e.jsx("span",{className:"mir-item-icon",children:D[i]}),e.jsxs("span",{className:"mir-item-text",children:[e.jsx("span",{children:z[i]}),e.jsx("span",{children:h[i]})]}),e.jsx("span",{className:"mir-item-check",children:y===i&&e.jsx(X,{})})]},i))})]})]}),e.jsxs("div",{className:"mir-right",children:[N!=null&&e.jsxs("span",{className:"mir-ctx","data-high":K>=.8?"":void 0,title:O+(t?" 的上下文已用":" of the context window in use"),children:[e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 16 16","aria-hidden":"true",children:[e.jsx("circle",{className:"mir-ctx-track",cx:"8",cy:"8",r:"6"}),e.jsx("circle",{className:"mir-ctx-fill",cx:"8",cy:"8",r:"6",strokeDasharray:K*U+" "+U,transform:"rotate(-90 8 8)"})]}),e.jsx("span",{children:O}),e.jsx("span",{className:"mir-sr",children:t?" 已使用上下文":" of the context in use"})]}),d&&F?e.jsxs(e.Fragment,{children:[e.jsxs("button",{className:"mir-btn",type:"button",title:t?"排队 (Alt Enter)":"Queue for when the run is done (⌥ Enter)",disabled:j||!r.onQueue,onClick:()=>_(!0),children:[e.jsx(ae,{}),t?"排队":"Queue"]}),e.jsxs("button",{className:"mir-btn",type:"button","data-solid":"",title:t?"调整指令 (Enter)":"Steer the agent now (Enter)",disabled:j||!r.onSteer,onClick:()=>_(),children:[e.jsx(se,{}),t?"调整":"Steer"]})]}):e.jsx("button",{className:"mir-round",type:"button","data-stop":d?"":void 0,title:d?t?"停止 (Esc)":"Stop (Esc)":t?"发送 (Enter)":"Send (Enter)","aria-label":d?t?"停止运行 (Esc)":"Stop the run (Esc)":t?"发送 (Enter)":"Send (Enter)",disabled:j||(d?!r.onStop:!F||!r.onSend),onClick:()=>d?Q(r.onStop):_(),children:d?e.jsx(Ce,{}):e.jsx(Le,{})})]})]})]})]}),e.jsx("p",{className:"mir-sr",role:"status","aria-live":"polite",children:(H?a.name+(t?"：":": ")+H:"")+(b.length?t?"，"+b.length+" 条排队":", "+b.length+" queued":"")}),o&&e.jsx("p",{role:"alert",className:"mir-error",children:t?"操作失败，请重试。":"Action failed. Please try again."})]})}function we(r){const{taskId:a,checkpoint:c}=r;return e.jsx(ye,{...r},JSON.stringify([a,c==null?void 0:c.phase,c==null?void 0:c.callId]))}function ye({taskId:r,checkpoint:a,onContinue:c,onResolve:m,onChanged:u,locale:p,className:b}){const n=p==="zh",N=s.useId(),f=(a==null?void 0:a.phase)==="executing",t=a==null?void 0:a.callId,[x,q]=s.useState(),[v,P]=s.useState(!1),[w,V]=s.useState(!1),[A,R]=s.useState(),{busy:k,failed:E,waiting:B,run:T}=le({until:a}),W=s.useRef(null),C=s.useRef(!1),y=s.useRef(null),j=s.useRef(null),o=!r.trim()||f&&!(t!=null&&t.trim()),g=f?!!m:!!c,d=E&&x===A,M=[[n?"工具":"Tool",(a==null?void 0:a.tool)||(n?"未知工具":"Unknown tool")],[n?"调用 ID":"Call ID",t!=null&&t.trim()?t:n?"接口未返回":"Unavailable"],[n?"参数摘要":"Arguments",(a==null?void 0:a.argsSummary)||"—"],[n?"中断原因":"Reason",(a==null?void 0:a.reason)||"—"]],L=[["occurred",n?"已执行":"Already ran",n?"记录执行结果，不再重复调用。":"Record the result without repeating the call."],["not-run",n?"未执行":"Did not run",n?"重新进入审批，不会自动执行。":"Request approval again before execution."]],F=f?n?"核对工具执行":"Verify tool execution":n?"任务已中断":"Task interrupted",H=f?v?x==="occurred"?n?"记录并继续":"Record and resume":x==="not-run"?n?"重新请求审批":"Request approval":n?"提交核对结果":"Submit outcome":n?"核对结果":"Review outcome":n?"继续任务":"Resume task",K=x==="not-run"?n?"已提交核对，任务将重新进入审批。":"Outcome recorded. The task will return to approval.":n?"任务已重新排队，请确认终端执行器正在运行。":"Task requeued. Check that the terminal runner is online.";s.useLayoutEffect(()=>{var h,D,S,Z;w?(h=j.current)==null||h.focus({preventScroll:!0}):v?(S=(D=y.current)==null?void 0:D.querySelector("input"))==null||S.focus({preventScroll:!0}):C.current&&((Z=W.current)==null||Z.focus({preventScroll:!0}),C.current=!1)},[v,w]);function O(){k||(q(void 0),C.current=!0,P(!1))}function U(){if(!(k||B||w||o||!g)){if(f&&!v){P(!0);return}f&&(!x||!t)||(R(x),T(()=>{const h=S=>S&&typeof S=="object"&&"ok"in S&&S.ok===!1?!1:S,D=f?m(r,t,x):c(r);return D instanceof Promise?D.then(h):h(D)},()=>{V(!0),u==null||u()}))}}const Y=h=>/^[a-zA-Z0-9_][a-zA-Z0-9_.:-]*$/.test(h),z=Y(r)?f?t&&Y(t)&&x?"mauvi task continue "+r+" --resolve-effect "+t+" "+x:null:"mauvi task continue "+r:null;return e.jsxs("section",{className:"mir mir-recovery mui-anim "+(b??""),"aria-labelledby":N+"-title","data-status":w?"done":"stopped",onKeyDown:h=>{v&&!w&&!k&&h.key==="Escape"&&(h.preventDefault(),h.stopPropagation(),O())},children:[e.jsx(de,{name:"InterruptedPanel",css:ce}),e.jsxs("div",{className:"mir-review",children:[e.jsxs("div",{className:"mir-agent",children:[e.jsx(J,{id:r}),e.jsx("h3",{className:"mir-name",tabIndex:-1,id:N+"-title","data-assignment-id":r,"data-call-id":t,children:F}),e.jsx("span",{className:"mir-state",children:w?n?"已提交":"Submitted":n?"已停止":"Stopped"})]}),w?e.jsxs("p",{className:"mir-success",role:"status",ref:j,tabIndex:-1,children:[e.jsx(X,{}),K]}):e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"mir-explain",children:f?n?"任务在工具执行期间中断。请先检查实际结果，避免重复执行或遗漏操作。":"The task stopped during a tool call. Check the result before proceeding to avoid repeating or skipping the action.":n?"任务在工具执行前中断，可从上次安全状态重新排队。":"The task stopped before the tool ran. Resume from the last safe checkpoint."}),f?e.jsx("dl",{className:"mir-details",children:M.map(([h,D])=>e.jsxs("div",{children:[e.jsx("dt",{children:h}),e.jsx("dd",{dir:"auto",children:D})]},h))}):(a==null?void 0:a.reason)&&e.jsx("p",{className:"mir-reason",children:a.reason}),v&&e.jsxs("fieldset",{className:"mir-outcomes",ref:y,disabled:k||B,children:[e.jsx("legend",{children:n?"这次工具调用是否已经执行？":"Did this tool call run?"}),L.map(([h,D,S])=>e.jsxs("label",{className:"mir-item","data-selected":x===h||void 0,children:[e.jsx("input",{type:"radio",name:N,value:h,checked:x===h,onChange:()=>q(h)}),e.jsxs("span",{className:"mir-item-text",children:[e.jsx("span",{children:D}),e.jsx("span",{children:S})]})]},h))]}),o?e.jsx("p",{role:"alert",className:"mir-error",children:r.trim()?n?"缺少调用 ID，无法提交核对结果。":"A call ID is required to submit the outcome.":n?"缺少任务 ID，无法提交。":"A task ID is required."}):g?d?e.jsx("p",{role:"alert",className:"mir-error",children:n?"提交失败，请重试。":"Submission failed. Try again."}):B?e.jsx("p",{role:"status",className:"mir-explain",children:n?"等待确认…":"Awaiting confirmation…"}):null:e.jsx("p",{className:"mir-error",children:n?"当前仅可查看。":"Read only"})]})]}),!w&&e.jsx("div",{className:"mir-composer",children:e.jsxs("div",{className:"mir-after",children:[z&&e.jsxs("details",{children:[e.jsx("summary",{children:n?"等价 CLI":"CLI command"}),e.jsx("code",{dir:"ltr",children:z})]}),e.jsxs("span",{className:"mir-acts",children:[v&&e.jsx("button",{type:"button",className:"mir-act",disabled:k,onClick:O,children:n?"取消":"Cancel"}),e.jsxs("button",{type:"button",className:"mir-act","data-main":"",ref:W,disabled:o||!g||v&&!x,"aria-disabled":k||B||void 0,"aria-busy":k||void 0,onClick:U,children:[f?e.jsx(X,{}):e.jsx(me,{}),k?n?"提交中…":"Submitting…":H]})]})]})})]})}function ae(){return e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M18 18H6C5.05719 18 4.58579 18 4.29289 17.7071C4 17.4142 4 16.9428 4 16C4 15.0572 4 14.5858 4.29289 14.2929C4.58579 14 5.05719 14 6 14H18C18.9428 14 19.4142 14 19.7071 14.2929C20 14.5858 20 15.0572 20 16C20 16.9428 20 17.4142 19.7071 17.7071C19.4142 18 18.9428 18 18 18Z"}),e.jsx("path",{d:"M4 10H20"}),e.jsx("path",{d:"M4 6H20"})]})}function ne(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18 6L6.00081 17.9992M17.9992 18L6 6.00085"})})}function je(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z"})})}function ke(){return e.jsx("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9"})})}function Ce(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24","aria-hidden":"true",children:e.jsx("rect",{x:"6",y:"6",width:"12",height:"12",rx:"3",fill:"currentColor"})})}function X(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M5 14L8.5 17.5L19 6.5"})})}function Se(){return e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506"}),e.jsx("path",{d:"M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5"})]})}function Ne(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M5.22576 11.3294L12.224 2.34651C12.7713 1.64397 13.7972 2.08124 13.7972 3.01707V9.96994C13.7972 10.5305 14.1995 10.985 14.6958 10.985H18.0996C18.8729 10.985 19.2851 12.0149 18.7742 12.6706L11.776 21.6535C11.2287 22.356 10.2028 21.9188 10.2028 20.9829V14.0301C10.2028 13.4695 9.80048 13.015 9.3042 13.015H5.90035C5.12711 13.015 4.71494 11.9851 5.22576 11.3294Z"})})}function se(){return e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M4 3V5.07692C4 7.07786 4 8.07833 4.14533 8.91545C4.94529 13.5235 8.90656 17.1376 13.9574 17.8674C14.8749 18 16.8068 18 19 18"}),e.jsx("path",{d:"M17 21C17.6068 20.4102 20 18.8403 20 18C20 17.1597 17.6068 15.5898 17 15"})]})}function me(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"})})}function Me(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12"})})}function Le(){return e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M12 5.5V19"}),e.jsx("path",{d:"M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11"})]})}const ce=`
.mir { --mir-card:var(--mui-panel);
 --mir-pop:var(--mui-panel);
 --mir-ink:var(--mui-text);
 --mir-muted:var(--mui-faint);
 --mir-faint:var(--mui-placeholder);
 --mir-line:var(--mui-line-strong);
 --mir-hair: rgba(0, 0, 0, 0.13);
 --mir-subtle:var(--mui-wash);
 --mir-solid:var(--mui-primary);
 --mir-on-solid:var(--mui-primary-text);
 --mir-blue:var(--mui-accent);
 --mir-info:var(--mui-blue);
 --mir-warn: #f28a2e;
 --mir-alert:var(--mui-red);
 --mir-alert-soft:var(--mui-red-soft);
 --mir-mark:var(--mui-blue);
 --mir-focus:var(--mui-focus);
 --mir-shadow:var(--mui-shadow-card);
 --mir-shadow-pop:var(--mui-shadow-pop);
 --mir-ease:var(--mui-ease-out);
 --mir-wash: color-mix(in srgb, var(--mir-ink) 5%, transparent);
 --mir-steer-bg: color-mix(in srgb, var(--mir-blue) 10%, transparent);
 --mir-tray: color-mix(in srgb, var(--mir-ink) 4%, var(--mir-card)); box-sizing: border-box; display: flex; flex-direction: column; width: 100%; min-width: 0; border-radius: 10px; background: var(--mir-card); box-shadow: var(--mir-shadow); container: mir / inline-size; font-family: var(--mui-font); font-size: 13px; line-height: 20px; color: var(--mir-ink); -webkit-font-smoothing: antialiased; }
:where(.dark, [data-theme="dark"]) .mir {
 --mir-hair: rgba(255, 255, 255, 0.2);
 --mir-warn: #f2a15c;
 --mir-steer-bg: color-mix(in srgb, var(--mir-blue) 16%, transparent);
 --mir-tray: color-mix(in srgb, var(--mir-ink) 5%, var(--mir-card)); }
.mir *, .mir ::before, .mir ::after { box-sizing: border-box; }
:where(.mir) :where(p, ul) { margin: 0; padding: 0; list-style: none; }
:where(.mir) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; }
.mir svg { display: block; flex: 0 0 auto; }
.mir button:focus-visible { outline: 2px solid var(--mir-focus); outline-offset: 2px; }
.mir-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mir-log { position: relative; height: 252px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 16px 16px 8px; border-radius: 10px 10px 0 0; outline: none; mask: linear-gradient(transparent, rgb(0, 0, 0) 20px); }
.mir-log::-webkit-scrollbar { display: none; }
.mir-log:focus-visible { outline: 2px solid var(--mir-focus); outline-offset: -2px; }
.mir-turn { display: flex; flex-direction: column; min-height: 100%; animation: mir-rise 420ms var(--mir-ease) both; }
.mir-you { align-self: flex-end; max-width: 82%; padding: 7px 12px; border-radius: 14px; border-end-end-radius: 4px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-line); overflow-wrap: anywhere; white-space: pre-wrap; }
.mir-agent { display: flex; align-items: center; gap: 8px; height: 20px; margin-top: 14px; font-size: 12px; line-height: 16px; }
.mir-name { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: var(--mui-weight-medium); color: var(--mir-ink); }
.mir-state { flex: 0 0 auto; color: var(--mir-muted); }
.mir-state[data-tone="alert"] { color: var(--mir-alert); }
.mir-answer { flex: 1 1 0%; margin-top: 6px; padding-inline-start: 24px; overflow-wrap: anywhere; white-space: pre-wrap; color: var(--mir-ink); }
.mir-steer { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; margin: 0 4px; padding: 0 7px 0 5px; border-radius: 999px; background: var(--mir-steer-bg); font-size: 12px; line-height: 20px; color: var(--mir-info); vertical-align: 1px; white-space: nowrap; animation: mir-drop 560ms var(--mir-ease) both; }
.mir-steer > span { overflow: hidden; text-overflow: ellipsis; }
.mir-caret { display: inline-block; width: 7px; height: 14px; margin-left: 2px; border-radius: 2px; background: var(--mir-ink); vertical-align: -2px; animation: 1s ease-in-out 0s infinite normal none running mir-caret; }
.mir-cut { display: inline-block; width: 2px; height: 14px; margin-left: 3px; border-radius: 1px; background: var(--mir-faint); vertical-align: -2px; }
.mir-cut[data-tone="alert"] { background: var(--mir-alert); }
.mir-dots { display: inline-flex; gap: 4px; padding-top: 6px; }
.mir-dots > i { width: 5px; height: 5px; border-radius: 50%; background: var(--mir-faint); animation: 1.2s ease-in-out 0s infinite normal none running mir-dot; }
.mir-dots > i:nth-child(2) { animation-delay: 0.15s; }
.mir-dots > i:nth-child(3) { animation-delay: 0.3s; }
.mir-after { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; margin-top: 10px; padding-inline-start: 24px; }
.mir-note { min-width: 0; overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mir-muted); white-space: nowrap; text-overflow: ellipsis; animation: 240ms ease 0s 1 normal both running mir-fade; }
.mir-note kbd { display: inline-block; min-width: 20px; margin-inline-end: 2px; padding: 0 4px; border-radius: 4px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-hair); font-style: inherit; font-variant: inherit; font-weight: inherit; font-stretch: inherit; line-height: inherit; font-family: inherit; font-optical-sizing: inherit; font-size-adjust: inherit; font-kerning: inherit; font-feature-settings: inherit; font-variation-settings: inherit; font-language-override: inherit; font-size: 11px; text-align: center; }
.mir-acts { display: flex; flex: 0 0 auto; gap: 2px; animation: 240ms ease 0s 1 normal both running mir-fade; }
.mir-act { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px 0 7px; border-radius: 7px; font-size: 12.5px; font-weight: var(--mui-weight-medium); color: var(--mir-muted); transition: background-color 160ms, color 160ms; }
.mir-act:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-act[data-main] { background: var(--mir-solid); color: var(--mir-on-solid); }
.mir-act[data-main]:hover { opacity: 0.88; }
.mir-empty { display: grid; place-items: center; align-content: center; gap: 10px; height: 100%; padding: 0 24px; text-align: center; color: var(--mir-muted); }
.mir-composer { padding: 4px; border-radius: 10px; background: var(--mir-tray); }
.mir-queue { display: grid; grid-template-columns: minmax(0, 1fr); max-height: 128px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 2px 4px 4px; }
.mir-queue::-webkit-scrollbar { display: none; }
.mir-queue[data-more] { mask: linear-gradient(rgb(0, 0, 0) calc(100% - 16px), transparent); }
.mir .mir-queue .mir-icon:focus-visible { outline-offset: -2px; }
.mir-queued { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 2px 0 8px; font-size: 12.5px; color: var(--mir-muted); animation: mir-rise 360ms var(--mir-ease) both; }
.mir-queued-text { flex: 1 1 0%; min-width: 0; overflow: hidden; color: var(--mir-ink); white-space: nowrap; text-overflow: ellipsis; }
.mir-queued-n { flex: 0 0 auto; font-size: 11.5px; color: var(--mir-faint); font-variant-numeric: tabular-nums; }
.mir-icon { display: grid; flex: 0 0 auto; place-items: center; width: 24px; height: 24px; border-radius: 6px; color: var(--mir-muted); transition: background-color 160ms, color 160ms; }
.mir-icon:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-write { padding: 10px 8px 8px; border-radius: calc(10px - 2px); background: var(--mir-card); box-shadow: 0 0 0 0.5px var(--mir-line), 0 1px 2px rgba(0, 0, 0, 0.04); cursor: text; transition: box-shadow 160ms; }
.mir-write:focus-within { box-shadow: 0 0 0 1px var(--mir-hair), 0 1px 2px rgba(0, 0, 0, 0.04); }
.mir-field { display: block; width: 100%; height: 40px; margin: 0; padding: 0 4px; border: 0; outline: 0; background: transparent; font: inherit; color: var(--mir-ink); resize: none; scrollbar-width: none; caret-color: var(--mir-blue); }
.mir-field::placeholder { color: var(--mir-faint); opacity: 1; }
.mir-tools { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; }
.mir-left, .mir-right { display: flex; align-items: center; gap: 6px; min-width: 0; }
.mir-right { flex: 0 0 auto; }
.mir-mode { display: flex; flex: 0 0 auto; padding: 2px; border-radius: 7px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-line); }
.mir-mode > button { height: 24px; padding: 0 10px; border-radius: calc(7px - 2px); font-size: 12.5px; font-weight: var(--mui-weight-medium); color: var(--mir-muted); transition: background-color 180ms, color 180ms, box-shadow 180ms; }
.mir-mode > button[aria-checked="true"] { background: var(--mir-card); color: var(--mir-ink); box-shadow: var(--mir-shadow); }
.mir-mode > button:focus-visible { outline-offset: -2px; }
.mir-perm-wrap { position: relative; min-width: 0; }
.mir-perm { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 28px; padding: 0 8px; border-radius: 7px; font-size: 12.5px; color: var(--mir-muted); white-space: nowrap; transition: background-color 160ms, color 160ms, opacity 160ms; }
.mir-perm-label { overflow: hidden; text-overflow: ellipsis; }
.mir-perm:hover:not(:disabled), .mir-perm[aria-expanded="true"] { background: var(--mir-wash); color: var(--mir-ink); }
.mir-perm[data-tone="alert"] { color: var(--mir-alert); }
.mir-perm[data-tone="alert"]:hover:not(:disabled) { background: var(--mir-alert-soft); }
.mir-perm:disabled { opacity: 0.45; cursor: default; }
.mir-menu { position: absolute; bottom: calc(100% + 6px); inset-inline-start: 0; z-index: 5; display: grid; width: 272px; padding: 4px; border-radius: 10px; background: var(--mir-pop); box-shadow: var(--mir-shadow-pop); transform-origin: left bottom; animation: mir-menu 180ms var(--mir-ease) both; }
.mir-item { display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 6px; text-align: start; transition: background-color 120ms; }
.mir-item:hover, .mir-item:focus-visible { background: var(--mir-wash); }
.mir .mir-item:focus-visible { outline-offset: -2px; }
.mir-item-icon { display: grid; place-items: center; width: 16px; color: var(--mir-muted); }
.mir-item[data-tone="alert"] .mir-item-icon { color: var(--mir-alert); }
.mir-item-text { display: grid; flex: 1 1 0%; min-width: 0; }
.mir-item-text > span:first-child { font-size: 13px; color: var(--mir-ink); }
.mir-item-text > span:last-child { font-size: 12px; line-height: 16px; color: var(--mir-muted); }
.mir-item-check { display: grid; place-items: center; width: 16px; color: var(--mir-ink); }
.mir-ctx { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 6px; font-size: 12px; color: var(--mir-muted); font-variant-numeric: tabular-nums; }
.mir-ctx-track { fill: none; stroke: var(--mir-line); stroke-width: 2; }
.mir-ctx-fill { fill: none; stroke: var(--mir-muted); stroke-width: 2; stroke-linecap: round; transition: stroke-dasharray 400ms var(--mir-ease), stroke 200ms ease; }
.mir-ctx[data-high] { color: var(--mir-warn); }
.mir-ctx[data-high] .mir-ctx-fill { stroke: var(--mir-warn); }
.mir-round { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--mir-solid); color: var(--mir-on-solid); transition: background-color 160ms ease, opacity 160ms ease, transform 160ms var(--mir-ease); animation: mir-pop 260ms var(--mir-ease) both; }
.mir-round:active:not(:disabled) { transform: scale(0.92); }
.mir-round:disabled { background: var(--mir-wash); color: var(--mir-faint); cursor: default; }
.mir-btn { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 5px; height: 28px; padding: 0 10px 0 8px; border-radius: 7px; font-size: 12.5px; font-weight: var(--mui-weight-medium); color: var(--mir-muted); transition: background-color 160ms, color 160ms, opacity 160ms; animation: mir-pop 260ms var(--mir-ease) both; }
.mir-btn:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-btn[data-solid] { background: var(--mir-solid); color: var(--mir-on-solid); }
.mir-btn[data-solid]:hover { opacity: 0.88; }
.mir-mark { display: grid; flex: 0 0 auto; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
.mir-mark > i { border-radius: 0.75px; background: var(--mir-mark); opacity: 0; transition: opacity 240ms; }
.mir-mark > i[data-on] { opacity: 1; }
.mir-mark[data-busy] > i { animation: 1.2s ease-in-out 0s infinite normal both running mir-pixel; }
.mir-mark[data-busy] > i:not([data-on]) { opacity: 0.16; }
@keyframes mir-pixel {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}
@keyframes mir-caret {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}
@keyframes mir-dot {
  0%, 100% { opacity: 0.3; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}
@keyframes mir-drop {
  0% { opacity: 0; transform: translateY(-10px) scale(0.92); filter: blur(3px); }
}
@keyframes mir-rise {
  0% { opacity: 0; transform: translateY(6px); filter: blur(2px); }
}
@keyframes mir-fade {
  0% { opacity: 0; }
}
@keyframes mir-pop {
  0% { opacity: 0; transform: scale(0.9); }
}
@keyframes mir-menu {
  0% { opacity: 0; transform: translateY(4px) scale(0.97); }
}
@container mir (max-width: 420px) {
  .mir-perm-label, .mir-ctx > span:not(.mir-sr) { display: none; }
  .mir-log { height: 280px; padding: 14px 12px 8px; }
  .mir-answer, .mir-after { padding-inline-start: 0; }
  .mir-after { flex-wrap: wrap; }
  .mir-tools { position: relative; }
  .mir-perm-wrap { position: static; }
  .mir-menu { width: min(272px, 100cqw - 24px); }
}
@media (hover: none) and (pointer: coarse) {
  .mir-note[data-keys] { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .mir *, .mir ::before, .mir ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
.mir-recovery {max-width:520px}
.mir-review {padding:16px;animation:mir-rise 420ms var(--mir-ease) both}
.mir-review .mir-agent {margin:0;height:auto}
.mir-review h3 {font:var(--mui-weight-medium) 13px/20px var(--mui-font);margin:0}
.mir-review .mir-state {margin-inline-start:auto}
.mir p.mir-explain,.mir p.mir-success,.mir p.mir-reason {margin:10px 0 0;padding-inline-start:24px;overflow-wrap:anywhere}
.mir p.mir-success {display:flex;gap:6px;align-items:center;color:var(--mui-green-text);animation:mir-drop 560ms var(--mir-ease) both}
.mir-success svg {flex-shrink:0}
.mir p.mir-error,.mir p.mir-reason {font-size:12px;color:var(--mir-muted)}
.mir p.mir-error {margin:10px 12px;color:var(--mui-red)}
.mir-details {margin:14px 0 0;padding:10px 12px;display:grid;gap:6px;background:var(--mir-subtle);border-radius:8px;font-size:12px;line-height:18px}
.mir-details div {display:grid;grid-template-columns: minmax(76px,22%) minmax(0,1fr);gap:8px}
.mir-details dt,.mir-recovery summary {color:var(--mir-muted)}
.mir-details dd {margin:0;overflow-wrap:anywhere;white-space:pre-wrap}
.mir-details div:nth-child(-n+2) dd,.mir-recovery code{font:12px/18px var(--mui-mono)}
.mir-outcomes {min-width:0;border:0;margin:14px 0 0;padding:0;animation:mir-menu 180ms var(--mir-ease) both}
.mir-outcomes legend {margin:0 0 6px;padding:0;font-weight:var(--mui-weight-medium)}
.mir-outcomes .mir-item {display:flex;cursor:pointer;width:100%;align-items:center}
.mir-outcomes input {margin:0;accent-color:var(--mir-info)}
.mir-outcomes .mir-item[data-selected] {background:var(--mir-wash)}
.mir-outcomes .mir-item-text span {white-space:normal;overflow-wrap:anywhere}
.mir-recovery .mir-after {margin:0;padding:4px 6px;flex-wrap:wrap}
.mir-recovery details {flex:1 0 auto;min-width:0}
.mir-recovery details[open] {flex-basis:100%}
.mir-recovery summary {width:fit-content;cursor:pointer;font-size:12px;padding:4px}
.mir-recovery code {display:block;overflow-wrap:anywhere;padding:6px 8px;color:var(--mir-ink)}
.mir-recovery .mir-acts {margin-inline-start:auto}
.mir-recovery .mir-act:disabled,.mir-recovery .mir-act[aria-busy=true] {opacity:.55;cursor:default}
.mir-recovery .mir-act[aria-busy=true] {cursor:wait}
@container mir (max-width:420px) {
 .mir p.mir-explain,.mir p.mir-reason {padding-inline-start:0}
 .mir-review {padding:14px 12px}
}
`,Re="Plan four days in Lisbon in March – good food, one day trip, nothing too touristy.",De=`Day 1 – Alfama and Graça. Start at the Miradouro da Senhora do Monte before the crowds, then walk down through Graça to a late lunch at a tasca near the Feira da Ladra.

`,oe="Keep it to three days",Ee=`Three days it is – the market moves to Day 1's afternoon.

Day 2 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to the dolphins in the Sado estuary, the train back in time for dinner.

Day 3 – Marvila and the river. Breweries in old warehouses, the tile museum on the way, and sunset at Cais do Sodré.`,Ie=`Day 2 – Campode Ourique and the market. Coffee and a pastel at the old bakery on Rua Saraiva de Carvalho, then lunch at the market stalls and a slow afternoon in Estrela park.

Day 3 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to see the dolphins in the Sado estuary, back by train for dinner.

Day 4 – Marvila and the river. Small breweries in old warehouses, the tile museum on the way, and sunset along the river at Cais do Sodré.`,qe="Add a packing list for March weather",Ae=`March in Lisbon is mild but changeable – around 17 °C by day, cooler and windy by the river at night.

· A light rain jacket and a warm layer for the evenings
· Shoes with grip – the calçada gets slippery when it's wet
· A small day bag for the Setúbal trip, sunglasses and sunscreen`;function Te(r){return r.match(/\s*\S+\s*/gu)??[]}function Pe({zh:r}){const a=r?"规划三月的里斯本四日游，想吃得好，安排一次一日游，避开游客扎堆的地方。":Re,c=r?"补充三月出游的行李清单":qe,m=r?`第一天，去阿尔法玛和格拉萨。清早从山顶的观景台出发，沿街下坡，在跳蚤市场附近的小馆吃午饭。

`:De,u=m+(r?`改成三天。市场放在第一天下午。

第二天，坐火车去塞图巴尔，在港口吃烤墨鱼，乘船去萨杜河口看海豚。

第三天，逛马尔维拉的老仓库和瓷砖博物馆，傍晚去河边看日落。`:Ee),p=xe(),[b,n]=s.useState({prompt:a,version:0}),[N,f]=s.useState("running"),[t,x]=s.useState([{id:"packing",text:c}]),[q,v]=s.useState(""),[P,w]=s.useState(0),[V,A]=s.useState([]),[R,k]=s.useState(0),E=s.useRef([]),B=s.useRef(0),T=s.useRef(!1),W=s.useRef(void 0),C=s.useRef(0);function y(o){return r?Array.from(o):Te(o)}function j(o){clearTimeout(W.current),f("running"),v(""),A([]),w(0),n(g=>({prompt:o,version:g.version+1}))}return s.useEffect(()=>{const o=b.prompt,g=o===a?u:o===c?r?"三月的里斯本日间温和，夜里河边风大。带上轻便雨衣、保暖外套、防滑鞋、小背包和防晒用品。":Ae:r?"我先整理一下“"+o+"”的要点，你可以随时调整方向。":"Here's a first pass at “"+o+"”. I'll keep it short and to the point, then you can steer me if it should go a different way – or stop me and pick it up later from where I left off.";E.current=y(g),T.current=o===a,C.current=Date.now()},[b,r]),s.useEffect(()=>{if(N!=="running")return;let o=!0;const g=y(u).length-y(m).length-1;function d(){if(!o)return;const M=E.current.shift();if(M===void 0){f("done"),k((Date.now()-C.current)/1e3);return}T.current&&E.current.length===g&&(A([{at:m.length,text:r?"改成三天":oe}]),T.current=!1),v(L=>L+M),w(L=>L+1),W.current=window.setTimeout(d,32+Math.random()*36)}if(p){const M=E.current;v(L=>L+M.join("")),w(L=>L+M.length),T.current&&A([{at:m.length,text:r?"改成三天":oe}]),E.current=[],f("done")}else W.current=window.setTimeout(d,q?60:900);return()=>{o=!1,clearTimeout(W.current)}},[N,b,p]),s.useEffect(()=>{if(p||N!=="done"||!t.length)return;const o=setTimeout(()=>{j(t[0].text),x(g=>g.slice(1))},1100);return()=>clearTimeout(o)},[N,t,p]),e.jsx("div",{className:"b5-demo",children:e.jsx(ve,{locale:r?"zh":"en",agent:{id:"travel",name:r?"旅行规划师":"Trip planner"},status:N,prompt:b.prompt,answer:q,steers:V,queue:t,took:R,context:.34+P*.0021,onSend:j,onQueue:o=>{const g=String(++B.current);x(d=>[...d,{id:g,text:o}])},onUnqueue:o=>x(g=>g.filter(d=>d.id!==o)),onSteer:o=>{T.current&&!r&&(E.current=[...y(m.slice(q.length)),...y(Ie)]),T.current=!1,A(g=>[...g,{at:q.length,text:o}]),E.current.unshift(...y(r?" 已收到，"+o+"。 ":" Noted – "+o[0].toLowerCase()+o.slice(1)+". "))},onStop:()=>f("stopped"),onResume:()=>f("running"),onRetry:()=>j(b.prompt),onDismiss:()=>{f("idle"),v(""),A([]),w(0),n(o=>({...o,prompt:""}))}})})}function We({zh:r,mode:a}){const[c,m]=s.useState(a==="retry"),u=a==="safe",p=async()=>(await new Promise(b=>setTimeout(b,550)),c?(m(!1),!1):!0);return e.jsx(we,{taskId:"task_7241",locale:r?"zh":"en",checkpoint:u?{phase:"planned",reason:r?"终端执行器已离线。":"Terminal runner disconnected."}:{phase:"executing",tool:"stripe.refunds.create",callId:a==="missing"?void 0:"call_83b47f",argsSummary:r?"订单 #4821 · 退款 $120.00":"Order #4821 · Refund $120.00",reason:r?"等待支付服务返回时连接中断。":"Connection lost while waiting for the payment service."},onResolve:p,onContinue:p})}function Fe({zh:r,detail:a,list:c}){const[m,u]=s.useState(c?"verify":"reference"),[p,b]=s.useState(0),n=m==="reference"?e.jsx(Pe,{zh:r},p):e.jsx(We,{zh:r,mode:m},m+p);return a?e.jsxs("div",{className:"b5-wrap",children:[n,e.jsxs("div",{className:"b5-controls",children:[e.jsxs("label",{children:[r?"演示场景":"Demo scenario"," ",e.jsxs("select",{value:m,onChange:N=>u(N.target.value),children:[e.jsx("option",{value:"reference",children:r?"运行控制":"Run controls"}),e.jsx("option",{value:"verify",children:r?"Mauvi · 核对工具执行":"Mauvi · Verify result"}),e.jsx("option",{value:"safe",children:r?"Mauvi · 安全恢复":"Mauvi · Safe resume"}),e.jsx("option",{value:"missing",children:r?"Mauvi · 缺少调用 ID":"Mauvi · Missing call ID"}),e.jsx("option",{value:"retry",children:r?"Mauvi · 失败重试":"Mauvi · Retry"})]})]}),e.jsx("button",{type:"button",onClick:()=>b(p+1),children:r?"重播":"Replay"})]})]}):n}export{Fe as default};
