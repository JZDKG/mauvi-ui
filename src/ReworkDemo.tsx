import { useEffect, useState } from "react";
import {
  ReworkComparison,
  type ReworkEdit,
  type ReworkSnapshot,
  type ReworkRecord,
  type ReworkComparisonData,
} from "./components/ReworkComparison";
import { useHydratedReducedMotion } from "./components/shared";

// Public Diff Timeline example, ordered by the time displayed in each tooltip.
const edits: ReworkEdit[] = [
  {
    at: 6,
    file: "app/page.tsx",
    added: 22,
    removed: 0,
    diff: [
      {
        kind: "add",
        text: 'import { LandingPage } from "@/components/landing-page";',
      },
      {
        kind: "add",
        text: "export default function Page() {",
      },
    ],
  },
  {
    at: 14,
    file: "components/landing-page.tsx",
    added: 38,
    removed: 0,
    diff: [
      {
        kind: "add",
        text: "export function LandingPage() {",
      },
      {
        kind: "add",
        text: '  return <main className="landing">',
      },
    ],
  },
  {
    at: 30,
    file: "components/hero.tsx",
    added: 44,
    removed: 0,
    diff: [
      {
        kind: "add",
        text: "export function Hero({ title }: HeroProps) {",
      },
      {
        kind: "add",
        text: '  return <section className="hero">',
      },
    ],
  },
  {
    at: 46,
    file: "components/pricing.tsx",
    added: 6,
    removed: 28,
    diff: [
      {
        kind: "del",
        text: 'const PLANS = [{ name: "Starter", price: 9 },',
      },
      {
        kind: "del",
        text: '  { name: "Team", price: 29 }];',
      },
      {
        kind: "add",
        text: 'import { PLANS } from "@/lib/plans";',
      },
    ],
  },
  {
    at: 58,
    file: "lib/brand.ts",
    added: 16,
    removed: 4,
    diff: [
      {
        kind: "del",
        text: 'export const accent = "#3b82f6";',
      },
      {
        kind: "add",
        text: 'export const accent = "var(--brand-accent)";',
      },
    ],
  },
  {
    at: 70,
    file: "components/landing-page.tsx",
    added: 12,
    removed: 8,
    diff: [
      {
        kind: "del",
        text: "  <Hero />",
      },
      {
        kind: "add",
        text: '  <Hero title="Ship faster" />',
      },
      {
        kind: "add",
        text: "  <Pricing />",
      },
    ],
  },
  {
    at: 84,
    file: "public/hero.png",
    added: 0,
    removed: 0,
    diff: [],
  },
  {
    at: 98,
    file: "app/page.tsx",
    added: 14,
    removed: 10,
    diff: [
      {
        kind: "del",
        text: "export const revalidate = 0;",
      },
      {
        kind: "add",
        text: "export const revalidate = 3600;",
      },
    ],
  },
  {
    at: 118,
    file: "components/hero.tsx",
    added: 26,
    removed: 6,
    diff: [
      {
        kind: "ctx",
        text: '  <section className="hero">',
      },
      {
        kind: "add",
        text: "    <h1>{title}</h1>",
      },
      {
        kind: "add",
        text: '    <p className="hero__lead">{lead}</p>',
      },
    ],
  },
  {
    at: 132,
    file: "components/pricing.tsx",
    added: 20,
    removed: 12,
    diff: [
      {
        kind: "del",
        text: "{PLANS.map((p) => <li>{p.name}</li>)}",
      },
      {
        kind: "add",
        text: "{PLANS.map((p) => <PlanCard key={p.id} plan={p} />)}",
      },
    ],
  },
  {
    at: 152,
    file: "components/landing-page.tsx",
    added: 24,
    removed: 6,
    diff: [
      {
        kind: "add",
        text: "  <Testimonials />",
      },
      {
        kind: "add",
        text: "  <Faq items={faq} />",
      },
    ],
  },
  {
    at: 162,
    file: "components/hero.test.tsx",
    added: 58,
    removed: 0,
    diff: [
      {
        kind: "add",
        text: 'it("renders the title", () => {',
      },
      {
        kind: "add",
        text: '  render(<Hero title="Ship faster" />);',
      },
    ],
  },
  {
    at: 188,
    file: "components/hero.tsx",
    added: 6,
    removed: 9,
    diff: [
      {
        kind: "del",
        text: '<Image src="/hero.png" priority alt="" />',
      },
      {
        kind: "add",
        text: "<Image",
      },
      {
        kind: "add",
        text: '  src="/hero.png" priority alt="Product preview"',
      },
    ],
  },
  {
    at: 200,
    file: "lib/brand.ts",
    added: 4,
    removed: 11,
    diff: [
      {
        kind: "del",
        text: "export const legacyColors = {",
      },
      {
        kind: "add",
        text: "export const colors = tokens.color;",
      },
    ],
  },
  {
    at: 212,
    file: "components/hero.test.tsx",
    added: 28,
    removed: 0,
    diff: [
      {
        kind: "add",
        text: 'it("loads the hero image eagerly", () => {',
      },
      {
        kind: "add",
        text: '  expect(img).toHaveAttribute("fetchpriority", "high");',
      },
    ],
  },
];
const scenes = {
  reference: ["Diff Timeline", "Diff Timeline"],
  command: ["Command rerun", "命令复验"],
  browser: ["Browser case", "浏览器用例"],
  file: ["Compare archives", "归档逐行对照"],
  missing: ["Missing evidence", "证据缺失"],
  pending: ["Awaiting verification", "等待验证"],
  changed: ["Criteria changed", "验收条件变更"],
  binary: ["Binary files", "二进制文件"],
  error: ["Invalid archive", "原件校验失败"],
};
function Playback({ play }: { play: boolean }) {
  const reduced = useHydratedReducedMotion();
  const [time, setTime] = useState(play ? 0 : 226);
  useEffect(() => {
    if (!play || reduced) return;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const elapsed = Math.min(226, Math.max(0, now - start) * 0.018);
      setTime(elapsed);
      if (elapsed < 226) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [play, reduced]);
  const elapsed = reduced ? 226 : time;
  return (
    <ReworkComparison
      activity={{
        agent: { id: "frontend", name: "Frontend agent" },
        context: "PR #214",
        edits,
        elapsed,
        live: elapsed < 226,
      }}
    />
  );
}
const samples = [
  ".hero {\n  width: 640px;\n  margin: auto;\n}\n",
  ".hero {\n  width: min(100%, 640px);\n  margin: auto;\n}\n",
];
function Example({ scene, zh }: { scene: string; zh: boolean }) {
  const [entry, open] = useState<ReworkSnapshot>();
  const [urls, setUrls] = useState<string[]>([]);
  const file = ["file", "binary", "error"].includes(scene);
  useEffect(() => {
    if (!file) return;
    const links = samples.map((text) => URL.createObjectURL(new Blob([text], { type: "text/plain" })));
    setUrls(links);
    return () => links.forEach((link) => URL.revokeObjectURL(link));
  }, [file]);
  const browser = scene === "browser";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const title = t(
    "Keep the hero inside the viewport at 375 px.",
    "在 375 px 宽的屏幕上，首屏内容不应横向溢出。",
  );
  const details = browser ? { caseId: "hero", viewport: "375 × 812" } : {};
  const snapshots: ReworkSnapshot[] = samples.map((_, i) => ({
    assignmentId: "run" + i,
    recordId: (file ? "delivery:" : "verification:") + i,
    version: { label: "v" + (i + 1), contentId: "revision-" + i },
    ...details,
    ...(file ? { artifactId: "hero" + i } : {}),
    status: file ? "available" : i ? "passed" : "failed",
    summary: file
      ? "styles/hero.css"
      : i
        ? t("No horizontal overflow", "页面无横向溢出")
        : t("Overflow by 265 px", "横向溢出 265 px"),
  }));
  const timeline: ReworkRecord[] = snapshots.map((s, i) => ({
    kind: file ? "delivery" : browser ? "browser_verification" : "verification",
    recordId: s.recordId,
    assignmentId: s.assignmentId,
    version: s.version,
    at: i ? "10:46" : "10:32",
    evidence: file
      ? {
          artifacts: [
            {
              id: s.artifactId!,
              path: s.summary,
              name: "hero.css",
              status: "archived",
              kind: scene === "binary" ? "binary" : "text",
              sha256: "example-" + i,
              sizeBytes: new TextEncoder().encode(samples[i]).length,
            },
          ],
        }
      : undefined,
  }));
  const target: ReworkComparisonData["target"] = {
    sourceAssignmentId: "run0",
    ...(file
      ? { kind: "artifact", artifactId: "hero0", recordId: "delivery:0" }
      : browser
        ? { kind: "browser_case", caseId: "hero", viewport: "375 × 812", verificationId: "0" }
        : { kind: "command", verificationId: "0" }),
  };
  const comparison: ReworkComparisonData = {
    feedback: title,
    target,
    currentAssignmentId: "run1",
    previous: snapshots[0],
    current: scene === "pending" ? undefined : snapshots[1],
    comparability:
      scene === "changed"
        ? "spec_changed"
        : scene === "pending"
          ? "pending"
          : scene === "missing"
            ? "missing"
            : "comparable",
    remainingChecks: [t("Check the tablet layout", "检查平板布局")],
    missingEvidence: scene === "missing" ? [t("Current verification receipt", "本轮验证回执")] : [],
  };
  return (
    <>
      <ReworkComparison
        comparison={comparison}
        locale={zh ? "zh" : "en"}
        timeline={scene === "missing" ? timeline.slice(0, 1) : timeline}
        threadId="example"
        onOpenRecord={open}
        getArchiveUrl={(ref) => urls[ref.recordId === "delivery:0" ? 0 : 1]}
        loadArchive={async ({ recordId, artifact }) => ({
          status: 200,
          bytes: new TextEncoder().encode(samples[recordId === "delivery:0" ? 0 : 1]),
          sha256: scene === "error" ? "mismatch" : artifact.sha256!,
        })}
      />
      {entry && (
        <div className="mpic-controls" role="status">
          <span>
            {entry.version?.label} · {browser ? entry.viewport : "npm run test:layout"} · {entry.summary}
          </span>
          <button type="button" onClick={() => open(undefined)}>
            {t("Close", "关闭")}
          </button>
        </div>
      )}
    </>
  );
}

export default function ReworkDemo({ detail, zh }: { detail: boolean; zh: boolean }) {
  const [scene, choose] = useState("reference");
  const [round, reset] = useState(0);
  return (
    <div className="mpde-demo-content">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={scene}
            onChange={(e) => {
              choose(e.target.value);
              reset(0);
            }}
          >
            {Object.entries(scenes).map(([key, label]) => (
              <option key={key} value={key}>
                {label[zh ? 1 : 0]}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => reset((n) => n + 1)}>
            {scene === "reference" ? (zh ? "重播" : "Replay") : zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {scene === "reference" ? (
        <Playback key={round} play={detail || round > 0} />
      ) : (
        <Example key={scene + round} scene={scene} zh={zh} />
      )}
    </div>
  );
}
