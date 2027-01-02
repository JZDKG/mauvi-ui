import { test, expect, type Page } from "@playwright/test";
import { mount, update, events } from "./helpers";

const route = { kind: "plan_item", planId: "p", itemId: "i", threadId: "t", ticketId: "k" };
const task = {
  title: "Verify checkout",
  route,
  initialExecutorId: "codex",
  executors: [
    { id: "codex", label: "Codex", available: true, enabled: true },
    { id: "agy", label: "AGY", available: false, enabled: true, reason: "Not installed" },
    { id: "cc", label: "Claude Code", available: true, enabled: true },
  ],
};
const evidence = {
  target: {
    kind: "browser_case",
    sourceAssignmentId: "source",
    verificationId: "run",
    caseId: "checkout",
    contentId: "v1",
    viewport: "390x844",
  },
  summary: "Checkout v1",
  model: "first",
};
const latest = {
  ...evidence,
  target: { ...evidence.target, contentId: "v2" },
  summary: "Checkout v2",
  model: "second",
};
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function open(page: Page, props = {}) {
  await mount(page, "RetryTaskForm", { ...task, ...props }, [
    "onSubmit",
    "onDraftChange",
    "onCancel",
    "onRefresh",
  ]);
  await button(page, "Retry").or(button(page, "Give feedback")).click();
  await expect(page.getByRole("textbox")).toBeFocused();
}
test("inline form preserves the raw draft, menu takes Escape first, cancel restores focus", async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => window.setResult("onSubmit", true));
  const input = page.getByRole("textbox");
  await input.fill("  retry  ");
  const select = page.getByRole("combobox");
  await select.click();
  await expect(page.getByRole("option").nth(1)).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Escape");
  await expect(select).toHaveAttribute("aria-expanded", "false");
  await expect(select).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(select).toContainText("Claude Code");
  await page.keyboard.press("Escape");
  await expect(button(page, "Retry")).toBeFocused();
  await expect(input).toHaveCount(0);
  expect(await events(page)).toContainEqual(["onCancel"]);
  await button(page, "Retry").click();
  await expect(input).toHaveValue("  retry  ");
  await input.press("Control+Enter");
  await expect(page.getByRole("status")).toHaveText("Submitted");
  const calls = await events(page);
  expect(calls).toContainEqual(["onDraftChange", "cc", "  retry  "]);
  expect(calls.at(-1)?.[1]).toEqual({ route, body: { executorId: "cc", feedback: "retry" } });
});
test("unavailable and removed executors never silently switch, optional whitespace is omitted", async ({
  page,
}) => {
  const independent = { kind: "independent_ticket", threadId: "t", ticketId: "a", assignmentId: "b" };
  await open(page, { route: independent, initialExecutorId: "agy", initialFeedback: "   " });
  await expect(button(page, "Confirm retry")).toBeDisabled();
  await expect(page.getByText("Not installed").first()).toBeVisible();
  await update(page, { executors: task.executors.slice(0, 1) });
  await expect(page.getByRole("combobox")).toContainText("AGY CLI");
  await expect(button(page, "Confirm retry")).toBeDisabled();
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Codex" }).click();
  await button(page, "Confirm retry").click();
  expect((await events(page)).at(-1)?.[1]).toEqual({ route: independent, body: { executorId: "codex" } });
});
test("IME, whitespace, length limit, conflict and explicit rebind", async ({ page }) => {
  await open(page, { evidence });
  const input = page.getByRole("textbox"),
    submit = button(page, "Request changes");
  await input.fill("   ");
  await expect(submit).toBeDisabled();
  await input.fill("x".repeat(2001));
  await expect(submit).toBeDisabled();
  await expect(input).toHaveValue("x".repeat(2001));
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.fill("  Keep this draft  ");
  await input.dispatchEvent("keydown", { key: "Enter", ctrlKey: true, isComposing: true });
  await input.dispatchEvent("keydown", { key: "Escape", isComposing: true });
  await expect(input).toBeFocused();
  await page.evaluate(() =>
    window.update({
      onSubmit: () => {
        throw { status: 409 };
      },
    }),
  );
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(input).toBeFocused();
  await button(page, "Refresh evidence").click();
  expect((await events(page)).at(-1)).toEqual(["onRefresh"]);
  await update(page, { evidence: latest });
  await expect(submit).toBeDisabled();
  await button(page, "Use latest").click();
  await expect(input).toHaveValue("  Keep this draft  ");
  await page.evaluate(() => window.update({ onSubmit: (r: unknown) => window.calls.push(["submit", r]) }));
  await submit.click();
  expect((await events(page)).at(-1)?.[1]).toMatchObject({
    body: { model: "second", feedback: "Keep this draft", feedbackTarget: latest.target },
  });
});
test("lost response replays original request, edited stale evidence requires confirmation", async ({
  page,
}) => {
  await open(page, { evidence, initialFeedback: "Try again" });
  await page.evaluate(() =>
    window.update({
      onSubmit: (r: unknown) => {
        window.calls.push(["submit", r]);
        throw Error("Lost");
      },
    }),
  );
  await button(page, "Request changes").click();
  await expect(page.getByText("Lost")).toBeVisible();
  await update(page, { evidence: latest });
  await button(page, "Resend original").click();
  const [a, b] = (await events(page)).map((row) => row[1]);
  expect(a).toMatchObject({
    body: { feedbackTarget: evidence.target, model: "first", requestId: expect.any(String) },
  });
  expect(a).toEqual(b);
  await page.getByRole("textbox").fill("New instructions");
  await expect(button(page, "Request changes")).toBeDisabled();
  await button(page, "Use latest").click();
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Claude Code" }).click();
  await button(page, "Request changes").click();
  const request = (await events(page)).at(-1)?.[1] as { body: { requestId: string } };
  expect(request.body).not.toHaveProperty("model");
  expect(request.body.requestId).not.toBe((a as typeof request).body.requestId);
});
test("double submission is locked and switching tasks aborts late work", async ({ page }) => {
  await open(page, { initialFeedback: "old" });
  await page.evaluate(() => {
    window.update({
      onSubmit: async (_: unknown, s: AbortSignal) => {
        window.calls.push(["start"]);
        await new Promise<void>((resolve) =>
          s.addEventListener("abort", () => {
            window.calls.push(["abort"]);
            resolve();
          }),
        );
      },
    });
  });
  await page.locator("form").evaluate((f) => {
    (f as HTMLFormElement).requestSubmit();
    (f as HTMLFormElement).requestSubmit();
  });
  await expect(button(page, "Cancel")).toBeDisabled();
  await update(page, { route: { ...route, itemId: "other" }, initialFeedback: "new" });
  await button(page, "Retry").click();
  await expect(page.getByRole("textbox")).toHaveValue("new");
  expect(await events(page)).toEqual([["start"], ["abort"]]);
});
