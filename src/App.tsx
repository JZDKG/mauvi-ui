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
  QuestionWizard, PlanWorkbench, VerificationReport, DiffAnnotation,
  BriefingDigest, SessionSidebar, ExecutorCard, McpServerCard,
  AgentMetroMap, WebSearchTrail, AttachmentTray, EffortSlider,
  type WorkItem,
  type VerificationCheck,
  type DiffAnnotationNote,
  type AnnotationKind,
  type BriefingItem,
  type BriefingProposal,
  type SessionItem,
  type SessionGroupBy,
  type ExecutorInfo,
  type ExecutorSelfTestResult,
  type ExecutorState,
  type McpServerInfo,
  type McpConnectionTestResult,
  type McpTrustLevel,
  type McpTransport,
  type CommandItem,
  type ComposerMcpServer,
  type EmptyStateVariant,
} from "./index";
import { I18nProvider, useI18n, type Locale } from "./i18n";
import type { CommandIconKind, SectionId } from "./i18n/messages";
import { muiTokens, muiMotion } from "./components/shared";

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
      <div className="sec-head">
        <h2>{name} <span className="sec-zh">{copy.subtitle}</span></h2>
        <p className="sec-desc">{copy.desc}</p>
      </div>
      <div className="panel">
        <div className="panel-inner" style={{ maxWidth: width }}>{children}</div>
        {onReset && (
          <button type="button" className="reset-btn" onClick={onReset}>
            {t.sectionUi.resetDemo}
          </button>
        )}
      </div>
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

function advanceItems(items: WorkItem[], paused: boolean, flaky: { current: boolean }): WorkItem[] {
  const merged = new Set(items.filter((i) => i.status === "merged").map((i) => i.id));
  return items.map((it) => {
    if (it.status === "running") return { ...it, status: "verifying" };
    if (it.status === "verifying") {
      if (it.id === "p6" && flaky.current) {
        flaky.current = false;
        return { ...it, status: "failed" };
      }
      return { ...it, status: "review" };
    }
    if (it.status === "queued" && !paused && (it.dependsOn ?? []).every((d) => merged.has(d))) {
      return { ...it, status: "running" };
    }
    return it;
  });
}

function VerificationReportDemo() {
  const { t } = useI18n();
  const d = t.demos.verificationReport;
  const [checks, setChecks] = useState<VerificationCheck[]>(d.checks);

  const rerun = () =>
    new Promise<void>((resolve) => {
      setChecks((list) => list.map((c) => (c.status === "passed" ? c : { ...c, status: "running" })));
      window.setTimeout(() => {
        setChecks((list) =>
          list.map((c) => {
            if (c.status !== "running") return c;
            if (c.id === "v3") return { ...c, status: "failed" };
            return { ...c, status: "passed", category: undefined, screenshotUrl: undefined };
          }),
        );
        resolve();
      }, 1400);
    });

  return (
    <>
      <VerificationReport
        checks={checks}
        onRerun={rerun}
        onArchiveEvidence={() => undefined}
        labels={t.componentLabels.verificationReport}
      />
      <p className="demo-hint">{d.rerunNote}</p>
    </>
  );
}

function DiffAnnotationDemo() {
  const { t } = useI18n();
  const d = t.demos.diffAnnotation;
  const [notes, setNotes] = useState<DiffAnnotationNote[]>(d.annotations);
  const [sent, setSent] = useState(false);
  const seq = useRef(0);

  const add = (file: string, lineIndex: number, kind: AnnotationKind, text: string) => {
    seq.current += 1;
    setSent(false);
    setNotes((list) => [...list, { id: `demo-${seq.current}`, file, lineIndex, kind, text }]);
  };

  return (
    <>
      <DiffAnnotation
        files={d.files}
        annotations={notes}
        onAddAnnotation={add}
        onSubmitRework={() => setSent(true)}
        labels={t.componentLabels.diffAnnotation}
      />
      <p className="demo-hint" role="status">{sent ? d.submittedNote : d.hint}</p>
    </>
  );
}

function BriefingDigestDemo() {
  const { t } = useI18n();
  const d = t.demos.briefingDigest;
  const [items, setItems] = useState<BriefingItem[]>(d.items);
  const [proposals, setProposals] = useState<BriefingProposal[]>(d.proposals);
  const [used, setUsed] = useState(d.quota.used);
  const [addedExtra, setAddedExtra] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const openItem = (id: string) => {
    const target = items.find((it) => it.id === id);
    if (target) setNote(d.openedNote(target.title));
  };

  const confirmProposal = (id: string) => {
    const target = proposals.find((p) => p.id === id);
    setProposals((list) => list.filter((p) => p.id !== id));
    if (target) setNote(d.confirmedNote(target.text));
  };

  const dismissProposal = (id: string) => {
    const target = proposals.find((p) => p.id === id);
    setProposals((list) => list.filter((p) => p.id !== id));
    if (target) setNote(d.dismissedNote(target.text));
  };

  const simulateInterrupt = () => {
    if (addedExtra) return;
    setAddedExtra(true);
    setItems((list) => [...list, d.extraItem]);
    setUsed((u) => Math.min(d.quota.limit, u + 2));
    setNote(d.openedNote(d.extraItem.title));
  };

  return (
    <>
      <BriefingDigest
        items={items}
        quota={{ used, limit: d.quota.limit }}
        quietHours={d.quietHours}
        proposals={proposals}
        onOpenItem={openItem}
        onConfirmProposal={confirmProposal}
        onDismissProposal={dismissProposal}
        labels={t.componentLabels.briefingDigest}
      />
      <div className="demo-controls">
        <button
          type="button"
          className="demo-btn"
          disabled={addedExtra}
          onClick={simulateInterrupt}
        >
          {d.simulateInterrupt}
        </button>
      </div>
      <p className="demo-hint" role="status">{note ?? d.hint}</p>
    </>
  );
}

function SessionSidebarDemo() {
  const { t } = useI18n();
  const d = t.demos.sessionSidebar;
  const [sessions, setSessions] = useState<SessionItem[]>(d.sessions);
  const [activeId, setActiveId] = useState<string>(d.sessions[0]?.id ?? "");
  const [groupBy, setGroupBy] = useState<SessionGroupBy>("project");
  const [query, setQuery] = useState("");
  const [statusNote, setStatusNote] = useState<string>(d.statusIdle);

  const activeSession = sessions.find((s) => s.id === activeId) ?? sessions[0];

  const handleSelect = (id: string) => {
    setActiveId(id);
    setSessions((list) => list.map((s) => (s.id === id ? { ...s, unread: false } : s)));
    const found = sessions.find((s) => s.id === id);
    if (found) setStatusNote(d.statusSelected(found.title));
  };

  const handleRename = (id: string, nextTitle: string) => {
    setSessions((list) => list.map((s) => (s.id === id ? { ...s, title: nextTitle } : s)));
    setStatusNote(d.statusRenamed(nextTitle));
  };

  const removeSession = (id: string, mode: "archive" | "delete") => {
    const found = sessions.find((s) => s.id === id);
    setSessions((list) => {
      const next = list.filter((s) => s.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? "");
      return next;
    });
    if (found) {
      setStatusNote(mode === "archive" ? d.statusArchived(found.title) : d.statusDeleted(found.title));
    }
  };

  return (
    <div className="ss-demo-shell">
      <div className="ss-frame">
        <div className="ss-frame-rail">
          <SessionSidebar
            sessions={sessions}
            groupBy={groupBy}
            activeId={activeSession?.id}
            query={query}
            onQueryChange={setQuery}
            onSelect={handleSelect}
            onRename={handleRename}
            onArchive={(id) => removeSession(id, "archive")}
            onDelete={(id) => removeSession(id, "delete")}
            labels={t.componentLabels.sessionSidebar}
          />
        </div>
        <div className="ss-frame-stage">
          <div className="ss-stage-bar">
            <span className="ss-stage-eyebrow">{d.frameEyebrow}</span>
            <SegmentedControl
              variant="track"
              ariaLabel={d.groupByAria}
              value={groupBy}
              onChange={(v) => setGroupBy(v as SessionGroupBy)}
              options={d.groupByOptions}
              labels={t.componentLabels.segmentedControl}
            />
          </div>

          {activeSession ? (
            <div className="ss-stage-card">
              <div className="ss-stage-meta">
                {activeSession.project && (
                  <span className="ss-stage-proj">{activeSession.project}</span>
                )}
                <span className={`ss-stage-exec ${activeSession.executorOnline !== false ? "on" : "off"}`}>
                  <i aria-hidden="true" />
                  {activeSession.executorOnline !== false ? d.onlineChip : d.offlineChip}
                </span>
              </div>
              <h3 className="ss-stage-title">{activeSession.title}</h3>
              <p className={`ss-stage-callout ${activeSession.attention ? "attn" : ""}`}>
                {activeSession.attention ? d.attentionCallout : d.readyCallout}
              </p>
            </div>
          ) : (
            <div className="ss-stage-empty">{d.emptySelection}</div>
          )}

          <p className="ss-stage-note" role="status">{statusNote}</p>
        </div>
      </div>
    </div>
  );
}

function ExecutorCardDemo() {
  const { t } = useI18n();
  const d = t.demos.executorCard;
  const [executors, setExecutors] = useState<ExecutorInfo[]>(d.presets);
  const [activeId, setActiveId] = useState<string>(d.presets[0]?.id ?? "");
  const [probingId, setProbingId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, ExecutorSelfTestResult>>({});
  const [lastActiveStates, setLastActiveStates] = useState<Record<string, ExecutorState>>(() =>
    Object.fromEntries(d.presets.map((p) => [p.id, p.state === "disabled" ? "ready" : p.state])),
  );
  const [note, setNote] = useState<string | null>(null);

  const current = executors.find((e) => e.id === activeId) ?? executors[0];

  const handleProbe = (id: string) =>
    new Promise<void>((resolve) => {
      setProbingId(id);
      window.setTimeout(() => {
        setExecutors((list) =>
          list.map((ex) => {
            if (ex.id !== id) return ex;
            const refreshed = d.probedReady(ex.label);
            return {
              ...ex,
              path: ex.path ?? refreshed.path,
              version: ex.version ?? refreshed.version,
              model: ex.model ?? refreshed.model,
              sandboxAvailable: true,
              state: "ready",
              errorReason: undefined,
            };
          }),
        );
        setLastActiveStates((prev) => ({ ...prev, [id]: "ready" }));
        setProbingId(null);
        const found = executors.find((e) => e.id === id);
        if (found) setNote(d.noteProbed(found.label));
        resolve();
      }, 560);
    });

  const handleSelfTest = (id: string) =>
    new Promise<ExecutorSelfTestResult>((resolve) => {
      window.setTimeout(() => {
        const target = executors.find((e) => e.id === id);
        const ok = target?.state === "ready";
        const res = ok
          ? d.selfTestPass(target?.label ?? id, target?.model)
          : d.selfTestFail(target?.label ?? id, target?.errorReason);
        setResults((prev) => ({ ...prev, [id]: res }));
        if (target) setNote(d.noteTested(target.label, ok));
        resolve(res);
      }, 560);
    });

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    const target = executors.find((e) => e.id === id);
    setExecutors((list) =>
      list.map((ex) => {
        if (ex.id !== id) return ex;
        if (!enabled) {
          if (ex.state !== "disabled") {
            setLastActiveStates((prev) => ({ ...prev, [id]: ex.state }));
          }
          return { ...ex, state: "disabled" };
        }
        return { ...ex, state: lastActiveStates[id] ?? "ready" };
      }),
    );
    if (target) setNote(d.noteToggled(target.label, enabled));
  };

  return (
    <div className="col">
      <div className="empty-demo-switch">
        <SegmentedControl
          variant="track"
          ariaLabel={d.switcherAria}
          value={current.id}
          onChange={setActiveId}
          options={executors.map((ex) => ({ value: ex.id, label: ex.label }))}
          labels={t.componentLabels.segmentedControl}
        />
      </div>
      <ExecutorCard
        executor={current}
        probing={probingId === current.id}
        selfTestResult={results[current.id]}
        onProbe={handleProbe}
        onSelfTest={handleSelfTest}
        onToggleEnabled={handleToggleEnabled}
        labels={t.componentLabels.executorCard}
      />
      <p className="demo-hint" role="status">{note ?? d.hint}</p>
    </div>
  );
}

function McpServerCardDemo() {
  const { t } = useI18n();
  const d = t.demos.mcpServerCard;
  const [servers, setServers] = useState<McpServerInfo[]>(d.servers);
  const [activeId, setActiveId] = useState<string>(d.servers[0]?.id ?? "");
  const [results, setResults] = useState<Record<string, McpConnectionTestResult>>({});
  const [hasValidSecret, setHasValidSecret] = useState<Record<string, boolean>>({
    [d.servers[0]?.id ?? "github-mcp"]: true,
  });
  const [note, setNote] = useState<string | null>(null);

  const current = servers.find((s) => s.id === activeId) ?? servers[0];

  const handleToggleTrust = (id: string, trust: McpTrustLevel) => {
    setServers((list) => list.map((s) => (s.id === id ? { ...s, trust } : s)));
    const found = servers.find((s) => s.id === id);
    if (found) setNote(d.noteTrust(found.name, trust));
  };

  const handleTransportChange = (id: string, transport: McpTransport) => {
    setServers((list) => list.map((s) => (s.id === id ? { ...s, transport } : s)));
  };

  const handleSaveSecret = (id: string, secretName: string) => {
    setHasValidSecret((prev) => ({ ...prev, [id]: true }));
    setServers((list) =>
      list.map((s) => (s.id === id && s.status === "error" ? { ...s, status: "connected" } : s)),
    );
    const found = servers.find((s) => s.id === id);
    if (found) setNote(d.noteSecret(found.name, secretName));
  };

  const handleTest = (id: string) =>
    new Promise<McpConnectionTestResult>((resolve) => {
      window.setTimeout(() => {
        const target = servers.find((s) => s.id === id);
        const ok = Boolean(hasValidSecret[id]) && target?.status !== "error";
        const res: McpConnectionTestResult = ok
          ? {
              ok: true,
              detail: d.testOkDetail(
                target?.name ?? id,
                target?.transport ?? "http",
                target?.tools?.length ?? 0,
              ),
            }
          : {
              ok: false,
              detail: d.testErrDetail(target?.name ?? id),
            };
        setResults((prev) => ({ ...prev, [id]: res }));
        if (target) setNote(d.noteTested(target.name, ok));
        resolve(res);
      }, 540);
    });

  return (
    <div className="col">
      <div className="empty-demo-switch">
        <SegmentedControl
          variant="track"
          ariaLabel={d.switcherAria}
          value={current.id}
          onChange={setActiveId}
          options={servers.map((s) => ({ value: s.id, label: s.name }))}
          labels={t.componentLabels.segmentedControl}
        />
      </div>
      <McpServerCard
        server={current}
        defaultToolsExpanded
        testResult={results[current.id]}
        onToggleTrust={handleToggleTrust}
        onTransportChange={handleTransportChange}
        onSaveSecret={handleSaveSecret}
        onTest={handleTest}
        labels={t.componentLabels.mcpServerCard}
      />
      <p className="demo-hint" role="status">{note ?? d.hint}</p>
    </div>
  );
}

function PlanWorkbenchDemo() {
  const { t } = useI18n();
  const d = t.demos.planWorkbench;
  const [items, setItems] = useState<WorkItem[]>(d.items);
  const [paused, setPaused] = useState(false);
  const flaky = useRef(true);
  const setStatus = (id: string, status: WorkItem["status"]) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, status } : i)));

  return (
    <>
      <PlanWorkbench
        items={items}
        dispatchPaused={paused}
        onToggleDispatch={setPaused}
        onVerify={(id) => setStatus(id, "verifying")}
        onReview={(id) => setStatus(id, "review")}
        onMerge={(id) => setStatus(id, "merged")}
        onDiscard={(id) => setStatus(id, "discarded")}
        onRetry={(id) => setStatus(id, "running")}
        labels={t.componentLabels.planWorkbench}
      />
      <div className="demo-controls">
        <button type="button" className="demo-btn" onClick={() => setItems((l) => advanceItems(l, paused, flaky))}>
          {d.advance}
        </button>
        <button
          type="button"
          className="demo-btn"
          onClick={() => {
            flaky.current = true;
            setPaused(false);
            setItems(d.items);
          }}
        >
          {d.reset}
        </button>
      </div>
      <p className="demo-hint">{d.advanceHint} {d.flakyNote}</p>
    </>
  );
}

function ShowcasePage() {
  const { locale, setLocale, t } = useI18n();
  const [dark, setDark] = useState(false);
  const [openNavGroup, setOpenNavGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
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
  const [attachKey, setAttachKey] = useState(0);
  const [effortKey, setEffortKey] = useState(0);
  const ctxQuota = useMemo(() => {
    const q = t.demos.contextUsage.quota;
    return {
      used: q.used,
      limit: q.limit,
      label: q.label,
      resetsAt: new Date(Date.now() + q.resetsInMinutes * 60000),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  const [wizardKey, setWizardKey] = useState(0);
  const [workbenchKey, setWorkbenchKey] = useState(0);
  const [verifyKey, setVerifyKey] = useState(0);
  const [annotateKey, setAnnotateKey] = useState(0);
  const [briefingKey, setBriefingKey] = useState(0);
  const [sidebarKey, setSidebarKey] = useState(0);
  const [executorKey, setExecutorKey] = useState(0);
  const [mcpCardKey, setMcpCardKey] = useState(0);
  const [metroKey, setMetroKey] = useState(0);
  const [searchTrailKey, setSearchTrailKey] = useState(0);
  const [trailSearching, setTrailSearching] = useState(false);
  const trailTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    if (!openNavGroup) return;
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !navRef.current?.contains(e.target)) {
        setOpenNavGroup(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenNavGroup(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openNavGroup]);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    if (trailTimerRef.current) clearTimeout(trailTimerRef.current);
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
  const searchTrailQueries = useMemo(
    () =>
      trailSearching
        ? t.demos.webSearchTrail.queries.map((q, idx, arr) =>
            idx === arr.length - 1 ? { ...q, status: "searching" as const } : q,
          )
        : t.demos.webSearchTrail.queries,
    [t, trailSearching],
  );

  return (
    <div className="page">
      <style>{muiTokens + pageCss}</style>
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">M</span> Mauvi UI</a>
        <nav ref={navRef} className="topnav" aria-label={t.topbar.navAriaLabel}>
          {t.navGroups.map((g) => {
            const isOpen = openNavGroup === g.id;
            return (
              <div key={g.id} className="nav-group">
                <button
                  type="button"
                  className={`nav-trigger ${isOpen ? "open" : ""}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpenNavGroup((cur) => (cur === g.id ? null : g.id))}
                >
                  <span>{g.label}</span>
                  <span className="nav-count">{g.items.length}</span>
                  <svg className="nav-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {isOpen && (
                  <div className="nav-menu" role="menu" aria-label={g.label}>
                    {g.items.map((s) => (
                      <a
                        key={s.id}
                        role="menuitem"
                        href={`#${s.id}`}
                        onClick={() => setOpenNavGroup(null)}
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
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
            transition={{ duration: muiMotion.duration.base, ease: muiMotion.ease.out }}
          >
            <h1>{t.hero.title}</h1>
            <p>{t.hero.subtitle}</p>
          </motion.div>
          <div className="hero-actions">
            <a className="hero-primary" href="#tool-call-card">{t.hero.browseCta}</a>
            <a
              className="hero-cta"
              href="https://github.com/JZDKG/mauvi-ui"
              target="_blank"
              rel="noreferrer"
            >
              {t.hero.githubCta}
            </a>
          </div>
          <div className="hero-cmd-row">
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
              previewLabel="Shell"
              preview={"$ git push origin main\n→ JZDKG/mauvi-ui  main → main"}
              timeoutSec={30}
              labels={t.componentLabels.approvalCard}
            />
            <ApprovalCard
              agent={t.demos.approvalCard.lowAgent}
              risk="low"
              title={t.demos.approvalCard.lowTitle}
              previewLabel="Read"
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
            quota={ctxQuota}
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

        <Section
          id="question-wizard"
          name="QuestionWizard"
          width={560}
          onReset={() => setWizardKey((k) => k + 1)}
        >
          <QuestionWizard
            key={`${wizardKey}-${locale}`}
            variant="decision"
            title={t.demos.questionWizard.title}
            questions={t.demos.questionWizard.questions}
            onSubmit={() => undefined}
            labels={t.componentLabels.questionWizard}
          />
        </Section>

        <Section
          id="plan-workbench"
          name="PlanWorkbench"
          width={620}
          onReset={() => setWorkbenchKey((k) => k + 1)}
        >
          <PlanWorkbenchDemo key={`${workbenchKey}-${locale}`} />
        </Section>

        <Section
          id="verification-report"
          name="VerificationReport"
          width={640}
          onReset={() => setVerifyKey((k) => k + 1)}
        >
          <VerificationReportDemo key={`${verifyKey}-${locale}`} />
        </Section>

        <Section
          id="diff-annotation"
          name="DiffAnnotation"
          width={720}
          onReset={() => setAnnotateKey((k) => k + 1)}
        >
          <DiffAnnotationDemo key={`${annotateKey}-${locale}`} />
        </Section>

        <Section
          id="briefing-digest"
          name="BriefingDigest"
          width={580}
          onReset={() => setBriefingKey((k) => k + 1)}
        >
          <BriefingDigestDemo key={`${briefingKey}-${locale}`} />
        </Section>

        <Section
          id="session-sidebar"
          name="SessionSidebar"
          width={740}
          onReset={() => setSidebarKey((k) => k + 1)}
        >
          <SessionSidebarDemo key={`${sidebarKey}-${locale}`} />
        </Section>

        <Section
          id="executor-card"
          name="ExecutorCard"
          width={560}
          onReset={() => setExecutorKey((k) => k + 1)}
        >
          <ExecutorCardDemo key={`${executorKey}-${locale}`} />
        </Section>

        <Section
          id="mcp-server-card"
          name="McpServerCard"
          width={580}
          onReset={() => setMcpCardKey((k) => k + 1)}
        >
          <McpServerCardDemo key={`${mcpCardKey}-${locale}`} />
        </Section>

        <Section
          id="agent-metro-map"
          name="AgentMetroMap"
          width={680}
          onReset={() => setMetroKey((k) => k + 1)}
        >
          <AgentMetroMap
            key={`${metroKey}-${locale}`}
            lines={t.demos.agentMetroMap.lines}
            onApprove={() => undefined}
            labels={t.componentLabels.agentMetroMap}
          />
        </Section>

        <Section
          id="web-search-trail"
          name="WebSearchTrail"
          width={580}
          onReset={() => {
            if (trailTimerRef.current) clearTimeout(trailTimerRef.current);
            setTrailSearching(true);
            setSearchTrailKey((k) => k + 1);
            trailTimerRef.current = setTimeout(() => setTrailSearching(false), 1600);
          }}
        >
          <WebSearchTrail
            key={`${searchTrailKey}-${locale}`}
            queries={searchTrailQueries}
            labels={t.componentLabels.webSearchTrail}
          />
        </Section>

        <Section
          id="attachment-tray"
          name="AttachmentTray"
          width={560}
          onReset={() => setAttachKey((k) => k + 1)}
        >
          <AttachmentTray
            key={`${attachKey}-${locale}`}
            attachments={t.demos.attachmentTray.attachments}
            labels={t.componentLabels.attachmentTray}
          />
        </Section>

        <Section
          id="effort-slider"
          name="EffortSlider"
          width={520}
          onReset={() => setEffortKey((k) => k + 1)}
        >
          <EffortSlider
            key={`${effortKey}-${locale}`}
            levels={t.demos.effortSlider.levels}
            defaultValue="medium"
            labels={t.componentLabels.effortSlider}
          />
        </Section>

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
body{margin:0;font:14px/1.6 Inter,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#fafafa;color:#171717;overflow-x:clip;transition:background var(--mui-dur-slow,.28s) var(--mui-ease-out),color var(--mui-dur-slow,.28s) var(--mui-ease-out)}
[data-theme="dark"] body{background:#111111;color:#f5f5f5}
.page{min-height:100vh}
.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:16px;padding:10px 24px;background:color-mix(in srgb,#fafafa 88%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid #e7e7e7}
[data-theme="dark"] .topbar{background:color-mix(in srgb,#111111 88%,transparent);border-bottom-color:#2e2e2e}
.brand{display:flex;align-items:center;gap:8px;font-weight:650;font-size:15px;color:inherit;text-decoration:none;white-space:nowrap}
.brand-mark{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#111;color:#fff;font-weight:700;font-size:13px}
[data-theme="dark"] .brand-mark{background:#f5f5f5;color:#111}
.topnav{display:flex;align-items:center;gap:4px;flex:1;min-width:0}
.nav-group{position:relative;flex:none}
.nav-trigger{height:32px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:8px;background:transparent;color:#525252;cursor:pointer;font:500 14px/1 Inter,-apple-system,"PingFang SC",sans-serif;transition:color var(--mui-dur-fast,.15s) var(--mui-ease-out),background var(--mui-dur-fast,.15s) var(--mui-ease-out)}
[data-theme="dark"] .nav-trigger{color:#a3a3a3}
.nav-trigger:hover,.nav-trigger.open{color:#171717;background:rgba(0,0,0,.045)}
[data-theme="dark"] .nav-trigger:hover,[data-theme="dark"] .nav-trigger.open{color:#f5f5f5;background:rgba(255,255,255,.07)}
.nav-count{font:500 11.5px/1 ui-monospace,Menlo,monospace;color:#8a8a8a;font-variant-numeric:tabular-nums}
.nav-chev{color:#8a8a8a;transition:transform var(--mui-dur-fast,.15s) var(--mui-ease-out)}
.nav-trigger.open .nav-chev{transform:rotate(180deg)}
.nav-menu{position:absolute;top:calc(100% + 8px);left:0;z-index:60;display:grid;grid-template-columns:repeat(2,minmax(148px,1fr));gap:2px;min-width:320px;max-height:min(420px,70vh);overflow-y:auto;padding:8px;border:1px solid #e5e5e5;border-radius:14px;background:#fff;box-shadow:0 8px 28px rgba(0,0,0,.08),0 1px 3px rgba(0,0,0,.04)}
[data-theme="dark"] .nav-menu{background:#1c1c1c;border-color:#2e2e2e;box-shadow:0 8px 28px rgba(0,0,0,.45)}
.nav-menu a{padding:6px 10px;border-radius:8px;color:#525252;text-decoration:none;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color var(--mui-dur-fast,.15s) var(--mui-ease-out),background var(--mui-dur-fast,.15s) var(--mui-ease-out)}
[data-theme="dark"] .nav-menu a{color:#d4d4d4}
.nav-menu a:hover{color:#171717;background:#f4f4f5}
[data-theme="dark"] .nav-menu a:hover{color:#fff;background:#262626}
.top-actions{display:flex;align-items:center;gap:8px;flex:none;margin-left:auto}
.lang-switch{display:inline-flex;align-items:center}
.lang-switch .mui-seg-track{padding:2px;border-radius:8px}
.lang-switch .mui-seg-track .mui-seg-opt{min-height:24px;padding:0 10px;border-radius:6px;font-size:12px}
.ghost-btn{height:30px;padding:0 12px;display:inline-flex;align-items:center;border-radius:8px;border:1px solid #e5e5e5;background:#fff;color:inherit;cursor:pointer;font:inherit;font-size:13px;text-decoration:none;transition:background var(--mui-dur-fast,.15s) var(--mui-ease-out),transform var(--mui-dur-instant,.1s) var(--mui-ease-out);white-space:nowrap}
[data-theme="dark"] .ghost-btn{background:#1c1c1c;border-color:#2e2e2e}
.ghost-btn:hover{background:#f4f4f5}
[data-theme="dark"] .ghost-btn:hover{background:#262626}
.ghost-btn:active{transform:scale(.97)}
.wrap{max-width:880px;margin:0 auto;padding:0 22px 72px}
.hero{text-align:left;padding:56px 0 36px;max-width:680px}
.hero h1{font-size:clamp(30px,4.6vw,44px);line-height:1.14;margin:0 0 14px;letter-spacing:-.025em;font-weight:700;text-wrap:balance}
.hero p{max-width:600px;margin:0;color:#525252;font-size:15.5px;line-height:1.62}
[data-theme="dark"] .hero p{color:#a3a3a3}
.hero-actions{margin:24px 0 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hero-primary{height:40px;padding:0 18px;display:inline-flex;align-items:center;border-radius:10px;border:1px solid #111;background:#111;color:#fff;text-decoration:none;font-size:14px;font-weight:600;transition:background var(--mui-dur-fast,.15s) var(--mui-ease-out),transform var(--mui-dur-instant,.1s) var(--mui-ease-out)}
.hero-primary:hover{background:#262626}
.hero-primary:active{transform:scale(.98)}
[data-theme="dark"] .hero-primary{background:#f5f5f5;border-color:#f5f5f5;color:#111}
[data-theme="dark"] .hero-primary:hover{background:#e5e5e5}
.hero-cta{height:40px;padding:0 16px;display:inline-flex;align-items:center;border-radius:10px;border:1px solid #e5e5e5;background:#fff;color:inherit;text-decoration:none;font-size:14px;font-weight:550;transition:background var(--mui-dur-fast,.15s) var(--mui-ease-out),transform var(--mui-dur-instant,.1s) var(--mui-ease-out)}
.hero-cta:hover{background:#f4f4f5}
.hero-cta:active{transform:scale(.98)}
[data-theme="dark"] .hero-cta{background:#1c1c1c;border-color:#2e2e2e}
[data-theme="dark"] .hero-cta:hover{background:#262626}
.hero-cmd-row{margin-top:14px;max-width:100%}
.hero-install{max-width:100%;min-width:0;height:36px;padding:0 8px 0 12px;display:inline-flex;align-items:center;gap:10px;border:1px solid #e5e5e5;border-radius:9px;background:#fff;color:#404040;cursor:pointer;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;transition:border-color var(--mui-dur-fast,.15s) var(--mui-ease-out),background var(--mui-dur-fast,.15s) var(--mui-ease-out),transform var(--mui-dur-instant,.1s) var(--mui-ease-out)}
.hero-install code{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hero-install:hover{background:#f4f4f5;border-color:#d4d4d4}
.hero-install:active{transform:scale(.99)}
[data-theme="dark"] .hero-install{background:#1c1c1c;border-color:#2e2e2e;color:#d4d4d4}
[data-theme="dark"] .hero-install:hover{background:#262626;border-color:#404040}
.hero-copy-tag{flex:none;padding:2px 8px;border-radius:6px;background:#f4f4f5;color:#525252;font:550 11.5px/1.4 Inter,-apple-system,sans-serif;transition:background var(--mui-dur-fast,.15s) var(--mui-ease-out),color var(--mui-dur-fast,.15s) var(--mui-ease-out)}
[data-theme="dark"] .hero-copy-tag{background:#2a2a2a;color:#d4d4d4}
.hero-copy-tag.copied{background:#e7f6ec;color:#15803d}
[data-theme="dark"] .hero-copy-tag.copied{background:rgba(22,163,74,.2);color:#86efac}
.sec{padding:52px 0 16px;scroll-margin-top:68px;min-width:0}
.hero + .sec{padding-top:20px}
.sec-head{margin:0 0 16px}
.sec h2{font-size:21px;line-height:1.3;margin:0 0 6px;letter-spacing:-.015em;font-weight:650}
.sec-zh{color:#737373;font-size:14px;font-weight:500;margin-left:6px}
.sec-desc{color:#666666;margin:0;max-width:65ch;font-size:14px;line-height:1.6}
[data-theme="dark"] .sec-desc{color:#a3a3a3}
.panel{position:relative;border:1px solid #e7e7e7;border-radius:18px;background:#fff;padding:38px 28px;margin-bottom:14px;min-width:0;overflow-x:auto}
[data-theme="dark"] .panel{background:#171717;border-color:#2e2e2e}
.panel-inner{width:100%;min-width:0;margin:0 auto}
.reset-btn{position:absolute;right:14px;bottom:10px;padding:3px 10px;border:0;border-radius:7px;background:none;color:#8a8a8a;cursor:pointer;font:inherit;font-size:12px;transition:color var(--mui-dur-fast,.15s) var(--mui-ease-out),background var(--mui-dur-fast,.15s) var(--mui-ease-out)}
.reset-btn:hover{color:inherit;background:rgba(0,0,0,.04)}
[data-theme="dark"] .reset-btn:hover{background:rgba(255,255,255,.06)}
.sec-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start;min-width:0}
.props{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12.5px;border:1px solid #e5e5e5;border-radius:12px;overflow:hidden;background:#fff}
[data-theme="dark"] .props{background:#1c1c1c;border-color:#2e2e2e}
.props th,.props td{text-align:left;padding:8px 11px;border-bottom:1px solid #e5e5e5;vertical-align:top;overflow-wrap:anywhere;word-break:break-word}
.props th:nth-child(1),.props td:nth-child(1){width:26%}
.props th:nth-child(2),.props td:nth-child(2){width:28%}
.props th:nth-child(3),.props td:nth-child(3){width:46%}
[data-theme="dark"] .props th,[data-theme="dark"] .props td{border-bottom-color:#2e2e2e}
.props th{font-size:11.5px;color:#737373;font-weight:600}
.props tr:last-child td{border-bottom:0}
.props code{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:#404040;overflow-wrap:anywhere}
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
.empty-demo-wrap{display:grid;gap:12px}
.empty-demo-switch{display:flex;justify-content:center}
.demo-hint{font-size:12px;color:#737373;padding:0 4px}
.footer{margin-top:56px;padding-top:24px;border-top:1px solid #e7e7e7;text-align:center;color:#737373;font-size:13px}
[data-theme="dark"] .footer{border-top-color:#2e2e2e}
.footer-sub{font-size:12px;color:#a3a3a3}
:where(.nav-trigger,.nav-menu a,.ghost-btn,.hero-primary,.hero-install,.hero-cta,.reset-btn,.mini-btn,.seg-lock-btn):focus-visible{outline:2px solid #2f7cf6;outline-offset:2px}
.demo-controls{display:flex;gap:8px;margin-top:14px}
.demo-btn{height:30px;padding:0 12px;border-radius:9px;border:1px solid #d4d4d4;background:#fff;color:#171717;font-weight:600;font-size:12.5px;font-family:inherit;cursor:pointer}
.demo-btn:hover:not(:disabled){background:#f4f4f5}
.demo-btn:disabled{opacity:.5;cursor:not-allowed}
.demo-btn:focus-visible{outline:2px solid #2f7cf6;outline-offset:2px}
[data-theme="dark"] .demo-btn{background:#1c1c1c;border-color:#404040;color:#f5f5f5}
[data-theme="dark"] .demo-btn:hover:not(:disabled){background:#262626}
.demo-hint{margin:8px 0 0;font-size:12px;color:#737373}
.ss-demo-shell{width:100%}
.ss-frame{display:grid;grid-template-columns:300px minmax(0,1fr);border:1px solid #e5e5e5;border-radius:18px;background:#fafafa;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.04),0 4px 16px rgba(0,0,0,.04)}
[data-theme="dark"] .ss-frame{background:#1c1c1c;border-color:#2e2e2e}
.ss-frame-rail{padding:8px;border-right:1px solid #e5e5e5;background:#f4f4f5;display:flex}
[data-theme="dark"] .ss-frame-rail{background:#161616;border-right-color:#2e2e2e}
.ss-frame-rail .mui-ss{border-radius:13px}
.ss-frame-stage{display:flex;flex-direction:column;gap:16px;padding:18px 20px;min-width:0}
.ss-stage-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ss-stage-bar .mui-seg-track{padding:2px;border-radius:8px}
.ss-stage-bar .mui-seg-track .mui-seg-opt{min-height:24px;padding:0 10px;border-radius:6px;font-size:12px}
.ss-stage-eyebrow{font-size:12px;font-weight:600;color:#737373}
.ss-stage-card{display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid #e5e5e5;border-radius:14px;background:#fff}
[data-theme="dark"] .ss-stage-card{background:#1f1f1f;border-color:#2e2e2e}
.ss-stage-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ss-stage-proj{padding:2px 8px;border-radius:6px;background:#f4f4f5;color:#525252;font:600 11.5px/1.4 ui-monospace,Menlo,monospace}
[data-theme="dark"] .ss-stage-proj{background:#2a2a2a;color:#d4d4d4}
.ss-stage-exec{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:600}
.ss-stage-exec i{width:6px;height:6px;border-radius:50%;background:currentColor}
.ss-stage-exec.on{background:#e7f6ec;color:#15803d}
.ss-stage-exec.off{background:#f4f4f5;color:#737373}
[data-theme="dark"] .ss-stage-exec.on{background:rgba(22,163,74,.16);color:#4ade80}
[data-theme="dark"] .ss-stage-exec.off{background:#262626;color:#a3a3a3}
.ss-stage-title{margin:0;font-size:16px;font-weight:650;line-height:1.35}
.ss-stage-callout{margin:0;padding:10px 12px;border-radius:10px;background:#fafafa;border:1px solid #e5e5e5;color:#525252;font-size:12.5px;line-height:1.5}
[data-theme="dark"] .ss-stage-callout{background:#171717;border-color:#2e2e2e;color:#a3a3a3}
.ss-stage-callout.attn{background:#fffbeb;border-color:rgba(245,158,11,.35);color:#b45309}
[data-theme="dark"] .ss-stage-callout.attn{background:rgba(245,158,11,.12);border-color:rgba(251,191,36,.3);color:#fbbf24}
.ss-stage-empty{padding:28px 16px;border:1px dashed #d4d4d4;border-radius:14px;text-align:center;color:#737373;font-size:13px}
[data-theme="dark"] .ss-stage-empty{border-color:#404040}
.ss-stage-note{margin:auto 0 0;font-size:12px;color:#737373}
@media(max-width:720px){
  .topbar{flex-wrap:wrap;row-gap:6px;padding:10px 16px;justify-content:space-between}
  .topnav{order:3;flex-basis:100%;padding-top:4px;border-top:1px solid #efefef}
  [data-theme="dark"] .topnav{border-top-color:#242424}
  .nav-group{position:static}
  .nav-trigger{height:28px;padding:0 8px;font-size:13px}
  .nav-menu{left:16px;right:16px;min-width:0;top:calc(100% + 4px)}
  .top-actions{gap:6px}
  .ghost-btn{padding:0 9px;font-size:12.5px}
  .wrap{padding:0 16px 56px}
  .sec{padding:40px 0 12px;scroll-margin-top:98px}
  .sec-grid{grid-template-columns:minmax(0,1fr)}
  .ss-frame{grid-template-columns:minmax(0,1fr)}
  .ss-frame-rail{border-right:0;border-bottom:1px solid #e5e5e5}
  [data-theme="dark"] .ss-frame-rail{border-bottom-color:#2e2e2e}
  .panel{padding:22px 14px}
  .hero{padding:36px 0 24px}
}
@media (prefers-reduced-motion: reduce){
  html{scroll-behavior:auto}
  .msg-body{animation:none}
}
`;
