import { test, expect, type Page } from "@playwright/test";
import { events, mount, update } from "./helpers";

const ticket = { id: "t", title: "Checkout", status: "ready" };
const report = {
  assignmentId: "assignment",
  outcome: "ready",
  resultKind: "final",
  stepsUsed: 12,
  toolCalls: 8,
  activeMs: 94000,
  summary: "Private transcript",
};
const target = { verificationId: "check-12345678", commit: "abcdef012345" };
const props = { ticket, report, requiresAcceptance: true, acceptanceTarget: target };
const accept = (page: Page) => page.getByRole("button", { name: /Accept result/ });
const start = (page: Page) => mount(page, "TicketResultPanel", props, ["onAccept", "onChanged"]);

test("ticket result shows execution facts, distinguishes checks from explicit acceptance", async ({
  page,
}) => {
  await start(page);
  await page.evaluate(() => window.setResult("onAccept", true));
  const root = page.locator(".mtr");
  await expect(root.locator("dd")).toHaveText(["12", "1m 34s", "8"]);
  await expect(root).not.toContainText("Private transcript");
  await expect(root).toContainText("12345678 · abcdef01");
  await page.keyboard.press("a");
  expect(await events(page)).toEqual([]);
  await accept(page).focus();
  await accept(page).dispatchEvent("keydown", { key: "a", isComposing: true });
  await page.keyboard.press("Control+a");
  expect(await events(page)).toEqual([]);
  await page.keyboard.press("a");
  await expect(page.getByRole("status")).toHaveText("Result accepted");
  expect((await events(page)).map((x) => x.slice(0, 3))).toEqual([["onAccept", "t", target], ["onChanged"]]);
  await expect(accept(page)).toHaveCount(0);
  await update(page, { ticket: { ...ticket, status: "accepted", lifecycle: { endedOutcome: "dropped" } } });
  await expect(root).toContainText("Dropped");
  await expect(root).not.toContainText("Result accepted");
});

test("direct delivery, waiting, missing or invalid targets and non-ready reports", async ({ page }) => {
  await start(page);
  for (const patch of [
    { requiresAcceptance: false },
    { ticket: { ...ticket, status: "open" } },
    { ticket: { ...ticket, status: "cancelled" } },
    { ticket: { ...ticket, status: "accepted", lifecycle: { endedOutcome: "dropped" } } },
    { waitStatus: { label: "Checking" } },
    { acceptanceTarget: undefined },
    { acceptanceTarget: { verificationId: "  " } },
    ...["failed", "interrupted", "cancelled"].map((outcome) => ({ report: { ...report, outcome } })),
  ]) {
    await update(page, { ...props, waitStatus: undefined, ...patch });
    await expect(accept(page)).toHaveCount(0);
  }
  await update(page, { ...props, disabled: true });
  await expect(accept(page)).toBeDisabled();
  await update(page, {
    ...props,
    disabled: false,
    report: undefined,
    acceptanceTarget: { verificationId: null },
  });
  await expect(page.getByText(/Refresh to load/)).toBeVisible();
  await accept(page).click();
  expect((await events(page))[0].slice(0, 3)).toEqual(["onAccept", "t", { verificationId: null }]);
  await update(page, { ticket: undefined });
  await expect(page.getByRole("status")).toHaveText("No results yet.");
});

test("accepted status cannot authorize a different verification or commit", async ({ page }) => {
  await start(page);
  await update(page, { ticket: { ...ticket, status: "accepted" }, acceptedTarget: target });
  await expect(accept(page)).toHaveCount(0);
  await update(page, { acceptanceTarget: { ...target, commit: "abcdef019999" } });
  await expect(accept(page)).toBeEnabled();
  await update(page, { acceptanceTarget: { ...target, verificationId: "new-12345678" } });
  await expect(accept(page)).toBeEnabled();
});

test("409 requests a refresh and only a new version can be accepted", async ({ page }) => {
  await start(page);
  await page.evaluate(() =>
    window.update({
      onAccept: () => {
        throw { status: 409 };
      },
    }),
  );
  await accept(page).click();
  await expect(accept(page)).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("changed");
  expect(await events(page)).toEqual([["onChanged"]]);
  await update(page, { report: { ...report, stepsUsed: 15 } });
  await expect(accept(page)).toBeDisabled();
  await update(page, { acceptanceTarget: { verificationId: "v2" } });
  await expect(accept(page)).toBeEnabled();
  await page.evaluate(() =>
    window.update({
      onAccept: () => {
        throw Error();
      },
    }),
  );
  await accept(page).click();
  await expect(page.getByRole("alert")).toContainText("failed");
  await page.evaluate(() => window.update({ onAccept: () => Promise.resolve() }));
  await expect(page.locator(".mtr__btn[data-pressed]")).toHaveCount(0);
  await accept(page).click();
  await expect(page.getByRole("status")).toHaveText("Result accepted");
});

test("double activation is locked, switching versions aborts and ignores late success", async ({ page }) => {
  await start(page);
  await page.evaluate(() =>
    window.update({
      onAccept: async (_: string, t: unknown, signal: AbortSignal) => {
        window.calls.push(["started", t]);
        await new Promise<void>((resolve) =>
          signal.addEventListener("abort", () => {
            window.calls.push(["aborted"]);
            resolve();
          }),
        );
      },
    }),
  );
  await accept(page).evaluate((e) => {
    (e as HTMLButtonElement).click();
    (e as HTMLButtonElement).click();
  });
  await expect(page.getByText("Submitting…")).toBeVisible();
  await update(page, { acceptanceTarget: { ...target, commit: "new" } });
  await expect(accept(page)).toBeEnabled();
  expect(await events(page)).toEqual([["started", target], ["aborted"]]);
  await expect(page.getByText("Result accepted")).toHaveCount(0);
});
