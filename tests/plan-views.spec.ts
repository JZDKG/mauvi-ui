import { test, expect, type Page } from "@playwright/test";
import { mount, events, update } from "./helpers";

const yes = { allowed: true };
const base = { mode: "live", planId: "p", title: "Rollout", revision: "r1", status: "running" };
const task = { id: "b", title: "Publish", ticketId: "t", overallPhase: "awaiting_merge" };
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const action = (page: Page, name: string) => button(page, name).click();

test("progress updates from the host without exposing an editor or drag affordance", async ({ page }) => {
  const step = { id: "a", description: "Compile", status: "in_progress" };
  await mount(page, "AgentPlan", { mode: "progress", steps: [step] }, ["onChange", "onRun", "onRetry"]);
  const row = page.getByRole("listitem");
  await expect(row).toHaveAttribute("aria-current", "step");
  await row.dblclick();
  await expect(page.locator("main").locator("input,button,[draggable=true],[tabindex],textarea")).toHaveCount(
    0,
  );
  await update(page, { steps: [{ ...step, status: "completed" }] });
  await expect(page.getByRole("status", { name: "1 of 1 completed" })).toBeVisible();
  await expect(row).not.toHaveAttribute("aria-current", "step");
  await update(page, { steps: [] });
  await expect(page.getByText("No steps yet")).toBeVisible();
  expect(await events(page)).toEqual([]);
  await mount(page, "AgentPlan", { readOnly: true, steps: [{ id: "b", title: "Read", status: "failed" }] }, [
    "onRetry",
  ]);
  await expect(page.locator("main").locator("button,input,[draggable=true]")).toHaveCount(0);
  await expect(page.getByText("Read")).toBeVisible();
});

for (const component of ["AgentPlan", "PlanWorkbench"]) {
  test(component + " shares keyboard editing and run order", async ({ page }) => {
    await mount(
      page,
      component,
      {
        mode: "plan",
        defaultSteps: [
          { id: "a", title: "Read" },
          { id: "b", title: "Write" },
        ],
      },
      ["onChange", "onRun"],
    );
    const first = page.getByRole("listitem").first();
    await first.press("Enter");
    const field = page.getByLabel("Rename step 1");
    await field.fill("Inspect");
    await field.press("Enter");
    await first.press("Alt+ArrowDown");
    await expect(first).toContainText("Write");
    await action(page, "Run plan");
    expect((await events(page)).at(-1)).toMatchObject([
      "onRun",
      [{ id: "b" }, { id: "a", title: "Inspect" }],
    ]);
  });
}
test("merge waits for dependencies, conflicts and explicit confirmation on the same revision", async ({
  page,
}) => {
  const item = { ...task, dependsOn: ["a"], availableActions: { merge: yes } };
  const first = { id: "a", title: "Read", overallPhase: "merged" };
  await mount(page, "PlanWorkbench", { ...base, items: [item], focusItemId: "b", defaultExpanded: false }, [
    "onAction",
    "onSelectTicket",
  ]);
  await expect(page.getByRole("listitem")).toBeFocused();
  await expect(button(page, "Merge")).toBeDisabled();
  await action(page, "Publish");
  await update(page, { items: [first, { ...item, conflictFiles: ["a.ts"] }] });
  await expect(button(page, "Publish")).toBeFocused();
  await expect(button(page, "Merge")).toBeDisabled();
  await update(page, { items: [first, item] });
  await action(page, "Merge");
  await update(page, { revision: "r2" });
  await expect(button(page, "Confirm Merge")).toHaveCount(0);
  expect(await events(page)).toEqual([["onSelectTicket", "t"]]);
  await action(page, "Merge");
  await page.getByLabel("Merge strategy").selectOption("merge");
  await action(page, "Confirm Merge");
  expect((await events(page))[1][1]).toEqual({
    planId: "p",
    revision: "r2",
    action: "merge",
    itemId: "b",
    ticketId: "t",
    strategy: "merge",
  });
  await expect(page.getByText("Awaiting merge", { exact: true }).first()).toBeVisible();
});
test("acceptance is tied to evidence and revoked permissions close an open form", async ({ page }) => {
  const acceptanceTarget = { verificationId: "ev", commit: "abc" };
  const item = {
    ...task,
    overallPhase: "awaiting_acceptance",
    acceptanceTarget,
    availableActions: { accept: yes },
  };
  await mount(page, "PlanWorkbench", { ...base, items: [item] }, ["onAction"]);
  await action(page, "Accept");
  await update(page, { items: [{ ...item, currentVerificationId: "new" }] });
  await expect(button(page, "Confirm Accept")).toHaveCount(0);
  await expect(button(page, "Accept")).toBeDisabled();
  await update(page, { items: [item] });
  await action(page, "Accept");
  await update(page, { items: [{ ...item, availableActions: {} }] });
  await expect(button(page, "Confirm Accept")).toHaveCount(0);
  expect(await events(page)).toEqual([]);
  await update(page, { items: [item] });
  await action(page, "Accept");
  await action(page, "Confirm Accept");
  expect((await events(page))[0][1]).toMatchObject({ action: "accept", acceptanceTarget, ticketId: "t" });
});
test("batch commands respect the dependency graph, pause state and cancellation", async ({ page }) => {
  const first = { ...task, id: "a", ticketId: "a", dependsOn: ["b"] };
  const items = [first, task];
  const actions = { mergeAll: yes, pause: yes, resume: yes, cancel: yes };
  await mount(page, "PlanWorkbench", { ...base, actions, items: [first, { ...task, dependsOn: ["a"] }] }, [
    "onAction",
  ]);
  await expect(button(page, "Merge all")).toHaveCount(0);
  await action(page, "Pause dispatch");
  await update(page, { items, status: "paused" });
  await expect(button(page, "Pause dispatch")).toHaveCount(0);
  await action(page, "Resume dispatch");
  await action(page, "Merge all");
  await action(page, "Confirm Merge all");
  await action(page, "Cancel plan");
  await action(page, "Back");
  await update(page, { status: "cancelled" });
  await expect(button(page, "Merge all")).toHaveCount(0);
  expect((await events(page)).map((e) => (e[1] as { action: string }).action)).toEqual([
    "pause",
    "resume",
    "mergeAll",
  ]);
});
test("retry carries verification evidence and can use the latest review instead", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const item = {
    ...task,
    overallPhase: "verify_failed",
    executorId: "dev",
    verifyExitCode: 0,
    verifyCommand: "npm test",
    verifyOutputTail: "test error",
    reviews: [{ id: "r", summary: "Fix docs", retryable: true }],
    availableActions: { retry: yes },
    suggestedOptions: ["Rebuild"],
  };
  await mount(
    page,
    "PlanWorkbench",
    {
      ...base,
      items: [item],
      executors: [
        { id: "dev", name: "Dev" },
        { id: "qa", name: "QA" },
      ],
    },
    ["onAction"],
  );
  await action(page, "Retry");
  await expect(page.getByLabel("Feedback")).toHaveValue("npm test\nexit 0\ntest error");
  await page.getByLabel("Feedback").press("Escape");
  await action(page, "Rebuild");
  await expect(page.getByLabel("Feedback")).toHaveValue("Rebuild");
  await action(page, "Back");
  await page.locator("summary").filter({ hasText: "Reviews" }).click();
  await action(page, "Apply feedback");
  await page.getByLabel("Executor").selectOption("qa");
  await page.getByLabel("Model (optional)").fill("test");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await action(page, "Confirm Retry");
  expect((await events(page))[0][1]).toMatchObject({
    reviewId: "r",
    executorId: "qa",
    feedback: "Fix docs",
    model: "test",
  });
});
test("verification preserves input after rejection and aborts a superseded request", async ({ page }) => {
  const item = { ...task, overallPhase: "verify_pending", availableActions: { verify: yes } };
  await mount(page, "PlanWorkbench", { ...base, items: [item] });
  await expect(button(page, "Verify")).toHaveCount(0);
  await page.evaluate(() =>
    window.update({
      onAction: async (r: unknown, signal: AbortSignal) => {
        window.calls.push(["verify", r]);
        if (window.calls.length === 1) throw new Error("Try again");
        await new Promise<void>((resolve) =>
          signal.addEventListener("abort", () => {
            window.calls.push(["aborted"]);
            resolve();
          }),
        );
      },
    }),
  );
  await action(page, "Verify");
  await expect(button(page, "Confirm Verify")).toBeDisabled();
  await page.getByLabel("Verification command").fill("npm test");
  await action(page, "Confirm Verify");
  await expect(page.getByRole("alert")).toHaveText("Try again");
  await expect(page.getByLabel("Verification command")).toHaveValue("npm test");
  await action(page, "Confirm Verify");
  await expect(button(page, "Confirm Verify")).toBeDisabled();
  await update(page, { revision: "next" });
  await expect(button(page, "Verify")).toBeEnabled();
  expect((await events(page)).at(-1)).toEqual(["aborted"]);
});

test("inspect, review, stop and discard use the current ticket and never mutate host data", async ({
  page,
}) => {
  const item = {
    ...task,
    overallPhase: "running",
    executorId: "dev",
    availableActions: { inspect: yes, review: yes, discard: yes, stop: yes },
  };
  await mount(
    page,
    "PlanWorkbench",
    {
      ...base,
      items: [item],
      executors: [
        { id: "dev", name: "Dev" },
        { id: "qa", name: "QA" },
      ],
    },
    ["onAction"],
  );
  await action(page, "View diff");
  for (const name of ["Review", "Stop", "Discard"]) {
    await page.getByText("More", { exact: true }).click();
    await action(page, name);
    if (name === "Review") {
      await expect(page.getByLabel("Executor")).toHaveValue("qa");
      await page.getByLabel("Review focus").fill("Check CSS");
    }
    await action(page, "Confirm " + name);
  }
  expect((await events(page)).map((call) => call[1])).toMatchObject([
    { action: "inspect", ticketId: "t" },
    { action: "review", ticketId: "t", executorId: "qa", feedback: "Check CSS" },
    { action: "stop", ticketId: "t" },
    { action: "discard", ticketId: "t" },
  ]);
  await expect(page.locator('[aria-current="step"]')).toContainText("Publish");
  await action(page, "Running");
  await expect(button(page, "Running")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mps-body")).toHaveCSS("height", "0px");
  await expect(page.locator(".mps-body")).toHaveJSProperty("inert", true);
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await action(page, "Running");
  await expect(page.getByRole("listitem")).toBeVisible();
});
