import { createElement as h, StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import * as components from "../src/index";

const host = document.querySelector("main")!;
const results = new Map<string, unknown>();
const calls: unknown[][] = [];
const open: { resolve: (value: unknown) => void; reject: (error: Error) => void }[] = [];
/** The ways a host can answer a callback. */
const answers = {
  nothing: () => undefined,
  yes: () => Promise.resolve(true),
  no: () => false,
  throws: () => {
    throw new Error("secret host detail");
  },
  rejects: () => Promise.reject(new Error("secret host detail")),
  waits: () => new Promise((resolve, reject) => void open.push({ resolve, reject })),
};
let root: Root | undefined;
let component: ComponentType;
let props: Record<string, unknown>;
const resolve = (name: string) => components[name as keyof typeof components] as ComponentType;

function update(next: Record<string, unknown>) {
  props = { ...props, ...next };
  root!.render(h(StrictMode, null, h(component, props)));
}

Object.assign(window, {
  calls,
  update,
  setResult(name: string, value: unknown) {
    results.set(name, value);
  },
  respond(name: string, answer: keyof typeof answers) {
    results.set(name, answers[answer]);
  },
  /** Answers every request still waiting. */
  settle(ok: boolean) {
    for (const { resolve, reject } of open.splice(0)) ok ? resolve(true) : reject(new Error("secret host detail"));
  },
  unmount() {
    root?.unmount();
    calls.length = 0;
    results.clear();
  },
  mount(name: string, initial: Record<string, unknown>, callbacks: string[]) {
    component = resolve(name);
    root = createRoot(host);
    props = Object.fromEntries(
      callbacks.map((key) => [
        key,
        (...args: unknown[]) => {
          calls.push([key, ...args]);
          const result = results.get(key);
          return typeof result === "function" ? result() : result;
        },
      ]),
    );
    update(initial);
  },
  /** Render a second component beside the mounted one. */
  also(name: string, properties: Record<string, unknown>, tag = "div") {
    const container = document.createElement(tag);
    document.body.append(container);
    createRoot(container).render(h(resolve(name), properties));
  },
  /** `accept` names callbacks that answer true. Functions cannot be passed in from the test. */
  hydrate(name: string, html: string, properties: Record<string, unknown>, accept: string[] = []) {
    const container = document.createElement("div");
    host.append(container);
    container.innerHTML = html;
    hydrateRoot(container, h(resolve(name), { ...properties, ...Object.fromEntries(accept.map((key) => [key, () => true])) }), {
      onRecoverableError(error) {
        calls.push([name, String(error)]);
      },
    });
  },
});
