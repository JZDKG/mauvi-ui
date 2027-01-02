import { expect, test, type Page } from "@playwright/test";
import { actions, type Action } from "./acceptance.cases";
import { events, fixture, update, type Answer, type Props } from "./helpers";

test.describe.configure({ mode: "parallel" });

const failure = /fail|couldn.t|unconfirmed|not (?:confirmed|completed|saved|sent)|declined|try again|secret host detail/i;

/** Lines a sighted user can read. Text for screen readers only is 1px wide. */
function visible(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("body *"), (el) => {
      const own = Array.from(el.childNodes, (n) => (n.nodeType === 3 ? n.textContent : "")).join("").trim();
      const box = el.getBoundingClientRect();
      return own && !/^(SCRIPT|STYLE)$/.test(el.tagName) && box.width > 2 && box.height > 2 ? own : "";
    }).filter(Boolean),
  );
}
const failures = async (page: Page) => (await visible(page)).filter((line) => failure.test(line)).length;

const press = (page: Page, { send, act }: Action) => act ? act(send(page)) : send(page).click({ timeout: 3000 });

async function start(page: Page, action: Action, answer: Answer) {
  const [name, callback] = action.on.split(".");
  await page.evaluate(
    ([name, props, callbacks, callback, answer]) => {
      window.unmount();
      window.respond(callback, answer);
      window.mount(name, props, callbacks);
    },
    [name, action.props, [callback, ...(action.also ?? [])] as string[], callback, answer] as const,
  );
  await action.open?.(page);
  const before = await failures(page);
  await press(page, action);
  // Let every delayed success message run out.
  await page.clock.fastForward(5000);
  await page.clock.runFor(100);
  return before;
}
const requests = async (page: Page, action: Action) =>
  (await events(page)).filter(([name]) => name === action.on.split(".")[1]).length;

for (const action of actions) {
  test(action.on, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(String(e)));
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    await page.clock.install();
    // Motion dates its animations by performance.now(), which the fake clock moves ahead
    // of the browser's own animation timeline. Without this they would start seconds late.
    await page.addInitScript(() => {
      const start = Object.getOwnPropertyDescriptor(Animation.prototype, "startTime")!;
      Object.defineProperty(Animation.prototype, "startTime", { ...start, set() {} });
    });
    if (!action.motion) await page.emulateMedia({ reducedMotion: "reduce" });
    await fixture(page);
    // A control that cannot be pressed should fail at once, not use up the whole test.
    page.setDefaultTimeout(3000);
    const soft = expect.configure({ soft: true, timeout: 1500 });
    const claim = action.claim?.(page);
    let idle = 0;
    const kept = await test.step("waiting", async () => {
      const before = (idle = await start(page, action, "waits"));
      const typed = await action.keeps?.(page).inputValue({ timeout: 1000 }).catch(() => "lost");
      const sender = action.send(page);
      if (!action.latest && await sender.count()) {
        await soft(sender, "the control shows that the request is on its way").toBeDisabled();
        await sender.dispatchEvent("click");
      }
      soft(await requests(page, action), "a second press does not send again").toBe(1);
      if (claim && !action.optimistic) await soft(claim, "no success before the host answers").toHaveCount(0);
      await page.evaluate(() => window.settle(false));
      await soft.poll(() => failures(page), "a late failure is shown").toBeGreaterThan(before);
      if (claim) await soft(claim, "a late failure takes the claim back").toHaveCount(0);
      if (action.keeps) soft(await action.keeps(page).inputValue({ timeout: 1000 }).catch(() => "lost"), "input survives").toBe(typed);
      return typed;
    });
    await test.step("retry", async () => {
      await page.evaluate((name) => window.respond(name, "yes"), action.on.split(".")[1]);
      if (!(await action.send(page).isVisible())) await action.open?.(page);
      await press(page, action);
      soft(await requests(page, action), "the user can try again").toBe(2);
      if (claim) await soft(claim.first(), "success once the host confirms").toBeAttached();
      await soft.poll(() => failures(page), "the old failure goes away").toBeLessThanOrEqual(idle);
    });
    for (const answer of ["no", "throws", "rejects"] as const) {
      await test.step(answer, async () => {
        const before = await start(page, action, answer);
        await soft.poll(() => failures(page), answer + ": the failure is shown").toBeGreaterThan(before);
        if (claim) await soft(claim, answer + ": no success").toHaveCount(0);
        if (action.keeps) soft(await action.keeps(page).inputValue({ timeout: 1000 }).catch(() => "lost"), answer + ": input survives").toBe(kept);
        if (!action.hostMessage) soft((await visible(page)).join("\n"), answer + ": host errors stay private").not.toContain("secret");
      });
    }
    if (claim)
      await test.step("no answer", async () => {
        await start(page, action, "nothing");
        if (action.optimistic) await soft(claim.first(), "shown at once").toBeAttached();
        else await soft(claim, "no answer is not a success").toHaveCount(0);
      });
    for (const ok of action.next ? [false, true] : []) {
      await test.step("switched away, then " + (ok ? "confirmed" : "failed"), async () => {
        await start(page, action, "waits");
        await update(page, action.next as Props);
        const before = await failures(page);
        await page.evaluate((ok) => window.settle(ok), ok);
        await page.clock.runFor(100);
        soft(await failures(page), "a late failure stays with the old record").toBe(before);
        if (claim) await soft(claim, "a late success stays with the old record").toHaveCount(0);
      });
    }
    if (!action.optimistic)
      await test.step("no host", async () => {
        // Without a callback there is nobody to do the work, so the control is absent,
        // disabled, or at least claims nothing.
        await page.evaluate(
          ([name, props]) => {
            window.unmount();
            window.mount(name, props, []);
          },
          [action.on.split(".")[0], action.props] as const,
        );
        // Some controls appear only after the first render, so let the page settle before reading it.
        const settle = async () => {
          await expect(page.locator("main > :not(style)").first()).toBeAttached();
          await page.clock.runFor(200);
        };
        await settle();
        page.setDefaultTimeout(500);
        await action.open?.(page).catch(() => {});
        page.setDefaultTimeout(3000);
        await settle();
        const sender = action.send(page);
        const usable = (await sender.count()) === 1 && (await sender.isEnabled());
        soft(usable, "without a callback the control cannot be used").toBe(!!action.alone);
      });
    await test.step("removed while waiting", async () => {
      await start(page, action, "waits");
      await page.evaluate(() => {
        window.unmount();
        window.settle(false);
      });
      await page.clock.runFor(100);
    });
    soft(problems, "no errors on the page").toEqual([]);
  });
}

for (const callback of ["onSend", "onSubmitPrompt"]) {
  test("ChatComposer." + callback + " empties the box at once and gives a refused message back", async ({ page }) => {
    await fixture(page);
    await page.evaluate((callback) => {
      window.respond(callback, "waits");
      window.mount("ChatComposer", {}, [callback]);
    }, callback);
    const box = page.getByRole("textbox");
    await box.fill("First");
    await box.press("Enter");
    await expect(box).toHaveValue("");
    // The host may keep the promise open for the whole reply, so typing stays possible.
    await box.fill("Second");
    await page.evaluate(() => window.settle(false));
    await expect(box).toHaveValue("First\nSecond");
    await expect(page.getByRole("alert")).toBeVisible();
    await page.evaluate((callback) => window.respond(callback, "nothing"), callback);
    await box.press("Enter");
    await expect(box).toHaveValue("");
    await expect(page.getByRole("alert")).toHaveCount(0);
  });
}
