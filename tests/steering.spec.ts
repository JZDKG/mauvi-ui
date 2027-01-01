import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const props = {
  targetId: "thread/issue/a", title: "Migrate users table", model: "Opus 5.5",
  elapsedMs: 126000, status: "running",
  steps: [{ id: "schema", title: "Read schema", status: "active", elapsedMs: 500 }],
};

test("keyboard steering ignores composition, preserves lines, and separates immediate actions", async ({ page }) => {
  await mount(page, "AgentSteering", props, ["onQueue", "onInterrupt"]);
  await page.evaluate(() => {
    window.setResult("onQueue", "accepted");
    window.setResult("onInterrupt", "accepted");
  });
  const area = page.getByRole("textbox");
  await page.locator(".mst-field").click({ position: { x: 4, y: 5 } });
  await expect(area).toBeFocused();
  await area.fill("用中文");
  await area.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await area.dispatchEvent("keydown", { key: "Enter", repeat: true });
  await area.press("Shift+Enter");
  await area.press("a");
  await expect(area).toHaveValue("用中文\na");
  expect(await events(page)).toEqual([]);
  await area.press("Escape");
  await expect(area).toBeFocused();
  await expect(area).toHaveValue("");
  for (const key of ["Enter", "Control+Enter", "Meta+Enter"]) {
    await area.fill("  text  ");
    await area.press(key);
    await expect(area).toHaveValue("");
  }
  const calls = await events(page);
  expect(calls.map(([name]) => name)).toEqual(["onQueue", "onInterrupt", "onInterrupt"]);
  for (const [name, req] of calls) {
    expect(req).toMatchObject({ targetId: props.targetId, text: "text", mode: name === "onQueue" ? "next" : "now", idempotencyKey: expect.any(String) });
  }
});

test("assignment changes preserve a read-only draft until restored or explicitly discarded", async ({ page }) => {
  await mount(page, "AgentSteering", props, ["onQueue"]);
  const area = page.getByRole("textbox");
  await area.fill("original");
  await area.press("Control+Enter");
  await expect(page.getByText("interrupt now")).toHaveCount(0);
  await update(page, { targetId: null });
  await expect(area).not.toBeEditable();
  await update(page, { targetId: "thread/issue/b" });
  await area.press("Enter");
  await area.press("Escape");
  await expect(area).toHaveValue("original");
  expect(await events(page)).toEqual([]);
  await update(page, { targetId: props.targetId });
  await expect(area).toBeEditable();
  await update(page, { targetId: "thread/issue/b" });
  await page.getByRole("button", { name: "Discard draft" }).click();
  await expect(area).toHaveValue("");
  await expect(area).toBeFocused();
  await area.fill("new");
  await area.press("Enter");
  expect((await events(page))[0][1]).toMatchObject({ targetId: "thread/issue/b", text: "new" });
});

test("unconfirmed delivery locks the original request, with no repeat submission or silent retargeting", async ({ page }) => {
  await mount(page, "AgentSteering", { ...props, showReceipt: true }, ["onQueue", "onRecover"]);
  const area = page.getByRole("textbox");
  await page.evaluate(() => {
    window.setResult("onQueue", new Promise(resolve => {
      window.addEventListener("settle", () => resolve("unknown"), { once: true });
    }));
    window.setResult("onRecover", "rejected");
  });
  await area.fill("staging only");
  await area.press("Enter");
  await area.press("Enter");
  await expect(page.locator(".mst-wait")).toBeVisible();
  await expect(area).not.toBeEditable();
  await update(page, { targetId: "other" });
  await page.evaluate(() => window.dispatchEvent(new Event("settle")));
  const check = page.getByRole("button", { name: "Check receipt" });
  await check.click();
  await expect(check).toBeVisible();
  await expect(area).not.toBeEditable();
  await expect(area).toHaveValue("staging only");
  await page.evaluate(() => window.setResult("onRecover", "accepted"));
  await check.click();
  const calls = await events(page);
  expect(calls).toEqual([["onQueue", calls[0][1]], ["onRecover", calls[0][1]], ["onRecover", calls[0][1]]]);
  expect(calls[0][1]).toMatchObject({ targetId: props.targetId });
  await expect(area).toBeEditable();
  await expect(page.getByText("Accepted, awaiting pickup")).toHaveCount(0);
  await area.fill("on other target");
  await expect(area).toHaveValue("on other target");
});

test("a rejection allows editing, acceptance is separate from pickup", async ({ page }) => {
  await mount(page, "AgentSteering", { ...props, showReceipt: true }, ["onQueue"]);
  await page.evaluate(() => window.setResult("onQueue", "rejected"));
  const area = page.getByRole("textbox");
  await area.fill("wrong");
  await area.press("Enter");
  await expect(area).toBeEditable();
  await expect(area).toHaveValue("wrong");
  await expect(page.getByText(/Request rejected/)).toBeVisible();
  await page.evaluate(() => window.setResult("onQueue", "accepted"));
  await area.fill("fixed");
  await area.press("Enter");
  await expect(page.getByText("Accepted, awaiting pickup")).toBeVisible();
  await expect(page.locator(".mst-note-tag")).toHaveCount(0);
  const note = { id: "fixed", text: "fixed" };
  await update(page, { queue: [note] });
  await update(page, { queue: [], steps: [{ ...props.steps[0], notes: [note] }] });
  await expect(page.locator(".mst-note-tag")).toHaveText("Picked up");
  await expect(page.locator(".mst-note")).toHaveAttribute("data-landed", "true");
  await expect(page.getByText("Accepted, awaiting pickup")).toHaveCount(0);
});

test("a late receipt on an unmounted thread cannot erase the next thread's draft", async ({ page }) => {
  await mount(page, "AgentSteering", props, ["onQueue"]);
  await page.evaluate(() => window.setResult("onQueue", new Promise(resolve =>
    window.addEventListener("late", () => resolve("accepted"), { once: true }))));
  const area = page.getByRole("textbox");
  await area.fill("old");
  await area.press("Enter");
  await expect(area).not.toBeEditable();
  await update(page, { key: "new-thread", targetId: "next" });
  await area.fill("new");
  await page.evaluate(() => window.dispatchEvent(new Event("late")));
  await expect(area).toHaveValue("new");
  await expect(area).toBeEditable();
});

test("mobile gallery covers pause, queue, apply, remove and the Mauvi examples", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("http://127.0.0.1:4173/?lang=zh#components/agent-steering");
  const panel = page.locator("#agent-steering .mst-demo");
  const area = panel.getByRole("textbox");
  await panel.getByLabel("暂停运行").click();
  for (const text of ["先检查", "再提交"]) {
    await area.fill(text);
    await area.press("Enter");
  }
  await expect(panel.locator(".mst-chip")).toHaveCount(2);
  await panel.getByLabel("移除“再提交”").click();
  await panel.getByRole("button", { name: "立即" }).click();
  await expect(panel.locator(".mst-note-tag")).toHaveText("已打断");
  await panel.getByLabel("继续运行").click();
  await panel.getByRole("combobox").selectOption("receipt");
  await area.fill("确认回执");
  await area.press("Enter");
  await panel.getByRole("button", { name: "核对原请求" }).click();
  await expect(panel.getByText("已受理，等待读取")).toBeVisible();
  await panel.getByRole("combobox").selectOption("changed");
  await area.fill("保留");
  await panel.getByRole("button", { name: "切换执行目标" }).click();
  await expect(area).not.toBeEditable();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the host can hide the composer while retaining its draft, then release it or stop the run", async ({ page }) => {
  await mount(page, "AgentSteering", { ...props, controls: "Model selection", topTray: "Progress" }, ["onPresenceChange", "onQueue", "onStop"]);
  const area = page.getByRole("textbox");
  await expect(page.getByText("Model selection")).toBeVisible();
  await expect(page.getByText("Progress")).toBeVisible();
  await area.fill("retain");
  await update(page, { hidden: true, targetId: null });
  await expect(area).toBeHidden();
  await update(page, { hidden: false });
  await expect(area).toHaveValue("retain");
  await page.getByRole("button", { name: "Discard draft" }).click();
  await expect.poll(async () => (await events(page)).at(-1)).toEqual(["onPresenceChange", false]);
  await update(page, { targetId: props.targetId });
  await page.getByRole("button", { name: "Stop run" }).click();
  await update(page, { status: "stopped" });
  await expect(page.getByText("Stopped")).toBeVisible();
  await expect(area).toBeDisabled();
  expect((await events(page)).at(-2)).toEqual(["onStop"]);
});

test("an uncertain request without a recovery handler can only be abandoned, never auto-replayed", async ({ page }) => {
  await mount(page, "AgentSteering", props, ["onQueue"]);
  const area = page.getByRole("textbox");
  await area.fill("hold");
  await area.press("Enter");
  await expect(area).not.toBeEditable();
  await expect(page.getByRole("button", { name: "Check receipt" })).toHaveCount(0);
  await page.getByRole("button", { name: "Discard request" }).click();
  await expect(area).toBeEditable();
  await expect(area).toHaveValue("");
  expect(await events(page)).toHaveLength(1);
});

test("reference preview keeps both mobile gutters at 28px across the library breakpoint", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/?lang=en#components/agent-steering");
  const demo = page.locator("#agent-steering .mui-st");
  for (const width of [430, 390, 375, 360, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(demo).toHaveCSS("width", (width - 56) + "px");
    expect((await demo.boundingBox())?.x).toBe(28);
    expect(await demo.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("reference preview clips the compositing layer and keeps the pulse in both themes", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/?lang=en#components/agent-steering");
  const panel = page.locator("#agent-steering .panel");
  const demo = panel.locator(".mui-st");
  await expect(panel).toHaveCSS("overflow", "hidden");
  await expect(panel).toHaveCSS("isolation", "isolate");
  await expect(panel).toHaveCSS("border-radius", "18px");
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator(".top-actions button.ghost-btn").click();
    await expect(panel).toHaveCSS("background-color", theme === "dark" ? "rgb(31, 31, 33)" : "rgb(250, 250, 250)");
    await expect(demo).toHaveCSS("color-scheme", theme);
    const pulse = demo.locator(".mst-pulse");
    await expect(pulse).toHaveCSS("background-color", theme === "dark" ? "rgb(79, 176, 254)" : "rgba(0, 96, 226, 0.765)");
    expect(await pulse.evaluate(el => {
      const style = getComputedStyle(el, "::after");
      const animation = el.getAnimations({ subtree: true }).find(a => a instanceof CSSAnimation && a.animationName === "mst-pulse");
      const frames = (animation?.effect as KeyframeEffect)?.getKeyframes();
      return {
        timing: [style.animationDuration, style.animationTimingFunction, style.animationIterationCount],
        frames: frames?.map(frame => [frame.offset, frame.opacity, frame.transform]),
      };
    })).toEqual({
      timing: ["1.6s", "ease-out", "infinite"],
      frames: [[0, "0.45", "scale(0.6)"], [1, "0", "scale(1.8)"]],
    });
    await demo.getByLabel("Pause the run").click();
    expect(await pulse.evaluate(el => {
      const style = getComputedStyle(el, "::after");
      return [style.display, style.opacity, style.animationDuration, el.getAnimations({ subtree: true }).length];
    })).toEqual(["none", "0", "1.6s", 0]);
    await demo.getByLabel("Resume the run").click();
    await expect.poll(() => pulse.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(1);
  }
});

test("scripted notes enter at the step boundary and a resumed step restarts after 200 ms", async ({ page }) => {
  // Pause at a fixed future instant, then reset the demo to establish its time origin.
  // Sampling Date.now() over the browser connection can race the clock on a busy runner.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/agent-steering");
  const demo = page.locator("#agent-steering .mui-st");
  await expect(demo).toBeVisible();
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  const reset = page.getByRole("button", { name: "Reset demo" });
  await reset.click();
  await expect(demo.locator("textarea")).toHaveValue("");
  await page.clock.runFor(3040);
  await expect(demo.locator(".mst-chip-text")).toHaveText("Use Postgres 16 syntax – prod isn't on 17 yet");
  await page.clock.runFor(1760);
  await expect(demo.locator(".mst-note-tag")).toHaveText("Picked up");
  await page.clock.runFor(3600);
  await expect(demo.locator(".mst-note-tag")).toHaveText(["Picked up", "Interrupted"]);
  await page.clock.runFor(120);
  await expect(demo.locator(".mst-step-time").nth(2)).toHaveText("0.0s");
  await reset.click();
  await page.clock.runFor(780);
  await demo.getByLabel("Pause the run").click();
  await page.clock.runFor(2200);
  await demo.getByLabel("Resume the run").click();
  await expect(demo.locator(".mst-step-time").nth(1)).toHaveText("2.8s");
  await page.clock.runFor(200);
  await expect(demo.locator(".mst-step-time").nth(1)).toHaveText("0.0s");
  await page.clock.runFor(100);
  await expect(demo.locator(".mst-step-time").nth(1)).toHaveText("0.1s");
});
