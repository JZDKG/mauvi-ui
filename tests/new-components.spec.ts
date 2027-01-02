import { test, expect } from "@playwright/test";
import { mount, update, events } from "./helpers";

test("PromptEditor keeps unbound names literal and replaces incoming examples", async ({ page }) => {
  const template = "{{constructor}} {{toString}} {{__proto__}} {{name}}";
  await mount(page, "PromptEditor", {
    defaultValue: template,
    variables: [{ name: "name", value: "old" }],
  });
  const preview = page.locator(".mui-pe-preview");
  await expect(preview).toHaveText("{{constructor}} {{toString}} {{__proto__}} old");
  await update(page, { variables: [] });
  await expect(preview).toHaveText(template);
  await page.getByLabel("Sample value for __proto__").fill("example");
  await expect(preview).toContainText("example");
  await page.getByLabel("Prompt template editor").fill("{{constructor}}");
  await expect(preview).toHaveText("{{constructor}}");
});

test("AgentMemory preserves drafts across unrelated updates and IME key presses", async ({ page }) => {
  const item = { id: "a", category: "fact", confidence: 0.9, content: "First" };
  await mount(page, "AgentMemory", { items: [item] }, ["onEdit"]);
  await page.evaluate(() => window.setResult("onEdit", true));
  await page.getByRole("button", { name: "Edit memory: First" }).click();
  const editor = page.getByLabel("Memory content");
  await editor.fill("候选词");
  await editor.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await editor.dispatchEvent("keydown", { key: "Escape", isComposing: true });
  await update(page, { items: [item, { ...item, id: "b", content: "Second" }] });
  await expect(editor).toHaveValue("候选词");
  expect(await events(page)).toEqual([]);
  await editor.press("Enter");
  expect(await events(page)).toEqual([["onEdit", "a", "候选词", { ...item, content: "候选词" }]]);
  await expect(page.getByRole("button", { name: "Edit memory: 候选词" })).toBeFocused();
});

test("SandboxCard honors fixed metrics, live logs and unconfirmed requests", async ({ page }) => {
  await page.clock.install();
  await mount(
    page,
    "SandboxCard",
    {
      name: "sandbox",
      status: "running",
      cpu: 0,
      memory: 1,
      logs: ["start"],
    },
    ["onStop", "onRestart"],
  );
  await page.clock.fastForward(1100);
  await expect(page.locator(".mui-sb-meter-val")).toHaveText(["0%", "1%"]);
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("button", { name: "Restart" })).toBeDisabled();
  await expect(page.getByRole("status")).toHaveText("Waiting for confirmation…");
  await expect(page.locator(".mui-sb-status")).toHaveText("Running");
  await expect(page.locator(".mui-sb-line")).toHaveText(["start"]);
  for (let n = 2; n <= 4; n++) {
    await update(page, { logs: Array.from({ length: n }, (_, i) => "line " + i) });
    await expect(page.locator(".mui-sb-line")).toHaveCount(n);
  }
  await update(page, { status: "stopped" });
  await expect(page.getByRole("button", { name: "Restart" })).toBeEnabled();
  expect(await events(page)).toEqual([["onStop"]]);
  await page.evaluate(() => window.setResult("onRestart", false));
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.getByRole("status")).toHaveText("Action failed");
  await expect(page.getByRole("button", { name: "Restart" })).toBeEnabled();
});

test("ScheduleCard rebases relative times and leaves completion to the host", async ({ page }) => {
  await page.clock.install();
  await mount(page, "ScheduleCard", { nextRun: 30, recentRuns: [] }, ["onRunNow"]);
  await page.clock.fastForward(3200);
  await update(page, { nextRun: 2 });
  await expect(page.locator(".mui-sc-digits")).toHaveText("00m 02s");
  await page.getByRole("button", { name: "Run now" }).click();
  await page.clock.fastForward(1800);
  expect(await events(page)).toEqual([["onRunNow"]]);
  await expect(page.locator(".mui-sc-dot-btn")).toHaveCount(0);
  await expect(page.locator(".mui-sc-run-btn")).toBeDisabled();
  await update(page, { recentRuns: [{ id: "1", status: "failed" }] });
  await expect(page.locator(".mui-sc-last-status")).toHaveText("Failed");
  await expect(page.locator(".mui-sc-run-btn")).toBeEnabled();
  await page.evaluate(() => window.setResult("onRunNow", false));
  await page.getByRole("button", { name: "Run now" }).click();
  await expect(page.getByRole("status")).toHaveText("Run failed");
  await expect(page.locator(".mui-sc-run-btn")).toBeEnabled();
});

test("BrowserPreview respects an empty timeline and cancels stale playback", async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await mount(page, "BrowserPreview", { steps: [], url: "http://example.test" }, ["onStepChange"]);
  await expect(page.locator(".mui-bp-thumb")).toHaveCount(0);
  await expect(page.locator(".mui-bp-lock")).toHaveCount(0);
  await expect(page.locator(".mui-bp-omnibox")).toHaveAccessibleName("http://example.test");
  const step = { x: 30, y: 50, label: "New step", id: "new" };
  // Keep the replacement before the first 377ms arrival, even on a busy runner.
  await page.clock.pauseAt(new Date("2030-01-01T00:01:00Z"));
  await page.evaluate((step) => window.update({ steps: [step] }), { ...step, label: "Old step", id: "old" });
  await expect(page.locator(".mui-bp-step-label")).toHaveText("Old step");
  await page.clock.runFor(80);
  await page.evaluate((step) => window.update({ steps: [step] }), step);
  await expect(page.locator(".mui-bp-step-label")).toHaveText("New step");
  await page.clock.runFor(900);
  expect(await events(page)).toEqual([["onStepChange", 0, step]]);
});

test("ArtifactPreview exposes only provided content and escapes CSV on download", async ({ page }) => {
  await mount(page, "ArtifactPreview", { tabs: { code: { content: "hello" } } }, ["onDownload"]);
  await expect(page.getByRole("tab")).toHaveText(["Code"]);
  await expect(page.getByRole("tabpanel")).toContainText("hello");
  const points = [
    { label: 'First, "quoted"\nline', value: 2 },
    { label: "后续，数据", value: 3, trend: 8 },
  ];
  await update(page, { tabs: { chart: { points } } });
  await expect(page.getByRole("tab")).toHaveText(["Chart"]);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download artifact" }).click();
  expect((await download).suggestedFilename()).toBe("artifact-chart.csv");
  expect(await events(page)).toEqual([
    [
      "onDownload",
      "chart",
      "artifact-chart.csv",
      'label,value,trend\n"First, ""quoted""\nline",2,\n后续，数据,3,8',
    ],
  ]);
  await update(page, { tabs: {} });
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator(".mui-art-actions")).toHaveCount(0);
});

test("ArtifactPreview only announces an accepted version and reports browser failures", async ({ page }) => {
  const versions = ["v1", "v2"].map((version) => ({ version, tabs: { code: { content: version } } }));
  await mount(page, "ArtifactPreview", { versions, version: "v2" }, ["onVersionChange"]);
  await page.getByRole("button", { name: "Previous version" }).click();
  expect(await events(page)).toEqual([["onVersionChange", "v1"]]);
  await expect(page.getByRole("tabpanel")).toContainText("v2");
  await expect(page.getByRole("status")).toHaveText("");
  await update(page, { version: "v1" });
  await expect(page.getByRole("tabpanel")).toContainText("v1");
  await expect(page.getByRole("status")).toContainText("v1");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    document.execCommand = () => false;
    URL.createObjectURL = () => {
      throw new Error("Download unavailable");
    };
  });
  await page.getByRole("button", { name: "Copy artifact" }).click();
  await expect(page.getByRole("status")).toHaveText("Copy failed");
  await page.getByRole("button", { name: "Download artifact" }).click();
  await expect(page.getByRole("status")).toHaveText("Download failed");
});

test("VoiceWaveform finishes replay even with an explicit interim string", async ({ page }) => {
  await page.clock.install({ time: new Date("2030-01-01T00:00:00Z") });
  await mount(page, "VoiceWaveform", { recording: false, transcript: "Hello", interimTranscript: "" });
  await page.clock.pauseAt(new Date("2030-01-01T00:01:00Z"));
  await page.getByRole("button", { name: "Replay" }).dispatchEvent("click");
  await expect(page.locator(".mui-vw-badge")).toHaveText("Replaying");
  await page.clock.runFor(250);
  await expect(page.locator(".mui-vw-final")).toHaveText("Hello");
  await page.clock.runFor(500);
  await expect(page.locator(".mui-vw-badge")).toHaveText("Transcribed");
  await expect(page.locator(".mui-vw-final")).toHaveText("Hello");
});

test("CitationSources closes on Escape without reopening on focus", async ({ page }) => {
  await mount(page, "CitationSources", { segments: [], sources: [] });
  await expect(page.locator(".mui-cs-cite")).toHaveCount(0);
  await update(page, {
    segments: [{ text: "Summary", citations: [1] }],
    sources: [{ id: "a", title: "Source", domain: "example.test", snippet: "Excerpt" }],
  });
  const badge = page.getByRole("button", { name: "Citation 1: Source" });
  await badge.click();
  await expect(page.getByRole("button", { name: "Close source preview" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Open source" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(badge).toBeFocused();
  await expect(page.locator(".mui-cs-popover")).toHaveCount(0);
  await expect(badge).toHaveAttribute("aria-expanded", "false");
});
