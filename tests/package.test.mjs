import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import * as ui from "../dist-lib/index.js";

test("packaged entry points and types work for ESM, CJS, Bundler and NodeNext consumers", (t) => {
  // Use an isolated package under the project so that it can resolve the installed peers.
  const cwd = mkdtempSync(resolve(".consumer-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const [tarball] = JSON.parse(
    execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", cwd]),
  );
  for (const path of ["dist-lib/index.js", "dist-lib/index.cjs", "dist-lib/index.d.ts"]) {
    assert.ok(
      tarball.files.some((file) => file.path === path),
      `Missing ${path} in npm package`,
    );
  }
  assert.ok(!tarball.files.some((file) => file.path.endsWith("favicon.svg")));
  const dir = join(cwd, "node_modules", "mauvi-ui");
  mkdirSync(dir, { recursive: true });
  execFileSync("tar", ["-xzf", join(cwd, tarball.filename), "-C", dir, "--strip-components=1"]);
  const manifest = JSON.parse(
    execFileSync(process.execPath, ["-p", 'JSON.stringify(require("mauvi-ui/package.json"))'], { cwd }),
  );
  assert.ok(manifest.peerDependencies.motion);
  assert.notEqual(manifest.peerDependenciesMeta?.motion?.optional, true);
  for (const expr of ['require("mauvi-ui")', '(await import("mauvi-ui"))']) {
    execFileSync(
      process.execPath,
      ["-e", `if (typeof ${expr}.ToolCallCard !== "function") process.exit(1)`],
      { cwd },
    );
  }
  writeFileSync(
    join(cwd, "consumer.mts"),
    'import { ToolCallCard, type ToolCallCardProps } from "mauvi-ui";\nconst props: ToolCallCardProps = { name: "read", summary: "read" };\nToolCallCard(props);',
  );
  for (const [module, resolution] of [
    ["ESNext", "bundler"],
    ["NodeNext", "NodeNext"],
  ]) {
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/typescript/bin/tsc"),
        "--strict",
        "--noEmit",
        "--module",
        module,
        "--moduleResolution",
        resolution,
        "--target",
        "ES2022",
        "consumer.mts",
      ],
      { cwd, stdio: "inherit" },
    );
  }
});

test("React 19 deduplicates shared and component styles during SSR", () => {
  const cards = Array.from({ length: 100 }, (_, key) =>
    h(ui.ToolCallCard, { name: "read", summary: "done", status: "done", key }),
  );
  const html = renderToStaticMarkup(cards);
  assert.equal(html.match(/--mui-bg:#ffffff/g)?.length, 1);
  assert.equal(html.match(/mauvi-ui\/[^/"]+\/ToolCallCard/g)?.length, 1);
});

test("long chains render a single folded summary without recursive traversal", () => {
  const spans = Array.from({ length: 2000 }, (_, i) => ({
    id: String(i),
    parentId: i ? String(i - 1) : undefined,
    type: "tool",
    label: "call " + i,
    startMs: i,
    durationMs: 1,
  }));
  const html = renderToStaticMarkup(h(ui.TraceWaterfall, { spans, defaultCollapsedIds: ["0"] }));
  assert.match(html, /1999 items/);
  assert.doesNotMatch(html, /call 1999/);
});

test("IDs and variable names cannot accidentally resolve inherited properties", () => {
  for (const id of ["constructor", "toString", "__proto__"]) {
    const item = { id, title: "test", actions: ["Yes", "No"] };
    assert.match(renderToStaticMarkup(h(ui.DecisionInbox, { items: [item] })), /Yes/);
    assert.match(
      renderToStaticMarkup(h(ui.PromptEditor, { value: "{{" + id + "}}", variables: [] })),
      /RESOLVED PREVIEW|Resolved preview/i,
    );
  }
});
