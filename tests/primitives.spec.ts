import { expect, test, type Page } from "@playwright/test";
import { events, mount } from "./helpers";

const table = "|A|B|\n|-|-|\n|1|2|";
// component, props, copy button, copied text
const copyable: [string, Record<string, unknown>, string | RegExp, string][] = [
  ["CodeBlock", { code: "a = 1", filename: "a.py" }, "Copy code from a.py", "a = 1"],
  ["DiffView", { files: [{ path: "a.ts", lines: [{ type: "add", text: "x" }] }] }, "Copy diff for a.ts", "x"],
  ["TerminalView", { lines: [{ type: "output", text: "done" }] }, /copy/i, "done"],
  ["StreamingText", { text: "Hello", autoStart: false }, /copy/i, "Hello"],
  ["MarkdownMessage", { text: "```js\nlet b\n```" }, "Copy code", "let b"],
  ["MarkdownMessage", { text: table }, "Copy table as CSV", "A,B\n1,2"],
  ["ToolCallCard", { name: "run", summary: "", status: "done", defaultOpen: true, args: { c: 1 } }, /copy arguments/i, '{\n  "c": 1\n}'],
  ["ToolCallCard", { variant: "compact", name: "run", summary: "", status: "done", defaultOpen: true, args: { c: 1 } }, /copy arguments/i, '{\n  "c": 1\n}'],
  ["ApprovalCard", { title: "Deploy", command: "make deploy" }, "Copy command", "make deploy"],
  ["AIAnswer", { text: "Answer", streaming: false }, "Copy", "Answer"],
  ["MessageActions", { text: "Message" }, "Copy", "Message"],
  ["ScheduleCard", { name: "Daily", cron: "0 9 * * *" }, /copy/i, "0 9 * * *"],
  ["ArtifactPreview", { tabs: { code: { content: "let d" } } }, "Copy artifact", "let d"],
];

/** Refuse the clipboard API, and record what the older command copies. */
async function refuseClipboard(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new DOMException("Refused", "NotAllowedError")) },
    });
    document.addEventListener("copy", () => {
      const field = document.activeElement;
      window.calls.push(["copied", field instanceof HTMLTextAreaElement ? field.value : ""]);
    });
  });
}

test("every copy button still works where the clipboard API is refused", async ({ page }) => {
  for (const [name, props, label, text] of copyable) {
    await test.step(name, async () => {
      await mount(page, name, props);
      await refuseClipboard(page);
      // Details may be folded away.
      await page.evaluate(() => document.querySelectorAll("details").forEach((el) => (el.open = true)));
      const button = page.getByRole("button", { name: label }).first();
      await button.click();
      await expect.poll(() => events(page), name).toEqual([["copied", expect.stringContaining(text)]]);
      await expect(page.getByRole("status").filter({ hasText: /copied/i }), name).toHaveCount(1);
      await expect(page.locator("textarea[readonly]")).toHaveCount(0);
      // The fallback borrows the focus and must give it back.
      expect(await page.evaluate(() => document.activeElement?.tagName), name).toBe("BUTTON");
    });
  }
});

test("copying works inside a modal dialog, where the rest of the page is inert", async ({ page }) => {
  await mount(page, "CodeBlock", { code: "a = 1" });
  await refuseClipboard(page);
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    document.body.append(dialog);
    dialog.append(document.querySelector("main")!);
    dialog.showModal();
  });
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect.poll(() => events(page)).toEqual([["copied", "a = 1"]]);
});

test("copying the same thing twice is announced twice", async ({ page }) => {
  await mount(page, "ScheduleCard", { name: "Daily", cron: "0 9 * * *" });
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} } });
  });
  const status = page.getByRole("status").first();
  const button = page.getByRole("button", { name: /copy/i }).first();
  await button.click();
  await expect(status).toHaveText("Copied");
  const first = await status.evaluate((el) => el.textContent);
  await button.click();
  await expect.poll(() => status.evaluate((el) => el.textContent)).not.toBe(first);
  await expect(status).toHaveText("Copied");
});

test("the latest copy decides the result, and new content clears it", async ({ page }) => {
  await mount(page, "ArtifactPreview", { tabs: { code: { content: "one" }, document: { sections: [] } } });
  await page.evaluate(() => {
    const pending: (() => void)[] = [];
    Object.assign(window, { pending });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => new Promise<void>((_, reject) => pending.push(() => reject(new Error("late")))) },
    });
    document.execCommand = () => false;
  });
  await page.getByRole("button", { name: "Copy artifact" }).click();
  await page.getByRole("tab", { name: "Code" }).click();
  await page.evaluate(() => (window as unknown as { pending: (() => void)[] }).pending[0]());
  await expect(page.getByRole("status")).not.toContainText("failed");
});

test("code keeps its colours when a URL or a multi-line string appears", async ({ page }) => {
  await mount(page, "MarkdownMessage", {
    text: "```bash\ncurl https://example.com/a # note\n```\n\n```ts\nconst a = `one\n  // two`; this.#id\n```",
  });
  await expect(page.locator(".mmc-t-com")).toHaveText(["# note"]);
  await expect(page.locator(".mmc-t-str")).toHaveText(["`one", "  // two`"]);
  await mount(page, "CodeBlock", { variant: "shell", code: "curl https://example.com/a" });
  await expect(page.locator(".mui-cb-com")).toHaveCount(0);
});

const versions = ["v1", "v2"].map((version) => ({ version, tabs: { code: { content: version } } }));
const openVersions = async (page: Page) => {
  await page.locator("button[aria-haspopup=listbox]").first().click();
  await expect(page.getByRole("listbox")).toBeVisible();
};

test("Escape closes one layer at a time, and not while text is being composed", async ({ page }) => {
  await mount(page, "ArtifactPreview", { versions });
  await page.evaluate(() => window.also("UsageChart", { data7: [{ label: "Monday", value: 1 }] }));
  await openVersions(page);
  await page.evaluate(() =>
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, isComposing: true })),
  );
  await expect(page.getByRole("listbox")).toBeVisible();
  const bar = page.getByRole("img", { name: "Monday: 1 tokens" });
  await bar.hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.locator("button[aria-haspopup=listbox]").first()).toBeFocused();
});

test("a popover leaves a surrounding dialog open", async ({ page }) => {
  await mount(page, "ModelPicker", { models: [{ id: "a", name: "A" }, { id: "b", name: "B" }] });
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    document.body.append(dialog);
    dialog.append(document.querySelector("main")!);
    dialog.showModal();
  });
  await page.locator("button[aria-haspopup]").first().click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.locator("dialog")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).not.toHaveAttribute("open");
});

test("menus loop, and moving through a list does not scroll the page", async ({ page }) => {
  const models = Array.from({ length: 30 }, (_, i) => ({ id: "m" + i, name: "Model " + i }));
  await mount(page, "ModelPicker", { models, defaultValue: "m0" });
  await page.evaluate(() => {
    document.querySelector("main")!.style.paddingBlock = "100vh";
  });
  const trigger = page.locator("button[aria-haspopup]").first();
  await trigger.evaluate((el) => window.scrollTo(0, scrollY + el.getBoundingClientRect().top - innerHeight + 120));
  await trigger.evaluate((el: HTMLElement) => {
    el.focus({ preventScroll: true });
  });
  await page.keyboard.press("ArrowDown");
  const search = page.getByRole("combobox");
  await expect(search).toBeFocused();
  const top = await page.evaluate(() => scrollY);
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowDown");
  expect(await page.evaluate(() => scrollY)).toBe(top);
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("option", { name: "Model 29" })).toHaveAttribute("data-row", "29");
  await expect(search).toHaveAttribute("aria-activedescendant", /-opt-29$/);
});

test("the model menu closes when the focus moves on", async ({ page }) => {
  await mount(page, "ModelPicker", { variant: "metrics" });
  const trigger = page.getByRole("button", { name: /^Model/ });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.locator("#outside").focus();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#outside")).toBeFocused();
});

test("a tooltip shown on hover closes on Escape wherever the focus is", async ({ page }) => {
  await mount(page, "AIAnswer", {
    text: "Fact [1]",
    streaming: false,
    sources: [{ title: "Source", domain: "example.com" }],
  });
  await page.getByRole("button", { name: /Source/ }).first().hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
});
