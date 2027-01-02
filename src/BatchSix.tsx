import { lazy, Suspense, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  SegmentedControl,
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
} from "./index";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";
import "./batch-six.css";

const QuestionDemo = lazy(() => import("./QuestionDemo"));
const QuestionWizard = lazy(() => import("./components/QuestionWizard").then((m) => ({ default: m.QuestionWizard })));
const PlanDemo = lazy(() => import("./PlanDemo"));
const PlanWorkbench = lazy(() => import("./components/PlanWorkbench").then((m) => ({ default: m.PlanWorkbench })));
const VerificationReport = lazy(() => import("./components/VerificationReport").then((m) => ({ default: m.VerificationReport })));
const DiffAnnotation = lazy(() => import("./components/DiffAnnotation").then((m) => ({ default: m.DiffAnnotation })));
const BriefingDigest = lazy(() => import("./components/BriefingDigest").then((m) => ({ default: m.BriefingDigest })));
const SessionSidebar = lazy(() => import("./components/SessionSidebar").then((m) => ({ default: m.SessionSidebar })));
const ExecutorCard = lazy(() => import("./components/ExecutorCard").then((m) => ({ default: m.ExecutorCard })));
const McpServerCard = lazy(() => import("./components/McpServerCard").then((m) => ({ default: m.McpServerCard })));

function advanceItems(items: WorkItem[], paused: boolean, flaky: boolean): WorkItem[] {
  const merged = new Set(items.filter((i) => i.status === "merged").map((i) => i.id));
  return items.map((it) => {
    if (it.status === "running") return { ...it, status: "verifying" };
    if (it.status === "verifying") {
      if (it.id === "p6" && flaky) {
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
        onArchiveEvidence={() => true}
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
    return true;
  };

  return (
    <>
      <DiffAnnotation
        files={d.files}
        annotations={notes}
        onAddAnnotation={add}
        onSubmitRework={() => {
          setSent(true);
          return true;
        }}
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
  const { t, locale } = useI18n();
  const d = t.demos.sessionSidebar;
  const [sessions, setSessions] = useState<SessionItem[]>(() => d.sessions.map((item,i) => ({
    ...item, searchText: i===0 ? (locale==="zh"?"验证登录表单的键盘导航":"Verify keyboard navigation for sign in") : item.project,
  })));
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
    const next = sessions.filter((s) => s.id !== id);
    if (activeId === id) setActiveId(next[0]?.id ?? "");
    setSessions(next);
    if (found) {
      setStatusNote(mode === "archive" ? d.statusArchived(found.title) : d.statusDeleted(found.title));
    }
  };

  return (
    <div className="ss-demo-shell">
      <div className="ss-frame">
        <div className="ss-frame-rail">
          <SessionSidebar
            browse locale={locale} pageSize={4}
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
  const selected = useRef(activeId);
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
      setResults((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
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
        if (found && id === selected.current) setNote(d.noteProbed(found.label));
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
        if (target && id === selected.current) setNote(d.noteTested(target.label, ok));
        resolve(res);
      }, 560);
    });

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    const target = executors.find((e) => e.id === id);
    if (!enabled && target && target.state !== "disabled") {
      setLastActiveStates((prev) => ({ ...prev, [id]: target.state }));
    }
    setResults((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setExecutors((list) =>
      list.map((ex) => {
        if (ex.id !== id) return ex;
        if (!enabled) {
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
          onChange={(id) => { selected.current = id; setActiveId(id); setNote(null); }}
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
  const selected = useRef(activeId);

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
    return true;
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
        if (target && id === selected.current) setNote(d.noteTested(target.name, ok));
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
          onChange={(id) => { selected.current = id; setActiveId(id); setNote(null); }}
          options={servers.map((s) => ({ value: s.id, label: s.name }))}
          labels={t.componentLabels.segmentedControl}
        />
      </div>
      <McpServerCard
        server={current}
        defaultToolsExpanded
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
  const [flaky, setFlaky] = useState(true);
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
        <button type="button" className="demo-btn" onClick={() => {
          if (items.some((it) => it.id === "p6" && it.status === "verifying")) setFlaky(false);
          setItems(advanceItems(items, paused, flaky));
        }}>
          {d.advance}
        </button>
        <button
          type="button"
          className="demo-btn"
          onClick={() => {
            setFlaky(true);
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

type SectionProps = {
  id: SectionId;
  name: string;
  width: number;
  onReset?: () => void;
  children: ReactNode;
};

export function BatchSix({ Section, wizardView }: {
  Section: ComponentType<SectionProps>;
  wizardView: "docs" | "detail" | "card";
}) {
  const { t, locale } = useI18n();
  const [wizardKey, setWizardKey] = useState(0);
  const [workbenchKey, setWorkbenchKey] = useState(0);
  const [verifyKey, setVerifyKey] = useState(0);
  const [annotateKey, setAnnotateKey] = useState(0);
  const [briefingKey, setBriefingKey] = useState(0);
  const [sidebarKey, setSidebarKey] = useState(0);
  const [executorKey, setExecutorKey] = useState(0);
  const [mcpCardKey, setMcpCardKey] = useState(0);

  return (
    <>
      <Section
        id="question-wizard"
        name="QuestionWizard"
        width={560}
        onReset={() => setWizardKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          {wizardView !== "docs" ? (
            <QuestionDemo key={`${wizardKey}-${locale}`} zh={locale === "zh"} detail={wizardView === "detail"} />
          ) : (
            <QuestionWizard
              key={`${wizardKey}-${locale}`}
              variant="decision"
              title={t.demos.questionWizard.title}
              questions={t.demos.questionWizard.questions}
              onSubmit={() => true}
              labels={t.componentLabels.questionWizard}
            />
          )}
        </Suspense>
      </Section>

      <Section
        id="plan-workbench"
        name="PlanWorkbench"
        width={wizardView === "docs" ? 620 : 440}
        onReset={() => setWorkbenchKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          {wizardView === "docs" ? (
            <PlanWorkbenchDemo key={`${workbenchKey}-${locale}`} />
          ) : (
            <PlanDemo
              key={workbenchKey + locale}
              zh={locale === "zh"}
              work
              detail={wizardView === "detail"}
              classic={<PlanWorkbenchDemo />}
            />
          )}
        </Suspense>
      </Section>

      <Section
        id="verification-report"
        name="VerificationReport"
        width={640}
        onReset={() => setVerifyKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <VerificationReportDemo key={`${verifyKey}-${locale}`} />
        </Suspense>
      </Section>

      <Section
        id="diff-annotation"
        name="DiffAnnotation"
        width={720}
        onReset={() => setAnnotateKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <DiffAnnotationDemo key={`${annotateKey}-${locale}`} />
        </Suspense>
      </Section>

      <Section
        id="briefing-digest"
        name="BriefingDigest"
        width={580}
        onReset={() => setBriefingKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <BriefingDigestDemo key={`${briefingKey}-${locale}`} />
        </Suspense>
      </Section>

      <Section
        id="session-sidebar"
        name="SessionSidebar"
        width={740}
        onReset={() => setSidebarKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <SessionSidebarDemo key={`${sidebarKey}-${locale}`} />
        </Suspense>
      </Section>

      <Section
        id="executor-card"
        name="ExecutorCard"
        width={560}
        onReset={() => setExecutorKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <ExecutorCardDemo key={`${executorKey}-${locale}`} />
        </Suspense>
      </Section>

      <Section
        id="mcp-server-card"
        name="McpServerCard"
        width={580}
        onReset={() => setMcpCardKey((k) => k + 1)}
      >
        <Suspense fallback={null}>
          <McpServerCardDemo key={`${mcpCardKey}-${locale}`} />
        </Suspense>
      </Section>
    </>
  );
}
