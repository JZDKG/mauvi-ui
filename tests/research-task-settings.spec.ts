import { expect, test, type Page } from "@playwright/test";
import { mount, events, update } from "./helpers";

const draft = {
  enabled: true,
  text: "  Test keyboard navigation  ",
  verifyCommand: " npm test ",
  model: "one",
  reasoningEffort: "medium",
  maxSteps: "40",
  brief: { scope: "  Login ", inputs: " ", acceptance: " Tab " },
};
const props = {
  workspace: "demo",
  executors: [
    { id: "builtin", label: "Internal" },
    { id: "cli", label: "CLI" },
    { id: "old", label: "Offline", available: false },
  ],
  models: [
    { id: "one", label: "First", efforts: ["low", "medium", "high"] },
    { id: "two", label: "Second", efforts: ["low"] },
  ],
  defaultValue: draft,
};
const button = (page: Page) => page.locator("button[type=submit]");
const combo = (page: Page, name: string) => page.getByRole("combobox", { name: new RegExp("^" + name) });
const send = (page: Page) => button(page).click();

test("trim optional fields and preserve zero, reviewer does not override model", async ({ page }) => {
  await mount(page, "ResearchTaskSettings", props, ["onSubmit"]);
  await page.evaluate(() => window.setResult("onSubmit", true));
  await combo(page, "Reviewer").click();
  await expect(page.getByRole("option", { name: "Offline" })).toBeDisabled();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.getByText("More options").click();
  await combo(page, "Auto-fix").click();
  await page.getByRole("option", { name: "0", exact: true }).click();
  await send(page);
  expect(await events(page)).toEqual([
    [
      "onSubmit",
      {
        mode: "new_ticket",
        idempotencyKey: expect.any(String),
        text: draft.text.trim(),
        model: "one",
        reasoningEffort: "medium",
        maxSteps: 40,
        researchTask: {
          verifyCommand: "npm test",
          reviewExecutorId: "cli",
          maxAutoReviewFixes: 0,
          brief: { scope: "Login", acceptance: "Tab" },
        },
      },
      {},
    ],
  ]);
  await expect(page.getByLabel("Task goal")).toHaveValue("");
});
test("external developer suppresses internal fields and restores them on return", async ({ page }) => {
  await mount(page, "ResearchTaskSettings", { ...props, defaultValue: { ...draft, maxSteps: "999" } }, [
    "onSubmit",
  ]);
  const dev = combo(page, "Developer");
  await dev.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Escape");
  await expect(dev).toBeFocused();
  await expect(dev).toHaveAttribute("aria-expanded", "false");
  await dev.press("c");
  await expect(combo(page, "Model")).toHaveCount(0);
  await page.getByRole("switch").click();
  await expect(combo(page, "Model")).toContainText("First");
  await expect(page.getByRole("radio", { name: "Medium" })).toBeChecked();
  await page.getByRole("switch").click();
  await send(page);
  expect((await events(page))[0][1]).toEqual({
    mode: "new_ticket",
    idempotencyKey: expect.any(String),
    text: draft.text.trim(),
    researchTask: {
      verifyCommand: "npm test",
      executorId: "cli",
      brief: { scope: "Login", acceptance: "Tab" },
    },
  });
});
test("validate context, IME Escape, verification and hidden steps, reject stale options", async ({
  page,
}) => {
  await mount(
    page,
    "ResearchTaskSettings",
    { ...props, workspace: "", defaultValue: { ...draft, maxSteps: "1.2", verifyCommand: " " } },
    ["onSubmit"],
  );
  await send(page);
  await expect(page.getByRole("button", { name: "Choose workspace" })).toBeFocused();
  await update(page, { workspace: "a" });
  await send(page);
  const verify = page.getByLabel("Verification command");
  await expect(verify).toBeFocused();
  await verify.fill("npm test");
  await verify.dispatchEvent("keydown", { key: "Escape", isComposing: true });
  await expect(verify).toHaveValue("npm test");
  await verify.press("Escape");
  await expect(verify).toHaveValue("");
  await verify.fill("npm test");
  await page.getByText("More options").click();
  await send(page);
  await expect(page.getByLabel("Step limit")).toBeFocused();
  await page.getByLabel("Step limit").fill("200");
  await combo(page, "Developer").press("c");
  await update(page, { executors: [] });
  await send(page);
  await expect(combo(page, "Developer")).toHaveAttribute("aria-invalid", "true");
  expect(await events(page)).toHaveLength(0);
});
test("controlled mode drops obsolete effort on model change, disabled research omits task", async ({
  page,
}) => {
  await mount(
    page,
    "ResearchTaskSettings",
    { ...props, value: { ...draft, enabled: false }, workspace: "" },
    ["onSubmit", "onChange"],
  );
  await combo(page, "Model").press("s");
  const next = (await events(page))[0][1] as Record<string, unknown>;
  expect(next.model).toBe("two");
  expect(next.reasoningEffort).toBeUndefined();
  await expect(combo(page, "Model")).toContainText("First");
  await update(page, { value: next });
  await send(page);
  expect((await events(page))[1][1]).toEqual({
    mode: "new_ticket",
    idempotencyKey: expect.any(String),
    text: draft.text.trim(),
    model: "two",
    maxSteps: 40,
  });
});
test("suppress duplicates, preserve draft and key on retry, abort on workspace change", async ({ page }) => {
  await mount(page, "ResearchTaskSettings", props);
  await page.evaluate(() =>
    window.update({
      onSubmit: (r: unknown, s: AbortSignal) => {
        window.calls.push([r]);
        if (window.calls.length === 1) throw Error("offline");
        return new Promise<void>((resolve) =>
          s.addEventListener("abort", () => {
            window.calls.push(["aborted"]);
            resolve();
          }),
        );
      },
    }),
  );
  await send(page);
  await expect(button(page)).toHaveText("Retry");
  await send(page);
  await page.locator("form").evaluate((f) => (f as HTMLFormElement).requestSubmit());
  await expect(button(page)).toBeDisabled();
  const calls = await events(page);
  expect(calls).toHaveLength(2);
  expect(calls[1]).toEqual(calls[0]);
  await update(page, { workspace: "other" });
  await expect(button(page)).toBeEnabled();
  expect((await events(page))[2]).toEqual(["aborted"]);
  await expect(page.getByLabel("Task goal")).toHaveValue(draft.text);
});
