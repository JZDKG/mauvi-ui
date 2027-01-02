import { test, expect } from "@playwright/test";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import * as ui from "../dist-lib/index.js";
import catalog from "../registry.json" with { type: "json" };
import { events, fixture } from "./helpers";

const samples: Record<string, Record<string, unknown>> = {
  ContextCompaction: { event: { id: "event", trigger: "manual", beforeTokens: 1024, afterTokens: 120, summary: "Review" } },
  ReasoningSummary: { text: "Checking limits" },
  EvidenceFeedback: { title: "Review", snapshot: { route: { kind: "independent_ticket", assignmentId: "run", ticketId: "ticket", threadId: "thread" }, assignmentId: "run", version: { contentId: "revision", label: "v1" }, executorId: "codex", executors: [], options: [] } },
  ReworkComparison: { activity: { agent: { name: "Agent" }, edits: [{ at: 6, file: "main.ts", added: 5, removed: 1 }] } },
  ArtifactCard: {artifact:{id:"file",name:"Result.pdf",status:"ready"}, downloadUrl:"/sample"},
  DeliveryPdfPreview: {filename:"Result.pdf",documentKey:"sample"},
  TicketResultPanel: {ticket:{id:"verify",status:"ready"},requiresAcceptance:true,acceptanceTarget:{verificationId:"verification-42"}},
  RetryTaskForm: {title:"Retry",initialExecutorId:"codex",executors:[],route:{kind:"plan_item",threadId:"t",ticketId:"k",planId:"p",itemId:"i"}},
  ResearchTaskSettings: { workspace:"demo", defaultValue:{text:"Verify",enabled:true,verifyCommand:"npm test"} },
  PlanChanges: { mode: "actual", now: 500, steps: [{id:"one",title:"Read",start:0,plan:1000}] },
  PlanDockTray: { plan: { id: "p", title: "Plan", status: "running", items: [] } },
  PlanDraftEditor: { defaultSteps: [{ id: "one", title: "Read" }] },
  PlanInputContext: { context: { goal: "Review export" } },
  PlanExploration: { exploration: { runId: "a", outcome: "completed", steps: [] } },
  ThreadTranscript: { turns: [{ id: "t", seq: 1, prompt: "Test", parts: [{ id: "a", seq: 1, kind: "text", text: "Answer" }] }] },
  AgentSteering: { targetId: "run", title: "Build", model: "Agent", elapsedMs: 0, status: "running", steps: [] },
  AgentMetroMap: { lines: [{ id: "r", name: "Review", stations: [{ id: "g", label: "Gate", status: "approval" }] }] },
  WebSearchTrail: { queries: [{ id: "q", query: "Search", status: "done", sources: [] }] },
  AttachmentTray: { attachments: [{ id: "a", name: "A", kind: "file", status: "uploading", progress: 25 }] },
  EffortSlider: {},
  ContextUsage: { quota: { used: 2, limit: 5, resetsAt: new Date(Date.now() + 60000).toISOString() } },
  QuestionWizard: { questions: [{id:"a",title:"Choose"}] },
  PlanWorkbench: { items: [] },
  VerificationReport: { checks: [] },
  SessionSidebar: { sessions: [] },
  DiffAnnotation: { files: [] },
  BriefingDigest: { items: [] },
  ExecutorCard: { executor: {id:"cli",label:"CLI",state:"ready"} },
  McpServerCard: { server: {id:"db",name:"DB",transport:"http",trust:"confirm",status:"connected"} },
  StreamingText: { text: "word" },
  AIAnswer: { text: "word", streaming: true },
  UsageChart: { data: [{ label: "Day", value: 123 }] },
  CostCard: { monthCost: 123 },
  AgentActivityLog: { entries: [{ id: "t", kind: "ask", agent: "A", action: "question" }] },
  WorkspacePicker: { mode: "tree", items: [{ id: "run", label: "Runs", children: [] }] },
  MarkdownMessage: { text: "| a | b |\n|---|---|\n| x | y |" },
  TableBlock: { table: { header: ["A"], rows: [["Text"]] } },
  InterruptedPanel: { taskId: "sample", checkpoint: { phase: "executing", callId: "call" } },
  SessionGrants: { grants: [{ id: "grant", label: "Files", grantKey: "read" }] },
  ApprovalCard: { title: "A", risk: "high", agent: "test", timeoutSec: 0 },
  SandboxCard: { logs: ["one", "two"] },
  VoiceWaveform: { defaultRecording: true, transcript: "hello" },
  BrowserPreview: {
    steps: [
      { id: "a", label: "A", x: 2, y: 2 },
      { id: "b", label: "B", x: 4, y: 4 },
    ],
  },
  ToolCallCard: { name: "shell", summary: "done", status: "done" },
  AgentInbox: { tasks: [] },
  AgentPlan: { steps: [] },
  AgentTree: { root: { id: "r", name: "agent", status: "done" } },
  CodeBlock: { code: "x" },
  DecisionInbox: { items: [] },
  NotificationStack: { items: [] },
  SegmentedControl: { options: [{ value: "a", label: "A" }] },
  TraceWaterfall: { spans: [] },
};

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`all 73 components hydrate with ${reducedMotion}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text().slice(0, 500));
    });
    await page.emulateMedia({ reducedMotion });
    await fixture(page);
    // Named helpers and subcomponents are mounted through their registry entry.
    const cases = catalog.items.map(({ title: name }) => {
      const component = ui[name as keyof typeof ui];
      const props = samples[name] ?? {};
      // An approval card without a host cannot be used, so this one gets an answer.
      const accept = name === "ApprovalCard" ? ["onDecision"] : [];
      const given = { ...props, ...Object.fromEntries(accept.map((key) => [key, () => true])) };
      return { name, props, accept, html: renderToString(createElement(component as ComponentType, given)) };
    });
    expect(cases).toHaveLength(73);
    await page.evaluate((inputs) => {
      for (const { name, html, props, accept } of inputs) window.hydrate(name, html, props, accept);
    }, cases);
    await expect(page.locator("main > div")).toHaveCount(73);
    await page.waitForFunction(() => document.querySelector(".mui-ac-btn") !== null);
    await page.getByRole("button", { name: "Approve", exact: true }).first().focus();
    await page.locator(".mui-ac-btn.primary").press("Enter");
    await expect(page.locator(".mui-ac-resolved-text")).toBeVisible();
    expect(await events(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
