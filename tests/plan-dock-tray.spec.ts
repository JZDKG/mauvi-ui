import { test, expect, type Page } from "@playwright/test";
import { mount, update, events } from "./helpers";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const plan = {
  id: "csv",
  title: "Export invoices",
  status: "running",
  items: [
    { id: "a", ticketId: "first" },
    { id: "b", ticketId: "next", overallPhase: "running" },
  ],
};
const tickets = [
  {
    id: "first",
    assignments: [
      { seq: 3, state: "completed" },
      { seq: 1, state: "running" },
    ],
  },
  {
    id: "next",
    assignments: [
      { seq: 3, state: "completed" },
      { seq: 6, state: "running" },
    ],
  },
];
const tasks = [
  { id: "one", title: "Build", step: "Installing", state: "running", done: 1, total: 4 },
  { id: "two", title: "QA", step: "Tests", state: "paused", done: 2, total: 3 },
  { id: "ask", title: "Refund", step: "Check", state: "needs-you", done: 0, total: 2 },
];
test("progress comes from the server even after late ticket changes", async ({ page }) => {
  await mount(page, "PlanDockTray", { plan, tickets });
  const count = page.locator(".mpdt__total");
  await expect(count).toHaveText("1/2");
  await update(page, {
    plan: {
      ...plan,
      items: [
        { ...plan.items[0], verifyStatus: "failed" },
        { ...plan.items[1], blockedReason: "conflict" },
      ],
    },
  });
  await expect(count).toHaveText("0/2");
  await update(page, {
    plan: {
      ...plan,
      items: [
        { id: "x", mergeStatus: "discarded" },
        { id: "y", mergeStatus: "merged" },
      ],
    },
  });
  await expect(count).toHaveText("2/2");
  await update(page, { plan: { ...plan, progress: { done: 3, total: 9 } } });
  await update(page, { tickets: [] });
  await expect(count).toHaveText("3/9");
  await expect(page.locator("main button")).toHaveCount(0);
  await update(page, { plan: { ...plan, status: "draft" } });
  await expect(count).toHaveText("2 items");
});
test("current work and pending acceptance take precedence over stale completion", async ({ page }) => {
  const complete = {
    ...plan,
    status: "completed",
    items: [
      { id: "a", overallPhase: "review_running" },
      { id: "b", overallPhase: "verify_running" },
    ],
  };
  await mount(page, "PlanDockTray", { plan: complete, locale: "zh" }, ["onOpenPlanPanel", "onPause"]);
  const dock = page.locator(".mpdt--plan");
  await expect(dock).toHaveAttribute("data-state", "verify_running");
  await button(page, "展开详情").click();
  expect((await events(page))[0][1]).toMatchObject({ planId: "csv", itemId: "b" });
  await update(page, {
    plan: { ...complete, progress: { done: 2, total: 2, activePhase: "review_running" } },
  });
  await expect(dock).toHaveAttribute("data-state", "review_running");
  await update(page, {
    plan: { ...complete, items: [], progress: { done: 2, total: 2, needsAcceptance: true } },
  });
  await expect(dock).toHaveAttribute("data-state", "attention");
  await expect(button(page, "暂停派发")).toHaveCount(0);
  await update(page, { plan: { ...complete, items: [{ id: "x", attentionKind: "acceptance" }] } });
  await expect(dock).toHaveAttribute("data-state", "attention");
  await update(page, { plan: { ...complete, items: [] } });
  await expect(dock).toHaveAttribute("data-state", "completed");
});
test("main and detail buttons prioritize approval over questions and route to the right ticket", async ({
  page,
}) => {
  const ask = { id: "a", attentionKind: "approval", waitReason: "user_input" };
  const approve = { id: "b", attentionKind: "approval", ticketId: "T2", waitReason: "approval" };
  await mount(page, "PlanDockTray", { plan: { ...plan, items: [ask, approve] } }, [
    "onOpenPlanPanel",
    "onPause",
  ]);
  const main = page.locator(".mpdt__summary");
  await expect(main).toHaveAccessibleName(/Awaiting approval/);
  await main.press("Enter");
  await button(page, "Show details").click();
  const target = { planId: "csv", itemId: "b", ticketId: "T2" };
  expect(await events(page)).toEqual([
    ["onOpenPlanPanel", target],
    ["onOpenPlanPanel", target],
  ]);
  await update(page, { plan: { ...plan, items: [ask] } });
  await expect(main).toHaveAccessibleName(/Awaiting input/);
  await main.click();
  expect((await events(page)).at(-1)?.[1]).toMatchObject({ itemId: "a" });
});
test("pausing dispatch does not stop work, cancel or advance the plan locally", async ({ page }) => {
  await mount(page, "PlanDockTray", { plan, acting: true }, ["onPause", "onResume", "onOpenPlanPanel"]);
  const pause = button(page, "Pause dispatch");
  await expect(pause).toBeDisabled();
  await expect(button(page, "Show details")).toBeEnabled();
  await update(page, { acting: false });
  await pause.click();
  await expect(pause).toBeEnabled();
  await update(page, { plan: { ...plan, status: "paused", progress: { done: 1, total: 2 } } });
  await expect(pause).toHaveCount(0);
  await update(page, { plan: { ...plan, status: "paused", progress: { done: 2, total: 2 } } });
  await expect(page.locator(".mpdt__total")).toHaveText("2/2");
  await button(page, "Resume dispatch").click();
  expect((await events(page)).map((x) => x.slice(0, 2))).toEqual([
    ["onPause", "csv"],
    ["onResume", "csv"],
  ]);
  for (const status of ["cancelled", "partial_failed", "completed", "draft"]) {
    await update(page, { plan: { ...plan, status } });
    await expect(page.locator("main .mpdt__btn")).toHaveCount(1);
    await expect(
      page
        .getByRole("button", { name: /cancel|stop|dispatch/i, exact: false })
        .filter({ hasText: /^Cancel$|^Stop$/ }),
    ).toHaveCount(0);
  }
});
test("pending request locks the action, failure allows retry and replacing a plan aborts old work", async ({
  page,
}) => {
  await mount(page, "PlanDockTray", { plan });
  await page.evaluate(() =>
    window.update({
      onPause: async (id: string, signal: AbortSignal) => {
        window.calls.push(["pause", id]);
        if (window.calls.length === 1) throw new Error("Offline");
        await new Promise<void>((resolve) =>
          signal.addEventListener("abort", () => {
            window.calls.push(["abort", id]);
            resolve();
          }),
        );
      },
    }),
  );
  const pause = button(page, "Pause dispatch");
  await pause.click();
  await expect(page.getByRole("alert")).toHaveText("Offline");
  await pause.click();
  await expect(pause).toBeDisabled();
  await update(page, { plan: { ...plan, id: "changed" } });
  await expect(pause).toBeEnabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(await events(page)).toEqual([
    ["pause", "csv"],
    ["pause", "csv"],
    ["abort", "csv"],
  ]);
});
test("task popover navigates by keyboard, restores focus, and closes on outside interaction", async ({
  page,
}) => {
  await mount(page, "PlanDockTray", { mode: "tasks", tasks }, ["onPause", "onResume", "onOpen", "onOpenAll"]);
  const trigger = page.locator(".mpdt__trigger");
  const rows = page.locator(".mpdt__main");
  await trigger.press("ArrowUp");
  await expect(rows.last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(button(page, "Pause Build")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(rows.nth(1)).toBeFocused();
  await rows.nth(1).dispatchEvent("keydown", { key: "Escape", isComposing: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await trigger.press("Enter");
  await expect(rows.first()).toBeFocused();
  await button(page, "Resume QA").click();
  await button(page, "Open Refund – needs you").click();
  await button(page, "Open Tasks").click();
  await button(page, "Outside").click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect((await events(page)).map((e) => e.slice(0, 2))).toEqual([
    ["onResume", "two"],
    ["onOpen", "ask"],
    ["onOpenAll"],
  ]);
});
test("controlled open, live completion, long titles and reduced motion at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "PlanDockTray", { mode: "tasks", tasks, open: false, align: "start" }, [
    "onOpenChange",
    "onOpen",
  ]);
  await page.locator(".mpdt__trigger").click();
  expect(await events(page)).toEqual([["onOpenChange", true]]);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await update(page, {
    open: true,
    tasks: [{ ...tasks[0], title: "x".repeat(200), state: "done", done: 4 }],
  });
  await expect(page.getByRole("status")).toContainText("done");
  await expect(page.getByRole("dialog")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await update(page, { tasks: [] });
  await expect(page.locator(".mpdt__empty")).toBeVisible();
});
