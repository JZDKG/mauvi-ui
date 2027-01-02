import { test, expect } from "@playwright/test";
import { events, fixture, mount, update } from "./helpers";

const file = {
  name: "Final report.pdf",
  path: "private/secret",
  id: "opaque",
  status: "ready",
  sizeBytes: 1536,
};
const url = "http://127.0.0.1:4173/?lang=en#components/";

test("file actions use the opaque ID, with no links for missing and oversized files", async ({ page }) => {
  await mount(page, "ArtifactCard", { artifact: file, downloadUrl: "/dl", inlineUrl: "/view" }, ["onPreview"]);
  const card = page.getByRole("article");
  await expect(card).toContainText("1.5 KB");
  await expect(card.getByText(file.name)).toHaveAttribute("title", file.path);
  await expect(card.getByRole("link")).toHaveAttribute("href", "/dl");
  await expect(card.getByRole("link")).toHaveAttribute("download", file.name);
  await card.getByRole("button").click();
  expect(await events(page)).toEqual([["onPreview", "opaque"]]);
  for (const status of ["missing", "too_large"]) {
    await update(page, { artifact: { ...file, status } });
    await expect(card).toContainText(status === "missing" ? "File no longer exists" : "Too large");
    await expect(card.locator("a,button")).toHaveCount(0);
  }
  await update(page, {
    artifact: { ...file, sizeBytes: -1 },
    onPreview: undefined,
    downloadUrl: "javascript:alert(1)",
  });
  await expect(card).toContainText("Unknown size");
  await expect(card.getByRole("link")).toHaveAttribute("href", "/view");
  await expect(card.getByRole("link")).toHaveAttribute("rel", "noreferrer");
});

test("a replacement cancels its predecessor and ignores late download failure", async ({ page }) => {
  await mount(page, "ArtifactCard", { artifact: file });
  await page.evaluate(() => {
    window.update({
      onDownload: (id: string, signal: AbortSignal) =>
        new Promise((_, reject) => {
          signal.addEventListener("abort", () => {
            window.calls.push(["aborted", id]);
            reject({ status: 410 });
          });
        }),
    });
  });
  await page.getByRole("button", { name: /Download/ }).click();
  await expect(page.getByRole("button", { name: /Download/ })).toBeDisabled();
  await update(page, { artifact: { ...file, id: "new" } });
  expect(await events(page)).toEqual([["aborted", "opaque"]]);
  await expect(page.getByRole("button", { name: /Download/ })).toBeEnabled();
  await expect(page.getByRole("article")).not.toContainText("expired");
});

test("production gallery downloads the file, opens a sandboxed preview, retries and expires", async ({
  page,
}) => {
  await page.goto(url + "artifact-card");
  const root = page.locator("#artifact-card"),
    scene = root.locator(".mpic-controls select");
  const download = page.waitForEvent("download");
  await root.getByRole("link", { name: /Download Release/ }).click();
  expect((await download).suggestedFilename()).toBe("Release-brief.pdf");
  await root.getByRole("button", { name: /Preview Release/ }).click();
  await expect(root.locator("canvas")).toBeVisible();
  await scene.selectOption("html");
  await root.getByRole("button", { name: /Preview Release/ }).click();
  await expect(root.locator("iframe")).toHaveAttribute("sandbox", "");
  await scene.selectOption("retry");
  await root.getByRole("button", { name: /Download Release/ }).click();
  await expect(root.locator(".mac-error")).toContainText("failed");
  const again = page.waitForEvent("download");
  await root.getByRole("button", { name: /Retry Release/ }).click();
  expect((await again).suggestedFilename()).toBe("Release-brief.pdf");
  await expect(root.locator(".mac-error")).toHaveCount(0);
  await scene.selectOption("expired");
  await root.getByRole("button", { name: /Download Release/ }).click();
  await expect(root.locator(".mac-error")).toContainText("expired");
  await expect(root.locator(".mac-actions a,.mac-actions button")).toHaveCount(0);
  await scene.selectOption("reference");
  await root.getByRole("button", { name: /Remove Q3/ }).click();
  await expect(root.getByText("Removed", { exact: true })).toBeVisible();
});

test("real PDF loads on demand, pages with the keyboard and recovers after an invalid file", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(url + "delivery-pdf-preview");
  const root = page.locator("#delivery-pdf-preview"),
    scene = root.locator(".mpic-controls select");
  const canvas = root.locator("canvas"),
    text = root.locator("[data-pdf-page-text]");
  const next = root.getByRole("button", { name: "Next page" }),
    prev = root.getByRole("button", { name: "Previous page" });
  await expect(text).toContainText("Delivery overview");
  await expect(prev).toBeDisabled();
  await next.press("Enter");
  await expect(text).toContainText("Regression results");
  await next.click();
  await expect(text).toContainText("Review queue");
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(text).toContainText("Regression results");
  const width = await canvas.evaluate((n) => n.clientWidth);
  expect(width).toBeGreaterThan(180);
  expect(await root.evaluate((n) => n.scrollWidth <= n.clientWidth + 1)).toBeTruthy();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect.poll(() => canvas.evaluate((n) => n.clientWidth)).toBeGreaterThan(width);
  await scene.focus();
  await scene.selectOption("loading");
  await expect(root.locator(".mdp")).toContainText("Loading PDF");
  await expect(canvas).toHaveCount(0);
  await scene.selectOption("broken");
  await expect(root.locator(".mdp [role=alert]")).toContainText("Cannot read");
  await scene.selectOption("single");
  await expect(canvas).toBeVisible();
  await expect(prev).toBeDisabled();
  await expect(next).toBeDisabled();
  await expect(root.locator("nav")).toContainText("Page 1 of 1");
  await expect(scene).toBeFocused();
});

test("host adapter protects the buffer, cancels late renders and bounds extracted text", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    const input = new Uint8Array([3]);
    const loadPdf = async () => ({
      getDocument({ data, useWasm }: { data: Uint8Array; useWasm: boolean }) {
        window.calls.push(["open", data === input, useWasm, data[0]]);
        const late = data[0] === 3;
        return {
          destroy() {
            window.calls.push(["destroy", late]);
          },
          promise: Promise.resolve({
            numPages: 2,
            getPage: async () => ({
              getViewport: () => ({ width: 300, height: 100 }),
              render: () => ({
                promise: late
                  ? new Promise<void>((resolve) => {
                      window.calls.push(["pending"]);
                      Object.assign(window, { finish: resolve });
                    })
                  : Promise.resolve(),
                cancel() {
                  window.calls.push(["cancel", late]);
                },
              }),
              cleanup() {
                window.calls.push(["cleanup", late]);
              },
              getTextContent: async () => ({ items: [{ str: late ? "stale" : "x".repeat(3200) }] }),
            }),
          }),
        };
      },
    });
    window.mount("DeliveryPdfPreview", { filename: "file", documentKey: "a", bytes: input, loadPdf }, []);
  });
  await expect.poll(() => events(page)).toContainEqual(["pending"]);
  await expect(page.locator("nav button").last()).toBeDisabled();
  await page.evaluate(() => window.update({ documentKey: "b", bytes: new Uint8Array([4]) }));
  const text = page.locator("[data-pdf-page-text]");
  await expect(text).toHaveText("x".repeat(2000));
  await page.evaluate(() => (window as Window & { finish?: () => void }).finish?.());
  await expect(text).toHaveText("x".repeat(2000));
  const log = await events(page);
  for (const event of [
    ["open", false, false, 3],
    ["cancel", true],
    ["destroy", true],
    ["cleanup", true],
  ])
    expect(log).toContainEqual(event);
});

test("empty document, page failure and retry keep the navigation usable", async ({ page }) => {
  await fixture(page);
  await page.evaluate(() => {
    let empty = true,
      bad = true;
    const loadPdf = async () => ({
      getDocument: () => ({
        destroy() {},
        promise: Promise.resolve({
          numPages: empty ? 0 : 2,
          async getPage() {
            if (bad) {
              bad = false;
              throw Error("failed");
            }
            return {
              getViewport: () => ({ width: 100, height: 200 }),
              render: () => ({ promise: Promise.resolve(), cancel() {} }),
            };
          },
        }).then((doc) => {
          empty = false;
          return doc;
        }),
      }),
    });
    window.mount(
      "DeliveryPdfPreview",
      { filename: "file", documentKey: "a", bytes: new Uint8Array([1]), loadPdf },
      [],
    );
  });
  await expect(page.getByRole("alert")).toContainText("no pages");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("alert")).toContainText("render");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator("nav button").last()).toBeEnabled();
});
