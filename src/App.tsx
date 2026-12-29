import { useEffect, useState, type ReactNode } from "react";
import {
  ToolCallCard, ToolCallGroup, DecisionInbox, ThinkingLoader, MessageActions,
  CodeBlock, AgentActivityLog, SegmentedControl, NotificationStack,
  ApprovalCard, AgentInbox, AgentTree, TraceWaterfall,
  AgentPlan, ChatComposer, AIAnswer, AutonomyDial,
  ContextUsage, AgentBoard, AgentCheckpoints, AgentHandoff,
  CostCard, ModelPicker, DiffView, CommandMenu,
  AgentQueue, AgentHealthCard, FileTree, TerminalView,
  StreamingText, UsageChart, SettingsPanel, EmptyState,
  type ComposerMcpServer,
} from "./index";

const GROUPS: { label: string; items: { id: string; zh: string }[] }[] = [
  { label: "Agent", items: [
    { id: "tool-call-card", zh: "工具调用" }, { id: "approval-card", zh: "审批卡" },
    { id: "decision-inbox", zh: "审批收件箱" }, { id: "agent-inbox", zh: "任务收件箱" },
    { id: "agent-activity-log", zh: "活动日志" }, { id: "agent-tree", zh: "子 Agent 树" },
    { id: "agent-plan", zh: "执行计划" }, { id: "trace-waterfall", zh: "耗时瀑布" },
    { id: "autonomy-dial", zh: "自主程度" }, { id: "agent-board", zh: "任务看板" },
    { id: "agent-checkpoints", zh: "检查点" }, { id: "agent-handoff", zh: "任务交接" },
    { id: "context-usage", zh: "上下文用量" }, { id: "cost-card", zh: "成本卡" },
    { id: "agent-queue", zh: "任务队列" }, { id: "agent-health-card", zh: "健康卡" },
    { id: "usage-chart", zh: "用量图表" },
  ]},
  { label: "对话", items: [
    { id: "thinking-loader", zh: "思考状态" }, { id: "ai-answer", zh: "流式回答" },
    { id: "message-actions", zh: "消息操作" }, { id: "chat-composer", zh: "输入框" },
    { id: "model-picker", zh: "模型选择" }, { id: "command-menu", zh: "命令面板" },
    { id: "streaming-text", zh: "流式文本" },
  ]},
  { label: "基础", items: [
    { id: "code-block", zh: "代码块" }, { id: "diff-view", zh: "代码差异" },
    { id: "segmented-control", zh: "分段选择" },
    { id: "notification-stack", zh: "通知堆叠" }, { id: "file-tree", zh: "文件树" },
    { id: "terminal-view", zh: "终端" }, { id: "settings-panel", zh: "设置面板" },
    { id: "empty-state", zh: "空状态" },
  ]},
];

function Section({ id, name, zh, desc, props, code, width, onReset, children }: {
  id: string; name: string; zh: string; desc: string;
  props: [string, string, string][]; code: string; width: number;
  onReset?: () => void; children: ReactNode;
}) {
  return (
    <section id={id} className="sec">
      <div className="panel">
        <div className="panel-inner" style={{ maxWidth: width }}>{children}</div>
        {onReset && (
          <button type="button" className="reset-btn" onClick={onReset}>重置演示</button>
        )}
      </div>
      <h2>{name} <span className="sec-zh">{zh}</span></h2>
      <p className="sec-desc">{desc}</p>
      <div className="sec-grid">
        <table className="props">
          <thead><tr><th>Prop</th><th>类型</th><th>说明</th></tr></thead>
          <tbody>{props.map(([a, b, c]) => <tr key={a}><td><code>{a}</code></td><td><code>{b}</code></td><td>{c}</td></tr>)}</tbody>
        </table>
        <CodeBlock code={code} filename={`${name} 用法`} language="tsx" showLineNumbers={false} />
      </div>
    </section>
  );
}

export default function App() {
  const [dark, setDark] = useState(false);
  const [perm, setPerm] = useState("approve");
  const [fullLocked, setFullLocked] = useState(true);
  const [range, setRange] = useState("week");
  const [tab, setTab] = useState("runs");
  const [traceKey, setTraceKey] = useState(0);
  const [thinkingDone, setThinkingDone] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [notifKey, setNotifKey] = useState(0);
  const [inboxKey, setInboxKey] = useState(0);
  const [toolKey, setToolKey] = useState(0);
  const [toolStatus, setToolStatus] = useState<"running" | "error" | "done">("error");
  const [msgBusy, setMsgBusy] = useState(false);
  const [approvalKey, setApprovalKey] = useState(0);
  const [planKey, setPlanKey] = useState(0);
  const [answerKey, setAnswerKey] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [voiceRec, setVoiceRec] = useState(false);
  const [composerSeed, setComposerSeed] = useState<string | undefined>(undefined);
  const [composerNote, setComposerNote] = useState("支持麦克风录音切换与 MCP 服务面板开关");
  const [mcpServers, setMcpServers] = useState<ComposerMcpServer[]>([
    { id: "fs", name: "Filesystem", status: "connected", enabled: true, tools: ["read_file", "write_file", "list_dir"] },
    { id: "github", name: "GitHub", status: "connected", enabled: true, tools: ["list_issues", "create_pr", "get_diff"] },
    { id: "postgres", name: "Postgres", status: "disconnected", enabled: false, tools: ["query_sql", "describe_table"] },
  ]);
  const [msgVer, setMsgVer] = useState(0);
  const [ctxKey, setCtxKey] = useState(0);
  const [boardKey, setBoardKey] = useState(0);
  const [ckptKey, setCkptKey] = useState(0);
  const [handoffKey, setHandoffKey] = useState(0);
  const [costKey, setCostKey] = useState(0);
  const [queueKey, setQueueKey] = useState(0);
  const [queueRemovedNote, setQueueRemovedNote] = useState<string | null>(null);
  const [termKey, setTermKey] = useState(0);
  const [streamKey, setStreamKey] = useState(0);
  const [usageKey, setUsageKey] = useState(0);
  const [settingsKey, setSettingsKey] = useState(0);
  const replies = [
    "已把 Mauvi 的审批流程改成三档：只读、帮我批准、完全访问。完全访问只对当前对话生效，重启即失效。",
    "换个说法：三档权限里只有「完全访问」能碰工作区外的文件，而且必须你在本机确认，授权不落库、不跨对话。",
    "再简洁版：只读看、批准批、完全访问全放行——最后一档重启就收回。",
  ];

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  return (
    <div className="page">
      <style>{pageCss}</style>
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">M</span> Mauvi UI</a>
        <nav className="topnav">
          {GROUPS.map((g) => (<span key={g.label} className="nav-group"><span className="nav-label">{g.label}</span>{g.items.map((s) => <a key={s.id} href={`#${s.id}`}>{s.zh}</a>)}</span>))}
        </nav>
        <div className="top-actions">
          <button type="button" className="ghost-btn" onClick={() => setDark((d) => !d)} aria-label="切换深浅色">
            {dark ? "浅色" : "深色"}
          </button>
          <a className="ghost-btn" href="https://github.com/JZDKG/mauvi-ui" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </header>

      <main id="top" className="wrap">
        <div className="hero">
          <div className="hero-badge">React 19 · TypeScript · 零样式依赖 · MIT</div>
          <h1>给 AI Agent 产品的界面组件</h1>
          <p>工具调用、审批、活动日志、思考状态——Agent 在干什么、需要你决定什么，一眼看清。每个组件一个文件，样式自包含。</p>
          <div className="hero-install"><code>npm install mauvi-ui</code></div>
          <div className="hero-demo">
            <ThinkingLoader phases={["正在分析需求", "读取 Mauvi 仓库", "规划修改", "等待审批"]} />
          </div>
        </div>

        <Section
          id="tool-call-card" name="ToolCallCard" zh="工具调用卡片" width={460}
          desc="一次工具调用一行：描边图标、等宽工具名、灰摘要、蓝色实心对勾与时长。点击展开 ARGUMENTS / RESULT，代码区带复制钮，长结果渐隐加 Show all。组头可折叠整组。"
          props={[["name", "string", "工具名"], ["summary", "string", "一行摘要"], ["status", '"running"|"done"|"error"', "状态"], ["args / result", "unknown", "展开后 JSON 展示"], ["onRetry", "() => void", "报错重试回调"]]}
          code={`<ToolCallGroup label="运行了 3 个工具" running>\n  <ToolCallCard name="shell"\n    summary="pnpm test:fast"\n    status="running"\n    args={{ cmd: "pnpm test:fast" }} />\n</ToolCallGroup>`}
          onReset={() => { setToolStatus("error"); setToolKey((k) => k + 1); }}
        >
          <div key={toolKey} className="col">
            <div className="user-bubble">帮我跑一遍快速回归，顺便把审批卡片的折叠动画修了</div>
            <ToolCallGroup label="运行了 3 个工具" running={toolStatus === "running"} durationMs={4200}>
              <ToolCallCard name="read_file" summary="读取 DESIGN.md" status="done" durationMs={320}
                args={{ path: "DESIGN.md" }} result={{ lines: 412, tokens: 6800 }} />
              <ToolCallCard name="shell" summary="pnpm test:fast" status="running"
                args={{ cmd: "pnpm test:fast", cwd: "~/Mauvi" }}
                result={"✓ tests/unit/approval.test.ts (24 tests)\n✓ tests/app/worker.test.ts (58 tests)\n✓ tests/app/sandbox.test.ts (31 tests)\n✓ tests/unit/config.test.ts (17 tests)\n✓ tests/app/session.test.ts (42 tests)\n✓ tests/unit/domain.test.ts (29 tests)\n✓ tests/app/gateway.test.ts (36 tests)\n✓ tests/unit/tools.test.ts (48 tests)\nTest Files  8 passed (8)\n     Tests  285 passed (285)"} />
              <ToolCallCard name="edit_file" summary="修改 web/src/App.tsx" status={toolStatus} durationMs={1840} defaultOpen
                args={{ path: "web/src/App.tsx", old: "const theme", new: "const mode" }}
                error={toolStatus === "error" ? "未找到匹配文本：文件已被其他执行器修改，请重新读取后再编辑。" : undefined}
                result={toolStatus === "done" ? { ok: true, changedLines: 3 } : undefined}
                onRetry={() => { setToolStatus("running"); setTimeout(() => setToolStatus("done"), 1600); }} />
            </ToolCallGroup>
          </div>
        </Section>

        <Section
          id="decision-inbox" name="DecisionInbox" zh="审批收件箱" width={440}
          desc="Agent 停下来等你拍板：手风琴式逐项展开，黑主钮加白次钮。点选后原地变成浅绿确认 pill，计数递减，行折叠消失，下一项展开。"
          props={[["items", "DecisionItem[]", "待决事项"], ["onDecide", "(id, action) => void", "决定回调"], ["emptyText", "string", "空状态文案"]]}
          code={`<DecisionInbox items={[\n  { id: "1", title: "允许运行 shell 命令？",\n    detail: "pnpm build",\n    actions: ["批准", "拒绝"] },\n]} onDecide={handle} />`}
          onReset={() => setInboxKey((k) => k + 1)}
        >
          <DecisionInbox key={inboxKey} items={[
            { id: "d1", title: "允许运行这条 shell 命令？", detail: "pnpm build && electron-builder --mac", risk: "medium", actions: ["批准", "拒绝"] },
            { id: "d2", title: "子 Agent 请求写入工作区外文件", detail: "~/.config/mauvi/config.json", risk: "high", actions: ["批准", "拒绝"] },
            { id: "d3", title: "把这次运行的摘要发到飞书？", detail: "3 个文件变更，测试全部通过", risk: "low", actions: ["发送", "不发"] },
          ]} />
        </Section>

        <Section
          id="thinking-loader" name="ThinkingLoader" zh="思考状态" width={380}
          desc="左对齐小 pill：八辐 spinner、阶段文案垂直滚动切换、宽度随词长伸缩，文字带横向 shimmer 高光。"
          props={[["phases", "string[]", "轮换阶段文案"], ["done", "boolean", "完成态"], ["intervalMs", "number", "每阶段毫秒"]]}
          code={`<ThinkingLoader\n  phases={["正在思考", "读取上下文"]}\n  done={finished} />`}
        >
          <div className="row">
            <ThinkingLoader done={thinkingDone} doneText="已生成回复" />
            <button type="button" className="mini-btn" onClick={() => setThinkingDone((d) => !d)}>
              {thinkingDone ? "回到思考中" : "标记完成"}
            </button>
          </div>
        </Section>

        <Section
          id="message-actions" name="MessageActions" zh="消息操作条" width={400}
          desc="消息卡底部的纯图标操作行，hover 出白 pill tooltip。复制变绿对勾，点踩滑出反馈 chips，重新生成后正文淡入新版本并出现版本切换。"
          props={[["text", "string", "复制内容"], ["versions", "number", "版本总数"], ["feedbackOptions", "string[]", "点踩反馈选项"], ["onRegenerate", "() => void", "重试回调"]]}
          code={`<MessageActions text={reply}\n  onRegeneratingChange={setBusy}\n  onVersionChange={setVer} />`}
        >
          <div className="col">
            <div className="user-bubble">审批权限三档是怎么分的？</div>
            <div className="msg-card">
              <div className="msg-model"><i />Mauvi · claude</div>
              <p className={`msg-body ${msgBusy ? "busy" : ""}`} key={msgVer}>{replies[msgVer % replies.length]}</p>
              <div className="msg-divider" />
              <MessageActions
                text={replies[msgVer % replies.length]}
                onRegeneratingChange={setMsgBusy}
                onVersionChange={setMsgVer}
              />
            </div>
          </div>
        </Section>

        <Section
          id="code-block" name="CodeBlock" zh="代码块" width={480}
          desc="40px 头栏、等宽文件名、复制图标；行号槽、克制语法色、重点行浅蓝通栏加左蓝条。另有 shell 裸形态。"
          props={[["code", "string", "代码内容"], ["filename", "string", "文件名"], ["highlightLines", "number[]", "重点行号"], ["variant", '"card"|"shell"', "卡片或裸形态"]]}
          code={`<CodeBlock filename="agent.ts"\n  highlightLines={[4]}\n  code={source} />`}
        >
          <div className="col">
            <CodeBlock filename="src/app/agent.ts" language="ts" highlightLines={[4]} code={`// Mauvi 执行器调度\nconst worker = await spawnWorker("claude-code");\nconst result = await worker.run({\n  task: "修复审批卡片的折叠动画",\n  permission: "approve",\n  timeoutMs: 120000,\n});\nif (result.ok) notify("任务完成");`} />
            <CodeBlock variant="shell" code={`$ pnpm test:fast\n✓ 285 tests passed in 4.2s`} />
          </div>
        </Section>

        <Section
          id="agent-activity-log" name="AgentActivityLog" zh="活动日志" width={560}
          desc="一次运行的故事：浅蓝竖轨、5px 节点、阶段标签、对象 chip 带像素标记，子 Agent 右移车道肘弯分叉再合并，提问内嵌 Approve / Not now，逐条直播式入场。"
          props={[["entries", "ActivityEntry[]", "日志条目"], ["task", "string", "头栏任务名"], ["intervalMs", "number", "入场节奏"], ["onAnswer", "(entry, answer) => void", "提问回答回调"]]}
          code={`<AgentActivityLog task="加审批收件箱"\n  entries={[\n    { id: "1", kind: "read", group: "Plan",\n      agent: "Builder", action: "read",\n      chip: "DESIGN.md" },\n  ]} />`}
          onReset={() => setRunKey((k) => k + 1)}
        >
          <AgentActivityLog key={runKey} task="给 Mauvi 加审批收件箱" entries={[
            { id: "a1", kind: "read", group: "Plan", agent: "Builder", action: "read the brief in", chip: "DESIGN.md", time: "9:41 AM" },
            { id: "a2", kind: "tool", agent: "Builder", action: "handed testing to a sub-agent", time: "9:42 AM" },
            { id: "a3", kind: "tool", group: "Build", agent: "测试", action: "ran", chip: "pnpm test:fast", lane: "测试", time: "9:42 AM" },
            { id: "a4", kind: "edit", agent: "Builder", action: "created", chip: "DecisionInbox.tsx", after: "+186 −0", time: "9:44 AM" },
            { id: "a5", kind: "message", agent: "Builder", action: "reported back", quote: "审批收件箱已接好，手风琴逐项展开，答完折叠消失。", time: "9:45 AM" },
            { id: "a6", kind: "ask", agent: "Builder", action: "asks: 可以推送到 GitHub 吗？", chip: "git push", time: "9:45 AM" },
            { id: "a7", kind: "done", agent: "Builder", action: "merged it into", chip: "PR #12", merges: ["测试"], time: "9:46 AM" },
          ]} />
        </Section>

        <Section
          id="segmented-control" name="SegmentedControl" zh="分段选择" width={460}
          desc="三种形态：独立 pill、轨道滑块、下划线（可带计数 badge 与单项 disabled）。禁用项置灰无反馈、滑块拖动与键盘方向键自动跳过。"
          props={[["options", "SegmentedOption[]", "选项（label/badge/disabled）"], ["variant", '"pills"|"track"|"underline"', "形态"], ["value / defaultValue", "string", "当前值"], ["onChange", "(value) => void", "切换回调"]]}
          code={`<SegmentedControl variant="track"\n  options={[\n    { value: "readonly", label: "只读" },\n    { value: "approve", label: "帮我批准" },\n    { value: "full", label: "完全访问", disabled: true },\n  ]} />`}
        >
          <div className="seg-card">
            <div className="seg-group">
              <div className="seg-head-row">
                <span className="seg-label">对话权限 · pills（单项可禁用）</span>
                <button
                  type="button"
                  className="seg-lock-btn"
                  onClick={() => {
                    setFullLocked((locked) => {
                      const next = !locked;
                      if (next && perm === "full") setPerm("approve");
                      return next;
                    });
                  }}
                >
                  {fullLocked ? "解锁「完全访问」" : "禁用「完全访问」"}
                </button>
              </div>
              <SegmentedControl variant="pills" ariaLabel="对话权限" value={perm} onChange={setPerm} options={[
                { value: "readonly", label: "只读" },
                { value: "approve", label: "帮我批准" },
                { value: "full", label: "完全访问", disabled: fullLocked },
              ]} />
            </div>
            <div className="seg-group">
              <div className="seg-label">统计范围 · track（拖动与方向键跳过禁用项）</div>
              <SegmentedControl variant="track" ariaLabel="统计范围" value={range} onChange={setRange} options={[
                { value: "day", label: "今天" },
                { value: "week", label: "本周" },
                { value: "quarter", label: "本季", disabled: true },
                { value: "month", label: "本月" },
              ]} />
            </div>
            <div className="seg-group">
              <div className="seg-label">视图 · underline</div>
              <SegmentedControl variant="underline" ariaLabel="视图" value={tab} onChange={setTab} options={[
                { value: "runs", label: "运行", badge: 3 },
                { value: "approvals", label: "审批", badge: 1 },
                { value: "audit", label: "审计", badge: 0, disabled: true },
                { value: "logs", label: "日志" },
              ]} />
            </div>
          </div>
        </Section>

        <Section
          id="notification-stack" name="NotificationStack" zh="通知堆叠" width={380}
          desc="纸堆式堆叠：后卡下偏缩小只露底边，前卡带 badge、标题、两行正文与行动钮，右上角极淡同心圆线稿。点 × 侧上滑出，下一张弹簧补位，高度不变。"
          props={[["items", "NotificationItem[]", "通知（badge/actionLabel）"], ["autoDismissMs", "number", "自动消失毫秒，0 关闭"], ["onAction", "(id) => void", "行动钮回调"]]}
          code={`<NotificationStack items={[\n  { id: "1", badge: "额度到账",\n    title: "OpenHands $100 已到账",\n    actionLabel: "查看 LLM Key" },\n]} />`}
          onReset={() => setNotifKey((k) => k + 1)}
        >
          <NotificationStack key={notifKey} items={[
            { id: "n1", badge: "额度到账", title: "OpenHands 额度到账", detail: "Available Credits $100.00，可以去查看 LLM Key 并接入 Mauvi 了。", kind: "success", actionLabel: "查看 LLM Key" },
            { id: "n2", badge: "等待审批", title: "子 Agent 等待审批", detail: "shell: pnpm build 已挂起 2 分钟，需要你点头才能继续。", kind: "warning", actionLabel: "去审批" },
            { id: "n3", badge: "每日文章", title: "每日文章已发送", detail: "《99% 可靠，为什么还不够》已送达你的邮箱。", kind: "info", actionLabel: "打开邮箱" },
          ]} />
        </Section>

        <Section
          id="approval-card" name="ApprovalCard" zh="行动审批卡" width={480}
          desc="Agent 动手前先过你这一关：风险徽章、等宽动作预览、⌘⏎ 批准 / Esc 拒绝、顶部倒计时条（悬停暂停）。决定后平滑变形为已解决行，可撤销。"
          props={[["title / agent", "string", "动作标题与发起者"], ["risk", '"low"|"medium"|"high"', "风险等级"], ["preview", "string", "命令/diff 预览"], ["timeoutSec", "number", "倒计时秒数，0 关闭"], ["onDecide / onUndo", "回调", "决定与撤销"]]}
          code={`<ApprovalCard agent="Builder" risk="high"\n  title="执行 shell 命令"\n  preview="$ git push origin main"\n  timeoutSec={30}\n  onDecide={(ok) => run(ok)} />`}
          onReset={() => setApprovalKey((k) => k + 1)}
        >
          <div key={approvalKey} className="col">
            <ApprovalCard agent="Builder" risk="high" title="推送到 GitHub 远程仓库" previewLabel="SHELL"
              preview={"$ git push origin main\n→ JZDKG/mauvi-ui  main → main"} timeoutSec={30} />
            <ApprovalCard agent="测试" risk="low" title="读取项目配置文件" previewLabel="READ"
              preview={"read_file  ~/.config/mauvi/config.json"} timeoutSec={0} />
          </div>
        </Section>

        <Section
          id="agent-inbox" name="AgentInbox" zh="后台任务收件箱" width={520}
          desc="所有后台 Agent 任务一列看清：状态标签、执行器、相对时间，筛选 tabs 带计数。点行展开最近步骤，待审批可直接 Approve / Reject，失败可 Retry。"
          props={[["tasks", "InboxTask[]", "任务列表"], ["onAction", "(id, action) => void", "approve/reject/retry/open"], ["title", "string", "头栏标题"]]}
          code={`<AgentInbox tasks={[\n  { id: "1", title: "跑快速回归",\n    executor: "claude-code",\n    status: "running", timeLabel: "2 分钟前",\n    steps: ["读取 DESIGN.md"] },\n]} onAction={handle} />`}
        >
          <AgentInbox title="后台任务" tasks={[
            { id: "t1", title: "修复审批卡片折叠动画", executor: "claude-code", status: "running", timeLabel: "2 分钟前", steps: ["读取 DESIGN.md", "修改 DecisionInbox.tsx", "运行 pnpm test:fast"] },
            { id: "t2", title: "推送 mauvi-ui 到 GitHub", executor: "codex", status: "waiting", timeLabel: "5 分钟前", steps: ["构建通过", "等待批准 git push"] },
            { id: "t3", title: "生成每日认知文章", executor: "Mauvi Worker", status: "done", timeLabel: "1 小时前", steps: ["检索来源", "写作完成", "已发送邮箱"] },
            { id: "t4", title: "打包 macOS 桌面端", executor: "electron-builder", status: "failed", timeLabel: "3 小时前", steps: ["vite build 成功", "签名失败：证书过期"] },
          ]} />
        </Section>

        <Section
          id="agent-tree" name="AgentTree" zh="子 Agent 树" width={520}
          desc="编排者与子 Agent 的实时树：状态点呼吸高亮、当前动作、耗时与成本，成本向上传递汇总。分支可折叠为一行摘要，肘弯连接线连起父子。"
          props={[["root", "AgentNode", "根节点（递归 children）"], ["onToggle", "(id, collapsed) => void", "折叠回调"]]}
          code={`<AgentTree root={{\n  id: "root", name: "Builder",\n  status: "running", cost: 0.42,\n  children: [{ id: "t", name: "测试",\n    status: "done", cost: 0.08 }],\n}} />`}
        >
          <AgentTree root={{
            id: "root", name: "Builder", status: "running", action: "编排中：汇总子 Agent 结果", elapsedLabel: "4m 12s", cost: 0.42,
            children: [
              { id: "c1", name: "测试", status: "done", action: "pnpm test:fast 全部通过", elapsedLabel: "1m 03s", cost: 0.08 },
              { id: "c2", name: "文档", status: "running", action: "更新 README 组件清单", elapsedLabel: "38s", cost: 0.05,
                children: [{ id: "c21", name: "校对", status: "waiting", action: "等待文档初稿", elapsedLabel: "—", cost: 0.01 }] },
              { id: "c3", name: "部署", status: "idle", action: "等待批准后推送", elapsedLabel: "—", cost: 0 },
            ],
          }} />
        </Section>

        <Section
          id="trace-waterfall" name="TraceWaterfall" zh="耗时瀑布" width={640}
          desc="一次运行的时间与成本去向：支持 parentId 树形父子缩进、连续圆角连接线与子树折叠（折叠后显示子级数量与总时长汇总），无父子字段时照常平铺渲染。"
          props={[["spans", "TraceSpan[]", "片段（含可选 parentId）"], ["totalLabel", "string", "总耗时文案"], ["defaultCollapsedIds", "string[]", "初始折叠的父级 id"], ["onToggle", "(id, collapsed) => void", "折叠/展开回调"]]}
          code={`<TraceWaterfall spans={[\n  { id: "s1", label: "子 Agent · 构建",\n    type: "agent", startMs: 0,\n    durationMs: 28000, cost: 0.08 },\n  { id: "s2", parentId: "s1",\n    label: "edit_file", type: "tool",\n    startMs: 1200, durationMs: 1800 },\n]} />`}
          onReset={() => setTraceKey((k) => k + 1)}
        >
          <TraceWaterfall key={traceKey} spans={[
            { id: "s1", label: "claude · 规划", type: "llm", startMs: 0, durationMs: 3300, tokens: 8200, cost: 0.11 },
            { id: "s2", parentId: "s1", label: "read_file ×6", type: "tool", startMs: 2100, durationMs: 1100, cost: 0 },
            { id: "s3", label: "子 Agent · 构建验证", type: "agent", startMs: 3300, durationMs: 63000, tokens: 45200, cost: 0.08 },
            { id: "s4", parentId: "s3", label: "claude · 生成代码", type: "llm", startMs: 4200, durationMs: 20300, tokens: 32100, cost: 0.24 },
            { id: "s4a", parentId: "s4", label: "edit_file · Waterfall", type: "tool", startMs: 14500, durationMs: 2200, cost: 0 },
            { id: "s4b", parentId: "s4", label: "edit_file · Composer", type: "tool", startMs: 19200, durationMs: 2600, cost: 0 },
            { id: "s5", parentId: "s3", label: "shell · pnpm build", type: "tool", startMs: 24500, durationMs: 6400, cost: 0 },
            { id: "s6", parentId: "s3", label: "shell · pnpm test", type: "tool", startMs: 30900, durationMs: 34800, cost: 0 },
            { id: "s7", label: "claude · 汇总", type: "llm", startMs: 66300, durationMs: 3100, tokens: 5600, cost: 0.07 },
          ]} />
        </Section>

        <Section
          id="agent-plan" name="AgentPlan" zh="执行计划" width={480}
          desc="动手前先看计划：拖拽排序、双击改名、删除、添加步骤；运行时每步状态图标加实时耗时，顶部进度条。试着拖一拖、双击改个名。"
          props={[["steps", "PlanStep[]", "初始步骤"], ["running", "boolean", "运行中高亮"], ["onChange", "(steps) => void", "任何变更回调"]]}
          code={`<AgentPlan running steps={[\n  { id: "1", title: "读取需求",\n    status: "done" },\n  { id: "2", title: "实现组件",\n    status: "running" },\n]} />`}
          onReset={() => setPlanKey((k) => k + 1)}
        >
          <AgentPlan key={planKey} running title="给 Mauvi 加任务收件箱" steps={[
            { id: "p1", title: "读取 DESIGN.md 与现有组件", status: "done", elapsedLabel: "32s" },
            { id: "p2", title: "实现 AgentInbox 组件", status: "done", elapsedLabel: "2m 10s" },
            { id: "p3", title: "接入展示页并截图验收", status: "running", elapsedLabel: "48s" },
            { id: "p4", title: "跑完整测试", status: "failed", elapsedLabel: "1m 02s" },
            { id: "p5", title: "推送 GitHub 并部署", status: "todo" },
          ]} />
        </Section>

        <Section
          id="chat-composer" name="ChatComposer" zh="提示词输入框" width={560}
          desc="多行自适应、模型下拉、可选 MCP 服务开关面板（列出工具与连接状态点）、可选语音输入麦克风、上下文用量小环，Enter 发送；不传语音/MCP prop 时保持极简。"
          props={[["models", "ComposerModel[]", "模型列表"], ["onSend", "(text, modelId) => void", "发送回调"], ["generating / onStop", "boolean / 回调", "生成中状态"], ["onVoiceInput / voiceRecording", "(rec) => void / boolean", "可选语音输入切换"], ["mcpServers / onMcpToggle", "ComposerMcpServer[] / 回调", "可选 MCP 面板与开关"], ["contextUsed", "0–1", "上下文用量"]]}
          code={`<ChatComposer contextUsed={0.62}\n  mcpServers={mcpServers}\n  onMcpToggle={(id, on) => toggleMcp(id, on)}\n  onVoiceInput={(rec) => setRecording(rec)}\n  onSend={(text, model) => ask(text, model)} />`}
        >
          <div className="col">
            <ChatComposer
              value={composerSeed}
              contextUsed={0.62}
              generating={generating}
              voiceRecording={voiceRec}
              mcpServers={mcpServers}
              placeholder="让 Mauvi 做点什么？试试点 MCP 或麦克风按钮…"
              onVoiceInput={(rec) => {
                setVoiceRec(rec);
                if (rec) {
                  setComposerNote("录音中…再次点击麦克风结束并填入示例转写文本");
                } else {
                  const sample = "用 GitHub MCP 列出最近打开的 issue 并按优先级汇总";
                  setComposerSeed(sample);
                  setComposerNote("已停止录音（onVoiceInput(false)），已填入示例语音文本");
                }
              }}
              onMcpToggle={(serverId, enabled) => {
                const target = mcpServers.find((s) => s.id === serverId);
                setMcpServers((prev) =>
                  prev.map((s) =>
                    s.id === serverId
                      ? { ...s, enabled, status: enabled ? "connected" : "disconnected" }
                      : s,
                  ),
                );
                setComposerNote(`MCP 服务「${target?.name ?? serverId}」已${enabled ? "启用" : "关闭"}`);
              }}
              onSend={(text, modelId) => {
                const enabledCount = mcpServers.filter((s) => s.enabled !== false).length;
                setGenerating(true);
                setComposerNote(`已发送至 ${modelId}（携带 ${enabledCount} 个启用 MCP 服务）：「${text.slice(0, 22)}${text.length > 22 ? "…" : ""}」`);
                setTimeout(() => setGenerating(false), 3200);
              }}
              onStop={() => {
                setGenerating(false);
                setComposerNote("已停止生成");
              }}
            />
            <div className="demo-hint" role="status" aria-live="polite">{composerNote}</div>
          </div>
        </Section>

        <Section
          id="ai-answer" name="AIAnswer" zh="流式回答" width={520}
          desc="逐词流式渲染带闪烁光标，引用角标 hover 预览来源，来源卡片行，底部复制/重新生成/赞踩。点重置可重播流式效果。"
          props={[["text", "string", "回答文本，[1] 为引用"], ["sources", "AnswerSource[]", "来源列表"], ["streaming", "boolean", "流式播放"], ["onRegenerate", "() => void", "重新生成"]]}
          code={`<AIAnswer streaming\n  text="审批三档…[1]"\n  sources={[{ title: "DESIGN.md",\n    domain: "mauvi.local" }]} />`}
          onReset={() => setAnswerKey((k) => k + 1)}
        >
          <AIAnswer key={answerKey} streaming modelLabel="Mauvi · claude"
            text="Mauvi 的审批分三档：只读、帮我批准、完全访问[1]。完全访问能读写工作区外文件，但只对当前对话生效，重启或换设备即失效[2]。子 Agent 和无人值守调度永远走隔离规则，不受这档影响。"
            sources={[
              { title: "Mauvi 权限设计说明", domain: "mauvi.local" },
              { title: "AGENTS.md 契约章节", domain: "github.com" },
            ]} />
        </Section>

        <Section
          id="autonomy-dial" name="AutonomyDial" zh="自主程度拨盘" width={560}
          desc="全自动 / 帮我批准 / 每步确认三档拨盘：切换时下方动作在「自动运行」与「先问我」两列间滑动迁移；付款、删除带锁，永远先问你。"
          props={[["value", "0|1|2", "当前档位"], ["actions", "AutonomyAction[]", "动作（locked/autoFrom）"], ["onChange", "(level) => void", "切换回调"]]}
          code={`<AutonomyDial value={1}\n  onChange={setLevel} />`}
        >
          <AutonomyDial value={1} />
        </Section>

        <Section
          id="context-usage" name="ContextUsage" zh="上下文用量" width={520}
          desc="上下文窗口被什么占满了：系统提示、记忆、文件、对话、工具结果分段横条，hover 段与图例互相高亮。占用过高时琥珀/红警告，点「压缩上下文」看段收缩合并为摘要。"
          props={[["segments", "ContextSegment[]", "各段 token 数"], ["limit", "number", "窗口上限"], ["onCompress", "() => void", "压缩回调"]]}
          code={`<ContextUsage limit={200000}\n  segments={[\n    { id: "sys", label: "系统提示",\n      tokens: 18000 },\n    { id: "chat", label: "对话",\n      tokens: 62000 },\n  ]} />`}
          onReset={() => setCtxKey((k) => k + 1)}
        >
          <ContextUsage key={ctxKey} />
        </Section>

        <Section
          id="agent-board" name="AgentBoard" zh="任务看板" width={760}
          desc="所有 Agent 任务按状态分列：排队、运行中、待审批、已完成。卡片可拖拽跨列，待审批卡琥珀左边框提示，高优先级红点。试着拖一张卡到另一列。"
          props={[["columns", "AgentBoardColumn[]", "看板列"], ["cards", "AgentBoardCard[]", "任务卡"], ["onMove", "(id, from, to) => void", "拖拽移动回调"]]}
          code={`<AgentBoard cards={[\n  { id: "1", title: "跑快速回归",\n    agent: "claude-code",\n    columnId: "running",\n    elapsedLabel: "2m", cost: 0.08 },\n]} onMove={handle} />`}
          onReset={() => setBoardKey((k) => k + 1)}
        >
          <AgentBoard key={boardKey} />
        </Section>

        <Section
          id="agent-checkpoints" name="AgentCheckpoints" zh="运行检查点" width={520}
          desc="像 git 一样回退 Agent 的运行：点任意检查点选中，点「回退到此处」后后续节点变淡成为已放弃分支，并从该点长出新分支重试。"
          props={[["checkpoints", "AgentCheckpoint[]", "检查点列表"], ["onRewind", "(id) => void", "回退回调"]]}
          code={`<AgentCheckpoints checkpoints={[\n  { id: "1", label: "读取需求",\n    timeLabel: "09:41" },\n  { id: "2", label: "生成代码",\n    timeLabel: "09:44" },\n]} onRewind={rewind} />`}
          onReset={() => setCkptKey((k) => k + 1)}
        >
          <AgentCheckpoints key={ckptKey} />
        </Section>

        <Section
          id="agent-handoff" name="AgentHandoff" zh="任务交接" width={520}
          desc="任务从一个 Agent 交到另一个：交接目标、已传递上下文清单、文件 chips，未传递项琥珀提示，接收方从等待 spinner 变绿对勾确认。"
          props={[["from / to", "HandoffAgent", "交接双方"], ["goal", "string", "交接目标"], ["contextItems / files", "string[]", "上下文与文件"], ["missing", "string[]", "未传递项"], ["status / onAccept", "状态/回调", "接收状态"]]}
          code={`<AgentHandoff\n  from={{ name: "研究 Agent" }}\n  to={{ name: "编码 Agent" }}\n  goal="实现任务收件箱组件"\n  missing={["设计稿链接"]} />`}
          onReset={() => setHandoffKey((k) => k + 1)}
        >
          <AgentHandoff key={handoffKey} />
        </Section>

        <Section
          id="cost-card" name="CostCard" zh="成本卡" width={460}
          desc="这个月 Agent 花了多少：大数字滚动动画、预算进度条（超 80% 琥珀）、按模型拆分条形图、与昨日对比涨跌。点重置重播数字滚动。"
          props={[["monthCost / todayCost", "number", "本月/今日花费"], ["budget", "number", "月预算"], ["yesterdayCost", "number", "昨日花费（对比）"], ["breakdown", "CostBreakdownItem[]", "拆分明细"]]}
          code={`<CostCard monthCost={86.4}\n  todayCost={4.72} budget={100}\n  yesterdayCost={3.91} />`}
          onReset={() => setCostKey((k) => k + 1)}
        >
          <CostCard key={costKey} />
        </Section>

        <Section
          id="model-picker" name="ModelPicker" zh="模型选择器" width={420}
          desc="触发钮显示当前模型、速度标签与价格；下拉面板可搜索过滤，推荐/全部两组，键盘上下选择、Enter 确认、Esc 关闭。"
          props={[["models", "ModelOption[]", "模型列表"], ["value", "string", "当前模型 id"], ["onChange", "(id) => void", "切换回调"]]}
          code={`<ModelPicker\n  onChange={(id) => setModel(id)} />`}
        >
          <div className="row">
            <span style={{ color: "#737373", fontSize: 13 }}>当前执行器模型</span>
            <ModelPicker />
          </div>
        </Section>

        <Section
          id="diff-view" name="DiffView" zh="代码差异" width={620}
          desc="Agent 改了什么一眼看清：文件头带 +新增/−删除计数，行级红绿底色、双列行号，未变更上下文自动折叠可展开，每文件可折叠、可复制 diff。"
          props={[["files", "DiffFile[]", "文件差异"], ["onCopy", "(path, diff) => void", "复制回调"]]}
          code={`<DiffView files={[\n  { path: "src/agent.ts",\n    additions: 6, deletions: 2,\n    lines: [{ type: "add",\n      newNo: 12, text: "..." }] },\n]} />`}
        >
          <DiffView />
        </Section>

        <Section
          id="command-menu" name="CommandMenu" zh="命令面板" width={460}
          desc="按 ⌘K（或点下方搜索框）唤起：模糊搜索、分组命令、键盘上下加 Enter 执行，执行后有绿色确认反馈。试试搜「新建」或「设置」。"
          props={[["commands", "CommandItem[]", "命令列表"], ["onRun", "(id) => void", "执行回调"], ["open / onOpenChange", "boolean/回调", "受控开关"]]}
          code={`<CommandMenu\n  onRun={(id) => run(id)} />\n// 全局 ⌘K 唤起`}
        >
          <CommandMenu />
        </Section>


        <Section
          id="agent-queue" name="AgentQueue" zh="任务队列" width={560}
          desc="等待中的任务排成一列：优先级徽章、预计耗时、可拖拽排序，悬停或聚焦等待行可单行移除并触发弹簧补位（运行中槽位不可删）；点「领取下一个」看队首滑入空闲槽位。"
          props={[["tasks", "QueueTask[]", "等待任务（priority/eta）"], ["workers", "QueueWorker[]", "执行器槽位"], ["paused", "boolean", "暂停队列"], ["onReorder / onAssign", "回调", "排序与领取"], ["onRemove", "(id: string) => void", "单行移除回调"]]}
          code={`<AgentQueue\n  onAssign={(task, worker) =>\n    dispatch(task, worker)}\n  onRemove={(id) => removeTask(id)} />`}
          onReset={() => {
            setQueueRemovedNote(null);
            setQueueKey((k) => k + 1);
          }}
        >
          <div className="col">
            <AgentQueue
              key={queueKey}
              onRemove={(id) => setQueueRemovedNote(`已移除队列项（onRemove("${id}")），运行中执行槽位不受影响`)}
            />
            {queueRemovedNote && (
              <div className="demo-hint" role="status" aria-live="polite">{queueRemovedNote}</div>
            )}
          </div>
        </Section>

        <Section
          id="agent-health-card" name="AgentHealthCard" zh="Agent 健康卡" width={520}
          desc="一个执行器靠不靠谱：成功率、平均响应、错误率三指标，近 14 次运行条形带（绿成功/红失败/琥珀重试，hover 看详情），总评色点，展开看最近错误。"
          props={[["name", "string", "执行器名"], ["successRate / errorRate", "number", "成功率/错误率 %"], ["avgResponse", "string", "平均响应"], ["runs", "HealthRun[]", "近 N 次运行"], ["errors", "HealthError[]", "最近错误"]]}
          code={`<AgentHealthCard name="claude-code"\n  successRate={94.6}\n  avgResponse="1.8s" errorRate={3.2} />`}
        >
          <AgentHealthCard />
        </Section>

        <Section
          id="file-tree" name="FileTree" zh="文件树" width={440}
          desc="工作区文件一览：文件夹展开折叠动画、扩展名着色图标、git 状态标记（M 琥珀/A 绿/D 红）。支持键盘上下左右导航，顶部搜索过滤并高亮匹配。"
          props={[["nodes", "FileNode[]", "文件树（children/git）"], ["searchable", "boolean", "显示搜索框"], ["onSelect", "(path, node) => void", "选中回调"]]}
          code={`<FileTree\n  onSelect={(path) => open(path)} />`}
        >
          <FileTree />
        </Section>

        <Section
          id="terminal-view" name="TerminalView" zh="终端视图" width={620}
          desc="深色终端窗：命令逐字打字、输出逐行出现、ANSI 颜色、运行光标闪烁。可停止、可重播、可复制全部输出。"
          props={[["title", "string", "窗口标题"], ["lines", "TerminalLine[]", "命令/输出脚本"], ["autoPlay", "boolean", "自动播放"], ["onStop", "() => void", "停止回调"]]}
          code={`<TerminalView title="mauvi — zsh"\n  lines={[\n    { type: "command",\n      text: "pnpm build" },\n    { type: "output",\n      text: "✓ built in 1.2s" },\n  ]} />`}
          onReset={() => setTermKey((k) => k + 1)}
        >
          <TerminalView key={termKey} />
        </Section>

        <Section
          id="streaming-text" name="StreamingText" zh="流式文本" width={560}
          desc="逐词淡入加 blur 凝实的流式文本：中文逐字、英文逐词，支持 **粗体** 与 `内联代码`。速度三档可调，可暂停/继续/重播，完成有回调。"
          props={[["text", "string", "文本（**粗体**/`代码`）"], ["speed", "number", "初始词速/秒"], ["autoStart", "boolean", "自动开始"], ["onDone", "() => void", "完成回调"]]}
          code={`<StreamingText speed={20}\n  text="已把 **审批流程** 改成三档，\n    完全访问只对当前对话生效。"\n  onDone={() => setDone(true)} />`}
          onReset={() => setStreamKey((k) => k + 1)}
        >
          <StreamingText key={streamKey} />
        </Section>

        <Section
          id="usage-chart" name="UsageChart" zh="用量图表" width={620}
          desc="7/30 天用量柱状图：柱生长动画、hover tooltip、紫色折线叠加可开关、峰值标注、总计数字滚动。传空数组显示空状态。"
          props={[["data7 / data30", "UsagePoint[]", "7/30 天数据"], ["unit", "string", "单位"], ["showLine", "boolean", "初始显示折线"]]}
          code={`<UsageChart unit="tokens" />`}
          onReset={() => setUsageKey((k) => k + 1)}
        >
          <UsageChart key={usageKey} />
        </Section>

        <Section
          id="settings-panel" name="SettingsPanel" zh="设置面板" width={560}
          desc="分组设置行：开关、选择、滑杆、文本，改动即时保存指示（保存中转已保存）。可搜索过滤设置，危险区红色边框加确认弹窗。"
          props={[["groups", "SettingGroup[]", "设置分组"], ["onChange", "(id, value) => void", "改动回调"], ["onDanger", "(action) => void", "危险操作回调"]]}
          code={`<SettingsPanel\n  onChange={(id, v) => save(id, v)} />`}
          onReset={() => setSettingsKey((k) => k + 1)}
        >
          <SettingsPanel key={settingsKey} />
        </Section>

        <Section
          id="empty-state" name="EmptyState" zh="空状态" width={440}
          desc="三种空状态：无任务、无结果、出错。原创 SVG 几何线稿逐笔描边入场，标题加说明加行动按钮。点上方小钮切换形态。"
          props={[["variant", '"no-tasks"|"no-results"|"error"', "形态"], ["title / desc", "string", "标题与说明"], ["actionLabel", "string", "按钮文案，空隐藏"], ["showSwitcher", "boolean", "显示形态切换钮"], ["onAction", "() => void", "按钮回调"]]}
          code={`<EmptyState variant="no-tasks"\n  onAction={() => newTask()} />`}
        >
          <EmptyState showSwitcher />
        </Section>

        <footer className="footer">
          <p>Mauvi UI · MIT License · © 2026 JZDKG</p>
          <p className="footer-sub">灵感来自 affectUI 的 Agent 界面探索；本库为原创实现，视觉语言独立设计。</p>
        </footer>
      </main>
    </div>
  );
}

const pageCss = `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;font:14px/1.6 Inter,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#fafafa;color:#171717;transition:background .25s,color .25s}
[data-theme="dark"] body{background:#111111;color:#f5f5f5}
.page{min-height:100vh}
.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:20px;padding:10px 24px;background:color-mix(in srgb,#fafafa 85%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid #e7e7e7}
[data-theme="dark"] .topbar{background:color-mix(in srgb,#111111 85%,transparent);border-bottom-color:#2e2e2e}
.brand{display:flex;align-items:center;gap:8px;font-weight:650;font-size:15px;color:inherit;text-decoration:none;white-space:nowrap}
.brand-mark{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#111;color:#fff;font-weight:700;font-size:13px}
[data-theme="dark"] .brand-mark{background:#f5f5f5;color:#111}
.topnav{display:flex;gap:2px;flex:1;overflow-x:auto;scrollbar-width:none}
.topnav::-webkit-scrollbar{display:none}
.topnav a{padding:5px 10px;border-radius:7px;color:#737373;text-decoration:none;font-size:13px;white-space:nowrap;transition:color .15s,background .15s}
.topnav a:hover{color:inherit;background:rgba(0,0,0,.04)}
.nav-group{display:flex;align-items:center;gap:2px;flex:none}
.nav-label{font-size:11px;color:#a3a3a3;font-weight:600;margin:0 2px 0 10px;letter-spacing:.05em}
.nav-group:first-child .nav-label{margin-left:0}
[data-theme="dark"] .topnav a:hover{background:rgba(255,255,255,.06)}
.top-actions{display:flex;gap:8px;flex:none}
.ghost-btn{height:28px;padding:0 12px;display:inline-flex;align-items:center;border-radius:8px;border:1px solid #e5e5e5;background:#fff;color:inherit;cursor:pointer;font:inherit;font-size:13px;text-decoration:none;transition:background .15s,transform .15s;white-space:nowrap}
[data-theme="dark"] .ghost-btn{background:#1c1c1c;border-color:#2e2e2e}
.ghost-btn:hover{background:#f4f4f5}
[data-theme="dark"] .ghost-btn:hover{background:#262626}
.ghost-btn:active{transform:scale(.97)}
.wrap{max-width:880px;margin:0 auto;padding:0 22px 64px}
.hero{text-align:center;padding:64px 0 48px}
.hero-badge{display:inline-block;padding:3px 12px;border:1px solid #e5e5e5;border-radius:99px;background:#fff;color:#737373;font-size:12px;font-weight:550}
[data-theme="dark"] .hero-badge{background:#1c1c1c;border-color:#2e2e2e}
.hero h1{font-size:clamp(30px,5vw,44px);line-height:1.18;margin:20px 0 12px;letter-spacing:-.02em;font-weight:700}
.hero p{max-width:540px;margin:0 auto;color:#737373;font-size:15px}
.hero-install{margin:24px auto 0;display:inline-block;padding:9px 18px;border-radius:10px;background:#111;color:#f5f5f5;font-family:ui-monospace,Menlo,monospace;font-size:13.5px}
[data-theme="dark"] .hero-install{background:#262626}
.hero-demo{margin-top:26px;display:flex;justify-content:center}
.sec{padding:28px 0 12px;scroll-margin-top:64px}
.panel{position:relative;border:1px solid #e7e7e7;border-radius:18px;background:#fff;padding:44px 32px}
[data-theme="dark"] .panel{background:#171717;border-color:#2e2e2e}
.panel-inner{margin:0 auto}
.reset-btn{position:absolute;right:14px;bottom:12px;padding:3px 10px;border:0;border-radius:7px;background:none;color:#a3a3a3;cursor:pointer;font:inherit;font-size:12px;transition:color .15s,background .15s}
.reset-btn:hover{color:inherit;background:rgba(0,0,0,.04)}
[data-theme="dark"] .reset-btn:hover{background:rgba(255,255,255,.06)}
.sec h2{font-size:20px;margin:22px 0 4px;letter-spacing:-.01em;font-weight:650}
.sec-zh{color:#737373;font-size:14px;font-weight:500;margin-left:6px}
.sec-desc{color:#737373;margin:0 0 16px;max-width:660px;font-size:13.5px}
.sec-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}
.props{width:100%;border-collapse:collapse;font-size:12.5px;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;background:#fff}
[data-theme="dark"] .props{background:#1c1c1c;border-color:#2e2e2e}
.props th,.props td{text-align:left;padding:8px 12px;border-bottom:1px solid #e5e5e5;vertical-align:top}
[data-theme="dark"] .props th,[data-theme="dark"] .props td{border-bottom-color:#2e2e2e}
.props th{font-size:11px;color:#737373;font-weight:600;letter-spacing:.04em}
.props tr:last-child td{border-bottom:0}
.props code{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:#404040}
[data-theme="dark"] .props code{color:#d4d4d4}
.col{display:grid;gap:14px}
.user-bubble{justify-self:end;max-width:82%;padding:9px 14px;border-radius:14px;background:#f1f1f2;font-size:13.5px;line-height:1.55}
[data-theme="dark"] .user-bubble{background:#262626}
.row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.mini-btn{height:28px;padding:0 12px;border-radius:8px;border:1px solid #e5e5e5;background:#fff;color:inherit;cursor:pointer;font:inherit;font-size:13px;transition:background .15s,transform .15s}
[data-theme="dark"] .mini-btn{background:#1c1c1c;border-color:#2e2e2e}
.mini-btn:hover{background:#f4f4f5}
[data-theme="dark"] .mini-btn:hover{background:#262626}
.mini-btn:active{transform:scale(.97)}
.msg-card{border:1px solid #e5e5e5;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);padding:16px 16px 4px}
[data-theme="dark"] .msg-card{background:#1c1c1c;border-color:#2e2e2e}
.msg-model{display:flex;align-items:center;gap:6px;font-size:11px;color:#737373;margin-bottom:8px}
.msg-model i{width:6px;height:6px;border-radius:1.5px;background:#f59e0b}
.msg-body{margin:0;font-size:13.5px;line-height:20px;transition:opacity .25s ease-out,filter .25s ease-out;animation:msg-in .3s ease-out both}
.msg-body.busy{opacity:.35;filter:blur(1px)}
@keyframes msg-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.msg-divider{height:1px;background:#e5e5e5;margin-top:12px}
[data-theme="dark"] .msg-divider{background:#2e2e2e}
.seg-card{border:1px solid #e5e5e5;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04);padding:24px;display:grid;gap:28px}
[data-theme="dark"] .seg-card{background:#1c1c1c;border-color:#2e2e2e}
.seg-head-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.seg-head-row .seg-label{margin-bottom:0}
.seg-label{font-size:12.5px;color:#737373;margin-bottom:8px}
.seg-lock-btn{height:24px;padding:0 9px;border-radius:6px;border:1px solid #e5e5e5;background:#fafafa;color:#525252;cursor:pointer;font:inherit;font-size:11.5px;transition:background .15s,color .15s}
.seg-lock-btn:hover{background:#f1f1f2;color:#171717}
[data-theme="dark"] .seg-lock-btn{background:#262626;border-color:#333;color:#a3a3a3}
[data-theme="dark"] .seg-lock-btn:hover{background:#2e2e2e;color:#f5f5f5}
.demo-hint{font-size:12px;color:#737373;padding:0 4px}
.footer{margin-top:56px;padding-top:24px;border-top:1px solid #e7e7e7;text-align:center;color:#737373;font-size:13px}
[data-theme="dark"] .footer{border-top-color:#2e2e2e}
.footer-sub{font-size:12px;color:#a3a3a3}
@media(max-width:720px){
  .topnav{display:none}
  .sec-grid{grid-template-columns:1fr}
  .panel{padding:32px 16px}
  .hero{padding:44px 0 36px}
}
@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}}
`;
