import { test, expect, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { QuestionWizard } from "../dist-lib/index.js";
import { events, fixture, mount, update } from "./helpers";

const questions = [
  {
    id: "__proto__",
    title: "Target",
    required: true,
    options: [
      { id: "dev", label: "Dev" },
      { id: "live", label: "Live" },
    ],
  },
  {
    id: "checks",
    title: "Checks",
    kind: "multi" as const,
    allowFreeText: true,
    options: [
      { id: "unit", label: "Unit" },
      { id: "ui", label: "Visual" },
    ],
  },
  { id: "notes", title: "Notes", kind: "text" as const },
];
const form = { layout: "stepper" as const, questions, requestId: "first", title: "Release" };
const next = (page: Page) => page.locator(".mq-btn-primary").click();
const active = (page: Page) => page.locator('[data-pane="current"]');
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("required answers, explicit skips, multi-select, collapse and review edits", async ({ page }) => {
  await mount(page, "QuestionWizard", form, ["onSubmit", "onSkip"]);
  await page.locator(".mq-btn-primary").press("Enter");
  await expect(active(page).getByRole("alert")).toHaveText("Required");
  await expect(page.getByRole("button", { name: "Skip" })).toHaveCount(0);
  await page.getByRole("radio", { name: "Dev" }).press("ArrowRight");
  await next(page);
  const current = active(page);
  await page.locator(".mq-btn-primary").press("Enter");
  await expect(current.locator(".mq-msg")).toHaveText("Answer or skip this question");
  await current.getByRole("checkbox", { name: "Visual" }).click();
  await page.keyboard.press("1");
  await page.getByRole("button", { name: "Release" }).click();
  await expect(current).toBeHidden();
  await page.getByRole("button", { name: "Release" }).click();
  await expect(current.locator("[aria-checked=true]")).toHaveCount(2);
  await next(page);
  await current.getByRole("textbox").fill("draft");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(current.locator("dd")).toHaveText(["Live", "Visual, Unit", "Skipped"]);
  await current.getByRole("button", { name: "Edit checks" }).click();
  await current.getByRole("checkbox", { name: "Unit" }).click();
  await next(page);
  await expect(current.locator("dd")).toHaveText(["Live", "Visual", "Skipped"]);
  await next(page);
  expect(await events(page)).toEqual([
    ["onSkip", "notes"],
    [
      "onSubmit",
      [
        { questionId: "__proto__", optionId: "live" },
        { questionId: "checks", values: ["ui"] },
        { questionId: "notes", skipped: true },
      ],
    ],
  ]);
});

test("custom text clears selections, rejection retains answers and pending submissions cannot be duplicated", async ({
  page,
}) => {
  await mount(page, "QuestionWizard", { ...form, questions: [questions[1]] }, ["onSubmit"]);
  await active(page).getByRole("checkbox").first().click();
  await active(page).getByRole("textbox").fill("  仅验证搜索  ");
  await expect(active(page).locator("[aria-checked=true]")).toHaveCount(0);
  await next(page);
  await page.evaluate(() => {
    let reject!: () => void;
    window.setResult(
      "onSubmit",
      new Promise((_, fail) => {
        reject = () => fail(new Error("private reason"));
      }),
    );
    Object.assign(window, { reject });
    const btn = document.querySelector<HTMLButtonElement>(".mq-btn-primary")!;
    btn.click();
    btn.click();
  });
  await expect(page.locator(".mq-spinner")).toBeVisible();
  await active(page)
    .getByRole("button", { name: "Edit checks" })
    .evaluate((b) => (b as HTMLButtonElement).click());
  await page.evaluate(() => (window as unknown as { reject(): void }).reject());
  await expect(page.getByRole("alert")).toContainText("Please try again");
  await expect(page.locator("main")).not.toContainText("private reason");
  await expect(active(page).locator("dd")).toHaveText("仅验证搜索");
  await page.evaluate(() => window.setResult("onSubmit", true));
  await next(page);
  await expect(active(page).locator(".mq-heading")).toHaveText("Answered 1 of 1 questions");
  expect(await events(page)).toEqual(
    Array(2).fill(["onSubmit", [{ questionId: "checks", text: "仅验证搜索" }]]),
  );
});

test("the same question schema in a new request cannot inherit text or a late response", async ({ page }) => {
  await mount(page, "QuestionWizard", { ...form, questions: [questions[2]] }, ["onSubmit"]);
  const input = active(page).getByRole("textbox");
  await input.fill("x".repeat(1010));
  await expect(input).toHaveValue("x".repeat(1000));
  await next(page);
  await page.evaluate(() =>
    window.setResult("onSubmit", new Promise((resolve) => Object.assign(window, { resolve }))),
  );
  await next(page);
  await expect(page.locator(".mq-spinner")).toBeVisible();
  await update(page, { requestId: "second" });
  await expect(input).toHaveValue("");
  await page.evaluate(() => (window as unknown as { resolve(): void }).resolve());
  await expect(input).toBeVisible();
  await expect(page.locator(".mq-success")).toHaveCount(0);
});

test("stepper hydrates with a stable form and field association", async ({ page }) => {
  await fixture(page);
  const props = { ...form, questions: [questions[1]] };
  const html = renderToString(createElement(QuestionWizard, { ...props, onSubmit: () => true }));
  await page.evaluate(({ html, props }) => window.hydrate("QuestionWizard", html, props), { html, props });
  await active(page).getByLabel("Answer in your own words").fill("hello");
  await next(page);
  await expect(active(page).locator("dd")).toHaveText("hello");
  expect(await events(page)).toEqual([]);
});

const url = "http://127.0.0.1:4173/?lang=en#components/question-wizard";
test("workspace form validates, edits entries, revisits steps and resets", async ({ page }) => {
  await page.goto(url);
  const pane = active(page);
  await page.locator(".mq-btn-primary").press("Enter");
  await expect(pane.locator("[aria-invalid=true]")).toHaveCount(2);
  await pane.getByLabel("Workspace name").fill("Mauvi Demo");
  await expect(pane.getByLabel("Workspace URL")).toHaveValue("mauvi-demo");
  await next(page);
  const address = pane.getByRole("textbox");
  await address.fill("bad");
  await address.press("Enter");
  await expect(address).toHaveAttribute("aria-invalid", "true");
  await address.fill("a@example.com");
  await address.press(",");
  await address.fill("A@example.com");
  await address.press("Enter");
  await expect(pane.locator(".mq-msg")).toHaveText("Already on the list");
  await address.fill("");
  await address.press("Backspace");
  await expect(pane.locator(".mq-chip")).toHaveCount(0);
  await next(page);
  await pane.getByRole("radio").last().click();
  await next(page);
  await pane.getByRole("button", { name: "Edit workspace" }).click();
  await pane.getByLabel("Workspace name").fill("Edited");
  await page.getByRole("button", { name: "Back to review" }).click();
  await expect(pane.locator("dd").last()).toContainText("Business");
  await next(page);
  await pane.getByRole("button", { name: "Start over" }).click();
  await expect(pane.getByLabel("Workspace name")).toHaveValue("");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 } });
  test("Chinese agent questions support retry and narrow controls", async ({ page }) => {
    await page.goto(url.replace("lang=en", "lang=zh"));
    await page.locator(".b2-controls select").selectOption("agent");
    await active(page).getByRole("radio").first().tap();
    await next(page);
    await active(page).getByRole("checkbox").first().tap();
    await active(page).getByRole("checkbox").last().tap();
    await next(page);
    await page.getByRole("button", { name: "跳过" }).tap();
    await next(page);
    await expect(page.getByRole("alert")).toHaveText("提交失败，答案已保留，请重试。");
    await expect(active(page).locator("dd").nth(1)).toHaveText("单元测试、视觉回归");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await next(page);
    await expect(active(page).locator(".mq-success")).toBeVisible();
  });
});

test("required plan and decision receipts cannot be skipped, cancelled or submitted twice", async ({
  page,
}) => {
  await page.goto(url);
  const menu = page.locator(".b2-controls select");
  for (const mode of ["plan", "decision"]) {
    await menu.selectOption(mode);
    await expect(page.locator(".mq-agent").getByRole("button", { name: /Cancel|Skip/ })).toHaveCount(0);
    if (mode === "plan") await active(page).getByRole("textbox").fill("Targeted checks");
    else await active(page).getByRole("radio").first().click();
    await next(page);
    await next(page);
    await expect(active(page).locator(".mq-success")).toContainText(
      mode === "plan" ? "Resuming the plan" : "Resuming the affected branch",
    );
    await expect(active(page).getByRole("button")).toHaveCount(0);
  }
  await menu.selectOption("offline");
  await active(page).getByRole("radio").first().click();
  await next(page);
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("button", { name: "Skip" }).click();
  await next(page);
  await expect(active(page).locator(".mq-success")).toContainText("Task requeued");
});
