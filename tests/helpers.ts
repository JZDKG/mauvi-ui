import type { Locator, Page } from "@playwright/test";

export type Props = Record<string, unknown>;
export type Answer = "nothing" | "yes" | "no" | "throws" | "rejects" | "waits";
declare global {
  interface Window {
    mount(name: string, props: Props, callbacks: string[]): void;
    update(props: Props): void;
    setResult(name: string, result: unknown): void;
    respond(name: string, answer: Answer): void;
    settle(ok: boolean): void;
    unmount(): void;
    calls: unknown[][];
    also(name: string, props: Props, tag?: string): void;
    hydrate(name: string, html: string, props: Props, accept?: string[]): void;
  }
}

export async function fixture(page: Page) {
  await page.goto("/tests/fixture.html");
  await page.waitForFunction(() => typeof window.mount === "function");
}

export async function mount(page: Page, name: string, props: Props = {}, callbacks: string[] = []) {
  await fixture(page);
  await page.evaluate((args) => window.mount(...args), [name, props, callbacks] as const);
  await page.locator("main > :not(style)").first().waitFor({ state: "attached" });
}

export async function update(page: Page, props: Props) {
  await page.evaluate((next) => window.update(next), props);
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
}

/**
 * Scrolls and changes the content in the same task. Scroll events are dispatched a frame late,
 * so hold them back until the change has rendered. A string is a selector to click inside the scroller.
 */
export async function scrollThenChange(scroller: Locator, top: number, change: Props | string) {
  await scroller.evaluate(
    async (el, [top, change]) => {
      const hold = (e: Event) => e.stopImmediatePropagation();
      const rendered = new Promise<void>((resolve) => {
        const observer = new MutationObserver(() => {
          observer.disconnect();
          resolve();
        });
        observer.observe(el, { childList: true, characterData: true, attributes: true, subtree: true });
      });
      window.addEventListener("scroll", hold, true);
      el.scrollTop = top;
      if (typeof change === "string") el.querySelector<HTMLElement>(change)!.click();
      else window.update(change);
      await rendered;
      for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
      window.removeEventListener("scroll", hold, true);
      el.dispatchEvent(new Event("scroll"));
    },
    [top, change] as const,
  );
}

export async function scrollGap(scroller: Locator) {
  return scroller.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
}

export async function events(page: Page) {
  return page.evaluate(() => window.calls);
}
