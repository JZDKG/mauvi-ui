import { createElement as h, StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import * as components from "../src/index";

const host = document.querySelector("main")!;
const results = new Map<string, unknown>();
const calls: unknown[][] = [];
let root: Root;
let component: ComponentType;
let props: Record<string, unknown>;
const resolve = (name: string) => components[name as keyof typeof components] as ComponentType;

function update(next: Record<string, unknown>) {
  props = { ...props, ...next };
  root.render(h(StrictMode, null, h(component, props)));
}

Object.assign(window, {
  calls,
  update,
  setResult(name: string, value: unknown) {
    results.set(name, value);
  },
  mount(name: string, initial: Record<string, unknown>, callbacks: string[]) {
    component = resolve(name);
    root = createRoot(host);
    props = Object.fromEntries(
      callbacks.map((key) => [
        key,
        (...args: unknown[]) => {
          calls.push([key, ...args]);
          return results.get(key);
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
  hydrate(name: string, html: string, properties: Record<string, unknown>) {
    const container = document.createElement("div");
    host.append(container);
    container.innerHTML = html;
    hydrateRoot(container, h(resolve(name), properties), {
      onRecoverableError(error) {
        calls.push([name, String(error)]);
      },
    });
  },
});
