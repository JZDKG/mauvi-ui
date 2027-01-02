import { test, expect } from "@playwright/test";
import { events, fixture, mount, update } from "./helpers";

const context = {
  goal: "Export invoices",
  threadContext: [
    { role: "user", text: "Paid  invoices\nonly" },
    { role: "assistant", text: "Keep columns" },
  ],
  threadContextTruncated: true,
  attachments: [{ name: "spec.md", content: "raw content", summary: "Format", truncated: true }],
  refinements: ["Include date", "Keep header"],
};
const parts = [
  {
    id: "files",
    label: "Files",
    items: [
      { id: "f", label: "spec.md", tokens: 9400 },
      { id: "t", label: "bill.ts", tokens: 21300 },
    ],
  },
];
test("absent or empty context stays hidden until there is a source", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => window.mount("PlanInputContext", {}, []));
  await expect(page.locator(".mpic")).toHaveCount(0);
  await update(page, {
    context: { goal: "   ", attachments: [], refinements: [], threadContextTruncated: true },
  });
  await expect(page.locator(".mpic")).toHaveCount(0);
  await update(page, { context: { goal: "", refinements: ["First"] } });
  await expect(page.locator(".mpic-toggle")).toHaveAttribute("aria-expanded", "false");
  await page.locator(".mpic-toggle").press("Space");
  await expect(page.locator(".mpic-part")).toHaveCount(1);
  await expect(page.locator("ol li")).toHaveText("First");
});
test("show selected turns and truncation without exposing file contents", async ({ page }) => {
  await mount(page, "PlanInputContext", { context, locale: "zh" }, ["onOpenAttachment"]);
  await expect(page.locator(".mpic").getByRole("button")).toHaveCount(1);
  await page.getByRole("button", { name: "规划依据" }).press("Enter");
  await expect(page.locator(".mpic-label")).toHaveText(["原始目标", "纳入的对话轮次", "附件", "精修记录"]);
  await expect(page.locator(".mpic-value")).toHaveText(["2 · 已截断", "1", "2"]);
  await expect(page.getByText("Paid invoices only")).toBeVisible();
  await expect(page.locator(".mpic-detail b")).toHaveText(["用户", "助手"]);
  await expect(page.getByText("Format · 已截断")).toBeVisible();
  await expect(page.locator("ol li")).toHaveText(context.refinements);
  await expect(page.locator(".mpic")).not.toContainText("raw content");
  await page.getByRole("button", { name: "spec.md" }).click();
  expect(await events(page)).toEqual([["onOpenAttachment", context.attachments[0], 0]]);
});
test("remember disclosure state for updates but never transfer it between plans", async ({ page }) => {
  await mount(page, "PlanInputContext", { context, contextId: "one" });
  await page.locator(".mpic-toggle").click();
  const group = page.getByRole("button", { name: /Conversation/ });
  await group.click();
  await update(page, { context: { ...context, refinements: ["Updated"] } });
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText("Updated")).toBeVisible();
  await update(page, { contextId: "two" });
  await expect(page.locator(".mpic-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mpic").getByRole("button")).toHaveCount(1);
});
test("controlled open, long filenames and turn preview at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const text = "🙂".repeat(125);
  await mount(
    page,
    "PlanInputContext",
    {
      context: {
        ...context,
        threadContext: [{ role: "user", text }],
        attachments: [{ name: "x".repeat(390) }],
      },
      open: false,
    },
    ["onOpenChange"],
  );
  await page.locator(".mpic-toggle").click();
  await expect(page.locator(".mpic-toggle")).toHaveAttribute("aria-expanded", "false");
  expect(await events(page)).toEqual([["onOpenChange", true]]);
  await update(page, { open: true });
  await expect(page.locator(".mpic-detail").nth(1)).toContainText("🙂".repeat(119) + "…");
  await page.getByRole("button", { name: "Show more" }).click();
  await expect(page.locator(".mpic-detail").nth(1)).toContainText(text);
  await page.getByRole("button", { name: "Less" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
test("token group removes only with a handler, folded descendants leave tab order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "PlanInputContext", { parts }, ["onRemoveItem"]);
  const files = page.getByRole("button", { name: /Files/ });
  await expect(files).toContainText("30.7K");
  await expect(page.locator(".mpic").getByRole("button")).toHaveCount(1);
  await files.press("Enter");
  await page.keyboard.press("Tab");
  const remove = page.getByRole("button", { name: "Remove spec.md" });
  await expect(remove).toBeFocused();
  await remove.press("Enter");
  await expect.poll(() => events(page)).toEqual([["onRemoveItem", "files", "f"]]);
  await expect(remove).toHaveCount(1);
  await update(page, { parts: [{ ...parts[0], items: parts[0].items.slice(1) }] });
  await expect(files).toContainText("21.3K");
  await files.press("Space");
  await expect(page.locator(".mpic").getByRole("button")).toHaveCount(1);
});
test("missing callback keeps source groups read-only", async ({ page }) => {
  await mount(page, "PlanInputContext", { parts });
  await page.locator(".mpic-main").click();
  await expect(page.locator(".mpic-name")).toHaveText(["spec.md", "bill.ts"]);
  await expect(page.locator(".mpic-remove")).toHaveCount(0);
});
