import { useEffect, useState, type ReactNode } from "react";
import {
  ToolCallCard, DecisionInbox, ThinkingLoader, MessageActions,
  CodeBlock, AgentActivityLog, SegmentedControl, NotificationStack,
} from "./index";

const SECTIONS = [
  { id: "tool-call-card", name: "ToolCallCard", zh: "工具调用卡片" },
  { id: "decision-inbox", name: "DecisionInbox", zh: "审批收件箱" },
  { id: "thinking-loader", name: "ThinkingLoader", zh: "思考状态" },
  { id: "message-actions", name: "MessageActions", zh: "消息操作条" },
  { id: "code-block", name: "CodeBlock", zh: "代码块" },
  { id: "agent-activity-log", name: "AgentActivityLog", zh: "活动日志" },
  { id: "segmented-control", name: "SegmentedControl", zh: "分段选择" },
  { id: "notification-stack", name: "NotificationStack", zh: "通知堆叠" },
];

function Section({ id, name, zh, desc, props, code, children }: {
  id: string; name: string; zh: string; desc: string;
  props: [string, string, string][]; code: string; children: ReactNode;
}) {
  return (
    <section id={id} className="sec">
      <h2>{name} <span className="sec-zh">{zh}</span></h2>
      <p className="sec-desc">{desc}</p>
      <div className="demo">{children}</div>
      <div className="sec-grid">
        <table className="props">
          <thead><tr><th>Prop</th><th>类型</th><th>说明</th></tr></thead>
          <tbody>{props.map(([a, b, c]) => <tr key={a}><td><code>{a}</code></td><td><code>{b}</code></td><td>{c}</td></tr>)}</tbody>
        </table>
        <CodeBlock code={code} filename={`${name}.tsx 用法`} language="tsx" showLineNumbers={false} />
      </div>
    </section>
  );
}

export default function App() {
  const [dark, setDark] = useState(false);
  const [perm, setPerm] = useState("approve");
  const [thinkingDone, setThinkingDone] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [notifKey, setNotifKey] = useState(0);
  const [inboxKey, setInboxKey] = useState(0);
  const [toolStatus, setToolStatus] = useState<"running" | "error" | "done">("error");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  return (
    <div className="page">
      <style>{pageCss}</style>
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">M</span> Mauvi UI</a>
        <nav className="topnav">
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`}>{s.zh}</a>)}
        </nav>
        <div className="top-actions">
          <button type="button" className="ghost-btn" onClick={() => setDark((d) => !d)} aria-label="切换深浅色">
            {dark ? "☀ 浅色" : "☾ 深色"}
          </button>
          <a className="ghost-btn" href="https://github.com/JZDKG/mauvi-ui" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </header>

      <main id="top" className="wrap">
        <div className="hero">
          <div className="hero-badge">React 19 · TypeScript · 零样式依赖 · MIT</div>
          <h1>给 AI Agent 产品的<br />界面组件库</h1>
          <p>工具调用、审批、活动日志、思考状态——Agent 在干什么、需要你决定什么，一眼看清。每个组件一个文件，样式自包含，复制进项目就能用。</p>
          <div className="hero-install"><code>npm install mauvi-ui</code></div>
          <div className="hero-demo">
            <ThinkingLoader phases={["正在分析需求", "读取 Mauvi 仓库", "规划修改", "等待审批"]} />
          </div>
        </div>

        <Section
          id="tool-call-card" name="ToolCallCard" zh="工具调用卡片"
          desc="一次工具调用一行：状态点、实时计时、摘要。点击展开参数与结果（JSON 着色），运行中带 shimmer，报错带重试。点下面报错卡片的「重试」试试。"
          props={[["name", "string", "工具名"], ["summary", "string", "一行摘要"], ["status", '"running"|"done"|"error"', "状态"], ["args / result", "unknown", "展开后 JSON 展示"], ["onRetry", "() => void", "报错重试回调"]]}
          code={`<ToolCallCard\n  name="shell"\n  summary="运行 pnpm test"\n  status="running"\n  args={{ cmd: "pnpm test" }}\n/>`}
        >
          <div className="stack">
            <ToolCallCard name="read_file" summary="读取 DESIGN.md" status="done" durationMs={320}
              args={{ path: "DESIGN.md" }} result={{ lines: 412, tokens: 6800 }} />
            <ToolCallCard name="shell" summary="运行 pnpm test:fast" status="running"
              args={{ cmd: "pnpm test:fast", cwd: "~/Mauvi" }} />
            <ToolCallCard name="edit_file" summary="修改 web/src/App.tsx" status={toolStatus} durationMs={1840} defaultOpen
              args={{ path: "web/src/App.tsx", old: "const theme", new: "const mode" }}
              error={toolStatus === "error" ? "未找到匹配文本：文件已被其他执行器修改，请重新读取后再编辑。" : undefined}
              result={toolStatus === "done" ? { ok: true, changedLines: 3 } : undefined}
              onRetry={() => { setToolStatus("running"); setTimeout(() => setToolStatus("done"), 1600); }} />
          </div>
        </Section>

        <Section
          id="decision-inbox" name="DecisionInbox" zh="审批收件箱"
          desc="Agent 停下来等你拍板的地方。每项两个快捷答案，答完确认动画并折叠消失，全部处理完显示空状态。把三项都答完试试，再点重置。"
          props={[["items", "DecisionItem[]", "待决事项"], ["onDecide", "(id, action) => void", "决定回调"], ["emptyText", "string", "空状态文案"]]}
          code={`<DecisionInbox items={[\n  { id: "1", title: "允许运行 shell 命令？",\n    detail: "pnpm build", risk: "medium",\n    actions: ["批准", "拒绝"] },\n]} onDecide={handle} />`}
        >
          <DecisionInbox key={inboxKey} items={[
            { id: "d1", title: "允许运行这条 shell 命令？", detail: "pnpm build && electron-builder --mac", risk: "medium", actions: ["批准", "拒绝"] },
            { id: "d2", title: "子 Agent 请求写入工作区外文件", detail: "~/.config/mauvi/config.json", risk: "high", actions: ["批准", "拒绝"] },
            { id: "d3", title: "把这次运行的摘要发到飞书？", detail: "3 个文件变更，测试全部通过", risk: "low", actions: ["发送", "不发"] },
          ]} />
          <button type="button" className="reset-btn" onClick={() => setInboxKey((k) => k + 1)}>↻ 重置演示</button>
        </Section>

        <Section
          id="thinking-loader" name="ThinkingLoader" zh="思考状态"
          desc="AI 思考药丸：旋转图标、阶段文案轮换加流光、跳动圆点；完成时变成描边动画的对勾。"
          props={[["phases", "string[]", "轮换阶段文案"], ["done", "boolean", "完成态"], ["intervalMs", "number", "每阶段毫秒"]]}
          code={`<ThinkingLoader\n  phases={["正在思考", "读取上下文"]}\n  done={finished} />`}
        >
          <div className="row">
            <ThinkingLoader done={thinkingDone} doneText="已生成回复" />
            <button type="button" className="reset-btn" onClick={() => setThinkingDone((d) => !d)}>
              {thinkingDone ? "回到思考中" : "标记完成"}
            </button>
          </div>
        </Section>

        <Section
          id="message-actions" name="MessageActions" zh="消息操作条"
          desc="AI 消息下方的安静操作条：复制变对勾、重新生成旋转、赞/踩弹跳、版本切换 1/3。都点一遍试试。"
          props={[["text", "string", "复制内容"], ["versions", "number", "版本总数"], ["onRegenerate", "() => void", "重试回调"], ["onFeedback", "(kind) => void", "赞踩回调"]]}
          code={`<MessageActions\n  text={reply} versions={3}\n  onRegenerate={retry} />`}
        >
          <div className="chat-bubble">
            <p>已把 Mauvi 的审批流程改成三档：只读、帮我批准、完全访问。完全访问只对当前对话生效，重启即失效。</p>
            <MessageActions text="已把 Mauvi 的审批流程改成三档。" versions={3} />
          </div>
        </Section>

        <Section
          id="code-block" name="CodeBlock" zh="代码块"
          desc="文件名头、语言标签、复制按钮、行号和简单语法着色。用来展示 Agent 写的代码或命令。"
          props={[["code", "string", "代码内容"], ["filename", "string", "文件名"], ["language", "string", "语言标签"], ["showLineNumbers", "boolean", "行号开关"]]}
          code={`<CodeBlock filename="agent.ts"\n  language="ts" code={source} />`}
        >
          <CodeBlock filename="src/app/agent.ts" language="ts" code={`// Mauvi 执行器调度\nconst worker = await spawnWorker("claude-code");\nconst result = await worker.run({\n  task: "修复审批卡片的折叠动画",\n  permission: "approve", // 帮我批准\n  timeoutMs: 120000,\n});\nif (result.ok) {\n  await notify("任务完成，测试全部通过");\n}`} />
        </Section>

        <Section
          id="agent-activity-log" name="AgentActivityLog" zh="活动日志"
          desc="一次运行的完整故事：主线条目逐个入场，子 Agent 分出泳道（缩进加连接线）再合并回来，提问条目直接在日志里 Approve / Not now。点「重播」再看一遍入场。"
          props={[["entries", "ActivityEntry[]", "日志条目"], ["stagger", "boolean", "逐个入场"], ["onAnswer", "(entry, answer) => void", "提问回答回调"]]}
          code={`<AgentActivityLog entries={[\n  { id: "1", kind: "read", agent: "主 Agent",\n    action: "读取了", chip: "DESIGN.md" },\n]} onAnswer={handle} />`}
        >
          <AgentActivityLog key={runKey} title="运行 · 给 Mauvi 加审批收件箱" entries={[
            { id: "a1", kind: "read", agent: "主 Agent", action: "读取了设计规范", chip: "DESIGN.md", time: "03:41" },
            { id: "a2", kind: "tool", agent: "主 Agent", action: "把测试任务交给子 Agent", time: "03:42" },
            { id: "a3", kind: "tool", agent: "子 Agent · 测试", action: "运行快速回归", chip: "pnpm test:fast", lane: "测试", time: "03:42" },
            { id: "a4", kind: "edit", agent: "主 Agent", action: "新增审批收件箱组件", chip: "DecisionInbox.tsx", time: "03:44" },
            { id: "a5", kind: "ask", agent: "主 Agent", action: "可以推送到 GitHub 吗？", chip: "git push", time: "03:45" },
            { id: "a6", kind: "done", agent: "主 Agent", action: "合并子 Agent 结果，214 个测试全部通过", merges: ["测试"], time: "03:46" },
          ]} />
          <button type="button" className="reset-btn" onClick={() => setRunKey((k) => k + 1)}>↻ 重播入场</button>
        </Section>

        <Section
          id="segmented-control" name="SegmentedControl" zh="分段选择"
          desc="2–5 个选项，滑块带弹性滑动动画，支持键盘左右方向键。演示里是 Mauvi 的三档对话权限。"
          props={[["options", "SegmentedOption[]", "选项列表"], ["value / defaultValue", "string", "当前值"], ["onChange", "(value) => void", "切换回调"]]}
          code={`<SegmentedControl options={[\n  { value: "readonly", label: "只读" },\n  { value: "approve", label: "帮我批准" },\n  { value: "full", label: "完全访问" },\n]} />`}
        >
          <div className="stack">
            <SegmentedControl ariaLabel="对话权限" value={perm} onChange={setPerm} options={[
              { value: "readonly", label: "只读", icon: "◐" },
              { value: "approve", label: "帮我批准", icon: "✓" },
              { value: "full", label: "完全访问", icon: "⚡" },
            ]} />
            <p className="hint">
              {perm === "readonly" && "只读：Agent 只能看，不能改任何文件。"}
              {perm === "approve" && "帮我批准：常规操作自动放行，shell 与外部写入等你点头。"}
              {perm === "full" && "完全访问：仅当前对话生效，重启或降档即失效。"}
            </p>
          </div>
        </Section>

        <Section
          id="notification-stack" name="NotificationStack" zh="通知堆叠"
          desc="通知卡片堆叠：关掉前一张，下一张滑上来；带自动消失进度条。点 ✕ 或等它自动消失。"
          props={[["items", "NotificationItem[]", "通知列表"], ["autoDismissMs", "number", "自动消失毫秒，0 关闭"], ["onDismiss", "(id) => void", "关闭回调"]]}
          code={`<NotificationStack items={[\n  { id: "1", title: "任务完成",\n    kind: "success" },\n]} autoDismissMs={5000} />`}
        >
          <NotificationStack key={notifKey} autoDismissMs={6000} items={[
            { id: "n1", title: "OpenHands 额度到账", detail: "Available Credits $100.00，可以查看 LLM Key 了", kind: "success" },
            { id: "n2", title: "子 Agent 等待审批", detail: "shell: pnpm build 已挂起 2 分钟", kind: "warning" },
            { id: "n3", title: "每日文章已发送", detail: "《99% 可靠，为什么还不够》已送达邮箱", kind: "info" },
          ]} />
          <button type="button" className="reset-btn" onClick={() => setNotifKey((k) => k + 1)}>↻ 重置演示</button>
        </Section>

        <footer className="footer">
          <p>Mauvi UI · MIT License · © 2026 JZDKG</p>
          <p className="footer-sub">灵感来自 affectUI 的 Agent 界面探索；本库为原创实现，视觉与代码均独立设计。</p>
        </footer>
      </main>
    </div>
  );
}

const pageCss = `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font:15px/1.65 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:var(--mui-surface,#fbfbfc);color:var(--mui-text,#17171c);transition:background .3s,color .3s}
[data-theme="dark"] body{background:#101014}
.page{min-height:100vh}
.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:20px;padding:12px 24px;background:color-mix(in srgb,var(--mui-bg,#fff) 82%,transparent);backdrop-filter:blur(14px);border-bottom:1px solid var(--mui-border,rgba(0,0,0,.09))}
.brand{display:flex;align-items:center;gap:9px;font-weight:750;font-size:17px;color:inherit;text-decoration:none;white-space:nowrap}
.brand-mark{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#4f46e5,#8b5cf6);color:#fff;font-weight:800}
.topnav{display:flex;gap:4px;flex:1;overflow-x:auto;scrollbar-width:none}
.topnav::-webkit-scrollbar{display:none}
.topnav a{padding:6px 11px;border-radius:8px;color:var(--mui-muted,#6b6b76);text-decoration:none;font-size:13.5px;white-space:nowrap;transition:all .15s}
.topnav a:hover{background:var(--mui-surface-2,#f4f4f6);color:var(--mui-text,#17171c)}
.top-actions{display:flex;gap:8px;flex:none}
.ghost-btn{padding:7px 14px;border-radius:10px;border:1px solid var(--mui-border-strong,rgba(0,0,0,.16));background:var(--mui-bg,#fff);color:inherit;cursor:pointer;font:inherit;font-size:13.5px;text-decoration:none;transition:all .15s;white-space:nowrap}
.ghost-btn:hover{background:var(--mui-surface-2,#f4f4f6)}
.wrap{max-width:920px;margin:0 auto;padding:0 22px 60px}
.hero{text-align:center;padding:72px 0 56px}
.hero-badge{display:inline-block;padding:5px 14px;border:1px solid var(--mui-border,rgba(0,0,0,.09));border-radius:99px;background:var(--mui-bg,#fff);color:var(--mui-muted,#6b6b76);font-size:12.5px;font-weight:600}
.hero h1{font-size:clamp(34px,6vw,54px);line-height:1.15;margin:22px 0 16px;letter-spacing:-.02em}
.hero p{max-width:560px;margin:0 auto;color:var(--mui-muted,#6b6b76);font-size:16.5px}
.hero-install{margin:28px auto 0;display:inline-block;padding:11px 22px;border-radius:12px;background:#17171c;color:#e8e8ee;font-family:ui-monospace,Menlo,monospace;font-size:14px;box-shadow:0 12px 32px -12px rgba(0,0,0,.35)}
[data-theme="dark"] .hero-install{background:#26262f}
.hero-demo{margin-top:30px;display:flex;justify-content:center}
.sec{padding:44px 0 8px;scroll-margin-top:76px}
.sec h2{font-size:26px;margin:0 0 6px;letter-spacing:-.01em}
.sec-zh{color:var(--mui-muted,#6b6b76);font-size:17px;font-weight:550;margin-left:6px}
.sec-desc{color:var(--mui-muted,#6b6b76);margin:0 0 18px;max-width:680px}
.demo{padding:26px;border:1px solid var(--mui-border,rgba(0,0,0,.09));border-radius:18px;background:radial-gradient(circle at 1px 1px,var(--mui-border-strong,rgba(0,0,0,.16)) 1px,transparent 0) 0 0/22px 22px,var(--mui-bg,#fff)}
.sec-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px;align-items:start}
.props{width:100%;border-collapse:collapse;font-size:13px;border:1px solid var(--mui-border,rgba(0,0,0,.09));border-radius:14px;overflow:hidden;background:var(--mui-bg,#fff)}
.props th,.props td{text-align:left;padding:9px 12px;border-bottom:1px solid var(--mui-border,rgba(0,0,0,.09));vertical-align:top}
.props th{background:var(--mui-surface,#fbfbfc);font-size:12px;color:var(--mui-muted,#6b6b76)}
.props tr:last-child td{border-bottom:0}
.props code{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:var(--mui-accent,#4f46e5)}
.stack{display:grid;gap:12px;justify-items:start}
.stack>*{width:100%}
.stack .mui-seg{width:auto}
.row{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.hint{color:var(--mui-muted,#6b6b76);margin:0;font-size:13.5px}
.reset-btn{margin-top:14px;padding:7px 16px;border-radius:10px;border:1px solid var(--mui-border-strong,rgba(0,0,0,.16));background:var(--mui-bg,#fff);color:inherit;cursor:pointer;font:inherit;font-size:13.5px;transition:all .15s}
.reset-btn:hover{background:var(--mui-surface-2,#f4f4f6)}
.reset-btn:active{transform:scale(.96)}
.demo .reset-btn{margin-top:14px}
.row .reset-btn{margin-top:0}
.chat-bubble{max-width:560px;padding:16px 18px 10px;border:1px solid var(--mui-border,rgba(0,0,0,.09));border-radius:16px;background:var(--mui-bg,#fff);box-shadow:var(--mui-shadow,0 8px 24px -12px rgba(0,0,0,.12))}
.chat-bubble p{margin:0 0 10px}
.footer{margin-top:64px;padding-top:28px;border-top:1px solid var(--mui-border,rgba(0,0,0,.09));text-align:center;color:var(--mui-muted,#6b6b76);font-size:13.5px}
.footer-sub{font-size:12.5px;color:var(--mui-faint,#9a9aa5)}
@media(max-width:720px){
  .topnav{display:none}
  .sec-grid{grid-template-columns:1fr}
  .demo{padding:18px 14px}
  .hero{padding:48px 0 40px}
}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}}
`;
