import { expect, test, type Page } from "@playwright/test";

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
});

test("finds a lazy demo by keyboard, changes its version, and keeps its state on return", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?lang=en");
  await expect(page.locator("section.sec")).toHaveCount(40);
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
  await page.goto("/?lang=en");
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

test("all demos load and pass automated WCAG checks in both themes", async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?lang=en");
  const sections = page.locator("section.sec");
  await expect(sections).toHaveCount(40);
  // Mount the whole catalog so deferred content is included in the accessibility scan.
  for (const section of await sections.all()) {
    await section.evaluate((el) => el.scrollIntoView());
    await expect(section.locator(".panel-inner .mui-anim").first()).toBeAttached();
  }
  await checkWidth(page);
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await page.locator(".top-actions button.ghost-btn").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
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
