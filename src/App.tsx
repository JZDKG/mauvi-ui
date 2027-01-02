import { PermissionDemo } from "./PermissionDemo";
import { QueueDemo, TreeDemo, TraceDemo, MetroDemo } from "./AgentDemos";
import { BatchSix } from "./BatchSix";
import { lazy, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { ToolCallCard, ToolCallGroup } from "./components/ToolCallCard";
import { CommandMenu } from "./components/CommandMenu";
import { CodeBlock } from "./components/CodeBlock";
import { ThinkingLoader } from "./components/ThinkingLoader";
import { SegmentedControl } from "./components/SegmentedControl";
import type { AttachmentItem, CommandItem, ContextSegment, EmptyStateVariant, ScheduleRunRecord } from "./index";
import { ComponentDirectory, Section } from "./Showcase";
import "./showcase.css";
import { Library, LibraryContext, useRoute, useLibraryText } from "./Library";
import { I18nProvider, useI18n, type Locale } from "./i18n";
import type { CommandIconKind, SectionId } from "./i18n/messages";
import { VisitorCount } from "./VisitorCount";

const CollectionDemo = lazy(() => import("./CollectionDemo"));
const EvidenceDemo = lazy(() => import("./EvidenceDemo"));
const ReworkDemo = lazy(() => import("./ReworkDemo"));
const DeliveryDemo = lazy(() => import("./DeliveryDemo"));
const ResultDemo = lazy(() => import("./ResultDemo"));
const RetryDemo = lazy(() => import("./RetryDemo"));
const ResearchDemo = lazy(() => import("./ResearchDemo"));
const ChangesDemo = lazy(() => import("./ChangesDemo"));
const DockDemo = lazy(() => import("./DockDemo"));
const DraftDemo = lazy(() => import("./DraftDemo"));
const InputContextDemo = lazy(() => import("./InputContextDemo"));
const ExplorationDemo = lazy(() => import("./ExplorationDemo"));
const TranscriptDemo = lazy(() => import("./TranscriptDemo"));
const AIAnswer = lazy(() => import("./components/AIAnswer").then((m) => ({ default: m.AIAnswer })));
const AgentActivityLog = lazy(() => import("./components/AgentActivityLog").then((m) => ({ default: m.AgentActivityLog })));
const AgentBoard = lazy(() => import("./components/AgentBoard").then((m) => ({ default: m.AgentBoard })));
const AgentCheckpoints = lazy(() => import("./components/AgentCheckpoints").then((m) => ({ default: m.AgentCheckpoints })));
const AgentHandoff = lazy(() => import("./components/AgentHandoff").then((m) => ({ default: m.AgentHandoff })));
const AgentHealthCard = lazy(() => import("./components/AgentHealthCard").then((m) => ({ default: m.AgentHealthCard })));
const AgentInbox = lazy(() => import("./components/AgentInbox").then((m) => ({ default: m.AgentInbox })));
const AgentMemory = lazy(() => import("./components/AgentMemory").then((m) => ({ default: m.AgentMemory })));
const PlanDemo = lazy(() => import("./PlanDemo"));
const AgentPlan = lazy(() => import("./components/AgentPlan").then((m) => ({ default: m.AgentPlan })));
const ToolCallDemo = lazy(() => import("./ToolCallDemo"));
const CompactionDemo = lazy(() => import("./CompactionDemo"));
const ReasoningDemo = lazy(() => import("./ReasoningDemo"));
const SteeringDemo = lazy(() => import("./SteeringDemo"));
const AgentQueue = lazy(() => import("./components/AgentQueue").then((m) => ({ default: m.AgentQueue })));
const AgentTree = lazy(() => import("./components/AgentTree").then((m) => ({ default: m.AgentTree })));
const ComposerToolsDemo = lazy(() => import("./ComposerToolsDemo"));
const WorkspaceDemo = lazy(() => import("./WorkspaceDemo"));
const MarkdownDemo = lazy(() => import("./MessageDemos"));
const InterruptedDemo = lazy(() => import("./InterruptedDemo"));
const GrantsDemo = lazy(() => import("./GrantsDemo"));
const ApprovalDemo = lazy(() => import("./ApprovalDemo"));
const ApprovalCard = lazy(() => import("./components/ApprovalCard").then((m) => ({ default: m.ApprovalCard })));
const ArtifactPreview = lazy(() => import("./components/ArtifactPreview").then((m) => ({ default: m.ArtifactPreview })));
const AutonomyDial = lazy(() => import("./components/AutonomyDial").then((m) => ({ default: m.AutonomyDial })));
const BrowserPreview = lazy(() => import("./components/BrowserPreview").then((m) => ({ default: m.BrowserPreview })));
const VoiceDemo = lazy(() => import("./VoiceDemo"));
const CitationSources = lazy(() => import("./components/CitationSources").then((m) => ({ default: m.CitationSources })));
const ContextUsage = lazy(() => import("./components/ContextUsage").then((m) => ({ default: m.ContextUsage })));
const CostCard = lazy(() => import("./components/CostCard").then((m) => ({ default: m.CostCard })));
const DecisionInbox = lazy(() => import("./components/DecisionInbox").then((m) => ({ default: m.DecisionInbox })));
const DiffView = lazy(() => import("./components/DiffView").then((m) => ({ default: m.DiffView })));
const EmptyState = lazy(() => import("./components/EmptyState").then((m) => ({ default: m.EmptyState })));
const FileTree = lazy(() => import("./components/FileTree").then((m) => ({ default: m.FileTree })));
const MessageActions = lazy(() => import("./components/MessageActions").then((m) => ({ default: m.MessageActions })));
const FeedbackDemo = lazy(() => import("./FeedbackDemo"));
const ModelControlsDemo = lazy(() => import("./ModelDemo"));
const ModelPicker = lazy(() => import("./components/ModelPicker").then((m) => ({ default: m.ModelPicker })));
const NotificationStack = lazy(() => import("./components/NotificationStack").then((m) => ({ default: m.NotificationStack })));
const PromptEditor = lazy(() => import("./components/PromptEditor").then((m) => ({ default: m.PromptEditor })));
const SandboxCard = lazy(() => import("./components/SandboxCard").then((m) => ({ default: m.SandboxCard })));
const ScheduleCard = lazy(() => import("./components/ScheduleCard").then((m) => ({ default: m.ScheduleCard })));
const SettingsPanel = lazy(() => import("./components/SettingsPanel").then((m) => ({ default: m.SettingsPanel })));
const StreamingText = lazy(() => import("./components/StreamingText").then((m) => ({ default: m.StreamingText })));
const TerminalView = lazy(() => import("./components/TerminalView").then((m) => ({ default: m.TerminalView })));
const TraceWaterfall = lazy(() => import("./components/TraceWaterfall").then((m) => ({ default: m.TraceWaterfall })));
const UsageChart = lazy(() => import("./components/UsageChart").then((m) => ({ default: m.UsageChart })));
const VoiceWaveform = lazy(() => import("./components/VoiceWaveform").then((m) => ({ default: m.VoiceWaveform })));

const AgentMetroMap = lazy(() => import("./components/AgentMetroMap").then((m) => ({ default: m.AgentMetroMap })));
const WebSearchTrail = lazy(() => import("./components/WebSearchTrail").then((m) => ({ default: m.WebSearchTrail })));
const AttachmentTray = lazy(() => import("./components/AttachmentTray").then((m) => ({ default: m.AttachmentTray })));
const EffortSlider = lazy(() => import("./components/EffortSlider").then((m) => ({ default: m.EffortSlider })));

const demoUsage = [
  38200, 41500, 29800, 52100, 66400, 48900, 33700, 44200, 57800, 61300,
  39600, 28400, 45700, 70200, 81500, 63900, 51200, 42800, 36900, 55400,
  72600, 88400, 67100, 49300, 34800, 46100, 59800, 74300, 69200, 52700,
].map((value, i) => ({ label: `12/${i + 1}`, value }));
const demoSave = () => new Promise<void>((resolve) => setTimeout(resolve, 600));
/** What a host might report after compacting: chat and tool output folded into a summary. */
const compactDemo = (segments: ContextSegment[], label: string): ContextSegment[] => {
  const folded = segments.filter((s) => s.id === "conversation" || s.id === "tools");
  const tokens = Math.round(folded.reduce((sum, s) => sum + s.tokens, 0) * 0.15);
  return [...segments.filter((s) => !folded.includes(s)), { id: "summary", label, tokens, color: "var(--mui-purple)" }];
};

const LANG_OPTIONS = [
  { value: "en", label: "EN" },
  { value: "zh", label: "中" },
];

function CommandIcon({ kind }: { kind: CommandIconKind }) {
  const props = {
    width: 15,
    height: 15,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "pencil":
      return <svg {...props}><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>;
    case "terminal":
      return <svg {...props}><path d="m4 17 6-6-6-6M12 19h8" /></svg>;
    case "refresh":
      return <svg {...props}><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6" /></svg>;
    case "search":
      return <svg {...props}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>;
    case "file":
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /></svg>;
    case "wrench":
      return <svg {...props}><path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7Z" /></svg>;
  }
}

function MessageDemo() {
  const { t, locale } = useI18n();
  const [msgBusy, setMsgBusy] = useState(false);
  const [msgVer, setMsgVer] = useState(0);
  const replies = t.demos.messageActions.replies;
  const activeReply = replies[msgVer % replies.length];
  return (
    <div className="col">
      <div className="user-bubble">{t.demos.messageActions.userPrompt}</div>
      <div className="msg-card">
        <div className="msg-model"><i />Mauvi · claude</div>
        <p className={`msg-body ${msgBusy ? "busy" : ""}`} key={`${msgVer}-${locale}`}>
          {activeReply}
        </p>
        <div className="msg-divider" />
        <MessageActions
          text={activeReply}
          feedbackOptions={t.demos.messageActions.feedbackOptions}
          onRegenerate={demoSave}
          onFeedbackSubmit={demoSave}
          onRegeneratingChange={setMsgBusy}
          onVersionChange={setMsgVer}
          labels={t.componentLabels.messageActions}
        />
      </div>
    </div>
  );
}

function ModelDemo() {
  const { t } = useI18n();
  const [thinking, setThinking] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [effort, setEffort] = useState<"low" | "medium" | "high">("medium");
  return (
    <div className="row">
      <span className="demo-hint">{t.demos.modelPicker.activeLabel}</span>
      <ModelPicker models={t.demos.modelPicker.models} labels={t.componentLabels.modelPicker}
        thinking={thinking} onThinkingChange={setThinking} effort={effort} onEffortChange={setEffort}
        webSearch={webSearch} onWebSearchChange={setWebSearch} />
    </div>
  );
}

function InboxDemo({ board }: { board: boolean }) {
  const { t, locale } = useI18n();
  const [tasks, setTasks] = useState<import("./components/AgentInbox").InboxTask[]>(() => [...t.demos.agentInbox.tasks,
          {id:"later", title:locale==="zh"?"汇总本周发票":"Summarize weekly invoices", status:"queued", timeLabel:"4m"},
          {id:"hold", title:locale==="zh"?"检查同步进度":"Check sync progress", status:"interrupted", timeLabel:"8m"},
          {id:"stop", title:locale==="zh"?"发送简报":"Send briefing", status:"cancelled", timeLabel:"10m"},
        ]);
  const [opened, setOpened] = useState("");
  const selected = tasks.find(task => task.id === opened);
  return (
    <>
      <AgentInbox locale={locale} defaultView={board ? "board" : "list"}
        title={locale==="en" ? "Agent inbox" : t.demos.agentInbox.title} allStates pageSize={5}
        tasks={tasks} labels={t.componentLabels.agentInbox}
        onAction={async (id, action) => {
          if (action === "open") return setOpened(id);
          await demoSave();
          setTasks(prev => action === "reject" ? prev.filter(t => t.id !== id) : prev.map(task =>
            task.id !== id ? task : { ...task, status: "running", timeLabel: locale === "zh" ? "刚刚" : "Just now",
              steps: [...(task.steps ?? []), action === "retry" ? (locale === "zh" ? "已重试" : "Retried") : (locale === "zh" ? "已批准" : "Approved")] }));
        }}
      />
      {selected && <div className="inbox-inspector">
        <strong>{selected.title}</strong> · {selected.executor}
        <ol>{selected.steps?.map((step, i) => <li key={i}>{step}</li>)}</ol>
        <button className="mini-btn" type="button" onClick={() => setOpened("")}>{t.topbar.close}</button>
      </div>}
    </>
  );
}

function AnswerDemo() {
  const { t, locale } = useI18n();
  const [index, setIndex] = useState(0);
  const zh = locale === "zh";
  const questions = zh
    ? ["Mauvi 有哪些权限档位？", "完全访问权限何时失效？", "子 Agent 也能完全访问吗？"]
    : ["How do Mauvi permissions work?", "When does full access expire?", "Do sub-agents get full access?"];
  const answers = [
    t.demos.aiAnswer.text,
    zh ? "它只对当前会话有效。重启或更换设备后，需要重新授权。[1]" :
      "Full access is scoped to the current session. Restarting or changing devices requires a fresh grant.[1]",
    zh ? "子 Agent 和无人值守的调度任务始终在独立的沙箱里运行。[2]" :
      "Sub-agents and unattended schedules stay inside isolated sandboxes regardless of the parent session’s permissions.[2]",
  ];
  const [feedback, setFeedback] = useState("");
  return <>
    <AIAnswer key={index} streaming question={questions[index]} text={answers[index]}
      sources={t.demos.aiAnswer.sources} labels={t.componentLabels.aiAnswer} modelLabel="Mauvi · claude"
      followUps={questions.filter((_, i) => i !== index)}
      onFollowUp={q => { setIndex(questions.indexOf(q)); setFeedback(""); }}
      onRegenerate={() => setFeedback("")}
      onFeedback={vote => setFeedback(vote === "up" ? (zh ? "感谢你的反馈" : "Thanks for the feedback") : "")}
    />
    {feedback && <div role="status" className="demo-hint">{feedback}</div>}
  </>;
}

function ScheduleDemo() {
  const { t, locale } = useI18n();
  const [runs, setRuns] = useState<ScheduleRunRecord[]>(t.demos.scheduleCard.recentRuns);
  return <ScheduleCard {...t.demos.scheduleCard} nextRun={8078} recentRuns={runs}
    labels={t.componentLabels.scheduleCard}
    onRunNow={async () => {
      await demoSave();
      setRuns(prev => [...prev.slice(-7), { id: String(Date.now()), status: "success",
        timeLabel: locale === "zh" ? "刚刚" : "Just now", detail: locale === "zh" ? "演示运行完成" : "Demo run completed" }]);
    }} />;
}

function SearchDemo({ replay }: { replay: boolean }) {
  const { t } = useI18n();
  const [searching, setSearching] = useState(replay);
  useEffect(() => {
    if (!searching) return;
    const timer = window.setTimeout(() => setSearching(false), 1600);
    return () => window.clearTimeout(timer);
  }, [searching]);
  const { queries } = t.demos.webSearchTrail;
  return (
    <WebSearchTrail
      queries={searching ? queries.map((q, i) => i === queries.length - 1 ? { ...q, status: "searching" } : q) : queries}
      labels={t.componentLabels.webSearchTrail}
    />
  );
}

function TrayDemo() {
  const { t } = useI18n();
  const [items, setItems] = useState(t.demos.attachmentTray.attachments);
  return (
    <AttachmentTray
      attachments={items}
      onRemove={(id) => setItems((prev) => prev.filter((a) => a.id !== id))}
      onRetry={(id) => setItems((prev) => prev.map((a) => a.id === id ? { ...a, status: "ready" } : a))}
      labels={t.componentLabels.attachmentTray}
    />
  );
}

const readMs = 320;
const testMs = 2040;
const editMs = 1840;
const retryMs = 1600;

function Demos() {
  const { locale, t } = useI18n();
  const retryTimer = useRef<number | undefined>(undefined);
  const sendTimer = useRef<number | undefined>(undefined);
  const [agentInboxKey, setAgentInboxKey] = useState(0);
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
  const library = useContext(LibraryContext);
  const [compactionKey, resetCompaction] = useState(0);
  const [reasoningKey, resetReasoning] = useState(0);
  const [steeringKey, setSteeringKey] = useState(0);
  const toolDetail = library?.selected === "tool-call-card";
  const [toolStatus, setToolStatus] = useState<"running" | "error" | "done">("error");
  const retrying = toolStatus === "running";
  // The edit and group both include time spent on the failed attempt.
  const editTotalMs = editMs + (toolStatus === "done" ? retryMs : 0);
  const [interruptedKey, setInterruptedKey] = useState(0);
  const [grantsKey, setGrantsKey] = useState(0);
  const [approvalKey, setApprovalKey] = useState(0);
  const [planKey, setPlanKey] = useState(0);
  const [answerKey, setAnswerKey] = useState(0);
  const upload = useRef<HTMLInputElement>(null);
  const nextFile = useRef(0);
  const [files, setFiles] = useState<AttachmentItem[]>([]);
  const [generating, setGenerating] = useState(false);
  const [composerNote, setComposerNote] = useState("");
  const [ctxKey, setCtxKey] = useState(0);
  const [ctxSegments, setCtxSegments] = useState<ContextSegment[]>();
  useEffect(() => setCtxSegments(undefined), [ctxKey, locale]);
  const [metroKey, setMetroKey] = useState(0);
  const [searchTrailKey, setSearchTrailKey] = useState(0);
  const [attachKey, setAttachKey] = useState(0);
  const [effortKey, setEffortKey] = useState(0);
  const ctxQuota = useMemo(() => {
    const { resetsInMinutes, ...quota } = t.demos.contextUsage.quota;
    return { ...quota, resetsAt: new Date(Date.now() + resetsInMinutes * 60000) };
  }, [t, ctxKey]);
  const [boardKey, setBoardKey] = useState(0);
  const [ckptKey, setCkptKey] = useState(0);
  const [handoffKey, setHandoffKey] = useState(0);
  const [costKey, setCostKey] = useState(0);
  const [queueKey, setQueueKey] = useState(0);
  const [removedQueueId, setRemovedQueueId] = useState<string | null>(null);
  const [termKey, setTermKey] = useState(0);
  const [streamKey, setStreamKey] = useState(0);
  const [usageKey, setUsageKey] = useState(0);
  const [settingsKey, setSettingsKey] = useState(0);
  const [emptyVariant, setEmptyVariant] = useState<EmptyStateVariant>("no-tasks");
  const [browserKey, setBrowserKey] = useState(0);
  const [artifactKey, setArtifactKey] = useState(0);
  const [memoryKey, setMemoryKey] = useState(0);
  const [scheduleKey, setScheduleKey] = useState(0);
  const [voiceKey, setVoiceKey] = useState(0);
  const [citationKey, setCitationKey] = useState(0);
  const [sandboxKey, setSandboxKey] = useState(0);
  const [promptKey, setPromptKey] = useState(0);

  useEffect(() => () => {
    clearTimeout(retryTimer.current);
    clearTimeout(sendTimer.current);
  }, []);

  const commandItems = useMemo<CommandItem[]>(
    () =>
      t.demos.commandMenu.commands.map((spec) => ({
        id: spec.id,
        label: spec.label,
        group: spec.group,
        shortcut: spec.shortcut,
        keywords: spec.keywords,
        icon: <CommandIcon kind={spec.iconKind} />,
      })),
    [t],
  );

  const activeEmpty = t.demos.emptyState.variants[emptyVariant];

  return (
    <>
        <Section
          id="tool-call-card"
          name="ToolCallCard"
          width={460}
          onReset={() => {
            clearTimeout(retryTimer.current);
            setToolStatus("error");
            setToolKey((k) => k + 1);
          }}
        >
          {toolDetail ? <ToolCallDemo key={toolKey} zh={locale === "zh"} detail /> : (
            <div key={toolKey} className="col">
              <div className="user-bubble">{t.demos.toolCall.userPrompt}</div>
              <ToolCallGroup
                label={retrying ? t.demos.toolCall.retryLabel : t.demos.toolCall.groupLabel}
                running={retrying}
                durationMs={readMs + testMs + editTotalMs}
              >
                <ToolCallCard
                  name="read_file"
                  summary={t.demos.toolCall.readSummary}
                  status="done"
                  durationMs={readMs}
                  args={{ path: "DESIGN.md" }}
                  result={{ lines: 412, tokens: 6800 }}
                  labels={t.componentLabels.toolCallCard}
                />
                <ToolCallCard
                  name="shell"
                  summary="pnpm test:fast"
                  status="done"
                  durationMs={testMs}
                  args={{ cmd: "pnpm test:fast", cwd: "~/Mauvi" }}
                  result={"✓ tests/unit/approval.test.ts (24 tests)\n✓ tests/app/worker.test.ts (58 tests)\n✓ tests/app/sandbox.test.ts (31 tests)\n✓ tests/unit/config.test.ts (17 tests)\n✓ tests/app/session.test.ts (42 tests)\n✓ tests/unit/domain.test.ts (29 tests)\n✓ tests/app/gateway.test.ts (36 tests)\n✓ tests/unit/tools.test.ts (48 tests)\nTest Files  8 passed (8)\n     Tests  285 passed (285)"}
                  labels={t.componentLabels.toolCallCard}
                />
                <ToolCallCard
                  name="edit_file"
                  summary={t.demos.toolCall.editSummary}
                  status={toolStatus}
                  durationMs={editTotalMs}
                  args={{ path: "web/src/App.tsx", old: "const theme", new: "const mode" }}
                  error={toolStatus === "error" ? t.demos.toolCall.editError : undefined}
                  result={toolStatus === "done" ? { ok: true, changedLines: 3 } : undefined}
                  onRetry={() => {
                    setToolStatus("running");
                    clearTimeout(retryTimer.current);
                    retryTimer.current = window.setTimeout(() => setToolStatus("done"), retryMs);
                  }}
                  labels={t.componentLabels.toolCallCard}
                />
              </ToolCallGroup>
            </div>
          )}
        </Section>

        <Section
          id="decision-inbox"
          name="DecisionInbox"
          width={440}
          onReset={() => setInboxKey((k) => k + 1)}
        >
          <DecisionInbox
            key={`${inboxKey}-${locale}`}
            emptyText={t.demos.decisionInbox.emptyText}
            items={t.demos.decisionInbox.items}
            onDecide={demoSave}
            labels={t.componentLabels.decisionInbox}
          />
        </Section>

        <Section id="thinking-loader" name="ThinkingLoader" width={380}>
          <div className="row">
            <ThinkingLoader
              key={`tl-${locale}`}
              phases={t.demos.thinkingLoader.phases}
              done={thinkingDone}
              doneText={t.demos.thinkingLoader.doneText}
              labels={t.componentLabels.thinkingLoader}
            />
            <button type="button" className="mini-btn" onClick={() => setThinkingDone((d) => !d)}>
              {thinkingDone ? t.demos.thinkingLoader.backToThinking : t.demos.thinkingLoader.markDone}
            </button>
          </div>
        </Section>

        <Section id="message-actions" name="MessageActions" width={400}>
          <MessageDemo />
        </Section>

        <Section id="code-block" name="CodeBlock" width={480}>
          <div className="col">
            <CodeBlock
              filename="src/app/agent.ts"
              language="ts"
              highlightLines={[4]}
              code={t.demos.codeBlock.tsCode}
              labels={t.componentLabels.codeBlock}
            />
            <CodeBlock
              variant="shell"
              code={`$ pnpm test:fast\n✓ 285 tests passed in 4.2s`}
              labels={t.componentLabels.codeBlock}
            />
          </div>
        </Section>

        <Section
          id="agent-activity-log"
          name="AgentActivityLog"
          width={560}
          onReset={() => setRunKey((k) => k + 1)}
        >
          <AgentActivityLog
            key={`${runKey}-${locale}`}
            task={t.demos.activityLog.task}
            entries={t.demos.activityLog.entries}
            onAnswer={demoSave}
            labels={t.componentLabels.agentActivityLog}
          />
        </Section>

        <Section id="segmented-control" name="SegmentedControl" width={460}>
          <div className="seg-card">
            <div className="seg-group">
              <div className="seg-head-row">
                <span className="seg-label">{t.demos.segmented.permHeading}</span>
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
                  {fullLocked ? t.demos.segmented.unlockFull : t.demos.segmented.lockFull}
                </button>
              </div>
              <SegmentedControl
                variant="pills"
                ariaLabel={t.demos.segmented.permAria}
                value={perm}
                onChange={setPerm}
                options={t.demos.segmented.permOptions(fullLocked)}
                labels={t.componentLabels.segmentedControl}
              />
            </div>
            <div className="seg-group">
              <div className="seg-label">{t.demos.segmented.rangeHeading}</div>
              <SegmentedControl
                variant="track"
                ariaLabel={t.demos.segmented.rangeAria}
                value={range}
                onChange={setRange}
                options={t.demos.segmented.rangeOptions}
                labels={t.componentLabels.segmentedControl}
              />
            </div>
            <div className="seg-group">
              <div className="seg-label">{t.demos.segmented.viewHeading}</div>
              <SegmentedControl
                variant="underline"
                ariaLabel={t.demos.segmented.viewAria}
                value={tab}
                onChange={setTab}
                options={t.demos.segmented.viewOptions}
                labels={t.componentLabels.segmentedControl}
              />
            </div>
          </div>
        </Section>

        <Section
          id="notification-stack"
          name="NotificationStack"
          width={380}
          onReset={() => setNotifKey((k) => k + 1)}
        >
          {library ? (
            <FeedbackDemo key={notifKey + locale} zh={locale === "zh"} detail={!!library.selected} notifications />
          ) : (
            <NotificationStack
              key={`${notifKey}-${locale}`}
              items={t.demos.notifications.items}
              labels={t.componentLabels.notificationStack}
            />
          )}
        </Section>

        <Section
          id="approval-card"
          name="ApprovalCard"
          width={480}
          onReset={() => setApprovalKey((k) => k + 1)}
        >
          {library ? <ApprovalDemo key={`${approvalKey}-${locale}`} zh={locale === "zh"} detail={!!library.selected}/> : (
          <div key={`${approvalKey}-${locale}`} className="col">
            <ApprovalCard
              agent={t.demos.approvalCard.highAgent}
              risk="high"
              title={t.demos.approvalCard.highTitle}
              previewLabel="SHELL"
              preview={"$ git push origin main\n→ JZDKG/mauvi-ui  main → main"}
              timeoutSec={30}
              onDecision={() => true}
              onUndo={() => true}
              locale={locale}
              labels={t.componentLabels.approvalCard}
            />
            <ApprovalCard
              agent={t.demos.approvalCard.lowAgent}
              risk="low"
              title={t.demos.approvalCard.lowTitle}
              previewLabel="READ"
              preview={"read_file  ~/.config/mauvi/config.json"}
              timeoutSec={0}
              onDecision={() => true}
              onUndo={() => true}
              locale={locale}
              labels={t.componentLabels.approvalCard}
            />
          </div>)}
        </Section>

        <Section id="session-grants" name="SessionGrants" width={480} onReset={() => setGrantsKey(k => k + 1)}>
          <GrantsDemo key={`${grantsKey}-${locale}`} zh={locale === "zh"} detail={!!library?.selected} list={!library?.selected} />
        </Section>

        <Section id="interrupted-panel" name="InterruptedPanel" width={520} onReset={() => setInterruptedKey(k => k + 1)}>
          <InterruptedDemo key={`${interruptedKey}-${locale}`} zh={locale === "zh"} detail={!!library?.selected} list={!library?.selected} />
        </Section>

        <Section id="agent-inbox" name="AgentInbox" width={library ? 780 : 520} onReset={() => setAgentInboxKey(k => k + 1)}>
          <InboxDemo board={!!library} key={locale+agentInboxKey} />
        </Section>

        <Section id="agent-tree" name="AgentTree" width={library ? 760 : 520}>
          {library ? <TreeDemo key={locale} /> : (
          <AgentTree root={t.demos.agentTree.root} labels={t.componentLabels.agentTree} />
          )}
        </Section>

        <Section
          id="trace-waterfall"
          name="TraceWaterfall"
          width={library ? 756 : 640}
          onReset={() => setTraceKey((k) => k + 1)}
        >
          {library ? <TraceDemo key={locale} /> : (
          <TraceWaterfall
            key={`${traceKey}-${locale}`}
            spans={t.demos.traceWaterfall.spans}
            labels={t.componentLabels.traceWaterfall}
          />
          )}
        </Section>

        <Section
          id="agent-plan"
          name="AgentPlan"
          width={library ? 440 : 480}
          onReset={() => setPlanKey((k) => k + 1)}
        >
          {library ? (
            <PlanDemo
              key={planKey + locale}
              zh={locale === "zh"}
              detail={!!library.selected}
              classic={
                <AgentPlan
                  running
                  title={t.demos.agentPlan.title}
                  steps={t.demos.agentPlan.steps}
                  labels={t.componentLabels.agentPlan}
                />
              }
            />
          ) : (
            <AgentPlan
              key={`${planKey}-${locale}`}
              running
              title={t.demos.agentPlan.title}
              steps={t.demos.agentPlan.steps}
              labels={t.componentLabels.agentPlan}
            />
          )}
        </Section>

        <Section id="workspace-picker" name="WorkspacePicker" width={400}>
          <WorkspaceDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} list={!library} />
        </Section>
        <Section id="markdown-message" name="MarkdownMessage" width={590}>
          <MarkdownDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="table-block" name="TableBlock" width={720}>
          <MarkdownDemo key={locale} table zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="chat-composer" name="ChatComposer" width={560}>
          <div className="col">
            <input type="file" multiple hidden ref={upload} onChange={event => {
              const added: AttachmentItem[] = Array.from(event.target.files ?? [], file => ({
                id: String(++nextFile.current), name: file.name, size: file.size, status: "ready",
                kind: file.type.startsWith("image/") ? "image" : "file",
              }));
              setFiles(prev => [...prev, ...added]);
              event.target.value = "";
            }} />
            <PermissionDemo composer detail={!!library?.selected} zh={locale==="zh"}>{(host,home)=>
            <VoiceDemo permissionHost={host} newThread={home}
              variant="agent" locale={locale}
              onAttach={item => {
                if (item==="files") upload.current?.click();
                else if(item!=="folder" && item!=="plan") {
                  const names = { claude: "Claude", goal: locale==="zh"?"目标":"Goal", skill: locale==="zh"?"录制技能":"Record a skill", draw: locale==="zh"?"绘图":"Draw", documents:locale==="zh"?"文档":"Documents",pdf:"PDF" };
                  setComposerNote((locale==="zh"?"演示操作 · ":"Demo action · ")+names[item]);
                }
              }}
              onPlanChange={enabled=>setComposerNote(enabled ? (locale==="zh"?"已开启计划模式":"Plan mode on") : "")}
              tray={files.length ? <AttachmentTray attachments={files} labels={t.componentLabels.attachmentTray}
                onRemove={id => setFiles(prev => prev.filter(f => f.id !== id))} /> : null}
              generating={generating}
              onSubmitPrompt={(text,model,context) => {
                setFiles([]);
                setGenerating(true);
                setComposerNote([model.name,context.folder,context.connectedApps.join(", "),text.slice(0,64),...files.map(file=>file.name)].filter(Boolean).join(" · "));
                clearTimeout(sendTimer.current);
                sendTimer.current = window.setTimeout(() => setGenerating(false), 3200);
              }}
              onStop={() => {
                clearTimeout(sendTimer.current);
                setGenerating(false);
                setComposerNote(t.demos.chatComposer.noteStopped);
              }}
            />
            }</PermissionDemo>
            {composerNote && <div className="demo-hint" role="status">{composerNote}</div>}
          </div>
        </Section>

        <Section
          id="ai-answer"
          name="AIAnswer"
          width={520}
          onReset={() => setAnswerKey((k) => k + 1)}
        >
          <AnswerDemo key={`${answerKey}-${locale}`} />
        </Section>

        <Section id="autonomy-dial" name="AutonomyDial" width={560}>
          {library ? <PermissionDemo detail={!!library.selected} zh={locale==="zh"}>{host=>
            <AutonomyDial locale={locale} permissionHost={host}/>
          }</PermissionDemo> : <AutonomyDial
            locale={locale}
            title={t.demos.autonomyDial.title}
            actions={t.demos.autonomyDial.actions}
            labels={t.componentLabels.autonomyDial}
          />}
        </Section>

        <Section
          id="context-usage"
          name="ContextUsage"
          width={520}
          onReset={() => setCtxKey((k) => k + 1)}
        >
          <ContextUsage
            key={`${ctxKey}-${locale}`}
            title={t.demos.contextUsage.title}
            quota={ctxQuota}
            segments={ctxSegments ?? t.demos.contextUsage.segments}
            onCompress={async () => {
              await demoSave();
              setCtxSegments(compactDemo(t.demos.contextUsage.segments, locale === "zh" ? "摘要" : "Summary"));
            }}
            labels={t.componentLabels.contextUsage}
          />
        </Section>

        <Section
          id="agent-board"
          name="AgentBoard"
          width={760}
          onReset={() => setBoardKey((k) => k + 1)}
        >
          <AgentBoard
            key={`${boardKey}-${locale}`}
            columns={t.demos.agentBoard.columns}
            cards={t.demos.agentBoard.cards}
            labels={t.componentLabels.agentBoard}
          />
        </Section>

        <Section
          id="agent-checkpoints"
          name="AgentCheckpoints"
          width={520}
          onReset={() => setCkptKey((k) => k + 1)}
        >
          <AgentCheckpoints
            key={`${ckptKey}-${locale}`}
            title={t.demos.agentCheckpoints.title}
            checkpoints={t.demos.agentCheckpoints.checkpoints}
            onRewind={demoSave}
            labels={t.componentLabels.agentCheckpoints}
          />
        </Section>

        <Section
          id="agent-handoff"
          name="AgentHandoff"
          width={520}
          onReset={() => setHandoffKey((k) => k + 1)}
        >
          <AgentHandoff
            key={`${handoffKey}-${locale}`}
            from={t.demos.agentHandoff.from}
            to={t.demos.agentHandoff.to}
            goal={t.demos.agentHandoff.goal}
            contextItems={t.demos.agentHandoff.contextItems}
            files={t.demos.agentHandoff.files}
            missing={t.demos.agentHandoff.missing}
            onAccept={demoSave}
            labels={t.componentLabels.agentHandoff}
          />
        </Section>

        <Section
          id="cost-card"
          name="CostCard"
          width={460}
          onReset={() => setCostKey((k) => k + 1)}
        >
          <CostCard
            key={`${costKey}-${locale}`}
            monthCost={86.4} todayCost={4.72} yesterdayCost={3.91} budget={100}
            breakdown={t.demos.costCard.breakdown}
            labels={t.componentLabels.costCard}
          />
        </Section>

        <Section id="model-picker" name="ModelPicker" width={420}>
          {library ? <ModelControlsDemo key={locale} zh={locale==="zh"} detail={!!library.selected}/> : <ModelDemo />}
        </Section>

        <Section id="diff-view" name="DiffView" width={620}>
          <DiffView labels={t.componentLabels.diffView} />
        </Section>

        <Section id="command-menu" name="CommandMenu" width={library ? 600 : 460}>
          {library ? <ComposerToolsDemo key={locale} zh={locale==="zh"} detail={!!library.selected} /> :
            <CommandMenu commands={commandItems} labels={t.componentLabels.commandMenu} />}
        </Section>

        <Section id="context-compaction" name="ContextCompaction" width={460} onReset={() => resetCompaction(k => k + 1)}>
          <CompactionDemo key={compactionKey + locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="reasoning-summary" name="ReasoningSummary" width={420} onReset={() => resetReasoning(k => k + 1)}>
          <ReasoningDemo key={reasoningKey + locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="evidence-feedback" name="EvidenceFeedback" width={488}>
          <EvidenceDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="rework-comparison" name="ReworkComparison" width={580}>
          <ReworkDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="artifact-card" name="ArtifactCard" width={460}>
          <DeliveryDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="delivery-pdf-preview" name="DeliveryPdfPreview" width={460}>
          <DeliveryDemo pdf key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="ticket-result-panel" name="TicketResultPanel" width={510}>
          <ResultDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="retry-task-form" name="RetryTaskForm" width={510}>
          <RetryDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="research-task-settings" name="ResearchTaskSettings" width={510}>
          <ResearchDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="plan-changes" name="PlanChanges" width={756}>
          <ChangesDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="plan-dock-tray" name="PlanDockTray" width={520}>
          <DockDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="plan-draft-editor" name="PlanDraftEditor" width={440}>
          <DraftDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="plan-input-context" name="PlanInputContext" width={360}>
          <InputContextDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="plan-exploration" name="PlanExploration" width={440}>
          <ExplorationDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="thread-transcript" name="ThreadTranscript" width={728}>
          <TranscriptDemo key={locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>
        <Section id="agent-steering" name="AgentSteering" width={460} onReset={() => setSteeringKey(k => k + 1)}>
          <SteeringDemo key={steeringKey + locale} zh={locale === "zh"} detail={!!library?.selected} />
        </Section>

        <Section
          id="agent-queue"
          name="AgentQueue"
          width={library ? 756 : 560}
          onReset={() => {
            setRemovedQueueId(null);
            setQueueKey((k) => k + 1);
          }}
        >
          {library ? library.selected ? <CollectionDemo key={locale+queueKey} zh={locale==="zh"}><QueueDemo /></CollectionDemo> : <QueueDemo key={locale} /> : (
          <div className="col">
            <AgentQueue
              key={`${queueKey}-${locale}`}
              title={t.demos.agentQueue.title}
              tasks={t.demos.agentQueue.tasks}
              workers={t.demos.agentQueue.workers}
              onAssign={demoSave}
              onRemove={async (id) => {
                await demoSave();
                setRemovedQueueId(id);
              }}
              labels={t.componentLabels.agentQueue}
            />
            {removedQueueId && (
              <div className="demo-hint" role="status" aria-live="polite">
                {t.demos.agentQueue.removedNote(removedQueueId)}
              </div>
            )}
          </div>
          )}
        </Section>

        <Section id="agent-health-card" name="AgentHealthCard" width={520}>
          <AgentHealthCard
            successRate={94.6} avgResponse="1.8s" errorRate={3.2}
            runs={t.demos.agentHealthCard.runs}
            errors={t.demos.agentHealthCard.errors}
            labels={t.componentLabels.agentHealthCard}
          />
        </Section>

        <Section id="file-tree" name="FileTree" width={440}>
          <FileTree title={t.demos.fileTree.title} labels={t.componentLabels.fileTree} />
        </Section>

        <Section
          id="terminal-view"
          name="TerminalView"
          width={620}
          onReset={() => setTermKey((k) => k + 1)}
        >
          <TerminalView
            key={`${termKey}-${locale}`}
            title={t.demos.terminalView.title}
            lines={t.demos.terminalView.lines}
            labels={t.componentLabels.terminalView}
          />
        </Section>

        <Section
          id="streaming-text"
          name="StreamingText"
          width={560}
          onReset={() => setStreamKey((k) => k + 1)}
        >
          <StreamingText
            key={`${streamKey}-${locale}`}
            text={t.demos.streamingText.text}
            labels={t.componentLabels.streamingText}
          />
        </Section>

        <Section
          id="usage-chart"
          name="UsageChart"
          width={620}
          onReset={() => setUsageKey((k) => k + 1)}
        >
          <UsageChart data={demoUsage} key={usageKey} labels={t.componentLabels.usageChart} />
        </Section>

        <Section
          id="settings-panel"
          name="SettingsPanel"
          width={560}
          onReset={() => setSettingsKey((k) => k + 1)}
        >
          <SettingsPanel
            key={`${settingsKey}-${locale}`}
            groups={t.demos.settingsPanel.groups}
            onChange={demoSave}
            onDanger={demoSave}
            labels={t.componentLabels.settingsPanel}
          />
        </Section>

        <Section id="empty-state" name="EmptyState" width={440}>
          {library ? (
            <FeedbackDemo key={locale} zh={locale === "zh"} detail={!!library.selected} />
          ) : locale === "zh" ? (
            <EmptyState showSwitcher labels={t.componentLabels.emptyState} />
          ) : (
            <div className="empty-demo-wrap">
              <div className="empty-demo-switch">
                <SegmentedControl
                  variant="track"
                  ariaLabel={t.demos.emptyState.switcherAria}
                  value={emptyVariant}
                  onChange={(v) => setEmptyVariant(v as EmptyStateVariant)}
                  options={t.demos.emptyState.switcherOptions}
                  labels={t.componentLabels.segmentedControl}
                />
              </div>
              <EmptyState
                variant={emptyVariant}
                title={activeEmpty.title}
                desc={activeEmpty.desc}
                actionLabel={activeEmpty.action}
                labels={t.componentLabels.emptyState}
              />
            </div>
          )}
        </Section>

        <Section
          id="browser-preview"
          name="BrowserPreview"
          width={560}
          onReset={() => setBrowserKey((k) => k + 1)}
        >
          <BrowserPreview
            key={`${browserKey}-${locale}`}
            url={t.demos.browserPreview.url}
            title={t.demos.browserPreview.title}
            steps={t.demos.browserPreview.steps}
            labels={t.componentLabels.browserPreview}
          />
        </Section>

        <Section
          id="artifact-preview"
          name="ArtifactPreview"
          width={560}
          onReset={() => setArtifactKey((k) => k + 1)}
        >
          <ArtifactPreview
            key={`${artifactKey}-${locale}`}
            title={t.demos.artifactPreview.title}
            versions={t.demos.artifactPreview.versions}
            labels={t.componentLabels.artifactPreview}
          />
        </Section>

        <Section
          id="agent-memory"
          name="AgentMemory"
          width={540}
          onReset={() => setMemoryKey((k) => k + 1)}
        >
          <AgentMemory
            key={`${memoryKey}-${locale}`}
            title={t.demos.agentMemory.title}
            items={t.demos.agentMemory.items}
            onForget={demoSave}
            onEdit={demoSave}
            labels={t.componentLabels.agentMemory}
          />
        </Section>

        <Section
          id="schedule-card"
          name="ScheduleCard"
          width={540}
          onReset={() => setScheduleKey((k) => k + 1)}
        >
          <ScheduleDemo key={scheduleKey} />
        </Section>

        <Section
          id="voice-waveform"
          name="VoiceWaveform"
          width={560}
          onReset={() => setVoiceKey((k) => k + 1)}
        >
          <VoiceWaveform defaultRecording
            key={`${voiceKey}-${locale}`}
            transcript={t.demos.voiceWaveform.transcript}
            labels={t.componentLabels.voiceWaveform}
          />
        </Section>

        <Section
          id="citation-sources"
          name="CitationSources"
          width={560}
          onReset={() => setCitationKey((k) => k + 1)}
        >
          <CitationSources
            key={`${citationKey}-${locale}`}
            segments={t.demos.citationSources.segments}
            sources={t.demos.citationSources.sources}
            labels={t.componentLabels.citationSources}
          />
        </Section>

        <Section
          id="sandbox-card"
          name="SandboxCard"
          width={600}
          onReset={() => setSandboxKey((k) => k + 1)}
        >
          <SandboxCard
            key={`${sandboxKey}-${locale}`}
            name={t.demos.sandboxCard.name}
            image={t.demos.sandboxCard.image}
            cpu={38} memory={64} uptimeSec={104} defaultStatus="running"
            memoryDetail={t.demos.sandboxCard.memoryDetail}
            files={t.demos.sandboxCard.files}
            logs={t.demos.sandboxCard.logs}
            labels={t.componentLabels.sandboxCard}
          />
        </Section>

        <Section
          id="prompt-editor"
          name="PromptEditor"
          width={620}
          onReset={() => setPromptKey((k) => k + 1)}
        >
          <PromptEditor
            key={`${promptKey}-${locale}`}
            title={t.demos.promptEditor.title}
            defaultValue={t.demos.promptEditor.defaultValue}
            variables={t.demos.promptEditor.variables}
            versions={t.demos.promptEditor.versions}
            labels={t.componentLabels.promptEditor}
          />
        </Section>

        <BatchSix Section={Section} wizardView={!library ? "docs" : library.selected ? "detail" : "card"} />

        <Section
          id="agent-metro-map"
          name="AgentMetroMap"
          width={library ? 804 : 680}
          onReset={() => setMetroKey((k) => k + 1)}
        >
          {library ? <MetroDemo key={locale} /> : (
          <AgentMetroMap
            key={`${metroKey}-${locale}`}
            lines={t.demos.agentMetroMap.lines}
            onApprove={demoSave}
            labels={t.componentLabels.agentMetroMap}
          />
          )}
        </Section>

        <Section
          id="web-search-trail"
          name="WebSearchTrail"
          width={580}
          onReset={() => setSearchTrailKey((k) => k + 1)}
        >
          <SearchDemo
            key={`${searchTrailKey}-${locale}`}
            replay={searchTrailKey > 0}
          />
        </Section>

        <Section
          id="attachment-tray"
          name="AttachmentTray"
          width={library ? 520 : 560}
          onReset={() => setAttachKey((k) => k + 1)}
        >
          {library ? <ComposerToolsDemo key={attachKey+locale} zh={locale==="zh"} detail={!!library.selected} tray /> :
            <TrayDemo key={`${attachKey}-${locale}`} />}
        </Section>

        <Section
          id="effort-slider"
          name="EffortSlider"
          width={520}
          onReset={() => setEffortKey((k) => k + 1)}
        >
          {library ? <ModelControlsDemo key={effortKey+locale} zh={locale==="zh"} detail={!!library.selected} effort/> : <EffortSlider
            key={`${effortKey}-${locale}`}
            levels={t.demos.effortSlider.levels}
            defaultValue="medium"
            labels={t.componentLabels.effortSlider}
          />}
        </Section>

    </>
  );
}

function ShowcasePage() {
  const directory = useRef<{ open: () => void }>(null);
  const { locale, setLocale, t } = useI18n();
  const [dark, setDark] = useState(false);
  const { docs, selected } = useRoute();
  const ui = useLibraryText();
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    if (docs) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [docs]);

  const actions = (
        <div className="top-actions">
          <div className="lang-switch">
            <SegmentedControl
              variant="track"
              ariaLabel={t.topbar.langAriaLabel}
              value={locale}
              onChange={(next) => {
                if (next === "en" || next === "zh") setLocale(next as Locale);
              }}
              options={LANG_OPTIONS}
              labels={t.componentLabels.segmentedControl}
            />
          </div>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setDark((d) => !d)}
            title={t.topbar.themeToggleAria}
          >
            {dark ? t.topbar.light : t.topbar.dark}
          </button>
          <a
            className="ghost-btn"
            href="https://github.com/JZDKG/mauvi-ui"
            target="_blank"
            rel="noreferrer"
          >
            {t.topbar.github}
          </a>
        </div>
  );

  const footer = (
    <footer className="footer">
      <p>{t.footer.license}</p>
      <p className="footer-sub">{t.footer.note}</p>
      <VisitorCount lang={locale} labels={t.footer} />
    </footer>
  );

  if (!docs) return (
    <div className="page">
      <Library selected={selected} actions={actions} directory={<ComponentDirectory ref={directory} library />}>
        <Demos key={selected ?? "catalog"} />
        {footer}
      </Library>
    </div>
  );

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner">
        <a className="brand" href="#library"><span className="brand-mark">M</span> Mauvi UI</a>
        <a className="docs-library" href="#library">{ui.library}</a>
        <ComponentDirectory ref={directory} />
        {actions}
        </div>
      </header>

      <main id="top" className="wrap">
        <div className="hero" id="docs">
          <h1>{t.hero.title}</h1>
          <p>{t.hero.subtitle}</p>
          <div className="hero-actions">
            <button className="hero-cta primary" type="button" aria-haspopup="dialog" onClick={() => directory.current?.open()}>
              {t.topbar.search}
            </button>
            <a className="hero-cta" href="#tool-call-card">{t.hero.tryDemo}</a>
          </div>
        </div>

        <Demos />
        {footer}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        <ShowcasePage />
      </I18nProvider>
    </MotionConfig>
  );
}
