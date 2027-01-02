import { expect, test, type Page } from "@playwright/test";
import catalog from "../registry.json" with { type: "json" };

const { homepage, items } = catalog;

test.use({ baseURL: "http://127.0.0.1:4173", contextOptions: { reducedMotion: "reduce" } });

async function checkWidth(page: Page) {
  expect(
    await page.evaluate(() => {
      const sections = [...document.querySelectorAll("section.sec")];
      return [document.documentElement, ...sections]
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .map((node) => node.id || "document");
    }),
  ).toEqual([]);
}

test("collapsed tool calls keep the same height and alignment across statuses", async ({ page }) => {
  await page.setViewportSize({ width: 646, height: 932 });
  await page.goto("/?lang=zh#tool-call-card");
  const cards = page.locator("#tool-call-card .mui-tcc");
  await expect(cards).toHaveCount(3);
  const error = cards.last();
  const header = error.locator(".mui-tcc-head");
  await expect(header).toHaveAttribute("aria-expanded", "false");
  const rows = await cards.evaluateAll((items) =>
    items.map((item) => ({
      height: item.getBoundingClientRect().height,
      iconX: item.querySelector(".mui-tcc-icon")!.getBoundingClientRect().x,
      statusX: item.querySelector(".mui-tcc-status")!.getBoundingClientRect().x,
      chevronX: item.querySelector(".mui-tcc-chev")!.getBoundingClientRect().x,
    })),
  );
  expect(rows[2]).toEqual(rows[0]);
  expect(rows[2]).toEqual(rows[1]);
  await header.click();
  await expect(error.locator(".mui-tcc-error-message")).toBeVisible();
  await error.locator(".mui-tcc-retry").click();
  await expect(error).toHaveClass(/mui-tcc-done/);
  await expect(page.locator(".mui-tcg-time")).toHaveText("5.8s");
  await expect(error.locator(".mui-tcc-time")).toHaveText("3.4s");
});

test("hero opens the searchable directory and mobile docs keep the demo in place", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/?lang=zh#docs");
  const hero = page.locator(".hero");
  await expect(hero.getByRole("status")).toHaveCount(0);
  const tool = page.locator("#tool-call-card");
  await expect(tool.locator(".mui-tcc-error")).toBeInViewport({ ratio: 1 });
  const search = hero.getByRole("button", { name: "查找组件" });
  await search.click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await hero.getByRole("link", { name: "试用工具卡片" }).click();
  await expect(page).toHaveURL(/#tool-call-card$/);

  await tool.locator(".mui-tcc-head").first().click();
  const docs = tool.locator(".sec-grid");
  await expect(docs.locator("pre")).toContainText("import { ToolCallCard, ToolCallGroup }");
  await expect(docs.locator("table")).toBeHidden();
  await tool.getByRole("button", { name: "参数", exact: true }).click();
  await expect(docs.locator("table")).toBeVisible();
  await expect(docs.locator("pre")).toBeHidden();
  await tool.getByRole("button", { name: "用法", exact: true }).click();
  await expect(tool.locator(".mui-tcc-head").first()).toHaveAttribute("aria-expanded", "true");
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(docs.locator("table")).toBeVisible();
  await expect(docs.locator("pre")).toBeVisible();

  await page.keyboard.press("/");
  const input = page.getByRole("searchbox");
  await input.fill("错误");
  await expect(page.locator('.directory a[href="#tool-call-card"]')).toBeVisible();
  await input.fill("重试");
  await input.press("Enter");
  await expect(tool).toBeFocused();
  await page.keyboard.press("/");
  await expect(page.locator('.directory a[aria-current="location"]')).toHaveAttribute("href", "#tool-call-card");
});

test("install shows the selected registry entry and reports clipboard denial honestly", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (text.endsWith("/tool-call-card.json")) throw new Error("Permission denied");
          document.body.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/?lang=zh#docs");
  for (const id of ["tool-call-card", "approval-card", "mcp-server-card"]) {
    const item = items.find((entry) => entry.name === id)!;
    const section = page.locator("#" + id);
    const button = section.getByRole("button", { name: "安装 " + item.title });
    await button.click();
    const modal = page.getByRole("dialog", { name: "安装 " + item.title });
    const command = `npx shadcn@latest add ${homepage}r/${id}.json`;
    await expect(modal.locator("code")).toHaveText(command);
    await expect(modal.getByRole("link")).toHaveText(item.files.map((file) => file.path.split("/").pop()!));
    await expect(modal.getByText(/npm install motion/)).toHaveCount(item.dependencies?.includes("motion") ? 1 : 0);
    expect(await modal.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page.keyboard.press("/");
    await expect(page.locator("dialog.directory")).toBeHidden();
    await modal.getByRole("button", { name: "复制命令" }).click();
    if (id === "tool-call-card") {
      await expect(modal.getByRole("status")).toContainText("手动复制");
      await expect(modal.locator("code")).toHaveText(command);
    } else {
      await expect(modal.getByRole("status")).toHaveText("已复制");
      await expect(page.locator("body")).toHaveAttribute("data-copied", command);
    }
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  }
});

test("reset cancels the pending retry and restores the original clock", async ({ page }) => {
  await page.goto("/?lang=en#tool-call-card");
  const demo = page.locator("#tool-call-card");
  await expect(demo.locator(".mui-tcc-done")).toHaveCount(2);
  await expect(demo.locator(".mui-tcg-time")).toHaveText("4.2s");
  await page.clock.install();
  await demo.locator(".mui-tcc-error .mui-tcc-head").click();
  await demo.locator(".mui-tcc-retry").click();
  await expect(demo.locator(".mui-tcg-label")).toHaveText("Retrying file edit");
  await demo.locator(".reset-btn").click();
  await page.clock.fastForward(2000);
  await expect(demo.locator(".mui-tcc-error .mui-tcc-head")).toHaveAttribute("aria-expanded", "false");
  await expect(demo.locator(".mui-tcg-time")).toHaveText("4.2s");
  await expect(demo.locator(".mui-tcc-time")).toHaveText(["320ms", "2.0s", "1.8s"]);
});

async function mountDemos(page: Page, ids: string[]) {
  for (const id of ids) {
    const section = page.locator(`#${id}`);
    await section.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(section.locator(".panel-inner .mui-anim").first()).toBeAttached();
  }
}

test("list columns and permission rows stay aligned across different states", async ({ page }) => {
  await page.setViewportSize({ width: 646, height: 932 });
  await page.goto("/?lang=zh#agent-inbox");
  await mountDemos(page, ["agent-inbox", "agent-tree", "autonomy-dial", "file-tree"]);
  for (const [selector, side] of [
    [".mui-ai-task-title", "left"],
    [".mui-at-meta", "right"],
    ['.mui-ft-row[aria-level="2"] .mui-ft-name', "left"],
    [".mui-ad-chip", "height"],
  ] as const) {
    const values = await page.locator(selector).evaluateAll(
      (items, key) => items.map((item) => item.getBoundingClientRect()[key]),
      side,
    );
    expect(values.length, selector).toBeGreaterThan(1);
    expect(Math.max(...values) - Math.min(...values), selector).toBeLessThan(1);
  }
  const task = page.locator(".mui-ai-row-main").first();
  await task.click();
  const detail = page.locator(".mui-ai-detail");
  await expect(detail).toBeVisible();
  expect((await detail.boundingBox())!.width).toBeGreaterThan((await task.boundingBox())!.width * 0.9);
});

test("narrow previews fit their controls and leave room for chart labels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/?lang=en#segmented-control");
  await mountDemos(page, [
    "segmented-control", "agent-inbox", "trace-waterfall", "agent-plan",
    "autonomy-dial", "usage-chart", "browser-preview", "voice-waveform",
  ]);
  for (const selector of [
    ".seg-card", ".mui-ai-tabs", ".mui-bp-omnibox", ".mui-bp-sk-grid", ".mui-bp-strip", ".mui-vw-bars",
  ]) {
    const overflow = await page.locator(selector).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow, selector).toBeLessThanOrEqual(1);
  }
  const name = page.locator(".mui-ap-retry").locator("..").locator(".mui-ap-name");
  await expect(name).toBeVisible();
  expect((await name.boundingBox())!.width).toBeGreaterThan(150);
  const groups = page.locator(".mui-ad-col");
  const lastChip = await groups.first().locator(".mui-ad-chip").last().boundingBox();
  const nextGroup = await groups.last().boundingBox();
  expect(nextGroup!.y - lastChip!.y - lastChip!.height).toBeLessThanOrEqual(16);

  async function checkLabels(selector: string) {
    const bounds = await page.locator(selector).evaluateAll((items) =>
      items.filter((el) => el.textContent && getComputedStyle(el).visibility === "visible" && el.clientWidth)
        .map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const { left, right } = range.getBoundingClientRect();
          return { left, right };
        }),
    );
    expect(bounds.length, selector).toBeGreaterThan(1);
    for (let i = 1; i < bounds.length; i++) {
      expect(bounds[i].left - bounds[i - 1].right, selector).toBeGreaterThan(3);
    }
  }
  await checkLabels(".mui-tw-tick");
  await checkLabels(".mui-uc-xlabel");
  await page.locator(".mui-uc-seg-btn").last().click();
  await expect(page.locator(".mui-uc-col")).toHaveCount(30);
  await checkLabels(".mui-uc-xlabel");
});

test("finds a lazy demo by keyboard, changes its version, and keeps its state on return", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?lang=en#docs");
  await expect(page.locator("section.sec")).toHaveCount(73);
  const badge = page.locator("#artifact-preview .mui-art-ver-badge");
  await expect(badge).toHaveCount(0);
  await page.keyboard.press("/");
  const input = page.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("artifact preview");
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(input).toBeVisible();
  await input.press("Enter");
  await expect(page).toHaveURL(/#artifact-preview$/);
  await expect(badge).toHaveText("v3");
  await page.getByRole("button", { name: "Previous version", exact: true }).click();
  await expect(badge).toHaveText("v2");
  await expect(page.locator(".mui-art-sr")).toContainText("v2");
  await page.keyboard.press("/");
  await input.fill("prompt-editor");
  await input.press("ArrowDown");
  await page.keyboard.press("Enter");
  const editor = page.locator("#prompt-editor textarea").first();
  await editor.fill("{{constructor}}");
  await editor.press("End");
  await editor.press("/");
  await expect(input).toBeHidden();
  await expect(editor).toHaveValue("{{constructor}}/");
  await page.goBack();
  await expect(page).toHaveURL(/#artifact-preview$/);
  await expect(badge).toHaveText("v2");
  expect(errors).toEqual([]);
});

test("the command shortcut works before scrolling and respects the directory modal", async ({ page }) => {
  await page.goto("/?lang=en#docs");
  await expect(page.locator(".mui-cm-trigger")).toBeAttached();
  await page.keyboard.press("Control+k");
  await expect(page.locator(".mui-cm-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".mui-cm-panel")).toHaveCount(0);
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Control+k");
  await expect(page.locator(".mui-cm-panel")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toBeFocused();
});

test("changing language resets pending message regeneration", async ({ page }) => {
  await page.goto("/?lang=en#message-actions");
  await page.locator("#message-actions").getByRole("button", { name: "Regenerate" }).click();
  await expect(page.locator(".msg-body")).toHaveClass(/busy/);
  await page.locator(".lang-switch").getByText("中", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", /^zh/);
  await expect(page.locator(".msg-body")).not.toHaveClass(/busy/);
});

test("mobile navigation, Chinese and English, direct links and narrow controls fit the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=zh#segmented-control");
  await expect(page.locator("html")).toHaveAttribute("lang", /^zh/);
  await expect(page.locator("#segmented-control .seg-card")).toBeInViewport();
  await checkWidth(page);
  await page.locator(".directory-trigger").click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".directory-trigger")).toBeFocused();
  await page.setViewportSize({ width: 320, height: 700 });
  await page.locator(".lang-switch").getByText("EN", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/lang=en#segmented-control/);
  await expect(page.locator("#segmented-control .seg-card")).toBeVisible();
  await checkWidth(page);
});

test("new demos preserve station sizes and readable labels at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/?lang=en#agent-metro-map");
  await mountDemos(page, [
    "agent-tree", "attachment-tray", "empty-state", "effort-slider", "web-search-trail", "agent-metro-map",
  ]);
  const markers = await page.locator(".mui-mm-dot").evaluateAll(items =>
    items.map(el => {
      const { width, height } = el.getBoundingClientRect();
      return [width, height];
    }),
  );
  expect(markers.length).toBeGreaterThan(4);
  for (const [width, height] of markers) {
    expect(width).toBeGreaterThanOrEqual(10);
    expect(width).toBe(height);
  }
  for (const selector of [
    ".mui-effort-tick", ".mui-effort-track-wrap", ".mui-wst-sources", ".mui-wst-title", ".mui-tray-tile",
  ]) {
    const widths = await page.locator(selector).evaluateAll(items =>
      items.map(el => el.scrollWidth - el.clientWidth));
    expect(widths.length, selector).toBeGreaterThan(0);
    expect(Math.max(...widths), selector).toBeLessThanOrEqual(1);
  }
  await checkWidth(page);
});

test("all demos load and pass automated WCAG checks in both themes", async ({ page }) => {
  test.setTimeout(180_000);
  // Contrast applies to resting colors, not to text halfway through a fade.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?lang=en#docs");
  const sections = page.locator("section.sec");
  await expect(sections).toHaveCount(73);
  // Visit each panel with real intersection events. Batch the scrolling in the
  // browser so trace snapshots do not compete with pending React renders.
  await sections.evaluateAll(async (items) => {
    for (const section of items) {
      section.querySelector(".panel")!.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    }
  });
  const loaded = sections.filter({ has: page.locator(".panel-inner .mui-anim") });
  await expect(loaded).toHaveCount(73, { timeout: 30_000 });
  const usage = await sections.evaluateAll((nodes) => nodes.map((node) => ({
    id: node.id,
    title: node.querySelector("h2")!.textContent,
    code: node.querySelector(".usage-wrap pre")?.textContent,
  })));
  for (const item of items) {
    const example = usage.find(({ id }) => item.name === id);
    expect(example?.title).toBe(item.title);
    expect(example?.code).toContain(`from "@/components/mauvi-ui/${item.title}"`);
  }
  // Reveal the JSON number tokens, which are hidden from axe when collapsed.
  await page.locator("#tool-call-card .mui-tcc-head").first().click();
  await expect(page.locator("#tool-call-card .mui-tcc-num").first()).toBeVisible();
  await checkWidth(page);
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await page.locator(".top-actions button.ghost-btn").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    await expect.poll(() => page.evaluate(() => document.getAnimations()
      .filter((animation) => animation instanceof CSSTransition && animation.playState === "running").length)).toBe(0);
    const violations = await page.evaluate(async () => {
      const { axe } = window as unknown as { axe: typeof import("axe-core") };
      const results = await axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      return results.violations.map((rule) => ({
        rule: rule.id,
        nodes: rule.nodes.map((node) => [node.target, node.failureSummary]),
      }));
    });
    expect.soft(violations, mode).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test("compact controls keep usable hit areas and readable text in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/?lang=zh#agent-plan");
  await mountDemos(page, [
    "agent-plan", "ai-answer", "citation-sources", "schedule-card", "diff-annotation",
    "agent-queue", "effort-slider", "attachment-tray", "file-tree", "agent-metro-map",
  ]);
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") await page.locator(".top-actions button.ghost-btn").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const selector of [
      ".mui-ap-grip", ".mui-aa-cite", ".mui-cs-cite", ".mui-sc-dot-btn", ".mui-da-plus",
      ".mui-aq-switch", ".mui-effort-tick",
    ]) {
      const sizes = await page.locator(selector).evaluateAll(els =>
        els.map(el => Math.min(el.getBoundingClientRect().width, el.getBoundingClientRect().height)),
      );
      expect(sizes.length, selector).toBeGreaterThan(0);
      expect(Math.min(...sizes), selector).toBeGreaterThanOrEqual(24);
    }
    for (const selector of [".mui-ft-badge", ".mui-tray-pct", ".mui-tray-ext", ".mui-mm-st-shared"]) {
      const text = page.locator(selector).first();
      await expect(text).toBeVisible();
      expect(await text.evaluate(el => parseFloat(getComputedStyle(el).fontSize)), selector).toBeGreaterThanOrEqual(11);
    }
    const title = page.locator(".mui-aq-task-title").first();
    const priority = page.locator(".mui-aq-badge").first();
    const box = (await title.boundingBox())!;
    expect((await priority.boundingBox())!.y).toBeGreaterThanOrEqual(box.y + box.height);
  }
  await checkWidth(page);
});
