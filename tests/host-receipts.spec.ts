import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const request = { title: "Deploy", risk: "high", timeoutSec: 0 };
const permission = { agent: { name: "Coder" }, action: "push to main", now: 0 };
const grants = [
  { id: "a", label: "Read files", grantKey: "fs.read" },
  { id: "b", label: "Run checks", grantKey: "shell:check" },
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("approval without a receipt waits for the host instead of claiming success", async ({ page }) => {
  await mount(page, "ApprovalCard", { ...request, status: "pending" }, ["onDecision", "onUndo"]);
  const approve = page.locator(".mui-ac-approve");
  await approve.click();
  await expect(page.locator(".mui-ac-notice")).toHaveText("Awaiting confirmation…");
  await expect(page.locator(".mui-ac-resolved")).toHaveCount(0);
  await approve.dispatchEvent("click");
  await page.locator(".mui-ac-deny").press("Escape");
  expect(await events(page)).toEqual([["onDecision", { decision: "approve", scope: "once" }]]);

  await update(page, { status: "approved" });
  await expect(page.locator(".mui-ac-resolved")).toContainText("Approved");
  await expect(page.locator(".mui-ac-resolved")).toBeFocused();
  await expect(page.locator(".mui-ac-notice")).toHaveCount(0);
  await expect(page.locator(".mui-ac > [aria-live]")).toHaveText("Approved: Deploy");

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".mui-ac-notice")).toHaveText("Awaiting confirmation…");
  await expect(page.locator(".mui-ac-resolved")).toContainText("Approved");
  // A reopened request starts clean, even under the same id.
  await update(page, { status: "pending" });
  await expect(page.locator(".mui-ac-notice")).toHaveCount(0);
  await approve.click();
  expect((await events(page)).map(([name]) => name)).toEqual(["onDecision", "onUndo", "onDecision"]);
});

test("explicit receipts and settled promises keep their meaning", async ({ page }) => {
  await mount(page, "ApprovalCard", { ...request, requestId: "1" }, ["onDecide"]);
  const approve = page.locator(".mui-ac-approve");
  const answer = (value: unknown) => page.evaluate((v) => window.setResult("onDecide", v), value);
  await answer("rejected");
  await approve.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await answer("unknown");
  await approve.click();
  await expect(page.locator(".mui-ac-notice")).toHaveText("Awaiting confirmation…");
  await update(page, { requestId: "2" });
  await page.evaluate(() => window.setResult("onDecide", Promise.resolve()));
  await approve.click();
  await expect(page.locator(".mui-ac-resolved")).toContainText("Approved");
});

test("a decision awaiting confirmation is never followed by an automatic denial", async ({ page }) => {
  await page.clock.install();
  await mount(page, "ApprovalCard", { title: "Deploy", expiresIn: 5 }, ["onDecision", "onExpire"]);
  await page.locator(".mui-ac-approve").click();
  await expect(page.locator(".mui-ac-notice")).toBeVisible();
  await page.mouse.move(1, 1);
  await page.locator("#outside").focus();
  await page.clock.fastForward(20000);
  expect((await events(page)).map(([name]) => name)).toEqual(["onDecision"]);
});

test("a server deadline still offers a recheck while confirmation is missing", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await mount(page, "ApprovalCard", { title: "Deploy", expiresAt: "2026-01-01T00:02:00Z" }, [
    "onDecision",
    "onRecheck",
  ]);
  await page.locator(".mui-ac-approve").click();
  await expect(page.locator(".mui-ac-notice")).toHaveText("Awaiting confirmation…");
  await page.clock.fastForward(121000);
  await expect(page.locator(".mui-ac-notice")).toHaveText("Approval expired. Recheck before deciding.");
  await page.getByRole("button", { name: "Recheck" }).click();
  expect((await events(page)).map(([name]) => name)).toEqual(["onDecision", "onRecheck"]);
});

test("permission requests stay open until the host confirms", async ({ page }) => {
  await mount(page, "PermissionRequest", { ...permission, decision: null }, ["onDecisionChange"]);
  await page.getByText("Allow once").click();
  await expect(page.getByText("Awaiting confirmation…")).toBeVisible();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").press("Escape");
  await page.getByText("Allow once").dispatchEvent("click");
  expect(await events(page)).toHaveLength(1);
  const decision = { allow: true, scope: "always", at: 0 };
  await update(page, { decision });
  await expect(page.locator(".msc-result")).toContainText("Always allowed");
  await expect(page.getByText("Awaiting confirmation…")).toHaveCount(0);
  await page.getByRole("button", { name: "Revoke" }).click();
  await expect(page.getByText("Awaiting confirmation…")).toBeVisible();
  await expect(page.locator(".msc-result")).toContainText("Always allowed");
  await update(page, { decision: null });
  await expect(page.getByText("Awaiting confirmation…")).toHaveCount(0);
});

test("an unconfirmed revocation keeps the grant visible and can be retried", async ({ page }) => {
  await mount(page, "SessionGrants", { grants, defaultOpen: true }, ["onRevoke", "onChanged"]);
  const row = page.getByRole("listitem").filter({ hasText: "Read files" });
  await row.getByRole("button", { name: /^Revoke/ }).click();
  await row.getByRole("button", { name: /^Confirm/ }).click();
  await expect(row).toContainText("Not confirmed. Access may still be active.");
  await row.getByRole("button", { name: /^Retry/ }).click();
  await expect(row).toContainText("Not confirmed");
  expect(await events(page)).toEqual([["onRevoke", "fs.read"], ["onRevoke", "fs.read"]]);
  await update(page, { grants: [grants[1]] });
  await expect(row).toHaveCount(0);
  await expect(page.locator(".msc-summary")).toBeFocused();
});

test("metro gates stay pending without a receipt", async ({ page }) => {
  const gate = (status: string) => [{ id: "r", name: "Review", stations: [{ id: "g", label: "Deploy", status }] }];
  await mount(page, "AgentMetroMap", { lines: gate("approval") }, ["onApprove"]);
  const button = page.locator(".mui-mm-approve-btn");
  await button.click();
  await expect(page.getByText("Awaiting confirmation…")).toBeVisible();
  await expect(page.locator(".mui-mm-meta")).toContainText("1 pending approval");
  await button.dispatchEvent("click");
  expect(await events(page)).toHaveLength(1);
  await update(page, { lines: gate("done") });
  await expect(button).toHaveCount(0);
});

test("files without an upload handler are added, never reported as uploaded", async ({ page }) => {
  await mount(page, "AttachmentTray", { variant: "dropzone", accept: [".pdf"] }, ["onChange"]);
  const pdf = (name: string) => ({ name, mimeType: "application/pdf", buffer: Buffer.from("ok") });
  await page.locator("input[type=file]").setInputFiles([pdf("contract.pdf")]);
  await expect(page.locator(".mdz__foot")).toContainText("1 file added");
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.locator(".mdz__done")).toHaveCount(0);
  await expect(page.locator(".mdz__live")).toHaveText("contract.pdf added");
  const last = (await events(page)).at(-1)![1] as { status: string; progress: number }[];
  expect(last).toMatchObject([{ status: "ready", progress: 0 }]);
  await page.locator("input[type=file]").setInputFiles([pdf("notes.txt")]);
  await expect(page.locator(".mdz__foot")).toContainText("1 of 2 added");
});

test("composer never invents speech", async ({ page }) => {
  await mount(page, "ChatComposer", { value: "Draft" }, []);
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Voice input" })).toHaveCount(0);
});

test("recording without a transcript leaves the draft and the trace untouched", async ({ page }) => {
  await page.clock.install();
  await mount(page, "ChatComposer", { value: "Draft" }, ["onVoiceInput"]);
  await page.getByRole("button", { name: "Voice input" }).click();
  await page.clock.runFor(5000);
  const heights = await page
    .locator(".mc-wave i")
    .evaluateAll((bars) => bars.map((bar) => (bar as HTMLElement).style.height));
  expect(heights).toEqual(Array(16).fill("2px"));
  await page.getByRole("button", { name: "Use recording" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("Draft");
  expect(await events(page)).toEqual([["onVoiceInput", true], ["onVoiceInput", false]]);
});
