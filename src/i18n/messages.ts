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
  AttachmentTrayLabels,
  AttachmentItem,
  EffortSliderLabels,
  EffortLevel,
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
  BrowserPreviewLabels,
  BrowserPreviewStep,
  ArtifactPreviewLabels,
  ArtifactVersion,
  AgentMemoryLabels,
  MemoryItem,
  ScheduleCardLabels,
  ScheduleRunRecord,
  VoiceWaveformLabels,
  CitationSourcesLabels,
  CitationSegment,
  CitationSourceItem,
  SandboxCardLabels,
  SandboxFileChange,
  PromptEditorLabels,
  PromptVariable,
  PromptVersion,
  QuestionWizardLabels,
  WizardQuestion,
  PlanWorkbenchLabels,
  WorkItem,
  VerificationReportLabels,
  VerificationCheck,
  DiffAnnotationLabels,
  DiffAnnotationFile,
  DiffAnnotationNote,
  BriefingDigestLabels,
  BriefingItem,
  BriefingQuota,
  BriefingProposal,
  SessionSidebarLabels,
  SessionItem,
  SessionGroupBy,
  ExecutorCardLabels,
  ExecutorInfo,
  ExecutorSelfTestResult,
  McpServerCardLabels,
  McpServerInfo,
  AgentMetroMapLabels,
  MetroLine,
  WebSearchTrailLabels,
  SearchTrailQuery,
} from "../index";

export type Locale = "en" | "zh";

/** Tiny inline SVG used as demo screenshot evidence (no network, original artwork). */
function demoShot(title: string, tone: "ok" | "bad"): string {
  const bg = tone === "ok" ? "#e7f6ec" : "#fef2f2";
  const fg = tone === "ok" ? "#16a34a" : "#dc2626";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">` +
    `<rect width="320" height="200" fill="${bg}"/><rect x="16" y="16" width="288" height="22" rx="6" fill="#ffffff"/>` +
    `<rect x="16" y="52" width="130" height="132" rx="8" fill="#ffffff"/><rect x="158" y="52" width="146" height="60" rx="8" fill="#ffffff"/>` +
    `<rect x="158" y="124" width="146" height="60" rx="8" fill="${fg}" opacity=".18"/>` +
    `<text x="24" y="32" font-family="sans-serif" font-size="11" fill="#525252">${title}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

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
  | "session-grants"
  | "interrupted-panel"
  | "agent-inbox"
  | "agent-tree"
  | "trace-waterfall"
  | "agent-plan"
  | "workspace-picker"
  | "markdown-message"
  | "table-block"
  | "chat-composer"
  | "ai-answer"
  | "autonomy-dial"
  | "context-compaction"
  | "context-usage"
  | "agent-board"
  | "agent-checkpoints"
  | "agent-handoff"
  | "cost-card"
  | "model-picker"
  | "diff-view"
  | "command-menu"
  | "reasoning-summary"
  | "evidence-feedback"
  | "rework-comparison"
  | "artifact-card"
  | "delivery-pdf-preview"
  | "ticket-result-panel"
  | "retry-task-form"
  | "research-task-settings"
  | "plan-changes"
  | "plan-dock-tray"
  | "plan-draft-editor"
  | "plan-input-context"
  | "plan-exploration"
  | "thread-transcript"
  | "agent-steering"
  | "agent-queue"
  | "agent-health-card"
  | "file-tree"
  | "terminal-view"
  | "streaming-text"
  | "usage-chart"
  | "settings-panel"
  | "empty-state"
  | "browser-preview"
  | "artifact-preview"
  | "agent-memory"
  | "schedule-card"
  | "voice-waveform"
  | "citation-sources"
  | "sandbox-card"
  | "prompt-editor"
  | "question-wizard"
  | "plan-workbench"
  | "verification-report"
  | "diff-annotation"
  | "briefing-digest"
  | "session-sidebar"
  | "executor-card"
  | "mcp-server-card"
  | "agent-metro-map"
  | "web-search-trail"
  | "attachment-tray"
  | "effort-slider";

export interface SectionCopy {
  subtitle: string;
  desc: string;
  keywords?: string;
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
  browserPreview: BrowserPreviewLabels;
  artifactPreview: ArtifactPreviewLabels;
  agentMemory: AgentMemoryLabels;
  scheduleCard: ScheduleCardLabels;
  voiceWaveform: VoiceWaveformLabels;
  citationSources: CitationSourcesLabels;
  sandboxCard: SandboxCardLabels;
  promptEditor: PromptEditorLabels;
  questionWizard: QuestionWizardLabels;
  planWorkbench: PlanWorkbenchLabels;
  verificationReport: VerificationReportLabels;
  diffAnnotation: DiffAnnotationLabels;
  briefingDigest: BriefingDigestLabels;
  sessionSidebar: SessionSidebarLabels;
  executorCard: ExecutorCardLabels;
  mcpServerCard: McpServerCardLabels;
  agentMetroMap: AgentMetroMapLabels;
  webSearchTrail: WebSearchTrailLabels;
  attachmentTray: AttachmentTrayLabels;
  effortSlider: EffortSliderLabels;
}

export interface ShowcaseMessages {
  meta: {
    htmlLang: string;
    title: string;
    description: string;
  };
  topbar: {
    search: string;
    close: string;
    noResults: string;
    navAriaLabel: string;
    langAriaLabel: string;
    themeToggleAria: string;
    light: string;
    dark: string;
    github: string;
  };
  navGroups: NavGroup[];
  hero: {
    title: string;
    subtitle: string;
    tryDemo: string;
  };
  sectionUi: {
    source: string;
    install: string;
    installTitle: (name: string) => string;
    installHint: string;
    manual: string;
    motion: string;
    copy: string;
    copied: string;
    copyFailed: string;
    usage: string;
    props: string;
    demo: string;
    exampleHint: string;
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
      retryLabel: string;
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
      quota: { used: number; limit: number; label: string; resetsInMinutes: number };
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
    browserPreview: {
      url: string;
      title: string;
      steps: BrowserPreviewStep[];
    };
    artifactPreview: {
      title: string;
      versions: ArtifactVersion[];
    };
    agentMemory: {
      title: string;
      items: MemoryItem[];
    };
    scheduleCard: {
      name: string;
      cron: string;
      description: string;
      timezone: string;
      agent: string;
      recentRuns: ScheduleRunRecord[];
    };
    voiceWaveform: {
      transcript: string;
    };
    citationSources: {
      segments: CitationSegment[];
      sources: CitationSourceItem[];
    };
    sandboxCard: {
      name: string;
      image: string;
      memoryDetail: string;
      files: SandboxFileChange[];
      logs: string[];
    };
    promptEditor: {
      title: string;
      defaultValue: string;
      variables: PromptVariable[];
      versions: PromptVersion[];
    };
    questionWizard: {
      title: string;
      questions: WizardQuestion[];
    };
    planWorkbench: {
      items: WorkItem[];
      advance: string;
      advanceHint: string;
      reset: string;
      flakyNote: string;
    };
    verificationReport: {
      checks: VerificationCheck[];
      rerunNote: string;
      reset: string;
    };
    diffAnnotation: {
      files: DiffAnnotationFile[];
      annotations: DiffAnnotationNote[];
      hint: string;
      submittedNote: string;
    };
    briefingDigest: {
      items: BriefingItem[];
      extraItem: BriefingItem;
      quota: BriefingQuota;
      quietHours: string;
      proposals: BriefingProposal[];
      simulateInterrupt: string;
      hint: string;
      openedNote: (title: string) => string;
      confirmedNote: (text: string) => string;
      dismissedNote: (text: string) => string;
    };
    sessionSidebar: {
      sessions: SessionItem[];
      groupByAria: string;
      groupByOptions: { value: SessionGroupBy; label: string }[];
      frameEyebrow: string;
      onlineChip: string;
      offlineChip: string;
      attentionCallout: string;
      readyCallout: string;
      emptySelection: string;
      statusIdle: string;
      statusSelected: (title: string) => string;
      statusRenamed: (title: string) => string;
      statusArchived: (title: string) => string;
      statusDeleted: (title: string) => string;
    };
    executorCard: {
      switcherAria: string;
      presets: ExecutorInfo[];
      probedReady: (label: string) => ExecutorInfo;
      selfTestPass: (label: string, model?: string) => ExecutorSelfTestResult;
      selfTestFail: (label: string, reason?: string) => ExecutorSelfTestResult;
      hint: string;
      noteToggled: (label: string, enabled: boolean) => string;
      noteProbed: (label: string) => string;
      noteTested: (label: string, ok: boolean) => string;
    };
    mcpServerCard: {
      switcherAria: string;
      servers: McpServerInfo[];
      hint: string;
      testOkDetail: (name: string, transport: string, count: number) => string;
      testErrDetail: (name: string) => string;
      noteTrust: (name: string, trust: string) => string;
      noteSecret: (name: string, secretName: string) => string;
      noteTested: (name: string, ok: boolean) => string;
    };
    agentMetroMap: {
      lines: MetroLine[];
    };
    webSearchTrail: {
      queries: SearchTrailQuery[];
    };
    attachmentTray: {
      attachments: AttachmentItem[];
    };
    effortSlider: {
      levels: EffortLevel[];
    };
  };
  componentLabels: ShowcaseComponentLabels;
  footer: {
    license: string;
    note: string;
    visitors: string;
    privacy: string;
  };
}

const ESC = "\x1b";

const en: ShowcaseMessages = {
  meta: {
    htmlLang: "en",
    title: "Mauvi UI — Open-source React components for AI agent interfaces",
    description:
      "73 open-source React components for AI agent interfaces: tool calls, human-in-the-loop approvals, execution traces, activity logs, and multi-agent workflows. MIT licensed.",
  },
  topbar: {
    navAriaLabel: "Component sections",
    search: "Find a component",
    close: "Close",
    noResults: "No matching components",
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
        { id: "session-grants", label: "Session grants" },
        { id: "interrupted-panel", label: "Interrupted task" },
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
        { id: "context-compaction", label: "Compaction" },
        { id: "cost-card", label: "Cost" },
        { id: "reasoning-summary", label: "Reasoning" },
        { id: "evidence-feedback", label: "Evidence feedback" },
        { id: "rework-comparison", label: "Rework comparison" },
        { id: "artifact-card", label: "Delivered File" },
        { id: "delivery-pdf-preview", label: "PDF Reader" },
        { id: "ticket-result-panel", label: "Task Result" },
        { id: "retry-task-form", label: "Retry Task" },
        { id: "research-task-settings", label: "Research Task" },
        { id: "plan-changes", label: "Plan Changes" },
        { id: "plan-dock-tray", label: "Plan Dock" },
        { id: "plan-draft-editor", label: "Plan Draft" },
        { id: "plan-input-context", label: "Plan Inputs" },
        { id: "plan-exploration", label: "Plan Exploration" },
        { id: "thread-transcript", label: "Thread Transcript" },
        { id: "agent-steering", label: "Steering" },
        { id: "agent-queue", label: "Queue" },
        { id: "agent-health-card", label: "Health" },
        { id: "usage-chart", label: "Usage" },
        { id: "browser-preview", label: "Browser" },
        { id: "artifact-preview", label: "Artifact" },
        { id: "agent-memory", label: "Memory" },
        { id: "schedule-card", label: "Schedule" },
        { id: "sandbox-card", label: "Sandbox" },
        { id: "verification-report", label: "Verification" },
        { id: "briefing-digest", label: "Briefing" },
        { id: "executor-card", label: "Executor" },
        { id: "mcp-server-card", label: "MCP Server" },
        { id: "agent-metro-map", label: "Metro Map" },
        { id: "web-search-trail", label: "Search Trail" },
      ],
    },
    {
      id: "chat",
      label: "Chat",
      items: [
        { id: "thinking-loader", label: "Thinking" },
        { id: "ai-answer", label: "AI Answer" },
        { id: "message-actions", label: "Actions" },
        { id: "workspace-picker", label: "Workspace" },
        { id: "markdown-message", label: "Markdown" },
        { id: "table-block", label: "Data table" },
        { id: "chat-composer", label: "Composer" },
        { id: "model-picker", label: "Model Picker" },
        { id: "command-menu", label: "Command Menu" },
        { id: "streaming-text", label: "Streaming" },
        { id: "voice-waveform", label: "Voice" },
        { id: "citation-sources", label: "Citations" },
        { id: "prompt-editor", label: "Prompt Editor" },
        { id: "question-wizard", label: "Question Wizard" },
        { id: "plan-workbench", label: "Plan Workbench" },
        { id: "session-sidebar", label: "Sessions" },
        { id: "attachment-tray", label: "Attachments" },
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
        { id: "effort-slider", label: "Effort" },
        { id: "diff-annotation", label: "Diff Notes" },
      ],
    },
  ],
  hero: {
    title: "React components for AI agents",
    subtitle: "73 open-source components — npm, shadcn registry, or copy the source.",
    tryDemo: "Try a tool call",
  },
  sectionUi: {
    source: "Source",
    install: "Install",
    installTitle: (name) => `Install ${name}`,
    installHint: "Run this command in a React 19 project to add the files and dependencies.",
    manual: "For manual setup, copy these files into components/mauvi-ui/.",
    motion: "For manual setup, also run npm install motion.",
    copy: "Copy command",
    copied: "Copied",
    copyFailed: "Clipboard unavailable. Copy the command above manually.",
    usage: "Usage",
    props: "Props",
    demo: "Interactive demo",
    exampleHint: "Adjust the import path and supply your own data and callbacks.",
    resetDemo: "Reset demo",
    propCol: "Prop",
    typeCol: "Type",
    descCol: "Description",
    usageFilename: (name) => `${name} usage`,
  },
  sections: {
    "tool-call-card": {
      subtitle: "Tool invocation & group",
      keywords: "error failure retry",
      desc: "Inspect arguments and results, retry failed calls and track requests awaiting approval or an answer.",
      props: [
        ["name", "string", "Tool identifier"],
        ["summary", "string", "One-line action summary"],
        ["status", '"running" | "done" | "error" | "approval" | "answer"', "Waiting pauses the clock"],
        ["variant / locale", '"default" | "compact" / "en" | "zh"', "Set on a group or an individual card"],
        ["showCounts", "boolean", "Count direct cards and cards in fragments by status"],
        ["detail", "ReactNode", "Additional content such as question history"],
        ["args / result", "unknown", "JSON payload shown when expanded"],
        ["onRetry", "() => void", "Retry callback on failure"],
        ["open / onOpenChange", "boolean / callback", "Control a card or a group"],
        ["openOnError", "boolean", "Expand failed calls until manually toggled"],
        ["startedAt", "number", "Start time in epoch milliseconds"],
      ],
      code: `<ToolCallGroup variant="compact" locale="en" label="Ran 1 tool" durationMs={2040}>\n  <ToolCallCard name="shell"\n    summary="pnpm test:fast"\n    status="done" durationMs={2040}\n    args={{ cmd: "pnpm test:fast" }} />\n</ToolCallGroup>`,
    },
    "decision-inbox": {
      subtitle: "Human-in-the-loop queue",
      desc: "Review pending requests and see what you decided.",
      props: [
        ["items", "DecisionItem[]", "Pending decision items"],
        ["onDecide", "(id, action) => void", "Selection callback"],
        ["emptyText", "string", "All-clear empty state copy"],
      ],
      code: `<DecisionInbox items={[\n  { id: "1", title: "Allow running shell command?",\n    detail: "pnpm build",\n    actions: ["Approve", "Deny"] },\n]} onDecide={handle} />`,
    },
    "thinking-loader": {
      subtitle: "Phase status pill",
      desc: "Follow the current step and mark the task complete.",
      props: [
        ["phases", "string[]", "Rotating status labels"],
        ["done", "boolean", "Completed state"],
        ["intervalMs", "number", "Milliseconds per phase"],
        ["phase / loop", "number / boolean", "Use a zero-based phase index or loop automatically"],
        ["size / variant", "sm, md / pill, plain", "Choose size and frame"],
      ],
      code: `<ThinkingLoader\n  phases={["Thinking", "Reading context"]}\n  done={finished} />`,
    },
    "message-actions": {
      subtitle: "Response action bar",
      desc: "Copy, rate or regenerate a reply and compare versions.",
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
      desc: "Read highlighted code and copy the snippet or shell command.",
      props: [
        ["code", "string", "Source code content"],
        ["filename", "string", "Header filename label"],
        ["highlightLines", "number[]", "1-indexed highlighted line numbers"],
        ["variant", '"card"|"shell"', "Card frame or bare terminal shell"],
        ["wrap / maxHeight", "boolean / CSS length", "Wrap long lines or cap the scroll area"],
        ["copyable / onCopy", "boolean / callback", "Show the copy button and report successful copies"],
      ],
      code: `<CodeBlock filename="agent.ts"\n  highlightLines={[4]}\n  code={source} />`,
    },
    "agent-activity-log": {
      subtitle: "Multi-agent run timeline",
      desc: "Follow agent activity and respond to approval requests.",
      props: [
        ["runId", "string", "Change for each run to reset progress and answers"],
        ["entries", "ActivityEntry[]", "Timeline events"],
        ["task", "string", "Header task summary"],
        ["intervalMs", "number", "Stagger cadence in ms"],
        ["onAnswer", "(entry, answer) => void", "Inline prompt callback"],
      ],
      code: `<AgentActivityLog runId={runId}\n  task="Add approval inbox"\n  entries={[\n    { id: "1", kind: "read", group: "Plan",\n      agent: "Builder", action: "read",\n      chip: "DESIGN.md" },\n  ]} />`,
    },
    "segmented-control": {
      subtitle: "Pills, track & underline",
      desc: "Try three ways to switch permissions, date ranges and views.",
      props: [
        ["options", "SegmentedOption[]", "Options (label, badge, disabled)"],
        ["variant", '"pills"|"track"|"underline"', "Visual style"],
        ["value / defaultValue", "string", "Controlled or initial value"],
        ["onChange", "(value) => void", "Selection change handler"],
      ],
      code: `<SegmentedControl variant="track"\n  options={[\n    { value: "readonly", label: "Read-only" },\n    { value: "approve", label: "Ask to approve" },\n    { value: "full", label: "Full access", disabled: true },\n  ]} />`,
    },
    "notification-stack": {
      subtitle: "Notification cards",
      desc: "Dismiss cards one by one, or show a retry beside the affected data.",
      props: [
        ["variant", '"stack" | "cards"', "Expandable stack or layered cards"],
        ["ErrorNotice", "message / stale / onRetry", "Retry without replacing existing rows"],
        ["InlineNotice", "tone / title / children", "Info, success or error"],
        ["items", "NotificationItem[]", "Notifications (badge, actionLabel)"],
        ["autoDismissMs", "number", "Auto-dismiss delay in ms (0 disables)"],
        ["onAction", "(id) => void", "Primary action callback"],
      ],
      code: `<NotificationStack variant="cards" items={[\n  { id: "1", badge: "Credits",\n    title: "$100 credits added",\n    actionLabel: "View API key" },\n]} />`,
    },
    "interrupted-panel": {
      subtitle: "Verify and recover",
      desc: "Stop, resume or redirect a run. Choose a Mauvi scenario to verify a tool result before resuming.",
      props: [
        ["taskId", "string", "Current task identifier"],
        ["checkpoint", "TaskCheckpointInfo", "An executing checkpoint requires an outcome and a call ID"],
        ["onContinue", "(taskId) => unknown", "Requeue from a safe checkpoint"],
        ["onResolve", "(taskId, callId, outcome) => unknown", "Record the result or request approval again"],
        ["onChanged", "() => void", "Refresh the host after success"],
      ],
      code: `<InterruptedPanel taskId={taskId}\n  checkpoint={checkpoint}\n  onContinue={continueTask}\n  onResolve={resolveEffect}\n  onChanged={reload} />`,
    },
    "session-grants": {
      subtitle: "Granted access",
      desc: "Revoke a single grant in place. Choose the Mauvi scenario to try the full session list.",
      props: [
        ["grants", "SessionGrant[]", "Current session records. An empty list hides the section"],
        ["threadId", "string", "Reset transient state when switching threads"],
        ["onRevoke", "(grantKey) => unknown", "Revoke one grant. Return true or a promise to confirm, false or reject to retry. Returning nothing keeps the grant listed"],
        ["onChanged", "() => void", "Refresh the host after success"],
        ["open / defaultOpen", "boolean", "Controlled or initial disclosure state"],
      ],
      code: `<SessionGrants threadId={threadId}\n  grants={grants} defaultOpen\n  onRevoke={key => revoke(threadId, key)}\n  onChanged={reload} />`,
    },
    "approval-card": {
      subtitle: "Pre-execution gate",
      desc: "Review risk. In the card, press Ctrl/⌘ + Enter to approve or Esc to deny.",
      props: [
        ["requestId", "string", "Use a new ID for each approval request"],
        ["title / agent", "string", "Action summary and requesting agent"],
        ["risk", '"low"|"medium"|"high"', "Risk severity badge"],
        ["preview / details", "ReactNode / array", "Custom preview and label-value rows"],
        ["editableFields", "ApprovalField[]", "Edits are submitted with one-time scope only"],
        ["allowSessionGrant / allowAlways", "boolean", "Opt in to a broader scope with onDecision"],
        ["onDecision", "(decision: ApprovalDecision) => unknown", "Approve with scope and optional editedArgs, or deny. Return true or a promise to confirm, false to retry. Returning nothing waits for a new status. Overrides onDecide"],
        ["expired / expiresAt / onRecheck", "boolean / ISO or epoch ms / callback", "Reissue a fresh requestId after validation. Enforce policy on the server"],
        ["timeoutSec", "number", "Countdown in seconds (0 disables)"],
        ["onDecide / onUndo", "callbacks", "Same receipt rules as onDecision. Undo appears only when onUndo is supplied"],
      ],
      code: `<ApprovalCard requestId={requestId}\n  agent="Builder" risk="high"\n  title="Execute shell command"\n  preview="$ git push origin main"\n  timeoutSec={30}\n  onDecide={(ok) => decide(requestId, ok)} />`,
    },
    "agent-inbox": {
      subtitle: "Background task feed",
      desc: "Filter background tasks and inspect progress, approvals or errors.",
      props: [
        ["allStates / pageSize / locale", "boolean / number / en | zh", "Show all seven filters. Keep expanded tasks across page and layout changes."],
        ["tasks", "InboxTask[]", "Background task list"],
        ["onAction", "(id, action) => unknown", "Return a boolean or Promise. False or an error allows retry. A synchronous void return waits for a task update."],
        ["title", "string", "Header title"],
        ["view / defaultView", "\"list\" | \"board\"", "Controlled or initial layout"],
        ["onViewChange", "(view) => void", "Switch between the list and board"],
      ],
      code: `<AgentInbox tasks={[\n  { id: "1", title: "Run fast regression",\n    executor: "claude-code",\n    status: "waiting", timeLabel: "2m ago",\n    steps: ["Read DESIGN.md"] },\n]} onAction={handle} />`,
    },
    "agent-tree": {
      subtitle: "Orchestrator hierarchy",
      desc: "Follow live branches, roll up cost and resolve requests or failures on a card.",
      props: [
        ["root", "TreeAgent", "Include task and each agent’s own cost. Children are added automatically."],
        ["now", "number", "Clock in ms, shared with started and ended"],
        ["onResolve", "(node, action) => unknown", "Approve, reject, retry or dismiss. Return false or reject to keep the dialog open."],
        ["onSelect", "(node) => void", "Make each card selectable"],
        ["collapsed / onCollapsedChange", "string[] / callback", "Controlled branch folding"],
        ["root / onToggle", "AgentNode / callback", "Legacy outline for a root without task"],
      ],
      code: `<AgentTree root={{\n  id: "root", name: "Lead", task: "Launch",\n  status: "running", cost: 0.12,\n  children: [{ id: "copy", name: "Writer",\n    task: "Write copy", status: "waiting",\n    ask: "Publish this draft?" }],\n}} onResolve={(node, action) =>\n  resolveTask(node.id, action)} />`,
    },
    "trace-waterfall": {
      subtitle: "Execution latency & cost",
      desc: "Inspect parallel spans, token counts, errors and slow calls on a live timeline.",
      props: [
        ["root", "RunSpan", "Nested spans with start and end offsets in ms"],
        ["now / startedAt", "number", "Pass elapsed ms or an epoch start time for the built-in clock."],
        ["markSlowest / minRange", "boolean / number", "Mark the longest completed tool or model call and set a minimum time range."],
        ["collapsed / onCollapsedChange", "string[] / callback", "Fold branches with left and right arrow keys"],
        ["openId / onOpenChange", "string | null / callback", "Pin a span to inspect input, output or error"],
        ["spans / onToggle", "TraceSpan[] / callback", "Original flat trace mode with parentId"],
      ],
      code: `<TraceWaterfall root={{\n  id: "run", name: "Plan", kind: "agent",\n  start: 0, status: "running",\n  children: [{ id: "q", name: "Search",\n    kind: "tool", status: "done",\n    start: 100, end: 1600, cost: 0.01 }],\n}} startedAt={runStartTime} />`,
    },
    "agent-plan": {
      subtitle: "Agent plan and task progress",
      desc: "Drag or use Alt and arrows to reorder. Enter renames, Esc cancels. Switch to read-only progress to simulate host updates.",
      props: [
        ["mode=\"plan\"", "DraftStepsProps", "Shared with PlanDraftEditor. Use steps and onChange or defaultSteps. Provide status, onRun, onRetry and onCancel."],
        ["mode=\"progress\"", "TaskProgressStep[]", "Pass steps with id, description and pending, in_progress or completed. No editing controls."],
        ["title / locale", "string / en | zh", "Heading and interface language."],
        ["mode=\"classic\"", "PlanStep[]", "Original steps, running, labels and onChange API. Set readOnly to remove all actions."],
      ],
      code: `<AgentPlan mode="progress" steps={progress.steps} />`,
    },
    "workspace-picker": {
      subtitle: "Workspace",
      desc: "Explore a file tree, search recent projects or browse and confirm an absolute folder path.",
      props: [
        ["mode", "\"picker\" | \"tree\"", "Picker or navigable file tree"],
        ["items", "WorkspaceNode[]", "Tree mode nodes with unique IDs"],
        ["value", "string", "Current directory"],
        ["recent", "string[]", "Recent workspace paths"],
        ["browse", "(path, signal) => Promise<WorkspaceDirectory>", "List folders, undefined opens home"],
        ["onChange", "(path, signal) => Promise<void>", "Confirm after the host accepts"],
      ],
      code: `<WorkspacePicker value={workspace} recent={recent} browse={browse} onChange={switchWorkspace} />`,
    },
    "markdown-message": {
      subtitle: "Streaming responses",
      desc: "Read a formatted reply, copy code or open a task. Try the report and streaming examples.",
      props: [
        ["text", "string", "Markdown source"],
        ["streaming", "boolean", "Animate new words as the reply arrives"],
        ["onOpenTaskReference", "(ref) => void", "Open a validated task reference"],
        ["highlightLines", "number[]", "One-based code lines"],
      ],
      code: `<MarkdownMessage text={reply} streaming={running} onOpenTaskReference={openTask} />`,
    },
    "table-block": {
      subtitle: "Select and export",
      desc: "Sort columns or copy selected rows as Markdown or CSV. Double-click a cell in Design Stack to edit it.",
      props: [
        ["table", "MarkdownTable", "Column headers and rows"],
        ["editable", "boolean", "Turn on cell editing, history and row actions"],
        ["showExport", "boolean", "Defaults to true in read-only mode"],
        ["onCopy", "(text, format) => void", "Override clipboard access"],
      ],
      code: `<TableBlock table={table} showExport />`,
    },
    "chat-composer": {
      subtitle: "Agent prompt input",
      desc: "Write a prompt, choose permissions and a model, and connect apps or a folder.",
      props: [
        ["variant", "\"agent\" | \"classic\"", "Agent by default. MCP or contextUsed selects classic unless explicitly overridden."],
        ["permissionHost", "PermissionHost", "Only host readback changes the active mode. Full access requires native confirmation."],
        ["newThread", "draftId / confirmFullAccess?", "Before the first message, defer full access until a native readback."],
        ["approval / onApprovalChange", "\"ask\" | \"auto\" | \"full\" / callback", "Controlled choice and selection callback. Enforce permissions on the server."],
        ["models / onModelChange", "ComposerModel[] / callback", "First model is selected initially. The callback receives its ID."],
        ["folders / folder / onFolderChange", "string[] / string / callback", "Select again to clear the folder."],
        ["apps / connectedApps / onAppsChange", "ComposerApp[] / string[] / callback", "App list, initial IDs and selection changes"],
        ["onAttach / onPlanChange", "callbacks", "Receive a plus menu action and plan mode changes."],
        ["onVoiceInput", "(recording) => void", "Shows the microphone. Start or stop your speech service here. Escape closes a menu first, then discards the recording while focus is in the composer."],
        ["dictation / voiceLevel", "string / number", "Live transcript, inserted as supplied, and microphone level from 0 to 1. Clear the transcript when a recording starts."],
        ["onSubmitPrompt", "(text, model, context) => void", "Includes approval, folder, connectedApps and plan. Enter sends, Shift+Enter adds a line."],
        ["onSend / generating / onStop", "callback / boolean / callback", "Simple send handler (text, modelId) and generation controls"],
        ["tray / foot", "ReactNode", "Attachment area and custom footer. Set tray to false to move apps into Add."],
        ["mcpServers / contextUsed", "ComposerMcpServer[] / number", "Classic toolbar with MCP switches and context usage"],
      ],
      code: `<ChatComposer variant="agent" approval="ask"\n  folders={["Research", "Design"]}\n  onAttach={action => handleAction(action)}\n  onSubmitPrompt={(text, model, context) =>\n    submit(text, model.id, context)}\n  generating={busy} onStop={stop} />`,
    },
    "ai-answer": {
      subtitle: "Cited streaming response",
      desc: "Follow a streaming answer and open citations to check the sources.",
      props: [
        ["text", "string", "Response copy with [1] citation markers"],
        ["sources", "AnswerSource[]", "Referenced source metadata"],
        ["streaming", "boolean", "Enable token-by-token playback"],
        ["onRegenerate", "() => void", "Regenerate callback"],
        ["question / followUps", "string / string[]", "Question heading and suggested follow-ups"],
        ["onStop / onFollowUp", "callbacks", "Stop the stream or select a related question"],
        ["onFeedback", "(vote, reason?) => void", "Rating with an optional reason"],
      ],
      code: `<AIAnswer streaming\n  text="Three permission tiers...[1]"\n  sources={[{ title: "DESIGN.md",\n    domain: "mauvi.local" }]} />`,
    },
    "autonomy-dial": {
      subtitle: "Permission level selector",
      desc: "Change the autonomy level to see which actions still need approval.",
      props: [
        ["permissionHost", "PermissionHost", "Only host readback changes the active mode. Full access requires native confirmation."],
        ["level / defaultLevel / onLevelChange", "0|1|2 / callback", "0 always ask, 1 if risky, 2 full auto"],
        ["pinned / defaultPinned / onPinnedChange", "string[] / callback", "Action IDs that always require approval"],
        ["value", "0|1|2", "Legacy ordering, 0 full auto and 2 always ask"],
        ["actions", "AutonomyAction[]", "Capabilities (locked / autoFrom)"],
        ["onChange", "(level) => void", "Tier change callback"],
      ],
      code: `<AutonomyDial level={level} onLevelChange={setLevel}\n  actions={actions} pinned={pinned} onPinnedChange={setPinned} />`,
    },
    "context-compaction": {
      subtitle: "Context compaction",
      desc: "Inspect individual entries and watch earlier turns collapse into a summary. Open a history row to review a previous compaction.",
      props: [
        ["segments / limit / threshold", "CompactionEntry[] / number / number", "Host-owned entries, token capacity and warning threshold"],
        ["title / model / rows / locale", "string / string / number / en | zh", "Header, visible rows and language"],
        ["status / compactingIds", "idle | pending | failed | noop / string[]", "Request state and IDs included in the operation"],
        ["onCompact", "(segments) => void | boolean | Promise", "Reject or return false on failure. Replace entries only after confirmation"],
        ["event / renderSummary", "CompactionEvent / (text) => ReactNode", "Read-only manual or auto event with optional summary renderer"],
      ],
      code: `<ContextCompaction segments={entries} limit={200000} threshold={160000} onCompact={compact} />`,
    },
    "context-usage": {
      subtitle: "Token window breakdown",
      desc: "Inspect token use by category and try compacting the history.",
      props: [
        ["segments", "ContextSegment[]", "Token count per category"],
        ["limit", "number", "Context window token ceiling"],
        ["onCompress", "() => void", "Compaction complete callback"],
        ["quota", "ContextQuota", "Optional plan usage and reset time"],
      ],
      code: `<ContextUsage limit={200000}\n  quota={{ used: 41200, limit: 50000 }}\n  segments={[\n    { id: "sys", label: "System prompt",\n      tokens: 18000 },\n    { id: "chat", label: "Conversation",\n      tokens: 62000 },\n  ]} />`,
    },
    "agent-board": {
      subtitle: "Kanban task board",
      desc: "Drag tasks between queued, running, approval and completed stages.",
      props: [
        ["columns", "AgentBoardColumn[]", "Board column definitions"],
        ["cards", "AgentBoardCard[]", "Task cards"],
        ["onMove", "(id, from, to) => void", "Cross-column move callback"],
      ],
      code: `<AgentBoard cards={[\n  { id: "1", title: "Run fast regression",\n    agent: "claude-code",\n    columnId: "running",\n    elapsedLabel: "2m", cost: 0.08 },\n]} onMove={handle} />`,
    },
    "agent-checkpoints": {
      subtitle: "Git-style run rewind",
      desc: "Return to an earlier checkpoint and inspect the new branch.",
      props: [
        ["checkpoints", "AgentCheckpoint[]", "Ordered checkpoint list"],
        ["onRewind", "(id) => void", "Rewind target callback"],
      ],
      code: `<AgentCheckpoints checkpoints={[\n  { id: "1", label: "Read spec",\n    timeLabel: "09:41" },\n  { id: "2", label: "Generate code",\n    timeLabel: "09:44" },\n]} onRewind={rewind} />`,
    },
    "agent-handoff": {
      subtitle: "Inter-agent context transfer",
      desc: "Check the goal, context and missing files before handing off a task.",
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
      desc: "Compare daily spending, model costs and the remaining budget.",
      props: [
        ["monthCost / todayCost", "number", "Month-to-date and today's spend"],
        ["budget", "number", "Monthly budget cap"],
        ["yesterdayCost", "number", "Prior-day spend for delta pill"],
        ["breakdown", "CostBreakdownItem[]", "Per-model spend breakdown"],
      ],
      code: `<CostCard monthCost={86.4}\n  todayCost={4.72} budget={100}\n  yesterdayCost={3.91} />`,
    },
    "model-picker": {
      subtitle: "Model and reasoning settings",
      desc: "Preview speed, quality, cost and latency. Enable extended thinking to set the effort.",
      props: [
        ["variant", "\"search\" | \"metrics\"", "Search or compare model ratings"],
        ["open / onOpenChange", "boolean / callback", "Control the menu"],
        ["ModelCatalogPicker", "loadCatalog / onModelChange / onEffortChange", "Catalog, model capabilities and step limit"],
        ["models", "ModelOption[]", "Available model catalog"],
        ["value", "string", "Selected model ID"],
        ["onChange", "(id) => void", "Model selection callback"],
        ["thinking / onThinkingChange", "boolean / callback", "Controlled thinking switch"],
        ["effort / onEffortChange", "low, medium, high / callback", "Choose effort while thinking is enabled"],
        ["webSearch / onWebSearchChange", "boolean / callback", "Controlled web search switch"],
      ],
      code: `<ModelPicker variant="metrics" defaultValue="sonnet" onChange={setModel} />`,
    },
    "diff-view": {
      subtitle: "Unified file diff viewer",
      desc: "Inspect file changes, expand context or copy the diff.",
      props: [
        ["files", "DiffFile[]", "Per-file diff hunks"],
        ["onCopy", "(path, diff) => void", "Copied diff callback"],
      ],
      code: `<DiffView files={[\n  { path: "src/agent.ts",\n    additions: 6, deletions: 2,\n    lines: [{ type: "add",\n      newNo: 12, text: "..." }] },\n]} />`,
    },
    "command-menu": {
      subtitle: "⌘K command palette",
      desc: "Press ⌘K or Ctrl+K to find and run a command.",
      props: [
        ["variant", "\"dialog\" | \"panel\"", "Global dialog or inline panel"],
        ["ComposerCommands", "value / onChange / onPlan / searchFiles / loadSkills", "Controlled draft with slash commands, skills and file mentions"],
        ["commands", "CommandItem[]", "Command catalog"],
        ["onRun", "(id, query?) => void", "Command execution callback"],
        ["open / onOpenChange", "boolean / callback", "Controlled open state"],
      ],
      code: `<CommandMenu variant="panel" onRun={(id, query) => run(id, query)} />`,
    },
    "reasoning-summary": {
      subtitle: "Reasoning summary",
      desc: "Explore time by activity and model, inspect sources or expand a streaming summary.",
      props: [
        ["text / streaming / compact", "string / boolean / boolean", "Displayable summary, live mode and compact preview"],
        ["steps / models / totalMs", "ReasoningStep[] / ReasoningModel[] / number", "Elapsed steps and model details, keyed by stable IDs"],
        ["sources / sourceCount / evidence", "ReasoningSource[] / number / string", "Source rows, total count and optional supporting text"],
        ["renderBody / footer", "(text) => ReactNode / ReactNode", "Custom body and footer, mounted on first open"],
      ],
      code: `<ReasoningSummary text={message.summary} streaming={pending} evidence={citation} />`,
    },
    "evidence-feedback": {
      subtitle: "Evidence feedback",
      desc: "Annotate a file or a changed line. Keep the draft and confirm the target again when evidence changes.",
      props: [
        ["snapshot", "EvidenceSnapshot", "Task route, version, executors, receipts and optional diff lines."],
        ["title / description", "string", "Proposal and context."],
        ["onSubmit", "(request, signal) => Promise<void>", "Resolve on acknowledgement. Reject with status 409 to require another review."],
        ["onRefresh", "() => void", "Refresh the snapshot after a conflict."],
        ["onDecision", "(decision, signal) => boolean | Promise<void>", "Optional code review actions, independent of rework."],
      ],
      code: `<EvidenceFeedback title="Review changes" snapshot={snapshot}
  onSubmit={requestRework} onRefresh={refresh} />`,
    },
    "rework-comparison": {
      subtitle: "Rework comparison",
      desc: "Explore edits on a timeline and compare original evidence from two runs.",
      props: [
        ["activity", "ReworkActivity", "Agent, edits, elapsed seconds and live state. Use the arrow keys to inspect edits."],
        ["comparison / timeline", "ReworkComparisonData / ReworkRecord[]", "Match the two snapshots against original receipts by run, record and version."],
        ["onOpenRecord", "(snapshot) => void", "Inspect a matched command or browser check."],
        ["threadId / getArchiveUrl", "string / (archive) => string", "Resolve a trusted download for the exact archived file."],
        ["loadArchive", "ReworkLoader", "Supply verified UTF-8 bytes and SHA-256 on demand. Limit each original to 64 KiB."],
      ],
      code: `<ReworkComparison activity={activity} comparison={comparison}
  timeline={timeline} onOpenRecord={openRecord} />`,
    },
    "artifact-card": {
      subtitle: "Delivery file actions",
      desc: "Download or open a delivered file. Missing files and size limits stay visible.",
      props: [
        ["artifact", "DeliveryFile", "ID, name, status and optional display path and size in bytes."],
        ["maxSizeBytes", "number", "Display the host’s size limit. Defaults to 5 MB."],
        ["downloadUrl / inlineUrl", "string", "Provide trusted file URLs. Never build them from the display path."],
        ["onDownload", "(id, signal) => Promise<void>", "Override native download to report errors. Reject with status 404 or 410 to expire the link."],
        ["onPreview / onDismiss", "(id) => void", "Open a host preview or dismiss the card."],
      ],
      code: `<ArtifactCard artifact={file} downloadUrl={url} onPreview={openPreview} />`,
    },
    "delivery-pdf-preview": {
      subtitle: "Read a delivered PDF",
      desc: "Resize the panel or page through a real PDF. The host supplies a lazy PDF.js loader.",
      props: [
        ["documentKey / filename", "string", "Change the key when replacing the file."],
        ["bytes", "Uint8Array", "Keep bytes stable. Omit during loading."],
        ["loadPdf", "() => Promise<DeliveryPdfRenderer>", "Supply a PDF.js implementation. Install unpdf for this example."],
        ["onPageChange", "(page) => void", "Receives the selected page, starting at one."],
      ],
      code: `<DeliveryPdfPreview filename={file.name} documentKey={file.id}
  bytes={bytes} loadPdf={() => import("unpdf/pdfjs")} />`,
    },
    "ticket-result-panel": {
      subtitle: "Task results and acceptance",
      desc: "Review execution facts and explicitly accept the displayed verification. The demo only simulates submission.",
      props: [
        ["ticket / report", "TicketResultPanelProps", "Present the ticket status, steps, duration and tool calls."],
        ["requiresAcceptance", "boolean", "Only offer acceptance when requested and the ticket is ready."],
        ["acceptanceTarget / acceptedTarget", "TicketAcceptanceTarget", "Bind to the full verification ID and commit. Use an explicit null ID for legacy results."],
        ["onAccept", "(ticketId, target, signal) => Promise<void>", "Resolve on success. A 409 requires a refreshed target."],
        ["onChanged", "() => void", "Refresh the ticket after confirmation or conflict."],
      ],
      code: `<TicketResultPanel ticket={ticket} report={report} requiresAcceptance
  acceptanceTarget={target} onAccept={acceptTicket} onChanged={refresh} />`,
    },
    "retry-task-form": {
      subtitle: "Retry a task",
      desc: "Open a failed task, choose an executor and describe what to change. The demo only previews requests locally.",
      props: [
        ["title / route", "string / RetryRoute", "Pass a task title and a plan item or independent ticket route."],
        ["initialExecutorId / executors", "string / RetryExecutor[]", "Unavailable executors stay visible with a reason."],
        ["initialFeedback / onDraftChange", "string / (id, text) => void", "Draft callbacks receive raw text. Requests omit empty optional feedback."],
        ["evidence / onRefresh", "RetryTaskFormProps", "Bind changes to a specific version. Refresh after a conflict and confirm the new target."],
        ["onSubmit", "(request: RetryRequest, signal: AbortSignal) => Promise<void>", "Resolve after confirmation. Reject to preserve the draft. A 409 blocks replay."],
      ],
      code: `<RetryTaskForm title={task.title} route={route} executors={executors}
  initialExecutorId={task.executorId} onSubmit={retry} />`,
    },
    "research-task-settings": {
      subtitle: "Research task settings",
      desc: "Choose a developer and reviewer, set a verification command and expand More options for acceptance examples and limits. Dispatch previews the request locally.",
      props: [
        ["value / defaultValue", "ResearchDraft", "Controlled or initial draft with text, enabled and optional overrides."],
        ["onChange", "(draft: ResearchDraft) => void", "Receive edits. Clear controlled drafts in the host after success."],
        ["workspace / onChooseWorkspace", "string / () => void", "Research tasks require a project directory managed by the host."],
        ["executors / models / defaultEfforts", "ResearchTaskSettingsProps", "Supply executor and model options and supported default effort levels. External developers manage model, effort and steps."],
        ["onSubmit", "(request: ResearchRequest, signal: AbortSignal) => void | Promise<void>", "Retrying the same failed request reuses its key. Omit to disable dispatch."],
        ["busy / locale", "boolean / en | zh", "Suspend editing or set the language."],
      ],
      code: `<ResearchTaskSettings workspace="mauvi-ui" executors={executors} models={models}
  defaultValue={{ text: "Test keyboard navigation", enabled: true, verifyCommand: "npm test" }}
  onSubmit={dispatchTask} />`,
    },
    "plan-changes": {
      subtitle: "Plan vs actual, changes and handoffs",
      desc: "Hover or tab through steps to inspect dependencies and cost. Switch to changes and handoffs to review edits, reassign work or defer a change.",
      props: [
        ["mode", "actual | review", "Use actual for the run timeline. Defaults to review for decisions."],
        ["steps / now", "ActualStep[] / number", "Pass id, title, plan, deps, start, end and cost in dependency order. Times use milliseconds."],
        ["task / budget", "string / number", "Task and spending limit. Use formatTime and formatCost for custom labels."],
        ["plan", "ChangeReviewProps['plan']", "Snapshot containing id, items, changes and handoffs. Hidden when empty."],
        ["onAction", "(request: PlanDecision, signal: AbortSignal) => void | Promise<void>", "Handle each kind separately. Check versions and supply the next snapshot. Omit for read-only use."],
        ["busy / locale", "boolean / en | zh", "Disable all decisions or set the language."],
      ],
      code: `<PlanChanges mode="actual" steps={steps} now={now} task="Ship the pricing page" />
<PlanChanges plan={plan} onAction={decide} />`,
    },
    "plan-dock-tray": {
      subtitle: "Plan progress above the composer",
      desc: "Select a plan to focus the task that needs attention. Pause dispatch while active work continues. Switch to background tasks for the live list and keyboard controls.",
      props: [
        ["plan / tickets", "DockPlan / DockTicket[]", "Server progress takes precedence. Older plans use the latest assignment for each ticket."],
        ["children", "ReactNode", "Optional composer inside the same tray."],
        ["onOpenPlanPanel", "(target: DockTarget) => void", "Receives planId and, when available, itemId and ticketId. Approvals take priority."],
        ["onPause / onResume", "(id, signal) => void | Promise<void>", "Request a dispatch change. The host supplies the new state. Omit a callback to hide its control."],
        ["acting / locale", "boolean / en | zh", "External busy state and language."],
        ["mode / tasks", "tasks / DockTask[]", "Task popover. Each item contains id, title, step, done, total and state."],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / callback", "Controlled or initial visibility. Align to start or end with align."],
        ["onOpen / onOpenAll", "callbacks", "Open a task by ID or show the full list."],
      ],
      code: `<PlanDockTray plan={plan} tickets={tickets} onOpenPlanPanel={openPlan}
  onPause={pauseDispatch} onResume={resumeDispatch}>
  <ChatComposer variant="agent" />
</PlanDockTray>`,
    },
    "plan-draft-editor": {
      subtitle: "Plan draft editor",
      desc: "Rename with Enter or a double-click, reorder by dragging or Alt and arrows, then run and retry. Switch to the Mauvi draft to review conflicts and suggestions.",
      props: [
        ["steps / defaultSteps", "DraftStep[]", "Controlled or initial steps with a stable id, title and optional detail, tool, status, duration in seconds and error."],
        ["title / estimate / locale", "string / string / en | zh", "Plan title, time estimate and interface language."],
        ["status", "draft | running | done", "Only drafts are editable. Supply pending, active, done, failed or skipped per step."],
        ["onChange / onRun / onRetry / onCancel", "callbacks", "Edits and runs receive the final step order. Retry receives the failed step ID."],
        ["draft / context / executors", "PlanDraft / PlanInputData / array", "Pass the latest snapshot instead of steps. Use planId, baseUpdatedAt and stable keyId values. Store edits from onDraftChange separately."],
        ["onSave / onConfirm / onRefine", "callbacks", "Requests include expectedUpdatedAt and signal. Save returns the snapshot used for confirmation. Refinement returns PlanSuggestion[] for explicit local application."],
        ["requireSaved / allowWorktree", "boolean", "Require a separate save or restrict worktree selection."],
      ],
      code: `<PlanDraftEditor draft={snapshot} executors={executors}
  onSave={save} onConfirm={confirmPlan} onRefine={suggestChanges} />`,
    },
    "plan-input-context": {
      subtitle: "Plan inputs",
      desc: "Review the original goal, included turns, attachments and refinements. Switch to Context sources to try removing a file.",
      props: [
        ["context", "PlanInputData", "Provide goal, threadContext, attachments and refinements. Empty records are hidden."],
        ["contextId", "string", "Reset disclosures on plan changes."],
        ["title / locale", "string / en | zh", "Header and interface language."],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / (open) => void", "Controlled or initial expansion. Closed by default."],
        ["onOpenAttachment", "(file, index) => void", "Open an attachment in the host. Only the name and summary are displayed."],
        ["parts / onRemoveItem", "PlanInputPart[] / (partId, itemId) => void", "Use instead of context to group token counts. Pass a handler for removable files."],
      ],
      code: `<PlanInputContext contextId={plan.id} context={plan.inputContext} />`,
    },
    "plan-exploration": {
      subtitle: "Planning progress and elapsed time",
      desc: "Follow searches and task creation, inspect evidence and pause the clock while waiting for answers.",
      props: [
        ["steps", "ExplorationStep[]", "Play search sources and steps in sequence. Use steps or exploration."],
        ["stepMs / loop / collapseOnDone", "number / boolean / boolean", "Default interval 1300 ms. Optionally repeat or fold after completion."],
        ["doneLabel / onDone", "string / (seconds) => void", "Final row label and elapsed seconds callback."],
        ["exploration / run", "PlanExplorationData / PlanExplorationRun", "History and progress for one run ID. pausedMs counts completed pauses."],
        ["maxHeight / onRetry", "number | string / (runId) => void", "Bound history height and handle retry after failure."],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / (open) => void", "Controlled and initial expansion, and toggle callback."],
      ],
      code: `<PlanExploration exploration={history} run={run} onRetry={retry} />`,
    },
    "thread-transcript": {
      subtitle: "Conversation history",
      desc: "Follow a streamed reply, expand parallel tools and review tasks, approvals and receipts without losing your reading position.",
      props: [
        ["turns", "TranscriptTurn[]", "Each turn has an id, seq and parts. Send full snapshots. Higher revisions win for the same id."],
        ["turns[].parts", "TranscriptPart[]", "Text, tools, reasoning, tasks, approvals, compaction, receipts, errors and custom content."],
        ["threadId", "string", "Reset disclosures and scroll position on a conversation switch."],
        ["maxHeight", "number | string", "Follow the latest reply in a bounded viewport. Focus it and press End to resume."],
        ["markdown / locale", "object / en | zh", "Markdown rendering options and interface language."],
      ],
      code: `<ThreadTranscript threadId={thread.id}\n  turns={turns} maxHeight={520} />`,
    },
    "agent-steering": {
      subtitle: "Steer a running agent",
      desc: "Queue instructions for the next step or interrupt immediately. Follow each note from submission to pickup.",
      props: [
        ["title / model / elapsedMs", "string / string / number", "Task, model and run time in milliseconds"],
        ["targetId", "string | null", "Unique execution and assignment ID. Use null when unavailable."],
        ["status", "running | paused | done | stopped", "Current run state"],
        ["steps / queue", "SteeringStep[] / SteeringNote[]", "Move notes to a step with the same ID only after pickup."],
        ["onQueue / onInterrupt", "(request) => SteeringReceipt | Promise<SteeringReceipt>", "Return accepted, rejected or unknown. Omit onInterrupt to disable immediate delivery."],
        ["onRecover", "(request) => Promise<SteeringReceipt>", "Check the original receipt before retrying with the same key."],
        ["onPause / onResume / onStop", "callbacks", "Optional run controls"],
        ["onApplyNow / onRemove", "(id) => void", "Optional actions on a queued note"],
        ["topTray / controls / locale", "ReactNode / ReactNode / en | zh", "Optional tray, toolbar and language"],
        ["hidden / onPresenceChange", "boolean / callback", "Keep the draft mounted and report whether it holds the input area"],
        ["showReceipt", "boolean", "Show acknowledgement separately from pickup"],
      ],
      code: `<AgentSteering targetId={run.id} title={run.title}\n  model={run.model} status={run.status} elapsedMs={run.elapsedMs}\n  steps={run.steps} queue={run.queue}\n  onQueue={enqueue} onRecover={checkReceipt} />`,
    },
    "agent-queue": {
      subtitle: "Priority dispatch queue",
      desc: "Watch live workers or select Task history to filter, page and locate a task.",
      props: [
        ["mode / items", "history / QueueEntry[]", "Filter seven states and expand a task. Use jobs for the timeline."],
        ["pageSize / pageSizes", "number / number[]", "Default 20. Size changes keep the first visible record in range."],
        ["activeId / onSelect", "string | null / callback", "Keep selection by task ID across pages."],
        ["loadPage", "QueueHistoryProps[\"loadPage\"]", "Fetch by state, cursor and limit. Honor the abort signal."],
        ["jobs / workers", "QueueJob[] / JobQueueProps[\"workers\"]", "Active and recent jobs, worker slots. Keep IDs stable across updates."],
        ["now / window / rateLimits", "number / number / intervals", "Shared millisecond clock, chart window and rate limit periods"],
        ["paused / onPausedChange", "boolean / callback", "Pause or resume dispatch"],
        ["onConcurrencyChange", "(count) => void", "Change the number of workers"],
        ["backpressure / totals", "number / object", "Depth threshold and cumulative done / failed counts"],
        ["onPromote / onCancel / onRetry", "callbacks", "Job actions in the pinned dialog"],
        ["tasks / onReorder / onAssign", "QueueTask[] / callbacks", "Original draggable queue mode"],
      ],
      code: `<AgentQueue name="agent-jobs" jobs={jobs}\n  workers={workers} backpressure={12}\n  paused={paused} onPausedChange={setPaused}\n  onConcurrencyChange={resizeWorkers}\n  onPromote={promote} onRetry={retry} />`,
    },
    "agent-health-card": {
      subtitle: "Executor reliability monitor",
      desc: "Check success rates and response times, then inspect recent errors.",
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
      desc: "Find a file, expand folders and inspect Git changes.",
      props: [
        ["nodes", "FileNode[]", "Tree nodes (children, git)"],
        ["searchable", "boolean", "Show filter input"],
        ["onSelect", "(path, node) => void", "File selection callback"],
      ],
      code: `<FileTree\n  onSelect={(path) => open(path)} />`,
    },
    "terminal-view": {
      subtitle: "Animated ANSI terminal",
      desc: "Stop, replay or copy a terminal session.",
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
      desc: "Pause and resume a text stream or change its speed.",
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
      desc: "Switch between 7 and 30 days to compare daily and total usage.",
      props: [
        ["data", "UsagePoint[]", "Last 7 or 30 points if the selected range has no dedicated series"],
        ["data7 / data30", "UsagePoint[]", "Override data for each range, even when empty"],
        ["unit", "string", "Metric unit label"],
        ["showLine", "boolean", "Show trend line initially"],
      ],
      code: `<UsageChart data={usage} unit="tokens" />`,
    },
    "settings-panel": {
      subtitle: "Searchable preferences",
      desc: "Find a setting, change it and check the save status.",
      props: [
        ["groups", "SettingGroup[]", "Grouped setting definitions"],
        ["onChange", "(id, value) => void", "Value change callback"],
        ["onDanger", "(action) => void", "Confirmed danger action callback"],
      ],
      code: `<SettingsPanel\n  onChange={(id, v) => save(id, v)} />`,
    },
    "empty-state": {
      subtitle: "Empty and loading states",
      desc: "Offer a first step or keep a row in place while data loads.",
      props: [
        ["panel", "detail / action / icon / bare / tall", "Custom content, frame and height"],
        ["LoadingState / Skeleton", "label / width / height / line", "Delayed loading with stable row height"],
        ["variant", '"panel"|"no-tasks"|"no-results"|"error"', "Visual preset"],
        ["title / desc", "string", "Heading and supporting copy"],
        ["actionLabel", "string", "Button label (empty hides button)"],
        ["showSwitcher", "boolean", "Show built-in variant switcher"],
        ["onAction", "() => void", "Primary button callback"],
      ],
      code: `<EmptyState variant="panel" title="No briefings yet"\n  action={<button onClick={add}>Add briefing</button>} />`,
    },
    "browser-preview": {
      subtitle: "Agent browser sandbox",
      desc: "Replay browser actions and inspect each step’s screenshot.",
      props: [
        ["url / title", "string", "Omnibox URL and page title"],
        ["steps", "BrowserPreviewStep[]", "Cursor coordinates and action sequence"],
        ["autoPlay", "boolean", "Play cursor keyframes on mount"],
        ["onStepChange / onReplay", "callbacks", "Step selection and replay handlers"],
      ],
      code: `<BrowserPreview\n  url="https://console.mauvi.dev/webhooks"\n  steps={[\n    { id: "1", label: "Filter endpoints",\n      x: 76, y: 13, targetId: "search" },\n    { id: "2", label: "Save policy",\n      x: 84, y: 86, targetId: "submit" },\n  ]} />`,
    },
    "artifact-preview": {
      subtitle: "Multi-format generated output",
      desc: "Browse revisions, preview the output and copy or download it.",
      props: [
        ["title", "string", "Artifact header title"],
        ["version / versions", "string / ArtifactVersion[]", "Active version and revision history"],
        ["tabs", "ArtifactTabContent", "Document, Code, and Chart payloads"],
        ["activeTab / onTabChange", "tab / callback", "Controlled or tracked format tab"],
      ],
      code: `<ArtifactPreview\n  title="Rate-Limiter Rollout Spec"\n  version={ver}\n  versions={revisions}\n  onVersionChange={setVer} />`,
    },
    "agent-memory": {
      subtitle: "Searchable long-term facts",
      desc: "Search, edit or remove facts the agent has saved.",
      props: [
        ["items", "MemoryItem[]", "Stored memory entries (confidence, source)"],
        ["onEdit", "(id, text, item) => void", "Inline content update callback"],
        ["onForget", "(id, item) => void", "Memory removal callback"],
        ["defaultCategory", 'MemoryCategory|"all"', "Initial category filter"],
      ],
      code: `<AgentMemory items={memories}\n  onEdit={(id, next) => save(id, next)}\n  onForget={(id) => remove(id)} />`,
    },
    "schedule-card": {
      subtitle: "Recurring agent cron job",
      desc: "Check the next run, pause the schedule or run the job now.",
      props: [
        ["name / agent", "string", "Task title and assigned executor"],
        ["cron / description", "string", "Cron expression and human summary"],
        ["enabled / onToggle", "boolean / callback", "Active switch state and handler"],
        ["nextRun", "Date|number|string", "Date, ISO timestamp, epoch milliseconds or seconds remaining"],
        ["recentRuns", "ScheduleRunRecord[]", "Recent run status dots"],
        ["onRunNow", "() => unknown", "Return a boolean or Promise. A void return waits for recentRuns to change."],
      ],
      code: `<ScheduleCard\n  name="Morning PR & CI Digest"\n  cron="0 9 * * 1-5"\n  description="Weekdays at 9:00 AM"\n  nextRun={nextRun} recentRuns={runs}\n  onRunNow={runJob}\n  onToggle={(on) => updateJob(on)} />`,
    },
    "voice-waveform": {
      subtitle: "Live dictation & speech bars",
      desc: "Start or stop simulated dictation and read the live transcript.",
      props: [
        ["recording", "boolean", "Controlled recording state"],
        ["transcript / interimTranscript", "string", "Finalized and live interim copy"],
        ["barCount", "number", "Waveform column count"],
        ["onToggle / onClear / onReplay", "callbacks", "Recording lifecycle handlers"],
      ],
      code: `<VoiceWaveform\n  transcript="Run tests in an isolated sandbox..."\n  onToggle={(rec) => setRec(rec)}\n  onClear={() => clearText()} />`,
    },
    "citation-sources": {
      subtitle: "Grounded claims & hovercards",
      desc: "Select a citation or source to find the supporting passage.",
      props: [
        ["segments / text", "CitationSegment[] | string", "Cited claims or [n]-marked text"],
        ["sources", "CitationSourceItem[]", "Source metadata, snippets, relevance"],
        ["defaultExpanded", "boolean", "Initial bottom source drawer state"],
        ["onSourceClick", "(source, index) => void", "Source activation callback"],
      ],
      code: `<CitationSources\n  text="Egress is scoped per session[1]."\n  sources={[{ id: "1", title: "Sandbox Spec",\n    domain: "docs.mauvi.dev",\n    snippet: "...", relevance: 0.96 }]} />`,
    },
    "sandbox-card": {
      subtitle: "Container runtime & diff monitor",
      desc: "Inspect resources, logs and changed files, then stop or restart the sandbox.",
      props: [
        ["name / image", "string", "Container ID and runtime tag"],
        ["status", '"running"|"stopped"|"starting"', "Execution lifecycle state"],
        ["cpu / memory", "number (0–100)", "Resource utilization percentages"],
        ["files / logs", "SandboxFileChange[] / string[]", "Changed files and stdout lines"],
        ["onStop / onRestart", "() => unknown", "Return a boolean or Promise. A void return waits for status to change."],
      ],
      code: `<SandboxCard name="sbx-worker-04"\n  defaultStatus="running"\n  cpu={38} memory={64}\n  files={changedFiles} logs={stdout}\n  onStop={stopBox} onRestart={rebootBox} />`,
    },
    "prompt-editor": {
      subtitle: "Template variables & revision diff",
      desc: "Fill in template variables, preview the prompt and compare revisions.",
      props: [
        ["value / defaultValue", "string", "Prompt template with {{variables}}"],
        ["variables", "PromptVariable[]", "Editable variable sample values"],
        ["version / versions", "string / PromptVersion[]", "Revision tag and diff history"],
        ["onChange / onVariablesChange", "callbacks", "Template and variable handlers"],
      ],
      code: `<PromptEditor version="v2.4"\n  defaultValue="You are a {{role}}..."\n  variables={[{ name: "role",\n    value: "Staff Reviewer" }]}\n  onChange={setPrompt} />`,
    },
    "question-wizard": {
      subtitle: "Multi-question agent wizard",
      desc: "Try a four-step form or switch to Mauvi questions to select multiple answers, skip a question and retry a submission.",
      props: [
        ["questions", "WizardQuestion[]", "id, title, stepLabel, kind (single, multi, text), options, allowFreeText, required"],
        ["layout / locale", "default | stepper / en | zh", "Stepper requires an answer or an explicit skip"],
        ["receipt", "ReactNode", "Final stepper receipt in place of the edit action"],
        ["requestId", "string", "Change to clear drafts and pending actions for a new request"],
        ["variant", '"question"|"plan"|"decision"', "Accent and badge label"],
        ["onSubmit", "(answers: WizardAnswer[]) => unknown", "Answers use optionId, values, text or skipped. Return false or reject to retry."],
        ["onSkip / onCancel", "(id) => void / () => void", "Skip an optional question; close the wizard (Esc)"],
        ["submitting / labels", "boolean / QuestionWizardLabels", "Pending state; optional text overrides (English default)"],
      ],
      code: `<QuestionWizard
  layout="stepper"
  locale="en"
  requestId={request.id}
  questions={[{ id: "checks", kind: "multi", title: "Which checks?",
    allowFreeText: true, options: [{ id: "unit", label: "Unit tests" },
    { id: "visual", label: "Visual regression" }] }]}
  onSubmit={(answers) => send(answers)} />`,
    },
    "plan-workbench": {
      subtitle: "Live plan workbench",
      desc: "Inspect dependencies, executors and failed checks. Retry, accept or merge results. Pausing dispatch lets active tasks finish.",
      props: [
        ["mode=\"live\"", "LiveWorkbenchProps", "Supply planId, title, status, items and optional revision. Update from the host."],
        ["items", "LiveWorkItem[]", "Use overallPhase, executorId, dependsOn and availableActions. Acceptance requires ticketId and acceptanceTarget."],
        ["actions / onAction", "object / (request, signal) => void | Promise<void>", "Grant plan actions explicitly. The host runs requests and updates snapshots. Stale confirmations expire."],
        ["focusItemId / selectedTicketId", "string", "Focus a row or highlight a ticket. onSelectTicket receives the ticket ID."],
        ["mode=\"plan\"", "DraftStepsProps", "Shared with PlanDraftEditor. Use steps and onChange or defaultSteps. Provide status, onRun, onRetry and onCancel."],
        ["mode=\"classic\"", "WorkItem[]", "Original dependency graph and callbacks."],
      ],
      code: `<PlanWorkbench mode="live" planId={plan.id} title={plan.title}\n  status={plan.status} items={items} actions={actions}\n  onAction={handleAction} />`,
    },
    "verification-report": {
      subtitle: "Acceptance checks with evidence",
      desc: "Inspect the evidence for each check and rerun failed checks.",
      props: [
        ["checks", "VerificationCheck[]", "id, name, status (passed | failed | unverified | running), detail, category, screenshotUrl"],
        ["onRerun", "() => void | Promise", "Re-run all checks; a returned promise keeps the button busy"],
        ["onArchiveEvidence", "() => void", "Archive the current evidence set"],
        ["labels", "VerificationReportLabels", "Optional text overrides (English default)"],
      ],
      code: `<VerificationReport\n  checks={[\n    { id: "a1", name: "Login returns 200",\n      status: "passed" },\n    { id: "a2", name: "Rate limit headers",\n      status: "failed", category: "assertion",\n      detail: "expected Retry-After" },\n  ]}\n  onRerun={rerun}\n  onArchiveEvidence={archive} />`,
    },
    "diff-annotation": {
      subtitle: "Inline review annotations",
      desc: "Annotate changed lines and send the collected feedback for revision.",
      props: [
        ["files", "{ path, lines: { type, text, oldNo?, newNo? }[] }[]", "Diff content; type is add | del | ctx"],
        ["annotations", "{ id, file, lineIndex, kind, text }[]", "Controlled notes (omit for uncontrolled)"],
        ["onAddAnnotation", "(file, lineIndex, kind, text) => void", "Fired when a note is added"],
        ["onSubmitRework", "() => void", "Footer Submit rework button"],
        ["labels", "DiffAnnotationLabels", "Optional text overrides (English default)"],
      ],
      code: `<DiffAnnotation\n  files={files}\n  annotations={notes}\n  onAddAnnotation={(file, i, kind, text) =>\n    setNotes((n) => [...n, { id: uid(), file,\n      lineIndex: i, kind, text }])}\n  onSubmitRework={sendRework} />`,
    },
    "briefing-digest": {
      subtitle: "Blocked-on-you digest & budget",
      desc: "Review tasks waiting on you and decide which automation rules to adopt.",
      props: [
        ["items", "BriefingItem[]", "id, title, kind (decision | approval | info), priority (p1 | normal), age?, reversible?"],
        ["quota, quietHours", "{ used, limit }, string", "Daily interrupt budget meter and quiet-hours window"],
        ["proposals", "{ id, text }[]", "Policy-tuning suggestions shown at the bottom"],
        ["onConfirmProposal", "(id: string) => void", "Confirm a tuning proposal (also onDismissProposal)"],
        ["onOpenItem, labels", "(id) => void, Labels", "Inspect a briefing item; optional text overrides"],
      ],
      code: `<BriefingDigest\n  items={items}\n  quota={{ used: 5, limit: 8 }}\n  quietHours="22:00–08:00"\n  proposals={proposals}\n  onOpenItem={openItem}\n  onConfirmProposal={applyRule}\n  onDismissProposal={dismissRule} />`,
    },
    "session-sidebar": {
      subtitle: "Grouped agent session rail",
      desc: "Find a session by project, then rename, archive or delete it.",
      props: [
        ["browse / pageSize / locale", "boolean / number / en | zh", "Filter by attention or include searchText. Load additional rows in batches."],
        ["onSearch / onLoadMore", "callbacks", "Supply cumulative results and hasMore, loading, error, onRetry. Search is debounced for 250 ms."],
        ["sessions", "SessionItem[]", "id, title, project?, updatedAt?, unread?, attention?, executorOnline?"],
        ["groupBy", '"project" | "time"', "Group rows by project name or recency bucket"],
        ["activeId, query", "string", "Controlled selection and search filter (+ onQueryChange)"],
        ["onSelect, onRename", "(id, title?) => void", "Select a session or commit an inline rename"],
        ["onArchive, onDelete", "(id: string) => void", "Archive or confirm-delete (+ optional labels)"],
      ],
      code: `<SessionSidebar\n  sessions={sessions}\n  groupBy="project"\n  activeId={activeId}\n  onSelect={setActiveId}\n  onRename={renameSession}\n  onArchive={archiveSession}\n  onDelete={deleteSession} />`,
    },
    "executor-card": {
      subtitle: "CLI executor lifecycle & health",
      desc: "Check installation and sign-in status, then run an executor self-test.",
      props: [
        ["executor", "ExecutorInfo", "id, label, path?, version?, state, model?, sandboxAvailable?, errorReason?"],
        ["onProbe", "(id) => boolean | void | Promise", "Re-detect CLI binary path, version, and auth state"],
        ["onSelfTest", "(id) => boolean | { ok, detail } | void | Promise", "Run an end-to-end health check"],
        ["onToggleEnabled", "(id: string, enabled: boolean) => void", "Enable or disable the executor slot"],
        ["selfTestResult / probing", "{ ok, detail } / boolean", "Controlled self-test output and probe spinner (+ optional labels)"],
      ],
      code: `<ExecutorCard\n  executor={{\n    id: "claude-code", label: "Claude Code",\n    path: "/opt/homebrew/bin/claude",\n    version: "1.0.28", state: "ready",\n    model: "claude-sonnet-4-5",\n    sandboxAvailable: true,\n  }}\n  onProbe={probeCli}\n  onSelfTest={runSelfTest}\n  onToggleEnabled={toggleExecutor} />`,
    },
    "mcp-server-card": {
      subtitle: "MCP endpoint, trust & write-only secrets",
      desc: "Configure the MCP connection, trust level and secrets, then test the server.",
      props: [
        ["server", "McpServerInfo", "id, name, transport, trust, status, tools?, secrets?"],
        ["onTest", "(id) => boolean | { ok, detail } | void | Promise", "Trigger handshake and tool discovery check"],
        ["onToggleTrust", "(id: string, trust: McpTrustLevel) => void", "Switch trust policy tier"],
        ["onTransportChange", "(id, transport) => void", "Switch transport in the host"],
        ["testResult", "{ ok, detail }", "Controlled connection test result"],
        ["onSaveSecret", "(id, name, value) => boolean | void | Promise", "Save a write-only secret. Return false or reject to keep the draft for retry."],
        ["testing / labels", "boolean / McpServerCardLabels", "Controlled test spinner and optional text overrides"],
      ],
      code: `<McpServerCard\n  server={{\n    id: "github", name: "GitHub MCP",\n    transport: "http", trust: "confirm",\n    status: "connected",\n    tools: ["list_prs", "get_diff", "create_issue"],\n    secrets: ["GITHUB_PERSONAL_ACCESS_TOKEN"],\n  }}\n  onToggleTrust={updateTrust}\n  onTransportChange={updateTransport}\n  onSaveSecret={saveSecret}\n  onTest={testServer} />`,
    },
    "agent-metro-map": {
      subtitle: "Multi-agent transit map",
      desc: "Follow trains across shared stations and approve or reject a handoff on the map.",
      props: [
        ["stations", "GridStation[]", "Grid positions (col, row), label, detail and optional waiting or failed status"],
        ["lines", "GridLine[]", "Ordered station IDs, current stop at, model and status"],
        ["onApprove / onReject", "(station) => unknown", "Resolve a waiting station. Update its status in the host."],
        ["onSelect", "(selection) => void", "Station, line or null on close"],
        ["lines without stations", "MetroLine[]", "Original linear view when top-level stations is omitted"],
      ],
      code: `<AgentMetroMap stations={[\n  { id: "a", label: "Start", col: 0, row: 0 },\n  { id: "b", label: "Review", col: 1,\n    row: 1, status: "waiting" },\n]} lines={[{ id: "p", name: "Planner",\n  stations: ["a", "b"], at: "b" }]}\n  onApprove={approve} onReject={reject} />`,
    },
    "web-search-trail": {
      subtitle: "Collapsible sources by query",
      desc: "Toggle sources for each query, or collapse the entire search history.",
      props: [
        ["queries", "SearchTrailQuery[]", "id, query, status ('searching' | 'done'), sources: { id, title, domain, faviconColor? }[]"],
        ["collapsed", "boolean", "Optional controlled collapsed state when all queries are done"],
        ["onToggle", "(collapsed: boolean) => void", "Fired when collapsing to summary or expanding back"],
        ["labels", "WebSearchTrailLabels", "Optional text overrides (English default)"],
      ],
      code: `<WebSearchTrail\n  queries={[\n    { id: "q1", query: "sliding window rate limiter RFC 6585",\n      status: "done",\n      sources: [{ id: "s1", title: "RFC 6585", domain: "ietf.org" }] },\n  ]}\n  onToggle={(collapsed) => setCollapsed(collapsed)} />`,
    },
    "attachment-tray": {
      subtitle: "Upload & parse status tray",
      desc: "Track upload and parsing progress, remove files or retry a failed upload.",
      props: [
        ["variant", "\"compact\" | \"dropzone\"", "Draft attachments or dropzone"],
        ["onUpload", "(file, progress, signal) => Promise<void>", "Report a fraction from 0 to 1. Without it files stay \"ready\" and are never shown as uploaded"],
        ["onChange", "(items: UploadItem[]) => void", "Upload list change"],
        ["accept / maxSize", "string[] / number", "Extensions and maximum bytes per file"],
        ["attachments", "AttachmentItem[]", "id, name, kind ('image' | 'file' | 'code'), size?, status ('uploading' | 'parsing' | 'ready' | 'error'), progress?, truncated?"],
        ["onRemove", "(id: string) => unknown", "Fired from the hover × button"],
        ["onRetry", "(id: string) => unknown", "Fired from the Retry button on failed tiles"],
        ["maxCount", "number", "Attachment limit shown as n/max (default 5)"],
        ["labels", "AttachmentTrayLabels", "Optional text overrides (English default)"],
      ],
      code: `<AttachmentTray variant="dropzone" accept={[".pdf", ".png"]} onUpload={upload} onChange={setFiles} />`,
    },
    "effort-slider": {
      subtitle: "Reasoning effort",
      desc: "Use the arrow keys to change levels or drag the dot slider.",
      props: [
        ["variant", "\"slider\" | \"segmented\"", "Dot slider or segmented buttons"],
        ["value", "string", "Controlled level id"],
        ["defaultValue", "string", "Initial level id when uncontrolled"],
        ["levels", "EffortLevel[]", "id, label, detail? (default Low / Medium / High / XHigh)"],
        ["onChange", "(id: string, level: EffortLevel) => void", "Fired when the level changes"],
        ["labels", "EffortSliderLabels", "Optional text overrides (English default)"],
      ],
      code: `<EffortSlider variant="segmented" defaultValue="medium" onChange={setEffort} />`,
    },
  },
  demos: {
    toolCall: {
      userPrompt: "Test and fix the approval animation.",
      groupLabel: "Ran 3 tools",
      retryLabel: "Retrying file edit",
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
      quota: { used: 41200, limit: 50000, label: "5-hour usage limit", resetsInMinutes: 125 },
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
        { id: "q1", title: "Fix UTF-8 encoding in terminal stream", priority: "high", eta: "~4 min", agent: "Gemini", workerId: "w3" },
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
    browserPreview: {
      url: "https://console.mauvi.dev/webhooks",
      title: "Mauvi Console — Webhooks",
      steps: [
        { id: "bp-1", label: "Filter webhook endpoints", x: 76, y: 13, targetId: "search", value: "invoice.paid", timeLabel: "0.4s" },
        { id: "bp-2", label: "Select invoice.paid route", x: 28, y: 56, targetId: "card-1", timeLabel: "1.1s" },
        { id: "bp-3", label: "Enable retry backoff rule", x: 72, y: 56, targetId: "card-2", timeLabel: "1.9s" },
        { id: "bp-4", label: "Save webhook policy", x: 84, y: 86, targetId: "submit", url: "https://console.mauvi.dev/webhooks?saved=true", timeLabel: "2.7s" },
      ],
    },
    artifactPreview: {
      title: "Rate-Limiter Rollout Spec",
      versions: [
        {
          version: "v1",
          label: "Initial draft",
          timestamp: "18m ago",
          tabs: {
            document: {
              title: "Rate-Limiter Rollout Specification (Draft)",
              subtitle: "Generated by Architect Agent · v1 initial outline",
              sections: [
                {
                  heading: "Summary",
                  paragraphs: [
                    "Initial fixed-window counter proposal for throttling concurrent sub-agent bursts at the API edge.",
                  ],
                  bullets: [
                    "Fixed 60-second counter window per workspace",
                    "Immediate HTTP 429 rejection when counter saturates",
                  ],
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [2],
              content: [
                "export function allowRequest(count: number, max = 60): boolean {",
                "  return count < max;",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "Baseline fixed-window throughput",
              unit: "req/s",
              seriesLabel: "Throughput",
              trendLabel: "Success %",
              points: [
                { label: "00:00", value: 48, trend: 94.0 },
                { label: "04:00", value: 56, trend: 95.2 },
                { label: "08:00", value: 88, trend: 92.8 },
                { label: "12:00", value: 104, trend: 91.5 },
                { label: "16:00", value: 92, trend: 93.4 },
                { label: "20:00", value: 70, trend: 95.8 },
              ],
            },
          },
        },
        {
          version: "v2",
          label: "Sliding window",
          timestamp: "9m ago",
          tabs: {
            document: {
              title: "Rate-Limiter Rollout Specification",
              subtitle: "Generated by Architect Agent · v2 sliding window",
              sections: [
                {
                  heading: "Summary",
                  paragraphs: [
                    "Upgrades fixed counters to sliding-window token buckets to smooth boundary spikes across worker pools.",
                  ],
                  bullets: [
                    "Per-workspace burst cap of 100 req/min",
                    "Retry-After header emitted on throttled responses",
                  ],
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [5],
              content: [
                "export interface BucketConfig {",
                "  capacity: number;",
                "}",
                "export function allowRequest(tokens: number): boolean {",
                "  return tokens >= 1;",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "Sliding-window throughput benchmark",
              unit: "req/s",
              seriesLabel: "Throughput",
              trendLabel: "Success %",
              points: [
                { label: "00:00", value: 58, trend: 97.2 },
                { label: "04:00", value: 74, trend: 98.0 },
                { label: "08:00", value: 106, trend: 98.3 },
                { label: "12:00", value: 128, trend: 98.6 },
                { label: "16:00", value: 119, trend: 98.9 },
                { label: "20:00", value: 88, trend: 99.1 },
              ],
            },
          },
        },
        {
          version: "v3",
          label: "Latest",
          timestamp: "2m ago",
          tabs: {
            document: {
              title: "Rate-Limiter Rollout Specification",
              subtitle: "Generated by Architect Agent · Updated 2m ago",
              sections: [
                {
                  heading: "Summary",
                  paragraphs: [
                    "Introduces sliding-window token buckets at the gateway layer so bursty sub-agent tool loops cannot starve interactive user turns.",
                  ],
                  bullets: [
                    "Per-workspace burst cap of 120 req/min with soft queue spillover",
                    "Idempotency keys preserved across automatic 429 retries",
                    "Zero breaking changes for existing streaming SSE sessions",
                  ],
                  callout: "Rollout recommendation: enable shadow metering for 24 hours before enforcing hard rejections.",
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [7, 8],
              content: [
                "export interface BucketConfig {",
                "  capacity: number;",
                "  refillPerSec: number;",
                "}",
                "",
                "export function allowRequest(tokens: number, cost = 1): boolean {",
                "  if (tokens < cost) return false;",
                "  return Number.isFinite(tokens - cost);",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "P95 gateway throughput & success rate",
              unit: "req/s",
              seriesLabel: "Throughput",
              trendLabel: "Success %",
              points: [
                { label: "00:00", value: 64, trend: 98.4 },
                { label: "04:00", value: 82, trend: 99.1 },
                { label: "08:00", value: 118, trend: 99.4 },
                { label: "12:00", value: 146, trend: 99.6 },
                { label: "16:00", value: 134, trend: 99.7 },
                { label: "20:00", value: 98, trend: 99.8 },
              ],
            },
          },
        },
      ],
    },
    agentMemory: {
      title: "Agent Memory",
      items: [
        { id: "m1", category: "preference", content: "Prefer single-file components with self-contained CSS tokens and zero Tailwind utilities.", confidence: 0.98, source: "DESIGN.md", updatedAt: "15m ago" },
        { id: "m2", category: "project", content: "Production builds run strict tsc --noEmit before Vite bundling on Node 22.", confidence: 0.94, source: "package.json", updatedAt: "1h ago" },
        { id: "m3", category: "fact", content: "Gateway rate limiter enforces 120 requests/min per workspace with Retry-After headers.", confidence: 0.89, source: "PR #42 review", updatedAt: "3h ago" },
        { id: "m4", category: "workflow", content: "Always pause for human approval before pushing tags or mutating remote branches.", confidence: 0.96, source: "Session #18", updatedAt: "Yesterday" },
        { id: "m5", category: "preference", content: "Keep UI animations between 150ms and 260ms ease-out and honor prefers-reduced-motion.", confidence: 0.82, source: "Chat feedback", updatedAt: "2d ago" },
      ],
    },
    scheduleCard: {
      name: "Morning PR & CI Digest",
      cron: "0 9 * * 1-5",
      description: "Weekdays at 9:00 AM",
      timezone: "UTC",
      agent: "Reporter",
      recentRuns: [
        { id: "r1", status: "success", timeLabel: "Mon 09:00", detail: "11.4s · Delivered digest" },
        { id: "r2", status: "success", timeLabel: "Tue 09:00", detail: "9.8s · Delivered digest" },
        { id: "r3", status: "failed", timeLabel: "Wed 09:00", detail: "30.0s · Slack webhook timeout" },
        { id: "r4", status: "success", timeLabel: "Thu 09:00", detail: "12.1s · Recovered & sent" },
        { id: "r5", status: "skipped", timeLabel: "Fri 09:00", detail: "No new commits in window" },
        { id: "r6", status: "success", timeLabel: "Mon 09:00", detail: "10.6s · 4 PRs summarized" },
        { id: "r7", status: "success", timeLabel: "Today 09:00", detail: "8.9s · 6 PRs summarized" },
      ],
    },
    voiceWaveform: {
      transcript:
        "Run the integration suite inside an isolated sandbox, collect any failing snapshots, and draft a concise rollback plan before deploying.",
    },
    citationSources: {
      segments: [
        {
          text: "Sub-agent tool calls run inside ephemeral namespace sandboxes with read-only root mounts by default",
          citations: [1],
        },
        {
          text: ". Outbound network traffic is restricted to allowlisted MCP endpoints and audited per session",
          citations: [2],
        },
        {
          text: ", while memory snapshots are pruned automatically after 24 hours unless pinned to project context",
          citations: [1, 3],
        },
        { text: "." },
      ],
      sources: [
        {
          id: "src-1",
          index: 1,
          title: "Sandbox Isolation & Filesystem Mounts",
          domain: "docs.mauvi.dev",
          snippet:
            "Workers mount the workspace directory with copy-on-write overlays while keeping host credentials outside the container boundary.",
          relevance: 0.96,
          faviconText: "M",
        },
        {
          id: "src-2",
          index: 2,
          title: "MCP Transport Egress Policy Specification",
          domain: "modelcontextprotocol.io",
          snippet:
            "All tool-invoked network requests must match declared server origins and record latency and payload hashes in the session audit log.",
          relevance: 0.91,
          faviconText: "MC",
        },
        {
          id: "src-3",
          index: 3,
          title: "Session Retention & Context Compaction",
          domain: "github.com",
          snippet:
            "Unpinned ephemeral checkpoints expire after 24 hours; project-scoped facts persist in the workspace memory store.",
          relevance: 0.87,
          faviconText: "GH",
        },
      ],
    },
    sandboxCard: {
      name: "sbx-worker-04",
      image: "node:22-slim",
      memoryDetail: "328 / 512 MB",
      files: [
        { path: "src/gateway/rateLimiter.ts", additions: 42, deletions: 8 },
        { path: "src/gateway/rateLimiter.test.ts", additions: 64, deletions: 0 },
        { path: "src/config/limits.json", additions: 5, deletions: 3 },
      ],
      logs: [
        "$ pnpm test src/gateway/rateLimiter.test.ts",
        "✓ sliding-window burst cap allows 120 req/min (14ms)",
        "✓ emits Retry-After header when bucket saturates (9ms)",
        "Test Files  1 passed (1) · Duration 418ms",
      ],
    },
    promptEditor: {
      title: "System Prompt",
      defaultValue: [
        "You are a {{role}} working inside repository {{repo_name}}.",
        "Keep diffs minimal, verify every edge case, and format your final report as {{output_format}}.",
      ].join("\n"),
      variables: [
        { name: "role", value: "Staff TypeScript Reviewer" },
        { name: "repo_name", value: "mauvi-ui" },
        { name: "output_format", value: "concise Markdown bullets" },
      ],
      versions: [
        {
          version: "v2.3",
          label: "Previous",
          content: [
            "You are a {{role}} reviewing changes in {{repo_name}}.",
            "Summarize any findings as plain text.",
          ].join("\n"),
        },
        {
          version: "v2.4",
          label: "Current",
          content: [
            "You are a {{role}} working inside repository {{repo_name}}.",
            "Keep diffs minimal, verify every edge case, and format your final report as {{output_format}}.",
          ].join("\n"),
        },
      ],
    },
    questionWizard: {
      title: "Before I start the migration",
      questions: [
        {
          id: "store",
          title: "Which database should hold the session cache?",
          description: "This decides the driver and the rollback plan.",
          required: true,
          options: [
            { id: "redis", label: "Redis", description: "Fast, ephemeral, already in the stack" },
            { id: "postgres", label: "Postgres", description: "Durable, one less service to run" },
            { id: "sqlite", label: "SQLite", description: "Local file, simplest for a single node" },
          ],
        },
        {
          id: "scope",
          title: "How much of the legacy code may I touch?",
          options: [
            { id: "minimal", label: "Only the cache layer" },
            { id: "adapters", label: "Cache layer and its adapters" },
            { id: "all", label: "Everything that reads sessions" },
          ],
          allowFreeText: true,
        },
        {
          id: "notes",
          title: "Anything else I should know?",
          description: "Optional. Constraints, deadlines or files to avoid.",
        },
      ],
    },
    planWorkbench: {
      advance: "Advance simulation",
      advanceHint: "Moves running → verifying → review and starts unblocked queued items.",
      reset: "Reset",
      flakyNote: "Tip: “Legacy header cleanup” fails verification once, then passes on retry.",
      items: [
        { id: "p1", title: "Extract rate-limit middleware", status: "merged", executor: "claude-code" },
        { id: "p2", title: "Add sliding-window limiter", status: "running", dependsOn: ["p1"], executor: "codex", verifyCommand: "pnpm test limiter" },
        { id: "p3", title: "Wire limiter into gateway routes", status: "queued", dependsOn: ["p2"], executor: "claude-code", conflictFiles: ["src/gateway/routes.ts"] },
        { id: "p4", title: "Update config schema and docs", status: "review", dependsOn: ["p1"], executor: "gemini-cli", verifyCommand: "pnpm test config", conflictFiles: ["src/config/limits.json", "docs/limits.md"] },
        { id: "p5", title: "Load test suite", status: "queued", dependsOn: ["p3", "p4"], executor: "codex", verifyCommand: "pnpm test:load" },
        { id: "p6", title: "Legacy header cleanup", status: "queued", executor: "claude-code", verifyCommand: "pnpm lint" },
      ],
    },
    verificationReport: {
      rerunNote: "Re-run: the rate-limit check passes on the second attempt, the dashboard check still times out.",
      reset: "Reset",
      checks: [
        { id: "v1", name: "Login returns 200 with a session cookie", status: "passed", detail: "POST /api/login → 200 (84ms)\nSet-Cookie: sid=…; HttpOnly; SameSite=Lax", screenshotUrl: demoShot("Login", "ok") },
        { id: "v2", name: "Rate limiter sends Retry-After on 429", status: "failed", category: "assertion", detail: "expected response header Retry-After to be present\nreceived: content-type, x-request-id", screenshotUrl: demoShot("Rate", "bad") },
        { id: "v3", name: "Usage dashboard renders within 2s", status: "failed", category: "timeout", detail: "Timed out after 5000ms waiting for [data-testid=usage-chart]", screenshotUrl: demoShot("Usage", "bad") },
        { id: "v4", name: "Dark theme text contrast ≥ 4.5:1", status: "unverified" },
        { id: "v5", name: "Empty state copy matches the spec", status: "passed", detail: "Heading and hint text equal the approved strings." },
      ],
    },
    diffAnnotation: {
      hint: "Hover a line and click + to add a Fix, Question or Nit. Submit rework to send them.",
      submittedNote: "Rework request sent to the agent.",
      files: [
        {
          path: "src/gateway/rateLimiter.ts",
          lines: [
            { type: "ctx", text: "export function allowRequest(key: string, now = Date.now()) {", oldNo: 12, newNo: 12 },
            { type: "del", text: "  const bucket = counters.get(key) ?? 0;", oldNo: 13 },
            { type: "del", text: "  if (bucket >= MAX_PER_MINUTE) return false;", oldNo: 14 },
            { type: "add", text: "  const hits = (windows.get(key) ?? []).filter((t) => now - t < WINDOW_MS);", newNo: 13 },
            { type: "add", text: "  if (hits.length >= MAX_PER_MINUTE) {", newNo: 14 },
            { type: "add", text: "    return { ok: false, retryAfterMs: WINDOW_MS - (now - hits[0]) };", newNo: 15 },
            { type: "add", text: "  }", newNo: 16 },
            { type: "add", text: "  windows.set(key, [...hits, now]);", newNo: 17 },
            { type: "add", text: "  return { ok: true };", newNo: 18 },
            { type: "ctx", text: "}", oldNo: 15, newNo: 19 },
          ],
        },
        {
          path: "src/gateway/routes.ts",
          lines: [
            { type: "ctx", text: "router.use(async (req, res, next) => {", oldNo: 31, newNo: 31 },
            { type: "add", text: "  const result = allowRequest(req.workspaceId);", newNo: 32 },
            { type: "add", text: "  if (!result.ok) {", newNo: 33 },
            { type: "add", text: "    res.set(\"Retry-After\", String(Math.ceil(result.retryAfterMs / 1000)));", newNo: 34 },
            { type: "add", text: "    return res.status(429).end();", newNo: 35 },
            { type: "add", text: "  }", newNo: 36 },
            { type: "ctx", text: "  next();", oldNo: 32, newNo: 37 },
            { type: "ctx", text: "});", oldNo: 33, newNo: 38 },
          ],
        },
      ],
      annotations: [
        { id: "n1", file: "src/gateway/rateLimiter.ts", lineIndex: 4, kind: "question", text: "Is this window per workspace or per key? The spec says per workspace." },
      ],
    },
    briefingDigest: {
      quota: { used: 5, limit: 8 },
      quietHours: "22:00–08:00",
      simulateInterrupt: "+ Simulate P1 interrupt",
      hint: "Click an item to open it, confirm or dismiss tuning proposals, or simulate a P1 interrupt.",
      openedNote: (title) => `Opened item: "${title}"`,
      confirmedNote: (text) => `Policy updated: ${text}`,
      dismissedNote: (text) => `Dismissed proposal: ${text}`,
      items: [
        {
          id: "b1",
          title: "Choose failover region for session store",
          kind: "decision",
          priority: "normal",
          age: "28m",
          reversible: true,
        },
        {
          id: "b2",
          title: "Drop legacy rate_counters table in production",
          kind: "approval",
          priority: "p1",
          age: "6m",
          reversible: false,
        },
        {
          id: "b3",
          title: "Nightly regression suite passed across 42 suites",
          kind: "info",
          priority: "normal",
          age: "1h",
        },
        {
          id: "b4",
          title: "Approve outbound webhook signing key rotation",
          kind: "approval",
          priority: "normal",
          age: "45m",
          reversible: true,
        },
        {
          id: "b5",
          title: "Pick retry backoff strategy for 429 responses",
          kind: "decision",
          priority: "p1",
          age: "12m",
          reversible: true,
        },
      ],
      extraItem: {
        id: "b6",
        title: "Authorize emergency hotfix tag v0.4.3",
        kind: "approval",
        priority: "p1",
        age: "Just now",
        reversible: false,
      },
      proposals: [
        {
          id: "tp1",
          text: "Auto-approve read-only Postgres EXPLAIN queries during quiet hours.",
        },
        {
          id: "tp2",
          text: "Batch normal-priority info updates into the 08:30 morning digest.",
        },
      ],
    },
    sessionSidebar: {
      groupByAria: "Group sessions by",
      groupByOptions: [
        { value: "project", label: "By project" },
        { value: "time", label: "By time" },
      ],
      frameEyebrow: "Active workspace session",
      onlineChip: "Executor connected",
      offlineChip: "Executor sleeping",
      attentionCallout: "Blocked on you — an approval or question is waiting in this session.",
      readyCallout: "Agent loop healthy — ready for follow-up instructions.",
      emptySelection: "Select or create a session from the sidebar.",
      statusIdle: "Hover a session row to rename, archive, or delete with inline confirmation.",
      statusSelected: (title) => `Switched to "${title}".`,
      statusRenamed: (title) => `Renamed session to "${title}".`,
      statusArchived: (title) => `Archived "${title}".`,
      statusDeleted: (title) => `Deleted "${title}".`,
      sessions: [
        {
          id: "s1",
          title: "Sliding-window rate limiter rollout",
          project: "gateway-v2",
          updatedAt: "4m ago",
          attention: true,
          unread: true,
          executorOnline: true,
        },
        {
          id: "s2",
          title: "Rotate webhook HMAC signing keys",
          project: "gateway-v2",
          updatedAt: "Yesterday",
          executorOnline: true,
        },
        {
          id: "s3",
          title: "Batch 6 human-in-the-loop components",
          project: "mauvi-ui",
          updatedAt: "22m ago",
          unread: true,
          executorOnline: true,
        },
        {
          id: "s4",
          title: "Audit prefers-reduced-motion transitions",
          project: "mauvi-ui",
          updatedAt: "2h ago",
          executorOnline: true,
        },
        {
          id: "s5",
          title: "Migrate live examples to React 19",
          project: "docs-site",
          updatedAt: "Yesterday",
          attention: true,
          executorOnline: false,
        },
        {
          id: "s6",
          title: "Trim cold-start bundle size",
          project: "docs-site",
          updatedAt: "4d ago",
          executorOnline: false,
        },
      ],
    },
    executorCard: {
      switcherAria: "Select CLI executor preset",
      presets: [
        {
          id: "claude-code",
          label: "Claude Code",
          path: "/opt/homebrew/bin/claude",
          version: "1.0.28",
          state: "ready",
          model: "claude-sonnet-4-5",
          sandboxAvailable: true,
        },
        {
          id: "codex-cli",
          label: "Codex CLI",
          path: "/usr/local/bin/codex",
          version: "0.42.1",
          state: "not-logged-in",
          model: "codex-mini-latest",
          sandboxAvailable: true,
          errorReason: "OAuth session expired — run `codex login` or click Probe after signing in.",
        },
        {
          id: "gemini-cli",
          label: "Gemini CLI",
          state: "not-installed",
          sandboxAvailable: false,
          errorReason: "Binary `gemini` not found in /usr/local/bin or ~/.local/bin.",
        },
      ],
      probedReady: (label) => ({
        id: label.toLowerCase().replace(/\s+/g, "-"),
        label,
        path: `/usr/local/bin/${label.split(" ")[0].toLowerCase()}`,
        version: "1.2.0",
        state: "ready",
        model: "default-pro",
        sandboxAvailable: true,
      }),
      selfTestPass: (label, model) => ({
        ok: true,
        detail: `${label} stdio round-trip OK in 38ms${model ? ` · model ${model}` : ""}`,
      }),
      selfTestFail: (_label, reason) => ({
        ok: false,
        detail: reason || "Health check exited with code 1 — verify credentials and binary permissions.",
      }),
      hint: "Switch presets above to inspect each lifecycle state, or click Probe, Self-test, and the Enable switch.",
      noteToggled: (label, enabled) => `${label} ${enabled ? "enabled" : "disabled"}.`,
      noteProbed: (label) => `Probed ${label} — binary and session verified.`,
      noteTested: (label, ok) => `${label} self-test ${ok ? "passed" : "reported an issue"}.`,
    },
    mcpServerCard: {
      switcherAria: "Select MCP server preset",
      servers: [
        {
          id: "github-mcp",
          name: "GitHub MCP",
          transport: "http",
          trust: "confirm",
          status: "connected",
          tools: [
            "list_pull_requests",
            "get_pull_request_diff",
            "create_issue_comment",
            "search_code",
            "get_commit_status",
            "list_workflow_runs",
          ],
          secrets: ["GITHUB_PERSONAL_ACCESS_TOKEN", "WEBHOOK_SIGNING_SECRET"],
        },
        {
          id: "postgres-ro",
          name: "Postgres Warehouse",
          transport: "stdio",
          trust: "read-only",
          status: "error",
          tools: ["query_readonly", "list_schemas", "describe_table", "explain_plan"],
          secrets: ["DATABASE_READONLY_URL"],
        },
      ],
      hint: "Try the controls with a dummy value. This demo simulates saving and connection tests. Never enter a real secret.",
      testOkDetail: (_name, transport, count) =>
        `${transport.toUpperCase()} handshake OK · ${count} tools verified in 31ms`,
      testErrDetail: (name) =>
        `${name} authentication failed — save a valid secret above, then re-test.`,
      noteTrust: (name, trust) => `${name} trust policy updated to "${trust}".`,
      noteSecret: (name, secretName) =>
        `Stored write-only secret ${secretName} for ${name} (value cleared from UI).`,
      noteTested: (name, ok) =>
        `${name} connection test ${ok ? "succeeded" : "failed — save secret to recover"}.`,
    },
    agentMetroMap: {
      lines: [
        {
          id: "research",
          name: "Research",
          stations: [
            { id: "scan", label: "Scan repo", status: "done", detail: "14 files" },
            { id: "trace", label: "Trace APIs", status: "done", detail: "3 routes" },
            { id: "handoff-spec", label: "Spec handoff", status: "done", shared: true, detail: "→ Code" },
            { id: "cite", label: "Cite docs", status: "active", detail: "3 / 4 refs" },
          ],
        },
        {
          id: "code",
          name: "Code",
          stations: [
            { id: "handoff-spec", label: "Spec handoff", status: "done", shared: true, detail: "From Research" },
            { id: "patch", label: "Edit limiter", status: "done", detail: "+84 −12" },
            { id: "test", label: "Run tests", status: "done", detail: "285 / 285" },
            { id: "handoff-pr", label: "PR handoff", status: "done", shared: true, detail: "→ Review" },
          ],
        },
        {
          id: "review",
          name: "Review",
          stations: [
            { id: "handoff-pr", label: "PR handoff", status: "done", shared: true, detail: "From Code" },
            { id: "sandbox", label: "Egress check", status: "done", detail: "Sandbox OK" },
            { id: "gate", label: "Release gate", status: "approval", detail: "Tag v0.5.0" },
            { id: "publish", label: "Publish", status: "queued", detail: "npm & tag" },
          ],
        },
      ],
    },
    webSearchTrail: {
      queries: [
        {
          id: "q1",
          query: "sliding window rate limiter Retry-After RFC 6585",
          status: "done",
          sources: [
            { id: "s1", title: "RFC 6585 — 429 Too Many Requests", domain: "datatracker.ietf.org", faviconColor: "#2f7cf6" },
            { id: "s2", title: "Retry-After HTTP Header Semantics", domain: "developer.mozilla.org", faviconColor: "#0891b2" },
          ],
        },
        {
          id: "q2",
          query: "redis lua token bucket atomic burst quota",
          status: "done",
          sources: [
            { id: "s3", title: "Rate Limiting with Redis & Lua", domain: "redis.io", faviconColor: "#dc2626" },
            { id: "s4", title: "Distributed Token Bucket Architecture", domain: "cloudflare.com", faviconColor: "#f59e0b" },
          ],
        },
        {
          id: "q3",
          query: "motion/react stagger reducedMotion disclosure accessibility",
          status: "done",
          sources: [
            { id: "s5", title: "MotionConfig & Reduced Motion", domain: "motion.dev", faviconColor: "#8b5cf6" },
            { id: "s6", title: "Staggered Variants & Spring Physics", domain: "motion.dev", faviconColor: "#2f7cf6" },
            { id: "s7", title: "WCAG 2.2 Motion & Disclosure Guidance", domain: "w3.org", faviconColor: "#16a34a" },
            { id: "s8", title: "Accessible React 19 UI Primitives", domain: "react.dev", faviconColor: "#0891b2" },
          ],
        },
      ],
    },
    attachmentTray: {
      attachments: [
        { id: "a1", name: "wireframe-v3.png", kind: "image", size: 482000, status: "uploading", progress: 62 },
        { id: "a2", name: "Q3-report.pdf", kind: "file", size: 2400000, status: "parsing" },
        { id: "a3", name: "server.log.ts", kind: "code", size: 912000, status: "ready", truncated: true },
        { id: "a4", name: "brief.docx", kind: "file", size: 128000, status: "error" },
      ],
    },
    effortSlider: {
      levels: [
        { id: "low", label: "Low", detail: "Fastest and cheapest — minimal reasoning, best for simple edits." },
        { id: "medium", label: "Medium", detail: "Balanced speed and depth — the default for everyday tasks." },
        { id: "high", label: "High", detail: "Deeper reasoning — about 2× the tokens and noticeably slower." },
        { id: "xhigh", label: "XHigh", detail: "Maximum effort — highest token spend, for hard multi-step problems." },
      ],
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
    browserPreview: {},
    artifactPreview: {},
    agentMemory: {},
    scheduleCard: {},
    voiceWaveform: {},
    citationSources: {},
    sandboxCard: {},
    promptEditor: {},
    questionWizard: {},
    planWorkbench: {},
    verificationReport: {},
    diffAnnotation: {},
    briefingDigest: {},
    sessionSidebar: {},
    executorCard: {},
    mcpServerCard: {},
    agentMetroMap: {},
    webSearchTrail: {},
    attachmentTray: {},
    effortSlider: {},
  },
  footer: {
    license: "Mauvi UI · MIT License · © 2026 JZDKG",
    note: "The agent views and prompt editor reference Affect UI’s public demos.",
    visitors: "visits",
    privacy: "Anonymous count only, no personal data collected.",
  },
};

type RequiredComponentLabels = {
  [K in keyof ShowcaseComponentLabels]: Required<ShowcaseComponentLabels[K]>;
};

const zhActionLabels = { actionFailed: "操作失败，请重试。", awaitingConfirmation: "等待确认…" };

const zhComponentLabels: RequiredComponentLabels = {
  toolCallCard: {
    waiting: "等待返回结果…",
    statusApproval: "待审批",
    statusAnswer: "待回答",
    retryFailed: "重试失败，请再试一次",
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
    ...zhActionLabels,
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
    ...zhActionLabels,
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
    ...zhActionLabels,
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
    awaitingConfirmation: "等待确认…",
    actionFailed: "操作失败，请重试。",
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
    list: "列表",
    board: "看板",
    needsYou: "待处理",
    feedbackPending: "等待确认…",
    feedbackFailed: "操作失败，请重试。",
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
    statusTodo: "待办",
    statusRunning: "执行中",
    statusDone: "已完成",
    statusFailed: "失败",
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
    ...zhActionLabels,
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
    ...zhActionLabels,
    related: "相关问题",
    stop: "停止生成",
    stopped: "已停止",
    thanks: "感谢你的反馈",
    reasons: ["内容有误", "引用不符", "回答太长"],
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
    lockedActionAria: (actionLabel) => `${actionLabel} 永远先问，已锁定`,
    levelChangedAnnouncement: (dialTitle, levelLabel) => `${dialTitle}已切换为${levelLabel}`,
    lockedNudgeAnnouncement: (actionLabel) => `「${actionLabel}」已锁定，永远先问你，不受自主档位影响`,
  },
  contextUsage: {
    ...zhActionLabels,
    title: "上下文用量",
    usageValueText: (used, limit, pct) => `已用 ${used}，共 ${limit}，占 ${pct}%`,
    progressAria: (title) => `${title}用量`,
    compressed: "已压缩上下文",
    warnDanger: "上下文即将用满，再继续可能截断早期内容。",
    warnHigh: "上下文占用偏高，建议压缩后再继续。",
    compressing: "压缩中…",
    compress: "压缩上下文",
    quotaTitle: "用量限额",
    quotaReset: (relative) => `${relative}后重置`,
    quotaResetAt: (date) => `${date}重置`,
    quotaAria: (title) => `${title}用量`,
  },
  agentBoard: {
    ...zhActionLabels,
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
    ...zhActionLabels,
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
    ...zhActionLabels,
    groupAria: (from, to) => `从 ${from} 交接给 ${to}`,
    arrowAcceptedAria: "已交接给",
    arrowPendingAria: "正在交接给",
    goalHeading: "交接目标",
    contextHeading: "已传递上下文",
    filesHeading: "交接文件",
    missingHeading: "以下内容未能传递",
    waitingStatus: "等待接收…",
    acceptedStatus: "已接收，开始执行",
    simulateAccept: "接收",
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
    thinking: "深度思考",
    webSearch: "联网搜索",
    effort: "推理强度",
    low: "低",
    medium: "中",
    high: "高",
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
    ...zhActionLabels,
    claimDisabledTarget: (name) => `等待 ${name} 空闲`,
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
    ...zhActionLabels,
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
    saveFailed: "保存失败",
    dangerFailed: "操作失败",
    pending: "处理中…",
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
  browserPreview: {
    empty: "暂无浏览步骤",
    secureUrlAria: (url) => `安全页面地址：${url}`,
    reloadAria: "刷新预览并重播操作",
    replay: "重播",
    replayAria: "重播光标轨迹",
    playingBadge: "执行中",
    doneBadge: "已完成",
    viewportAria: (title) => `Agent 浏览器视口：${title}`,
    stepCounter: (current, total) => `第 ${current}/${total} 步`,
    thumbnailsAria: "步骤截图缩略条",
    thumbnailStepAria: (index, label) => `#${index} ${label}`,
    cursorAgentBadge: "Agent",
    skeletonBrand: "控制台",
    skeletonNavOverview: "端点",
    skeletonNavEvents: "投递",
    skeletonNavLogs: "告警",
    skeletonSearchPlaceholder: "筛选端点…",
    skeletonCard1Title: "billing.invoice.paid",
    skeletonCard1Meta: "成功率 99.8% · 均耗时 142 ms",
    skeletonCard2Title: "指数退避重试",
    skeletonCard2Meta: "最多 5 次 · 30s 超时",
    skeletonPrimaryBtn: "保存策略",
    skeletonPrimaryDone: "已保存",
    replayingAnnouncement: "正在重播浏览器光标操作序列",
    stepSelectedAnnouncement: (index, label) => `已切换至第 ${index} 步：${label}`,
    completedAnnouncement: (total) => `已完成全部 ${total} 步浏览器操作`,
  },
  artifactPreview: {
    empty: "暂无生成物",
    downloadFailed: "下载失败",
    tabListAria: "生成物预览视图",
    tabDocument: "文档",
    tabCode: "代码",
    tabChart: "图表",
    versionBadgeAria: (version) => `当前版本 ${version}`,
    versionMenuAria: "选择生成物版本",
    prevVersionAria: "上一版本",
    nextVersionAria: "下一版本",
    copy: "复制内容",
    copied: "已复制",
    copyFailed: "复制失败",
    download: "下载文件",
    downloaded: "已发起下载",
    expand: "展开预览",
    collapse: "收起预览",
    chartAria: (caption, count) => `${caption}（共 ${count} 个数据点）`,
    peakReadout: (peak, unit) => `峰值 ${peak}${unit ? ` ${unit}` : ""}`,
    copiedAnnouncement: "已复制当前生成物内容",
    downloadedAnnouncement: (filename) => `已触发下载 ${filename}`,
    versionChangedAnnouncement: (version) => `已切换到版本 ${version}`,
    expandedAnnouncement: "已展开生成物预览高度",
    collapsedAnnouncement: "已收起生成物预览高度",
  },
  agentMemory: {
    ...zhActionLabels,
    title: "Agent 记忆",
    countBadge: (shown, total) => (shown === total ? `${total} 条` : `${shown} / ${total}`),
    searchPlaceholder: "搜索记忆内容或来源…",
    searchAria: "搜索记忆条目",
    clearSearchAria: "清空搜索关键词",
    filterAria: "按分类筛选记忆",
    filterAll: "全部",
    categoryPreference: "偏好",
    categoryFact: "事实",
    categoryProject: "项目",
    categoryWorkflow: "工作流",
    confidenceAria: (pct) => `置信度 ${pct}%`,
    edit: "编辑",
    editAria: (content) => `编辑记忆：${content}`,
    forget: "遗忘",
    forgetAria: (content) => `遗忘记忆：${content}`,
    save: "保存",
    cancel: "取消",
    editInputAria: "编辑记忆内容",
    emptyStore: "暂无已保存的记忆，Agent 学到的偏好与项目事实会显示在这里。",
    emptyFiltered: "没有匹配当前筛选条件的记忆。",
    clearFilters: "重置筛选",
    editedAnnouncement: "已更新记忆条目",
    forgottenAnnouncement: (content) => `已遗忘记忆：${content}`,
  },
  scheduleCard: {
    ...zhActionLabels,
    copyFailed: "复制失败",
    runFailed: "执行失败",
    activeState: "已启用",
    pausedState: "已暂停",
    toggleAria: (name) => `启停定时任务：${name}`,
    copyCronAria: (cron) => `复制 cron 表达式 ${cron}`,
    copiedCron: "已复制",
    nextRunHeading: "距离下次运行",
    pausedCountdown: "定时已暂停，自动触发已挂起",
    runningNow: "等待运行确认…",
    dueNow: "即将启动…",
    recentRunsHeading: "最近运行",
    runNow: "立即运行",
    runningBtn: "等待确认…",
    justNowLabel: "刚刚",
    manualDoneDetail: "1.2s · 手动运行完成",
    statusSuccess: "成功",
    statusFailed: "失败",
    statusRunning: "运行中",
    statusSkipped: "已跳过",
    runDotAria: (statusLabel, timeLabel, detail) =>
      [timeLabel, statusLabel, detail].filter(Boolean).join(" · "),
    enabledAnnouncement: (name) => `已启用定时任务：${name}`,
    pausedAnnouncement: (name) => `已暂停定时任务：${name}`,
    triggeredAnnouncement: (name) => `已请求立即运行“${name}”`,
  },
  voiceWaveform: {
    statusRecording: "录音中",
    statusPaused: "已暂停",
    statusReady: "已转写",
    statusReplaying: "重播中",
    startAria: "开始语音输入",
    stopAria: "停止语音输入",
    pause: "暂停",
    resume: "继续",
    stop: "停止",
    replay: "重播",
    clear: "清除",
    waveformAria: "实时语音输入波形",
    transcriptHeading: "实时语音转写",
    interimBadge: "识别中",
    emptyHint: "点击左侧麦克风按钮开始语音输入…",
    listeningHint: "正在聆听语音…",
    startedAnnouncement: "已开始语音录音",
    pausedAnnouncement: "已暂停语音录音",
    stoppedAnnouncement: "已停止语音录音",
    replayingAnnouncement: "正在重播语音转写",
    clearedAnnouncement: "已清空转写文本",
  },
  citationSources: {
    headerTitle: "带据回答",
    sourcesCount: (count) => `${count} 处来源`,
    citationAria: (index, title) => (title ? `引用 ${index}：${title}` : `引用 ${index}`),
    relevanceBadge: (pct) => `${pct}% 相关`,
    openSource: "查看来源",
    closePreviewAria: "关闭来源预览",
    showSources: (count) => `展开 ${count} 条引用来源`,
    hideSources: (count) => `收起 ${count} 条引用来源`,
    sourcesRegionAria: "引用来源列表",
    missingSource: "未提供对应引用来源",
    sourceClickedAnnouncement: (title) => `已打开来源：${title}`,
  },
  sandboxCard: {
    pending: "等待确认…",
    actionFailed: "操作失败",
    statusRunning: "运行中",
    statusStopped: "已停止",
    statusStarting: "启动中",
    cpuLabel: "CPU",
    memoryLabel: "内存",
    cpuMeterAria: (pct) => `CPU 占用 ${pct}%`,
    memoryMeterAria: (pct) => `内存占用 ${pct}%`,
    filesHeading: (count) => `文件变更（${count}）`,
    fileDiffAria: (path, add, del) => `${path}：新增 ${add} 行，删除 ${del} 行`,
    terminalHeading: "沙箱终端输出",
    stop: "停止",
    restart: "重启",
    startingBtn: "启动中…",
    stoppedLogLine: "[sandbox] 容器已停止（SIGTERM）",
    restartedLogLine: "[sandbox] 容器已重启 — 已挂载干净隔离层",
    stoppedAnnouncement: (name) => `已停止沙箱 ${name}`,
    restartedAnnouncement: (name) => `已重启沙箱 ${name}`,
  },
  promptEditor: {
    title: "系统提示词",
    templateHeading: "提示词模板",
    editorAria: "提示词模板编辑器",
    variablesHeading: (count) => `变量列表（${count}）`,
    noVariables: "在左侧输入 {{变量名}} 即可自动提取动态变量。",
    variableInputAria: (name) => `${name} 的示例值`,
    variablePlaceholder: (name) => `填写 ${name}…`,
    previewHeading: "实时替换预览",
    compareDiff: "版本对比",
    hideDiff: "收起对比",
    diffHeading: (fromVer, toVer) => `版本差异 ${fromVer} → ${toVer}`,
    diffIdentical: "当前内容与上一版本无行级差异。",
    varsStat: (count) => `${count} 个变量`,
    charsStat: (chars) => `${chars} 字符`,
    tokensStat: (tokens) => `约 ${tokens} tokens`,
  },
  questionWizard: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    variantQuestion: "提问",
    variantPlan: "计划确认",
    variantDecision: "决策",
    progress: (c, t) => `${c} / ${t}`,
    reviewTitle: "确认你的回答",
    reviewHint: "核对后提交，也可以返回修改任意一项。",
    stepAria: (n, title, state) =>
      `第 ${n} 步：${title}${state === "done" ? "（已回答）" : state === "current" ? "（当前）" : ""}`,
    optionsAria: (title) => `「${title}」的选项`,
    optionShortcutHint: "按 1–9 快速选择",
    freeTextPlaceholder: "或用自己的话回答…",
    freeTextAria: "用自己的话回答",
    back: "上一步",
    skip: "跳过",
    next: "下一步",
    review: "去确认",
    submit: "提交回答",
    submitting: "提交中…",
    cancel: "取消",
    edit: "修改",
    skippedValue: "已跳过",
    unansweredValue: "未回答",
    required: "必答",
    doneTitle: (a, t) => `已回答 ${a} / ${t} 个问题`,
    reopen: "修改回答",
    announceStep: (c, t, title) => `第 ${c} / ${t} 题：${title}`,
    announceSubmitted: "回答已提交",
  },
  planWorkbench: {
    ...zhActionLabels,
    title: "计划工作台",
    progress: (m, t) => `已合并 ${m} / ${t}`,
    progressAria: (m, t) => `${t} 项中已合并 ${m} 项`,
    statusQueued: "排队中",
    statusRunning: "运行中",
    statusVerifying: "验证中",
    statusReview: "待评审",
    statusMerged: "已合并",
    statusDiscarded: "已丢弃",
    statusFailed: "失败",
    verify: "验证",
    review: "评审",
    merge: "合并",
    discard: "丢弃",
    retry: "重试",
    pauseDispatch: "暂停派发",
    resumeDispatch: "恢复派发",
    dispatchPausedNote: "派发已暂停——排队中的任务不会启动。",
    blockedBy: (t) => `等待 ${t}`,
    dependsOnAria: (t) => `依赖 ${t}`,
    conflictsHeading: (n) => `冲突文件（${n}）`,
    conflictFileAria: (p) => `冲突文件 ${p}`,
    empty: "暂无工作项。",
    actionAria: (a, t) => `${a}：${t}`,
    statusAnnouncement: (t, s) => `${t} 现在${s}`,
  },
  verificationReport: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    title: "验收报告",
    passed: "通过",
    failed: "失败",
    unverified: "未验证",
    running: "运行中",
    summaryAria: (p, f, u, t) => `${t} 项检查中 ${p} 项通过、${f} 项失败、${u} 项未验证`,
    ringCaption: "通过",
    rerun: "重新运行",
    rerunning: "运行中…",
    archive: "归档证据",
    archived: "已归档",
    expandAria: (n) => `展开或收起 ${n} 的详情`,
    detailHeading: "详情",
    evidenceHeading: "证据",
    screenshotAlt: (n) => `${n} 的截图证据`,
    openScreenshot: "查看大图",
    noDetail: "暂无更多详情。",
    empty: "暂无验收检查。",
    announceDone: (p, f, u) => `验收已更新：${p} 通过，${f} 失败，${u} 未验证`,
    announceArchived: "证据已归档",
  },
  diffAnnotation: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    kindFix: "修复",
    kindQuestion: "疑问",
    kindNit: "细节",
    annotate: (n) => `批注第 ${n} 行`,
    kindPickerAria: "批注类型",
    placeholder: "说明需要修改的地方…",
    add: "添加批注",
    cancel: "取消",
    composerHint: "⌘/Ctrl + Enter 添加 · Esc 取消",
    fileToggleAria: (p, e) => `${e ? "收起" : "展开"} ${p}`,
    fileStats: (a, d) => `+${a} −${d}`,
    lineAdded: "新增",
    lineRemoved: "删除",
    threadAria: (c) => `此行有 ${c} 条批注`,
    summaryEmpty: "暂无批注。悬停某一行并点击 + 开始。",
    summary: (t, f, q, n) => `${t} 条批注 · ${f} 修复 · ${q} 疑问 · ${n} 细节`,
    submit: "提交返工",
    submitted: "已请求返工",
    announceAdded: (k) => `已添加「${k}」批注`,
    announceSubmitted: (c) => `已提交返工请求，共 ${c} 条批注`,
    empty: "没有变更文件。",
  },
  briefingDigest: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    title: "简报摘要",
    decisionsCount: (c) => `${c} 项决策`,
    approvalsCount: (c) => `${c} 项审批`,
    quietHoursChip: (h) => `免打扰 ${h}`,
    quietHoursAria: (h) => `免打扰时段 ${h}`,
    quotaLabel: "每日打扰配额",
    quotaValue: (u, l) => `已用 ${u} / ${l}`,
    quotaAria: (u, l) => `每日打扰配额：已使用 ${u} / ${l}`,
    kindDecision: "决策",
    kindApproval: "审批",
    kindInfo: "通知",
    priorityP1: "P1",
    reversible: "可回滚",
    irreversible: "不可逆",
    openItemAria: (t) => `打开 ${t}`,
    itemsListAria: "简报事项列表",
    proposalsHeading: (c) => `策略调优建议（${c}）`,
    confirmProposal: "采纳",
    dismissProposal: "忽略",
    confirmProposalAria: (t) => `采纳建议：${t}`,
    dismissProposalAria: (t) => `忽略建议：${t}`,
    emptyItems: "当前没有阻塞在你这里的事项，Agent 正按策略运行。",
    announceItemOpened: (t) => `已打开「${t}」`,
    announceProposalConfirmed: (t) => `已采纳建议：${t}`,
    announceProposalDismissed: (t) => `已忽略建议：${t}`,
  },
  sessionSidebar: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    sidebarAria: "Agent 会话列表",
    searchPlaceholder: "搜索会话…",
    searchAria: "搜索会话",
    clearSearchAria: "清空搜索词",
    clearSearch: "清除筛选",
    groupToday: "今天",
    groupYesterday: "昨天",
    groupEarlier: "更早",
    ungroupedProject: "默认项目",
    unreadAria: "有未读更新",
    attentionBadge: "等你处理",
    rename: "重命名",
    renameAria: (t) => `重命名 ${t}`,
    renameInputAria: "会话标题",
    saveRename: "保存标题",
    archive: "归档",
    archiveAria: (t) => `归档 ${t}`,
    delete: "删除",
    deleteAria: (t) => `删除 ${t}`,
    confirmDeletePrompt: "确认删除此会话？",
    confirmDelete: "删除",
    cancel: "取消",
    emptySessions: "暂无活跃会话。",
    emptyFiltered: "没有匹配的会话。",
    executorOnline: "执行器在线",
    executorOffline: "执行器离线",
    executorCount: (online, total) => `${online} / ${total} 在线`,
    announceSelected: (t) => `已切换到会话：${t}`,
    announceRenamed: (t) => `会话已重命名为：${t}`,
    announceArchived: (t) => `已归档会话：${t}`,
    announceDeleted: (t) => `已删除会话：${t}`,
  },
  executorCard: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    stateReady: "就绪",
    stateNotInstalled: "未安装",
    stateNotLoggedIn: "未登录",
    stateDisabled: "已停用",
    stateError: "异常",
    enabledLabel: "已启用",
    disabledLabel: "已停用",
    toggleAria: (label) => `启停执行器 ${label}`,
    pathLabel: "路径",
    pathUnset: "未在 $PATH 中找到",
    versionLabel: "版本",
    versionUnset: "—",
    modelLabel: "模型",
    sandboxAvailable: "沙箱可用",
    sandboxUnavailable: "无沙箱隔离",
    sandboxUnknown: "沙箱未检测",
    probe: "探测环境",
    probing: "探测中…",
    selfTest: "自检",
    selfTesting: "自检中…",
    selfTestPassed: "自检通过",
    selfTestFailed: "自检失败",
    defaultPassDetail: (label) => `${label} 已响应`,
    defaultFailDetail: (label, state) =>
      state === "not-logged-in"
        ? `${label} 登录态缺失，请在终端完成登录授权`
        : state === "not-installed"
          ? `未能在系统 PATH 中定位 ${label} 可执行文件`
          : `${label} 健康检查返回非零退出码`,
    announceEnabled: (label) => `已启用执行器 ${label}`,
    announceDisabled: (label) => `已停用执行器 ${label}`,
    announceProbed: (label) => `已完成执行器探测：${label}`,
    announceSelfTest: (label, ok, detail) =>
      `${label} 自检${ok ? "通过" : "失败"}：${detail}`,
  },
  mcpServerCard: {
    ...zhActionLabels,
    actionFailed: "操作未完成，请重试。",
    statusConnected: "已连接",
    statusDisconnected: "未连接",
    statusError: "连接异常",
    transportLabel: "传输协议",
    transportGroupAria: (name) => `${name} 传输协议`,
    transportStdio: "stdio",
    transportHttp: "http",
    transportSse: "sse",
    trustLabel: "信任级别",
    trustGroupAria: (name) => `${name} 信任级别`,
    trustReadOnly: "只读",
    trustConfirm: "需确认",
    trustWrite: "允许写入",
    toolsHeading: (count) => `可用工具（${count}）`,
    toolsEmpty: "当前服务未声明任何工具。",
    secretsHeading: (count) => `密钥配置（${count}）`,
    secretWriteOnlyTag: "仅写入",
    secretSavedTag: "已保存",
    secretPlaceholder: "输入新密钥值（保存后不回显）…",
    secretInputAria: (secretName) => `设置密钥 ${secretName} 的仅写入值`,
    secretSave: "保存",
    secretSaving: "保存中…",
    secretSaveAria: (secretName) => `保存密钥 ${secretName}`,
    testConnection: "测试连接",
    testingConnection: "测试中…",
    testPassed: "握手成功",
    testFailed: "连接失败",
    defaultTestPassDetail: (name, transport) => `${name} 已通过 ${transport.toUpperCase()} 响应`,
    defaultTestFailDetail: (name) =>
      `无法连接 ${name} 端点，请检查传输配置或密钥凭证`,
    announceTransportChanged: (name, transportLabel) =>
      `${name} 传输协议已切换为 ${transportLabel}`,
    announceTrustChanged: (name, trustLabel) =>
      `${name} 信任级别已切换为 ${trustLabel}`,
    announceSecretSaved: (secretName) => `已保存仅写入密钥 ${secretName}`,
    announceTestResult: (name, ok, detail) =>
      `${name} 连接测试${ok ? "通过" : "失败"}：${detail}`,
  },
  agentMetroMap: {
    title: "Agent 地铁图",
    mapAria: "多 Agent 工作流地铁图",
    linesSummary: (lineCount, activeCount) =>
      activeCount > 0 ? `${lineCount} 条线路 · ${activeCount} 站进行中` : `${lineCount} 条线路`,
    statusDone: "已完成",
    approvalsSummary: count => `${count} 站待审批`,
    statusActive: "进行中",
    statusWaiting: "等待中",
    statusQueued: "排队中",
    statusApproval: "待审批",
    statusFailed: "失败",
    sharedTag: "交接站",
    approve: "批准",
    approveAria: (lineName, stationLabel) => `批准「${lineName}」线路的「${stationLabel}」站`,
    lineFocusAria: (lineName, doneCount, totalCount) =>
      `${lineName}线路，已完成 ${doneCount} / ${totalCount} 站`,
    stationAria: (lineName, stationLabel, statusLabel, shared, detail) =>
      `${lineName} — ${stationLabel}：${statusLabel}${shared ? "，共享交接站" : ""}${detail ? `（${detail}）` : ""}`,
    legendDone: "已完成",
    legendActive: "进行中",
    legendApproval: "人工审批",
    legendQueued: "排队中",
    legendShared: "交接换乘",
    empty: "暂无 Agent 线路",
    approvalWaiting: "等待确认…",
    approvalFailed: "审批失败，请重试。",
    approvedAnnouncement: (lineName, stationLabel) =>
      `已批准「${lineName}」线路的「${stationLabel}」站`,
  },
  webSearchTrail: {
    title: "搜索轨迹",
    trailAria: "网页搜索轨迹",
    searchingBadge: "检索中…",
    summary: (n, m) => `${n} 次搜索 · ${m} 处来源`,
    expandAria: (summaryText) => `展开搜索轨迹（${summaryText}）`,
    collapse: "收起",
    collapseAria: "收起搜索轨迹为摘要",
    querySearchingAria: (query) => `正在检索：${query}`,
    sourceUnit: () => "处来源",
    queryDoneAria: (query, count) => `已检索：${query}（${count} 处来源）`,
    empty: "暂无搜索记录",
    collapsedAnnouncement: (summaryText) => `已折叠搜索轨迹：${summaryText}`,
    expandedAnnouncement: "已展开搜索轨迹",
  },
  attachmentTray: {
    title: "附件",
    retry: "重试",
    truncated: "截断",
    actionFailed: "操作失败，请重试。",
    parsing: "解析中…",
    failed: "上传失败",
    remove: (name) => `移除 ${name}`,
    retryAria: (name) => `重试 ${name}`,
    uploadingAria: (name, pct) => `正在上传 ${name}，${pct}%`,
    count: (n, max) => `${n}/${max}`,
    overLimit: (max) => `最多 ${max} 个附件，请移除多余的再发送。`,
    empty: "暂无附件",
  },
  effortSlider: {
    title: "思考强度",
    ariaLabel: "模型思考强度",
  },
};

const zh: ShowcaseMessages = {
  meta: {
    htmlLang: "zh-CN",
    title: "Mauvi UI · 给 AI Agent 产品的开源 React 组件库",
    description:
      "73 个面向 AI Agent 界面的 MIT 开源 React 组件：工具调用、审批收件箱、活动日志、耗时瀑布、多 Agent 协作等。",
  },
  topbar: {
    search: "查找组件",
    close: "关闭",
    noResults: "没有匹配的组件",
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
        { id: "session-grants", label: "会话授权" },
        { id: "interrupted-panel", label: "中断恢复" },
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
        { id: "context-compaction", label: "上下文压缩" },
        { id: "cost-card", label: "成本卡" },
        { id: "reasoning-summary", label: "思考摘要" },
        { id: "evidence-feedback", label: "证据反馈" },
        { id: "rework-comparison", label: "返工对照" },
        { id: "artifact-card", label: "交付文件" },
        { id: "delivery-pdf-preview", label: "PDF 阅读" },
        { id: "ticket-result-panel", label: "成果验收" },
        { id: "retry-task-form", label: "任务重试" },
        { id: "research-task-settings", label: "研发任务" },
        { id: "plan-changes", label: "计划变更" },
        { id: "plan-dock-tray", label: "计划进度托盘" },
        { id: "plan-draft-editor", label: "计划草稿" },
        { id: "plan-input-context", label: "规划依据" },
        { id: "plan-exploration", label: "规划探索" },
        { id: "thread-transcript", label: "对话记录" },
        { id: "agent-steering", label: "追加指令" },
        { id: "agent-queue", label: "任务队列" },
        { id: "agent-health-card", label: "健康卡" },
        { id: "usage-chart", label: "用量图表" },
        { id: "browser-preview", label: "浏览器预览" },
        { id: "artifact-preview", label: "生成物预览" },
        { id: "agent-memory", label: "Agent 记忆" },
        { id: "schedule-card", label: "定时任务" },
        { id: "sandbox-card", label: "沙箱环境" },
        { id: "verification-report", label: "验收报告" },
        { id: "briefing-digest", label: "简报摘要" },
        { id: "executor-card", label: "执行器" },
        { id: "mcp-server-card", label: "MCP 服务" },
        { id: "agent-metro-map", label: "地铁图" },
        { id: "web-search-trail", label: "搜索轨迹" },
      ],
    },
    {
      id: "chat",
      label: "对话",
      items: [
        { id: "thinking-loader", label: "思考状态" },
        { id: "ai-answer", label: "流式回答" },
        { id: "message-actions", label: "消息操作" },
        { id: "workspace-picker", label: "工作目录" },
        { id: "markdown-message", label: "Markdown 消息" },
        { id: "table-block", label: "数据表格" },
        { id: "chat-composer", label: "输入框" },
        { id: "model-picker", label: "模型选择" },
        { id: "command-menu", label: "命令面板" },
        { id: "streaming-text", label: "流式文本" },
        { id: "voice-waveform", label: "语音波形" },
        { id: "citation-sources", label: "引用来源" },
        { id: "prompt-editor", label: "提示词编辑" },
        { id: "question-wizard", label: "问题向导" },
        { id: "plan-workbench", label: "计划工作台" },
        { id: "session-sidebar", label: "会话侧栏" },
        { id: "attachment-tray", label: "附件托盘" },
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
        { id: "effort-slider", label: "思考强度" },
        { id: "diff-annotation", label: "差异批注" },
      ],
    },
  ],
  hero: {
    title: "AI Agent 的 React 组件库",
    subtitle: "73 个开源组件——npm 整库、shadcn registry 单装，或复制源码。",
    tryDemo: "试用工具卡片",
  },
  sectionUi: {
    source: "源码",
    install: "安装",
    installTitle: (name) => `安装 ${name}`,
    installHint: "在 React 19 项目中运行以下命令，自动添加所需文件和依赖。",
    manual: "手动安装时，将以下文件放入 components/mauvi-ui/ 目录。",
    motion: "手动安装还需运行 npm install motion。",
    copy: "复制命令",
    copied: "已复制",
    copyFailed: "无法访问剪贴板，请手动复制上方命令。",
    usage: "用法",
    props: "参数",
    demo: "交互演示",
    exampleHint: "按项目调整导入路径，自行提供数据和回调。",
    resetDemo: "重置演示",
    propCol: "Prop",
    typeCol: "类型",
    descCol: "说明",
    usageFilename: (name) => `${name} 用法`,
  },
  sections: {
    "tool-call-card": {
      subtitle: "工具调用卡片",
      keywords: "错误 失败 重试",
      desc: "展开查看参数和结果、重试失败的调用，或在组头查看待审批和待回答的数量。",
      props: [
        ["name", "string", "工具名"],
        ["summary", "string", "一行摘要"],
        ["status", '"running" | "done" | "error" | "approval" | "answer"', "执行状态。等待时暂停计时"],
        ["variant / locale", '"default" | "compact" / "en" | "zh"', "在组或单卡上启用紧凑布局和语言"],
        ["showCounts", "boolean", "统计直接子卡片与 Fragment 中的失败及等待数量"],
        ["detail", "ReactNode", "显示问题记录等额外详情"],
        ["args / result", "unknown", "展开后 JSON 展示"],
        ["onRetry", "() => void", "报错重试回调"],
        ["open / onOpenChange", "boolean / callback", "控制单卡或工具组的展开状态"],
        ["openOnError", "boolean", "出错时展开，手动切换优先"],
        ["startedAt", "number", "开始时间戳，单位为毫秒"],
      ],
      code: `<ToolCallGroup variant="compact" locale="zh" label="运行了 1 个工具" durationMs={2040}>\n  <ToolCallCard name="shell"\n    summary="pnpm test:fast"\n    status="done" durationMs={2040}\n    args={{ cmd: "pnpm test:fast" }} />\n</ToolCallGroup>`,
    },
    "decision-inbox": {
      subtitle: "审批收件箱",
      desc: "逐项处理待审批的请求，查看已作出的决定。",
      props: [
        ["items", "DecisionItem[]", "待决事项"],
        ["onDecide", "(id, action) => void", "决定回调"],
        ["emptyText", "string", "空状态文案"],
      ],
      code: `<DecisionInbox items={[\n  { id: "1", title: "允许运行 shell 命令？",\n    detail: "pnpm build",\n    actions: ["批准", "拒绝"] },\n]} onDecide={handle} />`,
    },
    "thinking-loader": {
      subtitle: "思考状态",
      desc: "查看 Agent 当前的工作阶段，切换到完成状态。",
      props: [
        ["phases", "string[]", "轮换阶段文案"],
        ["done", "boolean", "完成态"],
        ["intervalMs", "number", "每阶段毫秒"],
        ["phase / loop", "number / boolean", "从零开始的受控阶段或自动循环"],
        ["size / variant", "sm, md / pill, plain", "尺寸与胶囊或纯文本样式"],
      ],
      code: `<ThinkingLoader\n  phases={["正在思考", "读取上下文"]}\n  done={finished} />`,
    },
    "message-actions": {
      subtitle: "消息操作条",
      desc: "复制、评价或重新生成回答，切换查看不同版本。",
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
      desc: "查看高亮代码，复制完整示例或终端命令。",
      props: [
        ["code", "string", "代码内容"],
        ["filename", "string", "文件名"],
        ["highlightLines", "number[]", "重点行号"],
        ["variant", '"card"|"shell"', "卡片或裸形态"],
        ["wrap / maxHeight", "boolean / CSS length", "长行换行与滚动区域限高"],
        ["copyable / onCopy", "boolean / callback", "复制按钮与复制成功回调"],
      ],
      code: `<CodeBlock filename="agent.ts"\n  highlightLines={[4]}\n  code={source} />`,
    },
    "agent-activity-log": {
      subtitle: "活动日志",
      desc: "按时间查看各个 Agent 的操作，处理等待审批的步骤。",
      props: [
        ["runId", "string", "每次运行使用新 ID，重置进度和回答"],
        ["entries", "ActivityEntry[]", "日志条目"],
        ["task", "string", "头栏任务名"],
        ["intervalMs", "number", "入场节奏"],
        ["onAnswer", "(entry, answer) => void", "提问回答回调"],
      ],
      code: `<AgentActivityLog runId={runId}\n  task="加审批收件箱"\n  entries={[\n    { id: "1", kind: "read", group: "Plan",\n      agent: "Builder", action: "read",\n      chip: "DESIGN.md" },\n  ]} />`,
    },
    "segmented-control": {
      subtitle: "分段选择",
      desc: "切换权限、统计范围和视图，比较三种选项样式。",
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
      desc: "逐条关闭通知，或在数据旁显示刷新失败提示与重试按钮。",
      props: [
        ["variant", '"stack" | "cards"', "可展开堆叠或分层卡片"],
        ["ErrorNotice", "message / stale / onRetry", "重试期间保持上次成功的数据"],
        ["InlineNotice", "tone / title / children", "信息、成功或错误反馈"],
        ["items", "NotificationItem[]", "通知（badge/actionLabel）"],
        ["autoDismissMs", "number", "自动消失毫秒，0 关闭"],
        ["onAction", "(id) => void", "行动钮回调"],
      ],
      code: `<NotificationStack variant="cards" items={[\n  { id: "1", badge: "额度到账",\n    title: "OpenHands $100 已到账",\n    actionLabel: "查看 LLM Key" },\n]} />`,
    },
    "interrupted-panel": {
      subtitle: "核对与恢复",
      desc: "停止、续写或调整运行中的指令。切换至 Mauvi 场景可核对工具执行结果，避免重复执行。",
      props: [
        ["taskId", "string", "当前任务标识"],
        ["checkpoint", "TaskCheckpointInfo", "执行阶段必须核对调用 ID 和执行结果"],
        ["onContinue", "(taskId) => unknown", "从安全检查点重新排队"],
        ["onResolve", "(taskId, callId, outcome) => unknown", "记录已执行结果或重新请求审批"],
        ["onChanged", "() => void", "成功后通知宿主刷新"],
      ],
      code: `<InterruptedPanel taskId={taskId}\n  checkpoint={checkpoint}\n  onContinue={continueTask}\n  onResolve={resolveEffect}\n  onChanged={reload} />`,
    },
    "session-grants": {
      subtitle: "本会话已授权",
      desc: "选择 Mauvi 场景查看本会话已授予的权限，在对应行确认撤销。失败时保留该行并可重试。",
      props: [
        ["grants", "SessionGrant[]", "当前会话的授权记录，空列表自动隐藏"],
        ["threadId", "string", "切换会话时重置确认和提交状态"],
        ["onRevoke", "(grantKey) => unknown", "只撤销一条。返回 true 或 Promise 表示确认，返回 false 或抛错可重试。无返回值时授权仍留在清单中"],
        ["onChanged", "() => void", "成功后通知宿主刷新"],
        ["open / defaultOpen", "boolean", "受控或初始展开状态"],
      ],
      code: `<SessionGrants threadId={threadId}\n  grants={grants} defaultOpen\n  onRevoke={key => revoke(threadId, key)}\n  onChanged={reload} />`,
    },
    "approval-card": {
      subtitle: "行动审批卡",
      desc: "核对命令和风险，再批准或拒绝。卡片内可用 Ctrl/⌘ + Enter 批准，Esc 拒绝。",
      props: [
        ["requestId", "string", "每次审批使用新 ID，重置决定和计时"],
        ["title / agent", "string", "动作标题与发起者"],
        ["risk", '"low"|"medium"|"high"', "风险等级"],
        ["preview / details", "ReactNode / array", "自定义预览和明细行"],
        ["editableFields", "ApprovalField[]", "修改后只能批准本次，支持还原"],
        ["allowSessionGrant / allowAlways", "boolean", "配合 onDecision 明确开启会话或长期授权"],
        ["onDecision", "(decision: ApprovalDecision) => unknown", "批准时携带授权范围和修改参数。返回 true 或 Promise 表示确认，返回 false 可重试，无返回值时等待 status 更新。优先于 onDecide"],
        ["expired / expiresAt / onRecheck", "boolean / ISO 或毫秒时间戳 / 回调", "过期后禁止决定。服务端重检通过后更换 requestId"],
        ["timeoutSec", "number", "倒计时秒数，0 关闭"],
        ["onDecide / onUndo", "回调", "回执规则同 onDecision，仅传入 onUndo 时显示撤销按钮"],
      ],
      code: `<ApprovalCard requestId={requestId}\n  agent="Builder" risk="high"\n  title="执行 shell 命令"\n  preview="$ git push origin main"\n  timeoutSec={30}\n  onDecide={(ok) => decide(requestId, ok)} />`,
    },
    "agent-inbox": {
      subtitle: "后台任务收件箱",
      desc: "筛选后台任务，展开查看进度、审批请求或错误。",
      props: [
        ["allStates / pageSize / locale", "boolean / number / en | zh", "显示七种任务筛选。翻页或切换看板后仍可定位展开项。"],
        ["tasks", "InboxTask[]", "任务列表"],
        ["onAction", "(id, action) => unknown", "返回布尔值或 Promise。结果为 false 或抛错时可重试。同步无返回值时等待任务更新。"],
        ["title", "string", "头栏标题"],
        ["view / defaultView", "\"list\" | \"board\"", "受控视图或初始视图"],
        ["onViewChange", "(view) => void", "列表与看板切换回调"],
      ],
      code: `<AgentInbox tasks={[\n  { id: "1", title: "跑快速回归",\n    executor: "claude-code",\n    status: "waiting", timeLabel: "2 分钟前",\n    steps: ["读取 DESIGN.md"] },\n]} onAction={handle} />`,
    },
    "agent-tree": {
      subtitle: "子 Agent 树",
      desc: "跟踪并行分支和累计费用，在卡片上审批、拒绝或重试。",
      props: [
        ["root", "TreeAgent", "提供 task 和各节点自身费用，自动汇总后代。"],
        ["now", "number", "与 started 和 ended 使用同一毫秒时钟"],
        ["onResolve", "(node, action) => unknown", "批准、拒绝、重试或忽略。返回 false 或抛错时保留操作面板。"],
        ["onSelect", "(node) => void", "启用卡片选择"],
        ["collapsed / onCollapsedChange", "string[] / callback", "受控折叠分支"],
        ["root / onToggle", "AgentNode / callback", "不传 task 时保留原有树形列表"],
      ],
      code: `<AgentTree locale="zh" root={{\n  id: "root", name: "Lead", task: "Launch",\n  status: "running", cost: 0.12,\n  children: [{ id: "copy", name: "Writer",\n    task: "Write copy", status: "waiting",\n    ask: "Publish this draft?" }],\n}} onResolve={(node, action) =>\n  resolveTask(node.id, action)} />`,
    },
    "trace-waterfall": {
      subtitle: "耗时瀑布",
      desc: "在实时时间轴中查看并行调用、词元用量、错误和最慢步骤。",
      props: [
        ["root", "RunSpan", "嵌套调用树，start 和 end 为相对起点的毫秒数"],
        ["now / startedAt", "number", "传入已运行毫秒数，或给内置时钟传入起始时间戳。"],
        ["markSlowest / minRange", "boolean / number", "标记最慢的已完成工具或模型调用并设置最小时间范围。"],
        ["collapsed / onCollapsedChange", "string[] / callback", "左右方向键折叠或展开分支"],
        ["openId / onOpenChange", "string | null / callback", "固定步骤详情，查看输入、输出或错误"],
        ["spans / onToggle", "TraceSpan[] / callback", "原有 parentId 扁平调用列表"],
      ],
      code: `<TraceWaterfall locale="zh" root={{\n  id: "run", name: "Plan", kind: "agent",\n  start: 0, status: "running",\n  children: [{ id: "q", name: "Search",\n    kind: "tool", status: "done",\n    start: 100, end: 1600, cost: 0.01 }],\n}} startedAt={runStartTime} />`,
    },
    "agent-plan": {
      subtitle: "任务计划与进度",
      desc: "拖动或按 Alt 加方向键调整顺序。回车重命名，Esc 取消。切换到只读任务进度可模拟宿主更新。",
      props: [
        ["mode=\"plan\"", "DraftStepsProps", "与 PlanDraftEditor 共用的五步演示。传 steps 与 onChange 或 defaultSteps，提供 status、onRun、onRetry、onCancel。"],
        ["mode=\"progress\"", "TaskProgressStep[]", "只读步骤传 id、description 与 pending、in_progress、completed 之一。"],
        ["title / locale", "string / en | zh", "计划标题和界面语言。"],
        ["mode=\"classic\"", "PlanStep[]", "原有 steps、running、labels 和 onChange 接口。传 readOnly 可关闭所有操作。"],
      ],
      code: `<AgentPlan mode="progress" steps={progress.steps} locale="zh" />`,
    },
    "workspace-picker": {
      subtitle: "工作目录",
      desc: "展开目录树、搜索最近项目、逐层浏览或直接输入绝对路径。",
      props: [
        ["mode", "\"picker\" | \"tree\"", "工作目录选择器或目录树"],
        ["items", "WorkspaceNode[]", "目录树节点，ID 唯一"],
        ["value", "string", "当前目录"],
        ["recent", "string[]", "最近项目路径"],
        ["browse", "(path, signal) => Promise<WorkspaceDirectory>", "逐层读取目录，省略路径时打开主目录"],
        ["onChange", "(path, signal) => Promise<void>", "等待宿主确认后再切换"],
      ],
      code: `<WorkspacePicker locale="zh" value={workspace} recent={recent} browse={browse} onChange={switchWorkspace} />`,
    },
    "markdown-message": {
      subtitle: "流式回答",
      desc: "阅读带表格的回答、复制代码或查看任务。切换场景可体验流式代码。",
      props: [
        ["text", "string", "Markdown 原文"],
        ["streaming", "boolean", "新增文字逐词淡入"],
        ["onOpenTaskReference", "(ref) => void", "打开经校验的任务引用"],
        ["highlightLines", "number[]", "高亮行号，从 1 开始"],
      ],
      code: `<MarkdownMessage text={reply} streaming={running} onOpenTaskReference={openTask} locale="zh" />`,
    },
    "table-block": {
      subtitle: "选取与导出",
      desc: "排序和勾选行，复制为 Markdown 或 CSV。在 Design Stack 中双击单元格编辑。",
      props: [
        ["table", "MarkdownTable", "表头与数据行"],
        ["editable", "boolean", "开启单元格编辑、历史记录和行操作"],
        ["showExport", "boolean", "只读模式默认显示导出"],
        ["onCopy", "(text, format) => void", "自定义剪贴板写入"],
      ],
      code: `<TableBlock table={table} showExport locale="zh" />`,
    },
    "chat-composer": {
      subtitle: "提示词输入框",
      desc: "输入任务，选择审批权限和模型，关联应用或工作目录。",
      props: [
        ["variant", "\"agent\" | \"classic\"", "默认使用 Agent 版。传入 MCP 或 contextUsed 会自动启用经典版，可手动指定。"],
        ["permissionHost", "PermissionHost", "宿主读回决定生效档位。完全访问需桌面确认，取消保留草稿。"],
        ["newThread", "draftId / confirmFullAccess?", "新会话只预选完全访问，首次发送时等待本机确认与权限读回。"],
        ["approval / onApprovalChange", "\"ask\" | \"auto\" | \"full\" / callback", "受控权限和选择回调。实际权限由宿主执行。"],
        ["models / onModelChange", "ComposerModel[] / callback", "默认选中首项，回调返回模型 ID。"],
        ["folders / folder / onFolderChange", "string[] / string / callback", "再次选择当前目录即可清除。"],
        ["apps / connectedApps / onAppsChange", "ComposerApp[] / string[] / callback", "应用列表、初始连接 ID 和选择变更"],
        ["onAttach / onPlanChange", "callbacks", "接收加号菜单操作与计划模式切换。"],
        ["onVoiceInput", "(recording) => void", "传入后显示麦克风，在此启动或停止语音服务。焦点在输入框内时，Esc 优先关闭菜单，再按可放弃录音。"],
        ["dictation / voiceLevel", "string / number", "实时转写文本与 0 到 1 的麦克风音量，组件按原文显示和插入。开始新录音时请清空转写文本。"],
        ["onSubmitPrompt", "(text, model, context) => void", "包含审批模式、目录、应用和计划模式。Enter 发送，Shift+Enter 换行。"],
        ["onSend / generating / onStop", "callback / boolean / callback", "原发送回调 (text, modelId) 和停止生成控制"],
        ["tray / foot", "ReactNode", "附件与自定义底栏。tray 设为 false 时应用移入加号菜单。"],
        ["mcpServers / contextUsed", "ComposerMcpServer[] / number", "经典工具栏的 MCP 开关和上下文用量"],
      ],
      code: `<ChatComposer locale="zh" variant="agent" approval="ask"\n  folders={["Research", "Design"]}\n  onAttach={action => handleAction(action)}\n  onSubmitPrompt={(text, model, context) =>\n    submit(text, model.id, context)}\n  generating={busy} onStop={stop} />`,
    },
    "ai-answer": {
      subtitle: "流式回答",
      desc: "查看逐步生成的回答，打开引用核对来源。",
      props: [
        ["text", "string", "回答文本，[1] 为引用"],
        ["sources", "AnswerSource[]", "来源列表"],
        ["streaming", "boolean", "流式播放"],
        ["onRegenerate", "() => void", "重新生成"],
        ["question / followUps", "string / string[]", "问题标题与推荐追问"],
        ["onStop / onFollowUp", "callbacks", "停止生成或选择追问"],
        ["onFeedback", "(vote, reason?) => void", "评价与可选的原因"],
      ],
      code: `<AIAnswer streaming\n  text="审批三档…[1]"\n  sources={[{ title: "DESIGN.md",\n    domain: "mauvi.local" }]} />`,
    },
    "autonomy-dial": {
      subtitle: "自主程度拨盘",
      desc: "切换自主程度，查看哪些操作仍需人工确认。",
      props: [
        ["permissionHost", "PermissionHost", "宿主读回决定生效档位。完全访问需桌面确认，取消保留草稿。"],
        ["level / defaultLevel / onLevelChange", "0|1|2 / callback", "0 始终询问，1 有风险时，2 全自动"],
        ["pinned / defaultPinned / onPinnedChange", "string[] / callback", "无论档位都需询问的操作 ID"],
        ["value", "0|1|2", "旧接口的 0 为全自动，2 为始终询问"],
        ["actions", "AutonomyAction[]", "动作（locked/autoFrom）"],
        ["onChange", "(level) => void", "切换回调"],
      ],
      code: `<AutonomyDial level={level} onLevelChange={setLevel}\n  actions={actions} pinned={pinned} onPinnedChange={setPinned} />`,
    },
    "context-compaction": {
      subtitle: "上下文压缩与历史记录",
      desc: "查看各条消息、文件与工具结果的用量，观察旧记录合并为摘要。展开历史行可查看当时的压缩结果。",
      props: [
        ["segments / limit / threshold", "CompactionEntry[] / number / number", "宿主控制的条目、上下文容量和预警阈值"],
        ["title / model / rows / locale", "string / string / number / en | zh", "标题、模型、可见行数和语言"],
        ["status / compactingIds", "idle | pending | failed | noop / string[]", "请求状态和参与压缩的条目 ID"],
        ["onCompact", "(segments) => void | boolean | Promise", "失败时抛错或返回 false，成功后由宿主替换条目"],
        ["event / renderSummary", "CompactionEvent / (text) => ReactNode", "手动或自动压缩的只读记录，可传入摘要渲染器"],
      ],
      code: `<ContextCompaction locale="zh" segments={entries} limit={200000} threshold={160000} onCompact={compact} />`,
    },
    "context-usage": {
      subtitle: "上下文用量",
      desc: "查看各类内容占用的上下文，尝试压缩历史记录。",
      props: [
        ["segments", "ContextSegment[]", "各段 token 数"],
        ["limit", "number", "窗口上限"],
        ["onCompress", "() => void", "压缩回调"],
        ["quota", "ContextQuota", "可选的套餐用量与重置时间"],
      ],
      code: `<ContextUsage limit={200000}\n  quota={{ used: 41200, limit: 50000 }}\n  segments={[\n    { id: "sys", label: "系统提示",\n      tokens: 18000 },\n    { id: "chat", label: "对话",\n      tokens: 62000 },\n  ]} />`,
    },
    "agent-board": {
      subtitle: "任务看板",
      desc: "拖动任务卡片，在排队、运行、审批和完成之间切换。",
      props: [
        ["columns", "AgentBoardColumn[]", "看板列"],
        ["cards", "AgentBoardCard[]", "任务卡"],
        ["onMove", "(id, from, to) => void", "拖拽移动回调"],
      ],
      code: `<AgentBoard cards={[\n  { id: "1", title: "跑快速回归",\n    agent: "claude-code",\n    columnId: "running",\n    elapsedLabel: "2m", cost: 0.08 },\n]} onMove={handle} />`,
    },
    "agent-checkpoints": {
      subtitle: "运行检查点",
      desc: "回到之前的检查点，查看执行路径如何分叉。",
      props: [
        ["checkpoints", "AgentCheckpoint[]", "检查点列表"],
        ["onRewind", "(id) => void", "回退回调"],
      ],
      code: `<AgentCheckpoints checkpoints={[\n  { id: "1", label: "读取需求",\n    timeLabel: "09:41" },\n  { id: "2", label: "生成代码",\n    timeLabel: "09:44" },\n]} onRewind={rewind} />`,
    },
    "agent-handoff": {
      subtitle: "任务交接",
      desc: "核对交接目标、上下文和缺失资料，再确认交接。",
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
      desc: "对比今日和昨日的费用，查看模型支出和预算余额。",
      props: [
        ["monthCost / todayCost", "number", "本月/今日花费"],
        ["budget", "number", "月预算"],
        ["yesterdayCost", "number", "昨日花费（对比）"],
        ["breakdown", "CostBreakdownItem[]", "拆分明细"],
      ],
      code: `<CostCard monthCost={86.4}\n  todayCost={4.72} budget={100}\n  yesterdayCost={3.91} />`,
    },
    "model-picker": {
      subtitle: "模型选择与推理",
      desc: "悬停查看速度、质量、费用与首字延迟，开启扩展思考后调整强度。",
      props: [
        ["variant", "\"search\" | \"metrics\"", "搜索模式或指标对比"],
        ["open / onOpenChange", "boolean / callback", "控制面板展开"],
        ["ModelCatalogPicker", "loadCatalog / onModelChange / onEffortChange", "目录搜索、模型能力、步数上限"],
        ["models", "ModelOption[]", "模型列表"],
        ["value", "string", "当前模型 id"],
        ["onChange", "(id) => void", "切换回调"],
        ["thinking / onThinkingChange", "boolean / callback", "受控深度思考开关"],
        ["effort / onEffortChange", "low, medium, high / callback", "思考模式下选择推理强度"],
        ["webSearch / onWebSearchChange", "boolean / callback", "受控联网搜索开关"],
      ],
      code: `<ModelPicker variant="metrics" defaultValue="sonnet" onChange={setModel} />`,
    },
    "diff-view": {
      subtitle: "代码差异",
      desc: "逐文件查看增删内容，展开上下文或复制变更。",
      props: [
        ["files", "DiffFile[]", "文件差异"],
        ["onCopy", "(path, diff) => void", "复制回调"],
      ],
      code: `<DiffView files={[\n  { path: "src/agent.ts",\n    additions: 6, deletions: 2,\n    lines: [{ type: "add",\n      newNo: 12, text: "..." }] },\n]} />`,
    },
    "command-menu": {
      subtitle: "命令面板",
      desc: "按 ⌘K 或 Ctrl+K 打开命令面板，搜索并执行命令。",
      props: [
        ["variant", "\"dialog\" | \"panel\"", "全局弹窗或内嵌面板"],
        ["ComposerCommands", "value / onChange / onPlan / searchFiles / loadSkills", "草稿命令、技能和文件补全"],
        ["commands", "CommandItem[]", "命令列表"],
        ["onRun", "(id, query?) => void", "执行回调"],
        ["open / onOpenChange", "boolean/回调", "受控开关"],
      ],
      code: `<CommandMenu variant="panel" onRun={(id, query) => run(id, query)} />`,
    },
    "reasoning-summary": {
      subtitle: "思考过程折叠",
      desc: "按活动和模型查看用时，展开步骤、来源或流式摘要。",
      props: [
        ["text / streaming / compact", "string / boolean / boolean", "可展示的摘要、实时模式与紧凑预览"],
        ["steps / models / totalMs", "ReasoningStep[] / ReasoningModel[] / number", "用稳定 ID 关联步骤耗时和模型详情"],
        ["sources / sourceCount / evidence", "ReasoningSource[] / number / string", "来源、总数与可选证据文本"],
        ["renderBody / footer", "(text) => ReactNode / ReactNode", "正文渲染器和页脚，首次展开时挂载"],
      ],
      code: `<ReasoningSummary text={message.summary} streaming={pending} evidence={citation} />`,
    },
    "evidence-feedback": {
      subtitle: "证据反馈",
      desc: "批注文件或变更行。证据更新后保留意见，重新核对目标才能提交。",
      props: [
        ["snapshot", "EvidenceSnapshot", "任务路由、版本、执行器、有效回执与可选的差异行。"],
        ["title / description", "string", "待审变更及说明。"],
        ["onSubmit", "(request, signal) => Promise<void>", "收到回执后完成。返回 409 时要求重新核对。"],
        ["onRefresh", "() => void", "冲突时由宿主刷新证据。"],
        ["onDecision", "(decision, signal) => boolean | Promise<void>", "可选代码审阅操作，与返工分开处理。"],
      ],
      code: `<EvidenceFeedback title="Review changes" snapshot={snapshot}
  onSubmit={requestRework} onRefresh={refresh} />`,
    },
    "rework-comparison": {
      subtitle: "返工对照",
      desc: "沿时间轴逐次查看编辑，对照返工前后的原始证据。",
      props: [
        ["activity", "ReworkActivity", "传入智能体、编辑、已用秒数及运行状态。用方向键逐项查看。"],
        ["comparison / timeline", "ReworkComparisonData / ReworkRecord[]", "按执行、回执与内容版本匹配两轮快照。"],
        ["onOpenRecord", "(snapshot) => void", "打开匹配的命令或浏览器用例记录。"],
        ["threadId / getArchiveUrl", "string / (archive) => string", "为指定会话中的归档文件提供可信下载地址。"],
        ["loadArchive", "ReworkLoader", "按需读取宿主校验的 UTF-8 原件及 SHA-256，单份上限 64 KiB。"],
      ],
      code: `<ReworkComparison activity={activity} comparison={comparison}
  timeline={timeline} onOpenRecord={openRecord} />`,
    },
    "artifact-card": {
      subtitle: "交付文件操作",
      desc: "下载文件或打开预览。文件缺失、超限和链接失效时保留原因。",
      props: [
        ["artifact", "DeliveryFile", "文件 ID、名称、状态及可选的展示路径和字节数。"],
        ["maxSizeBytes", "number", "显示宿主的文件大小上限，默认为 5 MB。"],
        ["downloadUrl / inlineUrl", "string", "传入可信文件地址，不用展示路径拼接下载链接。"],
        ["onDownload", "(id, signal) => Promise<void>", "接管下载并上报错误，返回 404 或 410 时停用失效操作。"],
        ["onPreview / onDismiss", "(id) => void", "交由宿主打开预览或移除卡片。"],
      ],
      code: `<ArtifactCard artifact={file} downloadUrl={url} onPreview={openPreview} />`,
    },
    "delivery-pdf-preview": {
      subtitle: "阅读交付的 PDF",
      desc: "按侧栏宽度缩放，逐页阅读真实 PDF。由宿主按需提供 PDF.js 渲染器。",
      props: [
        ["documentKey / filename", "string", "替换文档时更新标识。"],
        ["bytes", "Uint8Array", "传入稳定的字节数组，加载时可省略。"],
        ["loadPdf", "() => Promise<DeliveryPdfRenderer>", "由宿主提供 PDF.js 实现，使用此示例需安装 unpdf。"],
        ["onPageChange", "(page) => void", "回传从 1 开始的页码。"],
      ],
      code: `<DeliveryPdfPreview filename={file.name} documentKey={file.id}
  bytes={bytes} loadPdf={() => import("unpdf/pdfjs")} />`,
    },
    "ticket-result-panel": {
      subtitle: "成果验收",
      desc: "核对执行事实，手动验收当前版本。演示只在本地模拟提交。",
      props: [
        ["ticket / report", "TicketResultPanelProps", "展示任务状态、步数、耗时和工具调用。"],
        ["requiresAcceptance", "boolean", "仅在明确要求人工验收且任务已就绪时提供验收操作。"],
        ["acceptanceTarget / acceptedTarget", "TicketAcceptanceTarget", "绑定完整核验 ID 和提交版本。历史成果显式传入空值 null。"],
        ["onAccept", "(ticketId, target, signal) => Promise<void>", "确认后完成，409 冲突需刷新验收目标。"],
        ["onChanged", "() => void", "成功或冲突后通知宿主更新任务。"],
      ],
      code: `<TicketResultPanel ticket={ticket} report={report} requiresAcceptance
  acceptanceTarget={target} onAccept={acceptTicket} onChanged={refresh} />`,
    },
    "retry-task-form": {
      subtitle: "任务重试",
      desc: "在失败项下方选择执行器、补充反馈。演示仅在本地预览请求。",
      props: [
        ["title / route", "string / RetryRoute", "传入任务标题及计划项或独立研发任务的路由。"],
        ["initialExecutorId / executors", "string / RetryExecutor[]", "显示不可用的执行器和原因。"],
        ["initialFeedback / onDraftChange", "string / (id, text) => void", "回传原始草稿，提交时省略空白选填反馈。"],
        ["evidence / onRefresh", "RetryTaskFormProps", "绑定证据版本，冲突时刷新并重新确认目标。"],
        ["onSubmit", "(request: RetryRequest, signal: AbortSignal) => Promise<void>", "收到确认后完成，失败抛错保留输入。409 会阻止重发。"],
      ],
      code: `<RetryTaskForm title={task.title} route={route} executors={executors}
  initialExecutorId={task.executorId} onSubmit={retry} />`,
    },
    "research-task-settings": {
      subtitle: "研发任务参数",
      desc: "选择开发和评审执行器，设置验证命令。展开更多参数可填写验收样例、限制步数和自动返工次数。派发仅预览本地请求。",
      props: [
        ["value / defaultValue", "ResearchDraft", "受控或初始草稿，包含任务目标 text、派发开关 enabled 及可选参数。"],
        ["onChange", "(draft: ResearchDraft) => void", "编辑后返回完整草稿。受控模式由宿主在成功后清空。"],
        ["workspace / onChooseWorkspace", "string / () => void", "研发任务需要项目目录。目录由宿主选择和管理。"],
        ["executors / models / defaultEfforts", "ResearchTaskSettingsProps", "传入可用的执行器、模型及默认模型的推理档位。外部开发执行器自行管理模型、推理和步数。"],
        ["onSubmit", "(request: ResearchRequest, signal: AbortSignal) => void | Promise<void>", "提交新任务，失败后重试同一请求沿用原幂等键。省略回调时禁止提交。"],
        ["busy / locale", "boolean / en | zh", "暂停编辑或切换语言。"],
      ],
      code: `<ResearchTaskSettings workspace="mauvi-ui" executors={executors} models={models}
  defaultValue={{ text: "Test keyboard navigation", enabled: true, verifyCommand: "npm test" }}
  onSubmit={dispatchTask} />`,
    },
    "plan-changes": {
      subtitle: "计划变更与交接",
      desc: "悬停或用 Tab 查看依赖与费用。切换到变更与交接，核对修改前后的任务要求，确认改派或将变更排入下版。",
      props: [
        ["mode", "actual | review", "传 actual 对照计划与实际进度。默认 review 审阅变更和交接。"],
        ["steps / now", "ActualStep[] / number", "按依赖顺序传 id、title、plan、deps、start、end、cost。时间单位为毫秒。"],
        ["task / budget", "string / number", "任务名称与预算。可用 formatTime 和 formatCost 自定义格式。"],
        ["plan", "ChangeReviewProps['plan']", "包含 id、items、changes 和 handoffs 的快照。没有记录时隐藏。"],
        ["onAction", "(request: PlanDecision, signal: AbortSignal) => void | Promise<void>", "按 kind 区分变更和交接。宿主校验版本，回传新快照。省略回调时只读。"],
        ["busy / locale", "boolean / en | zh", "暂停所有操作，或切换界面语言。"],
      ],
      code: `<PlanChanges mode="actual" steps={steps} now={now} task="Ship the pricing page" />
<PlanChanges plan={plan} onAction={decide} />`,
    },
    "plan-dock-tray": {
      subtitle: "计划进度托盘",
      desc: "在输入框上方查看进度，点击计划或箭头定位任务。暂停后运行中的任务仍可继续。选择后台任务，试用进度环、恢复与键盘导航。",
      props: [
        ["plan / tickets", "DockPlan / DockTicket[]", "传入计划快照。优先使用服务器进度，旧计划回退到工单最新指派。"],
        ["children", "ReactNode", "可选输入框。托盘与输入框共用外框。"],
        ["onOpenPlanPanel", "(target: DockTarget) => void", "返回 planId，及可用的 itemId 与 ticketId。优先定位待审批项。"],
        ["onPause / onResume", "(id, signal) => void | Promise<void>", "由宿主暂停或恢复派发，等候新状态。缺少回调时隐藏操作。"],
        ["acting / locale", "boolean / en | zh", "外部忙碌状态和语言。"],
        ["mode / tasks", "tasks / DockTask[]", "后台任务弹层。每项传 id、title、step、done、total 和 state。"],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / callback", "受控或初始开合状态。align 选择 start 或 end。"],
        ["onOpen / onOpenAll", "callbacks", "按 ID 打开任务或查看全部。"],
      ],
      code: `<PlanDockTray plan={plan} tickets={tickets} onOpenPlanPanel={openPlan}
  onPause={pauseDispatch} onResume={resumeDispatch}>
  <ChatComposer variant="agent" />
</PlanDockTray>`,
    },
    "plan-draft-editor": {
      subtitle: "计划草稿编辑",
      desc: "双击或回车改名，拖动或按 Alt 和方向键排序。运行到失败步骤可原地重试。切换到 Mauvi 草稿试用依赖、版本冲突和精修。",
      props: [
        ["steps / defaultSteps", "DraftStep[]", "受控或初始步骤。每步需要稳定的 id 和 title，可传 detail、tool、status、duration（秒）和 error。"],
        ["title / estimate / locale", "string / string / en | zh", "标题、预计耗时与界面语言。"],
        ["status", "draft | running | done", "仅草稿可编辑。由宿主更新步骤的 pending、active、done、failed 或 skipped 状态。"],
        ["onChange / onRun / onRetry / onCancel", "callbacks", "编辑与运行返回最终顺序。重试返回失败步骤 ID。"],
        ["draft / context / executors", "PlanDraft / PlanInputData / array", "传入最新快照，替代 steps。使用 planId、baseUpdatedAt 与稳定的 keyId，onDraftChange 单独记录本地编辑。"],
        ["onSave / onConfirm / onRefine", "callbacks", "请求携带 expectedUpdatedAt 和 signal。保存返回新快照，确认使用保存后的版本。精修返回 PlanSuggestion[]，同意后写入本地草稿。"],
        ["requireSaved / allowWorktree", "boolean", "要求先单独保存，或限制 worktree 选择。"],
      ],
      code: `<PlanDraftEditor draft={snapshot} locale="zh" executors={executors}
  onSave={save} onConfirm={confirmPlan} onRefine={suggestChanges} />`,
    },
    "plan-input-context": {
      subtitle: "规划依据",
      desc: "展开原始目标、纳入的对话、附件摘要和精修记录。切换来源分组示例可试用文件移除。",
      props: [
        ["context", "PlanInputData", "传入 goal、threadContext、attachments、refinements。没有材料时隐藏。"],
        ["contextId", "string", "使用计划 ID，在切换计划时重置各组开合状态。"],
        ["title / locale", "string / en | zh", "标题和界面语言。"],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / (open) => void", "受控或初始展开，默认折叠。"],
        ["onOpenAttachment", "(file, index) => void", "由宿主打开原始附件。组件只显示文件名与摘要。"],
        ["parts / onRemoveItem", "PlanInputPart[] / (partId, itemId) => void", "与 context 二选一。以宿主提供的词元数分组。传回调才可移除。"],
      ],
      code: `<PlanInputContext contextId={plan.id} context={plan.inputContext} locale="zh" />`,
    },
    "plan-exploration": {
      subtitle: "规划探索与计时",
      desc: "跟踪搜索、阅读与任务写入。展开来源或证据，等待用户回答时暂停计时。",
      props: [
        ["steps", "ExplorationStep[]", "按顺序演示搜索来源和步骤。与 exploration 二选一。"],
        ["stepMs / loop / collapseOnDone", "number / boolean / boolean", "默认间隔 1300 毫秒。可循环或完成后收起。"],
        ["doneLabel / onDone", "string / (seconds) => void", "完成文案和计时回调。"],
        ["exploration / run", "PlanExplorationData / PlanExplorationRun", "同一运行 ID 的记录和进度。pausedMs 为已累计的暂停毫秒数。"],
        ["maxHeight / onRetry", "number | string / (runId) => void", "限制记录高度，失败时由宿主重试。"],
        ["open / defaultOpen / onOpenChange", "boolean / boolean / (open) => void", "受控展开、默认展开和切换回调。"],
      ],
      code: `<PlanExploration exploration={history} run={run} locale="zh" onRetry={retry} />`,
    },
    "thread-transcript": {
      subtitle: "完整对话记录",
      desc: "展开并行工具，查看流式回复、任务、审批和追加指令的读取状态。向上翻阅时暂停跟随新消息。",
      props: [
        ["turns", "TranscriptTurn[]", "每轮提供 id、seq 和 parts。同 ID 传完整快照，revision 较高的优先。"],
        ["turns[].parts", "TranscriptPart[]", "支持文本、工具、思考、任务、审批、压缩、回执、错误和自定义内容。"],
        ["threadId", "string", "切换对话时重置展开状态和滚动位置。"],
        ["maxHeight", "number | string", "限制高度并跟随最新回复。聚焦记录后按 End 回到底部。"],
        ["markdown / locale", "object / en | zh", "Markdown 渲染选项和界面语言。"],
      ],
      code: `<ThreadTranscript threadId={thread.id} locale="zh"\n  turns={turns} maxHeight={520} />`,
    },
    "agent-steering": {
      subtitle: "运行中追加指令",
      desc: "指令可以排到下一步，也可以立即打断。跟踪每条指令从提交到被读取的过程。",
      props: [
        ["title / model / elapsedMs", "string / string / number", "任务、模型与累计运行毫秒数"],
        ["targetId", "string | null", "唯一标识本次执行及分配，无法追加时传 null"],
        ["status", "running | paused | done | stopped", "运行状态"],
        ["steps / queue", "SteeringStep[] / SteeringNote[]", "确认读取后，将队列中的指令以相同 ID 放入对应步骤"],
        ["onQueue / onInterrupt", "(request) => SteeringReceipt | Promise<SteeringReceipt>", "返回 accepted、rejected 或 unknown。省略 onInterrupt 可禁用立即打断"],
        ["onRecover", "(request) => Promise<SteeringReceipt>", "核对原回执，仅在确认未送达后以原键重试"],
        ["onPause / onResume / onStop", "callbacks", "按需提供暂停、恢复和停止操作"],
        ["onApplyNow / onRemove", "(id) => void", "立即应用或移除队列中的指令"],
        ["topTray / controls / locale", "ReactNode / ReactNode / en | zh", "可选托盘、工具栏和语言"],
        ["hidden / onPresenceChange", "boolean / callback", "隐藏时保留草稿，向宿主报告是否占用输入区"],
        ["showReceipt", "boolean", "单独显示受理回执，等待实际读取"],
      ],
      code: `<AgentSteering locale="zh" targetId={run.id} title={run.title}\n  model={run.model} status={run.status} elapsedMs={run.elapsedMs}\n  steps={run.steps} queue={run.queue}\n  onQueue={enqueue} onRecover={checkReceipt} />`,
    },
    "agent-queue": {
      subtitle: "任务队列",
      desc: "观察实时并发与积压，或切换到任务列表，按状态筛选、翻页并定位当前任务。",
      props: [
        ["mode / items", "history / QueueEntry[]", "传 history 展示七种状态的任务列表。时间轴仍使用 jobs。"],
        ["pageSize / pageSizes", "number / number[]", "默认每页 20 条。切换条数后保留当前页首项。"],
        ["activeId / onSelect", "string | null / callback", "跨页按任务 ID 保留选中项。"],
        ["loadPage", "QueueHistoryProps[\"loadPage\"]", "按状态、游标和上限取数，切换查询时响应取消信号。"],
        ["jobs / workers", "QueueJob[] / JobQueueProps[\"workers\"]", "活跃和近期任务、并发槽位。更新时保留 ID。"],
        ["now / window / rateLimits", "number / number / intervals", "统一毫秒时钟、图表窗口和限流区间"],
        ["paused / onPausedChange", "boolean / callback", "暂停或恢复调度"],
        ["onConcurrencyChange", "(count) => void", "调整并发数"],
        ["backpressure / totals", "number / object", "积压阈值及累计完成和失败数"],
        ["onPromote / onCancel / onRetry", "callbacks", "在任务详情中置顶、取消和重试"],
        ["tasks / onReorder / onAssign", "QueueTask[] / callbacks", "原有拖拽调度模式"],
      ],
      code: `<AgentQueue locale="zh" name="agent-jobs" jobs={jobs}\n  workers={workers} backpressure={12}\n  paused={paused} onPausedChange={setPaused}\n  onConcurrencyChange={resizeWorkers}\n  onPromote={promote} onRetry={retry} />`,
    },
    "agent-health-card": {
      subtitle: "Agent 健康卡",
      desc: "查看成功率和响应时间，展开最近的错误。",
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
      desc: "搜索文件，展开目录并查看 Git 变更。",
      props: [
        ["nodes", "FileNode[]", "文件树（children/git）"],
        ["searchable", "boolean", "显示搜索框"],
        ["onSelect", "(path, node) => void", "选中回调"],
      ],
      code: `<FileTree\n  onSelect={(path) => open(path)} />`,
    },
    "terminal-view": {
      subtitle: "终端视图",
      desc: "查看命令输出，随时停止、重播或复制日志。",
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
      desc: "暂停或继续生成文本，调整输出速度。",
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
      desc: "切换近 7 天和 30 天，查看每日用量和总量。",
      props: [
        ["data", "UsagePoint[]", "未传对应区间数据时，取最后 7 或 30 条记录"],
        ["data7 / data30", "UsagePoint[]", "对应区间优先使用此数据，空数组也会覆盖 data"],
        ["unit", "string", "单位"],
        ["showLine", "boolean", "初始显示折线"],
      ],
      code: `<UsageChart data={usage} unit="tokens" />`,
    },
    "settings-panel": {
      subtitle: "设置面板",
      desc: "搜索设置并修改偏好，查看保存结果。",
      props: [
        ["groups", "SettingGroup[]", "设置分组"],
        ["onChange", "(id, value) => void", "改动回调"],
        ["onDanger", "(action) => void", "危险操作回调"],
      ],
      code: `<SettingsPanel\n  onChange={(id, v) => save(id, v)} />`,
    },
    "empty-state": {
      subtitle: "空状态",
      desc: "提供首次操作入口，用加载骨架保留列表行高。",
      props: [
        ["panel", "detail / action / icon / bare / tall", "自定义说明、操作和图标，可去边框或填满面板"],
        ["LoadingState / Skeleton", "label / width / height / line", "延迟显示的局部加载与行高占位"],
        ["variant", '"panel"|"no-tasks"|"no-results"|"error"', "形态"],
        ["title / desc", "string", "标题与说明"],
        ["actionLabel", "string", "按钮文案，空隐藏"],
        ["showSwitcher", "boolean", "显示形态切换钮"],
        ["onAction", "() => void", "按钮回调"],
      ],
      code: `<EmptyState variant="panel" title="还没有简报"\n  action={<button onClick={add}>添加简报</button>} />`,
    },
    "browser-preview": {
      subtitle: "Agent 浏览器预览",
      desc: "重播 Agent 在浏览器中的操作，查看每一步的截图。",
      props: [
        ["url / title", "string", "地址栏 URL 与页面标题"],
        ["steps", "BrowserPreviewStep[]", "光标坐标与动作序列"],
        ["autoPlay", "boolean", "挂载时自动播放轨迹"],
        ["onStepChange / onReplay", "回调", "步骤切换与重播回调"],
      ],
      code: `<BrowserPreview\n  url="https://console.mauvi.dev/webhooks"\n  steps={[\n    { id: "1", label: "筛选端点",\n      x: 76, y: 13, targetId: "search" },\n    { id: "2", label: "保存策略",\n      x: 84, y: 86, targetId: "submit" },\n  ]} />`,
    },
    "artifact-preview": {
      subtitle: "生成物预览卡",
      desc: "切换版本，预览、复制或下载生成的内容。",
      props: [
        ["title", "string", "生成物标题"],
        ["version / versions", "string / ArtifactVersion[]", "当前版本与历史版本列表"],
        ["tabs", "ArtifactTabContent", "文档/代码/图表三态内容"],
        ["activeTab / onTabChange", "tab / 回调", "当前视图与切换回调"],
      ],
      code: `<ArtifactPreview\n  title="限流器上线规范"\n  version={ver}\n  versions={revisions}\n  onVersionChange={setVer} />`,
    },
    "agent-memory": {
      subtitle: "Agent 记忆列表",
      desc: "搜索 Agent 保存的信息，编辑或删除记忆。",
      props: [
        ["items", "MemoryItem[]", "记忆条目（含置信度、来源）"],
        ["onEdit", "(id, text, item) => void", "编辑保存回调"],
        ["onForget", "(id, item) => void", "遗忘删除回调"],
        ["defaultCategory", 'MemoryCategory|"all"', "初始筛选分类"],
      ],
      code: `<AgentMemory items={memories}\n  onEdit={(id, next) => save(id, next)}\n  onForget={(id) => remove(id)} />`,
    },
    "schedule-card": {
      subtitle: "定时任务卡",
      desc: "检查下次运行时间，暂停定时任务或立即运行。",
      props: [
        ["name / agent", "string", "任务名与负责 Agent"],
        ["cron / description", "string", "cron 表达式与人话描述"],
        ["enabled / onToggle", "boolean / 回调", "启停状态与切换回调"],
        ["nextRun", "Date|number|string", "日期、ISO 时间、毫秒时间戳或剩余秒数"],
        ["recentRuns", "ScheduleRunRecord[]", "最近运行状态记录"],
        ["onRunNow", "() => unknown", "返回布尔值或 Promise。同步无返回值时等待 recentRuns 变化。"],
      ],
      code: `<ScheduleCard\n  name="早间 PR 与构建巡检简报"\n  cron="0 9 * * 1-5"\n  description="工作日早上 9:00"\n  nextRun={nextRun} recentRuns={runs}\n  onRunNow={runJob}\n  onToggle={(on) => updateJob(on)} />`,
    },
    "voice-waveform": {
      subtitle: "语音输入波形",
      desc: "开始或停止模拟听写，查看实时转写内容。",
      props: [
        ["recording", "boolean", "受控录音状态"],
        ["transcript / interimTranscript", "string", "定稿与实时识别中文本"],
        ["barCount", "number", "波形竖柱数量"],
        ["onToggle / onClear / onReplay", "回调", "录停、清空与重播回调"],
      ],
      code: `<VoiceWaveform\n  transcript="在隔离沙箱内跑一遍回归测试…"\n  onToggle={(rec) => setRec(rec)}\n  onClear={() => clearText()} />`,
    },
    "citation-sources": {
      subtitle: "引用来源与悬停预览",
      desc: "选中引用或来源，定位对应的原文和证据。",
      props: [
        ["segments / text", "CitationSegment[] | string", "分段引用或含 [n] 文本"],
        ["sources", "CitationSourceItem[]", "来源元数据、摘要与相关度"],
        ["defaultExpanded", "boolean", "底部来源列表初始展开"],
        ["onSourceClick", "(source, index) => void", "点击来源回调"],
      ],
      code: `<CitationSources\n  text="出站流量按会话审计[1]。"\n  sources={[{ id: "1", title: "沙箱隔离规范",\n    domain: "docs.mauvi.dev",\n    snippet: "...", relevance: 0.96 }]} />`,
    },
    "sandbox-card": {
      subtitle: "沙箱执行环境",
      desc: "查看沙箱资源、日志和文件变更，尝试停止或重启。",
      props: [
        ["name / image", "string", "沙箱名称与运行时标签"],
        ["status", '"running"|"stopped"|"starting"', "运行状态"],
        ["cpu / memory", "number (0–100)", "CPU 与内存占用百分比"],
        ["files / logs", "SandboxFileChange[] / string[]", "变更文件与终端输出"],
        ["onStop / onRestart", "() => unknown", "返回布尔值或 Promise。同步无返回值时等待 status 变化。"],
      ],
      code: `<SandboxCard name="sbx-worker-04"\n  defaultStatus="running"\n  cpu={38} memory={64}\n  files={changedFiles} logs={stdout}\n  onStop={stopBox} onRestart={rebootBox} />`,
    },
    "prompt-editor": {
      subtitle: "提示词模板编辑器",
      desc: "填写模板变量，预览提示词并比较版本差异。",
      props: [
        ["value / defaultValue", "string", "含 {{变量}} 的提示词模板"],
        ["variables", "PromptVariable[]", "变量名与可编辑示例值"],
        ["version / versions", "string / PromptVersion[]", "当前版本与历史对比版本"],
        ["onChange / onVariablesChange", "回调", "模板与变量变更回调"],
      ],
      code: `<PromptEditor version="v2.4"\n  defaultValue="你是一名 {{role}}…"\n  variables={[{ name: "role",\n    value: "资深代码审查员" }]}\n  onChange={setPrompt} />`,
    },
    "question-wizard": {
      subtitle: "多问题 Agent 提问向导",
      desc: "体验四步表单，或切换到 Mauvi 用户提问，尝试多选、自填、跳过和提交失败后重试。",
      props: [
        ["questions", "WizardQuestion[]", "id、title、stepLabel、kind（single、multi、text）、options、allowFreeText、required"],
        ["layout / locale", "default | stepper / en | zh", "步骤布局需要逐题回答或显式跳过"],
        ["receipt", "ReactNode", "步骤布局的最终回执，设置后提交成功时不再允许修改"],
        ["requestId", "string", "同结构的新提问使用不同标识，隔离草稿和提交状态"],
        ["variant", '"question"|"plan"|"decision"', "强调色与角标文案"],
        ["onSubmit", "(answers: WizardAnswer[]) => unknown", "分别返回 optionId、values、text 或 skipped。返回 false 或抛错可保留答案重试"],
        ["onSkip / onCancel", "(id) => void / () => void", "跳过可选题；关闭向导（Esc）"],
        ["submitting / labels", "boolean / QuestionWizardLabels", "提交中状态；可选文案覆盖（默认英文）"],
      ],
      code: `<QuestionWizard
  layout="stepper"
  locale="zh"
  requestId={request.id}
  questions={[{ id: "checks", kind: "multi", title: "执行哪些检查？",
    allowFreeText: true, options: [{ id: "unit", label: "单元测试" },
    { id: "visual", label: "视觉回归" }] }]}
  onSubmit={(answers) => send(answers)} />`,
    },
    "plan-workbench": {
      subtitle: "计划执行看板",
      desc: "查看执行器、依赖与失败证据，按任务重试、验收和合并。暂停派发时，已启动的任务可继续执行。",
      props: [
        ["mode=\"live\"", "LiveWorkbenchProps", "提供 planId、title、status、items 与可选 revision，由宿主更新。"],
        ["items", "LiveWorkItem[]", "传 overallPhase、executorId、dependsOn 与 availableActions。验收需 ticketId 及 acceptanceTarget。"],
        ["actions / onAction", "object / (request, signal) => void | Promise<void>", "计划操作按 actions 控制。宿主执行并回传快照，过期确认失效。"],
        ["focusItemId / selectedTicketId", "string", "定位任务或高亮工单。onSelectTicket 接收工单 ID。"],
        ["mode=\"plan\"", "DraftStepsProps", "与 PlanDraftEditor 共用的五步演示。传 steps 与 onChange 或 defaultSteps，提供 status、onRun、onRetry、onCancel。"],
        ["mode=\"classic\"", "WorkItem[]", "保留依赖图与原有回调。"],
      ],
      code: `<PlanWorkbench mode="live" planId={plan.id} title={plan.title}\n  status={plan.status} items={items} actions={actions}\n  onAction={handleAction} locale="zh" />`,
    },
    "verification-report": {
      subtitle: "带证据的验收检查",
      desc: "查看验收证据，重新运行未通过的检查。",
      props: [
        ["checks", "VerificationCheck[]", "id、name、status（passed | failed | unverified | running）、detail、category、screenshotUrl"],
        ["onRerun", "() => void | Promise", "重新运行全部检查；返回 Promise 时按钮保持忙碌"],
        ["onArchiveEvidence", "() => void", "归档当前证据"],
        ["labels", "VerificationReportLabels", "可选文案覆盖（默认英文）"],
      ],
      code: `<VerificationReport\n  checks={[\n    { id: "a1", name: "登录返回 200",\n      status: "passed" },\n    { id: "a2", name: "限流响应头",\n      status: "failed", category: "断言",\n      detail: "缺少 Retry-After" },\n  ]}\n  onRerun={rerun}\n  onArchiveEvidence={archive} />`,
    },
    "diff-annotation": {
      subtitle: "行内评审批注",
      desc: "在变更行添加批注，汇总后发回修改。",
      props: [
        ["files", "{ path, lines: { type, text, oldNo?, newNo? }[] }[]", "Diff 内容；type 为 add | del | ctx"],
        ["annotations", "{ id, file, lineIndex, kind, text }[]", "受控批注（省略则内部管理）"],
        ["onAddAnnotation", "(file, lineIndex, kind, text) => void", "添加批注时触发"],
        ["onSubmitRework", "() => void", "底部「提交返工」按钮"],
        ["labels", "DiffAnnotationLabels", "可选文案覆盖（默认英文）"],
      ],
      code: `<DiffAnnotation\n  files={files}\n  annotations={notes}\n  onAddAnnotation={(file, i, kind, text) =>\n    setNotes((n) => [...n, { id: uid(), file,\n      lineIndex: i, kind, text }])}\n  onSubmitRework={sendRework} />`,
    },
    "briefing-digest": {
      subtitle: "待你处理的简报与配额",
      desc: "查看等待你处理的任务，决定是否采用自动化建议。",
      props: [
        ["items", "BriefingItem[]", "id、title、kind（decision | approval | info）、priority（p1 | normal）、age?、reversible?"],
        ["quota, quietHours", "{ used, limit }, string", "每日打扰配额进度条与免打扰时段"],
        ["proposals", "{ id, text }[]", "底部策略调优建议卡片"],
        ["onConfirmProposal", "(id: string) => void", "采纳建议回调（另有 onDismissProposal）"],
        ["onOpenItem, labels", "(id) => void, Labels", "打开事项回调；可选文案覆盖"],
      ],
      code: `<BriefingDigest\n  items={items}\n  quota={{ used: 5, limit: 8 }}\n  quietHours="22:00–08:00"\n  proposals={proposals}\n  onOpenItem={openItem}\n  onConfirmProposal={applyRule}\n  onDismissProposal={dismissRule} />`,
    },
    "session-sidebar": {
      subtitle: "分组会话侧边栏",
      desc: "按项目查找会话，重命名、归档或删除会话。",
      props: [
        ["browse / pageSize / locale", "boolean / number / en | zh", "筛选需要处理的会话，全文匹配 searchText，按批加载。"],
        ["onSearch / onLoadMore", "callbacks", "由宿主返回累计结果并传 hasMore、loading、error、onRetry。搜索防抖 250 毫秒。"],
        ["sessions", "SessionItem[]", "id、title、project?、updatedAt?、unread?、attention?、executorOnline?"],
        ["groupBy", '"project" | "time"', "按项目名或时间分段分组"],
        ["activeId, query", "string", "受控选中项与搜索词（配 onQueryChange）"],
        ["onSelect, onRename", "(id, title?) => void", "切换会话或保存行内重命名"],
        ["onArchive, onDelete", "(id: string) => void", "归档或确认删除（另有可选 labels）"],
      ],
      code: `<SessionSidebar\n  sessions={sessions}\n  groupBy="project"\n  activeId={activeId}\n  onSelect={setActiveId}\n  onRename={renameSession}\n  onArchive={archiveSession}\n  onDelete={deleteSession} />`,
    },
    "executor-card": {
      subtitle: "CLI 执行器生命周期与自检",
      desc: "检查命令行执行器的安装和登录状态，运行自检。",
      props: [
        ["executor", "ExecutorInfo", "id、label、path?、version?、state、model?、sandboxAvailable?、errorReason?"],
        ["onProbe", "(id) => boolean | void | Promise", "重新探测二进制路径、版本与登录态"],
        ["onSelfTest", "(id) => boolean | { ok, detail } | void | Promise", "执行端到端健康自检"],
        ["onToggleEnabled", "(id: string, enabled: boolean) => void", "启用或停用该执行器"],
        ["selfTestResult / probing", "{ ok, detail } / boolean", "受控自检结果与探测加载态（另有可选 labels）"],
      ],
      code: `<ExecutorCard\n  executor={{\n    id: "claude-code", label: "Claude Code",\n    path: "/opt/homebrew/bin/claude",\n    version: "1.0.28", state: "ready",\n    model: "claude-sonnet-4-5",\n    sandboxAvailable: true,\n  }}\n  onProbe={probeCli}\n  onSelfTest={runSelfTest}\n  onToggleEnabled={toggleExecutor} />`,
    },
    "mcp-server-card": {
      subtitle: "MCP 服务端点、信任分级与仅写入密钥",
      desc: "配置 MCP 连接、信任级别和密钥，测试连接。",
      props: [
        ["server", "McpServerInfo", "id、name、transport、trust、status、tools?、secrets?"],
        ["onTest", "(id) => boolean | { ok, detail } | void | Promise", "触发连接握手与工具发现测试"],
        ["onToggleTrust", "(id: string, trust: McpTrustLevel) => void", "切换工具调用信任级别"],
        ["onTransportChange", "(id, transport) => void", "由外部切换传输协议"],
        ["testResult", "{ ok, detail }", "外部传入的连接测试结果"],
        ["onSaveSecret", "(id, name, value) => boolean | void | Promise", "仅写入密钥。返回 false 或拒绝 Promise 时保留输入以便重试。"],
        ["testing / labels", "boolean / McpServerCardLabels", "受控测试加载态与可选文案覆盖"],
      ],
      code: `<McpServerCard\n  server={{\n    id: "github", name: "GitHub MCP",\n    transport: "http", trust: "confirm",\n    status: "connected",\n    tools: ["list_prs", "get_diff", "create_issue"],\n    secrets: ["GITHUB_PERSONAL_ACCESS_TOKEN"],\n  }}\n  onToggleTrust={updateTrust}\n  onTransportChange={updateTransport}\n  onSaveSecret={saveSecret}\n  onTest={testServer} />`,
    },
    "agent-metro-map": {
      subtitle: "多 Agent 地铁线路图",
      desc: "跟踪列车和换乘站，直接在站点中批准或拒绝交接。",
      props: [
        ["stations", "GridStation[]", "网格坐标 col、row，站名、详情与等待或失败状态"],
        ["lines", "GridLine[]", "有序站点 ID、当前站 at、模型和运行状态"],
        ["onApprove / onReject", "(station) => unknown", "处理等待审批的站点。宿主负责更新站点状态。"],
        ["onSelect", "(selection) => void", "接收选中的站点、线路或关闭时的 null"],
        ["lines without stations", "MetroLine[]", "省略顶层 stations 时保留原有线性视图"],
      ],
      code: `<AgentMetroMap locale="zh" stations={[\n  { id: "a", label: "Start", col: 0, row: 0 },\n  { id: "b", label: "Review", col: 1,\n    row: 1, status: "waiting" },\n]} lines={[{ id: "p", name: "Planner",\n  stations: ["a", "b"], at: "b" }]}\n  onApprove={approve} onReject={reject} />`,
    },
    "web-search-trail": {
      subtitle: "按查询折叠搜索来源",
      desc: "单独展开或收起每次查询的来源，也可以收起整组搜索记录。",
      props: [
        ["queries", "SearchTrailQuery[]", "id、query、status（'searching' | 'done'）、sources: { id, title, domain, faviconColor? }[]"],
        ["collapsed", "boolean", "全部完成时的可选受控折叠状态"],
        ["onToggle", "(collapsed: boolean) => void", "收起为摘要或展开时的切换回调"],
        ["labels", "WebSearchTrailLabels", "可选文案覆盖（默认英文）"],
      ],
      code: `<WebSearchTrail\n  queries={[\n    { id: "q1", query: "滑动窗口限流 Retry-After RFC 6585",\n      status: "done",\n      sources: [{ id: "s1", title: "RFC 6585 规范", domain: "ietf.org" }] },\n  ]}\n  onToggle={(collapsed) => setCollapsed(collapsed)} />`,
    },
    "attachment-tray": {
      subtitle: "上传与解析状态托盘",
      desc: "查看上传和解析进度，移除附件或重试失败的上传。",
      props: [
        ["variant", "\"compact\" | \"dropzone\"", "草稿附件或上传区"],
        ["onUpload", "(file, progress, signal) => Promise<void>", "进度为 0 到 1。不传时文件只标记为 ready，不会显示已上传"],
        ["onChange", "(items: UploadItem[]) => void", "上传列表变更"],
        ["accept / maxSize", "string[] / number", "扩展名和文件字节上限"],
        ["attachments", "AttachmentItem[]", "id、name、kind（'image' | 'file' | 'code'）、size?、status（'uploading' | 'parsing' | 'ready' | 'error'）、progress?、truncated?"],
        ["onRemove", "(id: string) => unknown", "hover 出现的 × 按钮回调"],
        ["onRetry", "(id: string) => unknown", "失败 tile 的重试回调"],
        ["maxCount", "number", "附件上限，显示为 n/max（默认 5）"],
        ["labels", "AttachmentTrayLabels", "可选文案覆盖（默认英文）"],
      ],
      code: `<AttachmentTray variant="dropzone" accept={[".pdf", ".png"]} onUpload={upload} onChange={setFiles} />`,
    },
    "effort-slider": {
      subtitle: "推理强度",
      desc: "在分段选择器上用方向键切换档位，或在点阵模式下拖动。",
      props: [
        ["variant", "\"slider\" | \"segmented\"", "点阵滑杆或分段选择"],
        ["value", "string", "受控档位 id"],
        ["defaultValue", "string", "非受控初始档位 id"],
        ["levels", "EffortLevel[]", "id、label、detail?（默认 Low / Medium / High / XHigh）"],
        ["onChange", "(id: string, level: EffortLevel) => void", "档位变化回调"],
        ["labels", "EffortSliderLabels", "可选文案覆盖（默认英文）"],
      ],
      code: `<EffortSlider variant="segmented" defaultValue="medium" onChange={setEffort} />`,
    },
  },
  demos: {
    toolCall: {
      userPrompt: "跑一遍回归，修复审批卡片动画。",
      groupLabel: "运行了 3 个工具",
      retryLabel: "正在重试文件编辑",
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
      quota: { used: 41200, limit: 50000, label: "5 小时用量限额", resetsInMinutes: 125 },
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
        { id: "q1", title: "修复 Mauvi 终端输出乱码", priority: "high", eta: "约 4 分钟", agent: "Gemini", workerId: "w3" },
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
    browserPreview: {
      url: "https://console.mauvi.dev/webhooks",
      title: "Mauvi 控制台 — Webhooks",
      steps: [
        { id: "bp-1", label: "在搜索框筛选 invoice.paid", x: 76, y: 13, targetId: "search", value: "invoice.paid", timeLabel: "0.4s" },
        { id: "bp-2", label: "选中账单回调路由卡片", x: 28, y: 56, targetId: "card-1", timeLabel: "1.1s" },
        { id: "bp-3", label: "开启指数退避重试开关", x: 72, y: 56, targetId: "card-2", timeLabel: "1.9s" },
        { id: "bp-4", label: "点击保存回调策略", x: 84, y: 86, targetId: "submit", url: "https://console.mauvi.dev/webhooks?saved=true", timeLabel: "2.7s" },
      ],
    },
    artifactPreview: {
      title: "网关限流器上线规范",
      versions: [
        {
          version: "v1",
          label: "初版草稿",
          timestamp: "18 分钟前",
          tabs: {
            document: {
              title: "网关限流器上线规范（草稿）",
              subtitle: "由架构 Agent 生成 · v1 初始大纲",
              sections: [
                {
                  heading: "方案摘要",
                  paragraphs: [
                    "在网关边缘引入固定时间窗计数器，防止并发子 Agent 突发请求打满上游额度。",
                  ],
                  bullets: [
                    "按工作区设置 60 秒固定计数窗口",
                    "超出阈值立即返回 HTTP 429 状态码",
                  ],
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [2],
              content: [
                "export function allowRequest(count: number, max = 60): boolean {",
                "  return count < max;",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "固定窗口基线吞吐与成功率",
              unit: "req/s",
              seriesLabel: "吞吐量",
              trendLabel: "成功率 %",
              points: [
                { label: "00:00", value: 48, trend: 94.0 },
                { label: "04:00", value: 56, trend: 95.2 },
                { label: "08:00", value: 88, trend: 92.8 },
                { label: "12:00", value: 104, trend: 91.5 },
                { label: "16:00", value: 92, trend: 93.4 },
                { label: "20:00", value: 70, trend: 95.8 },
              ],
            },
          },
        },
        {
          version: "v2",
          label: "滑动时间窗",
          timestamp: "9 分钟前",
          tabs: {
            document: {
              title: "网关限流器上线规范",
              subtitle: "由架构 Agent 生成 · v2 滑动窗口优化",
              sections: [
                {
                  heading: "方案摘要",
                  paragraphs: [
                    "将固定计数器升级为滑动窗口令牌桶，消除整分边界处的突发毛刺。",
                  ],
                  bullets: [
                    "单工作区突发上限提升至 100 req/min",
                    "限流响应自动附带 Retry-After 退避头",
                  ],
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [5],
              content: [
                "export interface BucketConfig {",
                "  capacity: number;",
                "}",
                "export function allowRequest(tokens: number): boolean {",
                "  return tokens >= 1;",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "滑动窗口压测吞吐表现",
              unit: "req/s",
              seriesLabel: "吞吐量",
              trendLabel: "成功率 %",
              points: [
                { label: "00:00", value: 58, trend: 97.2 },
                { label: "04:00", value: 74, trend: 98.0 },
                { label: "08:00", value: 106, trend: 98.3 },
                { label: "12:00", value: 128, trend: 98.6 },
                { label: "16:00", value: 119, trend: 98.9 },
                { label: "20:00", value: 88, trend: 99.1 },
              ],
            },
          },
        },
        {
          version: "v3",
          label: "最新版",
          timestamp: "2 分钟前",
          tabs: {
            document: {
              title: "网关限流器上线规范",
              subtitle: "由架构 Agent 生成 · 2 分钟前更新",
              sections: [
                {
                  heading: "方案摘要",
                  paragraphs: [
                    "在网关层落地滑动令牌桶与柔性溢出队列，确保多子 Agent 高频工具循环不会抢占前台交互轮次。",
                  ],
                  bullets: [
                    "单工作区突发容量 120 req/min，超额平滑进入等待队列",
                    "429 自动重试全程透传幂等键，避免重复副作用",
                    "对现有 SSE 流式连接保持零破坏性兼容",
                  ],
                  callout: "上线建议：先开启 24 小时影子计量观测，确认无误判后再切换硬拦截。",
                },
              ],
            },
            code: {
              filename: "src/gateway/rateLimiter.ts",
              language: "ts",
              highlightLines: [7, 8],
              content: [
                "export interface BucketConfig {",
                "  capacity: number;",
                "  refillPerSec: number;",
                "}",
                "",
                "export function allowRequest(tokens: number, cost = 1): boolean {",
                "  if (tokens < cost) return false;",
                "  return Number.isFinite(tokens - cost);",
                "}",
              ].join("\n"),
            },
            chart: {
              caption: "P95 网关吞吐量与请求成功率",
              unit: "req/s",
              seriesLabel: "吞吐量",
              trendLabel: "成功率 %",
              points: [
                { label: "00:00", value: 64, trend: 98.4 },
                { label: "04:00", value: 82, trend: 99.1 },
                { label: "08:00", value: 118, trend: 99.4 },
                { label: "12:00", value: 146, trend: 99.6 },
                { label: "16:00", value: 134, trend: 99.7 },
                { label: "20:00", value: 98, trend: 99.8 },
              ],
            },
          },
        },
      ],
    },
    agentMemory: {
      title: "Agent 记忆",
      items: [
        { id: "m1", category: "preference", content: "偏好单文件自包含组件，样式走 CSS 变量 token，不引入 Tailwind。", confidence: 0.98, source: "DESIGN.md", updatedAt: "15 分钟前" },
        { id: "m2", category: "project", content: "生产构建先在 Node 22 下执行 tsc --noEmit 严格类型检查，再运行 Vite 打包。", confidence: 0.94, source: "package.json", updatedAt: "1 小时前" },
        { id: "m3", category: "fact", content: "网关限流器对每个工作区限制 120 req/min，并在限流时返回 Retry-After 响应头。", confidence: 0.89, source: "PR #42 评审", updatedAt: "3 小时前" },
        { id: "m4", category: "workflow", content: "推送远程 tag 或修改保护分支前，必须暂停并等待人工审批确认。", confidence: 0.96, source: "会话 #18", updatedAt: "昨天" },
        { id: "m5", category: "preference", content: "界面过渡时长控制在 150–260ms ease-out，并完整支持 prefers-reduced-motion。", confidence: 0.82, source: "对话反馈", updatedAt: "2 天前" },
      ],
    },
    scheduleCard: {
      name: "早间 PR 与构建巡检简报",
      cron: "0 9 * * 1-5",
      description: "工作日早上 9:00",
      timezone: "UTC+8",
      agent: "巡检 Agent",
      recentRuns: [
        { id: "r1", status: "success", timeLabel: "周一 09:00", detail: "11.4s · 已投递简报" },
        { id: "r2", status: "success", timeLabel: "周二 09:00", detail: "9.8s · 已投递简报" },
        { id: "r3", status: "failed", timeLabel: "周三 09:00", detail: "30.0s · Webhook 响应超时" },
        { id: "r4", status: "success", timeLabel: "周四 09:00", detail: "12.1s · 重试恢复并发送" },
        { id: "r5", status: "skipped", timeLabel: "周五 09:00", detail: "窗口期内无新提交" },
        { id: "r6", status: "success", timeLabel: "周一 09:00", detail: "10.6s · 汇总 4 个 PR" },
        { id: "r7", status: "success", timeLabel: "今天 09:00", detail: "8.9s · 汇总 6 个 PR" },
      ],
    },
    voiceWaveform: {
      transcript:
        "请在隔离沙箱里跑一遍网关限流集成测试，收集失败用例日志，并在推送前生成一份简洁的回滚预案。",
    },
    citationSources: {
      segments: [
        {
          text: "子 Agent 的工具调用默认在只读根挂载的临时命名空间沙箱内执行",
          citations: [1],
        },
        {
          text: "；出站网络请求仅限白名单 MCP 服务端点并按会话记录审计摘要",
          citations: [2],
        },
        {
          text: "，未固定到项目上下文的临时快照会在 24 小时后自动清理回收",
          citations: [1, 3],
        },
        { text: "。" },
      ],
      sources: [
        {
          id: "src-1",
          index: 1,
          title: "沙箱隔离与文件系统挂载契约",
          domain: "docs.mauvi.dev",
          snippet:
            "执行器通过写时复制覆盖层挂载项目工作区目录，宿主机凭证与全局配置始终隔离在容器边界之外。",
          relevance: 0.96,
          faviconText: "M",
        },
        {
          id: "src-2",
          index: 2,
          title: "MCP 传输层出站策略规范",
          domain: "modelcontextprotocol.io",
          snippet:
            "所有由工具发起的网络调用必须匹配已声明的服务源站，并在会话审计日志中记录耗时与载荷摘要。",
          relevance: 0.91,
          faviconText: "MC",
        },
        {
          id: "src-3",
          index: 3,
          title: "会话留存周期与上下文压缩策略",
          domain: "github.com",
          snippet:
            "未固定的临时检查点将在 24 小时后自动过期清理；项目级长期事实则持久化保存在工作区记忆库中。",
          relevance: 0.87,
          faviconText: "GH",
        },
      ],
    },
    sandboxCard: {
      name: "sbx-worker-04",
      image: "node:22-slim",
      memoryDetail: "328 / 512 MB",
      files: [
        { path: "src/gateway/rateLimiter.ts", additions: 42, deletions: 8 },
        { path: "src/gateway/rateLimiter.test.ts", additions: 64, deletions: 0 },
        { path: "src/config/limits.json", additions: 5, deletions: 3 },
      ],
      logs: [
        "$ pnpm test src/gateway/rateLimiter.test.ts",
        "✓ 滑动窗口突发容量允许 120 req/min (14ms)",
        "✓ 令牌耗尽时正确返回 Retry-After 响应头 (9ms)",
        "Test Files  1 passed (1) · 总耗时 418ms",
      ],
    },
    promptEditor: {
      title: "系统提示词",
      defaultValue: [
        "你是一名负责 {{repo_name}} 代码库的 {{role}}。",
        "请保持最小化变更、核对边界条件，并以 {{output_format}} 输出最终审查结论。",
      ].join("\n"),
      variables: [
        { name: "role", value: "资深 TypeScript 审查员" },
        { name: "repo_name", value: "mauvi-ui" },
        { name: "output_format", value: "精炼的 Markdown 要点列表" },
      ],
      versions: [
        {
          version: "v2.3",
          label: "上一版",
          content: [
            "你是一名审查 {{repo_name}} 变更的 {{role}}。",
            "请用纯文本简要汇总发现的问题。",
          ].join("\n"),
        },
        {
          version: "v2.4",
          label: "当前版",
          content: [
            "你是一名负责 {{repo_name}} 代码库的 {{role}}。",
            "请保持最小化变更、核对边界条件，并以 {{output_format}} 输出最终审查结论。",
          ].join("\n"),
        },
      ],
    },
    questionWizard: {
      title: "开始迁移之前",
      questions: [
        {
          id: "store",
          title: "会话缓存应使用哪种数据库？",
          description: "这会决定驱动选型与回滚方案。",
          required: true,
          options: [
            { id: "redis", label: "Redis", description: "速度快、数据易失，技术栈中已有" },
            { id: "postgres", label: "Postgres", description: "持久可靠，少运维一个服务" },
            { id: "sqlite", label: "SQLite", description: "本地文件，单节点最简单" },
          ],
        },
        {
          id: "scope",
          title: "我可以改动多少旧代码？",
          options: [
            { id: "minimal", label: "只改缓存层" },
            { id: "adapters", label: "缓存层及其适配器" },
            { id: "all", label: "所有读取会话的代码" },
          ],
          allowFreeText: true,
        },
        {
          id: "notes",
          title: "还有其他需要我注意的吗？",
          description: "可选。约束条件、截止时间或需要避开的文件。",
        },
      ],
    },
    planWorkbench: {
      advance: "推进模拟",
      advanceHint: "把运行中 → 验证中 → 待评审，并启动已解除阻塞的排队项。",
      reset: "重置",
      flakyNote: "提示：“清理旧请求头”首次验证会失败，重试后通过。",
      items: [
        { id: "p1", title: "抽取限流中间件", status: "merged", executor: "claude-code" },
        { id: "p2", title: "新增滑动窗口限流器", status: "running", dependsOn: ["p1"], executor: "codex", verifyCommand: "pnpm test limiter" },
        { id: "p3", title: "把限流器接入网关路由", status: "queued", dependsOn: ["p2"], executor: "claude-code", conflictFiles: ["src/gateway/routes.ts"] },
        { id: "p4", title: "更新配置 schema 与文档", status: "review", dependsOn: ["p1"], executor: "gemini-cli", verifyCommand: "pnpm test config", conflictFiles: ["src/config/limits.json", "docs/limits.md"] },
        { id: "p5", title: "压力测试套件", status: "queued", dependsOn: ["p3", "p4"], executor: "codex", verifyCommand: "pnpm test:load" },
        { id: "p6", title: "清理旧请求头", status: "queued", executor: "claude-code", verifyCommand: "pnpm lint" },
      ],
    },
    verificationReport: {
      rerunNote: "重新运行：限流检查第二次通过，看板检查仍然超时。",
      reset: "重置",
      checks: [
        { id: "v1", name: "登录返回 200 并下发会话 Cookie", status: "passed", detail: "POST /api/login → 200（84ms）\nSet-Cookie: sid=…; HttpOnly; SameSite=Lax", screenshotUrl: demoShot("登录返回 2", "ok") },
        { id: "v2", name: "限流触发 429 时返回 Retry-After", status: "failed", category: "断言失败", detail: "期望响应头包含 Retry-After\n实际收到：content-type、x-request-id", screenshotUrl: demoShot("限流触发 4", "bad") },
        { id: "v3", name: "用量看板 2 秒内完成渲染", status: "failed", category: "超时", detail: "等待 [data-testid=usage-chart] 超过 5000ms 仍未出现", screenshotUrl: demoShot("用量看板 2", "bad") },
        { id: "v4", name: "深色主题文字对比度 ≥ 4.5:1", status: "unverified" },
        { id: "v5", name: "空状态文案与规格一致", status: "passed", detail: "标题与提示文案与已确认文本一致。" },
      ],
    },
    diffAnnotation: {
      hint: "悬停某一行并点击 + 添加「修复 / 疑问 / 细节」批注，然后提交返工。",
      submittedNote: "返工请求已发送给 Agent。",
      files: [
        {
          path: "src/gateway/rateLimiter.ts",
          lines: [
            { type: "ctx", text: "export function allowRequest(key: string, now = Date.now()) {", oldNo: 12, newNo: 12 },
            { type: "del", text: "  const bucket = counters.get(key) ?? 0;", oldNo: 13 },
            { type: "del", text: "  if (bucket >= MAX_PER_MINUTE) return false;", oldNo: 14 },
            { type: "add", text: "  const hits = (windows.get(key) ?? []).filter((t) => now - t < WINDOW_MS);", newNo: 13 },
            { type: "add", text: "  if (hits.length >= MAX_PER_MINUTE) {", newNo: 14 },
            { type: "add", text: "    return { ok: false, retryAfterMs: WINDOW_MS - (now - hits[0]) };", newNo: 15 },
            { type: "add", text: "  }", newNo: 16 },
            { type: "add", text: "  windows.set(key, [...hits, now]);", newNo: 17 },
            { type: "add", text: "  return { ok: true };", newNo: 18 },
            { type: "ctx", text: "}", oldNo: 15, newNo: 19 },
          ],
        },
        {
          path: "src/gateway/routes.ts",
          lines: [
            { type: "ctx", text: "router.use(async (req, res, next) => {", oldNo: 31, newNo: 31 },
            { type: "add", text: "  const result = allowRequest(req.workspaceId);", newNo: 32 },
            { type: "add", text: "  if (!result.ok) {", newNo: 33 },
            { type: "add", text: "    res.set(\"Retry-After\", String(Math.ceil(result.retryAfterMs / 1000)));", newNo: 34 },
            { type: "add", text: "    return res.status(429).end();", newNo: 35 },
            { type: "add", text: "  }", newNo: 36 },
            { type: "ctx", text: "  next();", oldNo: 32, newNo: 37 },
            { type: "ctx", text: "});", oldNo: 33, newNo: 38 },
          ],
        },
      ],
      annotations: [
        { id: "n1", file: "src/gateway/rateLimiter.ts", lineIndex: 4, kind: "question", text: "这个窗口是按工作区还是按 key 计？规格里写的是按工作区。" },
      ],
    },
    briefingDigest: {
      quota: { used: 5, limit: 8 },
      quietHours: "22:00–08:00",
      simulateInterrupt: "+ 模拟一条 P1 打断",
      hint: "点击任意事项查看，采纳或忽略底部的调优建议，也可模拟新 P1 打断观察排序与配额变化。",
      openedNote: (title) => `已打开事项：「${title}」`,
      confirmedNote: (text) => `策略已生效：${text}`,
      dismissedNote: (text) => `已忽略建议：${text}`,
      items: [
        {
          id: "b1",
          title: "选择会话存储的故障切换可用区",
          kind: "decision",
          priority: "normal",
          age: "28 分钟前",
          reversible: true,
        },
        {
          id: "b2",
          title: "在生产库删除旧表 rate_counters",
          kind: "approval",
          priority: "p1",
          age: "6 分钟前",
          reversible: false,
        },
        {
          id: "b3",
          title: "夜间回归测试 42 个套件全部通过",
          kind: "info",
          priority: "normal",
          age: "1 小时前",
        },
        {
          id: "b4",
          title: "批准轮换出站 Webhook 签名密钥",
          kind: "approval",
          priority: "normal",
          age: "45 分钟前",
          reversible: true,
        },
        {
          id: "b5",
          title: "确认 429 响应的退避重试策略",
          kind: "decision",
          priority: "p1",
          age: "12 分钟前",
          reversible: true,
        },
      ],
      extraItem: {
        id: "b6",
        title: "批准推送紧急热修标签 v0.4.3",
        kind: "approval",
        priority: "p1",
        age: "刚刚",
        reversible: false,
      },
      proposals: [
        {
          id: "tp1",
          text: "免打扰时段内自动批准只读 Postgres EXPLAIN 查询。",
        },
        {
          id: "tp2",
          text: "将普通优先级的通知汇总到次日 08:30 早间简报。",
        },
      ],
    },
    sessionSidebar: {
      groupByAria: "会话分组方式",
      groupByOptions: [
        { value: "project", label: "按项目" },
        { value: "time", label: "按时间" },
      ],
      frameEyebrow: "当前工作区会话",
      onlineChip: "执行器已连接",
      offlineChip: "执行器休眠中",
      attentionCallout: "阻塞中——该会话有一项审批或提问正等待你处理。",
      readyCallout: "Agent 循环正常——可随时继续下达指令。",
      emptySelection: "请从左侧边栏选择一个会话。",
      statusIdle: "悬停会话行可重命名、归档，或带行内确认地删除。",
      statusSelected: (title) => `已切换到「${title}」。`,
      statusRenamed: (title) => `已重命名为「${title}」。`,
      statusArchived: (title) => `已归档「${title}」。`,
      statusDeleted: (title) => `已删除「${title}」。`,
      sessions: [
        {
          id: "s1",
          title: "上线滑动窗口限流器",
          project: "gateway-v2",
          updatedAt: "4 分钟前",
          attention: true,
          unread: true,
          executorOnline: true,
        },
        {
          id: "s2",
          title: "轮换 Webhook HMAC 签名密钥",
          project: "gateway-v2",
          updatedAt: "昨天",
          executorOnline: true,
        },
        {
          id: "s3",
          title: "第六批人机协同组件开发",
          project: "mauvi-ui",
          updatedAt: "22 分钟前",
          unread: true,
          executorOnline: true,
        },
        {
          id: "s4",
          title: "审查减弱动态效果过渡曲线",
          project: "mauvi-ui",
          updatedAt: "2 小时前",
          executorOnline: true,
        },
        {
          id: "s5",
          title: "迁移在线示例到 React 19",
          project: "docs-site",
          updatedAt: "昨天",
          attention: true,
          executorOnline: false,
        },
        {
          id: "s6",
          title: "缩减冷启动包体积",
          project: "docs-site",
          updatedAt: "4 天前",
          executorOnline: false,
        },
      ],
    },
    executorCard: {
      switcherAria: "选择 CLI 执行器预设",
      presets: [
        {
          id: "claude-code",
          label: "Claude Code",
          path: "/opt/homebrew/bin/claude",
          version: "1.0.28",
          state: "ready",
          model: "claude-sonnet-4-5",
          sandboxAvailable: true,
        },
        {
          id: "codex-cli",
          label: "Codex CLI",
          path: "/usr/local/bin/codex",
          version: "0.42.1",
          state: "not-logged-in",
          model: "codex-mini-latest",
          sandboxAvailable: true,
          errorReason: "OAuth 会话已过期——请在终端执行 `codex login` 后点击「探测环境」。",
        },
        {
          id: "gemini-cli",
          label: "Gemini CLI",
          state: "not-installed",
          sandboxAvailable: false,
          errorReason: "未在 /usr/local/bin 或 ~/.local/bin 中找到 `gemini` 可执行文件。",
        },
      ],
      probedReady: (label) => ({
        id: label.toLowerCase().replace(/\s+/g, "-"),
        label,
        path: `/usr/local/bin/${label.split(" ")[0].toLowerCase()}`,
        version: "1.2.0",
        state: "ready",
        model: "default-pro",
        sandboxAvailable: true,
      }),
      selfTestPass: (label, model) => ({
        ok: true,
        detail: `${label} 标准流往返响应正常（38ms）${model ? ` · 模型 ${model}` : ""}`,
      }),
      selfTestFail: (_label, reason) => ({
        ok: false,
        detail: reason || "健康检查退出码为 1——请检查登录凭证与可执行权限。",
      }),
      hint: "切换上方预设可预览五种生命周期状态，也可点击「探测环境」「自检」与右上角启停开关。",
      noteToggled: (label, enabled) => `${label} 已${enabled ? "启用" : "停用"}。`,
      noteProbed: (label) => `已探测 ${label}——二进制路径与会话状态已刷新为就绪。`,
      noteTested: (label, ok) => `${label} 自检${ok ? "已通过" : "发现异常"}。`,
    },
    mcpServerCard: {
      switcherAria: "选择 MCP 服务预设",
      servers: [
        {
          id: "github-mcp",
          name: "GitHub MCP",
          transport: "http",
          trust: "confirm",
          status: "connected",
          tools: [
            "list_pull_requests",
            "get_pull_request_diff",
            "create_issue_comment",
            "search_code",
            "get_commit_status",
            "list_workflow_runs",
          ],
          secrets: ["GITHUB_PERSONAL_ACCESS_TOKEN", "WEBHOOK_SIGNING_SECRET"],
        },
        {
          id: "postgres-ro",
          name: "Postgres 数仓",
          transport: "stdio",
          trust: "read-only",
          status: "error",
          tools: ["query_readonly", "list_schemas", "describe_table", "explain_plan"],
          secrets: ["DATABASE_READONLY_URL"],
        },
      ],
      hint: "本示例仅模拟保存和连接测试。请使用虚构的测试值，切勿输入真实密钥。",
      testOkDetail: (_name, transport, count) =>
        `${transport.toUpperCase()} 握手正常 · 31ms 内校验 ${count} 个工具`,
      testErrDetail: (name) =>
        `${name} 鉴权失败——请先在上方保存有效密钥后再重新测试连接。`,
      noteTrust: (name, trust) => `${name} 信任级别已更新为「${trust}」。`,
      noteSecret: (name, secretName) =>
        `已为 ${name} 写入密钥 ${secretName}（界面不保留明文）。`,
      noteTested: (name, ok) =>
        `${name} 连接测试${ok ? "成功" : "失败——保存密钥后可恢复连接"}。`,
    },
    agentMetroMap: {
      lines: [
        {
          id: "research",
          name: "研究",
          stations: [
            { id: "scan", label: "扫描仓库", status: "done", detail: "14 个文件" },
            { id: "trace", label: "梳理接口", status: "done", detail: "3 条路由" },
            { id: "handoff-spec", label: "规格交接", status: "done", shared: true, detail: "→ 编码" },
            { id: "cite", label: "整理引用", status: "active", detail: "3 / 4 篇文档" },
          ],
        },
        {
          id: "code",
          name: "编码",
          stations: [
            { id: "handoff-spec", label: "规格交接", status: "done", shared: true, detail: "来自研究" },
            { id: "patch", label: "编写限流器", status: "done", detail: "+84 −12" },
            { id: "test", label: "回归测试", status: "done", detail: "285 / 285" },
            { id: "handoff-pr", label: "PR 交接", status: "done", shared: true, detail: "→ 评审" },
          ],
        },
        {
          id: "review",
          name: "评审",
          stations: [
            { id: "handoff-pr", label: "PR 交接", status: "done", shared: true, detail: "来自编码" },
            { id: "sandbox", label: "出站校验", status: "done", detail: "沙箱正常" },
            { id: "gate", label: "发版审批", status: "approval", detail: "推送 v0.5.0" },
            { id: "publish", label: "正式发布", status: "queued", detail: "npm 与标签" },
          ],
        },
      ],
    },
    webSearchTrail: {
      queries: [
        {
          id: "q1",
          query: "滑动窗口限流 Retry-After RFC 6585 响应头",
          status: "done",
          sources: [
            { id: "s1", title: "RFC 6585 — 429 Too Many Requests", domain: "datatracker.ietf.org", faviconColor: "#2f7cf6" },
            { id: "s2", title: "Retry-After HTTP 响应头语义规范", domain: "developer.mozilla.org", faviconColor: "#0891b2" },
          ],
        },
        {
          id: "q2",
          query: "Redis Lua 原子令牌桶 突发配额控制",
          status: "done",
          sources: [
            { id: "s3", title: "基于 Redis 与 Lua 的分布式限流实践", domain: "redis.io", faviconColor: "#dc2626" },
            { id: "s4", title: "边缘网关令牌桶突发整形架构", domain: "cloudflare.com", faviconColor: "#f59e0b" },
          ],
        },
        {
          id: "q3",
          query: "motion/react stagger reducedMotion 无障碍折叠披露",
          status: "done",
          sources: [
            { id: "s5", title: "MotionConfig 与减弱动态效果指南", domain: "motion.dev", faviconColor: "#8b5cf6" },
            { id: "s6", title: "Variants 错落入场与弹簧物理过渡", domain: "motion.dev", faviconColor: "#2f7cf6" },
            { id: "s7", title: "WCAG 2.2 动态控制与披露组件规范", domain: "w3.org", faviconColor: "#16a34a" },
            { id: "s8", title: "React 19 无障碍交互原语最佳实践", domain: "react.dev", faviconColor: "#0891b2" },
          ],
        },
      ],
    },
    attachmentTray: {
      attachments: [
        { id: "a1", name: "线框图-v3.png", kind: "image", size: 482000, status: "uploading", progress: 62 },
        { id: "a2", name: "Q3-季度报告.pdf", kind: "file", size: 2400000, status: "parsing" },
        { id: "a3", name: "server.log.ts", kind: "code", size: 912000, status: "ready", truncated: true },
        { id: "a4", name: "需求说明.docx", kind: "file", size: 128000, status: "error" },
      ],
    },
    effortSlider: {
      levels: [
        { id: "low", label: "低", detail: "最快最省——极少推理，适合简单改动。" },
        { id: "medium", label: "中", detail: "速度与深度均衡——日常任务的默认档。" },
        { id: "high", label: "高", detail: "更深入的推理——token 约翻倍，响应明显变慢。" },
        { id: "xhigh", label: "极高", detail: "最大强度——token 消耗最高，适合复杂多步问题。" },
      ],
    },
  },
  componentLabels: zhComponentLabels,
  footer: {
    license: "Mauvi UI · MIT License · © 2026 JZDKG",
    note: "Agent 视图和输入框参考了 Affect UI 的公开演示。",
    visitors: "次访问",
    privacy: "仅匿名计数，不收集个人信息。",
  },
};

export const messages: Record<Locale, ShowcaseMessages> = { en, zh };
