import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const lines = [{ id: "r", name: "Review", stations: [{ id: "g", label: "Deploy", status: "approval" }] }];

test("metro approvals wait for success, guard repeat clicks and reset when a gate reopens", async ({ page }) => {
  await mount(page, "AgentMetroMap", { lines }, ["onApprove"]);
  const gate = page.locator(".mui-mm-approve-btn");
  const line = page.getByRole("button", { name: /Review 0\/1/ });
  await expect(line).toBeVisible();
  const marker = page.locator(".mui-mm-dot");
  await expect(marker).toHaveCSS("width", "22px");
  await expect(marker).toHaveCSS("height", "22px");
  await page.evaluate(() => window.setResult("onApprove", false));
  await gate.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("status")).toBeEmpty();
  await page.evaluate(() => {
    window.setResult("onApprove", new Promise((_resolve, reject) => {
      window.addEventListener("deny", () => reject(new Error("private")), { once: true });
    }));
  });
  await gate.click();
  await expect(gate).toHaveAttribute("aria-busy", "true");
  await gate.dispatchEvent("click");
  expect(await events(page)).toEqual([["onApprove", "r", "g"], ["onApprove", "r", "g"]]);
  await page.evaluate(() => window.dispatchEvent(new Event("deny")));
  await expect(page.getByRole("alert")).toHaveText("Approval failed. Try again.");
  await page.evaluate(() => window.setResult("onApprove", Promise.resolve(true)));
  await gate.press("Enter");
  await expect(page.getByRole("button", { name: /Review 1\/1/ })).toBeFocused();
  await expect(gate).toHaveCount(0);
  await update(page, { lines: [] });
  await update(page, { lines });
  await expect(gate).toBeEnabled();
});

test("web search restores focus after each animated exit and respects controlled state", async ({ page }) => {
  const queries = [{ id: "q", query: "Research", status: "done", sources: [
    { id: "s", title: "A long article title", domain: "x".repeat(90) + ".example" },
  ] }];
  await page.setViewportSize({ width: 260, height: 650 });
  await mount(page, "WebSearchTrail", { queries }, ["onToggle"]);
  const close = page.locator(".mui-wst-fold-btn");
  const open = page.locator(".mui-wst-summary-bar");
  const sources = page.locator(".mui-wst-sources");
  await expect(sources).toBeVisible();
  expect(await sources.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await close.press("Enter");
  await expect(open).toBeFocused();
  await open.press("Space");
  await expect(close).toBeFocused();
  await update(page, { collapsed: false });
  await close.click();
  await expect(close).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("status")).not.toContainText("Collapsed");
  expect(await events(page)).toEqual([["onToggle", true], ["onToggle", false], ["onToggle", true]]);
});

test("attachment controls reflect host capabilities and cap upload progress", async ({ page }) => {
  const attachments = [
    { id: "e", name: "broken", kind: "file", status: "error" },
    { id: "a", name: "sending", kind: "code", status: "uploading", progress: 132 },
  ];
  await mount(page, "AttachmentTray", { attachments, maxCount: 0 });
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator(".mui-tray-count")).toHaveText("2");
  await expect(page.locator("main button")).toHaveCount(0);
  await mount(page, "AttachmentTray", { attachments, maxCount: 1 }, ["onRemove", "onRetry"]);
  await expect(page.locator(".mui-tray-count")).toHaveText("2/1");
  await page.getByRole("button", { name: "Retry broken" }).click();
  await page.getByRole("button", { name: "Remove sending" }).click();
  expect(await events(page)).toEqual([["onRetry", "e"], ["onRemove", "a"]]);
});

test("effort slider keeps selected IDs across reordering and supports keyboard after pointer input", async ({ page }) => {
  const levels = ["A", "B", "C"].map(id => ({ id, label: id }));
  await mount(page, "EffortSlider", { levels, defaultValue: "C" }, ["onChange"]);
  const slider = page.getByRole("slider");
  await update(page, { levels: [...levels].reverse() });
  await expect(slider).toHaveAttribute("aria-valuetext", "C");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", { name: "B", exact: true }).click();
  await expect(slider).toBeFocused();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "A");
  const track = page.locator(".mui-effort-track");
  await track.click({ position: { x: 3, y: 10 }, button: "right" });
  await expect(slider).toHaveAttribute("aria-valuetext", "A");
  await track.click({ position: { x: 3, y: 10 } });
  await expect(slider).toBeFocused();
  await expect(slider).toHaveAttribute("aria-valuetext", "C");
  await update(page, { levels: [levels[1]], value: "B" });
  await expect(slider).toHaveAttribute("aria-valuemax", "0");
  await slider.press("ArrowRight");
  expect((await events(page)).map(x => x[1])).toEqual(["B", "A", "C"]);
});

test("quota omits invalid limits and expires its countdown", async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T12:00:00Z") });
  const quota = { used: 55, limit: 50, resetsAt: "2030-01-01T12:01:00Z" };
  await mount(page, "ContextUsage", { quota });
  await expect(page.locator(".mui-cu-quota [role=progressbar]")).toHaveAttribute("aria-valuenow", "100");
  const meta = page.locator(".mui-cu-quota-meta");
  await expect(meta).toContainText("resets in");
  await page.clock.fastForward(61000);
  await expect(meta).not.toContainText("resets");
  await update(page, { quota: { ...quota, limit: 0 } });
  await expect(page.locator(".mui-cu-quota")).toHaveCount(0);
});
