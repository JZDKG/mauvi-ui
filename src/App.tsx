import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  ToolCallCard, ToolCallGroup, DecisionInbox, ThinkingLoader, MessageActions,
  CodeBlock, AgentActivityLog, SegmentedControl, NotificationStack,
  ApprovalCard, AgentInbox, AgentTree, TraceWaterfall,
  AgentPlan, ChatComposer, AIAnswer, AutonomyDial,
  ContextUsage, AgentBoard, AgentCheckpoints, AgentHandoff,
  CostCard, ModelPicker, DiffView, CommandMenu,
  AgentQueue, AgentHealthCard, FileTree, TerminalView,
  StreamingText, UsageChart, SettingsPanel, EmptyState,
  BrowserPreview, ArtifactPreview, AgentMemory, ScheduleCard,
  VoiceWaveform, CitationSources, SandboxCard, PromptEditor,
  type CommandItem,
  type ComposerMcpServer,
  type EmptyStateVariant,
} from "./index";
import { BatchSix } from "./BatchSix";
import { I18nProvider, useI18n, type Locale } from "./i18n";
import type { CommandIconKind, SectionId } from "./i18n/messages";

const HERO_EASE = [0.22, 1, 0.36, 1] as const;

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

type ComposerNoteState =
  | { kind: "idle" }
  | { kind: "recording" }
  | { kind: "recorded" }
  | { kind: "mcp"; name: string; enabled: boolean }
  | { kind: "sent"; modelId: string; mcpCount: number; preview: string }
  | { kind: "stopped" };

function Section({
  id,
  name,
  width,
  onReset,
  children,
}: {
  id: SectionId;
  name: string;
  width: number;
  onReset?: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const copy = t.sections[id];

  return (
    <section id={id} className="sec">
      <div className="panel">
        <div className="panel-inner" style={{ maxWidth: width }}>{children}</div>
        {onReset && (
          <button type="button" className="reset-btn" onClick={onReset}>
            {t.sectionUi.resetDemo}
          </button>
        )}
      </div>
      <h2>{name} <span className="sec-zh">{copy.subtitle}</span></h2>
      <p className="sec-desc">{copy.desc}</p>
      <div className="sec-grid">
        <table className="props">
          <thead>
            <tr>
              <th scope="col">{t.sectionUi.propCol}</th>
              <th scope="col">{t.sectionUi.typeCol}</th>
              <th scope="col">{t.sectionUi.descCol}</th>
            </tr>
          </thead>
          <tbody>
            {copy.props.map(([propName, propType, propDesc]) => (
              <tr key={propName}>
                <td><code>{propName}</code></td>
                <td><code>{propType}</code></td>
                <td>{propDesc}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CodeBlock
          code={copy.code}
          filename={t.sectionUi.usageFilename(name)}
          language="tsx"
          showLineNumbers={false}
          labels={t.componentLabels.codeBlock}
        />
      </div>
    </section>
  );
}

function ShowcasePage() {
  const { locale, setLocale, t } = useI18n();
  const [dark, setDark] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
  const [composerVoiceSeeded, setComposerVoiceSeeded] = useState(false);
  const [composerNoteState, setComposerNoteState] = useState<ComposerNoteState>({ kind: "idle" });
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

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const copyInstallCmd = () => {
    navigator.clipboard?.writeText(t.hero.installCmd).catch(() => {});
    setInstallCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setInstallCopied(false), 1600);
  };

  const composerNote = (() => {
    const c = t.demos.chatComposer;
    switch (composerNoteState.kind) {
      case "idle":
        return c.noteIdle;
      case "recording":
        return c.noteRecording;
      case "recorded":
        return c.noteRecorded;
      case "mcp":
        return c.noteMcpToggled(composerNoteState.name, composerNoteState.enabled);
      case "sent":
        return c.noteSent(composerNoteState.modelId, composerNoteState.mcpCount, composerNoteState.preview);
      case "stopped":
        return c.noteStopped;
    }
  })();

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

  const replies = t.demos.messageActions.replies;
  const activeReply = replies[msgVer % replies.length];
  const activeEmpty = t.demos.emptyState.variants[emptyVariant];

  return (
    <div className="page">
      <style>{pageCss}</style>
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">M</span> Mauvi UI</a>
        <nav className="topnav" aria-label={t.topbar.navAriaLabel}>
          {t.navGroups.map((g) => (
            <span key={g.id} className="nav-group">
              <span className="nav-label">{g.label}</span>
              {g.items.map((s) => (
                <a key={s.id} href={`#${s.id}`}>{s.label}</a>
              ))}
            </span>
          ))}
        </nav>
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
            aria-label={t.topbar.themeToggleAria}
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
      </header>

      <main id="top" className="wrap">
        <div className="hero">
          <motion.div
            key={locale}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: HERO_EASE }}
          >
            <div className="hero-badge">{t.hero.badge}</div>
            <h1>{t.hero.title}</h1>
            <p>{t.hero.subtitle}</p>
          </motion.div>
          <div className="hero-actions">
            <button
              type="button"
              className="hero-install"
              onClick={copyInstallCmd}
              aria-label={t.hero.copyAria}
            >
              <code>{t.hero.installCmd}</code>
              <span className={`hero-copy-tag ${installCopied ? "copied" : ""}`}>
                {installCopied ? t.hero.copied : t.hero.copy}
              </span>
            </button>
            <a className="hero-cta" href="#tool-call-card">{t.hero.browseCta}</a>
          </div>
          <div className="hero-demo">
            <ThinkingLoader key={`hero-${locale}`} phases={t.hero.phases} labels={t.componentLabels.thinkingLoader} />
          </div>
        </div>

        <Section
          id="tool-call-card"
          name="ToolCallCard"
          width={460}
          onReset={() => {
            setToolStatus("error");
            setToolKey((k) => k + 1);
          }}
        >
          <div key={toolKey} className="col">
            <div className="user-bubble">{t.demos.toolCall.userPrompt}</div>
            <ToolCallGroup label={t.demos.toolCall.groupLabel} running={toolStatus === "running"} durationMs={4200}>
              <ToolCallCard
                name="read_file"
                summary={t.demos.toolCall.readSummary}
                status="done"
                durationMs={320}
                args={{ path: "DESIGN.md" }}
                result={{ lines: 412, tokens: 6800 }}
                labels={t.componentLabels.toolCallCard}
              />
              <ToolCallCard
                name="shell"
                summary="pnpm test:fast"
                status="running"
                args={{ cmd: "pnpm test:fast", cwd: "~/Mauvi" }}
                result={"✓ tests/unit/approval.test.ts (24 tests)\n✓ tests/app/worker.test.ts (58 tests)\n✓ tests/app/sandbox.test.ts (31 tests)\n✓ tests/unit/config.test.ts (17 tests)\n✓ tests/app/session.test.ts (42 tests)\n✓ tests/unit/domain.test.ts (29 tests)\n✓ tests/app/gateway.test.ts (36 tests)\n✓ tests/unit/tools.test.ts (48 tests)\nTest Files  8 passed (8)\n     Tests  285 passed (285)"}
                labels={t.componentLabels.toolCallCard}
              />
              <ToolCallCard
                name="edit_file"
                summary={t.demos.toolCall.editSummary}
                status={toolStatus}
                durationMs={1840}
                defaultOpen
                args={{ path: "web/src/App.tsx", old: "const theme", new: "const mode" }}
                error={toolStatus === "error" ? t.demos.toolCall.editError : undefined}
                result={toolStatus === "done" ? { ok: true, changedLines: 3 } : undefined}
                onRetry={() => {
                  setToolStatus("running");
                  setTimeout(() => setToolStatus("done"), 1600);
                }}
                labels={t.componentLabels.toolCallCard}
              />
            </ToolCallGroup>
          </div>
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
                onRegeneratingChange={setMsgBusy}
                onVersionChange={setMsgVer}
                labels={t.componentLabels.messageActions}
              />
            </div>
          </div>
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
          <NotificationStack
            key={`${notifKey}-${locale}`}
            items={t.demos.notifications.items}
            labels={t.componentLabels.notificationStack}
          />
        </Section>

        <Section
          id="approval-card"
          name="ApprovalCard"
          width={480}
          onReset={() => setApprovalKey((k) => k + 1)}
        >
          <div key={`${approvalKey}-${locale}`} className="col">
            <ApprovalCard
              agent={t.demos.approvalCard.highAgent}
              risk="high"
              title={t.demos.approvalCard.highTitle}
              previewLabel="SHELL"
              preview={"$ git push origin main\n→ JZDKG/mauvi-ui  main → main"}
              timeoutSec={30}
              labels={t.componentLabels.approvalCard}
            />
            <ApprovalCard
              agent={t.demos.approvalCard.lowAgent}
              risk="low"
              title={t.demos.approvalCard.lowTitle}
              previewLabel="READ"
              preview={"read_file  ~/.config/mauvi/config.json"}
              timeoutSec={0}
              labels={t.componentLabels.approvalCard}
            />
          </div>
        </Section>

        <Section id="agent-inbox" name="AgentInbox" width={520}>
          <AgentInbox
            title={t.demos.agentInbox.title}
            tasks={t.demos.agentInbox.tasks}
            labels={t.componentLabels.agentInbox}
          />
        </Section>

        <Section id="agent-tree" name="AgentTree" width={520}>
          <AgentTree root={t.demos.agentTree.root} labels={t.componentLabels.agentTree} />
        </Section>

        <Section
          id="trace-waterfall"
          name="TraceWaterfall"
          width={640}
          onReset={() => setTraceKey((k) => k + 1)}
        >
          <TraceWaterfall
            key={`${traceKey}-${locale}`}
            spans={t.demos.traceWaterfall.spans}
            labels={t.componentLabels.traceWaterfall}
          />
        </Section>

        <Section
          id="agent-plan"
          name="AgentPlan"
          width={480}
          onReset={() => setPlanKey((k) => k + 1)}
        >
          <AgentPlan
            key={`${planKey}-${locale}`}
            running
            title={t.demos.agentPlan.title}
            steps={t.demos.agentPlan.steps}
            labels={t.componentLabels.agentPlan}
          />
        </Section>

        <Section id="chat-composer" name="ChatComposer" width={560}>
          <div className="col">
            <ChatComposer
              models={t.demos.chatComposer.models}
              value={composerVoiceSeeded ? t.demos.chatComposer.voiceSample : undefined}
              contextUsed={0.62}
              generating={generating}
              voiceRecording={voiceRec}
              mcpServers={mcpServers}
              placeholder={t.demos.chatComposer.placeholder}
              labels={t.componentLabels.chatComposer}
              onVoiceInput={(rec) => {
                setVoiceRec(rec);
                if (rec) {
                  setComposerVoiceSeeded(false);
                  setComposerNoteState({ kind: "recording" });
                } else {
                  setComposerVoiceSeeded(true);
                  setComposerNoteState({ kind: "recorded" });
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
                setComposerNoteState({
                  kind: "mcp",
                  name: target?.name ?? serverId,
                  enabled,
                });
              }}
              onSend={(text, modelId) => {
                const enabledCount = mcpServers.filter((s) => s.enabled !== false).length;
                setComposerVoiceSeeded(false);
                setGenerating(true);
                setComposerNoteState({
                  kind: "sent",
                  modelId,
                  mcpCount: enabledCount,
                  preview: `${text.slice(0, 26)}${text.length > 26 ? "…" : ""}`,
                });
                setTimeout(() => setGenerating(false), 3200);
              }}
              onStop={() => {
                setGenerating(false);
                setComposerNoteState({ kind: "stopped" });
              }}
            />
            <div className="demo-hint" role="status" aria-live="polite">{composerNote}</div>
          </div>
        </Section>

        <Section
          id="ai-answer"
          name="AIAnswer"
          width={520}
          onReset={() => setAnswerKey((k) => k + 1)}
        >
          <AIAnswer
            key={`${answerKey}-${locale}`}
            streaming
            modelLabel="Mauvi · claude"
            text={t.demos.aiAnswer.text}
            sources={t.demos.aiAnswer.sources}
            labels={t.componentLabels.aiAnswer}
          />
        </Section>

        <Section id="autonomy-dial" name="AutonomyDial" width={560}>
          <AutonomyDial
            value={1}
            title={t.demos.autonomyDial.title}
            actions={t.demos.autonomyDial.actions}
            labels={t.componentLabels.autonomyDial}
          />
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
            segments={t.demos.contextUsage.segments}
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
            breakdown={t.demos.costCard.breakdown}
            labels={t.componentLabels.costCard}
          />
        </Section>

        <Section id="model-picker" name="ModelPicker" width={420}>
          <div className="row">
            <span style={{ color: "#737373", fontSize: 13 }}>{t.demos.modelPicker.activeLabel}</span>
            <ModelPicker
              key={locale}
              models={t.demos.modelPicker.models}
              labels={t.componentLabels.modelPicker}
            />
          </div>
        </Section>

        <Section id="diff-view" name="DiffView" width={620}>
          <DiffView labels={t.componentLabels.diffView} />
        </Section>

        <Section id="command-menu" name="CommandMenu" width={460}>
          <CommandMenu commands={commandItems} labels={t.componentLabels.commandMenu} />
        </Section>

        <Section
          id="agent-queue"
          name="AgentQueue"
          width={560}
          onReset={() => {
            setRemovedQueueId(null);
            setQueueKey((k) => k + 1);
          }}
        >
          <div className="col">
            <AgentQueue
              key={`${queueKey}-${locale}`}
              title={t.demos.agentQueue.title}
              tasks={t.demos.agentQueue.tasks}
              workers={t.demos.agentQueue.workers}
              onRemove={(id) => setRemovedQueueId(id)}
              labels={t.componentLabels.agentQueue}
            />
            {removedQueueId && (
              <div className="demo-hint" role="status" aria-live="polite">
                {t.demos.agentQueue.removedNote(removedQueueId)}
              </div>
            )}
          </div>
        </Section>

        <Section id="agent-health-card" name="AgentHealthCard" width={520}>
          <AgentHealthCard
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
          <UsageChart key={usageKey} labels={t.componentLabels.usageChart} />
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
            labels={t.componentLabels.settingsPanel}
          />
        </Section>

        <Section id="empty-state" name="EmptyState" width={440}>
          {locale === "zh" ? (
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
            version="v3"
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
            labels={t.componentLabels.agentMemory}
          />
        </Section>

        <Section
          id="schedule-card"
          name="ScheduleCard"
          width={540}
          onReset={() => setScheduleKey((k) => k + 1)}
        >
          <ScheduleCard
            key={`${scheduleKey}-${locale}`}
            name={t.demos.scheduleCard.name}
            cron={t.demos.scheduleCard.cron}
            description={t.demos.scheduleCard.description}
            timezone={t.demos.scheduleCard.timezone}
            agent={t.demos.scheduleCard.agent}
            recentRuns={t.demos.scheduleCard.recentRuns}
            labels={t.componentLabels.scheduleCard}
          />
        </Section>

        <Section
          id="voice-waveform"
          name="VoiceWaveform"
          width={560}
          onReset={() => setVoiceKey((k) => k + 1)}
        >
          <VoiceWaveform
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

        <BatchSix Section={Section} />

        <footer className="footer">
          <p>{t.footer.license}</p>
          <p className="footer-sub">{t.footer.note}</p>
        </footer>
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
.top-actions{display:flex;align-items:center;gap:8px;flex:none}
.lang-switch{display:inline-flex;align-items:center}
.lang-switch .mui-seg-track{padding:2px;border-radius:8px}
.lang-switch .mui-seg-track .mui-seg-opt{min-height:24px;padding:0 10px;border-radius:6px;font-size:12px}
.ghost-btn{height:30px;padding:0 12px;display:inline-flex;align-items:center;border-radius:8px;border:1px solid #e5e5e5;background:#fff;color:inherit;cursor:pointer;font:inherit;font-size:13px;text-decoration:none;transition:background .15s,transform .15s;white-space:nowrap}
[data-theme="dark"] .ghost-btn{background:#1c1c1c;border-color:#2e2e2e}
.ghost-btn:hover{background:#f4f4f5}
[data-theme="dark"] .ghost-btn:hover{background:#262626}
.ghost-btn:active{transform:scale(.97)}
.wrap{max-width:880px;margin:0 auto;padding:0 22px 64px}
.hero{text-align:center;padding:64px 0 48px}
.hero-badge{display:inline-block;padding:3px 12px;border:1px solid #e5e5e5;border-radius:99px;background:#fff;color:#737373;font-size:12px;font-weight:550}
[data-theme="dark"] .hero-badge{background:#1c1c1c;border-color:#2e2e2e}
.hero h1{font-size:clamp(30px,5vw,44px);line-height:1.18;margin:20px 0 12px;letter-spacing:-.02em;font-weight:700}
.hero p{max-width:580px;margin:0 auto;color:#737373;font-size:15px}
.hero-actions{margin:24px auto 0;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
.hero-install{height:38px;padding:0 12px 0 16px;display:inline-flex;align-items:center;gap:10px;border:1px solid #111;border-radius:10px;background:#111;color:#f5f5f5;cursor:pointer;font-family:ui-monospace,Menlo,monospace;font-size:13.5px;transition:transform .15s,background .15s}
.hero-install:hover{background:#222}
.hero-install:active{transform:scale(.98)}
[data-theme="dark"] .hero-install{background:#262626;border-color:#383838}
[data-theme="dark"] .hero-install:hover{background:#2e2e2e}
.hero-copy-tag{padding:2px 8px;border-radius:6px;background:rgba(255,255,255,.12);color:#d4d4d4;font:500 11.5px/1.4 Inter,-apple-system,sans-serif;transition:background .15s,color .15s}
.hero-copy-tag.copied{background:rgba(34,197,94,.22);color:#86efac}
.hero-cta{height:38px;padding:0 16px;display:inline-flex;align-items:center;border-radius:10px;border:1px solid #e5e5e5;background:#fff;color:inherit;text-decoration:none;font-size:13.5px;font-weight:550;transition:background .15s,transform .15s}
.hero-cta:hover{background:#f4f4f5}
.hero-cta:active{transform:scale(.98)}
[data-theme="dark"] .hero-cta{background:#1c1c1c;border-color:#2e2e2e}
[data-theme="dark"] .hero-cta:hover{background:#262626}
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
.sec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
.props{table-layout:fixed;overflow-wrap:anywhere;width:100%;border-collapse:collapse;font-size:12.5px;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;background:#fff}
[data-theme="dark"] .props{background:#1c1c1c;border-color:#2e2e2e}
.props th,.props td{text-align:left;padding:8px 12px;border-bottom:1px solid #e5e5e5;vertical-align:top}
[data-theme="dark"] .props th,[data-theme="dark"] .props td{border-bottom-color:#2e2e2e}
.props th{font-size:11px;color:#737373;font-weight:600;letter-spacing:.04em}
.props tr:last-child td{border-bottom:0}
.props code{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:#404040}
[data-theme="dark"] .props code{color:#d4d4d4}
.col{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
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
.empty-demo-wrap{display:grid;gap:12px}
.empty-demo-switch{display:flex;justify-content:center}
.demo-hint{font-size:12px;color:#737373;padding:0 4px}
.footer{margin-top:56px;padding-top:24px;border-top:1px solid #e7e7e7;text-align:center;color:#737373;font-size:13px}
[data-theme="dark"] .footer{border-top-color:#2e2e2e}
.footer-sub{font-size:12px;color:#a3a3a3}
:where(.topnav a,.ghost-btn,.hero-install,.hero-cta,.reset-btn,.mini-btn,.seg-lock-btn):focus-visible{outline:2px solid #2f7cf6;outline-offset:2px}
@media(max-width:720px){
  .topnav{display:none}
  .topbar{justify-content:space-between}
  .sec-grid{grid-template-columns:minmax(0,1fr)}
  .panel{padding:30px 12px 52px}
  .wrap{padding-inline:14px}
  .topbar{padding-inline:12px;gap:6px}
  .seg-card,.empty-demo-wrap{grid-template-columns:minmax(0,1fr)}
  .seg-card{padding:10px;overflow-x:auto}
  .seg-head-row{flex-wrap:wrap}
  .props th,.props td{padding:8px}
  .sec-desc{overflow-wrap:anywhere}
  .hero{padding:44px 0 36px}
}
@media(max-width:440px){
  .top-actions a.ghost-btn{display:none}
}
.sec :is(.sec-desc,.sec-zh,.reset-btn,.demo-hint,.props th){color:var(--mui-muted)}
@media (prefers-reduced-motion: reduce){
  html{scroll-behavior:auto}
  .msg-body{animation:none}
}
`;
