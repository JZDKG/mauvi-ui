import { expect, test } from "@playwright/test";
import { mount, update, events } from "./helpers";

const table = {
  header: ["Name", "Count"],
  rows: [
    ["Alpha", "10"],
    ["Beta", "2"],
  ],
};
test("formatted GFM cells, inline pipes, alignment and selected export", async ({ page }) => {
  const text =
    '结果是**「完成」**了。\n\n| Tool | Cost |\n|---|---:|\n| **X** | `a|b` |\n| [tool](https://example.org) | a,"b" |';
  await mount(page, "MarkdownMessage", { text }, ["onCopy"]);
  await expect(page.locator("p strong")).toHaveText("「完成」");
  await expect(page.locator("td strong")).toHaveText("X");
  await expect(page.locator("td code")).toHaveText("a|b");
  await expect(page.locator('td[data-cell="0-1"]')).toHaveCSS("text-align", "right");
  await page.getByRole("button", { name: "Copy table as Markdown" }).click();
  await expect(page.getByRole("status").first()).toContainText("Copied");
  await page.getByRole("checkbox").last().click();
  await page.getByRole("button", { name: "Copy table as CSV" }).click();
  expect(await events(page)).toEqual([
    [
      "onCopy",
      '| Tool | Cost |\n| --- | ---: |\n| **X** | `a\\|b` |\n| [tool](https://example.org) | a,"b" |',
      "markdown",
    ],
    ["onCopy", 'Tool,Cost\n[tool](https://example.org),"a,""b"""', "csv"],
  ]);
});
test("incomplete fences grow in place without reparsing a table inside code", async ({ page }) => {
  const prefix = "**Hello** world!\n\n```ts demo.ts\n";
  await mount(page, "MarkdownMessage", { text: prefix + "const x", streaming: true }, ["onCopy"]);
  const pre = await page.locator("pre").elementHandle();
  const code = "const x = 1;\n\n| a | b |\n|---|---|\n| `a|b` | 1 |";
  await update(page, { text: prefix + code });
  await expect(page.locator("table")).toHaveCount(0);
  await update(page, { text: prefix + code + "\n```", streaming: false });
  expect(await pre!.evaluate((e) => e.isConnected)).toBe(true);
  await expect(page.locator(".mmc-label")).toHaveText("demo.ts");
  await page.getByRole("button", { name: "Copy code" }).click();
  expect(await events(page)).toEqual([["onCopy", code, "code"]]);
});
test("allow only trusted schemes and validated task references", async ({ page }) => {
  await mount(
    page,
    "MarkdownMessage",
    {
      text: "[go](task:pli_1234?threadId=th4&recordId=rec) `ticket:1234` [bad](#task:pli_1234?threadId=foo&threadId=bar) [x](javascript:alert%281%29) ![image](https://example.org/img) [in](#/threads/ok) <iframe src='x'></iframe>",
      defaultRecordId: "fallback",
    },
    ["onOpenTaskReference"],
  );
  await expect(page.locator("main button")).toHaveCount(2);
  await expect(page.locator("main a")).toHaveCount(2);
  await expect(page.locator("main iframe,main img")).toHaveCount(0);
  await page.getByText("go", { exact: true }).click();
  await page.getByText("ticket:1234", { exact: true }).click();
  expect(await events(page)).toEqual([
    ["onOpenTaskReference", { rowId: "plan-item:pli_1234", threadId: "th4", recordId: "rec" }],
    ["onOpenTaskReference", { rowId: "ticket:1234", recordId: "fallback" }],
  ]);
});
test("read-only by default, sorted export follows visible rows, host reset", async ({ page }) => {
  await mount(page, "TableBlock", { table }, ["onCopy", "onRowsChange"]);
  await page.getByText("Count", { exact: true }).click();
  await page.getByText("Beta").dblclick();
  await expect(page.locator("main input")).toHaveCount(0);
  await page.getByRole("button", { name: "Copy table as CSV" }).click();
  expect(await events(page)).toEqual([["onCopy", "Name,Count\nBeta,2\nAlpha,10", "csv"]]);
  await update(page, { table: { header: ["A"], rows: [] } });
  await expect(page.getByText("No rows")).toBeVisible();
});
test("keyboard edit, cancel, tag menu, history and row deletion", async ({ page }) => {
  await mount(
    page,
    "TableBlock",
    { table, editable: true, columns: [{}, { type: "tag", options: ["10", "2"] }] },
    ["onRowsChange"],
  );
  const cell = page.locator('td[data-cell="0-0"]');
  await cell.dblclick();
  await page.locator("main input").fill("X");
  await page.keyboard.press("Escape");
  await expect(cell).toHaveText("Alpha");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await page.getByRole("option", { name: "2" }).click();
  await page.getByText("Add row").click();
  await page.keyboard.insertText("Delta");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Delta")).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(page.getByText("Delta")).toHaveCount(0);
  await page.keyboard.press("Control+Shift+z");
  await page.getByRole("checkbox", { name: "Select Delta" }).click();
  await page.getByText("Delete", { exact: true }).click();
  expect((await events(page)).at(-1)).toEqual([
    "onRowsChange",
    [
      ["Alpha", "2"],
      ["Beta", "2"],
    ],
  ]);
});
test("mobile, reduced motion and clipboard failures", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "MarkdownMessage", {
    locale: "zh",
    streaming: true,
    text: "hello\n\n| A | B | C |\n|---|---|---|\n| a | b | c |",
  });
  await expect(page.locator(".mmm-word")).toHaveCSS("animation-name", "none");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    document.execCommand = () => false;
  });
  await page.getByText("CSV", { exact: true }).click();
  await expect(page.locator(".mmc-error")).toContainText("复制失败");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("unchanged tables keep selection when the next paragraph streams in", async ({ page }) => {
  const text = "|Name|Count|\n|---|---:|\n|Alpha|2|\n|Beta|3|\n\nAnswer";
  await mount(page, "MarkdownMessage", { text, streaming: true });
  await page.getByRole("checkbox", { name: "Select Beta" }).click();
  await update(page, { text: text + " continues" });
  await expect(page.getByRole("checkbox", { name: "Select Beta" })).toBeChecked();
  await update(page, { text: text.replace("Beta", "Delta") });
  await expect(page.getByRole("checkbox", { name: "Select Delta" })).not.toBeChecked();
});

test("TSV pastes into the selection, skips locked columns and undoes as a unit", async ({ page }) => {
  await mount(
    page,
    "TableBlock",
    { table, editable: true, columns: [{}, { editable: false, type: "number" }] },
    ["onRowsChange"],
  );
  await page.locator('[data-cell="0-0"]').click();
  await page.getByRole("grid").evaluate((grid) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", "A\t1\r\nB\t2\r\n");
    grid.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData }));
  });
  await expect(page.locator('[data-cell="1-0"]')).toHaveText("B");
  await page.keyboard.press("Control+z");
  expect(await events(page)).toEqual([
    [
      "onRowsChange",
      [
        ["A", "10"],
        ["B", "2"],
      ],
    ],
    ["onRowsChange", table.rows],
  ]);
});

test("long code is keyboard scrollable, short code releases the tab stop", async ({ page }) => {
  await mount(page, "MarkdownMessage", { text: "```ts\n" + "a".repeat(400) + "\n```" });
  await expect(page.locator(".mmc-scroll")).toHaveAttribute("tabindex", "0");
  await update(page, { text: "```ts\nshort\n```" });
  await expect(page.locator(".mmc-scroll")).not.toHaveAttribute("tabindex", "0");
});

test("library detail routes switch between reference and Mauvi scenarios", async ({ page }) => {
  for (const id of ["markdown-message", "table-block"]) {
    await page.goto("http://127.0.0.1:4173/?lang=zh#components/" + id);
    const panel = page.locator(".panel-inner").filter({has:page.locator(".b5-controls")});
    await expect(panel.locator(id === "table-block" ? ".mtb-add" : ".mmc-label")).toBeVisible();
    await panel.locator(".b5-controls select").selectOption("report");
    await expect(panel.locator(".mtb-tools")).toContainText("CSV");
    if (id === "markdown-message") {
      await panel.getByText("pli_2026").click();
      await expect(panel.getByText(/已确认预订/)).toBeVisible();
    }
  }
});
