// Generates ecosystem distribution artifacts from source + README table:
//   public/llms.txt          — agent-readable index
//   public/r/<name>.json     — shadcn registry items (source inlined)
//   public/r/registry.json   — registry catalog
//   registry.json            — repo-root registry index
// Run: node scripts/build-registry.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const compDir = join(root, "src/components");
const SITE = "https://jzdkg.github.io/mauvi-ui";
const REPO = "https://github.com/JZDKG/mauvi-ui";

const readme = readFileSync(join(root, "README.md"), "utf8");
const desc = new Map();
for (const line of readme.split("\n")) {
  const m = line.match(/^\| `([A-Za-z]+)`[^|]*\| (.+) \|$/);
  if (m) desc.set(m[1], m[2].trim());
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2").toLowerCase();
const files = readdirSync(compDir).filter((f) => f.endsWith(".tsx") && !["icons.tsx", "agent-ui.tsx", "composer-icons.tsx", "message-copy.tsx", "workspace-tree.tsx", "command-panel.tsx", "attachment-dropzone.tsx", "effort-control.tsx", "model-menu.tsx", "model-catalog.tsx", "empty-panel.tsx", "loading-state.tsx", "notice-cards.tsx", "inline-notice.tsx", "plan-draft-fields.tsx", "plan-steps.tsx", "plan-actual.tsx", "plan-snapshot.tsx", "plan-live.tsx"].includes(f)).sort();
const shared = readFileSync(join(compDir, "shared.ts"), "utf8");
const icons = readFileSync(join(compDir, "icons.tsx"), "utf8");

const check = process.argv.includes("--check");
if (!check) mkdirSync(join(root, "public/r"), { recursive: true });
function output(path, content) {
  const filename = join(root, path);
  if (!check) return writeFileSync(filename, content);
  if (!existsSync(filename) || readFileSync(filename, "utf8") !== content) {
    throw new Error(`${path} is out of date. Run npm run registry.`);
  }
}

function sourceFile(name, type, content) {
  return { path: `src/components/${name}`, type, target: `components/mauvi-ui/${name}`, content };
}

const items = [];
for (const file of files) {
  const name = file.replace(/\.tsx$/, "");
  const slug = kebab(name);
  const src = readFileSync(join(compDir, file), "utf8");
  const itemFiles = [sourceFile(file, "registry:ui", src)];
  if (name === "PlanDraftEditor" || src.includes('from "./shared"')) itemFiles.push(sourceFile("shared.ts", "registry:lib", shared));
  if (src.includes('from "./icons"')) itemFiles.push(sourceFile("icons.tsx", "registry:lib", icons));
  if (src.includes('from "./agent-ui"')) {
    itemFiles.push(sourceFile("agent-ui.tsx", "registry:lib", readFileSync(join(compDir, "agent-ui.tsx"), "utf8")));
  }
  if (src.includes('from "./permission-host.js"')) itemFiles.push(sourceFile("permission-host.ts", "registry:lib", readFileSync(join(compDir, "permission-host.ts"), "utf8")));
  if (src.includes('from "./composer-icons"')) {
    itemFiles.push(sourceFile("composer-icons.tsx", "registry:lib", readFileSync(join(compDir, "composer-icons.tsx"), "utf8")));
  }
  for (const helper of ["message-copy.tsx", "TableBlock.tsx", "workspace-tree.tsx", "command-panel.tsx", "attachment-dropzone.tsx", "effort-control.tsx", "model-menu.tsx", "model-catalog.tsx", "empty-panel.tsx", "loading-state.tsx", "notice-cards.tsx", "inline-notice.tsx", "plan-draft-fields.tsx", "plan-steps.tsx", "plan-actual.tsx", "plan-live.tsx"]) {
    if (src.includes('from "./' + helper.replace(/\.tsx$/, ".js") + '"')) {
      itemFiles.push(sourceFile(helper, "registry:lib", readFileSync(join(compDir, helper), "utf8")));
    }
  }
  if (["AgentPlan", "PlanWorkbench", "PlanDraftEditor"].includes(name)) {
    const extras = [];
    if (name !== "AgentPlan") extras.push("PlanInputContext.tsx");
    if (name !== "PlanDraftEditor") extras.push("plan-snapshot.tsx");
    for (const file of [...extras, "plan-draft-style.ts"]) {
      itemFiles.push(sourceFile(file, "registry:lib", readFileSync(join(compDir, file), "utf8")));
    }
  }
  if (name === "PlanExploration") {
    itemFiles.push(sourceFile("ReasoningSummary.tsx", "registry:lib", readFileSync(join(compDir, "ReasoningSummary.tsx"), "utf8")));
  }
  if (name === "ThreadTranscript") {
    for (const helper of ["ApprovalCard", "ContextCompaction", "ReasoningSummary", "MarkdownMessage", "TableBlock", "message-copy"]) {
      const file = helper + ".tsx";
      itemFiles.push(sourceFile(file, "registry:lib", readFileSync(join(compDir, file), "utf8")));
    }
  }
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:ui",
    title: name,
    description: desc.get(name) ?? `${name} component from Mauvi UI.`,
    ...(src.includes('from "motion/react"') ? { dependencies: ["motion"] } : {}),
    ...(name === "MarkdownMessage" || name === "ThreadTranscript" ? { dependencies: ["react-markdown@^10", "remark-gfm@^4"] } : {}),
    files: itemFiles,
  };
  output(`public/r/${slug}.json`, JSON.stringify(item, null, 2) + "\n");
  const { $schema, ...metadata } = item;
  items.push({ ...metadata, files: itemFiles.map(({ content, ...file }) => file) });
}

const catalog = { $schema: "https://ui.shadcn.com/schema/registry.json", name: "mauvi-ui", homepage: `${SITE}/`, items };
output("public/r/registry.json", JSON.stringify(catalog, null, 2) + "\n");
output("registry.json", JSON.stringify(catalog, null, 2) + "\n");

const lines = [
  "# Mauvi UI",
  "",
  `> ${items.length} open-source React components for AI agent interfaces — tool calls, approvals, activity logs, traces, queues, diffs. MIT. React 19 + TypeScript, one file per component, self-contained styles (no Tailwind required). Richer motion uses the Motion library (marked \`@dependency motion\` in the file header); simple transitions are hand-written CSS. Dark mode via \`data-theme="dark"\` or a \`dark\` class on any ancestor. Restyle through the \`--mui-*\` variables in shared.ts. Use the \`labels\` prop where available. The interactive agent views and prompt editor accept \`locale="en"\` or \`locale="zh"\`.`,
  "",
  "## Install",
  "",
  "Three ways to install (React 19 required):",
  "",
  "1. npm (whole library): `npm install mauvi-ui` — https://www.npmjs.com/package/mauvi-ui",
  "",
  "2. shadcn registry (recommended for agents):",
  "",
  "```bash",
  `npx shadcn@latest add ${SITE}/r/<name>.json`,
  "```",
  "",
  "   This writes the component (plus shared.ts / icons.tsx / agent-ui.tsx / composer-icons.tsx / permission-host.ts when needed) into `components/mauvi-ui/` and installs `motion` if the component needs it.",
  "",
  `3. Copy the file from \`src/components/\` in ${REPO} together with \`shared.ts\`, \`icons.tsx\` and any imported \`agent-ui.tsx\` and helpers such as \`composer-icons.tsx\` and \`permission-host.ts\`.`,
  "",
  `Agent skill: [skills/mauvi-ui/SKILL.md](${REPO}/blob/main/skills/mauvi-ui/SKILL.md) teaches coding agents which component fits which agent-UI problem.`,
  "",
  "## Docs",
  "",
  `- [Live demo](${SITE}/?lang=en): every component interactive, with props and code`,
  `- [GitHub](${REPO})`,
  `- [Registry catalog](${SITE}/r/registry.json)`,
  `- [Interactive agent examples](${REPO}/blob/main/src/AgentDemos.tsx) use local sample data. Pass jobs and workers for AgentQueue, a nested root for TraceWaterfall, a root with a task for AgentTree, or stations and lines for AgentMetroMap.`,
  `- [ChatComposer demo](${SITE}/?lang=en#components/chat-composer) supports plans, folders, apps, permissions and model selection. Use onSubmitPrompt for the full context or onSend for text and model ID.`,
  "",
  "- For host-controlled permissions pass permissionHost to ChatComposer or AutonomyDial. Use newThread for first-send confirmation. Local demo state cannot authorize a tool.",
  "",
  "## Components",
  "",
  ...items.map((i) => `- [${i.title}](${SITE}/r/${i.name}.json): ${i.description}`),
  "",
];
output("public/llms.txt", lines.join("\n"));
console.log(`registry: ${items.length} items ${check ? "verified" : "generated"}`);
