import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { tokenize } from "../src/components/highlight.ts";
import { nextRow } from "../src/components/menu.ts";

const of = (kind, code, language) =>
  tokenize(code, language).flatMap((line) => line.filter((t) => t.kind === kind).map((t) => t.text));
const text = (code, language) =>
  tokenize(code, language).map((line) => line.map((t) => t.text).join("")).join("\n");

test("comments follow the language, and a URL is not one", () => {
  assert.deepEqual(of("com", "curl -L https://example.com/a.sh # fetch", "bash"), ["# fetch"]);
  assert.deepEqual(of("com", "half = 7 // 2  # floor", "python"), ["# floor"]);
  assert.deepEqual(of("com", "class A { #id = 1; get() { return this.#id } } // private", "ts"), ["// private"]);
  assert.deepEqual(of("com", "echo ${#list[@]} $#", "sh"), []);
  assert.deepEqual(of("com", "open https://example.com/a # note"), ["# note"]);
  assert.deepEqual(of("com", "select 1 -- one", "SQL"), ["-- one"]);
  assert.deepEqual(of("com", "color: #fff; /* text */", "css"), ["/* text */"]);
});

test("comments and strings span lines, and may still be unfinished", () => {
  assert.deepEqual(of("com", "a /* one\ntwo */ b", "js"), ["/* one", "two */"]);
  assert.deepEqual(of("str", "x = `a\n  // b\nc`; y", "js"), ["`a", "  // b", "c`"]);
  assert.deepEqual(of("str", 'def f():\n  """Doc\n  # still doc', "python"), ['"""Doc', "  # still doc"]);
  // A backtick in a regular expression must not turn the rest of the file into a string.
  assert.deepEqual(of("kw", "s.replace(/`/g, '');\nconst a = 1;", "js"), ["const"]);
});

test("words are keywords only where the language uses them so", () => {
  assert.deepEqual(of("kw", "item.type ?? new Set([...import.meta])", "ts"), ["new", "import"]);
  assert.deepEqual(of("kw", "npm run build --if-present", "bash"), []);
  assert.deepEqual(of("key", '{"a": {"b": "c: d"}}', "json"), ['"a"', '"b"']);
  assert.deepEqual(of("num", '{"a": -1.5e3}', "json"), ["-1.5e3"]);
  assert.deepEqual(tokenize("graph TD; for x if y", "mermaid"), [[{ kind: undefined, text: "graph TD; for x if y" }]]);
});

test("tokenizing never changes the text, and stays fast on hostile input", () => {
  for (const file of readdirSync("src/components")) {
    const code = readFileSync("src/components/" + file, "utf8");
    for (const language of ["tsx", "bash", "python", "json", "css", undefined]) assert.equal(text(code, language), code);
  }
  const hostile = ["\\'", "`", "/*", "(/", '"', "'''"].map((s) => s.repeat(Math.floor(9999 / s.length))).join("\n");
  const start = performance.now();
  for (const language of ["js", "python", undefined]) assert.equal(text(hostile, language), hostile);
  assert.ok(performance.now() - start < 2000);
});

test("menu keys loop, skip disabled rows and stop at the ends of a plain list", () => {
  const disabled = (i) => i === 0 || i === 3;
  assert.equal(nextRow("ArrowDown", 2, 4, { disabled }), 1);
  assert.equal(nextRow("ArrowUp", 1, 4, { disabled }), 2);
  assert.equal(nextRow("Home", 2, 4, { disabled }), 1);
  assert.equal(nextRow("End", 1, 4, { disabled }), 2);
  assert.equal(nextRow("ArrowDown", -1, 3), 0);
  assert.equal(nextRow("ArrowUp", -1, 3), 2);
  assert.equal(nextRow("ArrowDown", 2, 3, { loop: false }), 2);
  assert.equal(nextRow("ArrowUp", 0, 3, { loop: false }), 0);
  assert.equal(nextRow("ArrowDown", 0, 2, { disabled: () => true }), undefined);
  assert.equal(nextRow("ArrowDown", 0, 0), undefined);
  assert.equal(nextRow("a", 0, 3), undefined);
});

test("copying and dismissing go through the shared files", () => {
  const found = (pattern, except) =>
    readdirSync("src/components")
      .filter((file) => !except.includes(file))
      .filter((file) => pattern.test(readFileSync("src/components/" + file, "utf8")));
  assert.deepEqual(found(/navigator\.clipboard|execCommand/, ["copy.ts"]), []);
  assert.deepEqual(found(/(?:document|window)\.addEventListener\(\s*"(?:pointerdown|mousedown|focusin)"/, ["popover.ts"]), []);
  // These two listen for their Ctrl+K shortcut only.
  assert.deepEqual(found(/(?:document|window)\.addEventListener\(\s*"keydown"/, ["popover.ts", "CommandMenu.tsx", "command-panel.tsx"]), []);
});
