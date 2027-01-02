import { test, expect } from "@playwright/test";
import { mount, events, update } from "./helpers";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test("composer combines approval, plan, folder, apps and model with the submitted prompt", async ({
  page,
}) => {
  await mount(page, "ChatComposer", {}, [
    "onSubmitPrompt",
    "onAttach",
    "onAppsChange",
    "onPlanChange",
    "onApprovalChange",
    "onFolderChange",
    "onModelChange",
    "onSend",
  ]);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Request approval").press("ArrowDown");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(button("Full access")).toBeFocused();
  await button("Auto").click();
  await expect(page.getByRole("option")).toHaveCount(7);
  await page.keyboard.press("End");
  await page.keyboard.press("Space");
  await expect(button("GPT-5 mini")).toBeFocused();
  await button("Add").click();
  await page.getByRole("menuitemcheckbox", { name: /Plan mode/ }).click();
  await button("Add").click();
  await page.getByRole("menuitem", { name: /Work in a folder/ }).click();
  await page.getByRole("option", { name: "Research" }).click();
  await button("Research").click();
  await page.getByRole("option", { name: "Research" }).click();
  await button("Work in a folder").click();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await button("Connect apps").click();
  const slack = page.getByRole("menuitemcheckbox", { name: "Slack" });
  await slack.click();
  await expect(button("Connect apps")).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await button("Connect apps").click();
  await expect(slack).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await expect(button("Connect apps")).toBeFocused();
  const field = page.getByRole("textbox");
  await field.fill("First");
  await field.press("Shift+Enter");
  await field.pressSequentially("second");
  await field.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(field).toHaveValue("First\nsecond");
  await field.press("Enter");
  await expect(field).toHaveValue("");
  expect(await events(page)).toEqual([
    ["onApprovalChange", "full"],
    ["onModelChange", "gpt-5-mini"],
    ["onAttach", "plan"],
    ["onPlanChange", true],
    ["onAttach", "folder"],
    ["onFolderChange", "Research"],
    ["onFolderChange", null],
    ["onFolderChange", "Q3 Campaign"],
    ["onAppsChange", ["gmail", "slack"]],
    ["onSend", "First\nsecond", "gpt-5-mini"],
    [
      "onSubmitPrompt",
      "First\nsecond",
      { id: "gpt-5-mini", name: "GPT-5 mini" },
      { approval: "full", plan: true, folder: "Q3 Campaign", connectedApps: ["gmail", "slack"] },
    ],
  ]);
});

test("composer dictation discard and confirm, compact tray, focus order and stop", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mount(page, "ChatComposer", { tray: false, dictation: "From voice", value: "Draft" }, [
    "onVoiceInput",
    "onStop",
  ]);
  const field = page.getByRole("textbox"),
    mic = page.getByRole("button", { name: "Voice input" }),
    add = page.getByRole("button", { name: "Add", exact: true });
  await add.click();
  await page.getByRole("menuitem", { name: "Connect apps" }).click();
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
  await add.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Request approval" })).toBeFocused();
  await mic.click();
  // The mic has left the focus order. Escape outside the composer must not cancel.
  await page.keyboard.press("Escape");
  await expect(field).toHaveJSProperty("readOnly", true);
  await expect(await events(page)).toEqual([["onVoiceInput", true]]);
  const approval = page.getByRole("button", { name: "Request approval" });
  await approval.click();
  await page.keyboard.press("Escape");
  await expect(approval).toBeFocused();
  await expect(field).toHaveJSProperty("readOnly", true);
  await page.keyboard.press("Escape");
  await expect(field).toBeFocused();
  await expect(field).toHaveJSProperty("readOnly", false);
  await expect(field).toHaveValue("Draft");
  await mic.click();
  await expect(page.locator(".mc-heard")).toHaveText("Draft From voice");
  await page.getByRole("button", { name: "Use recording" }).click();
  await expect(field).toHaveValue("Draft From voice");
  await update(page, { generating: true });
  await page.locator(".mc-send").click();
  expect(await events(page)).toEqual([
    ["onVoiceInput", true],
    ["onVoiceInput", false],
    ["onVoiceInput", true],
    ["onVoiceInput", false],
    ["onStop"],
  ]);
});

test("queue roving focus, actions, rate limits and worker count", async ({ page }) => {
  const current = {
    id: "c",
    name: "Live run",
    kind: "agent",
    status: "running",
    startedAt: 2000,
    enqueuedAt: 1000,
    worker: "w",
    estimate: 10000,
  };
  const queued = { id: "q", name: "In line", kind: "tool", status: "queued", enqueuedAt: 2000 };
  const error = {
    id: "f",
    name: "Bad run",
    kind: "llm",
    status: "failed",
    enqueuedAt: 0,
    endedAt: 2000,
    error: "Try later",
  };
  await mount(
    page,
    "AgentQueue",
    {
      jobs: [queued, error, current],
      workers: [{ id: "w", name: "Builder" }],
      now: 5000,
      rateLimits: [{ from: 4000, until: 10000 }],
    },
    ["onPausedChange", "onConcurrencyChange", "onPromote", "onRetry"],
  );
  const job = page.getByRole("button", { name: /Live run/ });
  await expect(job.locator("i")).toHaveCSS("width", /px/);
  await expect(page.locator(".jq-job>i")).toHaveAttribute("style", /20%/);
  await update(page, { now: 6000 });
  await expect(page.locator(".jq-job>i")).toHaveAttribute("style", /20%/);
  await page.getByRole("button", { name: "Pause the queue", exact: true }).click();
  await page.getByRole("button", { name: "One worker more" }).click();
  await job.press("End");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Move to front" }).click();
  await page.getByRole("button", { name: /Failed 1/i }).click();
  await page.getByRole("button", { name: /Bad run/ }).click();
  await page.getByRole("button", { name: "Retry" }).click();
  expect(await events(page)).toEqual([
    ["onPausedChange", true],
    ["onConcurrencyChange", 2],
    ["onPromote", queued],
    ["onRetry", error],
  ]);
});

test("waterfall aggregates nested costs, opens details and folds via arrow keys", async ({ page }) => {
  const root = {
    id: "root",
    kind: "agent",
    name: "Run",
    status: "running",
    start: 0,
    cost: 1,
    children: [
      {
        id: "query",
        kind: "llm",
        name: "Query",
        start: 100,
        end: 1000,
        cost: 0.25,
        status: "done",
        output: "Answer text",
      },
    ],
  };
  await mount(page, "TraceWaterfall", { root, now: 2000 }, ["onCollapsedChange"]);
  const parent = page.getByRole("treeitem", { name: /^Run\b/ });
  await expect(parent).toHaveAccessibleDescription("agent, Running");
  await expect(parent).toHaveAccessibleName(/\$1.25/);
  await parent.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Answer text");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("treeitem", { name: /^Query\b/ })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("treeitem")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("treeitem")).toHaveCount(2);
  expect(await events(page)).toEqual([
    ["onCollapsedChange", ["root"]],
    ["onCollapsedChange", []],
  ]);
});

test("tree keeps a declined action open for retry and handles folded branches", async ({ page }) => {
  const child = { id: "ask", name: "Writer", task: "Draft", ask: "May I?", status: "waiting" };
  await mount(
    page,
    "AgentTree",
    { root: { id: "a", name: "Lead", task: "Plan", status: "running", children: [child] } },
    ["onResolve"],
  );
  await page.getByRole("button", { name: /Fold Lead/ }).click();
  await expect(page.getByRole("treeitem")).toHaveCount(1);
  await page.getByRole("button", { name: /1 needs you/ }).click();
  const yes = page.getByRole("button", { name: "Approve" });
  await expect(yes).toBeFocused();
  await page.evaluate(() => window.setResult("onResolve", false));
  await yes.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "Reject" }).click();
  expect(await events(page)).toEqual([
    ["onResolve", child, "approve"],
    ["onResolve", child, "reject"],
  ]);
});

test("metro supports interchange keyboard inspection, rejection, and single-station lines", async ({
  page,
}) => {
  const review = { id: "r", col: 1, row: 1, label: "Review", status: "waiting" };
  await mount(
    page,
    "AgentMetroMap",
    {
      stations: [{ id: "s", col: 0, row: 0, label: "Start" }, review],
      lines: [
        { id: "p", name: "Planner", stations: ["s", "r"], at: "r" },
        { id: "w", name: "Writer", stations: ["r", "missing", "r"] },
      ],
    },
    ["onReject", "onApprove"],
  );
  const stop = page.getByRole("button", { name: /Review, interchange/ });
  await stop.press("Enter");
  await expect(page.getByRole("button", { name: "Approve" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(stop).toBeFocused();
  await stop.press("Space");
  await page.getByRole("button", { name: "Reject" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await events(page)).toEqual([["onReject", review]]);
});

test("queue demo replays the rate limit, batch, retry and failed refund on its own clock", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T10:00:01Z"));
  await page.goto("http://127.0.0.1:4173/?lang=en#components/agent-queue");
  const queue = page.locator("#agent-queue .jq-live");
  // Advance through React's lazy boundary without advancing the mounted demo.
  await expect
    .poll(
      async () => {
        if (!(await queue.count())) await page.clock.fastForward(32);
        return queue.count();
      },
      { intervals: [50] },
    )
    .toBe(1);
  const stats = queue.locator(":scope > .mu-stats .mu-value");
  await expect(stats).toHaveText(["2", "4/4", "77/min", "13s"]);
  await expect(queue.locator(".jq-results b")).toHaveText(["131", "3"]);
  await page.clock.fastForward(4250);
  await expect(stats).toHaveText(["1", "4/4", "83/min", "13s"]);
  await expect(queue.locator(".jq-countdown")).toHaveText("8s");
  await page.clock.fastForward(2950);
  await expect(queue.locator('button[title^="Classify support emails ·"]')).toHaveCount(6);
  await expect(stats).toHaveText(["10", "4/4", "78/min", "13s"]);
  await page.clock.fastForward(18000);
  await expect(
    queue.locator('button[title="Scrape pricing page"][aria-description$="Attempt 2"]'),
  ).toHaveCount(1);
  await page.clock.fastForward(8000);
  await expect(queue.locator(".jq-results b").last()).toHaveText("4");
  await page.clock.fastForward(6300);
  await expect(queue.locator(".jq-countdown")).toHaveText("7s");
});

test("five new library demos fit a 320px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const id of ["agent-metro-map", "agent-queue", "agent-tree", "trace-waterfall", "chat-composer"]) {
    await page.goto("http://127.0.0.1:4173/?lang=en#components/" + id);
    await expect(page.locator("#" + id + " .mu-live")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320);
  }
  expect(errors).toEqual([]);
});

test("live demos and the approval menu expose accessible names in both themes", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("http://127.0.0.1:4173/?lang=en#components/chat-composer");
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const id of ["chat-composer", "agent-tree", "trace-waterfall", "agent-queue", "agent-metro-map"]) {
    await page.evaluate((id) => {
      location.hash = "components/" + id;
    }, id);
    const view = page.locator("#" + id + " .mu-live");
    await expect(view).toBeVisible();
    for (const mode of ["light", "dark"]) {
      const html = page.locator("html");
      if ((await html.getAttribute("data-theme")) !== mode)
        await page.locator(".top-actions button.ghost-btn").click();
      await expect(html).toHaveAttribute("data-theme", mode);
      if (id === "chat-composer") await view.getByRole("button", { name: "Request approval" }).click();
      if (id === "agent-metro-map") await view.locator(".nm-legend button").nth(1).hover();
      const violations = await view.evaluate(async (el) => {
        const { axe } = window as unknown as { axe: typeof import("axe-core") };
        const results = await axe.run(el, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        });
        return results.violations.map((rule) => [
          rule.id,
          rule.nodes.map((n) => [n.target, n.failureSummary]),
        ]);
      });
      expect.soft(violations, id + " " + mode).toEqual([]);
    }
  }
});
test("composer menus clip from the trigger, track pointer and keyboard, and retire without blocking input", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mount(page, "ChatComposer");
  const composer = page.locator(".mc-agent");
  // Record the actual browser transitions, even when the runner only gets
  // control back after the transition has already finished.
  await composer.evaluate((root) => {
    root.addEventListener("transitionrun", (event) => {
      const target = event.target as HTMLElement;
      const property = (event as TransitionEvent).propertyName;
      const animation = target
        .getAnimations()
        .find((a) => a instanceof CSSTransition && a.transitionProperty === property);
      const timing = animation?.effect?.getTiming();
      if (!timing) return;
      const log = JSON.parse(root.getAttribute("data-trace") ?? "[]");
      log.push([target.classList[0], property, timing.duration, timing.delay]);
      root.setAttribute("data-trace", JSON.stringify(log));
    });
  });
  const seen = async (cls: string, property: string, duration: number, delay = 0) =>
    expect
      .poll(() => composer.getAttribute("data-trace"))
      .toContain(JSON.stringify([cls, property, duration, delay]));
  const approval = page.getByRole("button", { name: "Request approval" });
  await approval.click();
  await seen("mc-popup", "clip-path", 380);
  await seen("mc-choices", "opacity", 220, 100);
  const menu = page.getByRole("listbox"),
    options = menu.getByRole("option"),
    slide = page.locator(".mc-hover");
  await options.first().hover();
  await seen("mc-hover", "opacity", 160);
  await options.last().hover();
  await seen("mc-hover", "transform", 190);
  await expect(options.last()).toHaveAttribute("data-active", "true");
  await approval.hover();
  await expect(slide).toHaveCSS("opacity", "0");
  await page.keyboard.press("Home");
  await expect(slide).toHaveCSS("opacity", "1");
  await expect(options.first()).toHaveAttribute("data-active", "true");
  await page.keyboard.press("Escape");
  await seen("mc-popup", "clip-path", 260);
  await seen("mc-choices", "opacity", 120);
  await expect(approval).toBeFocused();
  await expect(menu).toHaveCount(0);

  // No timing assumptions about how quickly Playwright delivers separate clicks.
  await composer.evaluate(async (el) => {
    for (const cls of [".mc-approval", ".mc-model", ".mc-approval"]) {
      el.querySelector<HTMLButtonElement>(cls)!.click();
      // Allow React to commit each discrete event before dispatching the next.
      await Promise.resolve();
    }
    const leaving = el.querySelector(".mc-popup-model");
    if (!leaving?.hasAttribute("inert") || !el.querySelector(".mc-popup-approval [role=listbox]:focus"))
      throw Error("Exiting menu captured input");
  });
  await expect(page.getByRole("listbox")).toHaveCount(1);
  await expect(page.locator(".mc-popup")).toHaveCount(1);
  await page.getByRole("textbox").click();
  await expect(page.locator(".mc-popup")).toHaveCount(0);
});

test("composer shows the supplied transcript and draws only the measured level", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
  await mount(page, "ChatComposer", { value: "Draft", dictation: "", voiceLevel: 0 }, ["onVoiceInput"]);
  await page.clock.pauseAt(new Date("2026-01-01T10:01:00Z"));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const field = page.getByRole("textbox"),
    wave = page.locator(".mc-wave i");
  const click = (name: string) => button(name).evaluate((b) => (b as HTMLButtonElement).click());
  const feed = (props: Record<string, unknown>) => page.evaluate((next) => window.update(next), props);
  const start = async () => {
    await click("Voice input");
    await expect(field).toHaveJSProperty("readOnly", true);
    await expect(button("Send message")).toHaveCount(0);
    await expect(wave).toHaveCount(16);
  };
  const heights = () =>
    wave.evaluateAll((nodes) => nodes.map((node) => parseFloat((node as HTMLElement).style.height)));
  await start();
  await page.clock.runFor(1000);
  expect(await heights()).toEqual(Array(16).fill(2));
  await feed({ voiceLevel: 0.5 });
  await page.clock.runFor(120);
  await expect.poll(heights).toEqual([...Array(15).fill(2), 9]);
  // Levels outside the range are clamped instead of overflowing the trace.
  await feed({ voiceLevel: 7 });
  await page.clock.runFor(120);
  await expect.poll(heights).toEqual([...Array(14).fill(2), 9, 16]);
  await feed({ voiceLevel: 0, dictation: "one two " });
  await expect(page.locator(".mc-heard")).toHaveText("Draft one two");
  await expect(field).toHaveValue("Draft");
  await page.clock.runFor(120 * 16);
  await expect.poll(heights).toEqual(Array(16).fill(2));
  await click("Use recording");
  await expect(field).toHaveValue("Draft one two");
  await expect(field).toBeFocused();
  await feed({ dictation: "three" });
  await start();
  await expect(page.locator(".mc-heard")).toHaveText("Draft one two three");
  await click("Discard recording");
  await expect(field).toHaveValue("Draft one two");
  await expect(field).toBeFocused();
  await expect(field).toHaveJSProperty("readOnly", false);
  await page.clock.resume();
  await field.fill("line\n".repeat(10));
  await expect(field).toHaveCSS("height", "80px");
  await field.fill("");
  await expect(field).toHaveCSS("height", "40px");
});

test("the gallery plays a scripted transcript through the public voice props", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/?lang=en#components/chat-composer");
  const composer = page.locator(".mc-agent").first();
  await composer.getByRole("button", { name: "Voice input" }).click();
  await expect(composer.locator(".mc-heard")).toContainText("Draft a short");
  await composer.getByRole("button", { name: "Use recording" }).click();
  await expect(composer.getByRole("textbox")).toHaveValue(/^Draft a short/);
});

test("composer Enter while recording submits only the existing draft", async ({ page }) => {
  await mount(page, "ChatComposer", { value: "Before", dictation: "Pending" }, ["onSend", "onVoiceInput"]);
  const field = page.getByRole("textbox");
  await page.getByRole("button", { name: "Voice input" }).click();
  await expect(page.locator(".mc-heard")).toHaveText("Before Pending");
  await field.click();
  await field.press("Enter");
  await expect(field).toHaveValue("");
  await expect(field).toHaveJSProperty("readOnly", true);
  await expect(page.locator(".mc-heard")).toHaveText("Pending");
  await page.getByRole("button", { name: "Use recording" }).click();
  await expect(field).toHaveValue("Pending");
  expect(await events(page)).toEqual([
    ["onVoiceInput", true],
    ["onSend", "Before", "auto"],
    ["onVoiceInput", false],
  ]);
});

test("queue keeps compact jobs actionable and moves the same DOM node into a worker slot", async ({
  page,
}) => {
  const jobs = Array.from({ length: 15 }, (_, i) => ({
    id: String(i),
    name: "Job " + i,
    kind: "llm",
    status: "queued",
    enqueuedAt: i * 100,
  }));
  const workers = Array.from({ length: 4 }, (_, i) => ({ id: "slot" + i, name: "Worker " + i }));
  await mount(page, "AgentQueue", { jobs, workers, now: 5000, backpressure: 12 });
  await page.locator("main").evaluate((el) => (el.style.maxWidth = "756px"));
  const dots = page.locator(".jq-job[data-dot=true]");
  await expect(dots).toHaveCount(12);
  await dots.first().click();
  await expect(page.getByRole("dialog")).toContainText("4 of 15");
  await page.keyboard.press("Escape");
  const first = page.getByRole("button", { name: /^Job 0/ });
  await first.evaluate((el) => el.setAttribute("data-continuity", "yes"));
  await update(page, {
    jobs: [{ ...jobs[0], status: "running", worker: "slot0", startedAt: 5000 }, ...jobs.slice(1)],
  });
  await expect(first).toHaveAttribute("data-continuity", "yes");
  await expect(first).toHaveAttribute("data-running", "true");
  await expect(dots).toHaveCount(11);
});

test("folded spans show proportional children, and failure inspection restores focus", async ({ page }) => {
  const child = {
    id: "test",
    kind: "tool",
    name: "Checkout tests",
    start: 1000,
    end: 3000,
    status: "failed",
    error: "Coupon mismatch",
    input: "run checkout",
  };
  await mount(page, "TraceWaterfall", {
    root: {
      id: "root",
      kind: "agent",
      name: "Deploy",
      status: "done",
      start: 0,
      end: 5000,
      children: [child],
    },
    defaultCollapsed: ["root"],
  });
  const root = page.getByRole("treeitem").first();
  await expect(root.locator(".rt-folded")).toHaveText("+1");
  const bar = await root.locator(".rt-band").boundingBox();
  const mark = await root.locator(".rt-mark").boundingBox();
  expect(mark!.width / bar!.width).toBeCloseTo(0.4, 3);
  expect((mark!.x - bar!.x) / bar!.width).toBeCloseTo(0.2, 3);
  await root.press("ArrowRight");
  const item = page.getByRole("treeitem", { name: /Checkout tests/ });
  await item.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Coupon mismatch");
  await expect(page.getByRole("dialog")).not.toContainText("Tokens in");
  await page.keyboard.press("Escape");
  await expect(item).toBeFocused();
});

test("tree counts all descendants when folded and preserves the failing branch action", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const failed = { id: "c", name: "Test", task: "Run tests", status: "failed", error: "Failed" };
  const child = { id: "b", name: "Code", task: "Build", status: "done", children: [failed] };
  await mount(
    page,
    "AgentTree",
    { root: { id: "a", name: "Lead", task: "Release", status: "done", children: [child] } },
    ["onResolve"],
  );
  await page.getByRole("button", { name: /Fold Lead/ }).click();
  await expect(page.getByRole("button", { name: /Show Lead/ })).toContainText("+2");
  await page.getByRole("button", { name: /1 Failed/i }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveCSS("overscroll-behavior", "contain");
  await expect(panel).toHaveCSS("animation-duration", "0.2s");
  await expect(panel).toHaveCSS("animation-timing-function", "cubic-bezier(0.32, 0.72, 0.24, 1)");
  await expect(panel.getByRole("button", { name: "Retry" })).toBeFocused();
  await page.getByRole("button", { name: "Retry" }).click();
  expect(await events(page)).toEqual([["onResolve", failed, "retry"]]);
});

test("metro line details, station inspection and sign-off have separate states", async ({ page }) => {
  const stations = [
    { id: "1", label: "Brief", col: 0, row: 0 },
    { id: "2", label: "Review", col: 1, row: 0, detail: "Ready for review" },
    { id: "3", label: "Sign-off", col: 2, row: 0, status: "waiting" },
  ];
  const lines = [
    { id: "a", name: "Planner", stations: ["1", "2", "3"], at: "2", status: "running" },
    { id: "b", name: "QA", stations: ["2", "3"], status: "idle" },
  ];
  await mount(page, "AgentMetroMap", { stations, lines }, ["onApprove"]);
  await page.getByRole("button", { name: /Planner line/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Now");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Review,/ }).click();
  await expect(page.getByRole("dialog")).toContainText("stop 2 of 3");
  await expect(page.getByRole("dialog").getByRole("button", { name: "Close" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Sign-off,/ }).click();
  await page.getByRole("button", { name: "Approve" }).click();
  expect(await events(page)).toEqual([["onApprove", stations[2]]]);
});

test("finishing a job animates its original tile and removes it from keyboard navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const job = {
    id: "one",
    name: "Run query",
    status: "running",
    kind: "tool",
    worker: "w",
    enqueuedAt: 0,
    startedAt: 1000,
  };
  await mount(page, "AgentQueue", { now: 2000, workers: [{ id: "w", name: "Worker" }], jobs: [job] });
  await page.locator("main").evaluate((el) => (el.style.maxWidth = "756px"));
  const tile = page.locator(".jq-layer .jq-job");
  await tile.evaluate((el) => el.setAttribute("data-original", "yes"));
  await update(page, { jobs: [{ ...job, status: "done", endedAt: 2500 }], now: 2500 });
  await expect(tile).toHaveAttribute("data-original", "yes");
  await expect(tile).toHaveAttribute("aria-hidden", "true");
  await expect(tile).toHaveAttribute("inert", "");
  await expect(tile).toHaveCSS("animation-duration", "0.48s, 0.2s");
  await expect(tile).toHaveCSS("width", "10px");
  await expect(tile).toHaveCSS("opacity", "0");
  await update(page, { now: 3500 });
  await expect(tile).toHaveCount(0);
});

test("automatic failure preview leaves keyboard focus on the active trace row", async ({ page }) => {
  const child = {
    id: "test",
    kind: "tool",
    name: "Checkout tests",
    start: 1000,
    end: 3000,
    status: "failed",
    error: "Coupon mismatch",
  };
  await mount(page, "TraceWaterfall", {
    root: { id: "root", kind: "agent", name: "Deploy", status: "running", start: 0, children: [child] },
    now: 4000,
    openId: null,
  });
  const row = page.getByRole("treeitem").first();
  await row.focus();
  await update(page, { openId: "test", passivePreview: true });
  const detail = page.getByRole("dialog");
  await expect(detail).toContainText("Coupon mismatch");
  await expect(row).toBeFocused();
  await update(page, { openId: null, passivePreview: false });
  await expect(detail).toHaveCount(0);
  await expect(row).toBeFocused();
});

test("metro train follows cubic progress over 1100 ms and its highlight continues for 1300 ms", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
  const line = { id: "line", name: "Planner", stations: ["a", "b"], at: "a", status: "running" };
  await mount(page, "AgentMetroMap", {
    stations: [
      { id: "a", col: 0, row: 0, label: "Start" },
      { id: "b", col: 1, row: 0, label: "Review" },
    ],
    lines: [line],
  });
  const train = page.locator(".nm-rail defs > g");
  const position = () => train.evaluate((el) => parseFloat(el.getAttribute("transform")!.slice(10)));
  await expect.poll(position).toBe(34);
  await page.clock.pauseAt(new Date("2026-01-01T10:01:00Z"));
  await page.evaluate((next) => window.update({ lines: [next] }), { ...line, at: "b" });
  await expect(page.locator(".nm-stop").last()).toHaveAttribute("data-here", "true");
  const highlight = page.locator(".nm-fade g path").first();
  await expect
    .poll(() => highlight.evaluate((el) => el.getAnimations()[0]?.effect?.getTiming().duration))
    .toBe(1300);
  await page.clock.fastForward(500);
  expect(await position()).toBeCloseTo(34 + 77 * 4 * (500 / 1100) ** 3, 2);
  await page.clock.fastForward(600);
  expect(await position()).toBeCloseTo(111, 2);
});
