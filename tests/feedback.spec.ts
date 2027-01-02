import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const items = ["A", "B", "C", "D", "E"].map((id) => ({
  id,
  title: "Notice " + id,
  detail: "Details",
  actionLabel: "Review " + id,
}));

test("empty panel and bare detail accept custom content without imposing a default action", async ({
  page,
}) => {
  await mount(page, "EmptyState", {
    variant: "panel",
    title: "Nothing open",
    detail: "Pick a run",
    action: "Details",
  });
  const panel = page.locator(".mui-estc");
  await expect(panel.locator("svg")).toHaveCount(1);
  await expect(panel).toContainText("Details");
  await update(page, { bare: true, tall: true, icon: null, detail: null, action: null });
  await expect(panel).toHaveAttribute("data-bare", "true");
  await expect(panel).toHaveAttribute("data-tall", "true");
  await expect(panel.locator("svg")).toHaveCount(0);
  await expect(panel).toHaveText("Nothing open");
});

test("only the front card is interactive, keyboard dismissal preserves focus and released IDs work again", async ({
  page,
}) => {
  await mount(page, "NotificationStack", { variant: "cards", items }, ["onAction", "onDismiss"]);
  const card = page.getByRole("article");
  await expect(card).toHaveCount(1);
  await expect(page.locator("article")).toHaveCount(4);
  await page.getByRole("button", { name: "Review A" }).click();
  await page.getByRole("button", { name: "Dismiss Notice A" }).press("Enter");
  await expect(page.getByRole("button", { name: "Dismiss Notice B" })).toBeFocused();
  await expect(page.locator("[data-leaving]")).toHaveCount(0);
  expect(await events(page)).toEqual([
    ["onAction", "A"],
    ["onDismiss", "A"],
  ]);
  await update(page, { items });
  await expect(card).toHaveAccessibleName("Notice B");
  await update(page, { items: items.slice(1) });
  await update(page, { items });
  await expect(card).toHaveAccessibleName("Notice A");
  await update(page, { items: [] });
  await expect(card).toHaveCount(0);
});

test("a card link is accessible and uses the supplied localized labels", async ({ page }) => {
  await mount(page, "NotificationStack", {
    variant: "cards",
    items: [{ ...items[0], href: "#status", external: true }],
    labels: { regionAria: "消息" },
  });
  const link = page.getByRole("region", { name: "消息" }).getByRole("link");
  await expect(link).toHaveAttribute("href", "#status");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noreferrer");
});

test("retry is single flight, reports rejection and honors external busy state", async ({ page }) => {
  await mount(page, "ErrorNotice", { message: "Offline", stale: true, locale: "zh" }, ["onRetry"]);
  const status = page.getByRole("alert");
  await expect(status).toContainText("仍显示上次");
  await page.evaluate(() =>
    window.update({
      onRetry: () =>
        new Promise<void>((_, reject) => {
          window.calls.push(["attempt"]);
          window.addEventListener("fail-retry", () => reject(Error("offline")), { once: true });
        }),
    }),
  );
  const button = page.getByRole("button", { name: /重试/ });
  await button.click();
  await expect(button).toBeDisabled();
  await button.press("Enter");
  expect(await events(page)).toHaveLength(1);
  await page.evaluate(() => window.dispatchEvent(new Event("fail-retry")));
  await expect(status).toContainText("重试失败");
  await expect(button).toBeEnabled();
  await update(page, { message: "Timeout", busy: true, stale: false });
  await expect(status).toContainText("加载失败");
  await expect(status).not.toContainText("重试失败");
  await expect(button).toBeDisabled();
  await update(page, { onRetry: undefined, busy: false });
  await expect(button).toHaveCount(0);
});

test("loading skeleton respects reduced motion and gives the region a label", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "LoadingState", { label: "Loading runs" });
  const area = page.getByRole("status", { name: "Loading runs" });
  await expect(area).toHaveAttribute("aria-busy", "true");
  await expect(area).toHaveCSS("animation-name", "none");
  const bar = area.locator(".mui-sklc");
  expect(await bar.evaluate((el) => getComputedStyle(el, "::after").display)).toBe("none");
});

test("gallery keeps rows in place while the failed refresh is retried", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/empty-state");
  const scenario = page.locator(".b5-controls select");
  await expect(page.locator(".est-democ")).toHaveCSS("width", "334px");
  await scenario.selectOption("S");
  await expect(page.locator(".skd-democ")).toHaveCSS("width", "334px");
  const list = page.locator(".skd-list");
  await expect(list).toHaveAttribute("aria-busy", "true");
  const height = (await list.boundingBox())!.height;
  await page.getByRole("button", { name: "Data", exact: true }).click();
  await expect(list.locator(".skd-mark")).toHaveCount(5);
  expect((await list.boundingBox())!.height).toBe(height);
  await scenario.selectOption("stale");
  const row = list.locator(".skd-row").first();
  const top = () =>
    row.evaluate((e) => e.getBoundingClientRect().top - e.closest("section")!.getBoundingClientRect().top);
  const initial = await top();
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await retry.click();
  await expect(page.getByRole("alert")).toContainText("Retry failed");
  expect(await top()).toBe(initial);
  await retry.click();
  await expect(page.getByText("Briefing updated")).toBeVisible();
  expect(await top()).toBe(initial);
  await scenario.selectOption("task");
  await page.getByRole("button", { name: "Add daily briefing" }).click();
  await expect(page.getByText("Daily briefing added")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("gallery recycles only after the last card is dismissed", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/?lang=en#components/notification-stack");
  await page.setViewportSize({ width: 390, height: 844 });
  const stack = page.locator(".notice-demo");
  await expect(stack.locator("section")).toHaveCSS("width", "326px");
  for (const title of ["Dark mode is here", "Scheduled maintenance", "Mara invited you to Design Ops"]) {
    await stack.getByRole("button", { name: "Dismiss " + title }).click();
  }
  await expect(stack.locator("article")).toHaveCount(0);
  await expect(stack.getByRole("article")).toHaveAccessibleName("Dark mode is here");
});
