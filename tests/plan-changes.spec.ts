import { test, expect } from "@playwright/test";
import { mount, update, events } from "./helpers";

const change = {
  id: "c",
  title: "Check layout",
  changeKind: "supplement",
  status: "pending_confirmation",
  targetItemId: "a",
  updatedAt: "v2",
  proposedItem: {
    verifyCommand: "",
    browserVerify: { readyPath: "/new", viewport: { height: 820, width: 390 } },
    dependsOn: ["b"],
  },
};
const handoff = {
  id: "h",
  planItemId: "a",
  status: "pending_confirmation",
  fromExecutorId: "X",
  toExecutorId: "Y",
  reviewId: "r1",
  findings: ["Check width"],
  actions: [{ kind: "review", label: "Recheck", status: "pending" }],
};
const plan = {
  id: "p",
  items: [
    {
      id: "a",
      title: "Page",
      dependsOn: ["c"],
      verifyCommand: "npm test",
      browserVerify: { readyPath: "/old", viewport: { width: 390, height: 820 } },
    },
    { id: "b", title: "Design" },
    { id: "c", title: "Copy" },
  ],
  changes: [change],
  handoffs: [handoff],
};

test("diff commands, assignment and browser fields, preserving the version for all three decisions", async ({
  page,
}) => {
  await mount(page, "PlanChanges", { plan }, ["onAction"]);
  const article = page.locator("[data-change-id]");
  await expect(article.locator("del")).toHaveText(["Copy", "npm test", "/old"]);
  await expect(article.locator("ins")).toHaveText(["Copy, Design", "Removed", "/new"]);
  for (const label of ["Confirm change", "Next release", "Cancel change"])
    await article.getByRole("button", { name: label + " Check layout" }).click();
  expect(await events(page)).toEqual(
    ["confirm", "defer", "cancel"].map((action) => [
      "onAction",
      { kind: "change", planId: "p", changeId: "c", expectedUpdatedAt: "v2", action },
      {},
    ]),
  );
  await expect(article.getByText("Needs review")).toBeVisible();
  await update(page, {
    plan: { ...plan, changes: [{ ...change, changeKind: "independent", materializedItemId: "a" }] },
  });
  await expect(article.locator("ins").first()).toHaveText("Design");
});

test("handoff receipts stay independent and confirmed work locks when dispatched", async ({ page }) => {
  await mount(page, "PlanChanges", { plan }, ["onAction"]);
  const buttons = page.locator("[data-handoff-id] button");
  await buttons.first().click();
  await buttons.last().click();
  expect(await events(page)).toEqual(
    ["confirm", "cancel"].map((action) => [
      "onAction",
      { kind: "handoff", planId: "p", planItemId: "a", handoffId: "h", action },
      {},
    ]),
  );
  const confirmed = {
    ...change,
    status: "confirmed",
    materializedItemId: "a",
    history: [
      { at: "t1", summary: "Before", status: "confirmed", priorSnapshot: { verifyCommand: "original" } },
    ],
  };
  await update(page, {
    plan: {
      ...plan,
      changes: [confirmed],
      handoffs: [
        { ...handoff, status: "completed", actions: [{ ...handoff.actions[0], status: "completed" }] },
      ],
    },
  });
  await expect(page.locator("[data-handoff-id] button")).toHaveCount(0);
  await expect(page.getByText("Handed off")).toBeVisible();
  await expect(page.getByText("original")).toBeVisible();
  const decisions = page.locator("[data-change-id] button");
  await expect(decisions).toHaveCount(2);
  await update(page, {
    plan: { ...plan, changes: [confirmed], items: [{ ...plan.items[0], ticketId: "t" }] },
  });
  await expect(decisions).toHaveCount(0);
  await update(page, { plan: { ...plan, changes: [{ ...change, status: "deferred" }] } });
  await expect(decisions).toHaveText("Cancel change");
  await update(page, { plan: { id: "p" } });
  await expect(page.locator(".mpcr")).toHaveCount(0);
});

test("read-only, rejection, host busy and superseded asynchronous decisions", async ({ page }) => {
  await mount(page, "PlanChanges", { plan });
  const buttons = page.locator("article button");
  await expect(buttons).toHaveCount(0);
  await page.evaluate(() =>
    window.update({
      busy: true,
      onAction: async () => {
        throw Error("internal");
      },
    }),
  );
  await expect(buttons.first()).toBeDisabled();
  await update(page, { busy: false });
  await buttons.first().click();
  await expect(page.getByRole("alert")).toHaveText("Could not submit. Try again.");
  await page.evaluate(() =>
    window.update({
      onAction: (_: unknown, signal: AbortSignal) =>
        new Promise((_, reject) =>
          signal.addEventListener("abort", () => {
            window.calls.push(["aborted"]);
            reject(Error());
          }),
        ),
    }),
  );
  await buttons.last().click();
  await expect(buttons.first()).toBeDisabled();
  await update(page, { plan: { ...plan, changes: [{ ...change, updatedAt: "v3" }] } });
  await expect(buttons.first()).toBeEnabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(await events(page)).toEqual([["aborted"]]);
});

test("dependency chart highlights adjacent tasks, handles overruns and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const steps = [
    { id: "a", title: "Read", start: 0, plan: 10000, cost: 0.03 },
    { id: "b", title: "Write", plan: 20000, deps: ["a"] },
    { id: "c", title: "Review", plan: 10000, deps: ["b"] },
  ];
  await mount(page, "PlanChanges", { mode: "actual", now: 15000, steps, budget: 0.02 });
  await expect(page.getByText("+5s behind")).toBeVisible();
  await expect(page.locator(".mpch__bar[data-kind=over]")).toHaveCount(1);
  const rows = page.getByRole("listitem");
  await rows.first().focus();
  await expect(page.locator(".mpch__cost")).toHaveText("$0.03");
  await page.keyboard.press("Tab");
  await expect(page.locator(".mpch__link")).toHaveCount(2);
  await expect(rows.last()).toHaveAccessibleName("Review: starts in about 0:20");
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator(".mpch__task")).toBeHidden();
  expect(await page.locator(".mpch").evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
  await update(page, { steps: [{ ...steps[0], end: 8000 }], now: 8000 });
  await expect(page.getByText("2s early")).toBeVisible();
  await expect(page.locator(".mpch__now")).toHaveCount(0);
});
