import { test, expect } from "@playwright/test";
import { mount, events, update } from "./helpers";

const steps = [
  { id: "a", title: "Read" },
  { id: "b", title: "Verify" },
];
const draft = {
  planId: "p",
  baseUpdatedAt: "v1",
  title: "Billing",
  items: steps.map((s) => ({
    title: s.title,
    keyId: s.id,
    prompt: "test",
    dependsOn: [] as string[],
    executorId: "dev",
    scopeFiles: ["billing.ts"],
  })),
};

test("keyboard rename, cancel, reorder, remove and append return the committed order", async ({ page }) => {
  await mount(page, "PlanDraftEditor", { defaultSteps: steps }, ["onChange", "onRun", "onCancel"]);
  const row = page.locator("li").first();
  await row.press("Enter");
  const input = page.getByLabel("Rename step 1");
  await input.fill("Discard");
  await input.press("Escape");
  await expect(row).toBeFocused();
  await expect(row).toContainText("Read");
  expect(await events(page)).toEqual([]);
  await row.locator(".mpde__name").dblclick();
  await input.fill("Review");
  await input.press("Enter");
  await expect(row).toBeFocused();
  await row.press("Alt+ArrowDown");
  await expect(page.locator("li").last()).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(row).toBeFocused();
  await row.press("Delete");
  await expect(page.locator("li")).toHaveCount(1);
  const add = page.getByLabel("Add a step at the end");
  await add.fill("Ship");
  await add.press("Enter");
  await expect(add).toBeFocused();
  await page.getByText("Run plan").click();
  expect((await events(page)).at(-1)).toEqual([
    "onRun",
    [
      { id: "a", title: "Review" },
      { id: expect.any(String), title: "Ship" },
    ],
  ]);
  await page.getByText("Cancel").click();
  expect((await events(page)).at(-1)).toEqual(["onCancel"]);
});
test("pointer drag changes order and running, retry and done are driven by host", async ({ page }) => {
  await mount(page, "PlanDraftEditor", { defaultSteps: steps }, ["onChange", "onRetry", "onRun"]);
  const grip = page.locator(".mpde__grip").first();
  const rect = (await grip.boundingBox())!;
  await page.mouse.move(rect.x + 5, rect.y + 5);
  await page.mouse.down();
  await page.mouse.move(rect.x + 5, rect.y + 52, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("li").first()).toContainText("Verify");
  await update(page, { status: "running", steps: [{ ...steps[0], status: "active" }, steps[1]] });
  await expect(page.locator("li[aria-current=step]")).toHaveCount(1);
  await expect(grip).toHaveCount(0);
  await expect(page.locator(".mpde__tail")).toHaveAttribute("inert", "");
  await page.locator(".mpde__tail input").evaluate((node) => (node as HTMLInputElement).focus());
  await expect(page.locator(".mpde__tail input")).not.toBeFocused();
  await update(page, { steps: [{ ...steps[0], status: "failed", error: "Timeout" }, steps[1]] });
  await page.getByText("Retry from here").click();
  expect((await events(page)).at(-1)).toEqual(["onRetry", "a"]);
  await update(page, { status: "done", steps: steps.map((s) => ({ ...s, status: "done", duration: 1.5 })) });
  await expect(page.getByText("Run again")).toBeVisible();
});
test("overlap, cycle guards, removal cleanup and execution settings on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(
    page,
    "PlanDraftEditor",
    {
      draft,
      executors: [
        { id: "dev", name: "Dev" },
        { id: "qa", name: "QA" },
      ],
      context: { goal: "Bill" },
    },
    ["onDraftChange", "onConfirm"],
  );
  const first = page.locator(".mpde__step").first();
  await page.getByText("Add dependencies").click();
  await first.locator("summary").click();
  await expect(first.getByRole("checkbox")).toBeDisabled();
  await page.getByText("Plan settings").click();
  await page.getByRole("combobox", { name: "Review", exact: true }).selectOption("cross");
  await expect(first.getByRole("combobox", { name: "Reviewer", exact: true })).toHaveValue("qa");
  await page.getByLabel("Concurrency").selectOption("4");
  await page.getByLabel("Require manual acceptance").check();
  await page.getByText("Plan inputs", { exact: true }).click();
  await expect(page.getByText("Bill", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await first.getByRole("button", { name: /Remove step/ }).click();
  await expect(page.locator(".mpde__step")).toHaveCount(1);
  await page.getByText("Confirm and run").click();
  expect((await events(page)).at(-1)).toMatchObject([
    "onConfirm",
    { concurrency: 4, requiresAcceptance: true, items: [{ keyId: "b", dependsOn: [] }] },
    { expectedUpdatedAt: "v1" },
  ]);
});
test("cycles and missing dependencies can be resolved in place", async ({ page }) => {
  await mount(
    page,
    "PlanDraftEditor",
    { draft: { ...draft, items: draft.items.map((s, i) => ({ ...s, dependsOn: i ? ["a"] : ["b", "x"] })) } },
    ["onConfirm"],
  );
  const confirm = page.getByText("Confirm and run");
  await expect(confirm).toBeDisabled();
  const first = page.locator("li").first();
  await first.locator("summary").click();
  await first.getByRole("checkbox").uncheck();
  await first.getByText("Remove x").click();
  await expect(confirm).toBeEnabled();
});
test("remote updates retain unsaved work, overwrite targets the viewed version, and a new plan resets", async ({
  page,
}) => {
  await mount(page, "PlanDraftEditor", { draft }, ["onDraftChange", "onConfirm", "onSave"]);
  const title = page.getByLabel("Plan title");
  await title.fill("Local");
  await update(page, { draft: { ...draft, baseUpdatedAt: "v2", title: "Remote" } });
  await expect(title).toHaveValue("Local");
  await expect(page.getByText("Confirm and run")).toBeDisabled();
  await page.evaluate(
    (d) => window.setResult("onSave", { ...d, title: "Local", baseUpdatedAt: "v3" }),
    draft,
  );
  await page.getByText("Overwrite this version").click();
  expect((await events(page)).at(-1)).toMatchObject([
    "onSave",
    { title: "Local" },
    { expectedUpdatedAt: "v2" },
  ]);
  await page.getByText("Confirm and run").click();
  expect((await events(page)).at(-1)).toMatchObject([
    "onConfirm",
    { title: "Local" },
    { expectedUpdatedAt: "v3" },
  ]);
  await title.fill("Change");
  await update(page, { draft: { ...draft, baseUpdatedAt: "v4" } });
  await page.getByText("Discard edits and reload").click();
  await expect(title).toHaveValue("Billing");
  await title.fill("Change");
  await update(page, { draft: { ...draft, planId: "new", title: "Second" } });
  await expect(title).toHaveValue("Second");
});
test("suggestions are opt-in, save precedes confirmation and forwards its receipt", async ({ page }) => {
  await mount(page, "PlanDraftEditor", { draft }, ["onRefine", "onConfirm", "onSave", "onDraftChange"]);
  await page.evaluate(() =>
    window.setResult("onRefine", [{ itemId: "a", field: "title", proposedValue: "Review" }]),
  );
  for (const button of ["Keep original", "Apply suggestions"]) {
    await page.getByLabel("Refinement").fill("Change title");
    await page.getByText("Refine", { exact: true }).click();
    await expect(page.locator("li").first()).toContainText("Read");
    await expect(page.getByText("Confirm and run")).toBeDisabled();
    await page.getByText(button).click();
  }
  await expect(page.locator("li").first()).toContainText("Review");
  await page.evaluate(
    (d) =>
      window.setResult("onSave", {
        ...d,
        items: [{ ...d.items[0], title: "Review" }, d.items[1]],
        baseUpdatedAt: "v2",
      }),
    draft,
  );
  await page.getByText("Confirm and run").click();
  expect((await events(page)).slice(-2)).toMatchObject([
    ["onSave", { items: [{ title: "Review" }, {}] }, { expectedUpdatedAt: "v1" }],
    ["onConfirm", { baseUpdatedAt: "v2" }, { expectedUpdatedAt: "v2" }],
  ]);
});
test("cancelled refinement and late responses cannot alter another version", async ({ page }) => {
  await mount(page, "PlanDraftEditor", { draft }, ["onConfirm"]);
  await page.evaluate(() =>
    window.update({
      onRefine: (_text: string, _draft: unknown, { signal }: { signal: AbortSignal }) =>
        new Promise((resolve) => {
          signal.addEventListener("abort", () => {
            document.body.dataset.aborted = "yes";
            resolve([{ itemId: "b", field: "remove", proposedValue: "" }]);
          });
        }),
    }),
  );
  await page.getByLabel("Refinement").fill("Keep me");
  await page.getByText("Refine", { exact: true }).click();
  await page.getByText("Stop", { exact: true }).click();
  await expect(page.locator("body")).toHaveAttribute("data-aborted", "yes");
  await expect(page.getByLabel("Refinement")).toHaveValue("Keep me");
  await expect(page.getByText("Apply suggestions")).toHaveCount(0);
});

test("a version rejection prevents another write until a new snapshot is viewed", async ({ page }) => {
  await mount(page, "PlanDraftEditor", { draft }, ["onConfirm"]);
  await page.evaluate(() =>
    window.update({
      onSave: async () => {
        throw Object.assign(new Error("Version changed"), { status: 409 });
      },
    }),
  );
  await page.getByLabel("Plan title").fill("Keep local");
  await page.getByText("Save draft").click();
  await expect(page.getByText("Version changed")).toBeVisible();
  await expect(page.getByText("Confirm and run")).toBeDisabled();
  await expect(page.getByText("Save draft")).toBeDisabled();
  await update(page, { draft: { ...draft, baseUpdatedAt: "v2" } });
  await expect(page.getByText("Overwrite this version")).toBeEnabled();
  await expect(page.getByLabel("Plan title")).toHaveValue("Keep local");
});
test("removal prunes dependencies and browser verification references without dropping scenarios", async ({
  page,
}) => {
  const browserVerify = {
    startCommand: "dev",
    reworkTargetItemId: "a",
    scenarios: [{ id: "keep", targetItemId: "a" }],
  };
  await mount(
    page,
    "PlanDraftEditor",
    { draft: { ...draft, items: [draft.items[0], { ...draft.items[1], dependsOn: ["a"], browserVerify }] } },
    ["onDraftChange"],
  );
  await page.getByRole("button", { name: /Remove step 1/ }).click();
  await expect(page.locator(".mpde__step")).toHaveCount(1);
  expect((await events(page)).at(-1)).toEqual([
    "onDraftChange",
    {
      ...draft,
      items: [
        {
          ...draft.items[1],
          dependsOn: [],
          browserVerify: { startCommand: "dev", scenarios: [{ id: "keep" }] },
        },
      ],
    },
  ]);
});
