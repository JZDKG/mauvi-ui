import { expect, test } from "@playwright/test";
import { mount, update } from "./helpers";

test.use({ viewport: { width: 320, height: 800 }, hasTouch: true, contextOptions: { reducedMotion: "reduce" } });

test("short trace spans keep their scale while the full track opens details", async ({ page }) => {
  const spans = [
    { id: "fast", type: "tool", label: "Fast", startMs: 0, durationMs: 1 },
    { id: "slow", type: "tool", label: "Slow", startMs: 1, durationMs: 10000 },
  ];
  await mount(page, "TraceWaterfall", { spans });
  const track = page.getByRole("button", { name: /Fast/ });
  await expect(track.locator(".mui-tw-bar")).toHaveCSS("width", "4px");
  await track.tap({ position: { x: 30, y: 12 } });
  await expect(page.getByRole("tooltip")).toContainText("Fast");
  await track.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("health history scrolls inside the card and the last button keeps its tooltip in view", async ({ page }) => {
  const runs = Array.from({ length: 24 }, (_, i) => ({ label: "Run " + i, status: "success" }));
  await mount(page, "AgentHealthCard", { runs });
  const strip = page.locator(".mui-ahc-bars");
  expect(await strip.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  const last = strip.getByRole("button").last();
  await last.tap();
  await expect(last).toBeInViewport({ ratio: 0.95 });
  await expect(page.getByRole("tooltip")).toContainText("Run 23");
  await expect(page.getByRole("tooltip")).toBeInViewport({ ratio: 0.95 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("long conflict lists fold independently without hiding task actions", async ({ page }) => {
  const item = { id: "review", title: "Review changes", status: "review", conflictFiles: ["a", "b", "c"] };
  await mount(page, "PlanWorkbench", { items: [item] }, ["onMerge"]);
  const summary = page.locator(".mui-pw-conflicts summary");
  const files = page.locator(".mui-pw-files");
  await expect(files).toBeHidden();
  await expect(page.locator(".mui-pw-btn.primary")).toBeVisible();
  await summary.press("Enter");
  await expect(files).toBeVisible();
  await update(page, { items: [{ ...item, title: "Updated" }] });
  await expect(files).toBeVisible();
  await summary.press("Space");
  await expect(files).toBeHidden();
  await expect(summary).toBeFocused();
});
