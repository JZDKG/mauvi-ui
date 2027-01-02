import { test, expect } from "@playwright/test";
import { events, mount, scrollGap, scrollThenChange, update } from "./helpers";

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

const output = (name: string, rows: number) => ({
  type: "output",
  text: Array.from({ length: rows }, (_, i) => name + i).join("\n"),
});

test("TerminalView output that renders before the scroll event respects where the user scrolled", async ({
  page,
}) => {
  const lines = [output("a", 40)];
  await mount(page, "TerminalView", { lines });
  const body = page.getByRole("region", { name: /terminal output/ });
  const jump = page.locator(".mui-tv-jump");
  // The prompt returns once playback is done, so only the appended output changes the body below.
  await expect(body).toContainText("$");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await scrollThenChange(body, 5, { lines: [...lines, output("b", 3)] });
  await expect(body).toContainText("b2");
  expect(await body.evaluate((el) => el.scrollTop)).toBe(5);
  await expect(jump).toBeVisible();
  await expect(body).toContainText("$");
  await scrollThenChange(body, 1e6, { lines: [...lines, output("b", 3), output("c", 3)] });
  await expect(body).toContainText("c2");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await expect(jump).toHaveCount(0);
});

test("TerminalView keeps following when output arrives while it expands", async ({ page }) => {
  const lines = [output("a", 40)];
  await mount(page, "TerminalView", { lines });
  const body = page.getByRole("region", { name: /terminal output/ });
  await expect(body).toContainText("$");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await body.evaluate(
    (el, lines) => {
      // Every frame of the animation clamps scrollTop, and the scroll event for it comes a frame
      // later. Reproduce one frame, with the event right after the output is in the DOM.
      // The animation owns height, so grow the body through min-height.
      const late = new MutationObserver(() => el.dispatchEvent(new Event("scroll")));
      late.observe(el, { childList: true });
      el.style.minHeight = "400px";
      void el.scrollTop;
      window.update({ lines });
    },
    [...lines, output("b", 3)],
  );
  await expect(body).toContainText("b2");
  await expect(body).toContainText("$");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await expect(page.locator(".mui-tv-jump")).toHaveCount(0);
});

test("TerminalView jump button catches up while output streams in", async ({ page }) => {
  const lines = [output("a", 40), ...Array.from({ length: 8 }, (_, i) => output(`b${i}-`, 1))];
  await mount(page, "TerminalView", { lines });
  const body = page.getByRole("region", { name: /terminal output/ });
  const jump = page.locator(".mui-tv-jump");
  await expect(body).toContainText("b0-0");
  await body.evaluate((el) => (el.scrollTop = 0));
  await jump.click();
  await expect(body).toContainText("b7-0");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await expect(jump).toHaveCount(0);
});

test("TerminalView replay with reduced motion returns to the end", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "TerminalView", { lines: [output("a", 40)] });
  const body = page.getByRole("region", { name: /terminal output/ });
  const jump = page.locator(".mui-tv-jump");
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await body.evaluate((el) => (el.scrollTop = 0));
  await expect(jump).toBeVisible();
  // The finished output is swapped in at once, without an empty body that would reset the position.
  await page.getByRole("button", { name: "Replay" }).click();
  await expect.poll(() => scrollGap(body)).toBeLessThanOrEqual(1);
  await expect(jump).toHaveCount(0);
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
