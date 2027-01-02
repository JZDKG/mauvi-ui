import type { Page } from "@playwright/test";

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

export async function events(page: Page) {
  return page.evaluate(() => window.calls);
}
