import { expect, test } from "@playwright/test";
import { fixture, mount, scrollGap, scrollThenChange, update } from "./helpers";

const tools = {
  id: "group",
  seq: 1,
  kind: "tools",
  tools: [{ id: "test", status: "done", label: "Tests", ms: 300 }],
};
const turn = { id: "turn", seq: 1, prompt: "Deploy?", parts: [tools] };

test("replayed turns, parts and tool IDs keep only the current snapshot in sequence order", async ({
  page,
}) => {
  const receipt = {
    kind: "receipt",
    id: "steer",
    seq: 2,
    text: "Check payments",
    status: "picked-up",
    revision: 2,
  };
  const latest = {
    ...turn,
    revision: 3,
    parts: [
      { seq: 3, kind: "text", id: "reply", text: "Ready" },
      receipt,
      { ...tools, tools: [...tools.tools, ...tools.tools] },
      { ...receipt, status: "unknown", revision: 1 },
    ],
  };
  await mount(page, "ThreadTranscript", {
    turns: [{ ...turn, id: "two", seq: 2, prompt: "Next", parts: [] }, latest, { ...turn, revision: 1 }],
  });
  const log = page.getByRole("log");
  await expect(log.locator("li")).toHaveCount(1);
  await expect(log.locator(".mtt-bubble")).toHaveText(["Deploy?", "Next"]);
  await expect(log.locator(".mtt-note")).toHaveText("Picked up · Check payments");
  await expect(log).toHaveText(/Ran 1 tool.*Picked up.*Ready.*Next/);
});

test("manual disclosure survives streaming updates and resets across threads", async ({ page }) => {
  await mount(page, "ThreadTranscript", { turns: [turn], threadId: "a" });
  const button = page.getByRole("button", { name: /Ran 1 tool/ });
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const text = { id: "reply", seq: 2, kind: "text", text: "Streaming" };
  await update(page, { turns: [{ ...turn, parts: [tools, text], streaming: true }] });
  await expect(page.getByRole("log")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator(".mtt-caret")).toHaveCount(1);
  await update(page, { turns: [{ ...turn, parts: [tools, { ...text, text: "Final", revision: 1 }] }] });
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".mtt-caret")).toHaveCount(0);
  await update(page, { threadId: "b" });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".mtt-wrap")).toHaveAttribute("inert", "");
});

test("parallel rows fold after settlement and preserve failures for review", async ({ page }) => {
  const view = (status: string) => [
    { ...turn, parts: [{ ...tools, tools: [{ ...tools.tools[0], status }] }] },
  ];
  await mount(page, "ThreadTranscript", { turns: view("running") });
  const head = page.locator(".mtt-head");
  await expect(head).toHaveAttribute("aria-expanded", "true");
  await update(page, { turns: view("done") });
  await expect(head).toHaveAttribute("aria-expanded", "false");
  await update(page, { turns: view("failed") });
  await expect(head).toHaveAttribute("aria-expanded", "true");
  await expect(head).toContainText("1 failed");
});

test("reading history pauses auto-follow, End resumes, missing handlers never authorize", async ({
  page,
}) => {
  const turns = Array.from({ length: 9 }, (_, seq) => ({ ...turn, id: String(seq), seq }));
  await mount(page, "ThreadTranscript", { turns, maxHeight: 210 });
  const scroll = page.locator(".mtt-scroll");
  await expect.poll(() => scroll.evaluate((n) => n.scrollTop)).toBeGreaterThan(300);
  await scroll.evaluate((n) => (n.scrollTop = 0));
  await expect(page.getByRole("button", { name: /Jump/ })).toBeVisible();
  await update(page, {
    turns: [
      ...turns,
      { id: "last", seq: 11, parts: [{ kind: "approval", id: "q", seq: 1, request: { title: "Publish?" } }] },
    ],
  });
  expect(await scroll.evaluate((n) => n.scrollTop)).toBe(0);
  await expect(page.getByRole("button", { name: /Approve/ })).toHaveCount(0);
  await scroll.press("End");
  await expect(page.getByText("Approval pending · Publish?")).toBeInViewport();
  await expect(page.locator(".mtt-jump")).toHaveCount(0);
});

test("content that renders before the scroll event respects where the user scrolled", async ({ page }) => {
  const turns = Array.from({ length: 9 }, (_, seq) => ({ ...turn, id: String(seq), seq }));
  const last = (id: string, seq: number) => ({ ...turn, id, seq });
  await mount(page, "ThreadTranscript", { turns, maxHeight: 210 });
  const scroll = page.locator(".mtt-scroll");
  const top = () => scroll.evaluate((n) => n.scrollTop);
  const jump = page.getByRole("button", { name: /Jump/ });
  await expect.poll(top).toBeGreaterThan(300);
  await expect.poll(() => scrollGap(scroll)).toBeLessThanOrEqual(1);

  await scrollThenChange(scroll, 5, { turns: [...turns, last("a", 9)] });
  expect(await top()).toBe(5);
  await expect(jump).toBeVisible();
  await scrollThenChange(scroll, 1e6, { turns: [...turns, last("a", 9), last("b", 10)] });
  expect(await scrollGap(scroll)).toBeLessThanOrEqual(1);
  await expect(jump).toHaveCount(0);

  // A disclosure changes the height without new turns, which only the resize observer sees.
  await scrollThenChange(scroll, 5, ".mtt-head");
  await expect(page.locator(".mtt-head").first()).toHaveAttribute("aria-expanded", "true");
  expect(await top()).toBe(5);
  await expect(jump).toBeVisible();
});

test("an approval that folds while its reply streams in keeps following", async ({ page }) => {
  await fixture(page);
  await page.evaluate((turn) => {
    const view = (status: string, ...rest: object[]) => [
      ...Array.from({ length: 6 }, (_, seq) => ({ ...turn, id: String(seq), seq })),
      {
        id: "last",
        seq: 9,
        parts: [
          { kind: "approval", id: "q", seq: 1, request: { title: "Publish?", status, onDecision() {} } },
          ...rest,
        ],
      },
    ];
    window.mount("ThreadTranscript", { turns: view("pending"), maxHeight: 210 }, []);
    const reply = (text: string) => view("approved", { kind: "text", id: "reply", seq: 2, text });
    const approve = async () => {
      // The card measures its folded height in this commit, which clamps scrollTop for a moment.
      window.update({ turns: reply("Done.") });
      for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
      window.update({ turns: reply("Done. ".repeat(200)) });
    };
    window.addEventListener("finish", approve, { once: true });
  }, turn);
  const scroll = page.locator(".mtt-scroll");
  await expect(page.getByRole("button", { name: /Approve/ })).toBeVisible();
  await expect.poll(() => scrollGap(scroll)).toBeLessThanOrEqual(1);
  await page.evaluate(() => window.dispatchEvent(new Event("finish")));
  await expect(scroll).toContainText("Done. Done.");
  await expect.poll(() => scrollGap(scroll)).toBeLessThanOrEqual(1);
  await expect(page.locator(".mtt-jump")).toHaveCount(0);
});

test("narrow preview handles receipts, approval and compaction in the same turn", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4173/?lang=zh#components/thread-transcript");
  const demo = page.locator("#thread-transcript .mtt-demo");
  await demo.getByRole("combobox").selectOption("business");
  await expect(demo.locator(".mtt-agent")).toHaveCount(2);
  await demo.getByRole("button", { name: "核对回执" }).click();
  await expect(demo.locator(".mtt-note")).toContainText("已读取");
  await demo
    .getByRole("button", { name: /^批准|^仅允许|^允许一次/ })
    .first()
    .click();
  await expect(demo.getByText("预发部署完成。")).toBeVisible();
  await expect(demo.locator(".mtt-jump")).toHaveCount(0);
  await demo.locator(".mcx-event").click();
  await expect(demo.locator(".mcx-event")).toHaveAttribute("aria-expanded", "true");
  await expect(demo.locator(".mtt-note")).toHaveCount(1);
  expect(await demo.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await demo.getByRole("button", { name: "重播" }).click();
  await expect(demo.locator(".mcx-event")).toHaveCount(0);
});

test("reduced motion and 320px preview support tasks, playback and denial", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("http://127.0.0.1:4173/?lang=en#components/thread-transcript");
  const demo = page.locator("#thread-transcript .mtt-demo");
  await demo.getByRole("button", { name: /Open Client/ }).press("Enter");
  await expect(demo.getByRole("region", { name: "Client dashboard" })).toBeVisible();
  await expect(demo.locator(".mtt-detail")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(demo.getByRole("button", { name: /Open Client/ })).toBeFocused();
  await demo.getByRole("combobox").selectOption("live");
  await expect(demo.getByText("Ingest pipeline")).toBeVisible();
  await expect(demo.locator(".mtt-agent")).toHaveCSS("animation-name", "none");
  await demo.getByRole("combobox").selectOption("business");
  await demo
    .getByRole("button", { name: /Deny|Reject/ })
    .first()
    .click();
  await expect(demo.getByText("Deployment cancelled.")).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320);
});
