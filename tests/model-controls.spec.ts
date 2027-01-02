import { test, expect } from "@playwright/test";
import { mount, events, update } from "./helpers";
const catalog = {
  defaultModel: "quick",
  models: [
    { id: "quick", name: "Swift", group: "Cloud", reasoningEfforts: ["low", "medium"] },
    {
      id: "deep",
      name: "Extended reasoning for long coding tasks and architecture",
      group: "Local",
      reasoningEfforts: ["medium", "high", "ultra"],
    },
    { id: "disabled", name: "Not available", group: "Cloud", disabled: true },
  ],
};
const settings = { catalog, model: "deep", reasoningEffort: "high", maxStepsInput: "42" };
test("preview follows pointer and keys without committing until selection", async ({ page }) => {
  await mount(page, "ModelPicker", { variant: "metrics", defaultValue: "sonnet" }, [
    "onChange",
    "onThinkingChange",
    "onEffortChange",
    "onWebSearchChange",
  ]);
  const trigger = page.getByRole("button", { name: /Model: Sonnet/ });
  await trigger.press("ArrowDown");
  const list = page.getByRole("listbox");
  await expect(list).toBeFocused();
  await page.getByRole("option", { name: /Opus/ }).hover();
  await expect(page.locator(".mmp__sr")).toContainText("Opus 5.5");
  await expect(page.getByRole("option", { selected: true })).toContainText("Sonnet");
  await page.getByRole("switch", { name: "Extended thinking" }).click();
  await page.getByRole("radio", { name: "High" }).click();
  await expect(page.locator(".mmp__sr")).toContainText("3.6s");
  await page.getByRole("switch", { name: "Web search" }).click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(list).toBeFocused();
  await expect(page.getByRole("radio", { checked: true })).toHaveText("High");
  await list.press("End");
  await list.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Model: Auto/ })).toBeFocused();
  expect(await events(page)).toEqual([
    ["onThinkingChange", true],
    ["onEffortChange", "high"],
    ["onWebSearchChange", true],
    ["onChange", "auto"],
  ]);
});
test("catalog preserves valid effort and clears an incompatible override, including system default", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mount(page, "ModelCatalogPicker", settings, ["onModelChange", "onEffortChange", "onMaxStepsChange"]);
  const trigger = page.locator(".mc .mmp__trigger");
  await trigger.click();
  const models = page.locator("[data-view=models]");
  await models.click();
  const input = page.getByRole("combobox");
  await input.fill("CLOUD");
  await expect(page.getByRole("option")).toHaveCount(2);
  await expect(page.getByRole("option", { name: /Not available/ })).toBeDisabled();
  await input.press("Enter");
  await expect(trigger).toBeFocused();
  expect(await events(page)).toEqual([["onModelChange", "quick", ""]]);
  await trigger.click();
  await models.click();
  await page.getByRole("option", { name: /Use system default/ }).click();
  await update(page, { reasoningEffort: "medium" });
  await trigger.click();
  await models.click();
  await input.fill("quick");
  await input.press("Enter");
  expect(await events(page)).toEqual([
    ["onModelChange", "quick", ""],
    ["onModelChange", "", ""],
    ["onModelChange", "quick", "medium"],
  ]);
  await trigger.click();
  const steps = page.getByRole("spinbutton");
  await expect(steps).toHaveAttribute("max", "200");
  await steps.fill("8");
  await page.locator("[data-view=efforts]").click();
  await expect(page.getByRole("option", { name: "Low" })).toBeDisabled();
  await page.getByRole("option", { name: "Ultra" }).click();
  expect((await events(page)).slice(-2)).toEqual([
    ["onMaxStepsChange", "8"],
    ["onEffortChange", "ultra"],
  ]);
  await trigger.click();
  await models.click();
  await input.fill("unknown");
  await expect(page.getByRole("status")).toContainText("No matching");
  await input.press("Escape");
  await expect(models).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
test("wait for configuration, retry once and invalidate the cached catalog", async ({ page }) => {
  await mount(page, "ModelCatalogPicker", { ...settings, catalog: undefined, setupWaiting: true }, [
    "loadCatalog",
  ]);
  const trigger = page.locator(".mc .mmp__trigger");
  await trigger.click();
  await page.locator("[data-view=models]").click();
  await expect(page.getByRole("status")).toContainText("Connect");
  expect(await events(page)).toHaveLength(0);
  await update(page, { setupWaiting: false, loadCatalog: undefined });
  await page.evaluate((data) => {
    let count = 0;
    window.update({
      loadCatalog: async () => {
        window.calls.push(["fetch"]);
        if (!count++) throw new Error("unavailable");
        return data;
      },
    });
  }, catalog);
  await page.getByRole("button", { name: /Retry/ }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
  await expect(page.getByRole("option", { name: /Swift/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await page.locator("[data-view=models]").click();
  await expect(page.getByRole("option", { name: /Swift/ })).toBeVisible();
  expect(await events(page)).toHaveLength(2);
  await update(page, { revision: 1 });
  await expect.poll(() => events(page)).toHaveLength(3);
});
test("standalone effort skips disabled choices and respects controlled state", async ({ page }) => {
  await mount(
    page,
    "EffortSlider",
    {
      variant: "segmented",
      value: "medium",
      levels: [
        { id: "low", label: "Low" },
        { id: "medium", label: "Medium" },
        { id: "high", label: "High", disabled: true },
      ],
    },
    ["onChange"],
  );
  await page.getByRole("radio", { name: "Medium" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Low" })).toBeFocused();
  await expect(page.getByRole("radio", { checked: true })).toHaveText("Medium");
  expect((await events(page))[0][1]).toBe("low");
  await update(page, { value: "low" });
  await expect(page.getByRole("radio", { checked: true })).toHaveText("Low");
});
test("gallery survives switching from reference to business examples at narrow width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/model-picker");
  await expect(page.getByRole("option", { name: /Opus/ })).toBeVisible();
  await expect(page.locator(".mdp-demo__composer")).toHaveCSS("width", "326px");
  await page.locator(".b5-controls select").selectOption("catalog");
  await page.locator(".mc .mmp__trigger").click();
  await page.locator("[data-view=models]").click();
  await page.getByRole("option", { name: /Swift/ }).click();
  await expect(page.locator(".mc .mmp__trigger")).toHaveText("Swift");
  await page.locator(".b5-controls select").selectOption("disabled");
  await expect(page.locator(".mc .mmp__trigger")).toBeDisabled();
});
