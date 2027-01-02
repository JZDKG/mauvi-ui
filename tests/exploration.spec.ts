import { test, expect } from "@playwright/test";
import { events, mount, update } from "./helpers";
const at = (n: number) => new Date(1700000000000 + 1000 * n).toISOString();
const progress = { phase: "writing", written: 1, total: 3, pausedMs: 4000 };
const run = { id: "r", threadId: "a", status: "running", progress, createdAt: at(0), updatedAt: at(12) };
const step = {
  id: "read",
  tool: "read_file",
  path: "src/main.ts",
  status: "succeeded",
  summary: "export default main",
  finding: { quote: "main", rationale: "Entry point" },
};
const exploration = { runId: "r", steps: [step] };
test("freeze on waiting, resume after accumulated pauses and stop at outcome", async ({ page }) => {
  await page.clock.setFixedTime(new Date(at(16)));
  await mount(page, "PlanExploration", { exploration, run: { ...run, status: "queued" } });
  const timer = page.getByRole("timer");
  await expect(page.getByRole("status")).toHaveText("Queued");
  await expect(timer).toHaveText("12s");
  await update(page, { run: { ...run, status: "waiting_user" } });
  await page.clock.setFixedTime(new Date(at(40)));
  await expect(timer).toHaveText("8s");
  await expect(page.getByRole("status")).toHaveText("Waiting for your answer");
  await update(page, { run: { ...run, updatedAt: at(38), progress: { ...progress, pausedMs: 30000 } } });
  await expect(timer).toHaveText("10s");
  await update(page, { exploration: { ...exploration, elapsedMs: 11000, outcome: "completed" } });
  await expect(timer).toHaveCount(0);
  await expect(page.locator(".mpe-head")).toContainText("11s");
  await expect(page.locator(".mpe-head")).toHaveAttribute("aria-expanded", "false");
});
test("standalone activity threshold excludes the checking phase", async ({ page }) => {
  await page.clock.setFixedTime(new Date(at(27)));
  await mount(page, "PlanRunStatusBar", { run, locale: "zh" });
  await expect(page.getByRole("status")).toContainText("等待模型响应");
  await update(page, { run: { ...run, progress: { ...progress, phase: "checking" } } });
  await expect(page.getByRole("status")).toHaveText("正在检查草稿 · 1/3");
  await update(page, { run: { ...run, status: "completed" } });
  await expect(page.locator(".mpe")).toHaveCount(0);
});
test("deduplicate receipts and steps, isolate threads and runs", async ({ page }) => {
  const answer = {
    id: "q",
    status: "answered",
    runId: "r",
    entries: [
      { prompt: "Format", answer: "CSV" },
      { prompt: "Name", skipped: true },
    ],
  };
  await mount(page, "PlanExploration", {
    run,
    exploration: {
      ...exploration,
      steps: [{ ...step, path: "stale" }, step],
      questions: [
        answer,
        answer,
        { ...answer, id: "x", runId: "old" },
        { ...answer, id: "y", threadId: "other" },
      ],
    },
  });
  await expect(page.locator("dd")).toHaveText(["CSV", "Skipped"]);
  await expect(page.locator("details")).toHaveCount(1);
  await page.locator("summary").click();
  await page.locator(".mrs-summary").click();
  await update(page, { exploration: { ...exploration, steps: [{ ...step, summary: "Updated" }] } });
  await expect(page.locator("pre")).toHaveText("Updated");
  await expect(page.locator(".mrs-summary")).toHaveAttribute("aria-expanded", "true");
  await update(page, {
    run: { ...run, status: "failed", error: "old error" },
    exploration: { ...exploration, runId: "next", outcome: "cancelled" },
  });
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("details[open]")).toHaveCount(0);
  await expect(page.locator(".mpe-head")).toHaveText("Planning stopped");
});
test("failed run offers a scoped retry even without history", async ({ page }) => {
  await mount(
    page,
    "PlanExploration",
    { run: { ...run, status: "failed", error: "Offline" }, exploration: { runId: "r", steps: [] } },
    ["onRetry"],
  );
  await page.evaluate(() => window.setResult("onRetry", false));
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("alert")).toHaveText(["Offline", "Retry failed. Try again."]);
  expect(await events(page)).toEqual([["onRetry", "r"]]);
});
test("source disclosure, keyboard, unsafe link fallback and completion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(
    page,
    "PlanExploration",
    {
      steps: [
        {
          kind: "search",
          label: "Searched",
          sources: [{ label: "Docs", href: "https://example.org" }],
          moreSources: [{ label: "Plain", href: "javascript:alert()" }],
        },
      ],
      stepMs: 300,
    },
    ["onDone"],
  );
  await page.locator(".mpe-more").press("Enter");
  await expect(page.getByText("Plain")).toBeVisible();
  await expect(page.getByRole("link")).toHaveCount(1);
  await page.locator(".mpe-more").press("Space");
  await expect(page.getByText("Plain")).toHaveCount(0);
  await expect(page.locator(".mpe-check path")).toHaveCSS("stroke-dashoffset", "0px");
  expect(await events(page)).toEqual([["onDone", 0]]);
  await page.locator(".mpe-head").press("Enter");
  await expect(page.locator(".mpe-head")).toHaveAttribute("aria-expanded", "false");
});
test("controlled disclosure and long paths on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await mount(
    page,
    "PlanExploration",
    { run, open: true, exploration: { runId: "r", steps: [{ ...step, path: "a".repeat(300) }] } },
    ["onOpenChange"],
  );
  await page.locator(".mpe-head").click();
  expect(await events(page)).toEqual([["onOpenChange", false]]);
  await expect(page.locator(".mpe-head")).toHaveAttribute("aria-expanded", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await update(page, { open: false });
  await expect(page.getByRole("list")).toHaveCount(0);
});

test("playback folds after completion and repeats only until interaction", async ({ page }) => {
  await page.clock.install({ time: new Date(at(0)) });
  await page.clock.pauseAt(new Date(at(30)));
  await mount(
    page,
    "PlanExploration",
    {
      steps: [{ kind: "step", label: "Read" }],
      stepMs: 1000,
      loop: true,
      collapseOnDone: true,
    },
    ["onDone"],
  );
  const header = page.locator(".mpe-head");
  await page.clock.runFor(1000);
  await expect(header).toHaveAttribute("aria-expanded", "false");
  expect(await events(page)).toEqual([["onDone", 1]]);
  await page.clock.runFor(4000);
  await expect(header).toHaveAttribute("aria-expanded", "true");
  await header.press("Enter");
  await page.clock.runFor(5000);
  await expect(header).toHaveText("Worked for 1s");
  expect(await events(page)).toEqual([
    ["onDone", 1],
    ["onDone", 1],
  ]);
});
test("retains the scroll position while the user reads an earlier file", async ({ page }) => {
  const steps = Array.from({ length: 18 }, (_, i) => ({ ...step, id: String(i), path: i + ".ts" }));
  await mount(page, "PlanExploration", { run, exploration: { ...exploration, steps }, maxHeight: 110 });
  const list = page.locator(".mpe-list");
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  await list.evaluate((el) => {
    el.scrollTop = 20;
  });
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(20);
  await update(page, { exploration: { ...exploration, steps: [...steps, step] } });
  expect(await list.evaluate((el) => el.scrollTop)).toBe(20);
});
test("a step that renders before the scroll event respects where the user scrolled", async ({ page }) => {
  const steps = Array.from({ length: 18 }, (_, i) => ({ ...step, id: String(i), path: i + ".ts" }));
  await mount(page, "PlanExploration", { run, exploration: { ...exploration, steps }, maxHeight: 110 });
  const list = page.locator(".mpe-list");
  const gap = () => list.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
  await expect.poll(gap).toBeLessThanOrEqual(1);
  // Scroll events are dispatched a frame late. Hold them back so the step always renders first.
  const scrollThenAdd = (top: number, count: number) => {
    const added = Array.from({ length: count }, (_, i) => ({ ...step, id: "new" + i }));
    return list.evaluate(
      async (el, [top, props]) => {
        const hold = (e: Event) => e.stopImmediatePropagation();
        const before = el.childElementCount;
        window.addEventListener("scroll", hold, true);
        el.scrollTop = top;
        window.update(props);
        while (el.childElementCount === before) await new Promise((resolve) => setTimeout(resolve));
        for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
        window.removeEventListener("scroll", hold, true);
        el.dispatchEvent(new Event("scroll"));
      },
      [top, { exploration: { ...exploration, steps: [...steps, ...added] } }] as const,
    );
  };
  await scrollThenAdd(20, 1);
  expect(await list.evaluate((el) => el.scrollTop)).toBe(20);
  // Still short of the end, although past where it was before these steps arrived.
  const more = steps.map((s) => ({ ...s, id: "more" + s.id }));
  await update(page, { exploration: { ...exploration, steps: [...steps, ...more] } });
  expect(await list.evaluate((el) => el.scrollTop)).toBe(20);
  await scrollThenAdd(1600, 20);
  expect(await list.evaluate((el) => el.scrollTop)).toBe(1600);
  await scrollThenAdd(1e6, 21);
  expect(await gap()).toBeLessThanOrEqual(1);
  // Dropping steps clamps scrollTop, which is not the user scrolling away.
  await update(page, { exploration: { ...exploration, steps: steps.slice(0, 9) } });
  expect(await gap()).toBeLessThanOrEqual(1);
  await update(page, { exploration: { ...exploration, steps } });
  expect(await gap()).toBeLessThanOrEqual(1);
});
