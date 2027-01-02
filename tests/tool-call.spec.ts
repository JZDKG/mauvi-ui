import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { ToolCallCard } from "../dist-lib/index.js";
import { events, fixture, mount, update } from "./helpers";

const props = { name: "ask_user", summary: "Choose recipients", variant: "compact" } as const;
const demo = "http://127.0.0.1:4173/?lang=en#components/tool-call-card";

test("waiting calls stop the spinner, expose the appropriate state and preserve controlled disclosure", async ({
  page,
}) => {
  await mount(
    page,
    "ToolCallCard",
    { ...props, status: "running", args: { prompt: "Send?" }, durationMs: 1300, open: false },
    ["onOpenChange"],
  );
  await expect(page.locator(".mtc-spinner")).toHaveCount(1);
  await update(page, { status: "answer" });
  await expect(page.locator(".mtc-spinner")).toHaveCount(0);
  await expect(page.locator(".mtc-time")).toHaveText("Awaiting answer");
  await page.locator(".mtc-head").press("Enter");
  await expect(page.locator(".mtc-head")).toHaveAttribute("aria-expanded", "false");
  expect(await events(page)).toEqual([["onOpenChange", true]]);
  await update(page, { open: true, status: "approval", locale: "zh" });
  await expect(page.locator(".mtc-pending")).toHaveText("待审批");
  await update(page, { status: "done", result: { approved: true }, durationMs: 1400 });
  await expect(page.locator(".mtc-time")).toHaveText("1.4s");
  await expect(page.locator(".mtc-t-lit")).toHaveText("true");
  await expect(page.locator(".mtc-head")).toHaveAttribute("aria-expanded", "true");
});

test("a compact error has a single pending retry and remains retryable after rejection", async ({ page }) => {
  await mount(page, "ToolCallCard", { ...props, status: "error", openOnError: true, error: "Timeout" }, [
    "onRetry",
  ]);
  await page.evaluate(() => {
    let reject!: () => void;
    window.setResult(
      "onRetry",
      new Promise((_, fail) => {
        reject = () => fail(new Error("private diagnostic"));
      }),
    );
    Object.assign(window, { reject });
    const retry = document.querySelector<HTMLButtonElement>(".mtc-retry")!;
    retry.click();
    retry.click();
  });
  await expect(page.locator(".mtc-retry")).toBeDisabled();
  expect(await events(page)).toEqual([["onRetry"]]);
  await page.evaluate(() => (window as unknown as { reject(): void }).reject());
  await expect(page.locator(".mtc-retry")).toBeEnabled();
  await expect(page.locator(".mtc-pending")).toContainText("Retry failed");
  await expect(page.locator("main")).not.toContainText("private diagnostic");
  await page.evaluate(() => window.setResult("onRetry", true));
  await page.locator(".mtc-retry").press("Enter");
  await expect(page.locator(".mtc-pending")).toHaveCount(0);
  expect(await events(page)).toHaveLength(2);
});

test("long arguments and full clipboard contents are available after hydration", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  await fixture(page);
  const input = { ...props, status: "done" as const, args: { items: Array.from({ length: 45 }, (_, i) => i) } };
  const html = renderToString(createElement(ToolCallCard, input));
  await page.evaluate(({ input, html }) => window.hydrate("ToolCallCard", html, input), { input, html });
  await page.locator(".mtc-head").press("Enter");
  const more = page.locator(".mtc-more");
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mtc-code")).toHaveAttribute("data-scroll", "true");
  await page.locator(".mtc-copy").click();
  await expect(page.locator(".mtc-copy")).toHaveAttribute("aria-label", "Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(JSON.stringify(input.args, null, 2));
  await more.click();
  await expect(page.locator(".mtc-code")).toHaveAttribute("data-capped", "true");
  expect(await events(page)).toEqual([]);
});

test("the compact group distinguishes pending calls and counts only the failures", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(demo);
  await page.locator(".b1-controls select").selectOption("2");
  const head = page.locator(".mtg-head");
  await expect(head).toContainText("1 failed");
  await expect(head).toContainText("1 awaiting approval");
  await expect(head).toContainText("1 awaiting answer");
  await expect(page.locator(".mtc-spinner,.mtc-shine")).toHaveCount(0);
  const cards = page.locator(".mtc-head");
  await cards.first().click();
  await cards.nth(1).click();
  await head.click();
  await expect(head).toHaveAttribute("aria-expanded", "false");
  await expect(head).toContainText("1 awaiting answer");
  await head.click();
  await expect(cards.first()).toHaveAttribute("aria-expanded", "true");
  await expect(cards.nth(1)).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Simulate approval" }).click();
  await expect(head).not.toContainText("awaiting approval");
  await expect(head).toContainText("1 awaiting answer");
  await page.getByRole("button", { name: "Confirmed customers only" }).click();
  await expect(head).not.toContainText("awaiting answer");
  await cards.last().click();
  await page.locator(".mtc-retry").click();
  await expect(head).not.toContainText("failed");
  await expect(page.locator('[data-status="success"]')).toHaveCount(3);
  await expect(page.locator(".mtg-time")).toHaveText("· 2.9s");
});

test.describe("touch and reduced motion", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 800 }, contextOptions: { reducedMotion: "reduce" } });
  test("manual retry finishes in Chinese without restarting the automatic loop", async ({ page }) => {
    await page.goto(demo.replace("lang=en", "lang=zh"));
    await page.locator(".b1-controls select").selectOption("1");
    await page.getByRole("button", { name: "重试", exact: true }).tap();
    await expect(page.locator(".mtg-time")).toHaveText("· 5.1s");
    await expect(page.locator(".mtc-head")).toHaveCount(3);
    await page.locator(".mtc-head").first().tap();
    await expect(page.locator(".mtc-head").first()).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
