import { expect, test, type Page } from "@playwright/test";
import { mount, events, update } from "./helpers";

const states = ["waiting_user", "interrupted", "failed", "queued", "running", "completed", "cancelled"];
const items = states.map((state, i) => ({
  state,
  id: String(i),
  title: "Job " + i,
  detail: "Note " + i,
  workspace: "~/repo",
  hasPendingApproval: i === 0,
}));
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const row = (p: Page, i: number) => p.getByRole("button", { name: new RegExp("^Job " + i + "\\b") });
async function filter(page: Page, i: number) {
  await page.getByRole("combobox", { name: "Filter by status" }).click();
  await page
    .getByRole("option")
    .nth(i + 1)
    .click();
}
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});
test("history filters all seven states, preserves zero-based IDs and restores the selected task", async ({
  page,
}) => {
  await mount(page, "AgentQueue", { mode: "history", items, pageSize: 2, pageSizes: [2, 4] }, ["onSelect"]);
  await row(page, 0).click();
  await expect(page.getByText("Note 0")).toBeVisible();
  await button(page, "Next page").click();
  await expect(row(page, 2)).toBeVisible();
  await page.getByLabel("Rows per page").selectOption("4");
  await expect(row(page, 0)).toHaveAttribute("aria-current", "true");
  await expect(row(page, 3)).toBeVisible();
  for (let i = 0; i < states.length; i++) {
    await filter(page, i);
    await expect(row(page, i)).toBeVisible();
    await expect(page.locator(".mth-row")).toHaveCount(1);
  }
  await button(page, "Locate task · Job 0").click();
  await expect(row(page, 0)).toBeFocused();
  await expect(page.getByText("Note 0")).toBeVisible();
  expect(await events(page)).toEqual([["onSelect", items[0]]]);
  await update(page, { items: [] });
  await expect(page.getByText("No tasks yet")).toBeVisible();
});
test("cursor navigation cancels stale requests and retries the exact failed page without looping", async ({
  page,
}) => {
  await mount(page, "AgentQueue", { mode: "history" });
  await page.evaluate(() => {
    let first = true;
    window.update({
      loadPage: async (q: { cursor?: string; state?: string }, s: AbortSignal) => {
        window.calls.push([q]);
        if (!q.state)
          return new Promise((resolve) =>
            s.addEventListener("abort", () => {
              window.calls.push(["aborted"]);
              resolve({ items: [{ id: "stale", title: "Stale", state: "queued" }] });
            }),
          );
        if (q.cursor && first) {
          first = false;
          throw Error("offline");
        }
        const id = q.cursor ? "2" : "1";
        return { items: [{ id, title: "Job " + id, state: q.state }], nextCursor: "repeat" };
      },
    });
  });
  await filter(page, 3);
  await row(page, 1).click();
  await button(page, "Next page").click();
  await button(page, "Retry").click();
  await expect(row(page, 2)).toBeVisible();
  await expect(button(page, "Next page")).toHaveAttribute("aria-disabled", "true");
  await button(page, "Locate task · Job 1").click();
  await expect(row(page, 1)).toHaveAttribute("aria-current", "true");
  expect((await events(page)).slice(-5)).toEqual([
    ["aborted"],
    [{ limit: 20, state: "queued" }],
    [{ limit: 20, state: "queued", cursor: "repeat" }],
    [{ limit: 20, state: "queued", cursor: "repeat" }],
    [{ limit: 20, state: "queued" }],
  ]);
});
test("inbox keeps a selected row across pages, layouts and filters", async ({ page }) => {
  await mount(page, "AgentInbox", {
    tasks: items.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.state,
      timeLabel: "2m",
      steps: [t.detail],
    })),
    allStates: true,
    pageSize: 2,
  });
  await expect(page.getByRole("tab")).toHaveCount(8);
  await page.getByText("Job 0", { exact: true }).click();
  await button(page, "Next page").click();
  await page.getByRole("radio", { name: "Board" }).click();
  await page.getByRole("tab", { name: /Cancelled/ }).click();
  await expect(page.getByText("Job 6", { exact: true })).toBeVisible();
  await button(page, "Locate task · Job 0").click();
  await expect(page.getByText("Note 0")).toBeVisible();
  await page.getByRole("radio", { name: "Board" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "List" })).toBeChecked();
});
test("session search and attention combine before paging, current session remains reachable", async ({
  page,
}) => {
  const sessions = items.map((t, i) => ({
    id: t.id,
    title: t.title,
    attention: i % 2 === 0,
    searchText: "Body " + i,
  }));
  await mount(page, "SessionSidebar", { sessions, browse: true, pageSize: 2, activeId: "6" });
  await button(page, "Load more").click();
  await expect(page.getByText("Job 3", { exact: true })).toBeVisible();
  const field = page.getByRole("textbox");
  await field.fill("Body 3");
  await expect(page.getByText("No sessions match this filter.")).toBeVisible();
  await button(page, "Full text").click();
  await expect(page.getByText("Job 3", { exact: true })).toBeVisible();
  await button(page, "Needs input").click();
  await expect(page.getByText("No sessions match this filter.")).toBeVisible();
  await field.fill("");
  await button(page, "Locate session").click();
  await expect(page.locator("[aria-current=true]")).toContainText("Job 6");
  await expect(page.getByText("Job 3", { exact: true })).toHaveCount(0);
});
test("remote sessions keep server matches, cancel earlier search and guard the load button", async ({
  page,
}) => {
  await mount(
    page,
    "SessionSidebar",
    { sessions: [{ id: "s", title: "Matched excerpt" }], browse: true, hasMore: true },
    ["onSearch", "onLoadMore"],
  );
  await page.getByRole("textbox").fill("needle");
  await button(page, "Full text").click();
  await button(page, "Needs input").click();
  await expect
    .poll(async () => (await events(page)).at(-1)?.[1])
    .toEqual({ search: "needle", scope: "all", attention: true });
  await expect(page.getByText("Matched excerpt")).toBeVisible();
  await button(page, "Load more").click();
  expect((await events(page)).at(-1)).toEqual(["onLoadMore"]);
  await update(page, { loading: true });
  await expect(button(page, "Load more")).toHaveCount(0);
});
