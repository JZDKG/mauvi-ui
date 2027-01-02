import { test, expect } from "@playwright/test";
import { events, fixture, mount } from "./helpers";

test("panel sections, filtered shortcuts, fallback, Escape and focus", async ({ page }) => {
  await mount(page, "CommandMenu", { variant: "panel" }, ["onRun", "onClose"]);
  const input = page.getByRole("combobox");
  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await input.press("Tab");
  await expect(page.getByRole("option", { selected: true })).toContainText("Post an update");
  await input.fill("task");
  await expect(page.getByRole("option")).toHaveCount(2);
  await input.press("Control+1");
  await input.fill("unlisted");
  await input.press("Enter");
  await input.press("Escape");
  await expect(input).toHaveValue("");
  await input.press("Escape");
  expect(await events(page)).toEqual([
    ["onRun", "create-a-task", undefined],
    ["onRun", "ask", "unlisted"],
    ["onClose"],
  ]);
});

test("only the target token is replaced and the IME owns Enter", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    window.mount(
      "ComposerCommands",
      {
        value: "",
        onChange: (value: string) => window.update({ value }),
        skills: [{ name: "review", description: "Review" }],
      },
      ["onPlan"],
    );
  });
  const input = page.getByRole("textbox");
  await input.fill("a@b foo/bar");
  await expect(page.getByRole("option")).toHaveCount(0);
  for (const [token, output] of [
    ["/pla", ""],
    ["/co", "/compact "],
    ["/rev", "/review "],
  ]) {
    const before = "开始 ";
    await input.fill(before + token + "后缀");
    await input.evaluate(
      (e: HTMLTextAreaElement, pos) => e.setSelectionRange(pos, pos),
      before.length + token.length,
    );
    await expect(page.getByRole("option")).toHaveCount(1);
    await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
    await expect(input).toHaveValue(before + token + "后缀");
    await input.press("Enter");
    await expect(input).toHaveValue(before + output + "后缀");
    await expect(input).toBeFocused();
    expect(await input.evaluate((e: HTMLTextAreaElement) => e.selectionStart)).toBe(
      before.length + output.length,
    );
  }
  expect(await events(page)).toEqual([["onPlan", "开始 后缀"]]);
});
test("workspace search cancels stale requests, retries, preserves trailing text", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    let error = true;
    window.mount(
      "ComposerCommands",
      {
        value: "",
        onChange: (value: string) => window.update({ value }),
        searchFiles: async (q: string, signal: AbortSignal) => {
          if (q === "stale") {
            window.calls.push(["started"]);
            return new Promise(
              (resolve) =>
                (signal.onabort = () => {
                  window.calls.push(["abort"]);
                  resolve([{ path: "old" }]);
                }),
            );
          }
          if (q === "src/" && error) {
            error = false;
            throw new Error("unavailable");
          }
          return [{ path: "src/App.tsx" }];
        },
      },
      [],
    );
  });
  const input = page.getByRole("textbox");
  await input.fill("See @stale");
  await expect.poll(() => events(page)).toEqual([["started"]]);
  await input.fill("See @src/next");
  await input.evaluate((e: HTMLTextAreaElement) => e.setSelectionRange(9, 9));
  await page.getByRole("button", { name: /Retry/ }).click();
  await expect(page.getByRole("option")).toHaveText(/src\/App/);
  await input.press("Tab");
  await expect(input).toHaveValue("See @src/App.tsx next");
  expect(await events(page)).toEqual([["started"], ["abort"]]);
  await input.fill("Try @src");
  await input.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
});
test("Escape keeps suggestions closed until the draft or the caret changes", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    window.mount(
      "ComposerCommands",
      {
        value: "",
        onChange: (value: string) => window.update({ value }),
        searchFiles: async () => [{ path: "src/App.tsx" }],
      },
      [],
    );
  });
  const input = page.getByRole("textbox");
  const list = page.getByRole("listbox");
  // Chromium queues select for a later frame, so it can land after the Escape that followed it.
  const lateSelect = () =>
    input.evaluate(async (el) => {
      el.dispatchEvent(new Event("select", { bubbles: true }));
      for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
    });
  await input.fill("Try @src");
  await expect(page.getByRole("option")).toHaveCount(1);
  await input.press("Escape");
  await lateSelect();
  await expect(list).toHaveCount(0);
  // Clicking past the end of the line and refocusing both leave the caret where it was.
  await input.click({ position: { x: 300, y: 24 } });
  await input.blur();
  await input.focus();
  await lateSelect();
  expect(await input.evaluate((el: HTMLTextAreaElement) => el.selectionStart)).toBe(8);
  await expect(list).toHaveCount(0);

  await input.press("ArrowLeft");
  await expect(list).toHaveCount(1);
  await input.press("ArrowRight");
  await expect(list).toHaveCount(1);
  await input.press("Escape");
  await lateSelect();
  await expect(list).toHaveCount(0);
  await input.press("/");
  await expect(list).toHaveCount(1);
});
test("dropzone validates, clamps progress, retries only failures and aborts removal", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    let count = 0;
    window.mount(
      "AttachmentTray",
      {
        variant: "dropzone",
        accept: [".pdf"],
        maxSize: 5,
        onUpload: async (file: File, report: (v: number) => void, signal: AbortSignal) => {
          window.calls.push([file.name]);
          report(1.2);
          if (!count++) throw new Error("Offline");
          return new Promise(
            (resolve) =>
              (signal.onabort = () => {
                window.calls.push(["aborted"]);
                resolve(null);
              }),
          );
        },
      },
      [],
    );
  });
  const f = (name: string, text: string) => ({
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from(text),
  });
  await page.locator("input").setInputFiles([f("a.txt", "1"), f("b.pdf", "123456"), f("c.PDF", "ok")]);
  await expect(page.getByText("Offline")).toBeVisible();
  await expect(page.locator(".mdz__retry")).toHaveCount(1);
  await page.locator(".mdz__retry").click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await page.getByRole("button", { name: "Remove c.PDF" }).click();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  expect(await events(page)).toEqual([["c.PDF"], ["c.PDF"], ["aborted"]]);
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});
test("draft keeps text when retrying and removing previews", async ({ page }) => {
  await page.goto("http://127.0.0.1:4173/?lang=en#components/attachment-tray");
  await page.locator(".b5-controls select").selectOption("draft");
  const draft = page.getByRole("textbox", { name: "Draft message" });
  await draft.fill("Keep this draft");
  await expect(page.getByRole("img", { name: "hero.png" })).toBeVisible();
  await page.getByRole("button", { name: /Retry.*report/ }).click();
  await expect(page.locator(".mui-tray-tile.err")).toHaveCount(0);
  await page.getByRole("button", { name: /Remove.*hero/ }).click();
  await expect(page.locator(".mui-tray-tile")).toHaveCount(2);
  await expect(draft).toHaveValue("Keep this draft");
  await page.locator(".b5-controls select").selectOption("disabled");
  await expect(draft).toBeDisabled();
  await expect(page.locator(".mui-tray-retry")).toBeDisabled();
});
