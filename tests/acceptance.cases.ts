import type { Locator, Page } from "@playwright/test";
import type { Props } from "./helpers";

/** A callback that asks the host to do something, and how to trigger it. */
export interface Action {
  on: `${string}.${string}`;
  props: Props;
  /** Other callbacks the host has to pass for the control to appear. */
  also?: string[];
  /** Steps that lead to the control. */
  open?: (page: Page) => Promise<unknown>;
  send: (page: Page) => Locator;
  /** How to trigger it. A click unless given. */
  act?: (sender: Locator) => Promise<unknown>;
  /** Play animations, for controls that only exist while something is moving. */
  motion?: true;
  /**
   * What tells the user it is done. Leave it out when the component only shows the state the host passes in.
   */
  claim?: (page: Page) => Locator;
  /** The result may show at once because it is easy to undo. It has to go back when the host says no. */
  optimistic?: true;
  /** Each change replaces the one before, so the control never locks and only the last answer counts. */
  latest?: true;
  /** Shows the message of the host's error, by its own design. The host must write it for users. */
  hostMessage?: true;
  /** Usable without a host: it also edits something local, or its callback is a required prop. */
  alone?: true;
  /** What the user typed or picked. It has to survive a failure. */
  keeps?: (page: Page) => Locator;
  /** Another task or record. An answer that arrives after the switch must not touch it. */
  next?: Props;
}

const button = (name: string | RegExp) => (page: Page) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).first();
const text = (value: string | RegExp) => (page: Page) => page.getByText(value).first();
const click = (name: string | RegExp) => (page: Page) => button(name)(page).click();

const pressed = (name: string) => (page: Page) => page.getByRole("button", { name, exact: true, pressed: true });

const metro = {
  stations: [{ id: "s", col: 0, row: 0, label: "Start" }, { id: "r", col: 1, row: 1, label: "Ship", status: "waiting" }],
  lines: [{ id: "p", name: "Planner", stations: ["s", "r"], at: "r" }],
};
const ticket = { id: "t", title: "Checkout", status: "ready" };
const result = {
  ticket,
  report: { assignmentId: "a", outcome: "ready", resultKind: "final", stepsUsed: 1, toolCalls: 1, activeMs: 1000 },
  requiresAcceptance: true,
  acceptanceTarget: { verificationId: "check-12345678", commit: "abcdef012345" },
};
const change = {
  id: "c",
  title: "Check layout",
  changeKind: "supplement",
  status: "pending_confirmation",
  targetItemId: "a",
  updatedAt: "v2",
  proposedItem: { verifyCommand: "npm run lint" },
};
const draft = {
  planId: "p",
  baseUpdatedAt: "v1",
  title: "Billing",
  items: [{ keyId: "a", title: "Read", prompt: "test", dependsOn: [], executorId: "dev", scopeFiles: ["a.ts"] }],
};
const dock = { id: "csv", title: "Export", status: "running", items: [{ id: "a", ticketId: "t" }] };
const live = {
  mode: "live",
  planId: "p",
  title: "Rollout",
  revision: "r1",
  status: "running",
  items: [{ id: "b", title: "Publish", ticketId: "t", overallPhase: "verify_pending", availableActions: { verify: { allowed: true } } }],
};
const steps = [{ id: "a", title: "Read" }, { id: "b", title: "Verify" }];
const checkpoints = ["a", "b", "c"].map((id) => ({ id, label: "Step " + id, timeLabel: "now" }));
const memory = { id: "m", category: "preference", content: "Likes tea", confidence: 0.9 };
const proposals = [{ id: "p", text: "Mute the bot" }];
const session = { id: "s", title: "Release notes" };
const files = [{ path: "a.ts", lines: [{ type: "add", text: "let a", newNo: 1 }] }];
const note = { id: "n", file: "a.ts", lineIndex: 0, kind: "fix", text: "Rename" };
const executor = { id: "e", label: "Local", state: "ready" };
const server = { id: "g", name: "GitHub", transport: "stdio", trust: "confirm", status: "connected", secrets: ["TOKEN"] };
const job = { id: "j", name: "Digest", kind: "llm", status: "failed", enqueuedAt: 0, error: "timeout" };
const queued = { ...job, status: "queued", error: undefined };
const run = { agent: { id: "a", name: "Coder" }, status: "stopped", prompt: "Write it", answer: "Half" };
const steering = {
  status: "running",
  targetId: "r1",
  model: "Opus",
  steps: [{ id: "1", label: "Plan", status: "active" }],
  queue: [{ id: "q", text: "Be brief" }],
};
const item = (status: string) => ({ items: [{ id: "w", title: "Login", status }] });

const work = (on: string, status: string, label: string): Action => ({
  on: `PlanWorkbench.${on}`,
  props: item(status),
  send: button(label + ": Login"),
  next: { items: [{ id: "other", title: "Billing", status: "queued" }] },
});
const control = (on: string, label: string | RegExp, props: Props = {}): Action => ({
  on: `RunControls.${on}`,
  props: { ...run, ...props },
  send: button(label),
});
const type = async (page: Page) => page.getByRole("textbox").fill("Shorter");

const evidence = {
  route: { kind: "independent_ticket", threadId: "t", ticketId: "task", assignmentId: "a" },
  assignmentId: "a", executorId: "cli", version: { contentId: "v", label: "v1" },
  executors: [{ id: "cli", label: "CLI", available: true, enabled: true }],
  options: [{ subject: "npm test", target: { kind: "command", sourceAssignmentId: "a", verificationId: "test", contentId: "v" } }],
};
const otherEvidence = { snapshot: { ...evidence, route: { ...evidence.route, ticketId: "another" } } };
export const actions: Action[] = [
  {
    on: "ArtifactCard.onDownload",
    props: { artifact: { id: "1", name: "Brief.pdf", status: "ready" } },
    send: button(/^(Download|Retry) Brief/),
    next: { artifact: { id: "2", name: "Brief.pdf", status: "ready" } },
  },
  {
    on: "EvidenceFeedback.onSubmit",
    props: { title: "Review", snapshot: evidence },
    open: async (page) => { await click("Give feedback")(page); await type(page); },
    send: button("Request rework"),
    keeps: (page) => page.getByRole("textbox"),
    claim: text("Submitted"),
    next: otherEvidence,
  },
  {
    on: "EvidenceFeedback.onDecision",
    props: { title: "Review", snapshot: evidence },
    send: button(/Approve/),
    claim: text("Submitted"),
    next: otherEvidence,
  },
  {
    on: "AgentActivityLog.onAnswer",
    props: { entries: [{ id: "q", kind: "ask", agent: "Coder", action: "Push to main?" }], stagger: false, runId: "1" },
    send: button("Approve"),
    claim: (page) => page.locator(".mui-log-answered"),
    next: { runId: "2" },
  },
  {
    on: "AgentBoard.onMove",
    props: {
      columns: [{ id: "todo", label: "To do" }, { id: "done", label: "Done" }],
      cards: [{ id: "c", title: "Login", agent: "Coder", columnId: "todo" }],
    },
    send: button('Move "Login" to "Done"'),
    claim: (page) => page.locator(".mui-ab-col").nth(1).getByText("Login"),
    optimistic: true,
  },
  {
    on: "AgentCheckpoints.onRewind",
    props: { checkpoints },
    open: click(/Step a/),
    send: button(/rewind/i),
    claim: text("New branch"),
    next: { checkpoints: checkpoints.map((c) => ({ ...c, id: c.id + "2" })) },
  },
  {
    on: "AgentHandoff.onAccept",
    props: { from: { name: "A" }, to: { name: "B" } },
    send: (page) => page.locator(".mui-ah-accept"),
    claim: (page) => page.locator(".mui-ah-status-text.accepted"),
  },
  {
    on: "AgentInbox.onAction",
    props: { tasks: [{ id: "t", title: "Deploy", agent: "Coder", status: "waiting" }] },
    open: (page) => page.locator(".mui-ai-row-main").click(),
    send: button("Approve"),
    claim: (page) => page.locator("main").getByText("Approved", { exact: true }),
  },
  {
    on: "AgentMemory.onForget",
    props: { items: [memory, { ...memory, id: "n", content: "Uses Linux" }] },
    send: button(/forget.*tea/i),
    claim: text(/^Forgot/),
    next: { items: [{ ...memory, content: "Likes coffee" }] },
  },
  {
    on: "AgentMemory.onEdit",
    props: { items: [memory] },
    open: async (page) => {
      await click(/Edit memory/)(page);
      await page.getByLabel("Memory content").fill("Likes coffee");
    },
    send: button("Save"),
    claim: (page) => page.locator("main p, main span").getByText("Likes coffee", { exact: true }),
    keeps: (page) => page.getByLabel("Memory content"),
  },
  {
    on: "AgentMetroMap.onApprove",
    props: { lines: [{ id: "r", name: "Review", stations: [{ id: "g", label: "Deploy", status: "approval" }] }] },
    send: (page) => page.locator(".mui-mm-approve-btn"),
  },
  {
    on: "AgentQueue.onRetry",
    props: { jobs: [job], workers: [], now: 9000 },
    open: async (page) => {
      await click(/failed/i)(page);
      await click(/Digest/)(page);
    },
    send: button("Retry"),
  },
  {
    on: "AgentQueue.onCancel",
    props: { jobs: [queued], workers: [], now: 9000 },
    open: click(/Digest/),
    send: button("Cancel"),
  },
  {
    on: "AgentQueue.onPromote",
    props: { jobs: [queued], workers: [], now: 9000 },
    open: click(/Digest/),
    send: button("Move to front"),
  },
  {
    on: "AgentQueue.onRemove",
    props: { tasks: [{ id: "a", title: "Digest", priority: "high", eta: "1m" }], workers: [] },
    send: button(/remove.*Digest/i),
    claim: text(/^Removed/),
  },
  {
    on: "AgentQueue.onAssign",
    props: {
      tasks: [{ id: "a", title: "Digest", priority: "high", eta: "1m" }],
      workers: [{ id: "w", name: "Coder", status: "idle" }],
    },
    send: (page) => page.locator(".mui-aq-claim"),
    claim: text(/^Assigned/),
  },
  {
    on: "AgentQueue.onTogglePause",
    props: { tasks: [{ id: "a", title: "Digest", priority: "high", eta: "1m" }], workers: [] },
    send: (page) => page.getByRole("switch"),
    claim: text("Queue is paused. Resume to dispatch waiting tasks."),
    optimistic: true,
  },
  { on: "AgentSteering.onApplyNow", props: steering, also: ["onQueue"], send: button("Now") },
  { on: "AgentSteering.onRemove", props: steering, also: ["onQueue"], send: button(/Remove/) },
  { on: "AgentSteering.onPause", props: steering, also: ["onQueue"], send: button(/Pause/) },
  { on: "AgentSteering.onResume", props: { ...steering, status: "paused" }, also: ["onQueue"], send: button(/Resume/) },
  { on: "AgentSteering.onStop", props: steering, also: ["onQueue"], send: button(/Stop run/) },
  {
    on: "AgentTree.onResolve",
    props: {
      root: { id: "r", name: "Root", task: "Ship", status: "running", children: [{ id: "c", name: "Coder", task: "Push", status: "waiting", ask: "Push to main?" }] },
    },
    open: click("Needs you"),
    send: button("Approve"),
  },
  { on: "ApprovalCard.onDecision", props: { title: "Deploy", risk: "low", timeoutSec: 0 }, send: (page) => page.locator(".mui-ac-approve"), claim: (page) => page.locator(".mui-ac-resolved"), next: { title: "Other", requestId: "2" } },
  {
    on: "AttachmentTray.onRemove",
    props: { attachments: [{ id: "a", name: "a.pdf", kind: "pdf", size: 1, status: "ready" }] },
    send: button("Remove a.pdf"),
  },
  {
    on: "AttachmentTray.onRetry",
    props: { attachments: [{ id: "a", name: "a.pdf", kind: "pdf", size: 1, status: "error" }] },
    send: button("Retry a.pdf"),
  },
  ...(["Confirm", "Dismiss"] as const).map(
    (verb): Action => ({
      on: `BriefingDigest.on${verb}Proposal`,
      props: { items: [], proposals },
      send: button(new RegExp(`^${verb}.*Mute`)),
      claim: text(new RegExp(`^(Applied|Confirmed|Dismissed)`)),
      next: { proposals: [{ id: "p", text: "Another one" }] },
    }),
  ),
  {
    on: "ContextCompaction.onCompact",
    props: { segments: [{ id: "a", kind: "messages", label: "Chat", tokens: 100 }], capacity: 200 },
    send: button(/Compact now|Retry/),
  },
  {
    on: "ContextUsage.onCompress",
    props: { segments: [{ id: "chat", label: "Conversation", tokens: 90000 }], limit: 100000 },
    send: button(/^Compact/),
    claim: text(/^Context compacted/),
    next: { segments: [{ id: "chat", label: "Conversation", tokens: 50000 }] },
  },
  {
    on: "DecisionInbox.onDecide",
    props: { items: [{ id: "d", title: "Ship it?", actions: ["Yes", "No"] }] },
    send: button("Yes"),
    claim: (page) => page.locator(".mui-di-done"),
    next: { items: [{ id: "x", title: "Other?", actions: ["Yes", "No"] }] },
  },
  {
    on: "DiffAnnotation.onAddAnnotation",
    alone: true,
    props: { files },
    open: async (page) => {
      await click("Annotate line 1")(page);
      await page.getByRole("textbox").fill("Rename");
    },
    send: button(/^(Add|Save)/),
    claim: (page) => page.locator("main").getByText("Rename", { exact: true }).and(page.locator(":not(textarea)")),
    keeps: (page) => page.getByRole("textbox"),
  },
  {
    on: "DiffAnnotation.onSubmitRework",
    props: { files, annotations: [note] },
    send: (page) => page.locator(".mui-da-foot button"),
    claim: (page) => page.locator(".mui-da-foot").getByText("Rework requested"),
    next: { annotations: [{ ...note, id: "z", text: "Other" }] },
  },
  { on: "ErrorNotice.onRetry", props: { message: "Offline" }, send: button("Retry") },
  { on: "ExecutorCard.onProbe", props: { executor }, send: button("Probe"), claim: text(/^Probed/), next: { executor: { ...executor, id: "other", label: "Remote" } } },
  { on: "ExecutorCard.onSelfTest", props: { executor }, send: button("Self-test"), claim: text(/passed/i), next: { executor: { ...executor, id: "other", label: "Remote" } } },
  {
    on: "InterruptedPanel.onContinue",
    props: { taskId: "t", checkpoint: { phase: "planned" } },
    send: button("Resume task"),
    claim: text("Submitted"),
    next: { taskId: "other" },
  },
  {
    on: "InterruptedPanel.onResolve",
    props: { taskId: "t", checkpoint: { phase: "executing", callId: "c" } },
    open: async (page) => {
      await click("Review outcome")(page);
      await page.getByText("Already ran").click();
    },
    send: button("Record and resume"),
    claim: text("Submitted"),
    next: { taskId: "other" },
  },
  {
    on: "McpServerCard.onSaveSecret",
    props: { server },
    open: (page) => page.getByLabel(/TOKEN/).first().fill("abc"),
    send: button(/save.*TOKEN/i),
    claim: text("Saved"),
    keeps: (page) => page.getByLabel(/TOKEN/).first(),
  },
  { on: "McpServerCard.onTest", props: { server }, send: button("Test connection"), claim: text(/responded/), next: { server: { ...server, id: "other", name: "Linear" } } },
  { on: "MessageActions.onRegenerate", props: { text: "Hi" }, send: button(/Regenerat/), claim: text("2/2") },
  {
    on: "MessageActions.onFeedbackSubmit",
    props: { text: "Hi" },
    open: click("Not helpful"),
    send: button("Send"),
    claim: text(/feedback sent|thanks/i),
    optimistic: true,
  },
  {
    on: "PermissionRequest.onDecisionChange",
    props: { agent: { name: "Coder" }, action: "push to main", now: 0, decision: null },
    send: button(/^Allow once/),
  },
  { on: "PlanExploration.onRetry", props: { exploration: { runId: "r", status: "failed", steps: [] }, run: { id: "r", status: "failed" } }, send: button("Retry") },
  work("onVerify", "running", "Verify"),
  work("onReview", "verifying", "Review"),
  work("onMerge", "review", "Merge"),
  work("onDiscard", "queued", "Discard"),
  work("onRetry", "failed", "Retry"),
  { on: "PlanWorkbench.onToggleDispatch", props: item("queued"), send: (page) => page.getByRole("switch") },
  {
    on: "QuestionWizard.onSubmit",
    alone: true,
    props: { questions: [{ id: "q", title: "Where?", options: [{ id: "a", label: "Dev" }] }] },
    open: async (page) => {
      await page.getByRole("radio").first().click();
      await click("Review")(page);
    },
    send: button(/^Submit/),
    claim: text(/submitted/i),
  },
  control("onResume", "Resume"),
  control("onRetry", "Retry", { status: "error" }),
  control("onDismiss", "Dismiss"),
  control("onStop", /stop/i, { status: "running" }),
  { ...control("onSend", /send/i, { status: "idle" }), open: type, keeps: (page) => page.getByRole("textbox") },
  { ...control("onSteer", /steer/i, { status: "running" }), also: ["onQueue"], open: type, keeps: (page) => page.getByRole("textbox") },
  { ...control("onQueue", /queue/i, { status: "running" }), also: ["onSteer"], open: type, keeps: (page) => page.getByRole("textbox") },
  control("onUnqueue", /remove/i, { status: "running", queue: [{ id: "q", text: "Later" }] }),
  { on: "SandboxCard.onStop", props: { name: "box", status: "running" }, send: button("Stop") },
  { on: "SandboxCard.onRestart", props: { name: "box", status: "stopped" }, send: button("Restart") },
  { on: "ScheduleCard.onRunNow", props: { recentRuns: [] }, send: button("Run now") },
  {
    on: "SessionGrants.onRevoke",
    props: { grants: [{ id: "a", label: "Read files", grantKey: "fs.read" }], defaultOpen: true },
    open: click(/^Revoke/),
    send: button(/^(Confirm|Retry)/),
  },
  {
    on: "SessionSidebar.onRename",
    props: { sessions: [session] },
    open: async (page) => {
      await click(/rename/i)(page);
      await page.locator("main input").last().fill("Changelog");
    },
    send: button(/save|confirm/i),
    claim: text(/^Renamed/),
    keeps: (page) => page.locator("main input").last(),
  },
  { on: "SessionSidebar.onArchive", props: { sessions: [session] }, send: button(/^Archive/), claim: text(/^Archived/) },
  { on: "SessionSidebar.onDelete", props: { sessions: [session] }, open: click(/^Delete/), send: button(/confirm|^Delete$/i), claim: text(/^Deleted/) },
  {
    on: "SettingsPanel.onChange",
    alone: true,
    props: { groups: [{ title: "General", items: [{ id: "t", type: "switch", label: "Sound", value: false }] }] },
    send: (page) => page.getByRole("switch"),
    claim: (page) => page.getByText("Saved", { exact: true }),
    latest: true,
  },
  {
    on: "SettingsPanel.onDanger",
    props: { groups: [] },
    open: click("Delete workspace"),
    send: button("Confirm delete"),
    claim: text("Completed: Delete workspace"),
  },
  { on: "ToolCallCard.onRetry", props: { name: "shell", summary: "run", status: "error", error: "boom" }, open: async (page) => page.getByRole("button", { name: /shell/ }).click(), send: button("Retry") },
  {
    on: "VerificationReport.onArchiveEvidence",
    props: { checks: [{ id: "c", name: "Unit", status: "passed" }] },
    send: button(/archive/i),
    claim: text(/^Archived|evidence archived/i),
    next: { checks: [{ id: "d", name: "Lint", status: "passed" }] },
  },
  { on: "VerificationReport.onRerun", props: { checks: [{ id: "c", name: "Unit", status: "failed" }] }, send: button(/re-?run/i) },
  { on: "AIAnswer.onFeedback", props: { text: "Hi" }, send: button("Helpful"), claim: pressed("Helpful"), optimistic: true },
  { on: "AIAnswer.onRegenerate", props: { text: "Hi" }, send: button("Regenerate") },
  {
    on: "AIAnswer.onStop",
    props: { text: "word ".repeat(2000), streaming: true },
    send: button(/stop/i),
    act: (stop) => stop.press("Enter"), // the growing text keeps pushing the button down
    claim: text("Stopped"),
    motion: true,
    optimistic: true,
  },
  {
    on: "ApprovalCard.onDecide",
    props: { action: "Ship", status: "pending", requestId: "1" },
    send: button(/^Approve/),
    claim: text("Approved"),
    next: { requestId: "2" },
  },
  {
    on: "ApprovalCard.onUndo",
    props: { action: "Ship", status: "approved", requestId: "1" },
    send: button("Undo"),
  },
  { on: "AgentMetroMap.onReject", props: metro, open: click(/Needs approval/), send: button("Reject") },
  {
    on: "AgentQueue.onReorder",
    props: { tasks: ["a", "b"].map((id) => ({ id, title: "Task " + id, priority: "high", eta: "1m" })), workers: [] },
    send: button(/Reorder "Task a"/),
    act: async (grip) => {
      await grip.focus();
      for (const key of ["Space", "ArrowDown", "Space"]) await grip.press(key);
    },
    latest: true,
    claim: button(/Reorder "Task b" \(position 1\)/),
    optimistic: true,
  },
  { on: "AgentQueue.onPausedChange", props: { jobs: [], workers: [], now: 9000 }, send: button("Pause the queue") },
  { on: "AgentQueue.onConcurrencyChange", props: { jobs: [], workers: [], now: 9000 }, send: button("One worker more") },
  {
    on: "AutonomyDial.onLevelChange",
    props: {},
    send: (page) => page.getByRole("radio", { name: "Full auto" }),
    claim: (page) => page.getByRole("radio", { name: "Full auto", checked: true }),
    optimistic: true,
  },
  { on: "ChatComposer.onStop", props: { generating: true }, send: button("Stop generating") },
  {
    on: "ChatComposer.onMcpToggle",
    props: { mcpServers: [{ id: "g", name: "GitHub" }] },
    open: async (page) => {
      if (!(await page.getByRole("switch").count())) await click(/MCP/)(page);
    },
    send: (page) => page.getByRole("switch"),
    claim: (page) => page.getByRole("switch", { checked: false }),
    optimistic: true,
  },
  {
    on: "ExecutorCard.onToggleEnabled",
    props: { executor },
    send: (page) => page.getByRole("switch"),
    next: { executor: { ...executor, id: "other", label: "Remote" } },
  },
  { on: "McpServerCard.onToggleTrust", props: { server }, send: (page) => page.getByRole("radio", { name: "Write" }) },
  { on: "McpServerCard.onTransportChange", props: { server }, send: (page) => page.getByRole("radio", { name: /http/i }).first() },
  { on: "MessageActions.onFeedback", props: { text: "Hi" }, send: button("Helpful"), claim: pressed("Helpful"), optimistic: true },
  {
    on: "ScheduleCard.onToggle",
    props: { name: "Digest", cron: "0 9 * * *" },
    send: (page) => page.getByRole("switch"),
    claim: (page) => page.getByRole("switch", { checked: false }),
    optimistic: true,
  },
  {
    on: "TerminalView.onStop",
    alone: true, // without a host it is a local playback, which can simply stop
    props: { lines: [{ type: "command", text: "sleep ".repeat(400) }], autoPlay: true },
    motion: true,
    send: button("Stop"),
    claim: text(/interrupted|\^C/i),
  },
  {
    on: "AutonomyDial.onPinnedChange",
    props: { actions: [{ id: "mail", label: "Send mail", risk: "risky" }], defaultLevel: 2 },
    send: button(/Always ask before: Send mail/),
    claim: button(/Send mail: always asks/),
    optimistic: true,
  },
  { on: "AgentPlan.onRun", props: { mode: "plan", steps }, send: button("Run plan") },
  {
    on: "AgentPlan.onRetry",
    props: { mode: "plan", status: "done", steps: [{ ...steps[0], status: "failed" }] },
    send: button(/Retry/),
  },
  {
    on: "PlanChanges.onAction",
    props: { plan: { id: "p", items: [{ id: "a", title: "Page", dependsOn: [] }], changes: [change] } },
    send: (page) => page.locator("article button").last(),
  },
  { on: "PlanDockTray.onPause", props: { plan: dock }, send: button(/Pause/), hostMessage: true },
  { on: "PlanDockTray.onResume", props: { plan: { ...dock, status: "paused" } }, send: button(/Resume/), hostMessage: true },
  { on: "PlanDraftEditor.onRun", props: { steps }, send: button("Run plan") },
  {
    on: "PlanDraftEditor.onRetry",
    props: { status: "done", steps: [{ ...steps[0], status: "failed" }] },
    send: button(/Retry/),
  },
  { on: "PlanWorkbench.onRun", props: { mode: "plan", steps }, send: button("Run plan") },
  { on: "PlanDraftEditor.onConfirm", props: { draft }, send: button(/Confirm and run/), hostMessage: true },
  {
    on: "PlanWorkbench.onAction",
    props: live,
    open: async (page) => {
      await click("Verify")(page);
      await page.getByLabel("Verification command").fill("npm test");
    },
    send: button("Confirm Verify"),
    hostMessage: true,
  },
  {
    on: "ResearchTaskSettings.onSubmit",
    props: {
      workspace: "demo",
      executors: [{ id: "builtin", label: "Internal" }],
      models: [{ id: "one", label: "First", efforts: ["low"] }],
      defaultValue: { enabled: true, text: "Test", verifyCommand: "npm test", brief: {} },
    },
    send: (page) => page.locator("button[type=submit]"),
    claim: text("Submitted"),
  },
  {
    on: "RetryTaskForm.onSubmit",
    props: {
      title: "Verify checkout",
      route: { kind: "plan_item", planId: "p", itemId: "i", threadId: "t", ticketId: "k" },
      initialExecutorId: "codex",
      executors: [{ id: "codex", label: "Codex", available: true, enabled: true }],
    },
    open: click("Retry"),
    send: button("Confirm retry"),
    claim: text("Submitted"),
    hostMessage: true,
  },
  {
    on: "TicketResultPanel.onAccept",
    props: result,
    send: button(/Accept result/),
    claim: text("Result accepted"),
    next: { ticket: { ...ticket, id: "other" } },
  },
];

/** Requests whose receipt has its own shape or timing. Their tests live in these files. */
export const elsewhere: Record<string, string> = {
  "AgentSteering.onInterrupt": "steering.spec.ts",
  "AgentSteering.onQueue": "steering.spec.ts",
  "AgentSteering.onRecover": "steering.spec.ts",
  "ApprovalCard.onRecheck": "approval-card.spec.ts",
  "AttachmentTray.onUpload": "composer-tools.spec.ts",
  "AutonomyDial.onChange": "permissions.spec.ts",
  "ChatComposer.onSend": "acceptance.spec.ts",
  "ChatComposer.onSubmitPrompt": "acceptance.spec.ts",
  "PlanDraftEditor.onRefine": "plan-draft-editor.spec.ts",
  "PlanDraftEditor.onSave": "plan-draft-editor.spec.ts",
  "WorkspacePicker.onChange": "workspace.spec.ts",
};

/**
 * Callbacks that only report what already happened on screen, grouped by why no receipt is needed.
 * A callback that asks the host to do something does not belong here.
 */
export const notices: Record<string, string[]> = {
  "Opening, folding, selecting or switching a view. Only the display changes.": [
    "ArtifactCard.onDismiss", "DeliveryPdfPreview.onPageChange",
    "AgentInbox.onViewChange", "AgentMetroMap.onSelect", "AgentQueue.onOpenChange", "AgentQueue.onSelect",
    "AgentTree.onCollapsedChange", "AgentTree.onSelect", "AgentTree.onToggle", "ArtifactPreview.onExpandChange",
    "ArtifactPreview.onTabChange", "ArtifactPreview.onVersionChange", "BrowserPreview.onReplay",
    "BrowserPreview.onStepChange", "CommandMenu.onClose", "CommandMenu.onOpenChange", "FileTree.onSelect",
    "MessageActions.onVersionChange", "ModelPicker.onOpenChange", "NotificationStack.onDismiss",
    "PlanDockTray.onOpenChange", "PlanExploration.onOpenChange", "PlanInputContext.onOpenChange",
    "PlanWorkbench.onSelectTicket", "QuestionStepper.onAdvance", "QuestionStepper.onMove",
    "SegmentedControl.onChange", "SessionGrants.onOpenChange", "SessionSidebar.onQueryChange",
    "SessionSidebar.onSelect", "TableBlock.onSelectionChange", "ToolCallCard.onOpenChange",
    "ToolCallGroup.onOpenChange", "TraceWaterfall.onCollapsedChange", "TraceWaterfall.onOpenChange",
    "TraceWaterfall.onToggle", "WebSearchTrail.onToggle", "WizardReview.onEdit", "WorkspacePicker.onExpandedChange",
    "WorkspacePicker.onSelect",
  ],
  "A draft or a choice the user can still change. It takes effect with a later send or submit.": [
    "AgentPlan.onCancel", "AgentPlan.onChange", "ApprovalCard.onEdit", "AttachmentTray.onChange",
    "ChatComposer.onApprovalChange", "ChatComposer.onAppsChange", "ChatComposer.onAttach",
    "ChatComposer.onFolderChange", "ChatComposer.onModelChange", "ChatComposer.onPlanChange",
    "ChatComposer.onVoiceInput", "ComposerCommands.onChange", "EffortSlider.onChange",
    "ModelCatalogPicker.onEffortChange", "ModelCatalogPicker.onMaxStepsChange", "ModelCatalogPicker.onModelChange",
    "ModelPicker.onChange", "ModelPicker.onEffortChange", "ModelPicker.onThinkingChange",
    "ModelPicker.onWebSearchChange", "PermissionRequest.onScopeChange", "PlanDraftEditor.onCancel",
    "PlanDraftEditor.onChange", "PlanDraftEditor.onDraftChange", "PlanInputContext.onRemoveItem",
    "PlanWorkbench.onCancel", "PlanWorkbench.onChange", "PromptEditor.onChange", "PromptEditor.onVariablesChange",
    "QuestionWizard.onCancel", "QuestionWizard.onSkip", "ResearchTaskSettings.onChange", "RetryTaskForm.onCancel",
    "RetryTaskForm.onDraftChange", "RunControls.onModeChange", "RunControls.onPermissionChange",
    "TableBlock.onRowsChange", "VoiceWaveform.onClear", "VoiceWaveform.onReplay", "VoiceWaveform.onToggle",
    "VoiceWaveform.onTranscriptChange", "WizardOptions.onSelect", "WorkspacePicker.onCancel",
  ],
  "Hands over to another part of the app, which shows the outcome. Nothing is claimed here.": [
    "ArtifactCard.onPreview", "ReworkComparison.onOpenRecord",
    "AIAnswer.onFollowUp", "ArtifactPreview.onDownload", "BriefingDigest.onOpenItem", "ChatComposer.onLearnMore",
    "CitationSources.onSourceClick", "CommandMenu.onRun", "ComposerCommands.onPlan", "EmptyState.onAction",
    "MessageActions.onShare", "ModelCatalogPicker.onSetup", "NotificationStack.onAction", "PlanDockTray.onOpen",
    "PlanDockTray.onOpenAll", "PlanDockTray.onOpenPlanPanel", "PlanInputContext.onOpenAttachment",
    "ResearchTaskSettings.onChooseWorkspace",
  ],
  "Reports something the component has already finished by itself.": [
    "AgentSteering.onInteract", "AgentSteering.onPresenceChange", "ApprovalCard.onExpire", "ArtifactPreview.onCopy",
    "CodeBlock.onCopy", "DiffView.onCopy", "InterruptedPanel.onChanged", "MessageActions.onRegeneratingChange",
    "PlanExploration.onDone", "ReasoningSummary.onInteract", "SessionGrants.onChanged", "StreamingText.onDone",
    "TableBlock.onCopy", "TicketResultPanel.onChanged",
  ],
  "Asks the host for fresh data. The component shows the `loading` and `error` it is given.": [
    "EvidenceFeedback.onRefresh", "RetryTaskForm.onRefresh", "SessionSidebar.onLoadMore", "SessionSidebar.onRetry", "SessionSidebar.onSearch",
  ],
};
