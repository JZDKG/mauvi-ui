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
// Components are PascalCase. Everything else in the folder is a helper they import.
const files = readdirSync(compDir).filter((f) => /^[A-Z].*\.tsx$/.test(f)).sort();

const check = process.argv.includes("--check");
if (!check) mkdirSync(join(root, "public/r"), { recursive: true });
function output(path, content) {
  const filename = join(root, path);
  if (!check) return writeFileSync(filename, content);
  if (!existsSync(filename) || readFileSync(filename, "utf8") !== content) {
    throw new Error(`${path} is out of date. Run npm run registry.`);
  }
}

// Pinned to the major version that the components are written for.
const versions = { "react-markdown": "^10", "remark-gfm": "^4" };
const provided = new Set(["react", "react-dom"]);

/** The component and every local file it needs, with the npm packages they import. */
function bundle(entry) {
  const names = [entry];
  const packages = new Set();
  const found = [];
  for (const name of names) {
    const content = readFileSync(join(compDir, name), "utf8");
    found.push({
      path: `src/components/${name}`,
      type: name === entry ? "registry:ui" : "registry:lib",
      target: `components/mauvi-ui/${name}`,
      content,
    });
    for (const [, spec] of content.matchAll(/^(?:import|export|\})[^"'\n]*from ["']([^"']+)["']/gm)) {
      if (spec.startsWith("./")) {
        const base = spec.slice(2).replace(/\.js$/, "");
        const file = [`${base}.tsx`, `${base}.ts`].find((f) => existsSync(join(compDir, f)));
        if (!file) throw new Error(`${name} imports ${spec}, which does not exist.`);
        if (!names.includes(file)) names.push(file);
      } else {
        const pkg = spec.match(/^(?:@[^/]+\/)?[^/]+/)[0];
        if (!provided.has(pkg)) packages.add(versions[pkg] ? `${pkg}@${versions[pkg]}` : pkg);
      }
    }
  }
  return { files: found, dependencies: [...packages].sort() };
}

const items = [];
for (const file of files) {
  const name = file.replace(/\.tsx$/, "");
  const slug = kebab(name);
  const { files: itemFiles, dependencies } = bundle(file);
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: slug,
    type: "registry:ui",
    title: name,
    description: desc.get(name) ?? `${name} component from Mauvi UI.`,
    ...(dependencies.length ? { dependencies } : {}),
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
  "   This writes the component and the local files it imports into `components/mauvi-ui/` and installs `motion` if the component needs it.",
  "",
  `3. Copy the file from \`src/components/\` in ${REPO} together with the local files it imports, such as \`shared.ts\`, \`icons.tsx\` and \`popover.ts\`. Its registry entry lists them.`,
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
