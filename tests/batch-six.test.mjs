import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import * as ui from "../dist-lib/index.js";

test("batch six exports render in ESM and CommonJS, sharing styles across instances", () => {
  const cjs = createRequire(import.meta.url)("../dist-lib/index.cjs");
  const samples = {
    QuestionWizard: { questions: [] },
    PlanWorkbench: { items: [] },
    VerificationReport: { checks: [] },
    DiffAnnotation: { files: [] },
    BriefingDigest: { items: [] },
    SessionSidebar: { sessions: [] },
    ExecutorCard: { executor: { id: "cli", label: "CLI", state: "ready" } },
    McpServerCard: { server: { id: "mcp", name: "MCP", transport: "http", trust: "confirm", status: "connected" } },
  };
  for (const lib of [ui, cjs]) {
    const html = renderToString(createElement("main", null, ...Object.entries(samples).flatMap(([name, props]) => [
      createElement(lib[name], props), createElement(lib[name], props),
    ])));
    assert.equal(html.match(/--mui-bg:#ffffff/g)?.length, 1);
    for (const name of Object.keys(samples)) {
      assert.equal(html.split("mauvi-ui/0.2.2/" + name).length, 2, name);
    }
  }
});

test("published declarations resolve in TypeScript NodeNext projects", () => {
  execFileSync(process.execPath, [
    "node_modules/typescript/bin/tsc", "--noEmit", "--module", "NodeNext",
    "--moduleResolution", "NodeNext", "--target", "ES2022", "dist-lib/index.d.ts",
  ], { stdio: "inherit" });
});
