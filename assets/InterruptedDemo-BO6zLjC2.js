import{j as e,r as n,b as oe,a as pe,C as le,O as he,u as xe}from"./index-D1fMJjp4.js";import"./react-XC8JrA8A.js";function G({id:r,busy:a}){const u=Array.from(r).reduce((p,h)=>p*31+h.charCodeAt(0)>>>0,0),c=r==="travel"?488:u|16;return e.jsx("span",{className:"mir-mark","data-busy":a?"":void 0,"aria-hidden":"true",children:Array.from({length:9},(p,h)=>e.jsx("i",{"data-on":c&1<<h?"":void 0,style:{animationDelay:120*(Math.floor(h/3)+h%3)+"ms"}},h))})}function fe(r){var a;return typeof Intl.Segmenter!="function"?((a=r.match(/\S+/gu))==null?void 0:a.length)??0:Array.from(new Intl.Segmenter(void 0,{granularity:"word"}).segment(r)).filter(u=>u.isWordLike).length}function ge(r){const a=Math.max(0,Math.round(r));return Math.floor(a/60)+":"+String(a%60).padStart(2,"0")}function ve(r){return e.jsx(be,{...r},r.runId)}function be(r){var re;const{agent:a={id:"agent",name:"Agent"},prompt:u,answer:c="",status:p="idle",steers:h=[],queue:b=[],took:s,context:C,locale:f}=r,t=f==="zh",x=n.useId(),I=n.useRef(null),g=n.useRef(null),T=n.useRef(null),w=n.useRef(null),[V,q]=n.useState(""),[L,k]=n.useState(!1),[R,O]=n.useState(r.defaultMode??"act"),[D,A]=n.useState(r.defaultPermission??"ask"),S=r.mode??R,y=r.permission??D,{busy:j,failed:o,run:v}=oe(),d=p==="running",N=p==="stopped"||p==="error",M=p==="error",B=V.trim(),W=d?c?(t?"正在撰写":"Writing")+(h.length?t?" · 已调整":" · steered":""):t?"正在思考":"Thinking":M?t?"连接中断":"Connection lost":p==="stopped"?t?"已停止":"Stopped":p==="done"?t?"已完成":"Done":"",z=Math.min(1,Math.max(0,C??0)),Y=Math.round(z*100)+"%",K=12*Math.PI,Z=["ask","edits","full"],m={ask:t?"先询问":"Ask first",edits:t?"自动编辑":"Auto-edit",full:t?"完全访问":"Full access"},P={ask:t?"每次更改前询问":"Asks before every change",edits:t?"自动编辑文件，其他操作需询问":"Edits files, asks for the rest",full:t?"无需询问即可执行命令":"Runs commands without asking"},F={ask:e.jsx(je,{}),edits:e.jsx(Se,{}),full:e.jsx(Ne,{})},H=N?fe(c):0,ce=N?H?W+(t?" · "+H+" 个词":" at "+H+(H===1?" word":" words")):M?W:t?"回答前已停止":"Stopped before it answered":p==="done"&&s!=null?(t?"用时 ":"Done in ")+ge(s):W,_=[...h].sort((i,l)=>i.at-l.at).map(i=>({...i,at:Math.max(0,Math.min(c.length,i.at))})),J=n.useRef(!0);n.useLayoutEffect(()=>{const i=I.current;i&&J.current&&(i.scrollTop=i.scrollHeight)},[u,c,p,h.length]),n.useLayoutEffect(()=>{var i,l;if(L){if(S==="chat"){k(!1);return}(l=(i=T.current)==null?void 0:i.querySelector("[aria-checked=true]"))==null||l.focus({preventScroll:!0})}},[L,S]),pe(L,()=>k(!1),{inside:()=>[T.current],trigger:()=>w.current,onFocusOut:!0});function X(){var i;k(!1),(i=w.current)==null||i.focus({preventScroll:!0})}function Q(i){!j&&i&&v(i)}function U(i=!1){const l=d?i?r.onQueue:r.onSteer:r.onSend;!B||!l||j||v(()=>l(B),()=>{var E;q(ie=>ie.trim()===B?"":ie),(E=g.current)==null||E.focus()})}function ue(i){i.defaultPrevented||i.nativeEvent.isComposing||i.keyCode===229||(i.key==="Escape"&&(L||d)?(i.preventDefault(),i.stopPropagation(),L?X():i.repeat||Q(r.onStop)):i.key==="Enter"&&i.target===g.current&&!i.shiftKey?(i.preventDefault(),i.repeat||U(i.altKey)):L&&he(i,T.current,"button"))}function ee(i){var l;S!==i&&(O(i),(l=r.onModeChange)==null||l.call(r,i))}return e.jsxs("section",{className:"mir mui-anim "+(r.className??""),"data-status":p,"aria-label":a.name+(t?" 运行":" run"),onKeyDown:ue,children:[e.jsx(le,{name:"InterruptedPanel",css:me}),e.jsx("div",{className:"mir-log",ref:I,tabIndex:0,role:"region","aria-label":t?"对话":"Conversation",onScroll:i=>{const l=i.currentTarget;J.current=l.scrollHeight-l.scrollTop-l.clientHeight<20},children:u?e.jsxs("div",{className:"mir-turn",children:[e.jsx("p",{className:"mir-you",children:u}),e.jsxs("div",{className:"mir-agent",children:[e.jsx(G,{id:a.id,busy:d}),e.jsx("span",{className:"mir-name",title:a.name,children:a.name}),e.jsx("span",{className:"mir-state","data-tone":M?"alert":void 0,children:W})]}),e.jsx("div",{className:"mir-answer","data-empty":c?void 0:"",children:c?e.jsxs(e.Fragment,{children:[_.map((i,l)=>{var E;return e.jsxs(n.Fragment,{children:[e.jsx("span",{children:c.slice(((E=_[l-1])==null?void 0:E.at)??0,i.at)}),e.jsxs("span",{className:"mir-steer",title:(t?"已调整指令：":"You steered: ")+i.text,children:[e.jsx(ne,{}),e.jsx("span",{children:i.text})]})]},l)}),e.jsx("span",{children:c.slice(((re=_.at(-1))==null?void 0:re.at)??0)}),d?e.jsx("span",{className:"mir-caret","aria-hidden":"true"}):N?e.jsx("span",{className:"mir-cut","data-tone":M?"alert":void 0,"aria-hidden":"true"}):null]}):d?e.jsxs("span",{className:"mir-dots","aria-hidden":"true",children:[e.jsx("i",{}),e.jsx("i",{}),e.jsx("i",{})]}):null}),e.jsxs("div",{className:"mir-after",children:[e.jsx("span",{className:"mir-note","data-keys":d?"":void 0,children:d?e.jsxs(e.Fragment,{children:[e.jsx("kbd",{children:"Esc"}),t?" 停止":" to stop"]}):ce}),(N||p==="done")&&e.jsxs("span",{className:"mir-acts",children:[N&&e.jsxs("button",{type:"button",className:"mir-act","data-main":"",disabled:j||!r.onResume,onClick:()=>Q(r.onResume),children:[e.jsx(de,{}),t?"继续":"Resume"]}),e.jsxs("button",{type:"button",className:"mir-act",disabled:j||!r.onRetry,onClick:()=>Q(r.onRetry),children:[e.jsx(Me,{}),t?"重试":"Retry"]}),N&&e.jsxs("button",{type:"button",className:"mir-act",disabled:j||!r.onDismiss,onClick:()=>Q(r.onDismiss),children:[e.jsx(ae,{}),t?"关闭":"Dismiss"]})]})]})]},u):e.jsxs("div",{className:"mir-empty",children:[e.jsx(G,{id:a.id}),e.jsx("p",{children:t?"向 "+a.name+" 提问，随时调整指令或停止。":e.jsxs(e.Fragment,{children:["Ask ",a.name," anything – steer it or stop it while it works."]})})]})}),e.jsxs("div",{className:"mir-composer",children:[!!b.length&&e.jsx("ul",{className:"mir-queue","aria-label":t?"排队消息":"Queued messages",children:b.map((i,l)=>e.jsxs("li",{className:"mir-queued",children:[e.jsx(te,{}),e.jsx("span",{className:"mir-queued-text",title:i.text,children:i.text}),e.jsx("span",{className:"mir-queued-n",children:l?"#"+(l+1):t?"下一条":"Next"}),e.jsx("button",{className:"mir-icon",type:"button",disabled:j||!r.onUnqueue,"aria-label":t?"移除“"+i.text+"”":"Remove “"+i.text+"” from the queue",onClick:()=>Q(()=>{var E;return(E=r.onUnqueue)==null?void 0:E.call(r,i.id)}),children:e.jsx(ae,{})})]},i.id))}),e.jsxs("div",{className:"mir-write",onClick:i=>{var l;i.target===i.currentTarget&&((l=g.current)==null||l.focus())},children:[e.jsx("textarea",{ref:g,className:"mir-field",rows:2,value:V,onChange:i=>q(i.target.value),"aria-describedby":x+"-keys","aria-label":d?t?"调整指令或排队":"Steer or queue a message":t?"消息":"Message",placeholder:r.placeholder??(d?t?"调整指令，或将下一条消息排队…":"Steer the agent, or queue what's next…":t?"向智能体提问…":"Ask the agent…")}),e.jsx("span",{className:"mir-sr",id:x+"-keys",children:d?t?"回车调整指令，Alt 回车排队，Esc 停止":"Enter steers the agent now, Option Enter queues the message, Escape stops the run":t?"回车发送，Shift 回车换行":"Enter sends, Shift Enter adds a line"}),e.jsxs("div",{className:"mir-tools",children:[e.jsxs("div",{className:"mir-left",children:[e.jsx("div",{role:"radiogroup","aria-label":t?"模式":"Mode",className:"mir-mode",onKeyDown:i=>{var l;if(i.key==="ArrowLeft"||i.key==="ArrowRight"){i.preventDefault();const E=S==="act"?"chat":"act";ee(E),(l=i.currentTarget.querySelector("[data-mode="+E+"]"))==null||l.focus()}},children:["chat","act"].map(i=>e.jsx("button",{type:"button","data-mode":i,role:"radio","aria-checked":S===i,tabIndex:S===i?0:-1,onClick:()=>ee(i),children:i==="chat"?t?"聊天":"Chat":t?"执行":"Act"},i))}),e.jsxs("div",{className:"mir-perm-wrap",children:[e.jsxs("button",{type:"button",ref:w,className:"mir-perm","aria-haspopup":"menu","aria-expanded":L,"aria-controls":x+"-menu","aria-label":(t?"权限：":"Permissions: ")+m[y],"data-tone":y==="full"?"alert":void 0,title:S==="chat"?t?"聊天模式不会执行操作":"Chat only answers – it never changes anything":P[y],disabled:S==="chat",onClick:()=>k(!L),children:[F[y],e.jsx("span",{className:"mir-perm-label",children:m[y]}),e.jsx(ke,{})]}),L&&e.jsx("div",{className:"mir-menu",id:x+"-menu",ref:T,role:"menu","aria-label":t?"智能体权限":"What the agent may do",children:Z.map(i=>e.jsxs("button",{type:"button",role:"menuitemradio",tabIndex:-1,className:"mir-item","aria-checked":i===y,"data-tone":i==="full"?"alert":void 0,onClick:()=>{var l;A(i),(l=r.onPermissionChange)==null||l.call(r,i),X()},children:[e.jsx("span",{className:"mir-item-icon",children:F[i]}),e.jsxs("span",{className:"mir-item-text",children:[e.jsx("span",{children:m[i]}),e.jsx("span",{children:P[i]})]}),e.jsx("span",{className:"mir-item-check",children:y===i&&e.jsx($,{})})]},i))})]})]}),e.jsxs("div",{className:"mir-right",children:[C!=null&&e.jsxs("span",{className:"mir-ctx","data-high":z>=.8?"":void 0,title:Y+(t?" 的上下文已用":" of the context window in use"),children:[e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 16 16","aria-hidden":"true",children:[e.jsx("circle",{className:"mir-ctx-track",cx:"8",cy:"8",r:"6"}),e.jsx("circle",{className:"mir-ctx-fill",cx:"8",cy:"8",r:"6",strokeDasharray:z*K+" "+K,transform:"rotate(-90 8 8)"})]}),e.jsx("span",{children:Y}),e.jsx("span",{className:"mir-sr",children:t?" 已使用上下文":" of the context in use"})]}),d&&B?e.jsxs(e.Fragment,{children:[e.jsxs("button",{className:"mir-btn",type:"button",title:t?"排队 (Alt Enter)":"Queue for when the run is done (⌥ Enter)",disabled:j||!r.onQueue,onClick:()=>U(!0),children:[e.jsx(te,{}),t?"排队":"Queue"]}),e.jsxs("button",{className:"mir-btn",type:"button","data-solid":"",title:t?"调整指令 (Enter)":"Steer the agent now (Enter)",disabled:j||!r.onSteer,onClick:()=>U(),children:[e.jsx(ne,{}),t?"调整":"Steer"]})]}):e.jsx("button",{className:"mir-round",type:"button","data-stop":d?"":void 0,title:d?t?"停止 (Esc)":"Stop (Esc)":t?"发送 (Enter)":"Send (Enter)","aria-label":d?t?"停止运行 (Esc)":"Stop the run (Esc)":t?"发送 (Enter)":"Send (Enter)",disabled:j||(d?!r.onStop:!B||!r.onSend),onClick:()=>d?Q(r.onStop):U(),children:d?e.jsx(Ce,{}):e.jsx(Le,{})})]})]})]})]}),e.jsx("p",{className:"mir-sr",role:"status","aria-live":"polite",children:(W?a.name+(t?"：":": ")+W:"")+(b.length?t?"，"+b.length+" 条排队":", "+b.length+" queued":"")}),o&&e.jsx("p",{role:"alert",className:"mir-error",children:t?"操作失败，请重试。":"Action failed. Please try again."})]})}function we(r){const{taskId:a,checkpoint:u}=r;return e.jsx(ye,{...r},JSON.stringify([a,u==null?void 0:u.phase,u==null?void 0:u.callId]))}function ye({taskId:r,checkpoint:a,onContinue:u,onResolve:c,onChanged:p,locale:h,className:b}){const s=h==="zh",C=n.useId(),f=(a==null?void 0:a.phase)==="executing",t=a==null?void 0:a.callId,[x,I]=n.useState(),[g,T]=n.useState(!1),[w,V]=n.useState(!1),[q,L]=n.useState(),{busy:k,failed:R,run:O}=oe(),D=n.useRef(null),A=n.useRef(!1),S=n.useRef(null),y=n.useRef(null),j=!r.trim()||f&&!(t!=null&&t.trim()),o=f?!!c:!!u,v=R&&x===q,d=[[s?"工具":"Tool",(a==null?void 0:a.tool)||(s?"未知工具":"Unknown tool")],[s?"调用 ID":"Call ID",t!=null&&t.trim()?t:s?"接口未返回":"Unavailable"],[s?"参数摘要":"Arguments",(a==null?void 0:a.argsSummary)||"—"],[s?"中断原因":"Reason",(a==null?void 0:a.reason)||"—"]],N=[["occurred",s?"已执行":"Already ran",s?"记录执行结果，不再重复调用。":"Record the result without repeating the call."],["not-run",s?"未执行":"Did not run",s?"重新进入审批，不会自动执行。":"Request approval again before execution."]],M=f?s?"核对工具执行":"Verify tool execution":s?"任务已中断":"Task interrupted",B=f?g?x==="occurred"?s?"记录并继续":"Record and resume":x==="not-run"?s?"重新请求审批":"Request approval":s?"提交核对结果":"Submit outcome":s?"核对结果":"Review outcome":s?"继续任务":"Resume task",W=x==="not-run"?s?"已提交核对，任务将重新进入审批。":"Outcome recorded. The task will return to approval.":s?"任务已重新排队，请确认终端执行器正在运行。":"Task requeued. Check that the terminal runner is online.";n.useLayoutEffect(()=>{var m,P,F,H;w?(m=y.current)==null||m.focus({preventScroll:!0}):g?(F=(P=S.current)==null?void 0:P.querySelector("input"))==null||F.focus({preventScroll:!0}):A.current&&((H=D.current)==null||H.focus({preventScroll:!0}),A.current=!1)},[g,w]);function z(){k||(I(void 0),A.current=!0,T(!1))}function Y(){if(!(k||w||j||!o)){if(f&&!g){T(!0);return}f&&(!x||!t)||(L(x),O(async()=>{const m=f?await c(r,t,x):await u(r);return m&&typeof m=="object"&&"ok"in m&&m.ok===!1?!1:m},()=>{V(!0),p==null||p()}))}}const K=m=>/^[a-zA-Z0-9_][a-zA-Z0-9_.:-]*$/.test(m),Z=K(r)?f?t&&K(t)&&x?"mauvi task continue "+r+" --resolve-effect "+t+" "+x:null:"mauvi task continue "+r:null;return e.jsxs("section",{className:"mir mir-recovery mui-anim "+(b??""),"aria-labelledby":C+"-title","data-status":w?"done":"stopped",onKeyDown:m=>{g&&!w&&!k&&m.key==="Escape"&&(m.preventDefault(),m.stopPropagation(),z())},children:[e.jsx(le,{name:"InterruptedPanel",css:me}),e.jsxs("div",{className:"mir-review",children:[e.jsxs("div",{className:"mir-agent",children:[e.jsx(G,{id:r}),e.jsx("h3",{className:"mir-name",tabIndex:-1,id:C+"-title","data-assignment-id":r,"data-call-id":t,children:M}),e.jsx("span",{className:"mir-state",children:w?s?"已提交":"Submitted":s?"已停止":"Stopped"})]}),w?e.jsxs("p",{className:"mir-success",role:"status",ref:y,tabIndex:-1,children:[e.jsx($,{}),W]}):e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"mir-explain",children:f?s?"任务在工具执行期间中断。请先检查实际结果，避免重复执行或遗漏操作。":"The task stopped during a tool call. Check the result before proceeding to avoid repeating or skipping the action.":s?"任务在工具执行前中断，可从上次安全状态重新排队。":"The task stopped before the tool ran. Resume from the last safe checkpoint."}),f?e.jsx("dl",{className:"mir-details",children:d.map(([m,P])=>e.jsxs("div",{children:[e.jsx("dt",{children:m}),e.jsx("dd",{dir:"auto",children:P})]},m))}):(a==null?void 0:a.reason)&&e.jsx("p",{className:"mir-reason",children:a.reason}),g&&e.jsxs("fieldset",{className:"mir-outcomes",ref:S,disabled:k,children:[e.jsx("legend",{children:s?"这次工具调用是否已经执行？":"Did this tool call run?"}),N.map(([m,P,F])=>e.jsxs("label",{className:"mir-item","data-selected":x===m||void 0,children:[e.jsx("input",{type:"radio",name:C,value:m,checked:x===m,onChange:()=>I(m)}),e.jsxs("span",{className:"mir-item-text",children:[e.jsx("span",{children:P}),e.jsx("span",{children:F})]})]},m))]}),j?e.jsx("p",{role:"alert",className:"mir-error",children:r.trim()?s?"缺少调用 ID，无法提交核对结果。":"A call ID is required to submit the outcome.":s?"缺少任务 ID，无法提交。":"A task ID is required."}):o?v?e.jsx("p",{role:"alert",className:"mir-error",children:s?"提交失败，请重试。":"Submission failed. Try again."}):null:e.jsx("p",{className:"mir-error",children:s?"当前仅可查看。":"Read only"})]})]}),!w&&e.jsx("div",{className:"mir-composer",children:e.jsxs("div",{className:"mir-after",children:[Z&&e.jsxs("details",{children:[e.jsx("summary",{children:s?"等价 CLI":"CLI command"}),e.jsx("code",{dir:"ltr",children:Z})]}),e.jsxs("span",{className:"mir-acts",children:[g&&e.jsx("button",{type:"button",className:"mir-act",disabled:k,onClick:z,children:s?"取消":"Cancel"}),e.jsxs("button",{type:"button",className:"mir-act","data-main":"",ref:D,disabled:j||!o||g&&!x,"aria-disabled":k||void 0,"aria-busy":k||void 0,onClick:Y,children:[f?e.jsx($,{}):e.jsx(de,{}),k?s?"提交中…":"Submitting…":B]})]})]})})]})}function te(){return e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M18 18H6C5.05719 18 4.58579 18 4.29289 17.7071C4 17.4142 4 16.9428 4 16C4 15.0572 4 14.5858 4.29289 14.2929C4.58579 14 5.05719 14 6 14H18C18.9428 14 19.4142 14 19.7071 14.2929C20 14.5858 20 15.0572 20 16C20 16.9428 20 17.4142 19.7071 17.7071C19.4142 18 18.9428 18 18 18Z"}),e.jsx("path",{d:"M4 10H20"}),e.jsx("path",{d:"M4 6H20"})]})}function ae(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18 6L6.00081 17.9992M17.9992 18L6 6.00085"})})}function je(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z"})})}function ke(){return e.jsx("svg",{width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9"})})}function Ce(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24","aria-hidden":"true",children:e.jsx("rect",{x:"6",y:"6",width:"12",height:"12",rx:"3",fill:"currentColor"})})}function $(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M5 14L8.5 17.5L19 6.5"})})}function Se(){return e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506"}),e.jsx("path",{d:"M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5"})]})}function Ne(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M5.22576 11.3294L12.224 2.34651C12.7713 1.64397 13.7972 2.08124 13.7972 3.01707V9.96994C13.7972 10.5305 14.1995 10.985 14.6958 10.985H18.0996C18.8729 10.985 19.2851 12.0149 18.7742 12.6706L11.776 21.6535C11.2287 22.356 10.2028 21.9188 10.2028 20.9829V14.0301C10.2028 13.4695 9.80048 13.015 9.3042 13.015H5.90035C5.12711 13.015 4.71494 11.9851 5.22576 11.3294Z"})})}function ne(){return e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M4 3V5.07692C4 7.07786 4 8.07833 4.14533 8.91545C4.94529 13.5235 8.90656 17.1376 13.9574 17.8674C14.8749 18 16.8068 18 19 18"}),e.jsx("path",{d:"M17 21C17.6068 20.4102 20 18.8403 20 18C20 17.1597 17.6068 15.5898 17 15"})]})}function de(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"})})}function Me(){return e.jsx("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:e.jsx("path",{d:"M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12"})})}function Le(){return e.jsxs("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[e.jsx("path",{d:"M12 5.5V19"}),e.jsx("path",{d:"M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11"})]})}const me=`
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

`,se="Keep it to three days",Ee=`Three days it is – the market moves to Day 1's afternoon.

Day 2 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to the dolphins in the Sado estuary, the train back in time for dinner.

Day 3 – Marvila and the river. Breweries in old warehouses, the tile museum on the way, and sunset at Cais do Sodré.`,Ie=`Day 2 – Campode Ourique and the market. Coffee and a pastel at the old bakery on Rua Saraiva de Carvalho, then lunch at the market stalls and a slow afternoon in Estrela park.

Day 3 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to see the dolphins in the Sado estuary, back by train for dinner.

Day 4 – Marvila and the river. Small breweries in old warehouses, the tile museum on the way, and sunset along the river at Cais do Sodré.`,qe="Add a packing list for March weather",Ae=`March in Lisbon is mild but changeable – around 17 °C by day, cooler and windy by the river at night.

· A light rain jacket and a warm layer for the evenings
· Shoes with grip – the calçada gets slippery when it's wet
· A small day bag for the Setúbal trip, sunglasses and sunscreen`;function Te(r){return r.match(/\s*\S+\s*/gu)??[]}function Pe({zh:r}){const a=r?"规划三月的里斯本四日游，想吃得好，安排一次一日游，避开游客扎堆的地方。":Re,u=r?"补充三月出游的行李清单":qe,c=r?`第一天，去阿尔法玛和格拉萨。清早从山顶的观景台出发，沿街下坡，在跳蚤市场附近的小馆吃午饭。

`:De,p=c+(r?`改成三天。市场放在第一天下午。

第二天，坐火车去塞图巴尔，在港口吃烤墨鱼，乘船去萨杜河口看海豚。

第三天，逛马尔维拉的老仓库和瓷砖博物馆，傍晚去河边看日落。`:Ee),h=xe(),[b,s]=n.useState({prompt:a,version:0}),[C,f]=n.useState("running"),[t,x]=n.useState([{id:"packing",text:u}]),[I,g]=n.useState(""),[T,w]=n.useState(0),[V,q]=n.useState([]),[L,k]=n.useState(0),R=n.useRef([]),O=n.useRef(0),D=n.useRef(!1),A=n.useRef(void 0),S=n.useRef(0);function y(o){return r?Array.from(o):Te(o)}function j(o){clearTimeout(A.current),f("running"),g(""),q([]),w(0),s(v=>({prompt:o,version:v.version+1}))}return n.useEffect(()=>{const o=b.prompt,v=o===a?p:o===u?r?"三月的里斯本日间温和，夜里河边风大。带上轻便雨衣、保暖外套、防滑鞋、小背包和防晒用品。":Ae:r?"我先整理一下“"+o+"”的要点，你可以随时调整方向。":"Here's a first pass at “"+o+"”. I'll keep it short and to the point, then you can steer me if it should go a different way – or stop me and pick it up later from where I left off.";R.current=y(v),D.current=o===a,S.current=Date.now()},[b,r]),n.useEffect(()=>{if(C!=="running")return;let o=!0;const v=y(p).length-y(c).length-1;function d(){if(!o)return;const N=R.current.shift();if(N===void 0){f("done"),k((Date.now()-S.current)/1e3);return}D.current&&R.current.length===v&&(q([{at:c.length,text:r?"改成三天":se}]),D.current=!1),g(M=>M+N),w(M=>M+1),A.current=window.setTimeout(d,32+Math.random()*36)}if(h){const N=R.current;g(M=>M+N.join("")),w(M=>M+N.length),D.current&&q([{at:c.length,text:r?"改成三天":se}]),R.current=[],f("done")}else A.current=window.setTimeout(d,I?60:900);return()=>{o=!1,clearTimeout(A.current)}},[C,b,h]),n.useEffect(()=>{if(h||C!=="done"||!t.length)return;const o=setTimeout(()=>{j(t[0].text),x(v=>v.slice(1))},1100);return()=>clearTimeout(o)},[C,t,h]),e.jsx("div",{className:"b5-demo",children:e.jsx(ve,{locale:r?"zh":"en",agent:{id:"travel",name:r?"旅行规划师":"Trip planner"},status:C,prompt:b.prompt,answer:I,steers:V,queue:t,took:L,context:.34+T*.0021,onSend:j,onQueue:o=>{const v=String(++O.current);x(d=>[...d,{id:v,text:o}])},onUnqueue:o=>x(v=>v.filter(d=>d.id!==o)),onSteer:o=>{D.current&&!r&&(R.current=[...y(c.slice(I.length)),...y(Ie)]),D.current=!1,q(v=>[...v,{at:I.length,text:o}]),R.current.unshift(...y(r?" 已收到，"+o+"。 ":" Noted – "+o[0].toLowerCase()+o.slice(1)+". "))},onStop:()=>f("stopped"),onResume:()=>f("running"),onRetry:()=>j(b.prompt),onDismiss:()=>{f("idle"),g(""),q([]),w(0),s(o=>({...o,prompt:""}))}})})}function We({zh:r,mode:a}){const[u,c]=n.useState(a==="retry"),p=a==="safe",h=async()=>(await new Promise(b=>setTimeout(b,550)),u?(c(!1),!1):!0);return e.jsx(we,{taskId:"task_7241",locale:r?"zh":"en",checkpoint:p?{phase:"planned",reason:r?"终端执行器已离线。":"Terminal runner disconnected."}:{phase:"executing",tool:"stripe.refunds.create",callId:a==="missing"?void 0:"call_83b47f",argsSummary:r?"订单 #4821 · 退款 $120.00":"Order #4821 · Refund $120.00",reason:r?"等待支付服务返回时连接中断。":"Connection lost while waiting for the payment service."},onResolve:h,onContinue:h})}function He({zh:r,detail:a,list:u}){const[c,p]=n.useState(u?"verify":"reference"),[h,b]=n.useState(0),s=c==="reference"?e.jsx(Pe,{zh:r},h):e.jsx(We,{zh:r,mode:c},c+h);return a?e.jsxs("div",{className:"b5-wrap",children:[s,e.jsxs("div",{className:"b5-controls",children:[e.jsxs("label",{children:[r?"演示场景":"Demo scenario"," ",e.jsxs("select",{value:c,onChange:C=>p(C.target.value),children:[e.jsx("option",{value:"reference",children:r?"运行控制":"Run controls"}),e.jsx("option",{value:"verify",children:r?"Mauvi · 核对工具执行":"Mauvi · Verify result"}),e.jsx("option",{value:"safe",children:r?"Mauvi · 安全恢复":"Mauvi · Safe resume"}),e.jsx("option",{value:"missing",children:r?"Mauvi · 缺少调用 ID":"Mauvi · Missing call ID"}),e.jsx("option",{value:"retry",children:r?"Mauvi · 失败重试":"Mauvi · Retry"})]})]}),e.jsx("button",{type:"button",onClick:()=>b(h+1),children:r?"重播":"Replay"})]})]}):s}export{He as default};
