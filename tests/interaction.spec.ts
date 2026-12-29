import { test, expect } from "@playwright/test";
import { mount, update, events } from "./helpers";

test("MessageActions follows the host's version count after regeneration", async ({ page }) => {
  await page.clock.install();
  await mount(page, "MessageActions", { versions: 1 }, ["onRegenerate", "onVersionChange"]);
  await page.getByRole("button", { name: "Regenerate" }).click();
  await update(page, { versions: 2 });
  await page.clock.fastForward(1500);
  await expect(page.getByText("2/2", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next version" })).toBeDisabled();
  expect(await events(page)).toEqual([["onRegenerate"], ["onVersionChange", 1]]);
});

test("SettingsPanel displays a fractional step and only acknowledges confirmed saves", async ({ page }) => {
  await mount(
    page,
    "SettingsPanel",
    {
      groups: [
        {
          title: "General",
          items: [{ id: "limit", type: "slider", label: "Limit", value: 1.5, step: 1.5, min: 0, max: 9 }],
        },
      ],
    },
    ["onChange"],
  );
  const slider = page.getByRole("slider", { name: "Limit" });
  await expect(slider).toHaveValue("1.5");
  await expect(slider).toHaveAttribute("aria-valuetext", "1.5");
  await expect(page.getByText("1.5", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete workspace" })).toHaveCount(0);
  await page.evaluate(() => window.setResult("onChange", false));
  await slider.press("ArrowRight");
  await expect(page.getByText("Save failed")).toBeVisible();
  await expect(page.getByText("Saved", { exact: true })).toHaveCount(0);
  await page.evaluate(() => window.setResult("onChange", true));
  await slider.press("ArrowRight");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(await events(page)).toEqual([
    ["onChange", "limit", 3],
    ["onChange", "limit", 4.5],
  ]);
});

test("SettingsPanel reports a danger action only after the host confirms it", async ({ page }) => {
  await mount(page, "SettingsPanel", { groups: [] }, ["onDanger"]);
  const confirm = async () => {
    await page.getByRole("button", { name: "Delete workspace" }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  };
  const success = page.getByText("Completed: Delete workspace");
  await confirm();
  await expect(success).toHaveCount(0);
  await page.evaluate(() => window.setResult("onDanger", false));
  await confirm();
  await expect(page.getByText("Action failed")).toBeVisible();
  await expect(success).toHaveCount(0);
  await page.evaluate(() => window.setResult("onDanger", true));
  await confirm();
  await expect(success).toBeVisible();
  expect(await events(page)).toEqual(Array(3).fill(["onDanger", "delete"]));
});

test("CommandMenu emits one close request per Escape from the search field", async ({ page }) => {
  await mount(page, "CommandMenu", { open: true }, ["onOpenChange"]);
  await page.getByRole("combobox").press("Escape");
  expect(await events(page)).toEqual([["onOpenChange", false]]);
});

test("ModelPicker exposes exactly one selected option for a recommended model", async ({ page }) => {
  await mount(page, "ModelPicker", {
    value: "a",
    models: [
      { id: "a", name: "Alpha", recommended: true },
      { id: "b", name: "Beta" },
    ],
  });
  await page.getByRole("button", { name: "Alpha" }).click();
  const options = page.getByRole("listbox").getByRole("option");
  await expect(options).toHaveCount(2);
  const selected = page.getByRole("option", { selected: true });
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveAccessibleName("Alpha");
  await update(page, { value: "b" });
  await expect(selected).toHaveAccessibleName("Beta");
});

test("TerminalView refreshes both output and clipboard when the script is replaced", async ({ page }) => {
  await mount(page, "TerminalView", { lines: [{ type: "output", text: "A" }] });
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          window.calls.push(["writeText", text]);
        },
      },
    });
  });
  const output = page.getByRole("region", { name: /terminal output/ }).locator(".output");
  await expect(output).toHaveText("A");
  await update(page, { lines: [{ type: "output", text: "B" }] });
  await expect(output).toHaveText("B");
  await page.getByRole("button", { name: "Copy all output" }).click();
  expect(await events(page)).toEqual([["writeText", "B"]]);
});

test("FileTree clears a hidden search filter and unmounts collapsed descendants", async ({ page }) => {
  await mount(page, "FileTree", {
    nodes: [{ name: "docs", children: [{ name: "intro.md" }] }],
  });
  const rows = page.locator('[role="treeitem"]');
  await expect(rows).toHaveCount(1);
  await page.getByRole("textbox", { name: "Search files" }).fill("absent");
  await expect(rows).toHaveCount(0);
  await update(page, { searchable: false });
  await expect(rows).toHaveCount(1);
  await rows.first().click();
  await expect(rows).toHaveCount(2);
  await rows.first().click();
  await expect(rows).toHaveCount(1);
});

test("UsageChart never fills a missing range with demo usage", async ({ page }) => {
  await mount(page, "UsageChart", { data7: [{ label: "Monday", value: 1 }] });
  await expect(page.getByRole("img", { name: "Monday: 1 tokens" })).toBeVisible();
  await page.getByRole("button", { name: "30d" }).click();
  await expect(page.getByText("No usage data yet")).toBeVisible();
  await expect(page.getByRole("img")).toHaveCount(0);
  await update(page, { data30: [{ label: "Monday", value: 0 }] });
  await expect(page.getByRole("img", { name: "Monday: 0 tokens" })).toBeVisible();
});
