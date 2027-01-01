import { expect, test } from "@playwright/test";
import { fixture, mount, update } from "./helpers";

const data = {
  steps: ["Search", "Read", "Write", "Test"].map((kind, i) => ({
    id: String(i), label: "Step " + i, kind, durationMs: 1500, modelId: i < 2 ? "a" : "b",
  })),
  models: [
    { id: "a", name: "Alpha", role: "Reading", effort: "medium", note: "Long documents" },
    { id: "b", name: "Beta", role: "Testing", effort: "max", note: "Runs tests" },
  ],
  sources: [{ id: "docs", name: "Docs", detail: "API" }],
  sourceCount: 3,
};

test("reasoning highlights matching rows, moves focus in two dimensions and closes details", async ({ page }) => {
  await mount(page, "ReasoningSummary", data);
  await expect(page.locator(".mrs-total")).toHaveText("6s");
  const kinds = page.locator(".mrs-kind");
  await kinds.first().hover();
  await expect(page.locator(".mrs-seg[data-dim]")).toHaveCount(3);
  await expect(page.locator(".mrs-model[data-dim]")).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(page.locator(".mrs-seg[data-dim]")).toHaveCount(0);
  await kinds.first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(kinds.nth(2)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(kinds.last()).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Tab");
  const models = page.locator(".mrs-model-btn");
  await expect(models.first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".mrs-md-note")).toHaveText("Long documents");
  await page.keyboard.press("End");
  await page.keyboard.press("Space");
  await expect(page.locator(".mrs-md-note")).toHaveText("Runs tests");
  await page.getByRole("button", { name: "Steps" }).click();
  await expect(page.getByRole("list", { name: "Steps" }).getByRole("listitem")).toHaveCount(4);
  await page.getByRole("button", { name: /Searched 3/ }).click();
  await expect(page.getByRole("list", { name: "Steps" })).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Sources" })).toContainText("+2 more");
  await expect(models.last()).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator(".mrs [aria-expanded=true]")).toHaveCount(0);
});

test("disclosure lazily mounts the body, follows complete lines and preserves the user's choice", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => window.mount("ReasoningSummary", { text: " \n " }, []));
  await expect(page.locator(".mrs")).toHaveCount(0);
  const props = { text: "\r\n First\r\nmore\r\n\r\nSecond\r\npartial", streaming: true, evidence: "Excerpt", footer: "Ticket" };
  await update(page, props);
  const button = page.locator(".mrs-summary");
  await expect(page.locator(".mrs-preview")).toHaveText("Second");
  await expect(page.locator(".mrs-body")).toHaveCount(0);
  await button.click();
  await expect(page.locator(".mrs-body")).toContainText("Ticket");
  await expect(page.locator("blockquote")).toHaveText("Excerpt");
  await update(page, { ...props, text: props.text + "\n\nThird\n" });
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mrs-preview")).toHaveText("Third");
  await page.keyboard.press("Escape");
  await update(page, { ...props, streaming: false });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mrs-body")).toBeAttached();
  await expect(page.locator(".mrs-preview")).toHaveText("First");
  await expect(page.locator(".mrs-models")).toHaveCount(0);
});

test("compact streaming keeps the tail visible on a small screen and resets for history", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const props = { text: "long ".repeat(50) + "end", streaming: true, compact: true };
  await mount(page, "ReasoningSummary", props);
  const preview = page.locator(".mrs-preview");
  await expect.poll(() => preview.evaluate(e => e.scrollLeft)).toBeGreaterThan(0);
  await update(page, { ...props, streaming: false });
  await expect.poll(() => preview.evaluate(e => e.scrollLeft)).toBe(0);
  await update(page, data);
  await expect(page.locator(".mrs-role").first()).toBeHidden();
  await expect(page.locator(".mrs")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
