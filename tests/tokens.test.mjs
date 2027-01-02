import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const dir = "src/components";
const shared = readFileSync(join(dir, "shared.ts"), "utf8");
const sources = readdirSync(dir)
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => [name, readFileSync(join(dir, name), "utf8")]);

function report(pattern, accept = () => true) {
  return sources.flatMap(([name, source]) =>
    source.split("\n").flatMap((line, i) =>
      [...line.matchAll(pattern)].filter((m) => accept(m, line)).map((m) => `${name}:${i + 1} ${m[0].trim()}`),
    ),
  );
}

test("components take weights, curves and fonts from the shared tokens", () => {
  assert.deepEqual(report(/font-weight:\s*\d+|font:\s*(?:normal\s+)?\d{3}\s/g), []);
  assert.deepEqual(report(/cubic-bezier\([^)]*\)/g), []);
  assert.deepEqual(report(/ui-sans-serif|InterVariable|SFMono/g), []);
});

test("scripted animations never receive a CSS variable as easing", () => {
  // Element.animate() throws on var(), which unmounts the component. Use cssEase().
  assert.deepEqual(report(/["'`]var\(--mui-ease-[\w-]+\)["'`]/g), []);
});

test("components do not redeclare a color that has a token", () => {
  // Text, fill and accent levels. Shadows keep their own alphas.
  const level = /(?:^|[{;\s])(--[\w-]+|color|background|fill|stroke):\s*rgba?\(\s*(?:0[, ]+0[, ]+0\s*[,/]\s*0?\.(?:88|61|447|45|27|06|03)|255[, ]+255[, ]+255\s*[,/]\s*0?\.(?:9|62|46)|0[, ]+96[, ]+226\s*[,/]\s*0?\.(?:765|7)|77[, ]+141[, ]+255\s*[,/]\s*0?\.8)\)/g;
  assert.deepEqual(report(level), []);
  // Hooks for another library's theme gave a few components a second palette.
  assert.deepEqual(report(/--aui-[\w-]+/g), []);
});

test("every dark rule answers to .dark and data-theme alike", () => {
  assert.deepEqual(report(/\[data-theme="?dark"?\]/g, (_, line) => !line.includes(".dark")), []);
  assert.match(shared, /\n\.dark,\[data-theme="dark"\]\{/);
});

test("every --mui variable in use is defined", () => {
  const defined = new Set([shared, ...sources.map(([, s]) => s)].flatMap((s) => [...s.matchAll(/(--mui-[\w-]+)(?:\s*:|["'])/g)].map((m) => m[1])));
  assert.deepEqual(report(/var\((--mui-[\w-]+)\)/g, (m) => !defined.has(m[1])), []);
});

test("text levels keep 4.5:1 and icons 3:1 on every surface", () => {
  const block = (start) => {
    const css = shared.slice(shared.indexOf(start));
    return Object.fromEntries([...css.slice(0, css.indexOf("\n}")).matchAll(/--mui-([\w-]+):([^;]+);/g)].map((m) => [m[1], m[2]]));
  };
  const parse = (value) =>
    value.startsWith("#")
      ? [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1)
      : value.match(/[\d.]+/g).map(Number);
  const over = ([r, g, b, a], under) => [r, g, b].map((c, i) => c * a + under[i] * (1 - a));
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const start of ["\n:root{", '\n.dark,[data-theme="dark"]{']) {
    const t = block(start);
    for (const surface of ["bg", "panel", "surface", "surface-2", "bubble"]) {
      const under = parse(t[surface]);
      for (const [name, min] of [["strong", 7], ["text", 7], ["muted", 4.5], ["faint", 4.5], ["placeholder", 4.5], ["icon", 3], ["blue", 4.5], ["red", 4.5], ["amber", 4.5], ["green-text", 4.5], ["purple", 4.5]]) {
        const [a, b] = [luminance(over(parse(t[name]), under)), luminance(under)].sort((x, y) => y - x);
        const ratio = (a + 0.05) / (b + 0.05);
        assert.ok(ratio >= min, `${start.trim()} ${name} on ${surface}: ${ratio.toFixed(2)}`);
      }
    }
  }
});
