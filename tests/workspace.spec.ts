import { test, expect } from "@playwright/test";
import { mount, fixture, events, update } from "./helpers";
const item = (id: string) => '[data-id="' + id + '"]';
test("tree keyboard selection, disabled rows and type-ahead", async ({ page }) => {
  await mount(page, "WorkspacePicker", {
    mode: "tree",
    project: "Code",
    items: [
      {
        id: "a",
        label: "Assets",
        children: [
          { id: "b", label: "Beta", disabled: true },
          { id: "c", label: "Cat" },
        ],
      },
      { id: "d", label: "Docs", children: [] },
    ],
  });
  const key = (key: string) => page.keyboard.press(key);
  await page.locator(item("a")).focus();
  await key("ArrowRight");
  await key("ArrowRight");
  await expect(page.locator(item("c"))).toBeFocused();
  await key("Space");
  await expect(page.locator(".mwp-foot")).toHaveText("Assets / Cat");
  await key("d");
  await key("Enter");
  await expect(page.getByText("Empty")).toBeVisible();
  await key("Home");
  await key("ArrowLeft");
  await expect(page.locator(item("a"))).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator('[role=treeitem][tabindex="0"]')).toHaveCount(1);
  await key("*");
  await expect(page.locator(item("a"))).toHaveAttribute("aria-expanded", "true");
});
test("dialog deduplicates paths, disambiguates names and restores focus", async ({ page }) => {
  await mount(
    page,
    "WorkspacePicker",
    {
      defaultValue: "/dev/a",
      recent: ["/alpha/src/site", "/beta/src/site", "/dev/a/"],
      projects: ["/dev/a", "/work/site"],
    },
    ["onCancel"],
  );
  const trigger = page.locator(".mwp-trigger");
  await trigger.click();
  await expect(page.locator(".mwp-row")).toHaveCount(4);
  await expect(page.getByText("beta/src", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveText("a");
  expect(await events(page)).toEqual([["onCancel"]]);
  await trigger.click();
  const search = page.getByRole("searchbox");
  await search.fill("SITE beta");
  await expect(page.locator(".mwp-row")).toHaveCount(1);
  await search.press("Enter");
  await expect(trigger).toHaveAttribute("title", "/beta/src/site");
  await trigger.click();
  await page.getByText("No workspace", { exact: true }).click();
  await expect(trigger).toHaveText("Choose workspace");
});
test("absolute path, cancel and disabled state", async ({ page }) => {
  await mount(page, "WorkspacePicker", { allowNone: false, locale: "zh" }, ["onChange"]);
  await page.locator(".mwp-trigger").click();
  await expect(page.getByText("无工作区")).toHaveCount(0);
  await page.getByText("输入路径").click();
  const box = page.locator(".mwp-manual input");
  await box.fill("../project");
  await box.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  await box.fill(" C:\\Code\\mauvi ");
  await box.press("Enter");
  await expect(page.locator(".mwp-trigger")).toHaveAttribute("title", "C:\\Code\\mauvi");
  await page.locator(".mwp-trigger").click();
  await update(page, { disabled: true });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect((await events(page))[0].slice(0, 2)).toEqual(["onChange", "C:\\Code\\mauvi"]);
});
test("missing initial directory falls back to home and transient errors retry in place", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    let fail = true;
    window.mount(
      "WorkspacePicker",
      {
        inline: true,
        defaultValue: "/gone",
        browse: async (path?: string) => {
          if (path === "/gone") throw Error("Missing");
          if (path === "/a" && fail) {
            fail = false;
            throw Error("Unavailable");
          }
          return {
            current: path || "/",
            parent: path && path !== "/" ? "/" : null,
            directories: path && path !== "/" ? [] : [{ name: "A", path: "/a" }],
          };
        },
      },
      ["onChange"],
    );
  });
  await page.getByText("Browse").click();
  await page.getByText("A", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Unavailable");
  await page.getByText("Retry").click();
  await expect(page.getByText(/Empty folder/)).toBeVisible();
  await page.getByRole("button", { name: "Go up" }).click();
  await page.getByRole("button", { name: "Select /a", exact: true }).click();
  expect((await events(page))[0].slice(0, 2)).toEqual(["onChange", "/a"]);
});
test("new tab cancels reads and a rejected choice does not change the trigger", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    window.mount(
      "WorkspacePicker",
      {
        defaultValue: "/old",
        recent: ["/new"],
        loadProjects: async () => {
          throw Error("offline");
        },
        browse: (_: unknown, signal: AbortSignal) =>
          new Promise((resolve) =>
            signal.addEventListener("abort", () => {
              window.calls.push(["aborted"]);
              resolve({ current: "/late", directories: [] });
            }),
          ),
        onChange: async () => false,
      },
      [],
    );
  });
  await page.locator(".mwp-trigger").click();
  await page.getByText("Browse").click();
  await expect(page.getByText(/Reading/)).toBeVisible();
  await page.getByText("Recent").click();
  await page.getByText("new", { exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("Workspace was not changed");
  expect(await events(page)).toEqual([["aborted"]]);
  await page.keyboard.press("Escape");
  await expect(page.locator(".mwp-trigger")).toHaveText("old");
});
test("system picker cancellation preserves selection and unsupported falls back to manual", async ({
  page,
}) => {
  await fixture(page);
  await page.evaluate(() => {
    let cancel = true;
    window.mount(
      "WorkspacePicker",
      {
        defaultValue: "/repo",
        pickDirectory: async () => {
          if (cancel) {
            cancel = false;
            return null;
          }
          return undefined;
        },
      },
      ["onChange"],
    );
  });
  await page.locator(".mwp-trigger").click();
  await page.getByText("Choose folder").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await events(page)).toEqual([]);
  await page.getByText("Choose folder").click();
  await expect(page.locator(".mwp-manual input")).toHaveValue("/repo");
});
test("mobile library, error recovery and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/workspace-picker");
  const panel = page.locator(".panel-inner").filter({ has: page.locator(".b5-controls") });
  await expect(panel.locator(item("runs"))).toHaveAttribute("aria-expanded", "false");
  await panel.locator(".b5-controls select").selectOption("failure");
  await panel.getByText("Browse").click();
  await panel.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(panel.getByText("knowledge")).toBeVisible();
  await panel.getByText("Select this folder").click();
  await expect(panel.locator('[role="status"]').last()).toHaveText("/Users/alex/Projects/research-agent");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
