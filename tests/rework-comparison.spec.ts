import { test, expect } from "@playwright/test";
import { events, mount, update } from "./helpers";
import {
  changedLines,
  readArchive,
  resolveSide,
  type ReworkComparisonData,
  type ReworkRecord,
  type ReworkSnapshot,
} from "../src/components/rework-evidence";

const edits = [
  {
    at: 6,
    added: 22,
    removed: 0,
    file: "app/page.tsx",
    diff: [{ kind: "add", text: "export default function Page() {" }],
  },
  { at: 14, added: 0, removed: 0, file: "hero.png" },
  { at: 30, added: 8, removed: 4, file: "app/page.tsx" },
];
const activity = { agent: { name: "Frontend agent" }, edits, elapsed: 42 };
const snapshots: ReworkSnapshot[] = [0, 1].map((i) => ({
  assignmentId: "run" + i,
  recordId: "verification:" + i,
  version: { contentId: "cid" + i, label: "v" + i },
  status: i ? "passed" : "failed",
  summary: "sensitive output",
}));
const comparison: ReworkComparisonData = {
  target: { kind: "command", sourceAssignmentId: "run0", verificationId: "0" },
  currentAssignmentId: "run1",
  previous: snapshots[0],
  current: snapshots[1],
  feedback: "private request",
  remainingChecks: ["tablet\n layout"],
  missingEvidence: [],
  comparability: "comparable",
};
const timeline: ReworkRecord[] = snapshots.map(({ assignmentId, recordId, version }) => ({
  assignmentId,
  recordId,
  version,
  at: "12:45",
  kind: "verification",
}));

test("chart scrubs by time, pins a file and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mount(page, "ReworkComparison", { activity });
  const chart = page.getByRole("group");
  const tip = page.getByRole("status");
  await chart.press("ArrowRight");
  await expect(tip).toContainText("0:30");
  await page.getByRole("listitem").nth(1).hover();
  await expect(page.locator(".mrw-pin")).toHaveCount(1);
  await expect(tip).toContainText("0:30");
  await expect(page.locator(".mrw-row[data-on]")).toHaveCount(2);
  await page.mouse.move(0, 0);
  await chart.press("Home");
  await expect(tip).toContainText("0:06");
  await expect(tip.locator("code")).toContainText("export default");
  await chart.press("ArrowRight");
  await expect(tip).toContainText("Binary file changed");
  await expect(page.locator(".mrw-piece[data-kind=bin]")).toHaveAttribute("data-on", "");
  await chart.press("End");
  await expect(tip).toContainText("30+8");
  await chart.press("ArrowLeft");
  await expect(tip).toContainText("0:14");
  await chart.press("Escape");
  await expect(tip).toBeEmpty();
  await chart.hover({ position: { x: 1, y: 30 } });
  await expect(tip).toContainText("0:06");
  await page.getByRole("listitem").first().hover();
  await expect(page.locator(".mrw-pin")).toHaveCount(2);
  await expect(tip).toBeEmpty();
  await update(page, { activity: { ...activity, elapsed: 7, live: true } });
  await expect(page.locator(".mrw-row[data-in]")).toHaveCount(1);
  await expect(page.locator(".mrw-dot[data-glow]")).toHaveCount(2);
  expect(await page.locator(".mrw").evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
  await update(page, { activity: { ...activity, edits: [], elapsed: NaN } });
  await expect(page.locator(".mrw-status")).toContainText("0 edits");
});

test("only uniquely versioned receipts may open or appear as passed in the summary", async ({ page }) => {
  await mount(page, "ReworkComparison", { comparison, timeline }, ["onOpenRecord"]);
  await page.getByText("View current record").click();
  expect(await events(page)).toEqual([["onOpenRecord", snapshots[1]]]);
  await expect(page.locator(".mrw-transition")).toHaveText("Command · Failed → Passed");
  const current = page.locator('[data-rework-side="current"]');
  const x = await current.evaluate((el) => el.getBoundingClientRect().x);
  await update(page, { timeline: [...timeline, timeline[1]] });
  await expect(current).toContainText("Missing evidence");
  await expect(current.getByRole("button")).toHaveCount(0);
  await expect(page.locator(".mrw-transition")).toHaveCount(0);
  expect(await current.evaluate((el) => el.getBoundingClientRect().x)).toBe(x);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (str: string) => {
          document.body.dataset.copy = str;
        },
      },
    }),
  );
  await page.getByRole("button", { name: "Copy comparison" }).click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-copy",
    "Rework comparison\nPrevious · v0 · Failed\nCurrent · v1 · Missing evidence\nInsufficient evidence for comparison\nStill to check · tablet layout",
  );
  await update(page, { timeline, comparison: { ...comparison, comparability: "spec_changed" } });
  await expect(page.locator(".mrw-notice")).toContainText("Criteria changed");
  await expect(page.locator(".mrw-transition")).toHaveCount(0);
  await update(page, { comparison: { ...comparison, current: undefined, comparability: "pending" } });
  await expect(current).toContainText("Unverified");
  await expect(page.locator(".mrw-notice")).toContainText("Waiting");
});

test("browser case, version, assignment and original target must match", () => {
  const c: ReworkComparisonData = {
    ...comparison,
    target: {
      kind: "browser_case",
      caseId: "hero",
      viewport: "mobile",
      sourceAssignmentId: "run0",
      verificationId: "0",
    },
    current: { ...snapshots[1], caseId: "hero", viewport: "mobile" },
  };
  const r = {
    ...timeline[1],
    kind: "browser_verification",
    evidence: { browserCases: [{ id: "hero", viewport: "mobile", status: "passed" }] },
  };
  expect(resolveSide(c, false, [r]).status).toBe("passed");
  for (const wrong of [
    { kind: "verification" },
    { assignmentId: "run0" },
    { version: snapshots[0].version },
    { recordId: "other" },
    { evidence: { browserCases: [{ id: "hero", viewport: "tablet", status: "passed" }] } },
  ])
    expect(resolveSide(c, false, [{ ...r, ...wrong }]).status).toBe("missing");
  expect(
    resolveSide({ ...comparison, target: { ...comparison.target, contentId: "other" } }, true, timeline).status,
  ).toBe("missing");
});

const files = snapshots.map((s, i) => ({
  ...s,
  artifactId: "art" + i,
  recordId: "delivery:" + i,
  status: "available" as const,
}));
const fileComparison = {
  ...comparison,
  previous: files[0],
  current: files[1],
  target: { kind: "artifact", recordId: "delivery:0", artifactId: "art0", sourceAssignmentId: "run0" },
};
const archives = files.map((s, i) => ({
  ...timeline[i],
  kind: "delivery",
  recordId: s.recordId,
  evidence: {
    artifacts: [
      {
        name: "test",
        id: s.artifactId,
        path: "private/path",
        sizeBytes: 2,
        sha256: "digest" + i,
        status: "archived",
        kind: "text",
      },
    ],
  },
}));
test("file diff is opt-in, abortable, keyed by version and never substitutes by path", async ({ page }) => {
  await mount(page, "ReworkComparison", { comparison: fileComparison, timeline: archives, threadId: "t" });
  await page.evaluate(() =>
    window.update({
      getArchiveUrl: ({ recordId }: { recordId: string }) => "/archive/" + recordId,
      loadArchive: ({ artifact }: { artifact: { id: string; sha256: string } }) => ({
        bytes: new TextEncoder().encode(artifact.id === "art0" ? "a\n" : "b\n"),
        status: 200,
        sha256: artifact.sha256,
      }),
    }),
  );
  await expect(page.getByRole("link").last()).toHaveAttribute("href", "/archive/delivery:1");
  const compare = page.getByText("Compare lines");
  await compare.click();
  await expect(page.locator(".mrw-diff code")).toHaveText(["−a", "+b"]);
  await page.locator("pre").press("Escape");
  await expect(compare).toBeFocused();
  await page.evaluate(() =>
    window.update({
      loadArchive: (_: unknown, signal: AbortSignal) =>
        new Promise(() => signal.addEventListener("abort", () => window.calls.push(["abort"]))),
    }),
  );
  await compare.click();
  await expect(page.getByRole("status").last()).toContainText("Reading");
  await update(page, { threadId: "new" });
  expect(await events(page)).toEqual([["abort"], ["abort"]]);
  await page.evaluate(() =>
    window.update({ loadArchive: () => ({ bytes: new Uint8Array(2), sha256: "mismatch", status: 200 }) }),
  );
  await compare.click();
  await expect(page.getByRole("alert")).toContainText("Could not verify");
  const file = archives[1].evidence.artifacts[0];
  const change = (artifacts: (typeof file)[]) =>
    update(page, { timeline: [archives[0], { ...archives[1], evidence: { artifacts } }] });
  await change([file, { ...file, id: "other" }]);
  await expect(page.locator(".mrw")).toContainText("No unique match");
  await change([{ ...file, sizeBytes: 65537 }]);
  await expect(page.locator(".mrw")).toContainText("Over 64 KiB");
  await change([{ ...file, sha256: "digest0" }]);
  await expect(page.locator(".mrw")).toContainText("Identical contents");
  await change([{ ...file, id: "other" }]);
  await expect(page.getByRole("link")).toHaveCount(1);
  await expect(compare).toHaveCount(0);
});
test("archive guards reject byte, digest, encoding and response mismatches and bound edits", async () => {
  const archive = { threadId: "t", recordId: "r", artifact: archives[0].evidence.artifacts[0] };
  const good = { sha256: "digest0", bytes: new Uint8Array([65, 66]), status: 200 };
  for (const bad of [
    { status: 206 },
    { sha256: "x" },
    { bytes: new Uint8Array(1) },
    { bytes: new Uint8Array([65, 0]) },
    { bytes: new Uint8Array([0xff, 65]) },
  ])
    await expect(
      readArchive(archive, async () => ({ ...good, ...bad }), new AbortController().signal),
    ).rejects.toThrow();
  expect(changedLines("a\r\n", "a", false).lines.map((l) => l.text)).toEqual(["a␍", "a (no final newline)"]);
  const big = changedLines("a\n".repeat(30000), "b\n".repeat(30000), true);
  expect(big.truncated).toBe(true);
  expect(big.lines).toHaveLength(200);
});

test("library example exposes replay, evidence comparison and archive failures", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/rework-comparison");
  await expect(page.locator(".mrw-status")).toContainText("15 edits in 3:46");
  const select = page.getByLabel("Example", { exact: true });
  await select.selectOption("file");
  await page.getByText("Compare lines").click();
  await expect(page.locator(".mrw-diff")).toContainText("min(100%, 640px)");
  await select.selectOption("error");
  await page.getByText("Compare lines").click();
  await expect(page.locator(".mrw-changes")).toContainText("Could not verify");
});
