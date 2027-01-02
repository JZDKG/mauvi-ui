import { expect, test, type Page } from "@playwright/test";
import { events, mount, update } from "./helpers";

const request = {
  title: "Build workspace",
  risk: "medium",
  requestId: "build-1",
  timeoutSec: 0,
  allowSessionGrant: true,
  editableFields: [
    { key: "command", label: "Command", value: "npm run build", multiline: true },
    { key: "__proto__", label: "Folder", value: "web" },
  ],
};
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const demo = "http://127.0.0.1:4173/?lang=zh#components/approval-card";
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("edited approvals clear session scope, preserve failed drafts and include every field only once", async ({
  page,
}) => {
  await mount(page, "ApprovalCard", request, ["onDecision", "onDecide"]);
  await page.getByRole("checkbox").check();
  await button(page, "Edit").click();
  const input = page.getByLabel("Command");
  await input.fill("npm run build:lib");
  await input.press("Control+Enter");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  expect(await events(page)).toEqual([]);
  await page.evaluate(() => window.setResult("onDecision", false));
  await button(page, "Approve edits").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(input).toHaveValue("npm run build:lib");
  await page.evaluate(() => window.setResult("onDecision", true));
  await button(page, "Approve edits").click();
  await expect(page.locator(".mui-ac-resolved")).toContainText("Approved");
  const result = [
    "onDecision",
    {
      decision: "approve",
      scope: "once",
      editedArgs: { command: "npm run build:lib", ["__proto__"]: "web" },
    },
  ];
  // JSON preserves own keys that Playwright omits during object deserialization.
  expect(JSON.parse(await page.evaluate(() => JSON.stringify(window.calls)))).toEqual([result, result]);
});

test("reset restores the original arguments without restoring an earlier grant", async ({ page }) => {
  await mount(page, "ApprovalCard", request, ["onDecision"]);
  await page.getByRole("checkbox").check();
  await button(page, "Edit").click();
  await page.getByLabel("Command").fill("npm test");
  await button(page, "Reset").click();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.locator("pre").first()).toHaveText("npm run build");
  await page.getByRole("checkbox").check();
  await button(page, "Approve").click();
  await update(page, { requestId: "build-2" });
  await page.getByRole("checkbox").check();
  await page.getByRole("checkbox").press("Escape");
  expect(await events(page)).toEqual([
    ["onDecision", { decision: "approve", scope: "session" }],
    ["onDecision", { decision: "deny", reason: "user" }],
  ]);
});

test("one in-flight decision blocks conflicting clicks and a late result cannot affect another request", async ({
  page,
}) => {
  await mount(page, "ApprovalCard", request, ["onDecision"]);
  await page.evaluate(() => {
    window.setResult(
      "onDecision",
      new Promise((resolve) => {
        window.addEventListener("settled", () => resolve(true), { once: true });
      }),
    );
    const approve = document.querySelector<HTMLButtonElement>(".mui-ac-approve")!;
    approve.click();
    approve.click();
    document.querySelector<HTMLButtonElement>(".mui-ac-deny")!.click();
  });
  await expect(page.locator(".mui-ac-spinner")).toBeVisible();
  await update(page, { requestId: "build-2", title: "New task" });
  await page.evaluate(() => window.dispatchEvent(new Event("settled")));
  await expect(button(page, "Approve once")).toBeEnabled();
  expect(await events(page)).toEqual([["onDecision", { decision: "approve", scope: "once" }]]);
});

test("an absolute expiry overrides focus, a policy denial from recheck closes the card", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await mount(page, "ApprovalCard", { ...request, expiresAt: "2026-01-01T00:01:00Z" }, [
    "onDecision",
    "onRecheck",
    "onExpire",
  ]);
  await button(page, "Approve once").focus();
  await page.clock.fastForward(61000);
  await expect(button(page, "Approve once")).toHaveCount(0);
  await button(page, "Recheck").press("Escape");
  await page.evaluate(() => window.setResult("onRecheck", { status: "denied", reason: "Policy changed" }));
  await button(page, "Recheck").click();
  await expect(page.getByText("Policy changed")).toBeVisible();
  expect(await events(page)).toEqual([["onExpire"], ["onRecheck"]]);
});

test("server expiry never reuses old edited arguments after recheck", async ({ page }) => {
  await mount(page, "ApprovalCard", request, ["onDecision", "onRecheck"]);
  await button(page, "Edit").click();
  await page.getByLabel("Command").fill("npm test");
  await page.evaluate(() => window.setResult("onDecision", { status: "expired" }));
  await button(page, "Approve edits").click();
  const check = button(page, "Recheck");
  await page.evaluate(() => window.setResult("onRecheck", false));
  await check.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(check).toBeEnabled();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await update(page, { requestId: "build-2" });
  await expect(page.locator("pre").first()).toHaveText("npm run build");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
});

test("countdown pauses for focus and sends a single timeout denial", async ({ page }) => {
  await page.clock.install();
  await mount(page, "ApprovalCard", { ...request, expiresIn: 8 }, ["onExpire", "onDecision"]);
  await page.evaluate(() => window.setResult("onDecision", true));
  await page.getByRole("checkbox").focus();
  await page.clock.fastForward(12000);
  expect(await events(page)).toEqual([]);
  await page.mouse.move(1, 1);
  await page.locator("#outside").focus();
  await page.clock.fastForward(10000);
  await expect(page.locator(".mui-ac-resolved")).toContainText("Denied");
  expect(await events(page)).toEqual([["onExpire"], ["onDecision", { decision: "deny", reason: "timeout" }]]);
});

test("manual email approval, replay and keyboard denial", async ({ page }) => {
  await page.goto(demo);
  await page.getByRole("checkbox", { name: "始终允许此操作" }).check();
  await button(page, "批准").press("Control+Enter");
  await expect(page.locator(".mui-ac-resolved")).toContainText("已批准");
  await button(page, "重播").click();
  await expect(page.getByRole("checkbox", { name: "始终允许此操作" })).not.toBeChecked();
  await button(page, "拒绝").press("Escape");
  await expect(page.locator(".mui-ac-resolved")).toContainText("已拒绝");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 820 } });
  test("Chinese command remains usable after failure, expiry, recheck and offline approval", async ({
    page,
  }) => {
    await page.goto(demo);
    const menu = page.locator(".b3-controls select");
    await menu.selectOption("retry");
    await button(page, "编辑").tap();
    await page.getByRole("textbox", { name: "命令", exact: true }).fill("npm test");
    await button(page, "修改并批准").tap();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "命令", exact: true })).toHaveValue("npm test");
    await button(page, "修改并批准").tap();
    await expect(page.locator(".mui-ac-notice")).toContainText("修改后的内容");
    await menu.selectOption("expired");
    await button(page, "重新检查").tap();
    await expect(button(page, "批准一次")).toBeEnabled();
    await page.locator(".mui-ac-tech summary").tap();
    await expect(page.locator(".mui-ac-tech code")).toContainText("ap_18c9_2");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await menu.selectOption("offline");
    await button(page, "批准一次").tap();
    await expect(page.locator(".mui-ac-notice")).toContainText("重新排队");
  });
});
