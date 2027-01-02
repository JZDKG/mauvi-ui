import { expect, test } from "@playwright/test";
import { events, mount, scrollGap, scrollThenChange, update } from "./helpers";

const checkpoint = {
  phase: "executing",
  callId: "call_12",
  tool: "stripe.refunds.create",
  argsSummary: "Refund $120",
  reason: "Connection lost",
};
const task = { taskId: "order_7", checkpoint };
const callbacks = ["onContinue", "onResolve", "onChanged"];
const running = {
  agent: { name: "Builder", id: "builder" },
  status: "running",
  prompt: "Fix the issue",
  answer: "I can start ",
};
test("safe resume requeues once and never resolves a tool call", async ({ page }) => {
  await mount(page, "InterruptedPanel", { taskId: "safe", checkpoint: { phase: "planned" } }, callbacks);
  await page.evaluate(() => window.setResult("onContinue", true));
  await page.getByText("CLI command").click();
  await expect(page.locator("code")).toHaveText("mauvi task continue safe");
  await page.getByRole("button", { name: "Resume task" }).click();
  await expect(page.getByRole("status")).toContainText("Task requeued");
  expect(await events(page)).toEqual([["onContinue", "safe"], ["onChanged"]]);
});
for (const outcome of ["occurred", "not-run"]) {
  test("executing checkpoints submit only the verified outcome " + outcome, async ({ page }) => {
    await mount(page, "InterruptedPanel", task, callbacks);
    await page.evaluate(() => window.setResult("onResolve", true));
    await expect(page.getByRole("button", { name: "Resume task" })).toHaveCount(0);
    await page.getByText("Review outcome").click();
    await expect(page.getByText("Submit outcome")).toBeDisabled();
    await expect(page.getByRole("radio").first()).toBeFocused();
    await page.getByRole("radio").first().check();
    await page.keyboard.press("Escape");
    await expect(page.getByText("Review outcome")).toBeFocused();
    await page.getByText("Review outcome").click();
    await expect(page.getByRole("radio").first()).not.toBeChecked();
    await page.locator('input[value="' + outcome + '"]').check();
    await page.getByText("CLI command").click();
    await expect(page.locator("code")).toHaveText(
      "mauvi task continue order_7 --resolve-effect call_12 " + outcome,
    );
    expect(await events(page)).toEqual([]);
    await page
      .getByRole("button", {
        name: outcome === "occurred" ? "Record and resume" : "Request approval",
        exact: true,
      })
      .click();
    await expect(page.getByRole("status")).toContainText(outcome === "occurred" ? "requeued" : "approval");
    expect(await events(page)).toEqual([["onResolve", "order_7", "call_12", outcome], ["onChanged"]]);
  });
}
test("missing call ID blocks submission and replacement checkpoint drops stale selection", async ({
  page,
}) => {
  await mount(page, "InterruptedPanel", task, callbacks);
  await page.getByText("Review outcome").click();
  await page.getByRole("radio").last().check();
  await update(page, { checkpoint: { ...checkpoint, callId: "new" } });
  await page.getByText("Review outcome").click();
  await expect(page.getByText("Submit outcome")).toBeDisabled();
  await update(page, { checkpoint: { ...checkpoint, callId: " " } });
  await expect(page.getByText("Review outcome")).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("call ID");
  await expect(page.getByText("Resume task")).toHaveCount(0);
  expect(await events(page)).toEqual([]);
});
test("failed resolve retains the choice and isolates a pending response after task change", async ({
  page,
}) => {
  await mount(page, "InterruptedPanel", task, callbacks);
  await page.evaluate(() => window.setResult("onResolve", { ok: false }));
  await page.getByText("Review outcome").click();
  await page.getByRole("radio").last().check();
  const button = page.getByRole("button", { name: "Request approval" });
  await button.click();
  await expect(page.getByRole("alert")).toContainText("failed");
  await expect(page.getByRole("radio").last()).toBeChecked();
  await page.evaluate(() =>
    window.setResult(
      "onResolve",
      new Promise((resolve) => window.addEventListener("finish", () => resolve(true), { once: true })),
    ),
  );
  await button.evaluate((el: HTMLElement) => {
    el.click();
    el.click();
  });
  await expect(page.getByRole("radio").first()).toBeDisabled();
  await update(page, { taskId: "order_8" });
  await page.evaluate(() => window.dispatchEvent(new Event("finish")));
  await expect(page.getByText("Review outcome")).toBeVisible();
  expect(await events(page)).toEqual(Array(2).fill(["onResolve", "order_7", "call_12", "not-run"]));
});
test("permissions handle arrows and Escape before stopping, chat disables changes", async ({ page }) => {
  await mount(page, "RunControls", running, ["onStop", "onModeChange", "onPermissionChange"]);
  const button = page.getByRole("button", { name: /Permissions/ });
  await button.click();
  await page.keyboard.press("End");
  await expect(page.getByRole("menuitemradio").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  expect(await events(page)).toEqual([]);
  await button.click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(button).toContainText("Full access");
  await page.getByRole("radio", { name: "Act" }).press("ArrowLeft");
  await expect(button).toBeDisabled();
  await page.getByRole("textbox").press("Escape");
  expect(await events(page)).toEqual([["onPermissionChange", "full"], ["onModeChange", "chat"], ["onStop"]]);
});
test("Enter steers, Alt Enter queues, failed sends preserve the draft, and a new run clears it", async ({
  page,
}) => {
  await mount(page, "RunControls", { ...running, queue: [{ id: "q", text: "Report" }] }, [
    "onQueue",
    "onSteer",
    "onSend",
    "onUnqueue",
  ]);
  const field = page.getByRole("textbox");
  await field.fill("Summarize");
  await field.press("Alt+Enter");
  await page.getByRole("button", { name: /Remove/ }).click();
  await field.fill("Use TypeScript");
  await field.press("Enter");
  await update(page, { status: "done", took: 65 });
  await expect(page.getByText("Done in 1:05")).toBeVisible();
  await page.evaluate(() => window.setResult("onSend", false));
  await field.fill("Review");
  await field.press("Shift+Enter");
  await field.press("Enter");
  await expect(field).toHaveValue("Review\n");
  await update(page, { runId: "next" });
  await expect(field).toHaveValue("");
  expect(await events(page)).toEqual([
    ["onQueue", "Summarize"],
    ["onUnqueue", "q"],
    ["onSteer", "Use TypeScript"],
    ["onSend", "Review"],
  ]);
});
test("production demo switches between run controls and isolated recovery scenarios", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4173/?lang=zh#components/interrupted-panel");
  const mode = page.getByLabel("演示场景");
  await expect(page.locator(".mir-field")).toBeVisible();
  await mode.selectOption("missing");
  await expect(page.getByRole("alert")).toContainText("调用 ID");
  await mode.selectOption("retry");
  await page.getByText("核对结果", { exact: true }).click();
  await page.getByRole("radio").last().check();
  await page.getByRole("button", { name: "重新请求审批" }).click();
  await expect(page.getByRole("alert")).toContainText("提交失败");
  await page.getByRole("button", { name: "重新请求审批" }).click();
  await expect(page.locator(".mir-success")).toContainText("重新进入审批");
  await mode.selectOption("safe");
  await page.getByRole("button", { name: "继续任务" }).click();
  await expect(page.locator(".mir-success")).toContainText("重新排队");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
test("text that renders before the scroll event respects where the user scrolled", async ({ page }) => {
  const answer = "word ".repeat(1500);
  await mount(page, "RunControls", { ...running, answer });
  const log = page.getByRole("region", { name: "Conversation" });
  await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBeGreaterThan(300);
  await expect.poll(() => scrollGap(log)).toBeLessThanOrEqual(1);
  await scrollThenChange(log, 5, { answer: answer + "more ".repeat(200) });
  expect(await log.evaluate((el) => el.scrollTop)).toBe(5);
  await scrollThenChange(log, 1e6, { answer: answer + "more ".repeat(400) });
  expect(await scrollGap(log)).toBeLessThanOrEqual(1);
});
