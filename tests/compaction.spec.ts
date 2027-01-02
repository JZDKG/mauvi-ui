import { expect, test } from "@playwright/test";
import { mount, update, events } from "./helpers";

const segments = [
  { id: "system", kind: "system", label: "System", tokens: 3200 },
  { id: "apps", kind: "tools", label: "Tools", tokens: 9000, apps: [{ name: "GitHub" }] },
  { id: "user", kind: "user", label: "Review", tokens: 2200 },
  { id: "log", kind: "tool", label: "Output", tokens: 47000 },
];
const sample = { segments, limit: 80000, threshold: 60000, compactingIds: ["user", "log"] };
const event = { id: "a", trigger: "manual", beforeTokens: 61400, afterTokens: 13400, summary: "First summary" };

test("entry highlights, tooltip pinning and roving focus follow the highlighted entry", async ({ page }) => {
  await mount(page, "ContextCompaction", sample);
  const meter = page.getByRole("meter");
  await expect(meter).toHaveAttribute("aria-valuenow", "61400");
  await expect(page.locator(".mcx-badge")).toHaveText("Near the limit");
  const items = page.locator(".mcx-row");
  await items.nth(1).hover();
  await expect(page.getByRole("tooltip")).toContainText("GitHub");
  await expect(meter.locator("[data-dim]")).toHaveCount(3);
  await items.nth(1).click();
  await page.mouse.move(0, 0);
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.keyboard.press("Home");
  await expect(items.first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(items.nth(1)).toBeFocused();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("End");
  await expect(items.last()).toBeFocused();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(page.locator('[tabindex="0"]')).toHaveCount(1);
});

test("only confirmed segments replace usage, even when a request fails and is retried", async ({ page }) => {
  await mount(page, "ContextCompaction", sample, ["onCompact"]);
  await page.evaluate(() => {
    let reject!: () => void;
    const pending = new Promise((_resolve, fail) => { reject = () => fail(new Error("sensitive details")); });
    window.setResult("onCompact", pending);
    Object.assign(window, { reject });
    const button = document.querySelector<HTMLButtonElement>(".mcx-btn")!;
    button.click();
    button.click();
  });
  const button = page.locator(".mcx-btn");
  await expect(button).toBeDisabled();
  await expect(page.locator(".mcx-row[data-going]")).toHaveCount(2);
  expect(await events(page)).toEqual([["onCompact", segments]]);
  await page.evaluate(() => (window as unknown as { reject(): void }).reject());
  await expect(button).toHaveText("Retry");
  await expect(page.locator(".mcx")).not.toContainText("sensitive details");
  const meter = page.getByRole("meter");
  await expect(meter).toHaveAttribute("aria-valuenow", "61400");
  await page.evaluate(() => window.setResult("onCompact", true));
  await button.click();
  await expect(meter).toHaveAttribute("aria-valuenow", "61400");
  const summary = { id: "combined", kind: "summary", tokens: 1200, label: "Review done", entries: segments.slice(2) };
  const next = [...segments.slice(0, 2), summary];
  await update(page, { segments: next });
  await expect(page.locator(".mcx-ghost")).toHaveCount(2);
  await update(page, { segments: [...next, { id: "later", label: "Next", tokens: 100 }] });
  await expect(meter).toHaveAttribute("aria-valuenow", "13500");
  await expect(page.getByRole("status")).toContainText("49.2K to 1.2K");
  expect(await events(page)).toHaveLength(2);
});

test("history is read-only, keeps its state by ID and omits empty disclosures", async ({ page }) => {
  await mount(page, "ContextCompaction", { ...sample, event }, ["onCompact"]);
  await expect(page.getByRole("meter")).toHaveCount(0);
  const row = page.locator(".mcx-event");
  await row.press("Enter");
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await update(page, { event: { ...event, summary: "Updated" } });
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mcx-details")).toHaveText("Updated");
  await update(page, { event: { ...event, id: "b", trigger: "auto" } });
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await expect(row).toContainText("Auto compaction");
  await row.click();
  await row.press("Escape");
  await expect(row).toHaveAttribute("aria-expanded", "false");
  await update(page, { event: { ...event, summary: "  " } });
  await expect(page.locator(".mcx button")).toHaveCount(0);
  expect(await events(page)).toEqual([]);
});

test("controlled status and reduced motion work with plain ContextUsage segments", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const old = [{ id:"a", label:"Tools", tokens:3200, color:"#c60" }];
  await mount(page, "ContextCompaction", { segments:old, status:"pending" }, ["onCompact"]);
  await expect(page.locator(".mcx-btn")).toBeDisabled();
  await update(page, { status:"noop" });
  await expect(page.locator(".mcx-badge")).toHaveText("No change");
  await update(page, { status:"idle", segments:[{ id:"b", kind:"summary", label:"Result", tokens:355, entries:old }] });
  await expect(page.locator(".mcx-ghost")).toHaveCount(0);
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "355");
});

test.describe("touch", () => {
  test.use({ hasTouch:true, viewport:{width:320,height:800}, contextOptions:{reducedMotion:"reduce"} });
  test("Mauvi history keeps consecutive events independent at narrow widths",async ({page})=>{
    await page.goto("http://127.0.0.1:4173/?lang=zh#components/context-compaction");
    await page.locator(".mcx-controls select").selectOption("2");
    const rows=page.locator("button.mcx-event");
    await expect(rows).toHaveCount(2);
    await rows.first().tap();
    await rows.last().tap();
    await rows.first().tap();
    await expect(rows.first()).toHaveAttribute("aria-expanded","false");
    await expect(rows.last()).toHaveAttribute("aria-expanded","true");
    await expect(page.locator(".mcx-event").last()).toContainText("无需压缩");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
