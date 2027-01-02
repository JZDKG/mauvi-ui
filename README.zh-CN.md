# Mauvi UI

**73 个面向 AI Agent 产品的开源 React UI 组件**：工具调用、审批、活动日志、思考状态——Agent 在干什么、需要你决定什么，一眼看清。

- **React 19 + TypeScript**，每个组件一个 `.tsx` 文件
- **样式自包含**：不依赖 Tailwind；复杂动效用开源 Motion（`motion/react`，文件头 `@dependency` 标注），简单过渡手写 CSS
- **深色模式**：在祖先元素上加 `data-theme="dark"` 或 `dark` 类名即可
- **动效克制**：150–250ms ease-out 为主、弹簧参数克制，尊重 `prefers-reduced-motion`
- **MIT 开源**，可自由用于个人与商业项目

## 交互演示与接入

[协作树](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/agent-tree) · [任务队列](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/agent-queue) · [调用瀑布图](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/trace-waterfall) · [地铁图](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/agent-metro-map)

试用 [Agent 输入框](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/chat-composer)，查看[交互状态对照](./CHAT-COMPOSER-QA.zh-CN.md)。`onSubmitPrompt(text, model, context)` 返回模型对象及审批模式、工作目录、应用 ID 和计划模式。仍可使用原来的 `onSend(text, modelId)`，提交逻辑任选其一，避免重复发送。`variant="classic"` 保留 MCP 和上下文工具栏。

[权限菜单与自主程度拨盘](./PERMISSIONS-QA.zh-CN.md) 提供逐帧验收记录和接入说明。已有会话传入 `permissionHost`，首次发送前的本机确认使用 `newThread`。实际权限由宿主执行。

新版 AgentQueue 使用 `jobs`，TraceWaterfall 使用嵌套 `root`，AgentTree 使用 `root.task`，AgentMetroMap 使用顶层 `stations`。传入原有数据结构时仍显示旧视图。请保留稳定 ID，处理回调后更新数据。演示使用本地模拟任务、示例转写和文件元数据。权限校验、模型请求、语音识别及应用授权由宿主实现。

四个 Agent 视图的浅色对照模式、交互步骤、243 组逐帧与数据节点测量结果见[对照记录](./AGENT-VIEWS-QA.zh-CN.md)。在预览的样式菜单选择 Affect UI，或加载 `examples/agent-reference.css` 并在容器上设置 `data-agent-tones="reference"`。

[Agent Steering 对照记录](./AGENT-STEERING-QA.zh-CN.md) 包含 56 个交互状态和 932 组逐帧数据。在本地访问 `/?lang=zh#components/agent-steering`，可演示核对回执、请求被拒和目标变化。

[提问向导验收记录](./QUESTION-WIZARD-QA.zh-CN.md) 覆盖四步演示、多选和重试。在本地打开 `/?lang=zh#components/question-wizard`，使用 `layout="stepper"` 启用显式跳过。

[工具调用组验收记录](./TOOL-CALL-QA.zh-CN.md) 包含失败重试与等待状态。在本地打开 `/?lang=zh#components/tool-call-card`。使用 `variant="compact"` 启用紧凑布局，`status="approval"` 与 `status="answer"` 分别表示待审批与待回答。

[Context Compaction 对照记录](./CONTEXT-COMPACTION-QA.zh-CN.md) 覆盖实时用量、失败重试与只读历史。本地访问 `/?lang=zh#components/context-compaction`。条目由宿主控制，收到成功回执后再替换。

[Reasoning Summary 对照记录](./REASONING-SUMMARY-QA.zh-CN.md) 包含逐帧数据与验收步骤。本地打开 `/?lang=zh#components/reasoning-summary` 可切换模型与步骤、流式摘要和紧凑摘要。

## 安装

四种获取方式（需要 React 19）：

**1. npm**——安装整个组件库：

```bash
npm install mauvi-ui
```

已发布到 [npm](https://www.npmjs.com/package/mauvi-ui)。发布 GitHub Release 会触发 GitHub Actions 通过 npm 可信发布（trusted publishing）尝试发版（以该方式发布的版本附带 provenance）；发版前需先提升 `package.json` 中的 `version`，npm 不允许重复发布已有版本。

**2. shadcn registry**——把组件和它引用的本地文件写进 `components/mauvi-ui/`，需要 Motion 的组件会自动装：

```bash
npx shadcn@latest add https://jzdkg.github.io/mauvi-ui/r/approval-card.json
```

名字为 kebab-case，完整目录见 [`/r/registry.json`](https://jzdkg.github.io/mauvi-ui/r/registry.json)。

**3. 直接复制**——复制 `src/components/` 下的组件文件及其 registry 条目列出的本地依赖，可能包含 `shared.ts`、`icons.tsx` 和 `popover.ts`。带丰富动效的组件另行 `npm install motion`。

**4. 给 coding agent**——[`llms.txt`](https://jzdkg.github.io/mauvi-ui/llms.txt) 索引全部组件与 registry 地址，[`skills/mauvi-ui/SKILL.md`](skills/mauvi-ui/SKILL.md) 教 agent 什么场景用哪个组件。

## 组件清单

| 组件 | 用途 |
| --- | --- |
| `ToolCallCard` / `ToolCallGroup` | 工具调用一行：图标、等宽工具名、状态与时长，点击展开 ARGUMENTS / RESULT；组头可折叠整组 |
| `DecisionInbox` | 审批收件箱：手风琴逐项展开，答完变确认 pill 并折叠消失 |
| `ThinkingLoader` | AI 思考小 pill：阶段文案滚动切换，宽度随词长伸缩 |
| `MessageActions` | 消息操作条：纯图标 + tooltip、反馈 chips、版本切换 |
| `CodeBlock` | 代码块：头栏、行号、语法着色、重点行高亮、shell 裸形态 |
| `AgentActivityLog` | 活动日志：竖轨节点、阶段标签、子 Agent 车道分叉合并，提问带 Approve / Not now |
| `SegmentedControl` | 分段选择：pills / track / underline 三形态，支持拖动、键盘与选项禁用 |
| `NotificationStack` | 层叠通知、行内反馈与失败重试，支持保留旧数据 |
| `WorkspacePicker` | 展开目录树、搜索最近项目、逐层浏览或直接输入绝对路径。 |
| `MarkdownMessage` | 阅读带表格的回答、复制代码或查看任务。切换场景可体验流式代码。 |
| `TableBlock` | 排序和勾选行，复制为 Markdown 或 CSV。在 Design Stack 中双击单元格编辑。 |
| `InterruptedPanel` | 中断恢复与工具执行核对，附带 RunControls 运行控制、调整指令与排队 |
| `SessionGrants` | 会话授权清单，支持行内确认、单条撤销与重试，附带 PermissionRequest 授权申请卡 |
| `ApprovalCard` | 审批卡，含风险与接收方预览、授权范围、原位编辑、过期重检和可选撤销 |
| `AgentInbox` | 后台任务收件箱：状态标签、筛选 tabs、行展开步骤与 Approve/Reject/Retry |
| `AgentTree` | 跟踪并行分支和累计费用，在卡片上审批、拒绝或重试。 |
| `TraceWaterfall` | 在实时时间轴中查看并行调用、词元用量、错误和最慢步骤。 |
| `AgentPlan` | 用键盘或拖柄编辑计划、跟踪执行与重试，或通过只读清单展示单任务进度。 |
| `ChatComposer` | 输入任务，选择审批权限和模型，关联应用或工作目录。 |
| `AIAnswer` | 流式回答：逐词渲染、引用角标预览、来源卡片、底部操作行 |
| `AutonomyDial` | 自主程度三档拨盘：动作在「自动运行/先问我」间迁移，锁定项永远先问 |
| `ContextCompaction` | 查看上下文分项用量、发起压缩并展开只读历史摘要。 |
| `ContextUsage` | 上下文用量：分段横条 + 图例联动高亮，过高警告与一键压缩动画 |
| `AgentBoard` | 任务看板：排队/运行中/待审批/已完成四列，卡片拖拽跨列 |
| `AgentCheckpoints` | 运行检查点：点选回退，后续节点变已放弃分支并长出新分支 |
| `AgentHandoff` | 任务交接卡：交接目标、上下文清单、文件 chips、未传递提示、接收确认 |
| `CostCard` | 成本卡：大数字滚动、预算进度条、按模型拆分、与昨日对比 |
| `ModelPicker` | 模型对比、思考与联网开关、目录搜索和能力限制 |
| `DiffView` | 代码差异：文件头增删计数、红绿行、上下文折叠、复制 diff |
| `CommandMenu` | 分组命令面板、快捷键、助手提问、草稿命令与文件补全 |
| `ReasoningSummary` | 查看步骤、模型用时和来源，或展开流式思考摘要。 |
| `EvidenceFeedback` | 批注文件或变更行。证据更新后保留意见，重新核对目标才能提交。 |
| `ReworkComparison` | 沿时间轴逐次查看编辑，对照返工前后的原始证据。 |
| `ArtifactCard` | 下载文件或打开预览。文件缺失、超限和链接失效时保留原因。 |
| `DeliveryPdfPreview` | 按侧栏宽度缩放，逐页阅读真实 PDF。由宿主按需提供 PDF.js 渲染器。 |
| `TicketResultPanel` | 分别展示执行结果与人工验收，绑定核验版本和提交记录。 |
| `RetryTaskForm` | 行内重试计划项或独立任务，保留失败草稿，核对证据版本。 |
| `ResearchTaskSettings` | 设置研发任务、验证命令、执行器、模型和返工上限。 |
| `PlanChanges` | 对照计划与实际工期、费用和依赖，审阅变更和交接。 |
| `PlanDockTray` | 输入框上方的计划进度、任务定位、暂停与恢复派发、后台任务弹层。 |
| `PlanDraftEditor` | 编辑、排序和重试计划步骤，在草稿中处理依赖、外部更新和精修建议。 |
| `PlanInputContext` | 按需查看原始目标、对话、附件和精修记录，标出截断内容。 |
| `PlanExploration` | 展开规划记录与来源，查看任务、证据、问答及暂停后的实际用时。 |
| `ThreadTranscript` | 完整对话记录，支持并行工具、流式回答、审批、上下文压缩与追加回执。 |
| `AgentSteering` | 运行中追加指令，排到下一步或立即打断，跟踪指令读取状态。 |
| `AgentQueue` | 观察任务分配和积压趋势，调整并发、暂停队列并重试失败任务。 |
| `AgentHealthCard` | 健康卡：成功率/响应/错误率、近 14 次运行条形带、总评与最近错误展开 |
| `FileTree` | 文件树：展开折叠动画、扩展名着色、git 状态标记、键盘导航、搜索高亮 |
| `TerminalView` | 终端视图：逐字打字、逐行输出、ANSI 颜色、停止/重播/复制 |
| `StreamingText` | 流式文本：逐词淡入凝实、速度可调、暂停/继续、粗体与内联代码 |
| `UsageChart` | 用量图表：7/30 天柱状图、折线叠加、峰值标注、总计滚动 |
| `SettingsPanel` | 设置面板：分组开关/选择/滑杆/文本、即时保存指示、搜索过滤、危险区确认 |
| `EmptyState` | 带操作的空态、无边框详情占位与局部加载骨架 |
| `BrowserPreview` | Agent 浏览器预览：窗口顶栏与锁标地址栏、页面骨架、关键帧光标移动点击涟漪高亮、底部截图缩略条与重播 |
| `ArtifactPreview` | 生成物预览卡：文档 / 带行号代码 / SVG 生长动画图表三标签切换、版本号下拉与前后切换、复制/下载/展开 |
| `AgentMemory` | 记忆条目列表：多色分类徽标、置信度小条、搜索与分类筛选、行内编辑、遗忘退出动画 |
| `ScheduleCard` | 定时任务卡：cron 表达式与人话描述、弹簧滑动启停开关、实时跳动倒计时、最近运行状态点 |
| `VoiceWaveform` | 语音输入波形：脉冲麦克风按钮、实时波形柱起伏、计时器、interim/final 流式逐词转写、重播与清除 |
| `CitationSources` | 引用来源：编号角标 `[1][2]` 与句段双向高亮联动、悬停/点击弹出焦点安全来源卡、底部可折叠来源列表 |
| `SandboxCard` | 沙箱执行环境：容器状态点、CPU/内存动态进度条与运行时长、文件 `+/-` 变更徽标、流式终端片段、停止/重启 |
| `PromptEditor` | 提示词编辑：`{{variable}}` 多色胶囊高亮、变量示例值侧栏与预览实时替换、行级红绿版本对比、字数/token 估算 |
| `QuestionWizard` | 多问题提问向导：进度点、分步滑动、编号选项与键盘 1–9、自由回答行、确认汇总页、提交后折叠摘要 |
| `PlanWorkbench` | 按宿主状态展示任务依赖、执行器、验证证据、验收与合并，保留经典依赖图。 |
| `VerificationReport` | 验收检查报告：动画通过/失败环、依次入场的可展开检查项（输出详情）、失败分类标签、截图证据、带运行中状态的重新运行、归档证据 |
| `DiffAnnotation` | 行内 diff 评审：绿/红行高亮、悬停 + 添加批注、修复/疑问/细节输入框、行下批注线程、可折叠文件、「提交返工」底栏 |
| `BriefingDigest` | 待处理简报摘要：决策/审批顶栏计数、每日打扰配额进度条、免打扰时段标签、P1 置顶事项行与可回滚标记、带 Motion 退出的策略调优建议卡 |
| `SessionSidebar` | 会话侧边栏：即时搜索过滤、按项目/时间分组吸顶组头、弹簧激活竖条、未读蓝点与等你处理徽标、悬停行内重命名/归档/确认删除、执行器状态底栏 |
| `ExecutorCard` | CLI 执行器生命周期卡：五态动画状态胶囊与图标、等宽路径/版本行、模型与沙箱可用性标签、弹簧启停开关、带加载动画的探测与自检及诊断结果行 |
| `McpServerCard` | MCP 服务配置卡：实时连接状态点、传输协议与信任分级滑动分段标签、Motion 展开工具列表、绝不回显明文的仅写入密钥行、连接测试与结果反馈 |
| `AgentMetroMap` | 跟踪列车和换乘站，直接在站点中批准或拒绝交接。 |
| `WebSearchTrail` | 每次查询的来源可单独展开和收起，也可将整组搜索记录折叠为一行摘要 |
| `AttachmentTray` | 拖放上传、进度、校验和重试，支持草稿预览及文档摘要 |
| `EffortSlider` | 分段推理强度选择、键盘切换和可拖动点阵滑杆 |

## 用法示例

npm 整库安装时从 `mauvi-ui` 导入（复制源码或 registry 单装时改从本地路径导入，如 `./components/ToolCallCard`）：

```tsx
import { ToolCallCard, DecisionInbox, AgentActivityLog } from "mauvi-ui";
import { api } from "./api"; // 你的后端

export function Example({ runId }: { runId: string }) {
  return (
    <>
      <ToolCallCard
        name="shell"
        summary="运行 pnpm test"
        status="running"
        args={{ cmd: "pnpm test" }}
      />

      <DecisionInbox
        items={[{
          id: "1",
          title: "允许运行这条 shell 命令？",
          detail: "pnpm build",
          risk: "medium",
          actions: ["批准", "拒绝"],
        }]}
        onDecide={(id, action) => api.decide(id, action)}
      />

      <AgentActivityLog
        runId={runId}
        title="运行日志"
        entries={[
          { id: "1", kind: "read", agent: "主 Agent", action: "读取了", chip: "DESIGN.md" },
          { id: "2", kind: "tool", agent: "子 Agent · 测试", action: "运行回归", lane: "测试" },
          { id: "3", kind: "ask", agent: "主 Agent", action: "可以推送吗？", chip: "git push" },
          { id: "4", kind: "done", agent: "主 Agent", action: "全部通过", merges: ["测试"] },
        ]}
        onAnswer={(entry, answer) => api.answer(entry.id, answer)}
      />
    </>
  );
}
```

深色模式：

```html
<html data-theme="dark">
```

## 接入业务系统

### 回调该返回什么

组件无法知道后端有没有接受请求，所以以回调的返回值为准：

| 回调 | 组件显示 |
| --- | --- |
| 返回 Promise | 忙碌，结束前忽略重复点击 |
| 返回 `true`，或 Promise 成功完成 | 完成 |
| 返回 `false` 或 `"rejected"`、抛错、Promise 被拒绝 | 失败。输入保留，可以重试 |
| 同步执行且没有返回值，或返回 `"unknown"` | “等待确认…”，直到你更新对应的属性 |
| 没有传 | 控件不可用 |

- 适用于审批、授权、删除、提交、交接、回滚和密钥。多数情况下把请求的 Promise 返回即可：`onDecide={(id, action) => api.decide(id, action)}`。
- 移动卡片、评分、排序、开关这类容易撤回的操作会立即显示结果，返回 `false` 或拒绝时退回原状。没传回调时只在本地生效。
- 后端的错误原文可能含有敏感信息，所以不显示。例外是 `RetryTaskForm`、`PlanDockTray`、`PlanDraftEditor`、实时模式的 `PlanWorkbench` 和 `SessionSidebar` 的搜索：它们会显示你抛出或传入的错误信息，请写成给用户看的话。
- `ResearchTaskSettings` 和 `RetryTaskForm` 没有能结束等待的属性，所以会保留草稿并允许再次提交。
- 展开、选择、编辑草稿只是通知，返回值会被忽略。
- 支持 `labels` 的组件用 `actionFailed` 和 `awaitingConfirmation` 设置这两条提示。

**0.2.0 的变化：** 过去在 `DecisionInbox`、`AgentActivityLog`、`AgentHandoff`、`AgentCheckpoints`、`AgentMemory`、`AgentQueue`、`QuestionWizard`、`InterruptedPanel`、`VerificationReport`、`DiffAnnotation`、`McpServerCard`、`BriefingDigest`、`SessionSidebar`、`TicketResultPanel`、`RetryTaskForm` 和 `ResearchTaskSettings` 中，没有返回值会被当作成功。现在请返回 Promise 或 `true`，或者更新属性。`ApprovalCard` 和 `PermissionRequest` 没有回调时不再自行作出决定。`ContextUsage` 不再编造压缩后的数字，请传入新的 `segments`；标签 `compressedTargetsDone`、`compressedFallbackDone`、`summaryLabel` 换成了 `compressed`。

### 各组件说明

- 给 SessionGrants 传入稳定的 `threadId` 和当前授权清单。宿主负责获取记录、按 `grantKey` 撤销，失败时返回 false 或抛错，成功后通过 `onChanged` 刷新。省略 `onRevoke` 时只读。
- 为 ApprovalCard 传入稳定的 `requestId`，为 AgentActivityLog 传入 `runId`。快捷键仅在当前审批卡内生效。宿主支持撤销时再传 `onUndo`。
- ApprovalCard、PermissionRequest、SessionGrants 和 AgentMetroMap 的审批站点，在宿主更新 `status`、`decision`、`grants` 或 `lines` 后结束等待。
- AgentQueue 的 `mode="history"` 支持七种任务状态、详情、条数切换与跨页定位。可传本地 `items` 或支持取消的 `loadPage(query, signal)` 获取游标分页。
- AgentInbox 的 `allStates` 和 `pageSize` 启用七种状态和分页。SessionSidebar 的 `browse` 开启需要处理和全文筛选，本地读取 `searchText`，远程可传 `onSearch` 和 `onLoadMore`。
- AgentInbox 会锁定批准、拒绝或重试操作，直到任务状态变化或任务被移除。`onAction` 同步或异步返回 `true` 表示确认，返回 `false` 或抛出错误时允许重试。Promise 成功完成且未返回值也表示确认。同步回调无返回值时，组件等待宿主更新任务。业务系统仍应校验权限并保证幂等。
- AgentInbox 默认以列表打开。要从看板开始，可传 `defaultView="board"`。若需记住用户偏好，可用 `view` 和 `onViewChange` 在宿主中保存视图。
- AIAnswer 会在 `text` 末尾追加内容时继续播放。用消息 ID 作为 React 的 `key` 区分新回答。停止按钮冻结已显示的文本，请在 `onStop` 中取消后端请求，在 `onRegenerate` 和 `onFollowUp` 中发起新请求。
- ModelPicker 的思考、推理强度和联网选项由宿主管理。请把回调返回的设置传给模型服务。ChatComposer 只展示传入的附件，文件选择、上传与审批策略由宿主处理。
- 传入 `onVoiceInput` 或 `voiceRecording` 后，ChatComposer 才显示麦克风。请把真实转写持续传给 `dictation`，开始新录音时清空，并用 `voiceLevel` 传入 0 到 1 的实测音量。没有转写就不会写入任何文字。AttachmentTray 的 dropzone 通过 `onUpload` 上传，不传时文件只标记为 `ready`，不会显示已上传。
- AgentPlan 与 PlanWorkbench 的 `mode="plan"` 使用同一计划卡。AgentPlan 的 `mode="progress"` 接收 `steps={progress.steps}`，只读模式不会触发编辑操作。PlanWorkbench 的 `mode="live"` 传入宿主快照和 `onAction`，每一项通过 `availableActions` 明确授权。未指定模式时保留原调用方式。
- EvidenceFeedback 组合 RetryTaskForm 的目标与 DiffAnnotation 的差异行。仅将已核实的回执放入 `snapshot.options`。内容版本变化或返回 409 时需重新核对。宿主负责授权、复核目标、按 `requestId` 去重，收到回执后再完成 `onSubmit`。见 [E6 示例](./src/EvidenceDemo.tsx)。
- ReworkComparison 支持单独展示编辑时间轴（`activity`，时间单位为秒）、两轮证据（`comparison` 和 `timeline`），也可组合使用。归档文件由宿主传入 `threadId`、可信下载链接 `getArchiveUrl` 和校验内容后返回字节及 SHA-256 的 `loadArchive`，逐行对比限每份 64 KiB 的 UTF-8 文本和 200 行变更。
- ArtifactCard 支持可信链接或按文件 ID 下载。用 `onDownload` 反馈链接失效。DeliveryPdfPreview 接收稳定的字节数组，在宿主安装 `unpdf` 后传入 `loadPdf={() => import("unpdf/pdfjs")}`，也可提供兼容渲染器。
- TicketResultPanel 传 `requiresAcceptance` 和 `acceptanceTarget` 开启验收。宿主在 `onAccept(ticketId, target, signal)` 中校验完整目标，409 时通过 `onChanged` 刷新。
- RetryTaskForm 通过 `onSubmit(request, signal)` 提交执行器与反馈。传入 `evidence` 后反馈必填，409 冲突需刷新后手动确认新版本。
- ResearchTaskSettings 传 `workspace`、`executors`、`models` 和 `onSubmit`。外部开发执行器接管模型、推理强度和步数。自动返工上限留空跟随默认，0 表示禁止返工。
- PlanChanges 传 `mode="actual"`、`steps` 和毫秒时间 `now` 展示进度。传 `plan` 和 `onAction` 审阅变更与交接。宿主校验变更版本并返回最新快照。
- PlanDockTray 传 `plan` 和可选的 `tickets`，用 `onOpenPlanPanel` 定位对应任务。暂停仅影响后续派发。传 `mode="tasks"` 和 `tasks` 可显示后台任务弹层。
- PlanDraftEditor 传 `steps` 与 `onChange`，也可用 `defaultSteps`。业务模式传 `draft` 最新快照，`onSave` 返回新版本，`onConfirm` 使用该版本。宿主负责版本校验与存储，精修建议需显式应用。
- PlanInputContext 传 `context={plan.inputContext}`，以 `contextId={plan.id}` 隔离计划。默认折叠，空记录隐藏。独立使用 `parts` 可展示词元数，提供 `onRemoveItem` 后由宿主更新文件列表。
- PlanExploration 传 `steps` 播放搜索与阅读过程，或传 `exploration` 和同 ID 的 `run` 显示真实进度。等待回答时计时冻结，恢复由宿主更新 `progress.pausedMs`。单独显示状态可使用 `PlanRunStatusBar`。
- ThreadTranscript 接收完整轮次快照，每轮及轮内事件按 `seq`、`id` 排序。同 ID 采用最高 `revision`，同版本取最后一条。传 `threadId` 隔离会话。审批由宿主传 `request.onDecision` 和受控 `status`。
- AgentSteering 将草稿绑定到唯一的执行与分配标识，只传入可用动作。`onQueue` 和 `onInterrupt` 返回 `accepted`、`rejected` 或 `unknown`。结果未知时用 `onRecover` 核对原回执，确认未送达才可复用原键重试。确认读取后，再把同一 ID 的指令移入 `steps[].notes`。
- AgentQueue 优先按 `workerId` 匹配。未指定时，旧字段 `agent` 先匹配执行器 ID，再匹配唯一名称。目标忙碌或无法确定时，任务继续排队。
- 请显式传入指标、用量、运行记录和生成物内容。SandboxCard 的 `onStop`、`onRestart` 和 ScheduleCard 的 `onRunNow` 可返回布尔值或 Promise。同步回调无返回值时，请分别更新 `status` 或 `recentRuns` 以结束等待。SettingsPanel 在收到成功回执后显示成功，省略 `onDanger` 时隐藏危险操作。
- `McpServerCard` 和 `ExecutorCard` 由外部传入配置，切换后须回传最新数据。接入 `onTest` 或 `onSelfTest` 后可检测，支持直接或通过 Promise 返回布尔值或 `{ ok, detail }`。若由外部管理结果，回调可不返回值，并更新 `testResult` 或 `selfTestResult`。
- 保存密钥、提交问答、归档证据和提交返工时，异步回调要返回实际操作的 Promise。请勿把密钥写入组件属性或日志。

## 本地开发

```bash
npm install
npm run dev        # 启动落地展示页（组件演示 + props + 代码片段）
npm run build      # 类型检查 + 生产构建
npm run preview    # 预览构建产物
npm run typecheck  # 仅类型检查
npx playwright install chromium
npm run registry   # 更新 shadcn 目录和 llms.txt
npm test           # 构建、包消费、服务端渲染与 Chromium 回归
npm pack           # prepack 自动构建组件库
```

首页可按分类浏览、搜索（Ctrl / ⌘ + K）和收藏组件。打开 `#components/agent-inbox` 可切换预览与源码、调整预览宽度或重置演示。收藏仅保存在当前浏览器，演示使用本地数据。页脚在可用时显示匿名访问计数。长文档保留在 `#docs`，原有的 `#agent-inbox` 等锚点仍然有效。

参阅 [与 Affect UI 的逐项对比](./AFFECTUI-COMPARISON.zh-CN.md)，了解改动前的视觉、动效、功能差异和本次改动。

整包使用需要 React 19、React DOM 19 和 Motion 15。按文件复制时只需给依赖 Motion 的组件安装 Motion。测试可通过 `CHROMIUM_PATH` 选择浏览器可执行文件。

## 设计变量

颜色、字重、层级阴影和动效统一定义在 `shared.ts` 的 `muiTokens` 里，所有组件都从这里取值。宿主在任意祖先元素上覆盖变量，就能整体换风格：

```css
.my-app {
  --mui-blue: #0f766e;
  --mui-weight-medium: 600; /* 微软雅黑没有 500 字重，Windows 上的中文标题会显示成常规粗细 */
}
```

| 分组 | 变量 | 用途 |
| --- | --- | --- |
| 文字 | `strong` `text` `muted` `faint` `placeholder` `icon` | 由强到弱；文字对比度不低于 4.5:1，图标不低于 3:1 |
| 底色 | `bg` `panel` `surface` `surface-2` `bubble` | 页面、卡片、内嵌区、轨道、消息气泡 |
| 线与填充 | `line` `line-strong` `border` `border-strong` `wash-soft` `wash` `fill` | 细线、1px 边框、悬停、标签底 |
| 状态色 | `blue` `green-text` `red` `amber` `purple`，各有 `-soft` | 状态文字和它的浅底 |
| 标记色 | `accent` `danger` `warning` `focus` | 圆点、进度条、焦点环，不用于文字 |
| 层级 | `shadow-card` `shadow-pop` `shadow-modal` `scrim` | 卡片、菜单、对话框 |
| 字重 | `weight-regular` 400、`weight-medium` 500、`weight-strong` 600 | 正文；标题、标签和按钮；关键数字 |

变量名都以 `--mui-` 开头。在祖先元素上加 `data-agent-tones="reference"`，次要文字和状态色会更浅。这时文字对比度低于 4.5:1，所以默认不启用。

以前复制的组件要配新版 `shared.ts`；执行 `shadcn add` 询问是否覆盖时请选择覆盖。

### 公共行为

各组件原先各写一份的行为，集中在四个小文件里，除 React 外没有其他依赖：

| 文件 | 用途 |
| --- | --- |
| `copy.ts` | 复制按钮：剪贴板接口被拒绝时改用旧命令，只认最后一次结果，重复复制也会再次播报 |
| `highlight.ts` | 按语言给代码分段着色，支持跨行的注释和字符串 |
| `popover.ts` | 点外部或按 Esc 关闭（一次只关一层）、还回焦点、定位面板、把 Tab 留在对话框内 |
| `menu.ts` | 菜单的方向键、Home 和 End；跳过禁用项，只滚动列表，不带动页面 |

### 动效

CSS 变量（`--mui-dur-*`、`--mui-ease-*`）供样式过渡，`muiMotion` 对象供 Motion 使用。

| Token | 值 | 用途 |
| --- | --- | --- |
| `duration.instant` | 0.10s | 按压反馈 |
| `duration.fast` | 0.15s | hover / 颜色 |
| `duration.base` | 0.20s | 入场 / 退场 |
| `duration.slow` | 0.28s | 布局 / 展开 |
| `duration.slower` | 0.40s | 强调 |
| `ease.out` | `cubic-bezier(.22,1,.36,1)` | 默认，入场和退场 |
| `ease.glide` | `cubic-bezier(.32,.72,.24,1)` | 展开、收起、滑动 |
| `ease.inOut` | `cubic-bezier(.4,0,.2,1)` | 在两处之间移动 |
| `ease.spring` | `cubic-bezier(.34,1.56,.64,1)` | 过冲落位 |
| `spring.snappy` | stiffness 500, damping 36 | pill、开关、滑块 |
| `spring.gentle` | stiffness 320, damping 30 | 卡片、布局 |
| `spring.settle` | stiffness 260, damping 26 | 堆叠入场 |

另有 `stagger`（每项 0.04s）、`rise`（6px）、`blur`（4px）、`press`（缩放 0.97）。改这套 token 即全库换手感；全程尊重 `prefers-reduced-motion`。

## 设计原则

- 干净、少装饰：hairline 边框、柔和阴影、状态色克制
- 渐进披露：先一行摘要，细节点击展开
- 人在回路：审批与提问就停在上下文里，不弹窗打断
- 每个组件独立文件、零样式依赖，方便按需取用或改造成自己的设计语言

## 致谢

Agent 视图和输入框的视觉与交互参考了 [Affect UI](https://www.affectui.com/)，部分示例数据和 SVG 图形取自公开演示。品牌标识归各自权利人所有。另见 [Inter 字体许可](public/fonts/Inter-LICENSE.txt)和[图标来源](src/components/agent-ui.tsx)。

## License

[MIT](LICENSE) © 2026 JZDKG

WorkspacePicker 的目录树基于 Florian Höller 的 [Tree View (Clean)](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/components/tree-view-clean.tsx) 改编，保留 [MIT 许可](public/affectui-LICENSE.txt)。

空态、通知卡片和加载骨架改编自 Florian Höller 的 [Affect UI](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54)，遵循 [MIT 许可](public/affectui-LICENSE.txt)。[查看 C5 验收记录](FEEDBACK-QA.zh-CN.md)。
