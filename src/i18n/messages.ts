import type {
  AIAnswerLabels,
  ActivityEntry,
  AgentActivityLogLabels,
  AgentBoardCard,
  AgentBoardColumn,
  AgentBoardLabels,
  AgentCheckpoint,
  AgentCheckpointsLabels,
  AgentHandoffLabels,
  AgentHealthCardLabels,
  AgentInboxLabels,
  AgentNode,
  AgentPlanLabels,
  AgentQueueLabels,
  AgentTreeLabels,
  AnswerSource,
  ApprovalCardLabels,
  AutonomyAction,
  AutonomyDialLabels,
  ChatComposerLabels,
  CodeBlockLabels,
  CommandMenuLabels,
  ComposerModel,
  ContextSegment,
  ContextUsageLabels,
  CostBreakdownItem,
  CostCardLabels,
  DecisionInboxLabels,
  DecisionItem,
  DiffViewLabels,
  EmptyStateLabels,
  EmptyStateVariant,
  FileTreeLabels,
  HandoffAgent,
  HealthError,
  HealthRun,
  InboxTask,
  MessageActionsLabels,
  ModelOption,
  ModelPickerLabels,
  NotificationItem,
  NotificationStackLabels,
  PlanStep,
  QueueTask,
  QueueWorker,
  SegmentedControlLabels,
  SegmentedOption,
  SettingGroup,
  SettingsPanelLabels,
  StreamingTextLabels,
  TerminalLine,
  TerminalViewLabels,
  ThinkingLoaderLabels,
  ToolCallCardLabels,
  TraceSpan,
  TraceWaterfallLabels,
  UsageChartLabels,
} from "../index";

export type Locale = "en" | "zh";

export type SectionId =
  | "tool-call-card"
  | "decision-inbox"
  | "thinking-loader"
  | "message-actions"
  | "code-block"
  | "agent-activity-log"
  | "segmented-control"
  | "notification-stack"
  | "approval-card"
  | "agent-inbox"
  | "agent-tree"
  | "trace-waterfall"
  | "agent-plan"
  | "chat-composer"
  | "ai-answer"
  | "autonomy-dial"
  | "context-usage"
  | "agent-board"
  | "agent-checkpoints"
  | "agent-handoff"
  | "cost-card"
  | "model-picker"
  | "diff-view"
  | "command-menu"
  | "agent-queue"
  | "agent-health-card"
  | "file-tree"
  | "terminal-view"
  | "streaming-text"
  | "usage-chart"
  | "settings-panel"
  | "empty-state";

export interface SectionCopy {
  subtitle: string;
  desc: string;
  props: [string, string, string][];
  code: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: { id: SectionId; label: string }[];
}

export type CommandIconKind = "pencil" | "terminal" | "refresh" | "search" | "file" | "wrench";

export interface ShowcaseCommandSpec {
  id: string;
  label: string;
  group: string;
  shortcut: string;
  iconKind: CommandIconKind;
  keywords: string[];
}

export interface ShowcaseComponentLabels {
  toolCallCard: ToolCallCardLabels;
  decisionInbox: DecisionInboxLabels;
  thinkingLoader: ThinkingLoaderLabels;
  messageActions: MessageActionsLabels;
  codeBlock: CodeBlockLabels;
  agentActivityLog: AgentActivityLogLabels;
  segmentedControl: SegmentedControlLabels;
  notificationStack: NotificationStackLabels;
  approvalCard: ApprovalCardLabels;
  agentInbox: AgentInboxLabels;
  agentTree: AgentTreeLabels;
  traceWaterfall: TraceWaterfallLabels;
  agentPlan: AgentPlanLabels;
  chatComposer: ChatComposerLabels;
  aiAnswer: AIAnswerLabels;
  autonomyDial: AutonomyDialLabels;
  contextUsage: ContextUsageLabels;
  agentBoard: AgentBoardLabels;
  agentCheckpoints: AgentCheckpointsLabels;
  agentHandoff: AgentHandoffLabels;
  costCard: CostCardLabels;
  modelPicker: ModelPickerLabels;
  diffView: DiffViewLabels;
  commandMenu: CommandMenuLabels;
  agentQueue: AgentQueueLabels;
  agentHealthCard: AgentHealthCardLabels;
  fileTree: FileTreeLabels;
  terminalView: TerminalViewLabels;
  streamingText: StreamingTextLabels;
  usageChart: UsageChartLabels;
  settingsPanel: SettingsPanelLabels;
  emptyState: EmptyStateLabels;
}

export interface ShowcaseMessages {
  meta: {
    htmlLang: string;
    title: string;
    description: string;
  };
  topbar: {
    navAriaLabel: string;
    langAriaLabel: string;
    themeToggleAria: string;
    light: string;
    dark: string;
    github: string;
  };
  navGroups: NavGroup[];
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    installCmd: string;
    copy: string;
    copied: string;
    copyAria: string;
    browseCta: string;
    githubCta: string;
    phases: string[];
  };
  sectionUi: {
    resetDemo: string;
    propCol: string;
    typeCol: string;
    descCol: string;
    usageFilename: (name: string) => string;
  };
  sections: Record<SectionId, SectionCopy>;
  demos: {
    toolCall: {
      userPrompt: string;
      groupLabel: string;
      readSummary: string;
      editSummary: string;
      editError: string;
    };
    decisionInbox: {
      emptyText: string;
      items: DecisionItem[];
    };
    thinkingLoader: {
      phases: string[];
      doneText: string;
      markDone: string;
      backToThinking: string;
    };
    messageActions: {
      userPrompt: string;
      replies: string[];
      feedbackOptions: string[];
    };
    codeBlock: {
      tsCode: string;
    };
    activityLog: {
      task: string;
      entries: ActivityEntry[];
    };
    segmented: {
      permHeading: string;
      unlockFull: string;
      lockFull: string;
      permAria: string;
      permOptions: (fullLocked: boolean) => SegmentedOption[];
      rangeHeading: string;
      rangeAria: string;
      rangeOptions: SegmentedOption[];
      viewHeading: string;
      viewAria: string;
      viewOptions: SegmentedOption[];
    };
    notifications: {
      items: NotificationItem[];
    };
    approvalCard: {
      highAgent: string;
      highTitle: string;
      lowAgent: string;
      lowTitle: string;
    };
    agentInbox: {
      title: string;
      tasks: InboxTask[];
    };
    agentTree: {
      root: AgentNode;
    };
    traceWaterfall: {
      spans: TraceSpan[];
    };
    agentPlan: {
      title: string;
      steps: PlanStep[];
    };
    chatComposer: {
      models: ComposerModel[];
      placeholder: string;
      voiceSample: string;
      noteIdle: string;
      noteRecording: string;
      noteRecorded: string;
      noteMcpToggled: (name: string, enabled: boolean) => string;
      noteSent: (modelId: string, mcpCount: number, preview: string) => string;
      noteStopped: string;
    };
    aiAnswer: {
      text: string;
      sources: AnswerSource[];
    };
    autonomyDial: {
      title: string;
      actions: AutonomyAction[];
    };
    contextUsage: {
      title: string;
      segments: ContextSegment[];
    };
    agentBoard: {
      columns: AgentBoardColumn[];
      cards: AgentBoardCard[];
    };
    agentCheckpoints: {
      title: string;
      checkpoints: AgentCheckpoint[];
    };
    agentHandoff: {
      from: HandoffAgent;
      to: HandoffAgent;
      goal: string;
      contextItems: string[];
      files: string[];
      missing: string[];
    };
    costCard: {
      breakdown: CostBreakdownItem[];
    };
    modelPicker: {
      activeLabel: string;
      models: ModelOption[];
    };
    commandMenu: {
      commands: ShowcaseCommandSpec[];
    };
    agentQueue: {
      title: string;
      tasks: QueueTask[];
      workers: QueueWorker[];
      removedNote: (id: string) => string;
    };
    agentHealthCard: {
      runs: HealthRun[];
      errors: HealthError[];
    };
    fileTree: {
      title: string;
    };
    terminalView: {
      title: string;
      lines: TerminalLine[];
    };
    streamingText: {
      text: string;
    };
    settingsPanel: {
      groups: SettingGroup[];
    };
    emptyState: {
      switcherAria: string;
      switcherOptions: SegmentedOption[];
      variants: Record<EmptyStateVariant, { title: string; desc: string; action: string }>;
    };
  };
  componentLabels: ShowcaseComponentLabels;
  footer: {
    license: string;
    note: string;
  };
}

const ESC = "\x1b";

const en: ShowcaseMessages = {
  meta: {
    htmlLang: "en",
    title: "Mauvi UI — Open-source React components for AI agent interfaces",
    description:
      "32 open-source React components for AI agent interfaces: tool calls, human-in-the-loop approvals, execution traces, activity logs, and multi-agent workflows. MIT licensed.",
  },
  topbar: {
    navAriaLabel: "Component sections",
    langAriaLabel: "Language",
    themeToggleAria: "Toggle color theme",
    light: "Light",
    dark: "Dark",
    github: "GitHub",
  },
  navGroups: [
    {
      id: "agent",
      label: "Agent",
      items: [
        { id: "tool-call-card", label: "Tool Calls" },
        { id: "approval-card", label: "Approval" },
        { id: "decision-inbox", label: "Decisions" },
        { id: "agent-inbox", label: "Inbox" },
        { id: "agent-activity-log", label: "Activity Log" },
        { id: "agent-tree", label: "Agent Tree" },
        { id: "agent-plan", label: "Plan" },
        { id: "trace-waterfall", label: "Trace" },
        { id: "autonomy-dial", label: "Autonomy" },
        { id: "agent-board", label: "Board" },
        { id: "agent-checkpoints", label: "Checkpoints" },
        { id: "agent-handoff", label: "Handoff" },
        { id: "context-usage", label: "Context" },
        { id: "cost-card", label: "Cost" },
        { id: "agent-queue", label: "Queue" },
        { id: "agent-health-card", label: "Health" },
        { id: "usage-chart", label: "Usage" },
      ],
    },
    {
      id: "chat",
      label: "Chat",
      items: [
        { id: "thinking-loader", label: "Thinking" },
        { id: "ai-answer", label: "AI Answer" },
        { id: "message-actions", label: "Actions" },
        { id: "chat-composer", label: "Composer" },
        { id: "model-picker", label: "Model Picker" },
        { id: "command-menu", label: "Command Menu" },
        { id: "streaming-text", label: "Streaming" },
      ],
    },
    {
      id: "core",
      label: "Core",
      items: [
        { id: "code-block", label: "Code Block" },
        { id: "diff-view", label: "Diff" },
        { id: "segmented-control", label: "Segmented" },
        { id: "notification-stack", label: "Notifications" },
        { id: "file-tree", label: "File Tree" },
        { id: "terminal-view", label: "Terminal" },
        { id: "settings-panel", label: "Settings" },
        { id: "empty-state", label: "Empty State" },
      ],
    },
  ],
  hero: {
    badge: "32 Components · React 19 · TypeScript · Zero-CSS-Deps · MIT",
    title: "React components for AI agent interfaces",
    subtitle:
      "32 open-source React components for tool calls, human-in-the-loop approvals, execution traces, and multi-agent workflows. Single-file self-contained styling, MIT licensed.",
    installCmd: "npm install mauvi-ui",
    copy: "Copy",
    copied: "Copied",
    copyAria: "Copy install command",
    browseCta: "Browse components",
    githubCta: "View on GitHub",
    phases: ["Analyzing request", "Reading repository", "Planning edits", "Awaiting approval"],
  },
  sectionUi: {
    resetDemo: "Reset demo",
    propCol: "Prop",
    typeCol: "Type",
    descCol: "Description",
    usageFilename: (name) => `${name} usage`,
  },
  sections: {
    "tool-call-card": {
      subtitle: "Tool invocation & group",
      desc: "Compact single-row tool invocation with stroke icon, monospace tool name, summary, status badge, and elapsed duration. Click to inspect formatted ARGUMENTS / RESULT payloads with copy support and overflow fade; wrap multiple calls in a collapsible group.",
      props: [
        ["name", "string", "Tool identifier"],
        ["summary", "string", "One-line action summary"],
        ["status", '"running"|"done"|"error"', "Execution state"],
        ["args / result", "unknown", "JSON payload shown when expanded"],
        ["onRetry", "() => void", "Retry callback on failure"],
      ],
      code: `<ToolCallGroup label="Ran 3 tools" running>\n  <ToolCallCard name="shell"\n    summary="pnpm test:fast"\n    status="running"\n    args={{ cmd: "pnpm test:fast" }} />\n</ToolCallGroup>`,
    },
    "decision-inbox": {
      subtitle: "Human-in-the-loop queue",
      desc: "Inline decision queue when an agent pauses for input. Items expand accordion-style with primary and secondary actions; choosing an option morphs into a confirmation pill, decrements the badge counter, collapses out, and advances to the next item.",
      props: [
        ["items", "DecisionItem[]", "Pending decision items"],
        ["onDecide", "(id, action) => void", "Selection callback"],
        ["emptyText", "string", "All-clear empty state copy"],
      ],
      code: `<DecisionInbox items={[\n  { id: "1", title: "Allow running shell command?",\n    detail: "pnpm build",\n    actions: ["Approve", "Deny"] },\n]} onDecide={handle} />`,
    },
    "thinking-loader": {
      subtitle: "Phase status pill",
      desc: "Compact left-aligned status pill with an 8-spoke spinner, vertical phase roll transitions, smooth width adaptation to label length, and a subtle horizontal text shimmer.",
      props: [
        ["phases", "string[]", "Rotating status labels"],
        ["done", "boolean", "Completed state"],
        ["intervalMs", "number", "Milliseconds per phase"],
      ],
      code: `<ThinkingLoader\n  phases={["Thinking", "Reading context"]}\n  done={finished} />`,
    },
    "message-actions": {
      subtitle: "Response action bar",
      desc: "Icon-only action bar for assistant messages with pill tooltips on hover. Copy morphs into a green check, thumbs-down slides open structured feedback chips, and regenerate cross-fades into a new revision with version pagination.",
      props: [
        ["text", "string", "Text copied to clipboard"],
        ["versions", "number", "Total revision count"],
        ["feedbackOptions", "string[]", "Downvote feedback chips"],
        ["onRegenerate", "() => void", "Regenerate callback"],
      ],
      code: `<MessageActions text={reply}\n  onRegeneratingChange={setBusy}\n  onVersionChange={setVer} />`,
    },
    "code-block": {
      subtitle: "Syntax-highlighted code",
      desc: "Clean 40px header bar with monospace filename and copy button, line-number gutter, restrained token highlighting, and accented highlight lines. Also supports a minimal borderless shell variant.",
      props: [
        ["code", "string", "Source code content"],
        ["filename", "string", "Header filename label"],
        ["highlightLines", "number[]", "1-indexed highlighted line numbers"],
        ["variant", '"card"|"shell"', "Card frame or bare terminal shell"],
      ],
      code: `<CodeBlock filename="agent.ts"\n  highlightLines={[4]}\n  code={source} />`,
    },
    "agent-activity-log": {
      subtitle: "Multi-agent run timeline",
      desc: "Narrative timeline of an agent run: vertical spine, phase headers, pixel-tagged artifact chips, branching sub-agent swimlanes that fork and merge back with elbow connectors, inline approval prompts, and live staggered entry.",
      props: [
        ["entries", "ActivityEntry[]", "Timeline events"],
        ["task", "string", "Header task summary"],
        ["intervalMs", "number", "Stagger cadence in ms"],
        ["onAnswer", "(entry, answer) => void", "Inline prompt callback"],
      ],
      code: `<AgentActivityLog task="Add approval inbox"\n  entries={[\n    { id: "1", kind: "read", group: "Plan",\n      agent: "Builder", action: "read",\n      chip: "DESIGN.md" },\n  ]} />`,
    },
    "segmented-control": {
      subtitle: "Pills, track & underline",
      desc: "Three visual variants—standalone pills, sliding track thumb, and underline tabs—with optional count badges and per-option disabled state. Pointer drag and arrow-key roving focus automatically skip disabled options.",
      props: [
        ["options", "SegmentedOption[]", "Options (label, badge, disabled)"],
        ["variant", '"pills"|"track"|"underline"', "Visual style"],
        ["value / defaultValue", "string", "Controlled or initial value"],
        ["onChange", "(value) => void", "Selection change handler"],
      ],
      code: `<SegmentedControl variant="track"\n  options={[\n    { value: "readonly", label: "Read-only" },\n    { value: "approve", label: "Ask to approve" },\n    { value: "full", label: "Full access", disabled: true },\n  ]} />`,
    },
    "notification-stack": {
      subtitle: "Spring-stacked cards",
      desc: "Layered card stack where background items tuck neatly underneath. The front card shows a status badge, title, two-line body, action button, and subtle concentric linework; dismissing slides it away while the next card springs forward without layout shift.",
      props: [
        ["items", "NotificationItem[]", "Notifications (badge, actionLabel)"],
        ["autoDismissMs", "number", "Auto-dismiss delay in ms (0 disables)"],
        ["onAction", "(id) => void", "Primary action callback"],
      ],
      code: `<NotificationStack items={[\n  { id: "1", badge: "Credits",\n    title: "$100 credits added",\n    actionLabel: "View API key" },\n]} />`,
    },
    "approval-card": {
      subtitle: "Pre-execution gate",
      desc: "Inline gate before an agent executes a high-impact action: risk badge, monospace command or diff preview, ⌘⏎ to approve / Esc to deny, and a hover-pausable countdown bar. Resolves smoothly into a compact undoable row.",
      props: [
        ["title / agent", "string", "Action summary and requesting agent"],
        ["risk", '"low"|"medium"|"high"', "Risk severity badge"],
        ["preview", "string", "Command or diff preview"],
        ["timeoutSec", "number", "Countdown in seconds (0 disables)"],
        ["onDecide / onUndo", "callbacks", "Decision and undo handlers"],
      ],
      code: `<ApprovalCard agent="Builder" risk="high"\n  title="Execute shell command"\n  preview="$ git push origin main"\n  timeoutSec={30}\n  onDecide={(ok) => run(ok)} />`,
    },
    "agent-inbox": {
      subtitle: "Background task feed",
      desc: "Unified feed of background agent runs with status pills, executor tags, relative timestamps, and counted filter tabs. Expand any row to inspect recent steps or trigger Approve, Reject, and Retry actions in place.",
      props: [
        ["tasks", "InboxTask[]", "Background task list"],
        ["onAction", "(id, action) => void", "approve / reject / retry / open"],
        ["title", "string", "Header title"],
      ],
      code: `<AgentInbox tasks={[\n  { id: "1", title: "Run fast regression",\n    executor: "claude-code",\n    status: "running", timeLabel: "2m ago",\n    steps: ["Read DESIGN.md"] },\n]} onAction={handle} />`,
    },
    "agent-tree": {
      subtitle: "Orchestrator hierarchy",
      desc: "Live hierarchy of an orchestrator and its sub-agents: pulsing active indicators, current action text, elapsed time, and bottom-up cost rollups. Branches collapse into single-line summaries connected by elbow guides.",
      props: [
        ["root", "AgentNode", "Root node with recursive children"],
        ["onToggle", "(id, collapsed) => void", "Branch collapse callback"],
      ],
      code: `<AgentTree root={{\n  id: "root", name: "Builder",\n  status: "running", cost: 0.42,\n  children: [{ id: "t", name: "Tester",\n    status: "done", cost: 0.08 }],\n}} />`,
    },
    "trace-waterfall": {
      subtitle: "Execution latency & cost",
      desc: "Flame-style waterfall showing where latency, tokens, and spend went across LLM calls, tools, and sub-agents. Supports hierarchical parentId indentation, rounded tree connectors, and collapsible subtrees with rolled-up counts and duration.",
      props: [
        ["spans", "TraceSpan[]", "Trace spans (with optional parentId)"],
        ["totalLabel", "string", "Custom total duration label"],
        ["defaultCollapsedIds", "string[]", "Initially collapsed parent span IDs"],
        ["onToggle", "(id, collapsed) => void", "Subtree toggle callback"],
      ],
      code: `<TraceWaterfall spans={[\n  { id: "s1", label: "Sub-agent · Build",\n    type: "agent", startMs: 0,\n    durationMs: 28000, cost: 0.08 },\n  { id: "s2", parentId: "s1",\n    label: "edit_file", type: "tool",\n    startMs: 1200, durationMs: 1800 },\n]} />`,
    },
    "agent-plan": {
      subtitle: "Editable step checklist",
      desc: "Review and steer an agent's plan before or during execution: drag to reorder, double-click to rename, add or remove steps, and track live step status icons, elapsed timers, and top progress bar. Try dragging or double-clicking a step.",
      props: [
        ["steps", "PlanStep[]", "Initial plan steps"],
        ["running", "boolean", "Highlight active running step"],
        ["onChange", "(steps) => void", "Callback on any edit or reorder"],
      ],
      code: `<AgentPlan running steps={[\n  { id: "1", title: "Read requirements",\n    status: "done" },\n  { id: "2", title: "Implement component",\n    status: "running" },\n]} />`,
    },
    "chat-composer": {
      subtitle: "Agent prompt input",
      desc: "Auto-growing prompt composer with model selector, optional MCP server popover (listing exposed tools and connection status), optional voice dictation toggle, and a radial context-window gauge. Stays minimal when optional props are omitted.",
      props: [
        ["models", "ComposerModel[]", "Selectable model list"],
        ["onSend", "(text, modelId) => void", "Submit handler"],
        ["generating / onStop", "boolean / callback", "Streaming state and stop handler"],
        ["onVoiceInput / voiceRecording", "(rec) => void / boolean", "Optional voice dictation toggle"],
        ["mcpServers / onMcpToggle", "ComposerMcpServer[] / callback", "Optional MCP server popover"],
        ["contextUsed", "0–1", "Context window utilization ratio"],
      ],
      code: `<ChatComposer contextUsed={0.62}\n  mcpServers={mcpServers}\n  onMcpToggle={(id, on) => toggleMcp(id, on)}\n  onVoiceInput={(rec) => setRecording(rec)}\n  onSend={(text, model) => ask(text, model)} />`,
    },
    "ai-answer": {
      subtitle: "Cited streaming response",
      desc: "Token-streamed answer card with blinking cursor, inline citation badges that preview sources on hover, horizontal source cards, and copy / regenerate / feedback actions. Click Reset demo to replay streaming.",
      props: [
        ["text", "string", "Response copy with [1] citation markers"],
        ["sources", "AnswerSource[]", "Referenced source metadata"],
        ["streaming", "boolean", "Enable token-by-token playback"],
        ["onRegenerate", "() => void", "Regenerate callback"],
      ],
      code: `<AIAnswer streaming\n  text="Three permission tiers...[1]"\n  sources={[{ title: "DESIGN.md",\n    domain: "mauvi.local" }]} />`,
    },
    "autonomy-dial": {
      subtitle: "Permission level selector",
      desc: "Three-stop autonomy selector where capabilities fluidly migrate between Auto-run and Ask first columns as you change levels—while irreversible actions like payments and deletions stay permanently locked behind confirmation.",
      props: [
        ["value", "0|1|2", "Active autonomy tier"],
        ["actions", "AutonomyAction[]", "Capabilities (locked / autoFrom)"],
        ["onChange", "(level) => void", "Tier change callback"],
      ],
      code: `<AutonomyDial value={1}\n  onChange={setLevel} />`,
    },
    "context-usage": {
      subtitle: "Token window breakdown",
      desc: "Stacked breakdown of what occupies the context window across system prompt, memory, files, conversation, and tool outputs with linked bar-and-legend hover states, high-usage warnings, and one-click context compaction.",
      props: [
        ["segments", "ContextSegment[]", "Token count per category"],
        ["limit", "number", "Context window token ceiling"],
        ["onCompress", "() => void", "Compaction complete callback"],
      ],
      code: `<ContextUsage limit={200000}\n  segments={[\n    { id: "sys", label: "System prompt",\n      tokens: 18000 },\n    { id: "chat", label: "Conversation",\n      tokens: 62000 },\n  ]} />`,
    },
    "agent-board": {
      subtitle: "Kanban task board",
      desc: "Four-column kanban board organizing agent workloads across Queued, Running, Needs approval, and Done. Supports drag-and-drop and keyboard movement across columns, amber accents on gated tasks, and high-priority dots.",
      props: [
        ["columns", "AgentBoardColumn[]", "Board column definitions"],
        ["cards", "AgentBoardCard[]", "Task cards"],
        ["onMove", "(id, from, to) => void", "Cross-column move callback"],
      ],
      code: `<AgentBoard cards={[\n  { id: "1", title: "Run fast regression",\n    agent: "claude-code",\n    columnId: "running",\n    elapsedLabel: "2m", cost: 0.08 },\n]} onMove={handle} />`,
    },
    "agent-checkpoints": {
      subtitle: "Git-style run rewind",
      desc: "Branching checkpoint history for agent sessions: select any earlier state and rewind—subsequent nodes dim onto a dashed abandoned spine while a fresh execution branch forks from the chosen checkpoint.",
      props: [
        ["checkpoints", "AgentCheckpoint[]", "Ordered checkpoint list"],
        ["onRewind", "(id) => void", "Rewind target callback"],
      ],
      code: `<AgentCheckpoints checkpoints={[\n  { id: "1", label: "Read spec",\n    timeLabel: "09:41" },\n  { id: "2", label: "Generate code",\n    timeLabel: "09:44" },\n]} onRewind={rewind} />`,
    },
    "agent-handoff": {
      subtitle: "Inter-agent context transfer",
      desc: "Structured handoff card when delegating work from one specialist agent to another: goal summary, transferred context checklist, attached file chips, amber warnings for omitted context, and receiver acceptance state.",
      props: [
        ["from / to", "HandoffAgent", "Source and target agents"],
        ["goal", "string", "Delegated objective"],
        ["contextItems / files", "string[]", "Transferred notes and files"],
        ["missing", "string[]", "Omitted context warnings"],
        ["status / onAccept", "status / callback", "Acceptance state and handler"],
      ],
      code: `<AgentHandoff\n  from={{ name: "Researcher" }}\n  to={{ name: "Coder" }}\n  goal="Build AgentInbox component"\n  missing={["Figma link"]} />`,
    },
    "cost-card": {
      subtitle: "Spend & budget tracker",
      desc: "Monthly agent spend overview featuring animated number roll-up, budget progress bar (turning amber past 80%), per-model cost breakdown bars, and day-over-day delta badge. Click Reset demo to replay the counter.",
      props: [
        ["monthCost / todayCost", "number", "Month-to-date and today's spend"],
        ["budget", "number", "Monthly budget cap"],
        ["yesterdayCost", "number", "Prior-day spend for delta pill"],
        ["breakdown", "CostBreakdownItem[]", "Per-model spend breakdown"],
      ],
      code: `<CostCard monthCost={86.4}\n  todayCost={4.72} budget={100}\n  yesterdayCost={3.91} />`,
    },
    "model-picker": {
      subtitle: "Searchable model selector",
      desc: "Compact trigger displaying active model, speed tier, and token pricing; opens a searchable popover grouped into Recommended and All Models with full arrow-key, Enter, and Escape keyboard navigation.",
      props: [
        ["models", "ModelOption[]", "Available model catalog"],
        ["value", "string", "Selected model ID"],
        ["onChange", "(id) => void", "Model selection callback"],
      ],
      code: `<ModelPicker\n  onChange={(id) => setModel(id)} />`,
    },
    "diff-view": {
      subtitle: "Unified file diff viewer",
      desc: "Inspect exact file edits proposed by an agent: file headers with +additions / −deletions counters, line-level red/green highlights, dual line-number columns, expandable collapsed context hunks, and one-click unified diff copy.",
      props: [
        ["files", "DiffFile[]", "Per-file diff hunks"],
        ["onCopy", "(path, diff) => void", "Copied diff callback"],
      ],
      code: `<DiffView files={[\n  { path: "src/agent.ts",\n    additions: 6, deletions: 2,\n    lines: [{ type: "add",\n      newNo: 12, text: "..." }] },\n]} />`,
    },
    "command-menu": {
      subtitle: "⌘K command palette",
      desc: "Press ⌘K (or click the search field below) to filter and run actions: subsequence fuzzy matching, grouped commands, spring-highlighted keyboard selection, and inline execution confirmation. Try searching \"new\" or \"settings\".",
      props: [
        ["commands", "CommandItem[]", "Command catalog"],
        ["onRun", "(id) => void", "Command execution callback"],
        ["open / onOpenChange", "boolean / callback", "Controlled open state"],
      ],
      code: `<CommandMenu\n  onRun={(id) => run(id)} />\n// Toggles globally on ⌘K / Ctrl+K`,
    },
    "agent-queue": {
      subtitle: "Priority dispatch queue",
      desc: "Pending tasks lined up with priority badges, ETAs, drag-to-reorder handles, and per-row dismiss with spring reflow (active worker slots stay protected). Click Dispatch next to animate the head task sliding into an idle worker slot.",
      props: [
        ["tasks", "QueueTask[]", "Queued tasks (priority, eta)"],
        ["workers", "QueueWorker[]", "Executor worker slots"],
        ["paused", "boolean", "Queue paused state"],
        ["onReorder / onAssign", "callbacks", "Reorder and dispatch handlers"],
        ["onRemove", "(id: string) => void", "Single-row removal callback"],
      ],
      code: `<AgentQueue\n  onAssign={(task, worker) =>\n    dispatch(task, worker)}\n  onRemove={(id) => removeTask(id)} />`,
    },
    "agent-health-card": {
      subtitle: "Executor reliability monitor",
      desc: "At-a-glance reliability card for an agent executor: success rate, average latency, and error rate metrics, a 14-run status strip with hover tooltips (success, retry, failed), overall health indicator, and expandable recent errors.",
      props: [
        ["name", "string", "Executor identifier"],
        ["successRate / errorRate", "number", "Success and error rates (%)"],
        ["avgResponse", "string", "Average response time"],
        ["runs", "HealthRun[]", "Recent N run statuses"],
        ["errors", "HealthError[]", "Recent error log entries"],
      ],
      code: `<AgentHealthCard name="claude-code"\n  successRate={94.6}\n  avgResponse="1.8s" errorRate={3.2} />`,
    },
    "file-tree": {
      subtitle: "Workspace explorer",
      desc: "Collapsible workspace tree with animated folder disclosure, extension-tinted file badges, and Git status markers (M amber, A green, D red). Supports roving arrow-key tree navigation and instant search with match highlighting.",
      props: [
        ["nodes", "FileNode[]", "Tree nodes (children, git)"],
        ["searchable", "boolean", "Show filter input"],
        ["onSelect", "(path, node) => void", "File selection callback"],
      ],
      code: `<FileTree\n  onSelect={(path) => open(path)} />`,
    },
    "terminal-view": {
      subtitle: "Animated ANSI terminal",
      desc: "Dark terminal window that types commands character-by-character and streams output line-by-line with ANSI color parsing and a blinking cursor. Includes stop, replay, and copy-all controls.",
      props: [
        ["title", "string", "Window title bar text"],
        ["lines", "TerminalLine[]", "Command and output script"],
        ["autoPlay", "boolean", "Start playback automatically"],
        ["onStop", "() => void", "Interrupt callback"],
      ],
      code: `<TerminalView title="mauvi — zsh"\n  lines={[\n    { type: "command",\n      text: "pnpm build" },\n    { type: "output",\n      text: "✓ built in 1.2s" },\n  ]} />`,
    },
    "streaming-text": {
      subtitle: "Blur-in token stream",
      desc: "Smooth token-by-token text reveal with subtle de-blur settling—word-by-word for English, character-by-character for CJK—with inline **bold** and `code` formatting, 3 speed presets, pause/resume, replay, and completion callback.",
      props: [
        ["text", "string", "Markdown-lite copy (**bold** / `code`)"],
        ["speed", "number", "Initial tokens per second"],
        ["autoStart", "boolean", "Start streaming on mount"],
        ["onDone", "() => void", "Stream completion callback"],
      ],
      code: `<StreamingText speed={20}\n  text="Updated **approval flow** to 3 tiers;\n    full access expires on restart."\n  onDone={() => setDone(true)} />`,
    },
    "usage-chart": {
      subtitle: "7 / 30-day token chart",
      desc: "7-day and 30-day usage bar chart with entrance growth animation, hover tooltips, toggleable trend line overlay, peak callout, and rolling total counter. Renders a clean empty state when passed an empty array.",
      props: [
        ["data7 / data30", "UsagePoint[]", "7-day and 30-day series"],
        ["unit", "string", "Metric unit label"],
        ["showLine", "boolean", "Show trend line initially"],
      ],
      code: `<UsageChart unit="tokens" />`,
    },
    "settings-panel": {
      subtitle: "Searchable preferences",
      desc: "Grouped preference rows supporting switches, selects, sliders, and text inputs with optimistic saving/saved status feedback, instant search filtering, and a red-bordered danger zone with modal confirmation.",
      props: [
        ["groups", "SettingGroup[]", "Grouped setting definitions"],
        ["onChange", "(id, value) => void", "Value change callback"],
        ["onDanger", "(action) => void", "Confirmed danger action callback"],
      ],
      code: `<SettingsPanel\n  onChange={(id, v) => save(id, v)} />`,
    },
    "empty-state": {
      subtitle: "Animated line-art placeholders",
      desc: "Three zero-data states—no tasks, no results, and connection error—paired with original geometric SVG linework that draws in stroke-by-stroke, concise copy, and an optional primary action.",
      props: [
        ["variant", '"no-tasks"|"no-results"|"error"', "Visual preset"],
        ["title / desc", "string", "Heading and supporting copy"],
        ["actionLabel", "string", "Button label (empty hides button)"],
        ["showSwitcher", "boolean", "Show built-in variant switcher"],
        ["onAction", "() => void", "Primary button callback"],
      ],
      code: `<EmptyState variant="no-tasks"\n  onAction={() => newTask()} />`,
    },
  },
  demos: {
    toolCall: {
      userPrompt: "Run the fast regression suite and fix the collapse animation on ApprovalCard.",
      groupLabel: "Ran 3 tools",
      readSummary: "Read DESIGN.md",
      editSummary: "Edit web/src/App.tsx",
      editError: "Target text not found: file was modified by another worker. Re-read before editing.",
    },
    decisionInbox: {
      emptyText: "All clear — the agent can continue.",
      items: [
        {
          id: "d1",
          title: "Allow running this shell command?",
          detail: "pnpm build && electron-builder --mac",
          risk: "medium",
          actions: ["Approve", "Deny"],
        },
        {
          id: "d2",
          title: "Sub-agent requests write outside workspace",
          detail: "~/.config/mauvi/config.json",
          risk: "high",
          actions: ["Approve", "Deny"],
        },
        {
          id: "d3",
          title: "Post run summary to Slack #releases?",
          detail: "3 files changed, all 285 tests passing",
          risk: "low",
          actions: ["Send", "Skip"],
        },
      ],
    },
    thinkingLoader: {
      phases: ["Thinking", "Reading context", "Planning next step", "Calling tools"],
      doneText: "Response ready",
      markDone: "Mark done",
      backToThinking: "Back to thinking",
    },
    messageActions: {
      userPrompt: "How do the three permission tiers work?",
      replies: [
        "Mauvi splits permissions into three tiers: Read-only, Ask to approve, and Full access. Full access applies only to the active session and resets on restart.",
        "Put differently: only Full access can touch files outside the workspace, and it requires local confirmation—grants are never persisted across sessions.",
        "TL;DR: Read-only inspects, Ask to approve gates side effects, Full access unlocks everything for this session until restart.",
      ],
      feedbackOptions: ["Inaccurate", "Too verbose", "Missed the point", "Formatting issue"],
    },
    codeBlock: {
      tsCode: `// Dispatch a sandboxed Mauvi worker\nconst worker = await spawnWorker("claude-code");\nconst result = await worker.run({\n  task: "Fix collapse animation on ApprovalCard",\n  permission: "approve",\n  timeoutMs: 120000,\n});\nif (result.ok) notify("Run completed");`,
    },
    activityLog: {
      task: "Add DecisionInbox to Mauvi",
      entries: [
        { id: "a1", kind: "read", group: "Plan", agent: "Builder", action: "read the spec in", chip: "DESIGN.md", time: "9:41 AM" },
        { id: "a2", kind: "tool", agent: "Builder", action: "delegated regression checks to a sub-agent", time: "9:42 AM" },
        { id: "a3", kind: "tool", group: "Build", agent: "Tester", action: "ran", chip: "pnpm test:fast", lane: "Tester", time: "9:42 AM" },
        { id: "a4", kind: "edit", agent: "Builder", action: "created", chip: "DecisionInbox.tsx", after: "+186 −0", time: "9:44 AM" },
        { id: "a5", kind: "message", agent: "Builder", action: "reported back", quote: "DecisionInbox is wired up—accordion rows expand one by one and collapse away once answered.", time: "9:45 AM" },
        { id: "a6", kind: "ask", agent: "Builder", action: "asks: Push branch to GitHub?", chip: "git push", time: "9:45 AM" },
        { id: "a7", kind: "done", agent: "Builder", action: "merged changes into", chip: "PR #12", merges: ["Tester"], time: "9:46 AM" },
      ],
    },
    segmented: {
      permHeading: "Session permission · pills (per-item disabled)",
      unlockFull: 'Unlock "Full access"',
      lockFull: 'Disable "Full access"',
      permAria: "Session permission",
      permOptions: (fullLocked) => [
        { value: "readonly", label: "Read-only" },
        { value: "approve", label: "Ask to approve" },
        { value: "full", label: "Full access", disabled: fullLocked },
      ],
      rangeHeading: "Time range · track (drag & arrow keys skip disabled)",
      rangeAria: "Time range",
      rangeOptions: [
        { value: "day", label: "Today" },
        { value: "week", label: "This week" },
        { value: "quarter", label: "Quarter", disabled: true },
        { value: "month", label: "This month" },
      ],
      viewHeading: "View · underline",
      viewAria: "View",
      viewOptions: [
        { value: "runs", label: "Runs", badge: 3 },
        { value: "approvals", label: "Approvals", badge: 1 },
        { value: "audit", label: "Audit", badge: 0, disabled: true },
        { value: "logs", label: "Logs" },
      ],
    },
    notifications: {
      items: [
        {
          id: "n1",
          badge: "Credits",
          title: "OpenHands credits added",
          detail: "$100.00 in available credits are ready—grab your LLM key to connect Mauvi.",
          kind: "success",
          actionLabel: "View LLM key",
        },
        {
          id: "n2",
          badge: "Approval needed",
          title: "Sub-agent awaiting approval",
          detail: "shell: pnpm build has been paused for 2 minutes waiting for confirmation.",
          kind: "warning",
          actionLabel: "Review action",
        },
        {
          id: "n3",
          badge: "Daily digest",
          title: "Daily briefing delivered",
          detail: "\"Why 99% reliability still isn't enough\" was sent to your inbox.",
          kind: "info",
          actionLabel: "Open inbox",
        },
      ],
    },
    approvalCard: {
      highAgent: "Builder",
      highTitle: "Push commits to remote GitHub repository",
      lowAgent: "Tester",
      lowTitle: "Read local workspace configuration",
    },
    agentInbox: {
      title: "Background Runs",
      tasks: [
        {
          id: "t1",
          title: "Fix ApprovalCard collapse spring",
          executor: "claude-code",
          status: "running",
          timeLabel: "2m ago",
          steps: ["Read DESIGN.md", "Update DecisionInbox.tsx", "Run pnpm test:fast"],
        },
        {
          id: "t2",
          title: "Push mauvi-ui release to GitHub",
          executor: "codex",
          status: "waiting",
          timeLabel: "5m ago",
          steps: ["Production build passed", "Awaiting approval for git push"],
        },
        {
          id: "t3",
          title: "Compile daily engineering briefing",
          executor: "Mauvi Worker",
          status: "done",
          timeLabel: "1h ago",
          steps: ["Fetched sources", "Drafted summary", "Delivered via email"],
        },
        {
          id: "t4",
          title: "Notarize macOS desktop bundle",
          executor: "electron-builder",
          status: "failed",
          timeLabel: "3h ago",
          steps: ["vite build succeeded", "Code-signing failed: developer certificate expired"],
        },
      ],
    },
    agentTree: {
      root: {
        id: "root",
        name: "Builder",
        status: "running",
        action: "Orchestrating: aggregating sub-agent outputs",
        elapsedLabel: "4m 12s",
        cost: 0.42,
        children: [
          { id: "c1", name: "Tester", status: "done", action: "pnpm test:fast — 285 passed", elapsedLabel: "1m 03s", cost: 0.08 },
          {
            id: "c2",
            name: "Docs",
            status: "running",
            action: "Updating component catalog in README",
            elapsedLabel: "38s",
            cost: 0.05,
            children: [
              { id: "c21", name: "Reviewer", status: "waiting", action: "Waiting for README draft", elapsedLabel: "—", cost: 0.01 },
            ],
          },
          { id: "c3", name: "Deploy", status: "idle", action: "Staged behind push approval", elapsedLabel: "—", cost: 0 },
        ],
      },
    },
    traceWaterfall: {
      spans: [
        { id: "s1", label: "claude · plan", type: "llm", startMs: 0, durationMs: 3300, tokens: 8200, cost: 0.11 },
        { id: "s2", parentId: "s1", label: "read_file ×6", type: "tool", startMs: 2100, durationMs: 1100, cost: 0 },
        { id: "s3", label: "sub-agent · build & verify", type: "agent", startMs: 3300, durationMs: 63000, tokens: 45200, cost: 0.08 },
        { id: "s4", parentId: "s3", label: "claude · codegen", type: "llm", startMs: 4200, durationMs: 20300, tokens: 32100, cost: 0.24 },
        { id: "s4a", parentId: "s4", label: "edit_file · Waterfall", type: "tool", startMs: 14500, durationMs: 2200, cost: 0 },
        { id: "s4b", parentId: "s4", label: "edit_file · Composer", type: "tool", startMs: 19200, durationMs: 2600, cost: 0 },
        { id: "s5", parentId: "s3", label: "shell · pnpm build", type: "tool", startMs: 24500, durationMs: 6400, cost: 0 },
        { id: "s6", parentId: "s3", label: "shell · pnpm test", type: "tool", startMs: 30900, durationMs: 34800, cost: 0 },
        { id: "s7", label: "claude · summarize", type: "llm", startMs: 66300, durationMs: 3100, tokens: 5600, cost: 0.07 },
      ],
    },
    agentPlan: {
      title: "Add AgentInbox to Mauvi",
      steps: [
        { id: "p1", title: "Read DESIGN.md and existing components", status: "done", elapsedLabel: "32s" },
        { id: "p2", title: "Implement AgentInbox component", status: "done", elapsedLabel: "2m 10s" },
        { id: "p3", title: "Wire into showcase and verify visuals", status: "running", elapsedLabel: "48s" },
        { id: "p4", title: "Run full test suite", status: "failed", elapsedLabel: "1m 02s" },
        { id: "p5", title: "Push branch and publish preview", status: "todo" },
      ],
    },
    chatComposer: {
      models: [
        { id: "mauvi-pro", name: "Mauvi Pro", tag: "Fast" },
        { id: "mauvi-max", name: "Mauvi Max", tag: "Deep" },
        { id: "mauvi-lite", name: "Mauvi Lite", tag: "Light" },
      ],
      placeholder: "Ask Mauvi anything… try toggling MCP servers or the mic button",
      voiceSample: "Use GitHub MCP to list open issues and group them by priority",
      noteIdle: "Supports voice dictation toggle and per-server MCP popover switches",
      noteRecording: "Listening… click the microphone again to finish and insert sample transcript",
      noteRecorded: "Stopped recording (onVoiceInput(false)) — inserted sample voice transcript",
      noteMcpToggled: (name, enabled) => `MCP server "${name}" ${enabled ? "enabled" : "disabled"}`,
      noteSent: (modelId, mcpCount, preview) =>
        `Sent to ${modelId} (${mcpCount} active MCP ${mcpCount === 1 ? "server" : "servers"}): "${preview}"`,
      noteStopped: "Generation stopped",
    },
    aiAnswer: {
      text: "Mauvi organizes permissions into three tiers: Read-only, Ask to approve, and Full access[1]. Full access allows reading and writing outside the project workspace, but stays scoped to the current session and expires on restart or device change[2]. Sub-agents and unattended schedules always run inside isolated sandboxes regardless of session tier.",
      sources: [
        { title: "Mauvi Permission Architecture", domain: "mauvi.local" },
        { title: "AGENTS.md Sandbox Contract", domain: "github.com" },
      ],
    },
    autonomyDial: {
      title: "Autonomy Level",
      actions: [
        { id: "read", label: "Read files", autoFrom: 2 },
        { id: "search", label: "Search code", autoFrom: 2 },
        { id: "edit", label: "Edit files", autoFrom: 1 },
        { id: "test", label: "Run tests", autoFrom: 1 },
        { id: "shell", label: "Run shell", autoFrom: 0 },
        { id: "push", label: "git push", autoFrom: 0 },
        { id: "delete", label: "Delete files", autoFrom: 0, locked: true },
        { id: "pay", label: "Payments", autoFrom: 0, locked: true },
      ],
    },
    contextUsage: {
      title: "Context Window",
      segments: [
        { id: "system", label: "System prompt", tokens: 18000 },
        { id: "memory", label: "Memory", tokens: 12000 },
        { id: "files", label: "Files", tokens: 46000 },
        { id: "conversation", label: "Conversation", tokens: 62000 },
        { id: "tools", label: "Tool outputs", tokens: 38000 },
      ],
    },
    agentBoard: {
      columns: [
        { id: "queued", label: "Queued" },
        { id: "running", label: "Running" },
        { id: "approval", label: "Needs approval" },
        { id: "done", label: "Done" },
      ],
      cards: [
        { id: "c1", title: "Audit Mauvi routing graph", agent: "Researcher", columnId: "queued", elapsedLabel: "—", cost: 0 },
        { id: "c2", title: "Add dark theme tokens", agent: "Designer", columnId: "queued", elapsedLabel: "—", cost: 0, priority: "low" },
        { id: "c3", title: "Implement AgentBoard drag & drop", agent: "Coder", columnId: "running", elapsedLabel: "6m 12s", cost: 0.42, priority: "high" },
        { id: "c4", title: "Run full TypeScript check", agent: "Tester", columnId: "running", elapsedLabel: "1m 48s", cost: 0.08 },
        { id: "c5", title: "Push mauvi-ui release tag", agent: "Coder", columnId: "approval", elapsedLabel: "12m 03s", cost: 0.67, priority: "high" },
        { id: "c6", title: "Prune legacy build artifacts", agent: "Ops", columnId: "approval", elapsedLabel: "3m 20s", cost: 0.11 },
        { id: "c7", title: "Build interactive component showcase", agent: "Designer", columnId: "done", elapsedLabel: "18m 41s", cost: 1.24 },
        { id: "c8", title: "Fix AutonomyDial arrow-key roving focus", agent: "Coder", columnId: "done", elapsedLabel: "9m 07s", cost: 0.53 },
      ],
    },
    agentCheckpoints: {
      title: "Checkpoints",
      checkpoints: [
        { id: "start", label: "Initialized", timeLabel: "09:41", detail: "Accepted task: build four new agent workflow primitives" },
        { id: "read", label: "Read spec", timeLabel: "09:42", detail: "Inspected shared.ts, icons.tsx, and existing motion tokens" },
        { id: "code", label: "Generated code", timeLabel: "09:47", detail: "Wrote four self-contained component modules under src/components/" },
        { id: "test", label: "Checks passed", timeLabel: "09:49", detail: "tsc --noEmit completed with 0 errors" },
        { id: "deploy", label: "Staged preview", timeLabel: "09:52", detail: "Mounted on showcase page awaiting final sign-off" },
      ],
    },
    agentHandoff: {
      from: { name: "Researcher", role: "Discovery & spec", color: "var(--mui-purple)" },
      to: { name: "Coder", role: "Implementation & tests", color: "var(--mui-blue)" },
      goal: "Implement the four workflow components per architecture notes and verify clean TypeScript compilation.",
      contextItems: [
        "Visual language: crisp 1px hairline cards with token-based status accents",
        "Scope: write modules in src/components/ without altering public exports",
        "Include reduced-motion fallbacks and keyboard navigation",
      ],
      files: ["ContextUsage.tsx", "AgentBoard.tsx", "AgentCheckpoints.tsx", "AgentHandoff.tsx"],
      missing: ["Raw exploratory chat transcript", "Verbal palette notes from kickoff call"],
    },
    costCard: {
      breakdown: [
        { label: "Claude Sonnet", cost: 48.2 },
        { label: "Codex", cost: 24.6 },
        { label: "Gemini Flash", cost: 9.85 },
        { label: "Local Models", cost: 3.75 },
      ],
    },
    modelPicker: {
      activeLabel: "Active executor model",
      models: [
        { id: "claude-sonnet", name: "Claude Sonnet", desc: "Balanced speed and code quality for everyday engineering", speed: "Balanced", price: "$3 / 1M", recommended: true },
        { id: "claude-opus", name: "Claude Opus", desc: "Frontier reasoning for complex architecture and large refactors", speed: "Frontier", price: "$15 / 1M", recommended: true },
        { id: "gpt-5", name: "GPT-5", desc: "Strong general reasoning with reliable tool calling", speed: "Balanced", price: "$1.25 / 1M" },
        { id: "gemini-flash", name: "Gemini Flash", desc: "Ultra-low latency for high-volume and lightweight tasks", speed: "Fast", price: "$0.30 / 1M" },
        { id: "deepseek", name: "DeepSeek", desc: "Cost-efficient coding and bilingual comprehension", speed: "Fast", price: "$0.27 / 1M" },
        { id: "qwen-local", name: "Qwen Local", desc: "Runs on-device — data stays local with zero marginal cost", speed: "Fast", price: "Free" },
      ],
    },
    commandMenu: {
      commands: [
        { id: "new-task", label: "New task", group: "Tasks", shortcut: "⌘ N", iconKind: "pencil", keywords: ["create", "new", "task", "agent"] },
        { id: "run-tests", label: "Run test suite", group: "Tasks", shortcut: "⌘ T", iconKind: "terminal", keywords: ["test", "vitest", "check"] },
        { id: "retry-task", label: "Retry previous run", group: "Tasks", shortcut: "⌘ R", iconKind: "refresh", keywords: ["retry", "rerun"] },
        { id: "search-files", label: "Search files", group: "Navigation", shortcut: "⌘ P", iconKind: "search", keywords: ["file", "find", "open"] },
        { id: "open-workspace", label: "Open workspace", group: "Navigation", shortcut: "⌘ O", iconKind: "file", keywords: ["workspace", "folder", "project"] },
        { id: "goto-history", label: "View run history", group: "Navigation", shortcut: "⌘ H", iconKind: "refresh", keywords: ["history", "logs", "runs"] },
        { id: "switch-model", label: "Switch model", group: "Settings", shortcut: "⌘ M", iconKind: "wrench", keywords: ["model", "llm", "provider"] },
        { id: "autonomy", label: "Configure autonomy tier", group: "Settings", shortcut: "⌘ ,", iconKind: "wrench", keywords: ["autonomy", "permissions", "settings"] },
        { id: "open-settings", label: "Open settings", group: "Settings", shortcut: "⌘ ⇧ ,", iconKind: "wrench", keywords: ["settings", "preferences"] },
      ],
    },
    agentQueue: {
      title: "Dispatch Queue",
      tasks: [
        { id: "q1", title: "Fix UTF-8 encoding in terminal stream", priority: "high", eta: "~4 min", agent: "Codex" },
        { id: "q2", title: "Add TerminalView interactive showcase", priority: "normal", eta: "~6 min", agent: "Claude" },
        { id: "q3", title: "Summarize and archive overnight sessions", priority: "normal", eta: "~2 min" },
        { id: "q4", title: "Verify OpenHands credit balance", priority: "low", eta: "~1 min", agent: "Gemini" },
        { id: "q5", title: "Draft v0.2 release notes for mauvi-ui", priority: "low", eta: "~5 min" },
      ],
      workers: [
        { id: "w1", name: "Claude", status: "busy", currentTask: "Refactoring AgentInbox filter tabs" },
        { id: "w2", name: "Codex", status: "busy", currentTask: "Running mauvi-ui typecheck" },
        { id: "w3", name: "Gemini", status: "idle" },
      ],
      removedNote: (id) => `Removed queued item (onRemove("${id}")) — active worker slots remain unaffected`,
    },
    agentHealthCard: {
      runs: [
        { status: "success", label: "09:02", detail: "Summarized session history · 1.6s" },
        { status: "success", label: "09:14", detail: "Updated demo fixtures · 2.1s" },
        { status: "success", label: "09:31", detail: "Typecheck passed · 0.9s" },
        { status: "retry", label: "09:47", detail: "Transient socket jitter, succeeded on retry" },
        { status: "success", label: "10:05", detail: "Refreshed showcase build · 1.8s" },
        { status: "success", label: "10:22", detail: "Answered quota query · 1.2s" },
        { status: "failed", label: "10:40", detail: "GitHub API timeout (30s)" },
        { status: "success", label: "11:03", detail: "Compiled daily digest · 3.4s" },
        { status: "success", label: "11:19", detail: "Patched ANSI parser · 2.6s" },
        { status: "success", label: "11:36", detail: "Synced barrel exports · 1.1s" },
        { status: "retry", label: "12:02", detail: "HTTP 429 rate limit, succeeded after backoff" },
        { status: "success", label: "12:18", detail: "Reviewed PR #12 · 2.9s" },
        { status: "success", label: "12:41", detail: "Published preview build · 1.7s" },
        { status: "success", label: "13:05", detail: "Sent schedule reminder · 0.8s" },
      ],
      errors: [
        { title: "GitHub API timeout: GET /repos/JZDKG/mauvi-ui", time: "10:40" },
        { title: "HTTP 429 rate limit — automatically retried with backoff", time: "12:02" },
        { title: "Subprocess exited with code 1 (tsc type error)", time: "Yesterday 22:17" },
      ],
    },
    fileTree: {
      title: "Workspace",
    },
    terminalView: {
      title: "mauvi — zsh",
      lines: [
        { type: "command", text: "cd ~/workspace/mauvi-ui && npx tsc --noEmit" },
        { type: "output", text: `${ESC}[32m✓${ESC}[0m Typecheck passed with 0 errors` },
        { type: "command", text: "pnpm build" },
        { type: "output", text: `${ESC}[36mvite v6.0.7${ESC}[0m building for production…` },
        { type: "output", text: `${ESC}[33m⚠${ESC}[0m Some chunks are larger than 500 kB after minification` },
        { type: "output", text: "dist/assets/index.js  412.38 kB │ gzip: 128.04 kB" },
        { type: "output", text: `${ESC}[32m✓ built in 2.41s${ESC}[0m` },
        { type: "command", text: "git push origin main" },
        { type: "output", text: `${ESC}[34m→${ESC}[0m Pushed to JZDKG/mauvi-ui (main)` },
        { type: "output", text: `${ESC}[31m✗${ESC}[0m Waiting for gh-pages deployment webhook…` },
      ],
    },
    streamingText: {
      text: "Mauvi finished its health check: **all 3 executors are online** with zero backlog in the dispatch queue. The earlier build failure came from a `pnpm-lock.yaml` mismatch with `package.json`—dependencies were reinstalled automatically and **no manual action is needed**.",
    },
    settingsPanel: {
      groups: [
        {
          title: "General",
          items: [
            { id: "workspace-name", label: "Workspace name", desc: "Shown in the Mauvi sidebar and notifications", type: "text", value: "Mauvi Core" },
            { id: "language", label: "Interface language", type: "select", value: "English", options: ["English", "简体中文", "日本語"] },
            { id: "launch-at-login", label: "Launch at login", desc: "Start Mauvi daemon in the background on sign-in", type: "switch", value: true },
          ],
        },
        {
          title: "Models & Execution",
          items: [
            { id: "default-model", label: "Default model", desc: "Used when a task does not specify an override", type: "select", value: "Claude Sonnet", options: ["Claude Sonnet", "Codex", "Gemini Flash", "Local Model"] },
            { id: "concurrency", label: "Max concurrent workers", desc: "Upper bound on parallel agent executors", type: "slider", value: 3, min: 1, max: 8, step: 1, unit: "" },
            { id: "temperature", label: "Sampling temperature", desc: "Higher values increase variety; lower values stay deterministic", type: "slider", value: 0.7, min: 0, max: 1, step: 0.1 },
            { id: "auto-approve", label: "Auto-approve read-only commands", desc: "Skip prompts for safe inspection; writes still require approval", type: "switch", value: false },
          ],
        },
        {
          title: "Notifications",
          items: [
            { id: "task-done-notify", label: "Run completion alerts", type: "switch", value: true },
            { id: "daily-digest", label: "Daily digest", desc: "Email summary of completed runs and token spend", type: "select", value: "Daily at 08:00", options: ["Off", "Daily at 08:00", "Daily at 21:00"] },
          ],
        },
      ],
    },
    emptyState: {
      switcherAria: "Empty state preset",
      switcherOptions: [
        { value: "no-tasks", label: "No tasks" },
        { value: "no-results", label: "No results" },
        { value: "error", label: "Error" },
      ],
      variants: {
        "no-tasks": {
          title: "No active tasks",
          desc: "The queue is clear. Assign a task and an available executor will pick it up right away.",
          action: "New task",
        },
        "no-results": {
          title: "No matching results",
          desc: "Try a different keyword or broaden your active filters.",
          action: "Clear filters",
        },
        error: {
          title: "Connection interrupted",
          desc: "Lost connection to the local executor daemon. Your workspace state is safe.",
          action: "Reconnect",
        },
      },
    },
  },
  componentLabels: {
    toolCallCard: {},
    decisionInbox: {},
    thinkingLoader: {},
    messageActions: {},
    codeBlock: {},
    agentActivityLog: {},
    segmentedControl: {},
    notificationStack: {},
    approvalCard: {},
    agentInbox: {},
    agentTree: {},
    traceWaterfall: {},
    agentPlan: {},
    chatComposer: {},
    aiAnswer: {},
    autonomyDial: {},
    contextUsage: {},
    agentBoard: {},
    agentCheckpoints: {},
    agentHandoff: {},
    costCard: {},
    modelPicker: {},
    diffView: {},
    commandMenu: {},
    agentQueue: {},
    agentHealthCard: {},
    fileTree: {},
    terminalView: {},
    streamingText: {},
    usageChart: {},
    settingsPanel: {},
    emptyState: {},
  },
  footer: {
    license: "Mauvi UI · MIT License · © 2026 JZDKG",
    note: "Inspired by affectUI's exploration of agent interfaces. Original implementation with an independent visual language.",
  },
};

type RequiredComponentLabels = {
  [K in keyof ShowcaseComponentLabels]: Required<ShowcaseComponentLabels[K]>;
};

const zhComponentLabels: RequiredComponentLabels = {
  toolCallCard: {
    statusRunning: "运行中",
    statusDone: "已完成",
    statusError: "失败",
    arguments: "参数",
    result: "结果",
    error: "错误",
    showAll: "展开全部",
    showLess: "收起",
    retry: "重试",
    copySection: (section) => `复制${section}`,
    copiedSection: (section) => `已复制${section}`,
    copySectionFailed: (section) => `复制${section}失败`,
  },
  decisionInbox: {
    pendingTitle: (count) => `${count} 项待决定`,
    emptyText: "没有待决事项，Agent 可以继续了",
    riskLow: "低风险",
    riskMedium: "中风险",
    riskHigh: "高风险",
    decidedAnnouncement: (action, itemTitle) => `已选择「${action}」：${itemTitle}`,
  },
  thinkingLoader: {
    phases: ["正在思考", "读取上下文", "规划下一步", "调用工具"],
    doneText: "已完成",
  },
  messageActions: {
    toolbarAria: "消息操作",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    regenerate: "重新生成",
    helpful: "有帮助",
    notHelpful: "没帮助",
    share: "分享",
    prevVersion: "上一版本",
    nextVersion: "下一版本",
    sendFeedback: "发送",
    feedbackSent: "感谢反馈",
    feedbackOptions: ["内容不准确", "太啰嗦", "答非所问", "格式乱"],
    regeneratingAnnouncement: "正在重新生成回复",
    regeneratedAnnouncement: (current, total) => `已生成第 ${current} / ${total} 版`,
    versionAnnouncement: (current, total) => `第 ${current} / ${total} 版`,
  },
  codeBlock: {
    copied: "已复制",
    copyFailed: "复制失败",
    codeAria: (target) => (target ? `${target} 代码` : "代码"),
    copyAria: (filename, language) =>
      filename ? `复制 ${filename} 代码` : language ? `复制 ${language} 代码` : "复制代码",
  },
  agentActivityLog: {
    title: "活动日志",
    working: "进行中",
    stepsCount: (count) => `${count} 步`,
    merged: (lane) => `已合并 ${lane}`,
    approve: "批准",
    deny: "暂不",
    approved: "已批准",
    deferred: "已暂缓",
    empty: "暂无活动记录",
  },
  segmentedControl: {
    ariaLabel: "选项",
  },
  notificationStack: {
    regionAria: "通知",
    empty: "暂无新通知",
    countAria: (total) => `共 ${total} 条通知`,
    closeAria: (title) => `关闭通知：${title}`,
    dismissedNextAnnouncement: (cur, next) => `已关闭通知：${cur}。下一条：${next}`,
    dismissedEmptyAnnouncement: (cur) => `已关闭通知：${cur}。暂无新通知`,
  },
  approvalCard: {
    riskLow: "低风险",
    riskMedium: "中风险",
    riskHigh: "高风险",
    agentRequest: (agent) => `${agent} 请求批准`,
    previewAria: (previewLabel) => (previewLabel ? `${previewLabel} 预览` : "动作预览"),
    approve: "批准",
    deny: "拒绝",
    keyApprove: "批准",
    keyDeny: "拒绝",
    expired: "已超时 · 等待决定",
    pausedSuffix: " · 已暂停",
    approved: "已批准",
    denied: "已拒绝",
    undo: "撤销",
    approvedAnnouncement: (title) => `已批准：${title}`,
    deniedAnnouncement: (title) => `已拒绝：${title}`,
    undoneAnnouncement: (title) => `已撤销决定：${title}`,
    expiredAnnouncement: (title) => `已超时，等待决定：${title}`,
  },
  agentInbox: {
    title: "任务收件箱",
    tabAll: "全部",
    tabRunning: "运行中",
    tabWaiting: "待审批",
    tabFailed: "失败",
    statusRunning: "运行中",
    statusDone: "已完成",
    statusFailed: "失败",
    statusWaiting: "待审批",
    approve: "批准",
    reject: "拒绝",
    retry: "重试",
    open: "查看",
    feedbackApproved: "已批准",
    feedbackRejected: "已拒绝",
    feedbackRetried: "已触发重试",
    totalCountAria: (count) => `共 ${count} 项任务`,
    filterAria: (title) => `${title}筛选`,
    emptyFilter: (tabLabel) => `没有「${tabLabel}」的任务`,
    viewAll: "查看全部",
    recentStepsAria: "最近步骤",
    actionAnnouncement: (taskTitle, fb) => `「${taskTitle}」${fb}`,
  },
  agentTree: {
    statusRunning: "运行中",
    statusDone: "已完成",
    statusFailed: "失败",
    statusWaiting: "等待中",
    statusIdle: "空闲",
    subtotalCost: (formattedCost) => `含子级 ${formattedCost}`,
    toggleChildrenAria: (agentName) => `${agentName} 子 Agent`,
    collapsedCount: (count) => `${count} 个子 Agent`,
    totalCost: (formattedCost) => `总成本 ${formattedCost}`,
  },
  traceWaterfall: {
    title: "Trace",
    axisSpanLabel: "SPAN",
    typeLlm: "LLM",
    typeTool: "Tool",
    typeAgent: "Agent",
    spanCountAria: (count) => `${count} 个 span`,
    slowestChip: (duration) => `最慢 ${duration}`,
    slowestChipTitle: (duration) => `最慢耗时 ${duration}`,
    slowTag: "慢",
    slowestBadge: "最慢",
    toggleExpandAria: (label, childCount) => `展开 ${label}（${childCount} 个子项）`,
    toggleCollapseAria: (label, childCount) => `折叠 ${label}（${childCount} 个子项）`,
    foldPillText: (count, duration) => `${count} 项 · ${duration}`,
    foldPillTitle: (count, duration) => `点击展开：${count} 个子项 · 总时长 ${duration}`,
    foldPillAria: (label, count, duration) => `展开 ${label} 的 ${count} 个子项，子级总时长 ${duration}`,
    collapsedDesc: (count, duration) => `已折叠 ${count} 个子项（${duration}）`,
    barAria: (label, parts) => `${label}，${parts.join("，")}`,
    tooltipCollapsedCount: (count) => `已折叠 ${count} 项`,
    tooltipChildrenDuration: (duration) => `子级 ${duration}`,
    empty: "暂无 span",
  },
  agentPlan: {
    title: "执行计划",
    reorderAria: (stepTitle, position) => `排序「${stepTitle}」（第 ${position} 项）`,
    editInputAria: "编辑步骤",
    editHintTitle: "双击或按回车编辑",
    renameStepAria: (stepTitle) => `${stepTitle}，双击或按回车重命名`,
    retry: "重试",
    editStepAria: (stepTitle) => `编辑「${stepTitle}」`,
    deleteStepAria: (stepTitle) => `删除「${stepTitle}」`,
    newStepDefaultTitle: "新步骤",
    countAria: (done, total) => `已完成 ${done}，共 ${total} 项`,
    progressAria: (planTitle) => `${planTitle}进度`,
    empty: "暂无步骤",
    addStep: "+ 添加步骤",
    renamedAnnouncement: (newTitle) => `已重命名为「${newTitle}」`,
    renameCancelledAnnouncement: "已取消重命名",
    addedAnnouncement: "已添加新步骤",
    deletedAnnouncement: (stepTitle) => `已删除「${stepTitle}」`,
    retryingAnnouncement: (stepTitle) => `正在重试「${stepTitle}」`,
    orderUpdatedAnnouncement: "已更新步骤顺序",
    droppedAtAnnouncement: (stepTitle, position) => `已将「${stepTitle}」放到第 ${position} 项`,
    droppedUnchangedAnnouncement: (stepTitle) => `已放下「${stepTitle}」`,
    grabbedAnnouncement: (stepTitle, position) =>
      `已抓取「${stepTitle}」，当前第 ${position} 项，按上下方向键移动，按空格或回车放下，按 Esc 取消`,
    moveCancelledAnnouncement: (stepTitle) => `已取消移动「${stepTitle}」`,
    movedToAnnouncement: (stepTitle, position, total) =>
      `「${stepTitle}」已移至第 ${position} 项，共 ${total} 项`,
  },
  chatComposer: {
    placeholder: "给 Mauvi 发消息…（Enter 发送，Shift+Enter 换行）",
    inputAria: "输入消息",
    attachAria: "添加附件",
    modelFallback: "模型",
    selectModelAria: "选择模型",
    mcpButtonAria: (enabledCount) => `MCP 服务（已启用 ${enabledCount} 个）`,
    mcpTitle: "MCP 服务",
    mcpMeta: (enabledCount, totalCount, toolCount) =>
      `${enabledCount}/${totalCount} 启用${toolCount > 0 ? ` · ${toolCount} 工具` : ""}`,
    mcpEmpty: "暂无已配置的 MCP 服务",
    mcpStatusOff: "已关闭",
    mcpStatusConnected: "已连接",
    mcpStatusConnecting: "连接中",
    mcpStatusError: "连接异常",
    mcpStatusDisconnected: "未连接",
    mcpSwitchAria: (name, statusLabel) => `${name}（${statusLabel}）`,
    ringCritical: "即将满载",
    ringWarning: "接近上限",
    ringNormal: "充足",
    contextUsedAria: (pct, hint) => `上下文已用 ${pct}%（${hint}）`,
    contextUsedTooltip: (pct) => `上下文已用 ${pct}%`,
    voiceStartAria: "开始语音输入",
    voiceStopAria: "停止语音输入",
    voiceStartTitle: "语音输入",
    voiceStopTitle: "再次点击停止录音",
    stopGenerating: "停止生成",
    send: "发送",
    sendTitle: "发送（Enter）",
  },
  aiAnswer: {
    missingSource: "未提供来源",
    missingCitationAria: (index) => `引用 ${index}（未提供来源）`,
    citationAria: (index, title, domain) => `引用 ${index}：${title}（${domain}）`,
    streaming: "生成中",
    sourcesAria: "引用来源",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    regenerate: "重新生成",
    helpful: "有帮助",
    notHelpful: "没帮助",
  },
  autonomyDial: {
    title: "自主程度",
    levelFullLabel: "全自动",
    levelFullDesc: "Mauvi 直接执行大多数动作，只在付款、删除等不可逆操作前停下来问你。",
    levelApproveLabel: "帮我批准",
    levelApproveDesc: "日常读写自动进行；执行 Shell、推送代码等有副作用的动作先经你批准。",
    levelStepLabel: "每步确认",
    levelStepDesc: "除只读查看外，每一步都先问你，确认后才继续。",
    autoColumnHeading: "自动运行",
    askColumnHeading: "先问我",
    emptyColumn: "无",
    alwaysAskTag: "永远先问",
    lockedActionAria: (actionLabel) => `${actionLabel}，已锁定，永远先问你`,
    levelChangedAnnouncement: (dialTitle, levelLabel) => `${dialTitle}已切换为${levelLabel}`,
    lockedNudgeAnnouncement: (actionLabel) => `「${actionLabel}」已锁定，永远先问你，不受自主档位影响`,
  },
  contextUsage: {
    title: "上下文用量",
    summaryLabel: "摘要",
    usageValueText: (used, limit, pct) => `已用 ${used}，共 ${limit}，占 ${pct}%`,
    progressAria: (title) => `${title}用量`,
    compressedTargetsDone: "已压缩，对话与工具结果已合并为摘要",
    compressedFallbackDone: "已压缩，最大分段已合并为摘要",
    warnDanger: "上下文即将用满，再继续可能截断早期内容。",
    warnHigh: "上下文占用偏高，建议压缩后再继续。",
    compressing: "压缩中…",
    compress: "压缩上下文",
  },
  agentBoard: {
    columnCountAria: (count) => `${count} 项任务`,
    highPriority: "高优先级",
    cardAria: ({ title, agent, highPriority, column, movable }) =>
      `${title}，${agent}${highPriority ? "，高优先级" : ""}，当前列：${column}${movable ? "，按左右方向键跨列移动" : ""}`,
    moveToTitle: (column) => `移至「${column}」`,
    moveToAria: (cardTitle, column) => `将「${cardTitle}」移至「${column}」`,
    atFirstColumnAria: (column) => `已在第一列「${column}」`,
    atLastColumnAria: (column) => `已在最后一列「${column}」`,
    dropHereActive: "松开以放入此列",
    dropHereIdle: "拖到这里",
    movedAnnouncement: (cardTitle, column) => `已将「${cardTitle}」移至「${column}」`,
  },
  agentCheckpoints: {
    title: "检查点",
    hint: "点击节点可回退，像 git 一样分支重试",
    empty: "暂无检查点",
    currentTag: "当前",
    abandonedTag: "已放弃分支",
    runningTag: "运行中",
    rewindHere: "回退到此处",
    newBranchLabel: "新分支 · 从此处重试",
    justNow: "刚刚",
    newBranchDetail: (fromLabel) => `从「${fromLabel}」重新执行，后续步骤将重新生成`,
    abandonedListAria: "已放弃分支",
    activeBranchAria: "新分支",
  },
  agentHandoff: {
    groupAria: (from, to) => `从 ${from} 交接给 ${to}`,
    arrowAcceptedAria: "已交接给",
    arrowPendingAria: "正在交接给",
    goalHeading: "交接目标",
    contextHeading: "已传递上下文",
    filesHeading: "交接文件",
    missingHeading: "以下内容未能传递",
    waitingStatus: "等待接收…",
    acceptedStatus: "已接收，开始执行",
    simulateAccept: "模拟接收",
  },
  costCard: {
    monthSpendTitle: "本月花费",
    deltaTooltip: "今日与昨日对比",
    vsYesterday: "较昨日",
    monthSpendSr: (formattedAmount) => `本月花费 ${formattedAmount}`,
    todayPrefix: "今日花费",
    yesterdayText: (formattedAmount) => `昨日 ${formattedAmount}`,
    budgetAria: "预算使用进度",
    budgetValueText: (pct, overFormatted) =>
      `已用 ${pct}%${overFormatted ? `，已超支 ${overFormatted}` : ""}`,
    usedPrefix: "已用",
    overBudgetSuffix: (overFormatted) => ` · 已超支 ${overFormatted}`,
    budgetTotal: (budgetFormatted) => `预算 ${budgetFormatted}`,
    breakdownHeading: "按模型拆分",
  },
  modelPicker: {
    placeholder: "选择模型",
    searchPlaceholder: "搜索模型…",
    searchAria: "搜索模型",
    clearSearchAria: "清除搜索",
    listboxAria: "选择模型",
    groupSearchResults: "搜索结果",
    groupRecommended: "推荐",
    groupAll: "全部模型",
    emptyModels: "暂无可用模型",
    noMatch: "无匹配模型",
    clearFilter: "清除筛选",
    foundAnnouncement: (count) => `找到 ${count} 个匹配模型`,
  },
  diffView: {
    empty: "暂无代码变更",
    emptyFile: "无行级变更",
    countsAria: (additions, deletions) => `新增 ${additions} 行，删除 ${deletions} 行`,
    copyDiffTitle: "复制 diff",
    copiedTitle: "已复制",
    copyFailedTitle: "复制失败",
    copyDiffAria: (path) => `复制 ${path} 的 diff`,
    copiedDiffAria: (path) => `已复制 ${path} 的 diff`,
    copyDiffFailedAria: (path) => `复制 ${path} 的 diff 失败`,
    diffRegionAria: (path) => `${path} 差异内容`,
    expandUnchanged: (count) => `展开 ${count} 行未变更`,
  },
  commandMenu: {
    triggerPlaceholder: "搜索命令…",
    executedPrefix: (label) => `已执行：${label}`,
    dialogAria: "命令菜单",
    searchAria: "搜索命令",
    inputPlaceholder: "输入命令或搜索…",
    clearSearchAria: "清空搜索",
    closeMenuAria: "关闭命令菜单",
    listAria: "命令列表",
    empty: "无匹配命令",
    hintNavigate: "导航",
    hintRun: "执行",
    hintClose: "关闭",
    filteredCount: (matched, total) => `${matched} / ${total} 项`,
    totalCount: (total) => `${total} 项`,
    foundAnnouncement: (count) => `找到 ${count} 个命令`,
    totalAnnouncement: (count) => `共 ${count} 个命令`,
  },
  agentQueue: {
    title: "任务队列",
    pendingCount: (count) => `${count} 待处理`,
    pausedState: "已暂停",
    runningState: "运行中",
    pauseSwitchAria: "暂停队列",
    workersHeading: "执行槽位",
    workerBusyFallback: "执行中…",
    workerIdleText: "空闲，等待领取",
    workerBusyBadge: "忙碌",
    workerIdleBadge: "空闲",
    queueHeading: "等待队列",
    claimNext: "领取下一个",
    claimDisabledPaused: "队列已暂停",
    claimDisabledNoIdle: "没有空闲槽位",
    claimDisabledEmpty: "队列为空",
    emptyQueue: "队列已清空，所有任务都已分配",
    anyAgentPrefix: "任意 Agent · ",
    priorityHigh: "高优先级",
    priorityNormal: "中优先级",
    priorityLow: "低优先级",
    reorderAria: (taskTitle, position) => `排序「${taskTitle}」（第 ${position} 位）`,
    removeTaskAria: (taskTitle) => `移除「${taskTitle}」`,
    removeTaskTitle: "移除任务",
    pausedNote: "队列已暂停，恢复后可继续领取任务。",
    assignedAnnouncement: (taskTitle, workerName) => `已将「${taskTitle}」分配给 ${workerName}`,
    removedAnnouncement: (taskTitle) => `已从队列移除「${taskTitle}」`,
    droppedAtAnnouncement: (taskTitle, position) => `已将「${taskTitle}」放到第 ${position} 位`,
    droppedUnchangedAnnouncement: (taskTitle) => `已放下「${taskTitle}」`,
    grabbedAnnouncement: (taskTitle, position) =>
      `已抓取「${taskTitle}」，当前第 ${position} 位，按上下方向键移动，按空格或回车放下，按 Esc 取消`,
    moveCancelledAnnouncement: (taskTitle) => `已取消移动「${taskTitle}」`,
    movedToAnnouncement: (taskTitle, position, total) =>
      `「${taskTitle}」已移至第 ${position} 位，共 ${total} 项`,
  },
  agentHealthCard: {
    defaultName: "Mauvi 主 Agent",
    levelHealthy: "健康",
    levelDegraded: "轻微降级",
    levelCritical: "异常",
    runSuccess: "成功",
    runFailed: "失败",
    runRetry: "重试后成功",
    legendSuccess: "成功",
    legendRetry: "重试",
    legendFailed: "失败",
    metricSuccessRate: "成功率",
    metricAvgResponse: "平均响应",
    metricErrorRate: "错误率",
    recentRunsHeading: (count) => `近 ${count} 次运行`,
    recentRunsAria: (count) => `近 ${count} 次运行记录`,
    emptyRuns: "暂无运行记录",
    runFallbackLabel: (index) => `第 ${index} 次`,
    runBarAria: (runLabel, statusLabel, detail) =>
      `${runLabel} ${statusLabel}${detail ? `，${detail}` : ""}`,
    recentErrorsHeading: "最近错误",
  },
  fileTree: {
    searchPlaceholder: "搜索文件…",
    searchAria: "搜索文件",
    clearSearchAria: "清空搜索",
    treeAria: (title) => `${title} 文件树`,
    empty: "暂无文件",
    noMatch: (query) => `未找到匹配「${query}」的文件`,
  },
  terminalView: {
    stop: "停止",
    run: "运行",
    replay: "重播",
    expand: "展开",
    collapse: "收起",
    expandAria: "展开终端高度",
    collapseAria: "收起终端高度",
    copy: "复制",
    copied: "已复制",
    copyFailedShort: "失败",
    copyAll: "复制全部输出",
    copiedAll: "已复制全部输出",
    copyFailed: "复制失败",
    outputRegionAria: (title) => `${title} 终端输出`,
    idleHint: "点击「运行」开始",
    jumpToBottom: "回到底部",
    interruptedLine: "^C 已中断",
    readyAnnouncement: "终端输出已就绪",
    startedAnnouncement: "终端开始执行",
    completedAnnouncement: "终端执行完成",
    interruptedAnnouncement: "已中断执行",
  },
  streamingText: {
    headerLabel: "Mauvi · 流式输出",
    doneBadge: "已完成",
    idleHint: "点击「开始」查看逐词流式输出",
    speedGroupAria: "输出速度",
    speedSlow: "慢",
    speedNormal: "中",
    speedFast: "快",
    rateUnit: (rate) => `${rate} 词/秒`,
    copy: "复制",
    copied: "已复制",
    copyFailedShort: "失败",
    copyAria: "复制正文",
    copiedAnnouncement: "已复制正文",
    copyFailedAnnouncement: "复制失败",
    doneAnnouncement: "流式输出已完成",
    start: "开始",
    pause: "暂停",
    resume: "继续",
    replay: "重播",
  },
  usageChart: {
    title: (range) => `用量 · 近 ${range} 天`,
    dailyAvg: (formattedAvg) => `日均 ${formattedAvg}`,
    trendLine: "折线",
    rangeGroupAria: "时间范围",
    rangeOption: (days) => `${days} 天`,
    emptyTitle: "暂无用量数据",
    emptyDesc: (unit) => `Mauvi 开始执行任务后，这里会按天汇总 ${unit} 消耗。`,
    plotAria: (range, total, unit, peak) =>
      `近 ${range} 天用量柱状图，总计 ${total} ${unit}，峰值 ${peak}，可用左右方向键浏览`,
    barAria: (label, formattedValue, unit) => `${label}：${formattedValue} ${unit}`,
  },
  settingsPanel: {
    title: "设置",
    saving: "保存中…",
    saved: "已保存",
    searchPlaceholder: "搜索设置…",
    searchAria: "搜索设置",
    clearSearchAria: "清空搜索",
    noResultTitle: "未找到匹配的设置",
    noResultDesc: (query) => `没有设置项包含「${query}」，换个关键词试试。`,
    clearSearchBtn: "清空搜索",
    dangerZoneTitle: "危险区",
    executedPrefix: (label) => `已执行：${label}`,
    dangerClearLabel: "清空数据",
    dangerClearDesc: "删除全部任务记录与缓存，工作区配置保留。",
    dangerClearConfirm: "确认清空",
    dangerDeleteLabel: "删除工作区",
    dangerDeleteDesc: "永久删除此工作区及其全部数据，无法恢复。",
    dangerDeleteConfirm: "确认删除",
    confirmModalTitle: (actionLabel) => `${actionLabel}？`,
    confirmModalDesc: (actionDesc) => `${actionDesc}此操作无法撤销，请确认。`,
    cancel: "取消",
  },
  emptyState: {
    switcherAria: "空状态形态",
    switcherNoTasks: "无任务",
    switcherNoResults: "无结果",
    switcherError: "出错",
    noTasksTitle: "暂无任务",
    noTasksDesc: "Mauvi 的队列是空的。派一个任务过来，执行器马上开工。",
    noTasksAction: "新建任务",
    noResultsTitle: "没有找到结果",
    noResultsDesc: "换个关键词，或放宽筛选条件再试一次。",
    noResultsAction: "清空筛选",
    errorTitle: "出了点问题",
    errorDesc: "与执行器的连接中断了，你的数据没有丢失。",
    errorAction: "重新连接",
  },
};

const zh: ShowcaseMessages = {
  meta: {
    htmlLang: "zh-CN",
    title: "Mauvi UI · 给 AI Agent 产品的开源 React 组件库",
    description:
      "32 个面向 AI Agent 界面的 MIT 开源 React 组件：工具调用、审批收件箱、活动日志、耗时瀑布、多 Agent 协作等。",
  },
  topbar: {
    navAriaLabel: "组件导航",
    langAriaLabel: "切换语言",
    themeToggleAria: "切换深浅色",
    light: "浅色",
    dark: "深色",
    github: "GitHub",
  },
  navGroups: [
    {
      id: "agent",
      label: "Agent",
      items: [
        { id: "tool-call-card", label: "工具调用" },
        { id: "approval-card", label: "审批卡" },
        { id: "decision-inbox", label: "审批收件箱" },
        { id: "agent-inbox", label: "任务收件箱" },
        { id: "agent-activity-log", label: "活动日志" },
        { id: "agent-tree", label: "子 Agent 树" },
        { id: "agent-plan", label: "执行计划" },
        { id: "trace-waterfall", label: "耗时瀑布" },
        { id: "autonomy-dial", label: "自主程度" },
        { id: "agent-board", label: "任务看板" },
        { id: "agent-checkpoints", label: "检查点" },
        { id: "agent-handoff", label: "任务交接" },
        { id: "context-usage", label: "上下文用量" },
        { id: "cost-card", label: "成本卡" },
        { id: "agent-queue", label: "任务队列" },
        { id: "agent-health-card", label: "健康卡" },
        { id: "usage-chart", label: "用量图表" },
      ],
    },
    {
      id: "chat",
      label: "对话",
      items: [
        { id: "thinking-loader", label: "思考状态" },
        { id: "ai-answer", label: "流式回答" },
        { id: "message-actions", label: "消息操作" },
        { id: "chat-composer", label: "输入框" },
        { id: "model-picker", label: "模型选择" },
        { id: "command-menu", label: "命令面板" },
        { id: "streaming-text", label: "流式文本" },
      ],
    },
    {
      id: "core",
      label: "基础",
      items: [
        { id: "code-block", label: "代码块" },
        { id: "diff-view", label: "代码差异" },
        { id: "segmented-control", label: "分段选择" },
        { id: "notification-stack", label: "通知堆叠" },
        { id: "file-tree", label: "文件树" },
        { id: "terminal-view", label: "终端" },
        { id: "settings-panel", label: "设置面板" },
        { id: "empty-state", label: "空状态" },
      ],
    },
  ],
  hero: {
    badge: "32 个开源组件 · React 19 · TypeScript · 零样式依赖 · MIT",
    title: "给 AI Agent 产品的界面组件",
    subtitle:
      "工具调用、审批、活动日志、思考状态——Agent 在干什么、需要你决定什么，一眼看清。32 个单文件自包含组件，MIT 开源。",
    installCmd: "npm install mauvi-ui",
    copy: "复制",
    copied: "已复制",
    copyAria: "复制安装命令",
    browseCta: "浏览组件",
    githubCta: "GitHub 源码",
    phases: ["正在分析需求", "读取 Mauvi 仓库", "规划修改", "等待审批"],
  },
  sectionUi: {
    resetDemo: "重置演示",
    propCol: "Prop",
    typeCol: "类型",
    descCol: "说明",
    usageFilename: (name) => `${name} 用法`,
  },
  sections: {
    "tool-call-card": {
      subtitle: "工具调用卡片",
      desc: "一次工具调用一行：描边图标、等宽工具名、灰摘要、蓝色实心对勾与时长。点击展开 ARGUMENTS / RESULT，代码区带复制钮，长结果渐隐加 Show all。组头可折叠整组。",
      props: [
        ["name", "string", "工具名"],
        ["summary", "string", "一行摘要"],
        ["status", '"running"|"done"|"error"', "状态"],
        ["args / result", "unknown", "展开后 JSON 展示"],
        ["onRetry", "() => void", "报错重试回调"],
      ],
      code: `<ToolCallGroup label="运行了 3 个工具" running>\n  <ToolCallCard name="shell"\n    summary="pnpm test:fast"\n    status="running"\n    args={{ cmd: "pnpm test:fast" }} />\n</ToolCallGroup>`,
    },
    "decision-inbox": {
      subtitle: "审批收件箱",
      desc: "Agent 停下来等你拍板：手风琴式逐项展开，黑主钮加白次钮。点选后原地变成浅绿确认 pill，计数递减，行折叠消失，下一项展开。",
      props: [
        ["items", "DecisionItem[]", "待决事项"],
        ["onDecide", "(id, action) => void", "决定回调"],
        ["emptyText", "string", "空状态文案"],
      ],
      code: `<DecisionInbox items={[\n  { id: "1", title: "允许运行 shell 命令？",\n    detail: "pnpm build",\n    actions: ["批准", "拒绝"] },\n]} onDecide={handle} />`,
    },
    "thinking-loader": {
      subtitle: "思考状态",
      desc: "左对齐小 pill：八辐 spinner、阶段文案垂直滚动切换、宽度随词长伸缩，文字带横向 shimmer 高光。",
      props: [
        ["phases", "string[]", "轮换阶段文案"],
        ["done", "boolean", "完成态"],
        ["intervalMs", "number", "每阶段毫秒"],
      ],
      code: `<ThinkingLoader\n  phases={["正在思考", "读取上下文"]}\n  done={finished} />`,
    },
    "message-actions": {
      subtitle: "消息操作条",
      desc: "消息卡底部的纯图标操作行，hover 出白 pill tooltip。复制变绿对勾，点踩滑出反馈 chips，重新生成后正文淡入新版本并出现版本切换。",
      props: [
        ["text", "string", "复制内容"],
        ["versions", "number", "版本总数"],
        ["feedbackOptions", "string[]", "点踩反馈选项"],
        ["onRegenerate", "() => void", "重试回调"],
      ],
      code: `<MessageActions text={reply}\n  onRegeneratingChange={setBusy}\n  onVersionChange={setVer} />`,
    },
    "code-block": {
      subtitle: "代码块",
      desc: "40px 头栏、等宽文件名、复制图标；行号槽、克制语法色、重点行浅蓝通栏加左蓝条。另有 shell 裸形态。",
      props: [
        ["code", "string", "代码内容"],
        ["filename", "string", "文件名"],
        ["highlightLines", "number[]", "重点行号"],
        ["variant", '"card"|"shell"', "卡片或裸形态"],
      ],
      code: `<CodeBlock filename="agent.ts"\n  highlightLines={[4]}\n  code={source} />`,
    },
    "agent-activity-log": {
      subtitle: "活动日志",
      desc: "一次运行的故事：浅蓝竖轨、5px 节点、阶段标签、对象 chip 带像素标记，子 Agent 右移车道肘弯分叉再合并，提问内嵌 Approve / Not now，逐条直播式入场。",
      props: [
        ["entries", "ActivityEntry[]", "日志条目"],
        ["task", "string", "头栏任务名"],
        ["intervalMs", "number", "入场节奏"],
        ["onAnswer", "(entry, answer) => void", "提问回答回调"],
      ],
      code: `<AgentActivityLog task="加审批收件箱"\n  entries={[\n    { id: "1", kind: "read", group: "Plan",\n      agent: "Builder", action: "read",\n      chip: "DESIGN.md" },\n  ]} />`,
    },
    "segmented-control": {
      subtitle: "分段选择",
      desc: "三种形态：独立 pill、轨道滑块、下划线（可带计数 badge 与单项 disabled）。禁用项置灰无反馈、滑块拖动与键盘方向键自动跳过。",
      props: [
        ["options", "SegmentedOption[]", "选项（label/badge/disabled）"],
        ["variant", '"pills"|"track"|"underline"', "形态"],
        ["value / defaultValue", "string", "当前值"],
        ["onChange", "(value) => void", "切换回调"],
      ],
      code: `<SegmentedControl variant="track"\n  options={[\n    { value: "readonly", label: "只读" },\n    { value: "approve", label: "帮我批准" },\n    { value: "full", label: "完全访问", disabled: true },\n  ]} />`,
    },
    "notification-stack": {
      subtitle: "通知堆叠",
      desc: "纸堆式堆叠：后卡下偏缩小只露底边，前卡带 badge、标题、两行正文与行动钮，右上角极淡同心圆线稿。点 × 侧上滑出，下一张弹簧补位，高度不变。",
      props: [
        ["items", "NotificationItem[]", "通知（badge/actionLabel）"],
        ["autoDismissMs", "number", "自动消失毫秒，0 关闭"],
        ["onAction", "(id) => void", "行动钮回调"],
      ],
      code: `<NotificationStack items={[\n  { id: "1", badge: "额度到账",\n    title: "OpenHands $100 已到账",\n    actionLabel: "查看 LLM Key" },\n]} />`,
    },
    "approval-card": {
      subtitle: "行动审批卡",
      desc: "Agent 动手前先过你这一关：风险徽章、等宽动作预览、⌘⏎ 批准 / Esc 拒绝、顶部倒计时条（悬停暂停）。决定后平滑变形为已解决行，可撤销。",
      props: [
        ["title / agent", "string", "动作标题与发起者"],
        ["risk", '"low"|"medium"|"high"', "风险等级"],
        ["preview", "string", "命令/diff 预览"],
        ["timeoutSec", "number", "倒计时秒数，0 关闭"],
        ["onDecide / onUndo", "回调", "决定与撤销"],
      ],
      code: `<ApprovalCard agent="Builder" risk="high"\n  title="执行 shell 命令"\n  preview="$ git push origin main"\n  timeoutSec={30}\n  onDecide={(ok) => run(ok)} />`,
    },
    "agent-inbox": {
      subtitle: "后台任务收件箱",
      desc: "所有后台 Agent 任务一列看清：状态标签、执行器、相对时间，筛选 tabs 带计数。点行展开最近步骤，待审批可直接 Approve / Reject，失败可 Retry。",
      props: [
        ["tasks", "InboxTask[]", "任务列表"],
        ["onAction", "(id, action) => void", "approve/reject/retry/open"],
        ["title", "string", "头栏标题"],
      ],
      code: `<AgentInbox tasks={[\n  { id: "1", title: "跑快速回归",\n    executor: "claude-code",\n    status: "running", timeLabel: "2 分钟前",\n    steps: ["读取 DESIGN.md"] },\n]} onAction={handle} />`,
    },
    "agent-tree": {
      subtitle: "子 Agent 树",
      desc: "编排者与子 Agent 的实时树：状态点呼吸高亮、当前动作、耗时与成本，成本向上传递汇总。分支可折叠为一行摘要，肘弯连接线连起父子。",
      props: [
        ["root", "AgentNode", "根节点（递归 children）"],
        ["onToggle", "(id, collapsed) => void", "折叠回调"],
      ],
      code: `<AgentTree root={{\n  id: "root", name: "Builder",\n  status: "running", cost: 0.42,\n  children: [{ id: "t", name: "测试",\n    status: "done", cost: 0.08 }],\n}} />`,
    },
    "trace-waterfall": {
      subtitle: "耗时瀑布",
      desc: "一次运行的时间与成本去向：支持 parentId 树形父子缩进、连续圆角连接线与子树折叠（折叠后显示子级数量与总时长汇总），无父子字段时照常平铺渲染。",
      props: [
        ["spans", "TraceSpan[]", "片段（含可选 parentId）"],
        ["totalLabel", "string", "总耗时文案"],
        ["defaultCollapsedIds", "string[]", "初始折叠的父级 id"],
        ["onToggle", "(id, collapsed) => void", "折叠/展开回调"],
      ],
      code: `<TraceWaterfall spans={[\n  { id: "s1", label: "子 Agent · 构建",\n    type: "agent", startMs: 0,\n    durationMs: 28000, cost: 0.08 },\n  { id: "s2", parentId: "s1",\n    label: "edit_file", type: "tool",\n    startMs: 1200, durationMs: 1800 },\n]} />`,
    },
    "agent-plan": {
      subtitle: "执行计划",
      desc: "动手前先看计划：拖拽排序、双击改名、删除、添加步骤；运行时每步状态图标加实时耗时，顶部进度条。试着拖一拖、双击改个名。",
      props: [
        ["steps", "PlanStep[]", "初始步骤"],
        ["running", "boolean", "运行中高亮"],
        ["onChange", "(steps) => void", "任何变更回调"],
      ],
      code: `<AgentPlan running steps={[\n  { id: "1", title: "读取需求",\n    status: "done" },\n  { id: "2", title: "实现组件",\n    status: "running" },\n]} />`,
    },
    "chat-composer": {
      subtitle: "提示词输入框",
      desc: "多行自适应、模型下拉、可选 MCP 服务开关面板（列出工具与连接状态点）、可选语音输入麦克风、上下文用量小环，Enter 发送；不传语音/MCP prop 时保持极简。",
      props: [
        ["models", "ComposerModel[]", "模型列表"],
        ["onSend", "(text, modelId) => void", "发送回调"],
        ["generating / onStop", "boolean / 回调", "生成中状态"],
        ["onVoiceInput / voiceRecording", "(rec) => void / boolean", "可选语音输入切换"],
        ["mcpServers / onMcpToggle", "ComposerMcpServer[] / 回调", "可选 MCP 面板与开关"],
        ["contextUsed", "0–1", "上下文用量"],
      ],
      code: `<ChatComposer contextUsed={0.62}\n  mcpServers={mcpServers}\n  onMcpToggle={(id, on) => toggleMcp(id, on)}\n  onVoiceInput={(rec) => setRecording(rec)}\n  onSend={(text, model) => ask(text, model)} />`,
    },
    "ai-answer": {
      subtitle: "流式回答",
      desc: "逐词流式渲染带闪烁光标，引用角标 hover 预览来源，来源卡片行，底部复制/重新生成/赞踩。点重置可重播流式效果。",
      props: [
        ["text", "string", "回答文本，[1] 为引用"],
        ["sources", "AnswerSource[]", "来源列表"],
        ["streaming", "boolean", "流式播放"],
        ["onRegenerate", "() => void", "重新生成"],
      ],
      code: `<AIAnswer streaming\n  text="审批三档…[1]"\n  sources={[{ title: "DESIGN.md",\n    domain: "mauvi.local" }]} />`,
    },
    "autonomy-dial": {
      subtitle: "自主程度拨盘",
      desc: "全自动 / 帮我批准 / 每步确认三档拨盘：切换时下方动作在「自动运行」与「先问我」两列间滑动迁移；付款、删除带锁，永远先问你。",
      props: [
        ["value", "0|1|2", "当前档位"],
        ["actions", "AutonomyAction[]", "动作（locked/autoFrom）"],
        ["onChange", "(level) => void", "切换回调"],
      ],
      code: `<AutonomyDial value={1}\n  onChange={setLevel} />`,
    },
    "context-usage": {
      subtitle: "上下文用量",
      desc: "上下文窗口被什么占满了：系统提示、记忆、文件、对话、工具结果分段横条，hover 段与图例互相高亮。占用过高时琥珀/红警告，点「压缩上下文」看段收缩合并为摘要。",
      props: [
        ["segments", "ContextSegment[]", "各段 token 数"],
        ["limit", "number", "窗口上限"],
        ["onCompress", "() => void", "压缩回调"],
      ],
      code: `<ContextUsage limit={200000}\n  segments={[\n    { id: "sys", label: "系统提示",\n      tokens: 18000 },\n    { id: "chat", label: "对话",\n      tokens: 62000 },\n  ]} />`,
    },
    "agent-board": {
      subtitle: "任务看板",
      desc: "所有 Agent 任务按状态分列：排队、运行中、待审批、已完成。卡片可拖拽跨列，待审批卡琥珀左边框提示，高优先级红点。试着拖一张卡到另一列。",
      props: [
        ["columns", "AgentBoardColumn[]", "看板列"],
        ["cards", "AgentBoardCard[]", "任务卡"],
        ["onMove", "(id, from, to) => void", "拖拽移动回调"],
      ],
      code: `<AgentBoard cards={[\n  { id: "1", title: "跑快速回归",\n    agent: "claude-code",\n    columnId: "running",\n    elapsedLabel: "2m", cost: 0.08 },\n]} onMove={handle} />`,
    },
    "agent-checkpoints": {
      subtitle: "运行检查点",
      desc: "像 git 一样回退 Agent 的运行：点任意检查点选中，点「回退到此处」后后续节点变淡成为已放弃分支，并从该点长出新分支重试。",
      props: [
        ["checkpoints", "AgentCheckpoint[]", "检查点列表"],
        ["onRewind", "(id) => void", "回退回调"],
      ],
      code: `<AgentCheckpoints checkpoints={[\n  { id: "1", label: "读取需求",\n    timeLabel: "09:41" },\n  { id: "2", label: "生成代码",\n    timeLabel: "09:44" },\n]} onRewind={rewind} />`,
    },
    "agent-handoff": {
      subtitle: "任务交接",
      desc: "任务从一个 Agent 交到另一个：交接目标、已传递上下文清单、文件 chips，未传递项琥珀提示，接收方从等待 spinner 变绿对勾确认。",
      props: [
        ["from / to", "HandoffAgent", "交接双方"],
        ["goal", "string", "交接目标"],
        ["contextItems / files", "string[]", "上下文与文件"],
        ["missing", "string[]", "未传递项"],
        ["status / onAccept", "状态/回调", "接收状态"],
      ],
      code: `<AgentHandoff\n  from={{ name: "研究 Agent" }}\n  to={{ name: "编码 Agent" }}\n  goal="实现任务收件箱组件"\n  missing={["设计稿链接"]} />`,
    },
    "cost-card": {
      subtitle: "成本卡",
      desc: "这个月 Agent 花了多少：大数字滚动动画、预算进度条（超 80% 琥珀）、按模型拆分条形图、与昨日对比涨跌。点重置重播数字滚动。",
      props: [
        ["monthCost / todayCost", "number", "本月/今日花费"],
        ["budget", "number", "月预算"],
        ["yesterdayCost", "number", "昨日花费（对比）"],
        ["breakdown", "CostBreakdownItem[]", "拆分明细"],
      ],
      code: `<CostCard monthCost={86.4}\n  todayCost={4.72} budget={100}\n  yesterdayCost={3.91} />`,
    },
    "model-picker": {
      subtitle: "模型选择器",
      desc: "触发钮显示当前模型、速度标签与价格；下拉面板可搜索过滤，推荐/全部两组，键盘上下选择、Enter 确认、Esc 关闭。",
      props: [
        ["models", "ModelOption[]", "模型列表"],
        ["value", "string", "当前模型 id"],
        ["onChange", "(id) => void", "切换回调"],
      ],
      code: `<ModelPicker\n  onChange={(id) => setModel(id)} />`,
    },
    "diff-view": {
      subtitle: "代码差异",
      desc: "Agent 改了什么一眼看清：文件头带 +新增/−删除计数，行级红绿底色、双列行号，未变更上下文自动折叠可展开，每文件可折叠、可复制 diff。",
      props: [
        ["files", "DiffFile[]", "文件差异"],
        ["onCopy", "(path, diff) => void", "复制回调"],
      ],
      code: `<DiffView files={[\n  { path: "src/agent.ts",\n    additions: 6, deletions: 2,\n    lines: [{ type: "add",\n      newNo: 12, text: "..." }] },\n]} />`,
    },
    "command-menu": {
      subtitle: "命令面板",
      desc: "按 ⌘K（或点下方搜索框）唤起：模糊搜索、分组命令、键盘上下加 Enter 执行，执行后有绿色确认反馈。试试搜「新建」或「设置」。",
      props: [
        ["commands", "CommandItem[]", "命令列表"],
        ["onRun", "(id) => void", "执行回调"],
        ["open / onOpenChange", "boolean/回调", "受控开关"],
      ],
      code: `<CommandMenu\n  onRun={(id) => run(id)} />\n// 全局 ⌘K 唤起`,
    },
    "agent-queue": {
      subtitle: "任务队列",
      desc: "等待中的任务排成一列：优先级徽章、预计耗时、可拖拽排序，悬停或聚焦等待行可单行移除并触发弹簧补位（运行中槽位不可删）；点「领取下一个」看队首滑入空闲槽位。",
      props: [
        ["tasks", "QueueTask[]", "等待任务（priority/eta）"],
        ["workers", "QueueWorker[]", "执行器槽位"],
        ["paused", "boolean", "暂停队列"],
        ["onReorder / onAssign", "回调", "排序与领取"],
        ["onRemove", "(id: string) => void", "单行移除回调"],
      ],
      code: `<AgentQueue\n  onAssign={(task, worker) =>\n    dispatch(task, worker)}\n  onRemove={(id) => removeTask(id)} />`,
    },
    "agent-health-card": {
      subtitle: "Agent 健康卡",
      desc: "一个执行器靠不靠谱：成功率、平均响应、错误率三指标，近 14 次运行条形带（绿成功/红失败/琥珀重试，hover 看详情），总评色点，展开看最近错误。",
      props: [
        ["name", "string", "执行器名"],
        ["successRate / errorRate", "number", "成功率/错误率 %"],
        ["avgResponse", "string", "平均响应"],
        ["runs", "HealthRun[]", "近 N 次运行"],
        ["errors", "HealthError[]", "最近错误"],
      ],
      code: `<AgentHealthCard name="claude-code"\n  successRate={94.6}\n  avgResponse="1.8s" errorRate={3.2} />`,
    },
    "file-tree": {
      subtitle: "文件树",
      desc: "工作区文件一览：文件夹展开折叠动画、扩展名着色图标、git 状态标记（M 琥珀/A 绿/D 红）。支持键盘上下左右导航，顶部搜索过滤并高亮匹配。",
      props: [
        ["nodes", "FileNode[]", "文件树（children/git）"],
        ["searchable", "boolean", "显示搜索框"],
        ["onSelect", "(path, node) => void", "选中回调"],
      ],
      code: `<FileTree\n  onSelect={(path) => open(path)} />`,
    },
    "terminal-view": {
      subtitle: "终端视图",
      desc: "深色终端窗：命令逐字打字、输出逐行出现、ANSI 颜色、运行光标闪烁。可停止、可重播、可复制全部输出。",
      props: [
        ["title", "string", "窗口标题"],
        ["lines", "TerminalLine[]", "命令/输出脚本"],
        ["autoPlay", "boolean", "自动播放"],
        ["onStop", "() => void", "停止回调"],
      ],
      code: `<TerminalView title="mauvi — zsh"\n  lines={[\n    { type: "command",\n      text: "pnpm build" },\n    { type: "output",\n      text: "✓ built in 1.2s" },\n  ]} />`,
    },
    "streaming-text": {
      subtitle: "流式文本",
      desc: "逐词淡入加 blur 凝实的流式文本：中文逐字、英文逐词，支持 **粗体** 与 `内联代码`。速度三档可调，可暂停/继续/重播，完成有回调。",
      props: [
        ["text", "string", "文本（**粗体**/`代码`）"],
        ["speed", "number", "初始词速/秒"],
        ["autoStart", "boolean", "自动开始"],
        ["onDone", "() => void", "完成回调"],
      ],
      code: `<StreamingText speed={20}\n  text="已把 **审批流程** 改成三档，\n    完全访问只对当前对话生效。"\n  onDone={() => setDone(true)} />`,
    },
    "usage-chart": {
      subtitle: "用量图表",
      desc: "7/30 天用量柱状图：柱生长动画、hover tooltip、紫色折线叠加可开关、峰值标注、总计数字滚动。传空数组显示空状态。",
      props: [
        ["data7 / data30", "UsagePoint[]", "7/30 天数据"],
        ["unit", "string", "单位"],
        ["showLine", "boolean", "初始显示折线"],
      ],
      code: `<UsageChart unit="tokens" />`,
    },
    "settings-panel": {
      subtitle: "设置面板",
      desc: "分组设置行：开关、选择、滑杆、文本，改动即时保存指示（保存中转已保存）。可搜索过滤设置，危险区红色边框加确认弹窗。",
      props: [
        ["groups", "SettingGroup[]", "设置分组"],
        ["onChange", "(id, value) => void", "改动回调"],
        ["onDanger", "(action) => void", "危险操作回调"],
      ],
      code: `<SettingsPanel\n  onChange={(id, v) => save(id, v)} />`,
    },
    "empty-state": {
      subtitle: "空状态",
      desc: "三种空状态：无任务、无结果、出错。原创 SVG 几何线稿逐笔描边入场，标题加说明加行动按钮。点上方小钮切换形态。",
      props: [
        ["variant", '"no-tasks"|"no-results"|"error"', "形态"],
        ["title / desc", "string", "标题与说明"],
        ["actionLabel", "string", "按钮文案，空隐藏"],
        ["showSwitcher", "boolean", "显示形态切换钮"],
        ["onAction", "() => void", "按钮回调"],
      ],
      code: `<EmptyState variant="no-tasks"\n  onAction={() => newTask()} />`,
    },
  },
  demos: {
    toolCall: {
      userPrompt: "帮我跑一遍快速回归，顺便把审批卡片的折叠动画修了",
      groupLabel: "运行了 3 个工具",
      readSummary: "读取 DESIGN.md",
      editSummary: "修改 web/src/App.tsx",
      editError: "未找到匹配文本：文件已被其他执行器修改，请重新读取后再编辑。",
    },
    decisionInbox: {
      emptyText: "没有待决事项，Agent 可以继续了",
      items: [
        {
          id: "d1",
          title: "允许运行这条 shell 命令？",
          detail: "pnpm build && electron-builder --mac",
          risk: "medium",
          actions: ["批准", "拒绝"],
        },
        {
          id: "d2",
          title: "子 Agent 请求写入工作区外文件",
          detail: "~/.config/mauvi/config.json",
          risk: "high",
          actions: ["批准", "拒绝"],
        },
        {
          id: "d3",
          title: "把这次运行的摘要发到飞书？",
          detail: "3 个文件变更，测试全部通过",
          risk: "low",
          actions: ["发送", "不发"],
        },
      ],
    },
    thinkingLoader: {
      phases: ["正在思考", "读取上下文", "规划下一步", "调用工具"],
      doneText: "已生成回复",
      markDone: "标记完成",
      backToThinking: "回到思考中",
    },
    messageActions: {
      userPrompt: "审批权限三档是怎么分的？",
      replies: [
        "已把 Mauvi 的审批流程改成三档：只读、帮我批准、完全访问。完全访问只对当前对话生效，重启即失效。",
        "换个说法：三档权限里只有「完全访问」能碰工作区外的文件，而且必须你在本机确认，授权不落库、不跨对话。",
        "再简洁版：只读看、批准批、完全访问全放行——最后一档重启就收回。",
      ],
      feedbackOptions: ["内容不准确", "太啰嗦", "答非所问", "格式乱"],
    },
    codeBlock: {
      tsCode: `// Mauvi 执行器调度\nconst worker = await spawnWorker("claude-code");\nconst result = await worker.run({\n  task: "修复审批卡片的折叠动画",\n  permission: "approve",\n  timeoutMs: 120000,\n});\nif (result.ok) notify("任务完成");`,
    },
    activityLog: {
      task: "给 Mauvi 加审批收件箱",
      entries: [
        { id: "a1", kind: "read", group: "Plan", agent: "Builder", action: "read the brief in", chip: "DESIGN.md", time: "9:41 AM" },
        { id: "a2", kind: "tool", agent: "Builder", action: "handed testing to a sub-agent", time: "9:42 AM" },
        { id: "a3", kind: "tool", group: "Build", agent: "测试", action: "ran", chip: "pnpm test:fast", lane: "测试", time: "9:42 AM" },
        { id: "a4", kind: "edit", agent: "Builder", action: "created", chip: "DecisionInbox.tsx", after: "+186 −0", time: "9:44 AM" },
        { id: "a5", kind: "message", agent: "Builder", action: "reported back", quote: "审批收件箱已接好，手风琴逐项展开，答完折叠消失。", time: "9:45 AM" },
        { id: "a6", kind: "ask", agent: "Builder", action: "asks: 可以推送到 GitHub 吗？", chip: "git push", time: "9:45 AM" },
        { id: "a7", kind: "done", agent: "Builder", action: "merged it into", chip: "PR #12", merges: ["测试"], time: "9:46 AM" },
      ],
    },
    segmented: {
      permHeading: "对话权限 · pills（单项可禁用）",
      unlockFull: "解锁「完全访问」",
      lockFull: "禁用「完全访问」",
      permAria: "对话权限",
      permOptions: (fullLocked) => [
        { value: "readonly", label: "只读" },
        { value: "approve", label: "帮我批准" },
        { value: "full", label: "完全访问", disabled: fullLocked },
      ],
      rangeHeading: "统计范围 · track（拖动与方向键跳过禁用项）",
      rangeAria: "统计范围",
      rangeOptions: [
        { value: "day", label: "今天" },
        { value: "week", label: "本周" },
        { value: "quarter", label: "本季", disabled: true },
        { value: "month", label: "本月" },
      ],
      viewHeading: "视图 · underline",
      viewAria: "视图",
      viewOptions: [
        { value: "runs", label: "运行", badge: 3 },
        { value: "approvals", label: "审批", badge: 1 },
        { value: "audit", label: "审计", badge: 0, disabled: true },
        { value: "logs", label: "日志" },
      ],
    },
    notifications: {
      items: [
        {
          id: "n1",
          badge: "额度到账",
          title: "OpenHands 额度到账",
          detail: "Available Credits $100.00，可以去查看 LLM Key 并接入 Mauvi 了。",
          kind: "success",
          actionLabel: "查看 LLM Key",
        },
        {
          id: "n2",
          badge: "等待审批",
          title: "子 Agent 等待审批",
          detail: "shell: pnpm build 已挂起 2 分钟，需要你点头才能继续。",
          kind: "warning",
          actionLabel: "去审批",
        },
        {
          id: "n3",
          badge: "每日文章",
          title: "每日文章已发送",
          detail: "《99% 可靠，为什么还不够》已送达你的邮箱。",
          kind: "info",
          actionLabel: "打开邮箱",
        },
      ],
    },
    approvalCard: {
      highAgent: "Builder",
      highTitle: "推送到 GitHub 远程仓库",
      lowAgent: "测试",
      lowTitle: "读取项目配置文件",
    },
    agentInbox: {
      title: "后台任务",
      tasks: [
        {
          id: "t1",
          title: "修复审批卡片折叠动画",
          executor: "claude-code",
          status: "running",
          timeLabel: "2 分钟前",
          steps: ["读取 DESIGN.md", "修改 DecisionInbox.tsx", "运行 pnpm test:fast"],
        },
        {
          id: "t2",
          title: "推送 mauvi-ui 到 GitHub",
          executor: "codex",
          status: "waiting",
          timeLabel: "5 分钟前",
          steps: ["构建通过", "等待批准 git push"],
        },
        {
          id: "t3",
          title: "生成每日认知文章",
          executor: "Mauvi Worker",
          status: "done",
          timeLabel: "1 小时前",
          steps: ["检索来源", "写作完成", "已发送邮箱"],
        },
        {
          id: "t4",
          title: "打包 macOS 桌面端",
          executor: "electron-builder",
          status: "failed",
          timeLabel: "3 小时前",
          steps: ["vite build 成功", "签名失败：证书过期"],
        },
      ],
    },
    agentTree: {
      root: {
        id: "root",
        name: "Builder",
        status: "running",
        action: "编排中：汇总子 Agent 结果",
        elapsedLabel: "4m 12s",
        cost: 0.42,
        children: [
          { id: "c1", name: "测试", status: "done", action: "pnpm test:fast 全部通过", elapsedLabel: "1m 03s", cost: 0.08 },
          {
            id: "c2",
            name: "文档",
            status: "running",
            action: "更新 README 组件清单",
            elapsedLabel: "38s",
            cost: 0.05,
            children: [
              { id: "c21", name: "校对", status: "waiting", action: "等待文档初稿", elapsedLabel: "—", cost: 0.01 },
            ],
          },
          { id: "c3", name: "部署", status: "idle", action: "等待批准后推送", elapsedLabel: "—", cost: 0 },
        ],
      },
    },
    traceWaterfall: {
      spans: [
        { id: "s1", label: "claude · 规划", type: "llm", startMs: 0, durationMs: 3300, tokens: 8200, cost: 0.11 },
        { id: "s2", parentId: "s1", label: "read_file ×6", type: "tool", startMs: 2100, durationMs: 1100, cost: 0 },
        { id: "s3", label: "子 Agent · 构建验证", type: "agent", startMs: 3300, durationMs: 63000, tokens: 45200, cost: 0.08 },
        { id: "s4", parentId: "s3", label: "claude · 生成代码", type: "llm", startMs: 4200, durationMs: 20300, tokens: 32100, cost: 0.24 },
        { id: "s4a", parentId: "s4", label: "edit_file · Waterfall", type: "tool", startMs: 14500, durationMs: 2200, cost: 0 },
        { id: "s4b", parentId: "s4", label: "edit_file · Composer", type: "tool", startMs: 19200, durationMs: 2600, cost: 0 },
        { id: "s5", parentId: "s3", label: "shell · pnpm build", type: "tool", startMs: 24500, durationMs: 6400, cost: 0 },
        { id: "s6", parentId: "s3", label: "shell · pnpm test", type: "tool", startMs: 30900, durationMs: 34800, cost: 0 },
        { id: "s7", label: "claude · 汇总", type: "llm", startMs: 66300, durationMs: 3100, tokens: 5600, cost: 0.07 },
      ],
    },
    agentPlan: {
      title: "给 Mauvi 加任务收件箱",
      steps: [
        { id: "p1", title: "读取 DESIGN.md 与现有组件", status: "done", elapsedLabel: "32s" },
        { id: "p2", title: "实现 AgentInbox 组件", status: "done", elapsedLabel: "2m 10s" },
        { id: "p3", title: "接入展示页并截图验收", status: "running", elapsedLabel: "48s" },
        { id: "p4", title: "跑完整测试", status: "failed", elapsedLabel: "1m 02s" },
        { id: "p5", title: "推送 GitHub 并部署", status: "todo" },
      ],
    },
    chatComposer: {
      models: [
        { id: "mauvi-pro", name: "Mauvi Pro", tag: "快速" },
        { id: "mauvi-max", name: "Mauvi Max", tag: "深度" },
        { id: "mauvi-lite", name: "Mauvi Lite", tag: "轻量" },
      ],
      placeholder: "让 Mauvi 做点什么？试试点 MCP 或麦克风按钮…",
      voiceSample: "用 GitHub MCP 列出最近打开的 issue 并按优先级汇总",
      noteIdle: "支持麦克风录音切换与 MCP 服务面板开关",
      noteRecording: "录音中…再次点击麦克风结束并填入示例转写文本",
      noteRecorded: "已停止录音（onVoiceInput(false)），已填入示例语音文本",
      noteMcpToggled: (name, enabled) => `MCP 服务「${name}」已${enabled ? "启用" : "关闭"}`,
      noteSent: (modelId, mcpCount, preview) =>
        `已发送至 ${modelId}（携带 ${mcpCount} 个启用 MCP 服务）：「${preview}」`,
      noteStopped: "已停止生成",
    },
    aiAnswer: {
      text: "Mauvi 的审批分三档：只读、帮我批准、完全访问[1]。完全访问能读写工作区外文件，但只对当前对话生效，重启或换设备即失效[2]。子 Agent 和无人值守调度永远走隔离规则，不受这档影响。",
      sources: [
        { title: "Mauvi 权限设计说明", domain: "mauvi.local" },
        { title: "AGENTS.md 契约章节", domain: "github.com" },
      ],
    },
    autonomyDial: {
      title: "自主程度",
      actions: [
        { id: "read", label: "读取文件", autoFrom: 2 },
        { id: "search", label: "搜索代码", autoFrom: 2 },
        { id: "edit", label: "编辑文件", autoFrom: 1 },
        { id: "test", label: "运行测试", autoFrom: 1 },
        { id: "shell", label: "执行 Shell", autoFrom: 0 },
        { id: "push", label: "git push", autoFrom: 0 },
        { id: "delete", label: "删除文件", autoFrom: 0, locked: true },
        { id: "pay", label: "付款", autoFrom: 0, locked: true },
      ],
    },
    contextUsage: {
      title: "上下文用量",
      segments: [
        { id: "system", label: "系统提示", tokens: 18000 },
        { id: "memory", label: "记忆", tokens: 12000 },
        { id: "files", label: "文件", tokens: 46000 },
        { id: "conversation", label: "对话", tokens: 62000 },
        { id: "tools", label: "工具结果", tokens: 38000 },
      ],
    },
    agentBoard: {
      columns: [
        { id: "queued", label: "排队" },
        { id: "running", label: "运行中" },
        { id: "approval", label: "待审批" },
        { id: "done", label: "已完成" },
      ],
      cards: [
        { id: "c1", title: "梳理 Mauvi 路由结构", agent: "研究 Agent", columnId: "queued", elapsedLabel: "—", cost: 0 },
        { id: "c2", title: "为组件库补暗色主题", agent: "设计 Agent", columnId: "queued", elapsedLabel: "—", cost: 0, priority: "low" },
        { id: "c3", title: "实现 AgentBoard 拖拽", agent: "编码 Agent", columnId: "running", elapsedLabel: "6m 12s", cost: 0.42, priority: "high" },
        { id: "c4", title: "跑全量类型检查", agent: "测试 Agent", columnId: "running", elapsedLabel: "1m 48s", cost: 0.08 },
        { id: "c5", title: "推送 mauvi-ui 到 GitHub", agent: "编码 Agent", columnId: "approval", elapsedLabel: "12m 03s", cost: 0.67, priority: "high" },
        { id: "c6", title: "删除旧版构建产物", agent: "运维 Agent", columnId: "approval", elapsedLabel: "3m 20s", cost: 0.11 },
        { id: "c7", title: "生成组件落地展示页", agent: "设计 Agent", columnId: "done", elapsedLabel: "18m 41s", cost: 1.24 },
        { id: "c8", title: "修复 AutonomyDial 键盘导航", agent: "编码 Agent", columnId: "done", elapsedLabel: "9m 07s", cost: 0.53 },
      ],
    },
    agentCheckpoints: {
      title: "检查点",
      checkpoints: [
        { id: "start", label: "开始", timeLabel: "09:41", detail: "接收任务：为 Mauvi 新增四个 Agent 组件" },
        { id: "read", label: "读取需求", timeLabel: "09:42", detail: "已读 shared.ts、icons.tsx 与现有组件风格" },
        { id: "code", label: "生成代码", timeLabel: "09:47", detail: "四个组件文件已写入 src/components/" },
        { id: "test", label: "测试通过", timeLabel: "09:49", detail: "tsc --noEmit 无类型错误" },
        { id: "deploy", label: "部署", timeLabel: "09:52", detail: "已发布到展示页，等待确认" },
      ],
    },
    agentHandoff: {
      from: { name: "研究 Agent", role: "调研与规划", color: "var(--mui-purple)" },
      to: { name: "编码 Agent", role: "实现与测试", color: "var(--mui-blue)" },
      goal: "按调研结论实现四个新组件，并保证类型检查通过后交付展示页。",
      contextItems: [
        "已确认组件风格：白卡发丝边、状态色走 token",
        "目标目录 src/components/，不改 App.tsx 与 index.ts",
        "文案使用中文，交互需有入场与状态动画",
      ],
      files: ["ContextUsage.tsx", "AgentBoard.tsx", "AgentCheckpoints.tsx", "AgentHandoff.tsx"],
      missing: ["调研阶段的原始对话记录", "用户对配色的口头偏好"],
    },
    costCard: {
      breakdown: [
        { label: "Claude Sonnet", cost: 48.2 },
        { label: "Codex", cost: 24.6 },
        { label: "Gemini Flash", cost: 9.85 },
        { label: "本地模型", cost: 3.75 },
      ],
    },
    modelPicker: {
      activeLabel: "当前执行器模型",
      models: [
        { id: "claude-sonnet", name: "Claude Sonnet", desc: "编码与日常任务的主力，速度与质量均衡", speed: "均衡", price: "$3 / 1M", recommended: true },
        { id: "claude-opus", name: "Claude Opus", desc: "复杂推理与大型重构，质量上限最高", speed: "最强", price: "$15 / 1M", recommended: true },
        { id: "gpt-5", name: "GPT-5", desc: "通用能力强，工具调用稳定", speed: "均衡", price: "$1.25 / 1M" },
        { id: "gemini-flash", name: "Gemini Flash", desc: "响应极快，适合批量与轻量任务", speed: "快速", price: "$0.30 / 1M" },
        { id: "deepseek", name: "DeepSeek", desc: "性价比高，中文理解出色", speed: "快速", price: "$0.27 / 1M" },
        { id: "qwen-local", name: "Qwen 本地", desc: "本地运行，数据不出机器，零边际成本", speed: "快速", price: "免费" },
      ],
    },
    commandMenu: {
      commands: [
        { id: "new-task", label: "新建任务", group: "任务", shortcut: "⌘ N", iconKind: "pencil", keywords: ["create", "xinjian", "renwu"] },
        { id: "run-tests", label: "运行测试", group: "任务", shortcut: "⌘ T", iconKind: "terminal", keywords: ["test", "ceshi"] },
        { id: "retry-task", label: "重试上一个任务", group: "任务", shortcut: "⌘ R", iconKind: "refresh", keywords: ["retry", "chongshi"] },
        { id: "search-files", label: "搜索文件", group: "导航", shortcut: "⌘ P", iconKind: "search", keywords: ["file", "sousuo", "wenjian"] },
        { id: "open-workspace", label: "打开工作区", group: "导航", shortcut: "⌘ O", iconKind: "file", keywords: ["workspace", "gongzuoqu"] },
        { id: "goto-history", label: "查看任务历史", group: "导航", shortcut: "⌘ H", iconKind: "refresh", keywords: ["history", "lishi"] },
        { id: "switch-model", label: "切换模型", group: "设置", shortcut: "⌘ M", iconKind: "wrench", keywords: ["model", "moxing"] },
        { id: "autonomy", label: "调整自主程度", group: "设置", shortcut: "⌘ ,", iconKind: "wrench", keywords: ["autonomy", "zizhu", "shezhi"] },
        { id: "open-settings", label: "打开设置", group: "设置", shortcut: "⌘ ⇧ ,", iconKind: "wrench", keywords: ["settings", "shezhi"] },
      ],
    },
    agentQueue: {
      title: "任务队列",
      tasks: [
        { id: "q1", title: "修复 Mauvi 终端输出乱码", priority: "high", eta: "约 4 分钟", agent: "Codex" },
        { id: "q2", title: "为组件库补 TerminalView 演示", priority: "normal", eta: "约 6 分钟", agent: "Claude" },
        { id: "q3", title: "整理昨晚的会话摘要并归档", priority: "normal", eta: "约 2 分钟" },
        { id: "q4", title: "检查 OpenHands 额度是否到账", priority: "low", eta: "约 1 分钟", agent: "Gemini" },
        { id: "q5", title: "给 mauvi-ui 写发布说明草稿", priority: "low", eta: "约 5 分钟" },
      ],
      workers: [
        { id: "w1", name: "Claude", status: "busy", currentTask: "重构 AgentInbox 筛选逻辑" },
        { id: "w2", name: "Codex", status: "busy", currentTask: "跑 mauvi-ui 类型检查" },
        { id: "w3", name: "Gemini", status: "idle" },
      ],
      removedNote: (id) => `已移除队列项（onRemove("${id}")），运行中执行槽位不受影响`,
    },
    agentHealthCard: {
      runs: [
        { status: "success", label: "09:02", detail: "整理会话摘要 · 1.6s" },
        { status: "success", label: "09:14", detail: "补组件演示数据 · 2.1s" },
        { status: "success", label: "09:31", detail: "类型检查通过 · 0.9s" },
        { status: "retry", label: "09:47", detail: "网络抖动，重试后成功" },
        { status: "success", label: "10:05", detail: "更新展示页 · 1.8s" },
        { status: "success", label: "10:22", detail: "回复额度查询 · 1.2s" },
        { status: "failed", label: "10:40", detail: "GitHub 接口超时（30s）" },
        { status: "success", label: "11:03", detail: "生成每日文章 · 3.4s" },
        { status: "success", label: "11:19", detail: "修复终端乱码 · 2.6s" },
        { status: "success", label: "11:36", detail: "同步组件库索引 · 1.1s" },
        { status: "retry", label: "12:02", detail: "限流 429，退避重试成功" },
        { status: "success", label: "12:18", detail: "审查 PR #12 · 2.9s" },
        { status: "success", label: "12:41", detail: "部署 gh-pages · 1.7s" },
        { status: "success", label: "13:05", detail: "回答作息提醒 · 0.8s" },
      ],
      errors: [
        { title: "GitHub 接口超时：GET /repos/JZDKG/mauvi-ui", time: "10:40" },
        { title: "模型限流 429，已自动退避重试", time: "12:02" },
        { title: "终端子进程退出码 1（tsc 类型错误）", time: "昨天 22:17" },
      ],
    },
    fileTree: {
      title: "工作区",
    },
    terminalView: {
      title: "mauvi — zsh",
      lines: [
        { type: "command", text: "cd ~/workspace/mauvi-ui && npx tsc --noEmit" },
        { type: "output", text: `${ESC}[32m✓${ESC}[0m 类型检查通过，0 个错误` },
        { type: "command", text: "pnpm build" },
        { type: "output", text: `${ESC}[36mvite v6.0.7${ESC}[0m building for production…` },
        { type: "output", text: `${ESC}[33m⚠${ESC}[0m chunk 大小超过 500 kB，建议代码分割` },
        { type: "output", text: "dist/assets/index.js  412.38 kB │ gzip: 128.04 kB" },
        { type: "output", text: `${ESC}[32m✓ built in 2.41s${ESC}[0m` },
        { type: "command", text: "git push origin main" },
        { type: "output", text: `${ESC}[34m→${ESC}[0m 已推送到 JZDKG/mauvi-ui（main）` },
        { type: "output", text: `${ESC}[31m✗${ESC}[0m 展示页部署等待 gh-pages 更新…` },
      ],
    },
    streamingText: {
      text: "Mauvi 已完成这轮巡检：**3 个执行器全部在线**，队列里没有积压任务。刚才那次构建失败源于 `pnpm-lock.yaml` 与 `package.json` 不一致，重新 install 后已恢复，**无需你手动处理**。",
    },
    settingsPanel: {
      groups: [
        {
          title: "通用",
          items: [
            { id: "workspace-name", label: "工作区名称", desc: "显示在 Mauvi 侧边栏与通知中", type: "text", value: "我的工作区" },
            { id: "language", label: "界面语言", type: "select", value: "简体中文", options: ["简体中文", "English", "日本語"] },
            { id: "launch-at-login", label: "开机自启", desc: "登录系统后自动在后台启动 Mauvi", type: "switch", value: true },
          ],
        },
        {
          title: "模型与执行",
          items: [
            { id: "default-model", label: "默认模型", desc: "新任务未指定模型时使用", type: "select", value: "Claude Sonnet", options: ["Claude Sonnet", "Codex", "Gemini Flash", "本地模型"] },
            { id: "concurrency", label: "并发任务数", desc: "同时运行的执行器上限", type: "slider", value: 3, min: 1, max: 8, step: 1, unit: "个" },
            { id: "temperature", label: "采样温度", desc: "越高回答越发散，越低越稳定", type: "slider", value: 0.7, min: 0, max: 1, step: 0.1 },
            { id: "auto-approve", label: "自动批准低风险命令", desc: "只读命令免确认，写操作仍需审批", type: "switch", value: false },
          ],
        },
        {
          title: "通知",
          items: [
            { id: "task-done-notify", label: "任务完成通知", type: "switch", value: true },
            { id: "daily-digest", label: "每日摘要", desc: "汇总当日任务与用量发送到邮箱", type: "select", value: "每天 08:00", options: ["关闭", "每天 08:00", "每天 21:00"] },
          ],
        },
      ],
    },
    emptyState: {
      switcherAria: "空状态形态",
      switcherOptions: [
        { value: "no-tasks", label: "无任务" },
        { value: "no-results", label: "无结果" },
        { value: "error", label: "出错" },
      ],
      variants: {
        "no-tasks": {
          title: "暂无任务",
          desc: "Mauvi 的队列是空的。派一个任务过来，执行器马上开工。",
          action: "新建任务",
        },
        "no-results": {
          title: "没有找到结果",
          desc: "换个关键词，或放宽筛选条件再试一次。",
          action: "清空筛选",
        },
        error: {
          title: "出了点问题",
          desc: "与执行器的连接中断了，你的数据没有丢失。",
          action: "重新连接",
        },
      },
    },
  },
  componentLabels: zhComponentLabels,
  footer: {
    license: "Mauvi UI · MIT License · © 2026 JZDKG",
    note: "灵感来自 affectUI 的 Agent 界面探索；本库为原创实现，视觉语言独立设计。",
  },
};

export const messages: Record<Locale, ShowcaseMessages> = { en, zh };
