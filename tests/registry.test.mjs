import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("registry and llms.txt match the current sources", () => {
  execFileSync(process.execPath, ["scripts/build-registry.mjs", "--check"]);
  const catalog = JSON.parse(read("registry.json"));
  assert.ok(catalog.items.some(item => item.name === "agent-steering"));
  assert.ok(catalog.items.some(item => item.name === "reasoning-summary"));
  assert.ok(catalog.items.some(item => item.name === "context-compaction"));
  assert.ok(catalog.items.some(item => item.name === "session-grants"));
  assert.ok(catalog.items.some(item => item.name === "evidence-feedback"));
  assert.ok(catalog.items.some(item => item.name === "rework-comparison"));
  assert.ok(catalog.items.some(item => item.name === "artifact-card"));
  assert.ok(catalog.items.some(item => item.name === "delivery-pdf-preview"));
  assert.ok(catalog.items.some(item => item.name === "interrupted-panel"));
  assert.equal(catalog.items.length, 73);
  assert.equal(read("registry.json"), read("public/r/registry.json"));
  assert.deepEqual(readdirSync("public/r").filter(f => f.endsWith(".json")).sort(),
    ["registry.json", ...catalog.items.map(i => i.name + ".json")].sort());
  const index = read("src/index.ts");
  const llms = read("public/llms.txt");
  for (const { name, title, files } of catalog.items) {
    assert.ok(index.includes("export { " + title + ","), title);
    const url = "r/" + name + ".json";
    assert.ok(llms.includes("/" + url + ")"), name);
    const item = JSON.parse(read("public/" + url));
    assert.equal(item.files[0].path, "src/components/" + title + ".tsx");
    assert.deepEqual(item.files.map(({ content, ...metadata }) => metadata), files);
    const targets = new Set(files.map(f => f.target.replace(/\.tsx?$/, "")));
    for (const file of item.files) {
      assert.equal(file.content, read(file.path), name);
      assert.equal(file.target, "components/mauvi-ui/" + basename(file.path));
      for (const [, dep] of file.content.matchAll(/from ["'](\.\/[^"']+)["']/g)) {
        // TypeScript resolves NodeNext .js specifiers to the bundled .ts/.tsx source.
        assert.ok(targets.has(join(dirname(file.target), dep.replace(/\.js$/, ""))), name + " missing " + dep);
      }
    }
    assert.equal(!!item.dependencies?.includes("motion"),
      item.files.some(f => /from ["']motion\/react["']/.test(f.content)), name);
  }
});
