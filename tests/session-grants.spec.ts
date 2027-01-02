import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const grants = [
  { id: "a", label: "Workspace files", grantKey: "read:src/**" },
  { id: "b", label: "Checks", grantKey: "shell:npm test" },
];
const request = { agent: { name: "Coder" }, action: "push to main", requestId: "demo" };

test("session grants hide empty or foreign entries and allow read-only controlled disclosure", async ({
  page,
}) => {
  await mount(page, "SessionGrants", { threadId: "one", grants, open: false }, ["onOpenChange"]);
  const summary = page.locator(".msc-summary");
  await summary.click();
  expect(await events(page)).toEqual([["onOpenChange", true]]);
  await expect(summary).toHaveAttribute("aria-expanded", "false");
  await update(page, { open: true, grants: [grants[0], { ...grants[1], threadId: "two" }] });
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("button")).toHaveCount(2); // disclosure and fixture's outside button
  await update(page, { grants: [] });
  await expect(page.locator(".msc")).toHaveCount(0);
});

test("confirm only the selected grant, escape, handle stale polling, allow a new grant of the same key", async ({
  page,
}) => {
  await mount(page, "SessionGrants", { grants }, ["onRevoke", "onChanged"]);
  await page.evaluate(() => window.setResult("onRevoke", true));
  const summary = page.locator(".msc-summary");
  await summary.click();
  const trigger = page.getByRole("button", { name: "Revoke · Checks", exact: true });
  await trigger.click();
  await page.getByText("Cancel").press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await update(page, { grants: [...grants].reverse() });
  expect(await events(page)).toEqual([]);
  await page.getByText("Confirm revoke").click();
  await expect(summary).toBeFocused();
  expect(await events(page)).toEqual([["onRevoke", grants[1].grantKey], ["onChanged"]]);
  await update(page, { grants });
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByText(grants[0].grantKey)).toBeVisible();
  await update(page, { grants: [{ ...grants[1], id: "new" }] });
  await trigger.click();
  await page.getByText("Confirm revoke").click();
  await expect(summary).toHaveCount(0);
});

test("a pending revoke locks all rows, cannot double-submit and cannot mutate a new thread", async ({
  page,
}) => {
  await mount(page, "SessionGrants", { grants, defaultOpen: true, threadId: "one" }, [
    "onRevoke",
    "onChanged",
  ]);
  await page.evaluate(() =>
    window.setResult(
      "onRevoke",
      new Promise((resolve) => window.addEventListener("resolve", () => resolve(true), { once: true })),
    ),
  );
  await page.getByText("Revoke", { exact: true }).first().click();
  await page.getByText("Confirm revoke").evaluate((el: HTMLElement) => {
    el.click();
    el.click();
  });
  await expect(page.getByText("Revoke", { exact: true })).toBeDisabled();
  await expect(page.getByText("Revoking…")).toBeVisible();
  await update(page, { threadId: "two" });
  await page.evaluate(() => window.dispatchEvent(new Event("resolve")));
  await expect(page.getByText("Revoke", { exact: true })).toHaveCount(2);
  expect(await events(page)).toEqual([["onRevoke", grants[0].grantKey]]);
});

test("negative response and network failure preserve access until a successful retry", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mount(
    page,
    "SessionGrants",
    { locale: "zh", grants: [{ ...grants[0], grantKey: "ab".repeat(180) }, grants[1]], defaultOpen: true },
    ["onRevoke", "onChanged"],
  );
  await page.evaluate(() => window.setResult("onRevoke", { ok: true, revoked: false }));
  await page.getByText("撤销", { exact: true }).first().click();
  await page.getByText("确认撤销", { exact: true }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(() =>
    window.setResult("onRevoke", {
      then() {
        throw Error("private info");
      },
    }),
  );
  await page.getByText("重试").click();
  await expect(page.getByRole("alert")).not.toContainText("private info");
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await page.evaluate(() => window.setResult("onRevoke", { ok: true, revoked: true }));
  await page.getByText("重试").click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  expect((await events(page)).map((e) => e[0])).toEqual(["onRevoke", "onRevoke", "onRevoke", "onChanged"]);
});

test("permission request uses host time, expires, reopens and enforces destructive scopes", async ({
  page,
}) => {
  await mount(page, "PermissionRequest", { ...request, now: 0, duration: 2 }, ["onDecisionChange"]);
  await page.evaluate(() => window.setResult("onDecisionChange", true));
  await page.getByRole("radio", { name: "Just once" }).press("ArrowRight");
  await page.getByText("Allow for 2 min").click();
  expect(await events(page)).toEqual([
    ["onDecisionChange", { allow: true, scope: "timed", at: 0, until: 120000 }],
  ]);
  await update(page, { now: 119999 });
  await expect(page.getByRole("status")).toContainText("1 min left");
  await update(page, { now: 120000 });
  await page.getByRole("button", { name: "Ask again" }).click();
  await update(page, { risk: "destructive", scope: "always", scopes: ["always"], requestId: "next" });
  await expect(page.getByText("Always", { exact: true })).toHaveCount(0);
  await page.getByText("Allow once").click();
  expect((await events(page)).at(-1)).toEqual([
    "onDecisionChange",
    { allow: true, scope: "once", at: 120000 },
  ]);
});

test("local shortcuts and reduced motion do not authorize on their own", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "PermissionRequest", request, ["onDecisionChange"]);
  await page.evaluate(() => window.setResult("onDecisionChange", true));
  await page.locator("#outside").press("Enter");
  expect(await events(page)).toEqual([]);
  await page.getByRole("radio", { name: "Always" }).press("Escape");
  await expect(page.getByRole("status")).toContainText("Denied");
  expect(await page.locator(".msc").evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
});

test("production library switches from the reference to both Mauvi scenarios", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4173/?lang=zh#components/session-grants");
  await expect(page.getByRole("dialog")).toContainText("推送到 main");
  const mode = page.getByLabel("演示场景");
  await mode.selectOption("sales");
  await page.getByText("另有 37 项").click();
  await expect(page.locator(".msc-item")).toHaveCount(40);
  await mode.selectOption("refund");
  await expect(page.getByRole("radio")).toHaveCount(2);
  await mode.selectOption("retry");
  await page.getByText("撤销", { exact: true }).first().click();
  await page.getByText("确认撤销", { exact: true }).click();
  await page.getByText("重试", { exact: true }).click();
  await expect(page.locator(".msc-result")).toHaveCount(2);
  await mode.selectOption("session");
  await expect(page.locator(".msc-result")).toHaveCount(3);
});
