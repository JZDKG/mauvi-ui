import { expect, test } from "@playwright/test";
import { events, mount, update } from "./helpers";

const lines = [{ id: "r", name: "Review", stations: [{ id: "g", label: "Deploy", status: "approval" }] }];

test("metro approvals wait for success, guard repeat clicks and reset when a gate reopens", async ({ page }) => {
  await mount(page, "AgentMetroMap", { lines }, ["onApprove"]);
  const gate = page.locator(".mui-mm-approve-btn");
  const line = page.getByRole("button", { name: /Review 0\/1/ });
  await expect(line).toBeVisible();
  const marker = page.locator(".mui-mm-dot");
  await expect(marker).toHaveCSS("width", "22px");
  await expect(marker).toHaveCSS("height", "22px");
  await page.evaluate(() => window.setResult("onApprove", false));
  await gate.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("status")).toBeEmpty();
  await page.evaluate(() => {
    window.setResult("onApprove", new Promise((_resolve, reject) => {
      window.addEventListener("deny", () => reject(new Error("private")), { once: true });
    }));
  });
  await gate.click();
  await expect(gate).toHaveAttribute("aria-busy", "true");
  await gate.dispatchEvent("click");
  expect(await events(page)).toEqual([["onApprove", "r", "g"], ["onApprove", "r", "g"]]);
  await page.evaluate(() => window.dispatchEvent(new Event("deny")));
  await expect(page.getByRole("alert")).toHaveText("Approval failed. Try again.");
  await page.evaluate(() => window.setResult("onApprove", Promise.resolve(true)));
  await gate.press("Enter");
  await expect(page.getByRole("button", { name: /Review 1\/1/ })).toBeFocused();
  await expect(gate).toHaveCount(0);
  await update(page, { lines: [] });
  await update(page, { lines });
  await expect(gate).toBeEnabled();
});

test("web search restores focus after each animated exit and respects controlled state", async ({ page }) => {
  const queries = [{ id: "q", query: "Research", status: "done", sources: [
    { id: "s", title: "A long article title", domain: "x".repeat(90) + ".example" },
  ] }];
  await page.setViewportSize({ width: 260, height: 650 });
  await mount(page, "WebSearchTrail", { queries }, ["onToggle"]);
  const close = page.locator(".mui-wst-fold-btn");
  const open = page.locator(".mui-wst-summary-bar");
  const sources = page.locator(".mui-wst-sources");
  await expect(sources).toBeVisible();
  expect(await sources.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await close.press("Enter");
  await expect(open).toBeFocused();
  await open.press("Space");
  await expect(close).toBeFocused();
  await update(page, { collapsed: false });
  await close.click();
  await expect(close).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("status")).not.toContainText("Collapsed");
  expect(await events(page)).toEqual([["onToggle", true], ["onToggle", false], ["onToggle", true]]);
});

test("attachment controls reflect host capabilities and cap upload progress", async ({ page }) => {
  const attachments = [
    { id: "e", name: "broken", kind: "file", status: "error" },
    { id: "a", name: "sending", kind: "code", status: "uploading", progress: 132 },
  ];
  await mount(page, "AttachmentTray", { attachments, maxCount: 0 });
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator(".mui-tray-count")).toHaveText("2");
  await expect(page.locator("main button")).toHaveCount(0);
  await mount(page, "AttachmentTray", { attachments, maxCount: 1 }, ["onRemove", "onRetry"]);
  await expect(page.locator(".mui-tray-count")).toHaveText("2/1");
  await page.getByRole("button", { name: "Retry broken" }).click();
  await page.getByRole("button", { name: "Remove sending" }).click();
  expect(await events(page)).toEqual([["onRetry", "e"], ["onRemove", "a"]]);
});

test("effort slider keeps selected IDs across reordering and supports keyboard after pointer input", async ({ page }) => {
  const levels = ["A", "B", "C"].map(id => ({ id, label: id }));
  await mount(page, "EffortSlider", { levels, defaultValue: "C" }, ["onChange"]);
  const slider = page.getByRole("slider");
  await update(page, { levels: [...levels].reverse() });
  await expect(slider).toHaveAttribute("aria-valuetext", "C");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await page.getByRole("button", { name: "B", exact: true }).click();
  await expect(slider).toBeFocused();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "A");
  const track = page.locator(".mui-effort-track");
  await track.click({ position: { x: 3, y: 10 }, button: "right" });
  await expect(slider).toHaveAttribute("aria-valuetext", "A");
  await track.click({ position: { x: 3, y: 10 } });
  await expect(slider).toBeFocused();
  await expect(slider).toHaveAttribute("aria-valuetext", "C");
  await update(page, { levels: [levels[1]], value: "B" });
  await expect(slider).toHaveAttribute("aria-valuemax", "0");
  await slider.press("ArrowRight");
  expect((await events(page)).map(x => x[1])).toEqual(["B", "A", "C"]);
});

test("quota omits invalid limits and expires its countdown", async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T12:00:00Z") });
  const quota = { used: 55, limit: 50, resetsAt: "2030-01-01T12:01:00Z" };
  await mount(page, "ContextUsage", { quota });
  await expect(page.locator(".mui-cu-quota [role=progressbar]")).toHaveAttribute("aria-valuenow", "100");
  const meta = page.locator(".mui-cu-quota-meta");
  await expect(meta).toContainText("resets in");
  await page.clock.fastForward(61000);
  await expect(meta).not.toContainText("resets");
  await update(page, { quota: { ...quota, limit: 0 } });
  await expect(page.locator(".mui-cu-quota")).toHaveCount(0);
});

test("metro only links matching adjacent handoffs and separates active from approval", async ({ page }) => {
  const handoff = { id: "spec", label: "Spec", shared: true, status: "done" };
  const work = { id: "work", label: "Work", status: "active" };
  const first = { id: "a", name: "Research", stations: [handoff, work] };
  const second = { id: "b", name: "Code", stations: [lines[0].stations[0], handoff] };
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mount(page, "AgentMetroMap", { lines: [first, second] }, ["onApprove"]);
  const meta = page.locator(".mui-mm-meta");
  await expect(meta).toContainText("1 active");
  await expect(meta).toContainText("1 pending approval");
  await expect(page.locator(".mui-mm-transfer")).toHaveCount(1);
  await expect(page.locator(".mui-mm-train")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".mui-mm-train")).toHaveCount(0);
  await page.evaluate(() => window.setResult("onApprove", true));
  await page.locator(".mui-mm-approve-btn").click();
  await expect(meta).not.toContainText("pending approval");
  await expect(meta).toContainText("1 active");
  await update(page, { lines: [first, { ...second, stations: [{ ...handoff, id: "pr" }] }] });
  await expect(page.locator(".mui-mm-transfer")).toHaveCount(0);
  await expect(page.locator(".mui-mm-shared-ring")).toHaveCount(2);
});

test("metro light travels forward along the solid approach and resets invisibly", async ({ page }) => {
  const start = { id: "a", label: "Start", status: "done" };
  const end = { id: "b", label: "Work", status: "active" };
  const route = { id: "r", name: "Route", stations: [start, end] };
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mount(page, "AgentMetroMap", { lines: [route] });
  const light = page.locator(".mui-mm-train");
  const points = await light.evaluate(el => {
    const animation = el.getAnimations()[0];
    const duration = Number(animation.effect!.getTiming().duration);
    animation.pause();
    const [from, to] = Array.from(document.querySelectorAll(".mui-mm-node-wrap"), n => n.getBoundingClientRect());
    return [0, .15, .35, .55, .75, .98, 1].map(t => {
      animation.currentTime = t * duration;
      const r = el.getBoundingClientRect();
      return {
        progress: (r.x + r.width / 2 - from.x) / (to.x - from.x),
        offset: r.y + r.height / 2 - from.y,
        // The card is still rising, so its fractional offset rounds the two sides differently.
        round: Math.abs(r.width - r.height) < .01 && getComputedStyle(el).borderRadius === "50%",
        opacity: Number(getComputedStyle(el).opacity),
      };
    });
  });
  expect(points.every(p => p.round && Math.abs(p.offset) < .5)).toBeTruthy();
  expect(points.map(p => p.opacity)).toEqual([0, 1, 1, 1, 1, 0, 0]);
  const visible = points.slice(1, 5).map(p => p.progress);
  expect(visible[0]).toBeLessThan(.3);
  expect(visible[3]).toBeGreaterThan(.65);
  expect(visible.every((x, i) => i === 0 || x > visible[i - 1])).toBeTruthy();
  await update(page, { lines: [{ ...route, stations: [{ ...start, status: "queued" }, end] }] });
  await expect(light).toHaveCount(0);
  await update(page, { lines: [{ ...route, stations: [end] }] });
  await expect(light).toHaveCount(1);
});

test("metro handoff paths stay centered across variable row heights and horizontal scrolling", async ({ page }) => {
  const shared = { id: "spec", label: "Spec", shared: true, status: "done" };
  const other = { id: "work", label: "Work", status: "done" };
  const first = { id: "a", name: "Research", stations: [shared] };
  const second = { id: "b", name: "Code", stations: [other, shared] };
  await page.setViewportSize({ width: 320, height: 700 });
  await mount(page, "AgentMetroMap", { lines: [first, second] });
  const link = page.locator("path.mui-mm-transfer");
  const checkEndpoints = async () => {
    await expect(link).toHaveCount(1);
    await expect.poll(() => link.evaluate((path: SVGPathElement) => {
      const nodes = document.querySelectorAll(".mui-mm-node-wrap.is-shared");
      return Math.max(...[0, path.getTotalLength()].map((length, i) => {
        const pt = path.getPointAtLength(length).matrixTransform(path.getScreenCTM()!);
        const center = nodes[i].getBoundingClientRect();
        return Math.hypot(pt.x - center.x, pt.y - center.y);
      }));
    })).toBeLessThan(.5);
  };
  await checkEndpoints();
  await page.locator(".mui-mm-scroll").evaluate(el => el.scrollLeft = el.scrollWidth);
  await page.addStyleTag({ content: ".mui-mm-st-label{padding-bottom:37.5px}" });
  await checkEndpoints();
  await update(page, { lines: [second, first] });
  await checkEndpoints();
  await update(page, { lines: [first, { ...second, stations: [shared] }] });
  await checkEndpoints();
});

test("search queries fold independently and retain state by id through reorder and summary", async ({ page }) => {
  const sources = Array.from({ length: 12 }, (_, i) => ({
    id: String(i), title: "Reference " + i, domain: "a".repeat(60) + ".example",
  }));
  const queries = ["Alpha", "Beta", "Empty"].map((query, i) => ({
    id: query, query, status: "done", sources: i === 2 ? [] : sources.slice(0, i ? 1 : 12),
  }));
  await page.setViewportSize({ width: 320, height: 660 });
  await mount(page, "WebSearchTrail", { queries }, ["onToggle"]);
  const alpha = page.getByRole("button", { name: /Alpha/ });
  const beta = page.getByRole("button", { name: /Beta/ });
  await expect(page.locator("button.mui-wst-query-line")).toHaveCount(2);
  const list = page.locator(".mui-wst-item").filter({ has: alpha }).locator(".mui-wst-disclosure");
  await expect(alpha).toHaveAccessibleName(/Alpha\s*12\s*sources/);
  await expect(list.locator(".mui-wst-chip")).toHaveCount(12);
  expect(await list.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await alpha.press("Enter");
  await alpha.press("Space");
  await alpha.press("Enter");
  await expect(alpha).toBeFocused();
  await expect(alpha).toHaveAttribute("aria-expanded", "false");
  await expect(list).toBeHidden();
  await expect(beta).toHaveAttribute("aria-expanded", "true");
  await update(page, { queries: [...queries].reverse() });
  await expect(alpha).toHaveAttribute("aria-expanded", "false");
  expect(await events(page)).toEqual([]);
  await page.locator(".mui-wst-fold-btn").click();
  await page.locator(".mui-wst-summary-bar").click();
  await expect(alpha).toHaveAttribute("aria-expanded", "false");
  await expect(beta).toHaveAttribute("aria-expanded", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await alpha.press("Space");
  await expect(list).toBeVisible();
  await expect(list).toHaveCSS("transition-duration", "0s");
  expect(await events(page)).toEqual([["onToggle", true], ["onToggle", false]]);
});
