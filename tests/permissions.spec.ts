import { test, expect, type Page } from "@playwright/test";
import { mount, events, fixture, update } from "./helpers";

test.use({ contextOptions: { reducedMotion: "reduce" } });
async function withHost(page: Page, component: string) {
  await fixture(page);
  await page.evaluate((name) => {
    window.mount(name, { value: name === "ChatComposer" ? "keep this draft" : undefined }, []);
    const receivePermission = (
      threadId: string,
      permissionVersion: number,
      fullAccessActive = false,
      mode = "request_approval",
    ) => {
      window.update({
        permissionHost: {
          threadId,
          state: { permissionVersion, fullAccessActive, mode, fullAccessAvailable: true },
          apply: async (next: string, { expectedVersion }: { expectedVersion: number }) => {
            window.calls.push([next, expectedVersion]);
          },
          confirmFullAccess: ({
            expectedVersion,
            signal,
          }: {
            expectedVersion: number;
            signal: AbortSignal;
          }) =>
            new Promise<void>((resolve, reject) => {
              window.calls.push(["confirm", threadId, expectedVersion]);
              signal.addEventListener("abort", () => window.calls.push(["abort"]));
              Object.assign(window, { finishPermission: resolve, failPermission: reject });
            }),
        },
      });
    };
    Object.assign(window, { receivePermission });
    receivePermission("a", 3);
  }, component);
}
declare global {
  interface Window {
    receivePermission: (id: string, version: number, active?: boolean, mode?: string) => void;
    finishPermission: () => void;
    failPermission: () => void;
  }
}
for (const name of ["AutonomyDial", "ChatComposer"]) {
  const chat = name === "ChatComposer";
  test(
    name + " waits for host readback, ignores duplicate selections and aborts on Escape",
    async ({ page }) => {
      await withHost(page, name);
      const trigger = page.locator(".mc-approval");
      const choices = page.getByRole(chat ? "option" : "radio");
      const checked = chat ? "aria-selected" : "aria-checked";
      if (chat) await trigger.click();
      await choices.last().click();
      await expect(choices.last()).toHaveAttribute("aria-busy", "true");
      await expect(choices.last()).toBeDisabled();
      await choices.last().dispatchEvent("click");
      await expect(choices.first()).toHaveAttribute(checked, "true");
      await page.keyboard.press("Escape");
      await expect.poll(() => events(page)).toEqual([["confirm", "a", 3], ["abort"]]);
      await page.evaluate(() => window.finishPermission());
      if (chat) {
        await expect(page.getByRole("textbox")).toHaveValue("keep this draft");
        await expect(trigger).toBeFocused();
        await trigger.click();
      }
      await choices.last().click();
      await page.evaluate(() => window.finishPermission());
      await expect(choices.first()).toHaveAttribute(checked, "true");
      await page.evaluate(() => window.receivePermission("a", 4, true));
      if (chat) {
        await expect(trigger).toHaveAccessibleName("Full access");
        await trigger.click();
      }
      await expect(choices.last()).toHaveAttribute(checked, "true");
      await choices.nth(1).click();
      await expect(choices.last()).toHaveAttribute(checked, "true");
      expect((await events(page)).at(-1)).toEqual(["approve_for_me", 4]);
      await page.evaluate(() => window.receivePermission("a", 5, false, "approve_for_me"));
      if (chat) await expect(trigger).toHaveAccessibleName("Approve for me");
      else await expect(choices.nth(1)).toHaveAttribute(checked, "true");
    },
  );
  test(
    name + " blocks missing desktop receiver, pending revocation, failed cleanup and stale results",
    async ({ page }) => {
      await withHost(page, name);
      const choices = page.getByRole(chat ? "option" : "radio");
      if (chat) await page.locator(".mc-approval").click();
      await choices.last().click();
      await page.evaluate(() => window.receivePermission("b", 3));
      await expect.poll(() => events(page)).toContainEqual(["abort"]);
      await page.evaluate(() => {
        window.receivePermission("a", 3);
        window.failPermission();
      });
      await expect(page.getByText(/Could not change permissions/)).toHaveCount(0);
      for (const status of ["none", "pending", "cleanup_failed", "loading"]) {
        await page.evaluate((status) => {
          window.update({
            permissionHost: {
              threadId: "a",
              state:
                status === "loading"
                  ? undefined
                  : {
                      permissionVersion: 4,
                      mode: "request_approval",
                      fullAccessActive: false,
                      fullAccessAvailable: true,
                      revocation: status === "none" ? undefined : { status },
                    },
              confirmFullAccess: status === "none" ? undefined : () => window.calls.push(["unexpected"]),
            },
          });
        }, status);
        await expect(choices.last()).toHaveAttribute("aria-disabled", "true");
        await choices.last().evaluate((e) => (e as HTMLElement).click());
      }
      expect(await events(page)).toEqual([["confirm", "a", 3], ["abort"]]);
    },
  );
}
test("controlled approval cannot change the submitted value before readback", async ({ page }) => {
  await mount(page, "ChatComposer", { approval: "ask", value: "hello" }, [
    "onApprovalChange",
    "onSubmitPrompt",
  ]);
  await page.locator(".mc-approval").click();
  await page.getByRole("option").last().click();
  await expect(page.locator(".mc-approval")).toHaveAccessibleName("Request approval");
  await page.getByRole("textbox").press("Enter");
  expect((await events(page))[1][3]).toMatchObject({ approval: "ask" });
});
test("dial preserves legacy ordering and policy locks while supporting controlled pins", async ({ page }) => {
  await mount(
    page,
    "AutonomyDial",
    {
      value: 2,
      pinned: [],
      actions: [
        { id: "a", label: "Read", autoFrom: 1 },
        { id: "b", label: "Pay", locked: true, autoFrom: 2 },
      ],
    },
    ["onChange", "onPinnedChange"],
  );
  await page.getByRole("radio").last().click();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await update(page, { value: 0 });
  await expect(page.locator(".mad-group").first()).toContainText("Read");
  await page.locator(".mad-pin").first().click();
  await expect(page.locator(".mad-pin").first()).toHaveAttribute("aria-pressed", "false");
  await update(page, { pinned: ["a"] });
  await expect(page.locator(".mad-group").last().locator("li")).toHaveCount(2);
  await expect(page.locator(".mad-pin").last()).toBeDisabled();
  expect(await events(page)).toEqual([
    ["onChange", 0],
    ["onPinnedChange", ["a"]],
  ]);
});

test("new thread defers sending until an active desktop readback and keeps canceled drafts", async ({
  page,
}) => {
  await fixture(page);
  await page.evaluate(() => {
    window.mount(
      "ChatComposer",
      {
        value: "new draft",
        newThread: {
          draftId: "one",
          confirmFullAccess: (signal: AbortSignal) =>
            new Promise((resolve) => {
              window.calls.push(["native"]);
              Object.assign(window, { finishPermission: () => resolve({ fullAccessActive: true }) });
              signal.addEventListener("abort", () => window.calls.push(["abort"]));
            }),
        },
      },
      ["onSubmitPrompt"],
    );
  });
  const trigger = page.locator(".mc-approval"),
    field = page.getByRole("textbox");
  await trigger.click();
  await page.getByRole("option").last().click();
  await trigger.click();
  await expect(page.getByRole("option", { selected: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await field.press("Enter");
  await expect(page.locator(".mc-preflight")).toBeVisible();
  await field.press("Escape");
  await page.evaluate(() => window.finishPermission());
  await expect(field).toHaveValue("new draft");
  expect(await events(page)).toEqual([["native"], ["abort"]]);
  await field.press("Enter");
  await page.evaluate(() => window.finishPermission());
  await expect(field).toHaveValue("");
  expect((await events(page)).at(-1)?.[3]).toMatchObject({ approval: "full" });
});
