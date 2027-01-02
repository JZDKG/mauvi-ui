import { expect, test } from "@playwright/test";
import { mount, update } from "./helpers";

function revision(n = 1) {
  const contentId = "v" + n;
  return {
    route: { kind: "independent_ticket", threadId: "t", ticketId: "task", assignmentId: "a", internal: 1 },
    assignmentId: "a", executorId: "cli", version: { contentId, label: contentId }, model: "large",
    executors: ["cli", "other"].map(id => ({ id, label: id, available: true, enabled: true })),
    options: [{ subject: "CI", target: {
      kind: "command", sourceAssignmentId: "a", verificationId: "check", contentId, privateField: 2,
    } }],
    files: [{ path: "test.ts", lines: [
      { type: "del", oldNo: 3, text: "a" }, { type: "add", newNo: n, text: "b" },
    ] }],
  };
}

test("late acknowledgment cannot clear a draft after a version change", async ({ page }) => {
  await mount(page, "EvidenceFeedback", { title: "Review", snapshot: revision() }, ["onSubmit"]);
  const button = (name: string) => page.getByRole("button", { name });
  await expect(button("Annotate line 3")).toHaveCount(0);
  await button("Annotate line 1").click();
  const editor = page.getByRole("textbox");
  await editor.fill("Keep the check");
  await page.getByLabel("Executor").selectOption("other");
  await editor.focus();
  await editor.press("Home");
  await editor.press("Shift+End");
  await page.evaluate(() => window.respond("onSubmit", "waits"));
  await button("Request rework").click();
  await update(page, { snapshot: revision(2) });
  expect(await page.evaluate(() => (window.calls[0][2] as AbortSignal).aborted)).toBe(true);
  await page.evaluate(() => window.settle(true));
  await expect(editor).toHaveValue("Keep the check");
  await expect(button("Request rework")).toBeDisabled();
  await button("Review latest").click();
  await expect(button("Confirm target")).toBeDisabled();
  await page.getByLabel("Location 1").selectOption({ label: "test.ts:2" });
  await button("Confirm target").click();
  await expect(editor).toBeFocused();
  expect(await editor.evaluate((el: HTMLTextAreaElement) => [el.selectionStart, el.selectionEnd])).toEqual([0, 14]);
  await page.evaluate(() => window.respond("onSubmit", "yes"));
  await editor.press("Control+Enter");
  await expect(page.getByText("Submitted")).toBeVisible();
  const [first, next] = await page.evaluate(() => window.calls.map((c) => c[1] as import("../src/index").EvidenceRequest));
  expect(next.body.requestId).not.toEqual(first.body.requestId);
  expect(next.route).not.toHaveProperty("internal");
  expect(next.body.feedbackTarget).not.toHaveProperty("privateField");
  expect(next.body).not.toHaveProperty("model");
  expect(next.body).toMatchObject({
    executorId: "other", versionContentId: "v2", feedbackTarget: { contentId: "v2" },
    findings: [{ file: "test.ts", line: 2, body: "Keep the check", versionContentId: "v2" }],
  });
});

test("ambiguous receipts lock feedback, unchanged retries reuse the request id", async ({ page }) => {
  const s = revision();
  await mount(page, "EvidenceFeedback", {
    title: "Review", snapshot: { ...s, options: [...s.options, ...s.options] },
  }, ["onSubmit"]);
  const start = page.getByText("Give feedback");
  await expect(start).toBeDisabled();
  await update(page, { snapshot: s });
  await start.click();
  const editor = page.getByRole("textbox");
  await editor.fill("x".repeat(2001));
  const send = page.getByText("Request rework");
  await expect(send).toBeDisabled();
  await editor.fill("Please retry");
  await page.evaluate(() => window.respond("onSubmit", "rejects"));
  await send.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await send.click();
  await editor.fill("New request");
  await send.click();
  const ids = await page.evaluate(() => window.calls.map(c => (c[1] as import("../src/index").EvidenceRequest).body.requestId));
  expect(ids[0]).toBe(ids[1]);
  expect(ids[2]).not.toBe(ids[1]);
});

test("reject shortcuts are scoped and Escape restores focus", async ({ page }) => {
  await mount(page, "EvidenceFeedback", { title: "Review", snapshot: revision() }, ["onDecision"]);
  const reject = page.getByRole("button", { name: /Reject/ });
  await reject.press("r");
  await expect(page.getByRole("group")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(reject).toBeFocused();
  await reject.click();
  await page.keyboard.press("2");
  expect(await page.evaluate(() => window.calls.map(c => c.slice(0, 2)))).toEqual([["onDecision", "risky"]]);
});
