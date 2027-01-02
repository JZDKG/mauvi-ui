import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";
import catalog from "../registry.json" with { type: "json" };

const url = "http://127.0.0.1:4173/?lang=en";
test("library filters, saves and restores the selection after browsing source", async ({ page }) => {
  await page.goto(url);
  const cards = page.locator(".lib-card");
  await expect(cards).toHaveCount(catalog.items.length);
  await expect(page.locator(".lib-frame .mui-anim").first()).toBeAttached();
  await page.getByLabel("Category", { exact: true }).selectOption("chat");
  await expect(cards).toHaveCount(17);
  await page.getByRole("button", { name: "Save AIAnswer", exact: true }).click();
  await page.locator(".lib-saved-filter").click();
  await expect(cards).toHaveCount(1);
  await cards.getByRole("link").click();
  await expect(page).toHaveURL(/#components\/ai-answer$/);
  await page.getByRole("button", { name: "Code", exact: true }).click();
  const source = page.locator(".source-viewer");
  await expect(source.locator("pre")).toContainText("export function AIAnswer");
  await source.getByRole("button", { name: "shared.ts", exact: true }).click();
  await expect(source.locator("pre")).toContainText("export const muiTokens");
  await page.goBack();
  await expect(cards).toHaveCount(1);
  await page.reload();
  await page.locator(".lib-saved-filter").click();
  await expect(cards).toHaveCount(1);
  await cards.getByRole("button", { name: "Remove from saved AIAnswer" }).click();
  await expect(page.locator(".lib-empty")).toBeVisible();
  await page.locator(".lib-empty button").click();
  await page.getByRole("button", { name: "New 32" }).click();
  await expect(cards).toHaveCount(32);
  await expect(cards.locator('a[href="#components/approval-card"]')).toHaveCount(1);
  await expect(cards.locator('a[href="#components/question-wizard"]')).toHaveCount(1);
  await expect(cards.locator('a[href="#components/tool-call-card"]')).toHaveCount(1);
});

test("mobile drawer, keyboard search, source copy, preview settings and full reset", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: (value: string) => { document.body.dataset.firstLine = value.split("\n")[0]; } },
  }));
  await page.goto(url);
  await page.locator(".lib-expand").click();
  await page.getByRole("dialog").getByText("AgentInbox", { exact: true }).click();
  await expect(page.locator(".mui-ai-board")).toBeVisible();
  const list = page.getByRole("radio", { name: "List", exact: true });
  await list.click();
  await expect(list).toBeChecked();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator(".mui-ai-list-inner")).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("thinking-loader");
  await page.keyboard.press("Enter");
  await expect(page.locator(".mui-think")).toBeVisible();
  await page.locator(".mini-btn").click();
  await expect(page.locator(".mui-think")).toHaveClass(/done/);
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.locator(".mui-think")).not.toHaveClass(/done/);
  await page.getByRole("button", { name: "Copy source ThinkingLoader" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-first-line", /@dependency motion/);
  await page.getByLabel("Style", { exact: true }).selectOption("classic");
  await expect(page.locator(".library")).toHaveAttribute("data-style", "classic");
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.getByRole("button", { name: "Mobile preview" }).click();
  expect((await page.locator(".panel-inner").boundingBox())!.width).toBeLessThanOrEqual(340);
});

test("preview keeps edits while showing source and local files never need an upload", async ({ page }) => {
  await page.goto(url + "#components/chat-composer");
  const area = page.locator(".mui-cc-area");
  await area.fill("Inspect draft");
  await page.locator('input[type=file]').setInputFiles({ name: "draft.txt", mimeType: "text/plain", buffer: Buffer.from("demo") });
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(area).toBeHidden();
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(area).toHaveValue("Inspect draft");
  await expect(page.locator(".mui-tray-tile")).toHaveCount(1);
  await area.press("Enter");
  await expect(page.locator(".demo-hint")).toContainText("draft.txt");
  await expect(page.locator(".mui-tray-tile")).toHaveCount(0);
});

test("tool calls wait, automatically open on failure and respect a controlled group", async ({ page }) => {
  await mount(page, "ToolCallCard", { name: "shell", summary: "run", status: "running", openOnError: true }, ["onOpenChange"]);
  await page.locator(".mui-tcc-head").click();
  await expect(page.getByText("Waiting for result…")).toBeVisible();
  await update(page, { status: "error", error: "failed" });
  await expect(page.locator(".mui-tcc-head")).toHaveAttribute("aria-expanded", "true");
  await update(page, { open: false });
  await page.locator(".mui-tcc-head").click();
  await expect(page.locator(".mui-tcc-head")).toHaveAttribute("aria-expanded", "false");
  expect(await events(page)).toEqual([["onOpenChange", true], ["onOpenChange", true]]);
  await mount(page, "ToolCallGroup", { label: "Calls", open: true, children: "run" }, ["onOpenChange"]);
  await page.locator(".mui-tcg-head").click();
  expect(await events(page)).toEqual([["onOpenChange", false]]);
});

test("AIAnswer stops at the visible text, replays, handles feedback and follow-ups", async ({ page }) => {
  await mount(page, "AIAnswer", { text: "word ".repeat(40) + "end", streaming: true, followUps: ["Why?"] },
    ["onStop", "onRegenerate", "onFeedback", "onFollowUp"]);
  await page.getByRole("button", { name: "Stop generating" }).click();
  await expect(page.locator(".mui-aa-body")).not.toContainText("end");
  await page.getByRole("button", { name: "Regenerate" }).click();
  await expect(page.locator(".mui-aa-body")).toContainText("end");
  await page.getByRole("button", { name: "Not helpful" }).click();
  await page.getByRole("button", { name: "Wrong source" }).click();
  await page.getByRole("button", { name: "Why?" }).click();
  expect(await events(page)).toEqual([["onStop"], ["onRegenerate"], ["onFeedback", "down", "Wrong source"], ["onFollowUp", "Why?"]]);
});

test("model settings remain selected when reopening and respect keyboard dismissal", async ({ page }) => {
  await page.goto(url + "#components/model-picker");
  await page.locator(".b5-controls select").selectOption("legacy");
  const trigger = page.locator(".mui-mp-trigger");
  await trigger.click();
  await page.getByRole("switch", { name: "Extended thinking" }).click();
  const high = page.getByRole("button", { name: "High", exact: true });
  await high.click();
  await page.getByRole("switch", { name: "Web search" }).click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(high).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("switch", { name: "Web search" })).toHaveAttribute("aria-checked", "true");
});

test("returning from a detail preserves the catalog position", async ({ page }) => {
  await page.goto(url);
  const link = page.locator(".lib-card").nth(26).getByRole("link");
  await link.evaluate(element => element.scrollIntoView({ block: "center", behavior: "instant" }));
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeGreaterThan(0);
  await link.click();
  await expect(page.locator(".lib-detail")).toBeVisible();
  await page.locator(".lib-crumb a").click();
  await expect(page.locator(".lib-catalog")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(y);
});

test("AIAnswer keeps revealing incoming chunks and freezes the visible response on stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mount(page, "AIAnswer", { text: "", streaming: true });
  const start = await page.evaluate(async () => {
    for (let i = 1; i <= 50; i++) {
      window.update({ text: "word ".repeat(i) });
      await new Promise(resolve => setTimeout(resolve, 8));
    }
    return document.querySelector(".mui-aa-body")?.textContent;
  });
  expect(start).toContain("word");
  await page.getByRole("button", { name: "Stop generating" }).click();
  const body = page.locator(".mui-aa-body");
  const frozen = await body.textContent();
  await update(page, { text: "word ".repeat(51) + "more" });
  await expect(body).toHaveText(frozen!);
  await update(page, { text: "New response" });
  await expect(body).toHaveText("New response");
});

test("composer reference style retains the draft and scopes application gradients", async ({ page }) => {
  await page.goto(url + "#components/chat-composer");
  const composer = page.locator(".mc-agent");
  const field = composer.getByRole("textbox");
  const style = page.getByRole("combobox", { name: "Style" });
  await field.fill("Keep this");
  await style.selectOption("reference");
  await expect(composer).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await expect(composer.locator(".mc-mic")).toHaveCSS("color", "rgba(0, 0, 0, 0.447)");
  await composer.getByRole("button", { name: "Connect apps" }).click();
  const gradients = composer.locator("linearGradient");
  await expect(gradients).toHaveCount(8);
  const ids = await gradients.evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(8);
  await page.keyboard.press("Escape");
  await style.selectOption("clean");
  await expect(field).toHaveValue("Keep this");
});
