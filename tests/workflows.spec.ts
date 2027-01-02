import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const request = { title: "Run job", risk: "high", timeoutSec: 0 };

test("ApprovalCard scopes shortcuts to the card, hides unsupported undo and resets per request", async ({
  page,
}) => {
  await mount(page, "ApprovalCard", request, ["onDecide"]);
  await page.evaluate(() => window.setResult("onDecide", true));
  const outside = page.locator("#outside");
  await outside.press("Control+Enter");
  await outside.press("Escape");
  expect(await events(page)).toEqual([]);

  const approve = page.getByRole("button", { name: "Approve" });
  await approve.press("Control+Enter");
  await expect(page.locator(".mui-ac-resolved")).toContainText("Approved");
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
  await update(page, { title: "Another job" });
  await approve.press("Escape");
  await expect(page.locator(".mui-ac-resolved")).toContainText("Denied");
  await update(page, { requestId: "new" });
  await expect(approve).toBeVisible();
  expect(await events(page)).toEqual([
    ["onDecide", true],
    ["onDecide", false],
  ]);
});

test("ApprovalCard reopens only after the host accepts undo", async ({ page }) => {
  await mount(page, "ApprovalCard", request, ["onDecide", "onUndo"]);
  await page.evaluate(() => window.setResult("onDecide", true));
  const approve = page.getByRole("button", { name: "Approve" });
  const undo = page.getByRole("button", { name: "Undo" });
  await approve.click();
  await page.evaluate(() => window.setResult("onUndo", false));
  await undo.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(approve).toHaveCount(0);
  await page.evaluate(() => window.setResult("onUndo", true));
  await undo.click();
  await expect(approve).toBeFocused();
  expect(await events(page)).toEqual([["onDecide", true], ["onUndo"], ["onUndo"]]);
});

test("AgentInbox locks conflicting decisions until a response, and lets failed requests retry", async ({
  page,
}) => {
  const task = { id: "constructor", title: "Build", status: "waiting", timeLabel: "now" };
  await mount(page, "AgentInbox", { tasks: [task] }, ["onAction"]);
  await page.locator(".mui-ai-row-main").click();
  const approve = page.getByRole("button", { name: "Approve", exact: true });
  const reject = page.getByRole("button", { name: "Reject" });
  await approve.click();
  await expect(reject).toBeDisabled();
  await reject.dispatchEvent("click");
  expect(await events(page)).toEqual([["onAction", task.id, "approve"]]);

  await update(page, { tasks: [{ ...task, status: "running" }] });
  await expect(approve).toHaveCount(0);
  await update(page, { tasks: [task] });
  await page.evaluate(() => window.setResult("onAction", false));
  await reject.click();
  // Motion keeps the previous, inert pending badge in the DOM during exit.
  const feedback = page.locator(".mui-ai-actions").getByRole("status");
  await expect(feedback).toHaveText(["Action failed. Please try again."]);
  await expect(approve).toBeEnabled();
  await page.evaluate(() => window.setResult("onAction", true));
  await approve.click();
  await expect(reject).toBeDisabled();
  await expect(page.locator(".mui-ai-feedback.is-approve")).toBeVisible();
});

test("AgentActivityLog keeps an answer only for the current question and run", async ({ page }) => {
  const ask = { id: "constructor", kind: "ask", agent: "A", action: "Proceed?" };
  await mount(page, "AgentActivityLog", { entries: [ask], stagger: false, runId: "1" }, ["onAnswer"]);
  await page.evaluate(() => window.setResult("onAnswer", true));
  const approve = page.getByRole("button", { name: "Approve" });
  await approve.click();
  await expect(approve).toHaveCount(0);
  await update(page, { entries: [] });
  await update(page, { entries: [ask] });
  await approve.click();
  await update(page, { runId: "2" });
  await expect(approve).toBeVisible();
  expect(await events(page)).toEqual([
    ["onAnswer", ask, "approved"],
    ["onAnswer", ask, "approved"],
  ]);
});

test("AgentActivityLog advances while messages arrive faster than its display interval", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mount(page, "AgentActivityLog", { entries: [], intervalMs: 200 });
  const visible = await page.evaluate(async () => {
    const entries = [];
    for (let i = 0; i < 20; i++) {
      entries.push({ id: String(i), agent: "A", action: "Work", kind: "tool" });
      window.update({ entries: [...entries] });
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return document.querySelectorAll(".mui-log-row").length;
  });
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(20);
});

const queueTask = (id: string) => ({ id, title: id, priority: "normal", eta: "1m" });
const workers = [
  { id: "w1", name: "A", status: "idle" },
  { id: "w2", name: "B", status: "idle" },
];

test("AgentQueue waits for the specified worker and uses free slots only for untargeted tasks", async ({
  page,
}) => {
  const tasks = [{ ...queueTask("first"), agent: "B" }, queueTask("second")];
  await mount(page, "AgentQueue", { tasks, workers: [workers[0], { ...workers[1], status: "busy" }] }, [
    "onAssign",
  ]);
  await page.evaluate(() => window.setResult("onAssign", true));
  const claim = page.getByRole("button", { name: "Claim next" });
  await expect(claim).toBeDisabled();
  await expect(page.getByText("Waiting for B to become available")).toBeVisible();
  const target = { ...tasks[0], workerId: "w2" };
  const renamed = { ...workers[1], name: "renamed" };
  await update(page, { tasks: [target, tasks[1]], workers: [workers[0], renamed] });
  await claim.click();
  await expect(page.locator(".mui-aq-row")).toHaveCount(1);
  await claim.click();
  expect(await events(page)).toEqual([
    ["onAssign", target, renamed],
    ["onAssign", tasks[1], workers[0]],
  ]);
});

test("AgentQueue never restores removed tasks when a reorder is cancelled", async ({ page }) => {
  await mount(page, "AgentQueue", { tasks: ["first", "second"].map(queueTask), workers }, ["onReorder"]);
  const handle = page.getByRole("button", { name: /Reorder "first"/ });
  await handle.press("Space");
  await expect(handle).toHaveAttribute("aria-pressed", "true");
  await update(page, { tasks: ["first", "third"].map(queueTask) });
  await handle.press("Escape");
  await expect(page.locator(".mui-aq-task-title")).toHaveText(["first", "third"]);
  expect(await events(page)).toEqual([]);
});

test("DecisionInbox supports arbitrary IDs and respects a deliberate focus change", async ({ page }) => {
  const items = ["__proto__", "constructor"].map((id) => ({ id, title: id, actions: ["Yes", "No"] }));
  await mount(page, "DecisionInbox", { items }, ["onDecide"]);
  await page.evaluate(() => window.setResult("onDecide", true));
  await expect(page.getByText("2 pending decisions")).toBeVisible();
  await page.getByRole("button", { name: "Yes" }).click();
  await page.locator("#outside").click();
  await expect(page.locator(".mui-di-item")).toHaveCount(1);
  await expect(page.locator("#outside")).toBeFocused();
  await page.getByRole("button", { name: "No" }).click();
  expect(await events(page)).toEqual([
    ["onDecide", "__proto__", "Yes"],
    ["onDecide", "constructor", "No"],
  ]);
});

test("AgentHandoff restores focus when the acceptance text mounts", async ({ page }) => {
  await mount(page, "AgentHandoff", { from: { name: "A" }, to: { name: "B" } }, ["onAccept"]);
  await page.evaluate(() => window.setResult("onAccept", true));
  await page.locator(".mui-ah-accept").press("Enter");
  await expect(page.locator(".mui-ah-status-text.accepted")).toBeFocused();
});

test("CostCard distinguishes missing fields from zero-valued amounts", async ({ page }) => {
  await mount(page, "CostCard", { monthCost: 123 });
  await expect(page.locator(".mui-cost-amount")).toContainText("123.00");
  await expect(
    page.locator(".mui-cost-budget, .mui-cost-breakdown, .mui-cost-today, .mui-cost-pill"),
  ).toHaveCount(0);
  await update(page, { todayCost: 0, yesterdayCost: 2, budget: 100 });
  await expect(page.locator(".mui-cost-today")).toContainText("$0.00");
  await expect(page.locator(".mui-cost-over")).toContainText("$23.00");
});

test("ToolCallCard allows keyboard retry without a detail payload", async ({ page }) => {
  await mount(page, "ToolCallCard", { name: "tool", summary: "failed", status: "error" }, ["onRetry"]);
  await page.locator("button.mui-tcc-head").press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Retry" })).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await events(page)).toEqual([["onRetry"]]);
});

test("AgentTree reports consistent descendant totals", async ({ page }) => {
  const leaf = { id: "leaf", name: "Leaf", status: "done" };
  const branch = { id: "branch", name: "Branch", status: "done", children: [leaf] };
  const root = { id: "root", name: "Root", status: "running", children: [branch] };
  await mount(page, "AgentTree", { root });
  await page.getByRole("button", { name: "Root sub-agents" }).click();
  await expect(page.getByRole("button", { name: /2 sub-agents.*Done 2/ })).toBeVisible();
});

test("TraceWaterfall preserves aggregate duration and collapse behavior beyond the indentation limit", async ({
  page,
}) => {
  const spans = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    parentId: i ? String(i - 1) : undefined,
    type: "tool",
    label: "S" + i,
    startMs: i * 10,
    durationMs: 20,
  }));
  await mount(page, "TraceWaterfall", { spans });
  await page.getByRole("button", { name: "Collapse S6 (3 children)" }).click();
  await expect(page.locator(".mui-tw-fold-pill")).toContainText("3 items · 40ms");
  await expect(page.locator(".mui-tw-node")).toHaveCount(7);
  await page.locator(".mui-tw-fold-pill").click();
  await expect(page.locator(".mui-tw-node")).toHaveCount(10);
});

test("ToolCallCard preserves repeated objects while marking only cyclic references", async ({ page }) => {
  await mount(page, "ToolCallCard", { name: "tool", summary: "output", defaultOpen: true });
  await page.evaluate(() => {
    const shared = { value: "ok" };
    const result: Record<string, unknown> = { first: shared, second: shared };
    result.self = result;
    window.update({ result });
  });
  const text = await page.locator(".mui-tcc-json").innerText();
  expect(JSON.parse(text)).toEqual({ first: { value: "ok" }, second: { value: "ok" }, self: "[Circular]" });
});

test("AgentPlan exposes the status of each step to assistive technology", async ({ page }) => {
  const steps = ["todo", "running", "done", "failed"].map((status) => ({
    id: status,
    status,
    title: status,
  }));
  await mount(page, "AgentPlan", { steps });
  await expect(page.getByRole("img", { name: "To do" })).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Running" })).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Completed" })).toHaveCount(1);
  await expect(page.getByRole("img", { name: "Failed" })).toHaveCount(1);
});
