import { test, expect, type Page } from "@playwright/test";
import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import * as ui from "../dist-lib/index.js";
import { events, fixture, update } from "./helpers";

test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: "reduce" }); });

const server = {
  id: "db", name: "Database", transport: "http", trust: "confirm", status: "connected",
  secrets: ["constructor", "token"],
};
const executor = { id: "cli", label: "CLI", state: "ready" };
const files = [{ path: "src/a.ts", lines: [{ type: "add", text: "new" }] }];
const questions = [{ id: "__proto__", title: "Name", required: true }];
const checks = [{ id: "log in", name: "Login", status: "passed", detail: "OK" }];
const sessions = [{ id: "constructor", title: "Inbox", unread: true }];
const proposals = [{ id: "toString", text: "Notify on failure" }];

async function show(page: Page, name: string, props: Record<string, unknown>, callbacks: string[] = []) {
  await fixture(page);
  await page.evaluate((args) => window.mount(...args), [name, props, callbacks] as const);
  await expect(page.locator("main > .mui-anim")).toBeVisible();
}

// Use a deferred host response so the test controls the exact order of updates.
async function defer(page: Page, callback: string) {
  await page.evaluate((key) => {
    const w = window as Window & { finish?: (value: unknown) => void };
    window.setResult(key, new Promise((resolve, reject) => {
      w.finish = (value) => value === "reject" ? reject(new Error("private detail")) : resolve(value);
    }));
  }, callback);
}
async function finish(page: Page, result: unknown) {
  await page.evaluate((value) => (window as Window & { finish?: (v: unknown) => void }).finish!(value), result);
}

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`eight new exports hydrate with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await fixture(page);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
    const samples = {
      QuestionWizard: { questions }, PlanWorkbench: { items: [{ id: "a", title: "Build", status: "running" }] },
      DiffAnnotation: { files }, BriefingDigest: { items: [], proposals }, VerificationReport: { checks },
      SessionSidebar: { sessions }, ExecutorCard: { executor }, McpServerCard: { server },
    };
    const inputs = Object.entries(samples).map(([name, props]) => ({
      name, props, html: renderToString(createElement(ui[name as keyof typeof samples] as unknown as ComponentType<Record<string, unknown>>, props)),
    }));
    await page.evaluate((data) => {
      for (const { name, html, props } of data) window.hydrate(name, html, props);
    }, inputs);
    await page.locator(".mui-mcp-disc").click();
    await expect(page.locator(".mui-mcp-disc")).toHaveAttribute("aria-expanded", "true");
    expect(await events(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("credentials require a writer, preserve input on failure and do not follow another server", async ({ page }) => {
  await show(page, "McpServerCard", { server });
  const input = page.locator("input").first();
  await expect(input).toBeDisabled();
  await expect(page.locator(".mui-mcp-test-btn")).toBeDisabled();
  await show(page, "McpServerCard", { server }, ["onSaveSecret"]);
  const save = page.locator(".mui-mcp-secret-btn").first();
  await defer(page, "onSaveSecret");
  await input.fill(" test value ");
  await save.click();
  await expect(input).toBeDisabled();
  await expect(page.locator("input").last()).toBeEnabled();
  await finish(page, "reject");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("private detail");
  await expect(input).toHaveValue(" test value ");
  await expect(page.locator(".mui-mcp-secret-tag.saved")).toHaveCount(0);
  await page.evaluate(() => window.setResult("onSaveSecret", true));
  await save.click();
  await expect(input).toHaveValue("");
  await expect(page.locator(".mui-mcp-secret-tag.saved")).toHaveCount(1);
  expect((await events(page))[0]).toEqual(["onSaveSecret", "db", "constructor", " test value "]);
  await input.fill("changed");
  await expect(page.locator(".mui-mcp-secret-tag.saved")).toHaveCount(0);
  await defer(page, "onSaveSecret");
  await save.click();
  await update(page, { server: { ...server, id: "other" } });
  await input.fill("next");
  await finish(page, true);
  await expect(input).toHaveValue("next");
  await expect(page.locator(".mui-mcp-secret-tag.saved")).toHaveCount(0);
});

test("connection tests use host results and controlled trust never changes on its own", async ({ page }) => {
  await show(page, "McpServerCard", { server }, ["onTest", "onToggleTrust"]);
  await page.getByRole("radio", { name: "Write", exact: true }).click();
  await expect(page.getByRole("radio", { name: "Write", exact: true })).toHaveAttribute("aria-checked", "false");
  const button = page.locator(".mui-mcp-test-btn");
  await button.click();
  await expect(page.locator(".mui-mcp-result")).toHaveCount(0);
  await defer(page, "onTest");
  await button.click();
  await finish(page, "reject");
  await expect(page.locator(".mui-mcp-result.fail")).toBeVisible();
  await expect(button).toBeEnabled();
  await defer(page, "onTest");
  await button.click();
  await update(page, { server: { ...server, id: "other" } });
  await finish(page, { ok: true, detail: "stale" });
  await expect(page.locator(".mui-mcp-result")).toHaveCount(0);
});

test("executor diagnostics stay with their executor and never simulate a host", async ({ page }) => {
  await show(page, "ExecutorCard", { executor });
  await expect(page.locator(".mui-ex-btn").last()).toBeDisabled();
  await show(page, "ExecutorCard", { executor }, ["onProbe", "onSelfTest", "onToggleEnabled"]);
  const buttons = page.locator(".mui-ex-btn");
  await defer(page, "onProbe");
  await buttons.first().click();
  await expect(buttons.last()).toBeDisabled();
  await finish(page, "reject");
  await expect(page.getByRole("alert")).toBeVisible();
  await defer(page, "onSelfTest");
  await buttons.last().click();
  await expect(buttons.first()).toBeDisabled();
  await update(page, { executor: { ...executor, id: "other" } });
  await finish(page, { ok: true, detail: "stale" });
  await expect(page.locator(".mui-ex-result")).toHaveCount(0);
  await expect(buttons.last()).toBeEnabled();
});

test("wizard revalidates edits before jumping to review and waits for submission", async ({ page }) => {
  await show(page, "QuestionWizard", { questions }, ["onSubmit"]);
  const input = page.locator(".mui-qw-input");
  await input.fill("first");
  await input.press("Enter");
  await page.locator(".mui-qw-link").click();
  await input.fill("  ");
  await expect(page.locator(".mui-qw-dot").last()).toBeDisabled();
  await input.fill("retry");
  await input.press("Enter");
  await defer(page, "onSubmit");
  await page.locator(".mui-qw-btn.primary").click();
  await expect(page.locator(".mui-qw-btn.primary")).toBeDisabled();
  await finish(page, "reject");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.evaluate(() => window.setResult("onSubmit", true));
  await page.locator(".mui-qw-btn.primary").click();
  await expect(page.locator(".mui-qw-done-title")).toBeVisible();
  await update(page, { questions: [{ id: "b", title: "New", options: [{id:"x",label:"X"},{id:"y",label:"Y"}] }] });
  await page.getByRole("radio").first().press("ArrowRight");
  await expect(page.getByRole("radio").last()).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("radio").last()).toBeFocused();
});

test("missing dependencies block a merge until a merged predecessor exists", async ({ page }) => {
  const item = { id: "b", title: "Release", status: "review", dependsOn: ["a"] };
  await show(page, "PlanWorkbench", { items: [item] }, ["onMerge"]);
  const merge = page.locator(".mui-pw-btn.primary");
  await expect(merge).toBeDisabled();
  await update(page, { items: [{ id: "a", title: "Build", status: "merged" }, item] });
  await merge.click();
  expect(await events(page)).toEqual([["onMerge", "b"]]);
});

test("archive follows evidence content and handles failed requests", async ({ page }) => {
  await show(page, "VerificationReport", { checks }, ["onArchiveEvidence", "onRerun"]);
  const archive = page.locator(".mui-vr-btn").first();
  await defer(page, "onArchiveEvidence");
  await archive.click();
  await expect(page.locator(".mui-vr-btn.primary")).toBeDisabled();
  await finish(page, "reject");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.evaluate(() => window.setResult("onArchiveEvidence", true));
  await archive.click();
  await update(page, { checks });
  await expect(archive).toBeDisabled();
  await update(page, { checks: [{ ...checks[0], detail: "changed" }] });
  await expect(archive).toBeEnabled();
});

test("only current diff notes can be submitted and changed notes reopen rework", async ({ page }) => {
  const note = { id: "n", file: "src/a.ts", lineIndex: 0, kind: "fix", text: "Fix" };
  await show(page, "DiffAnnotation", { files, annotations: [note] }, ["onSubmitRework"]);
  const submit = page.locator(".mui-da-foot button");
  await submit.click();
  await expect(submit).toBeDisabled();
  await update(page, { annotations: [{ ...note, text: "Revised" }] });
  await expect(submit).toBeEnabled();
  await update(page, { annotations: [{ ...note, lineIndex: 4 }] });
  await expect(submit).toBeDisabled();
});

test("a failed proposal remains actionable and a reused ID can show new text", async ({ page }) => {
  await show(page, "BriefingDigest", { items: [], proposals }, ["onConfirmProposal", "onDismissProposal"]);
  await defer(page, "onConfirmProposal");
  await page.locator(".mui-bd-btn.primary").click();
  await expect(page.locator(".mui-bd-btn").last()).toBeDisabled();
  await finish(page, false);
  await expect(page.getByRole("alert")).toBeVisible();
  await page.evaluate(() => window.setResult("onDismissProposal", true));
  await page.locator(".mui-bd-btn").last().click();
  await expect(page.locator(".mui-bd-prop")).toHaveCount(0);
  await update(page, { proposals: [{ ...proposals[0], text: "New proposal" }] });
  await expect(page.locator(".mui-bd-prop")).toContainText("New proposal");
});

test("session edits handle composition, rejected deletes and recurring unread flags", async ({ page }) => {
  await show(page, "SessionSidebar", { sessions }, ["onRename", "onDelete"]);
  const row = page.locator(".mui-ss-select");
  await expect(page.locator(".mui-ss-foot")).toHaveCount(0);
  await row.click();
  await update(page, { sessions: [{ ...sessions[0], unread: false }] });
  await update(page, { sessions });
  await expect(row.getByRole("img")).toHaveCount(1);
  await row.hover();
  await page.locator(".mui-ss-actions button").first().click();
  const input = page.locator(".mui-ss-rename-input");
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(input).toBeVisible();
  await input.press("Escape");
  await row.hover();
  await page.locator(".mui-ss-actions button").last().click();
  await page.evaluate(() => window.setResult("onDelete", false));
  await page.locator(".mui-ss-confirm-btn.danger").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator(".mui-ss-confirm")).toBeVisible();
});

test("controlled trust changes preserve keyboard focus and draft credentials", async ({ page }) => {
  await show(page, "McpServerCard", { server }, ["onSaveSecret", "onToggleTrust"]);
  await page.locator("input").first().fill("pending");
  const write = page.getByRole("radio", { name: "Write", exact: true });
  await page.locator(".mui-mcp [role=radio][aria-checked=true]").last().press("ArrowRight");
  await update(page, { server: { ...server, trust: "write" } });
  await expect(write).toBeFocused();
  await expect(page.locator("input").first()).toHaveValue("pending");
  expect(await events(page)).toEqual([["onToggleTrust", "db", "write"]]);
});

test("static and expandable verification rows share the same status column", async ({ page }) => {
  await show(page, "VerificationReport", {
    checks: [...checks, { id: "skip", name: "Manual", status: "unverified" }],
  });
  await expect(page.locator(".mui-vr-rowbtn.static")).toHaveCount(1);
  const positions = await page.locator(".mui-vr-pill").evaluateAll((pills) =>
    pills.map((e) => Math.round(e.getBoundingClientRect().right)));
  expect(positions[0]).toEqual(positions[1]);
});

test("batch six production demos fit a 320px viewport in Chinese and English", async ({ page }) => {
  test.setTimeout(120_000);
  const ids = ["question-wizard", "plan-workbench", "verification-report", "diff-annotation",
    "briefing-digest", "session-sidebar", "executor-card", "mcp-server-card"];
  await page.setViewportSize({ width: 320, height: 800 });
  for (const lang of ["zh", "en"]) {
    await page.goto("http://127.0.0.1:4173/?lang=" + lang + "#docs");
    for (const id of ids) {
      const section = page.locator("#" + id);
      await section.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(section.locator(".panel-inner .mui-anim").first()).toBeAttached();
      await expect.poll(() => section.evaluate((el) => {
        const panel = el.querySelector(".panel-inner")!.getBoundingClientRect();
        return [...el.querySelectorAll(".mui-ss, .mui-mcp, .mui-ex, .mui-seg-opt, .mui-vr-rowbtn")]
          .filter((node) => {
            const { left, right, width } = node.getBoundingClientRect();
            return width && (left < panel.left - 1 || right > panel.right + 1);
          }).map((node) => node.className);
      }), { message: lang + " " + id }).toEqual([]);
      expect(await section.evaluate((el) => el.scrollWidth - el.clientWidth), id).toBeLessThanOrEqual(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});
