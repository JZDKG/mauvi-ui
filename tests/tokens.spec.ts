import { expect, test } from "@playwright/test";
import { mount } from "./helpers";

const approval = { title: "Deploy", risk: "high", timeoutSec: 0 };

// A host that switches themes with a class used to get half of each palette.
for (const theme of ["class", "attribute"]) {
  test(`a dark ${theme} on an ancestor darkens every component`, async ({ page }) => {
    for (const [name, props, card, title] of [
      ["ApprovalCard", approval, ".mui-ac-card", ".mui-ac-title"],
      ["CostCard", { monthCost: 12 }, ".mui-cost", ".mui-cost-title"],
    ] as const) {
      await mount(page, name, props);
      await expect(page.locator(card)).toHaveCSS("background-color", "rgb(255, 255, 255)");
      await page.evaluate((kind) => {
        if (kind === "class") document.documentElement.classList.add("dark");
        else document.documentElement.dataset.theme = "dark";
      }, theme);
      await expect(page.locator(card)).toHaveCSS("background-color", "rgb(28, 28, 30)");
      await expect(page.locator(title)).toHaveCSS("color", "rgba(255, 255, 255, 0.9)");
    }
  });
}

test("one host override reaches every component", async ({ page }) => {
  for (const [name, props, title] of [
    ["ApprovalCard", approval, ".mui-ac-title"],
    ["CostCard", { monthCost: 12 }, ".mui-cost-title"],
  ] as const) {
    await mount(page, name, props);
    await expect(page.locator(title)).toHaveCSS("font-weight", "500");
    await page.evaluate(() => {
      document.body.style.setProperty("--mui-weight-medium", "600");
      document.body.style.setProperty("--mui-text", "rgb(1, 2, 3)");
    });
    await expect(page.locator(title)).toHaveCSS("font-weight", "600");
    await expect(page.locator(title)).toHaveCSS("color", "rgb(1, 2, 3)");
  }
});
