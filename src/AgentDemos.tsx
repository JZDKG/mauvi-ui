import { lazy, useEffect, useState } from "react";
import { useI18n } from "./i18n";
import { useHydratedReducedMotion } from "./components/shared";
import type { TreeAgent, TreeResolution } from "./components/AgentTree";
import type { QueueJob } from "./components/AgentQueue";
import type { RunSpan } from "./components/TraceWaterfall";
import type { GridLine, GridStation } from "./components/AgentMetroMap";

const Tree = lazy(() => import("./components/AgentTree").then((m) => ({ default: m.AgentTree })));
const Trace = lazy(() => import("./components/TraceWaterfall").then((m) => ({ default: m.TraceWaterfall })));
const Queue = lazy(() => import("./components/AgentQueue").then((m) => ({ default: m.AgentQueue })));
const Metro = lazy(() => import("./components/AgentMetroMap").then((m) => ({ default: m.AgentMetroMap })));

// Virtual time in ms. A new cycle resets only the demo, never consumer state.
function usePlayback(speed: number, cycle: number, frozen = false, interval = 50) {
  const [elapsed, set] = useState(0);
  const reduced = useHydratedReducedMotion();
  useEffect(() => {
    if (frozen) return;
    let last = performance.now();
    const timer = setInterval(
      () => {
        const current = performance.now(),
          dt = current - last;
        last = current;
        if (!document.hidden) set((n) => n + dt * speed);
      },
      reduced ? 1000 : interval,
    );
    return () => clearInterval(timer);
  }, [speed, reduced, frozen, interval]);
  return { time: Math.floor(elapsed % cycle), round: Math.floor(elapsed / cycle) };
}
function useLanguage() {
  const { locale } = useI18n();
  return { locale, t: (en: string, zh: string) => (locale === "zh" ? zh : en) };
}

export function TreeDemo() {
  const { locale, t } = useLanguage();
  const { time: clock, round } = usePlayback(8, 148000);
  const time = Math.min(clock, 101000);
  const [actions, set] = useState<Record<string, TreeResolution>>({});
  const [fold, change] = useState<string[]>();
  useEffect(() => {
    set({});
    change(undefined);
  }, [round]);
  const n = (
    id: string,
    name: string,
    model: string,
    task: string,
    start: number,
    end: number,
    cost: number,
    tools: string[],
    children: TreeAgent[] = [],
  ): TreeAgent => {
    const action = actions[id];
    const reviewing = id === "writer" && !action;
    const waiting = reviewing && time >= 44000 && time < 59000;
    // The writer is idle while the two drafts await sign-off.
    const reviewTime = reviewing ? Math.min(15000, Math.max(0, time - 44000)) : 0;
    const activeDuration = end - start - (reviewing ? 15000 : 0);
    const failed = id === "test" && time >= end;
    const stopped = action === "reject" || action === "dismiss";
    return {
      id,
      name,
      model,
      task,
      tools,
      started: start,
      ended: time >= end ? end : undefined,
      children: children.filter((c) => time >= c.started!),
      cost: cost * Math.max(0, Math.min(1, (time - start - reviewTime) / activeDuration)),
      status: stopped
        ? "stopped"
        : waiting
          ? "waiting"
          : failed && action !== "retry"
            ? "failed"
            : time < end
              ? "running"
              : "done",
      ask: waiting
        ? t(
            "Formal or friendly for the plan names? Both drafts are in Notion.",
            "方案名用正式还是亲切的语气？两版草稿都在 Notion。",
          )
        : undefined,
      error: failed
        ? t(
            "2 of 14 checkout tests fail – coupon codes aren't applied",
            "14 项结账测试有 2 项失败，优惠码未生效",
          )
        : undefined,
    };
  };
  const root = n(
    "lead",
    t("Orchestrator", "协调员"),
    "Opus 5.5",
    t("Launch the new pricing page by Friday", "本周五前上线新定价页"),
    0,
    101000,
    1.112,
    ["slack", "notion", "github"],
    [
      n(
        "research",
        t("Researcher", "研究员"),
        "Sonnet 5.5",
        t("Compare the pricing of five competitors", "比较五家竞品的定价"),
        6000,
        51000,
        0.178,
        ["notion", "slack"],
        [
          n(
            "scrape",
            t("Scraper", "采集器"),
            "Gemini 3.8 Flash",
            t("Read the pricing pages of Linear, Notion and three more", "读取 Linear、Notion 等五个定价页"),
            14000,
            36000,
            0.03,
            ["notion"],
          ),
          n(
            "analysis",
            t("Analyst", "分析师"),
            "Sonnet 5.5",
            t("Summarize 120 G2 reviews that mention price", "整理 120 条提到价格的 G2 评论"),
            21000,
            48000,
            0.082,
            ["hubspot", "notion"],
          ),
        ],
      ),
      n(
        "writer",
        t("Writer", "文案"),
        "Sonnet 5.5",
        t("Write the copy for the three plans", "撰写三档方案的介绍"),
        11000,
        80000,
        0.19,
        ["notion", "figma"],
      ),
      n(
        "coder",
        t("Coder", "开发者"),
        "GPT-6 Sol",
        t("Build the page and wire up checkout", "开发定价页并接入结账流程"),
        16000,
        96000,
        0.482,
        ["github", "stripe", "figma"],
        [
          n(
            "test",
            t("Tester", "测试员"),
            "GPT-6 Mini",
            t("Write and run the checkout tests", "编写并运行结账测试"),
            29000,
            56000,
            0.04,
            ["github"],
          ),
          n(
            "retry",
            t("Tester", "测试员"),
            "GPT-6 Mini",
            t("Fix the coupon test and run all again", "修复优惠码测试并重新运行全部测试"),
            60500,
            86500,
            0.038,
            ["github", "stripe"],
          ),
        ],
      ),
    ],
  );
  return (
    <Tree
      key={round}
      root={root}
      locale={locale}
      now={time}
      collapsed={fold ?? (time >= 75000 ? ["research"] : [])}
      onCollapsedChange={change}
      onResolve={(node, action) => set((a) => ({ ...a, [node.id]: action }))}
    />
  );
}

// The sample payloads shown when a span is inspected.
const traceExamples: Record<string, [string, string?]> = {
  root: [
    "Launch the new pricing page by Friday",
    "Pricing page is live behind a flag – PR #482 open, copy in Notion, plans in HubSpot, #launch told",
  ],
  plan: [
    "Split “launch the new pricing page” into research, copy and build",
    "3 sub-agents: Researcher, Writer, Coder – Slack and HubSpot at the end",
  ],
  research: [
    "Compare the pricing of five competitors",
    "Most charge per seat; two have a free tier – summary in Notion",
  ],
  query1: ["linear.app pricing per seat 2026", "8 results – linear.app/pricing first"],
  query2: ["notion pricing plans business", "10 results – notion.com/pricing first"],
  query3: ["select plan, count(*) from workspaces group by plan", "Free 8,412 · Pro 1,906 · Team 311"],
  g2: ["g2.com reviews that mention price, last 12 months", "120 reviews read – 38 mention per-seat pricing"],
  summary: [
    "5 pricing pages, 120 reviews, our plan usage",
    "Per seat wins; keep a free tier; Team at $12 undercuts Linear",
  ],
  writer: ["Write the copy for the three plans", "Copy for Free, Pro and Team – saved in Notion"],
  voice: ["Brand / Voice and tone", "2 pages, 1,840 words"],
  frames: ["Pricing / Desktop, Pricing / Mobile", "3 frames – 6 text slots per plan"],
  copy: [
    "Voice guide, research summary, 3 frames with 6 slots each",
    "Free: “Start for free” · Pro: “For growing teams” · Team: “Everything, together”",
  ],
  save: ["Launch / Pricing copy v1", "Page updated – 3 sections"],
  dev: ["Build the page and wire up checkout", "PR #482 – pricing page, Stripe prices, checkout tests green"],
  branch: ["feat/pricing-page from main", "Branch created"],
  page: [
    "Figma frames, plan copy, the existing /pricing route",
    "pricing/page.tsx, PlanCard.tsx, 3 more files – 412 lines",
  ],
  prices: ["Pro $8 / seat / month, Team $12 / seat / month", "2 prices created in test mode"],
  test: ["pnpm test checkout"],
  fix: [
    "The two failing tests and checkout/coupon.ts",
    "Apply the coupon per seat, not to the total – 1 file changed",
  ],
  retry: ["pnpm test checkout", "14 of 14 passed"],
  pr: ["feat/pricing-page → main", "PR #482 opened, 2 reviewers asked"],
  update: ["Products: Free, Pro, Team", "3 products updated"],
  post: ["Pricing page is ready for review – PR #482", "Posted, 3 reactions"],
};
export function TraceDemo() {
  const { locale, t } = useLanguage();
  const { time, round } = usePlayback(6, 102000, false, 32);
  const now = Math.min(time, 81600);
  const [fold, change] = useState<string[]>();
  const [inspected, inspect] = useState<string | null>();
  useEffect(() => {
    change(undefined);
    inspect(undefined);
  }, [round]);
  // Once a visitor interacts, leave their selection alone for this cycle.
  const previewError = inspected === undefined && now >= 53400 && now < 66600;
  const auto = [...(now >= 41400 ? ["research"] : []), ...(now >= 49800 ? ["writer"] : [])];
  function span(
    id: string,
    name: string,
    kind: RunSpan["kind"],
    start: number,
    length: number,
    detail: string,
    cost = 0,
    tokens = [0, 0],
    children?: RunSpan[],
    input?: string,
    output?: string,
    error?: string,
  ): RunSpan {
    const fraction = Math.max(0, Math.min(1, (now - start) / length));
    return {
      id,
      name,
      kind,
      start,
      detail,
      model: kind === "tool" ? undefined : detail,
      end: fraction === 1 ? start + length : undefined,
      // The prompt is billed on dispatch, generated tokens accrue over time.
      cost: fraction === 1 ? cost : kind === "llm" ? cost * (0.25 + 0.75 * fraction) : 0,
      tokensIn: tokens[0] ?? 0,
      tokensOut: Math.round((tokens[1] ?? 0) * fraction),
      status: fraction < 1 ? "running" : error ? "failed" : "done",
      input: locale === "en" ? traceExamples[id]?.[0] : (input ?? name + " · " + detail),
      output:
        fraction < 1 || error
          ? undefined
          : locale === "en"
            ? traceExamples[id]?.[1]
            : (output ?? t("Completed", "已完成") + " · " + name),
      error: fraction === 1 ? error : undefined,
      children: children?.filter((s) => s.start <= now),
    };
  }
  const root = span(
    "root",
    t("Orchestrator", "协调员"),
    "agent",
    0,
    81600,
    "Opus 5.5",
    0,
    [],
    [
      span(
        "plan",
        t("Plan the launch", "规划发布"),
        "llm",
        900,
        6900,
        "Opus 5.5",
        0.115,
        [3240, 880],
        undefined,
        t(
          "Split “launch the new pricing page” into research, copy and build",
          "将定价页上线拆分为调研、文案和开发任务",
        ),
        t(
          "3 sub-agents: Researcher, Writer, Coder – Slack and HubSpot at the end",
          "三个子智能体分别处理调研、文案和开发，最后更新 Slack 和 HubSpot",
        ),
      ),
      span(
        "research",
        t("Researcher", "研究员"),
        "subagent",
        8100,
        29700,
        "Sonnet 5.5",
        0,
        [],
        [
          span("query1", "web_search", "tool", 9000, 5400, t("Linear pricing", "Linear 定价"), 0.005),
          span("query2", "web_search", "tool", 9300, 7200, t("Notion pricing", "Notion 定价"), 0.005),
          span("query3", t("Query plan usage", "查询使用量"), "tool", 9720, 3480, "Postgres"),
          span(
            "g2",
            t("Read G2 reviews", "读取 G2 评价"),
            "tool",
            15000,
            12600,
            t("120 pages", "120 页"),
            0.02,
          ),
          span(
            "summary",
            t("Summarize findings", "总结调研"),
            "llm",
            27900,
            9300,
            "Gemini 3.8 Flash",
            0.018,
            [41200, 1350],
          ),
        ],
      ),
      span(
        "writer",
        t("Writer", "文案"),
        "subagent",
        11400,
        37200,
        "Sonnet 5.5",
        0,
        [],
        [
          span("voice", t("Read brand voice", "读取品牌语调"), "tool", 12000, 3600, "Notion"),
          span("frames", t("Read pricing frames", "读取定价设计稿"), "tool", 12300, 5100, "Figma"),
          span(
            "copy",
            t("Draft plan copy", "撰写文案"),
            "llm",
            18000,
            23400,
            "Sonnet 5.5",
            0.091,
            [9820, 4120],
          ),
          span("save", t("Save draft", "保存草稿"), "tool", 42000, 3600, "Notion"),
        ],
      ),
      span(
        "dev",
        t("Coder", "开发者"),
        "subagent",
        15600,
        58800,
        "GPT-6 Sol",
        0,
        [],
        [
          span("branch", t("Create branch", "新建分支"), "tool", 16200, 2100, "GitHub"),
          span(
            "page",
            t("Write pricing page", "编写定价页"),
            "llm",
            18600,
            19800,
            "GPT-6 Sol",
            0.162,
            [18380, 6180],
          ),
          span("prices", t("Create prices", "创建价格"), "tool", 39000, 3000, "Stripe"),
          span(
            "test",
            t("Run checkout tests", "运行结账测试"),
            "tool",
            42600,
            8400,
            "GitHub",
            0,
            [],
            undefined,
            "pnpm test checkout",
            undefined,
            t(
              "2 of 14 checkout tests fail – coupon codes aren't applied to seat prices",
              "14 项结账测试有 2 项失败，席位价格未应用优惠码",
            ),
          ),
          span(
            "fix",
            t("Fix coupon handling", "修复优惠码逻辑"),
            "llm",
            51600,
            7800,
            "GPT-6 Sol",
            0.072,
            [12600, 1900],
          ),
          span(
            "retry",
            t("Run checkout tests", "运行结账测试"),
            "tool",
            60000,
            7200,
            t("retry", "重试"),
            0,
            [],
            undefined,
            "pnpm test checkout",
            t("14 tests passed", "14 项测试通过"),
          ),
          span("pr", t("Open pull request", "创建拉取请求"), "tool", 67800, 5400, "#482"),
        ],
      ),
      span("update", t("Update plans", "更新方案"), "tool", 74700, 3300, "HubSpot"),
      span("post", t("Post to #launch", "发送至 #launch"), "tool", 75000, 4800, "Slack"),
    ],
    t("Launch the new pricing page by Friday", "本周五前上线新定价页"),
  );
  return (
    <Trace
      key={round}
      root={root}
      now={now}
      locale={locale}
      collapsed={fold ?? auto}
      onCollapsedChange={change}
      openId={previewError ? "test" : (inspected ?? null)}
      passivePreview={previewError}
      onOpenChange={inspect}
    />
  );
}

const stationExamples: Record<string, [string, string[]]> = {
  q: ["Why do invoice totals sometimes differ by a cent?", ["Linear – BIL-482"]],
  search: ["", ["GitHub – search_code", "Slack – #billing"]],
  docs: ["", ["Notion – billing rules"]],
  brief: ["Ship v2.4 – the invoice rounding fix and its changelog.", ["Linear – BIL-482"]],
  split: ["Planner hands the fix to Coder and the notes to Writer.", ["Linear – two sub-issues"]],
  branch: ["", ["GitHub – fix/invoice-rounding"]],
  fix: [
    "Researcher's findings come in here – rounds once per invoice instead of per line.",
    ["GitHub – 3 files"],
  ],
  tests: ["", ["GitHub Actions – 214 passed"]],
  track: ["Planner watches every line and keeps Linear up to date.", ["Linear", "Slack – #release"]],
  draft: ["", ["Notion – changelog draft"]],
  shots: ["", ["Notion – 2 images"]],
  proof: ["Writer hands the help article over to Support here.", []],
  help: ["", ["Notion – help center"]],
  trans: ["", ["Notion – DE, FR, JA"]],
  publish: ["", ["Notion – published"]],
  review: [
    "Code and notes come together – one pull request, one changelog entry.",
    ["GitHub – PR #482", "Notion"],
  ],
  e2e: ["", ["GitHub Actions – checkout flow"]],
  load: ["", ["Vercel – preview"]],
  staging: ["", ["Vercel – preview"]],
  sign: ["QA's results and your OK before it goes to production.", ["Slack – asks you in a DM"]],
  prod: ["", ["Vercel – production"]],
};
export function MetroDemo() {
  const { locale, t } = useLanguage();
  const [decision, set] = useState<"yes" | "no">();
  const { time, round } = usePlayback(1, 25900, decision === "no");
  useEffect(() => set(undefined), [round]);
  const elapsed = decision === "yes" ? Math.max(21300, time) : time;
  const data: [string, string, string, number, number][] = [
    ["q", "Question", "问题", 0, 0],
    ["search", "Search", "搜索", 1, 0],
    ["docs", "Read docs", "查阅文档", 2, 0],
    ["branch", "Branch", "分支", 2, 1],
    ["fix", "Write fix", "修复", 3, 1],
    ["tests", "Tests", "测试", 4, 1],
    ["prod", "Production", "生产", 9, 1],
    ["brief", "Brief", "简报", 0, 2],
    ["split", "Split work", "拆分任务", 1, 2],
    ["track", "Track", "跟踪", 3, 2],
    ["review", "Review", "评审", 5, 2],
    ["staging", "Staging", "预发布", 6, 2],
    ["sign", "Sign-off", "签核", 8, 2],
    ["draft", "Draft notes", "撰写说明", 2, 3],
    ["shots", "Screenshots", "截图", 3, 3],
    ["proof", "Proofread", "校对", 4, 3],
    ["e2e", "E2E tests", "端到端测试", 7, 3],
    ["load", "Load test", "压力测试", 8, 3],
    ["help", "Help article", "帮助文章", 5, 4],
    ["trans", "Translate", "翻译", 6, 4],
    ["publish", "Publish docs", "发布文档", 7, 4],
  ];
  // Example work durations are independent of playback speed.
  const durations: Record<string, string> = {
    q: "2s",
    search: "18s",
    docs: "34s",
    brief: "4s",
    split: "12s",
    branch: "2s",
    fix: "2m 40s",
    tests: "1m 12s",
    track: "6m 10s",
    draft: "38s",
    shots: "21s",
    proof: "9s",
    help: "1m 30s",
    trans: "52s",
    publish: "6s",
    review: "1m 05s",
    e2e: "2m 18s",
    load: "1m 40s",
    staging: "48s",
    sign: "6s",
    prod: "1m 02s",
  };
  const stations: GridStation[] = data.map(([id, en, cn, col, row]) => ({
    id,
    label: t(en, cn),
    col,
    row,
    duration: id === "sign" && elapsed >= 16650 && elapsed < 21275 && !decision ? "6s" : undefined,
    labelSide:
      id === "split"
        ? "left"
        : ["sign", "review", "proof"].includes(id)
          ? "right"
          : (row < 2 && id !== "fix") || ["trans", "shots"].includes(id)
            ? "above"
            : "below",
    status:
      id === "sign"
        ? decision === "no"
          ? "failed"
          : elapsed >= 16650 && elapsed < 21275 && !decision
            ? "waiting"
            : undefined
        : undefined,
    detail:
      locale === "en" && !(id === "sign" && decision)
        ? stationExamples[id][0]
        : id === "sign"
          ? decision === "no"
            ? t("Release rejected", "已拒绝发布")
            : decision
              ? t("Approved", "已批准")
              : t("QA's results and your OK before it goes to production.", "确认 QA 结果后发布到生产环境。")
          : id === "review"
            ? t(
                "Code and notes come together – one pull request, one changelog entry.",
                "合并代码与说明，生成一个拉取请求和一条更新日志。",
              )
            : t("Ship v2.4", "发布 v2.4") + " · " + t(en, cn),
    tools:
      locale === "en"
        ? stationExamples[id][1]
        : id === "sign"
          ? [t("Slack – asks you in a DM", "Slack 私信确认")]
          : id === "review"
            ? [t("GitHub – PR #482", "GitHub – PR #482"), "Notion"]
            : row === 1
              ? ["GitHub"]
              : row >= 3
                ? ["Notion"]
                : undefined,
  }));
  const routes: [string, string, string, string, string[], number[]][] = [
    [
      "plan",
      "Planner",
      "规划",
      "Claude Opus 5.5",
      ["brief", "split", "track", "review", "staging", "sign", "prod"],
      [0, 1850, 3700, 12950, 14800, 16650, 21275],
    ],
    [
      "code",
      "Coder",
      "开发",
      "GPT-5.5 Codex",
      ["split", "branch", "fix", "tests", "review"],
      [1850, 3700, 5550, 7400, 9250],
    ],
    [
      "write",
      "Writer",
      "文案",
      "Gemini 3 Pro",
      ["split", "draft", "shots", "proof", "review"],
      [1850, 3700, 5550, 7400, 11100],
    ],
    [
      "research",
      "Researcher",
      "调研",
      "Claude Sonnet 5.5",
      ["q", "search", "docs", "fix"],
      [0, 1850, 3700, 5550],
    ],
    ["qa", "QA", "测试", "GPT-5.5", ["review", "e2e", "load", "sign"], [11100, 12950, 14800, 16650]],
    [
      "support",
      "Support",
      "支持",
      "Gemini 3 Flash",
      ["proof", "help", "trans", "publish"],
      [7400, 9250, 11100, 12950],
    ],
  ];
  const lines: GridLine[] = routes.map(([id, en, cn, model, stations, times]) => {
    const i = times.filter((n) => elapsed >= n).length - 1;
    return {
      id,
      name: t(en, cn),
      model,
      stations,
      at: stations[Math.max(i, 0)],
      status: i < 0 ? "idle" : i === stations.length - 1 ? "done" : "running",
    };
  });
  for (const line of lines) {
    const visited = line.status === "done" ? line.stations.length : line.stations.indexOf(line.at!);
    for (const id of line.stations.slice(0, visited)) {
      const stop = stations.find((s) => s.id === id);
      if (stop) stop.duration = durations[id];
    }
  }
  return (
    <Metro
      key={round}
      title={t("Ship v2.4", "发布 v2.4")}
      locale={locale}
      stations={stations}
      lines={lines}
      onApprove={() => set("yes")}
      onReject={() => set("no")}
    />
  );
}

const models = [
  "Sonnet 5.5",
  "GPT-6 Sol",
  "Gemini 3.8 Flash",
  "Haiku 5",
  "GPT-6 mini",
  "Opus 5.5",
  "Sonnet 5",
  "Gemini 3",
];
const pool = models.map((name, i) => ({ name, id: "slot-" + i }));
type DemoJob = QueueJob & { outcome?: Arrival[3] };
type QueueState = {
  now: number;
  active: number;
  serial: number;
  jobs: DemoJob[];
  workerReadyAt: Record<string, number>;
  done: number;
  failed: number;
  paused: boolean;
};
// Seed the dashboard with 96 depth samples before the live stream.
const depthHistory = {
  start: 24000,
  step: 1000,
  values: [
    5, 12, 13, 14, 15, 16, 15, 15, 14, 12, 12, 11, 8, 9, 7, 7, 6, 4, 5, 3, 3, 2, 2, 0, 0, 4, 4, 2, 2, 0, 0, 0,
    1, 2, 3, 10, 11, 12, 13, 14, 13, 13, 13, 11, 10, 10, 8, 7, 7, 6, 5, 5, 4, 3, 4, 2, 1, 2, 1, 5, 5, 3, 3, 3,
    4, 4, 5, 6, 8, 15, 16, 17, 18, 19, 20, 19, 17, 16, 16, 15, 13, 13, 11, 12, 11, 9, 9, 7, 6, 7, 4, 5, 3, 4,
    4, 4, 2,
  ],
};
const limitPeriod = 34000;
const limitDuration = 9000;
function limitStart(now: number) {
  return 21000 + Math.floor((now - 21000) / limitPeriod) * limitPeriod;
}
function limitHistory(now: number) {
  const latest = limitStart(now);
  return Array.from({ length: 4 }, (_, i) => {
    const from = latest - (3 - i) * limitPeriod;
    return { from, until: from + limitDuration };
  }).filter((limit) => limit.until >= now - 96000);
}
// Public demo workload. The simulation schedules requests and computes the visible
// totals from job events, including when the visitor changes concurrency or priority.
const tasks = {
  roadmap: ["Update roadmap page", "更新路线图", "Notion", "tool"],
  embed5: ["Embed 240 docs · 5/5", "索引文档 · 5/5", "Database", "tool"],
  pr500: ["Open PR #500", "创建 PR #500", "GitHub", "tool"],
  vip: ["Draft reply – Acme VIP", "起草 Acme VIP 回复", "Gmail", "llm"],
  tailspin: ["Score lead – Tailspin", "评估 Tailspin 线索", "HubSpot", "llm"],
  digest: ["Post digest to #support", "发送摘要至 #support", "Slack", "tool"],
  emails: ["Classify 12 support emails", "分类 12 封支持邮件", "Gmail", "llm"],
  ticket4964: ["Summarize ticket #4964", "总结工单 #4964", "Gmail", "llm"],
  hooli: ["Draft reply – Hooli", "起草 Hooli 回复", "Gmail", "llm"],
  invoice2215: ["Extract invoice fields #2215", "提取发票字段 #2215", "Gmail", "llm"],
  search: ["Search docs: refunds", "搜索退款文档", "Docs", "tool"],
  embed: ["Embed 240 docs", "索引 240 份文档", "Database", "tool"],
  classify1: ["Classify support emails · 1/6", "分类支持邮件 · 1/6", "Gmail", "llm"],
  classify2: ["Classify support emails · 2/6", "分类支持邮件 · 2/6", "Gmail", "llm"],
  classify3: ["Classify support emails · 3/6", "分类支持邮件 · 3/6", "Gmail", "llm"],
  classify4: ["Classify support emails · 4/6", "分类支持邮件 · 4/6", "Gmail", "llm"],
  classify5: ["Classify support emails · 5/6", "分类支持邮件 · 5/6", "Gmail", "llm"],
  classify6: ["Classify support emails · 6/6", "分类支持邮件 · 6/6", "Gmail", "llm"],
  triage: ["Triage new GitHub issues", "整理 GitHub 问题", "GitHub", "agent"],
  eval: ["Run eval suite", "运行评估套件", "GitHub", "agent"],
  translate: ["Translate release notes", "翻译发布说明", "Notion", "llm"],
  ticket4980: ["Summarize ticket #4980", "总结工单 #4980", "Gmail", "llm"],
  scrape: ["Scrape pricing page", "抓取定价页面", "Docs", "tool"],
  refund: ["Refund order #1193", "退款订单 #1193", "Stripe", "tool"],
  pr490: ["Open PR #490", "创建 PR #490", "GitHub", "tool"],
  write: ["Write PR description #489", "编写 PR #489 说明", "GitHub", "llm"],
  invoice2212: ["Extract invoice fields #2212", "提取发票字段 #2212", "Gmail", "llm"],
  invoice2213: ["Extract invoice fields #2213", "提取发票字段 #2213", "Gmail", "llm"],
  northwind: ["Score lead – Northwind", "评估 Northwind 线索", "HubSpot", "llm"],
  sync: ["Sync HubSpot deals", "同步 HubSpot 交易", "HubSpot", "tool"],
  invoice2218: ["Extract invoice fields #2218", "提取发票字段 #2218", "Gmail", "llm"],
  invoice2219: ["Extract invoice fields #2219", "提取发票字段 #2219", "Gmail", "llm"],
  pr482: ["Open PR #482", "创建 PR #482", "GitHub", "tool"],
  pr485: ["Open PR #485", "创建 PR #485", "GitHub", "tool"],
  acme: ["Draft reply – Acme", "起草 Acme 回复", "Gmail", "llm"],
  ticket5033: ["Summarize ticket #5033", "总结工单 #5033", "Gmail", "llm"],
  embed1: ["Embed 240 docs · 1/5", "索引文档 · 1/5", "Database", "tool"],
  embed2: ["Embed 240 docs · 2/5", "索引文档 · 2/5", "Database", "tool"],
  embed3: ["Embed 240 docs · 3/5", "索引文档 · 3/5", "Database", "tool"],
  embed4: ["Embed 240 docs · 4/5", "索引文档 · 4/5", "Database", "tool"],
} as const;
type Task = keyof typeof tasks;
type Arrival = [offset: number, task: Task, duration: number, outcome?: "retry" | "failed"];
// Relative arrival and processing times in milliseconds. Batches enter together.
const workload: Arrival[] = [
  [110, "digest", 1030],
  [670, "emails", 2312],
  [1610, "ticket4964", 2048],
  [2920, "hooli", 2156],
  [3980, "invoice2215", 1605],
  [5310, "search", 943],
  [5990, "embed", 1347],
  [6500, "classify1", 2365],
  [6500, "classify2", 2140],
  [6500, "classify3", 2338],
  [6500, "classify4", 1980],
  [6500, "classify5", 2215],
  [6500, "classify6", 1846],
  [6970, "emails", 1825],
  [8070, "emails", 1698],
  [8680, "triage", 3901],
  [9730, "eval", 3475],
  [10200, "translate", 2183],
  [10940, "ticket4980", 1608],
  [11910, "emails", 1643],
  [12640, "search", 916],
  [14740, "triage", 3600],
  [15030, "scrape", 1450, "retry"],
  [17190, "search", 978],
  [19260, "emails", 2395],
  [20510, "scrape", 1260],
  [21020, "refund", 1072, "failed"],
  [22320, "pr490", 1343],
  [23470, "write", 2081],
  [24070, "emails", 1783],
  [26070, "roadmap", 1086],
  [28300, "search", 1064],
  [29990, "triage", 3606],
  [31010, "embed1", 1518],
  [31010, "embed2", 1398],
  [31010, "embed3", 1360],
  [31010, "embed4", 1313],
  [31010, "embed5", 1399],
  [32510, "triage", 3614],
  [33510, "vip", 2849],
  [33610, "roadmap", 1010],
  [34770, "invoice2212", 2708],
  [35220, "invoice2213", 2545],
  [36020, "northwind", 2396],
  [36440, "embed", 1428],
  [37220, "sync", 1174],
  [38120, "scrape", 954],
  [39330, "invoice2218", 1981],
  [40280, "invoice2219", 1865],
  [40520, "classify1", 2068],
  [40520, "classify2", 2208],
  [40520, "classify3", 1702],
  [40520, "classify4", 2571],
  [40520, "classify5", 1664],
  [40520, "classify6", 2225],
  [40700, "embed", 1521],
  [41970, "scrape", 948],
  [42870, "emails", 2035],
  [43310, "translate", 2826],
  [44600, "pr482", 1082],
  [45240, "emails", 2172],
  [46160, "eval", 3558],
  [46820, "pr485", 1360],
  [47480, "search", 879],
  [49030, "scrape", 1450, "retry"],
  [49960, "scrape", 994],
  [52260, "emails", 2391],
  [54280, "translate", 2936],
  [55010, "refund", 1200, "failed"],
  [56340, "acme", 3128],
  [58690, "translate", 2745],
  [61070, "ticket5033", 1967],
  [63560, "search", 1015],
];
function makeJob(id: string, task: Task, at: number, estimate: number, zh: boolean): QueueJob {
  const [en, cn, detail, kind] = tasks[task];
  return {
    id,
    name: zh ? cn : en,
    detail,
    estimate,
    kind,
    status: "queued",
    enqueuedAt: at,
    maxAttempts: 3,
    priority: task === "vip" ? "high" : "normal",
  };
}
const queueOrigin = 120000;
function initialQueue(zh: boolean): QueueState {
  const now = queueOrigin;
  // Expiry times of the 77 historical jobs in the one-minute throughput window.
  const expiries = [
    4500, 5950, 6150, 6300, 7200, 8450, 8950, 9100, 9650, 10750, 11100, 11600, 12200, 12800, 13300, 13700,
    14550, 14850, 15550, 16100, 17200, 18300, 18500, 19300, 19700, 21300, 22400, 22750, 23100, 24050, 24150,
    24600, 25700, 25850, 26000, 26400, 27350, 27550, 28000, 38500, 38600, 39000, 39150, 40300, 40450, 41700,
    41950, 42950, 43100, 44800, 45400, 45650, 45750, 47550, 48000, 48300, 48400, 49500, 50250, 50500, 51100,
    51650, 51900, 52450, 53600, 53600, 55600, 56250, 56500, 56700, 56750, 57550, 58050, 58500, 59350, 59450,
    59750,
  ];
  // Approximate the historical backlog from the visible P95 changes. These
  // jobs age out of the same rolling window as incoming requests.
  const backlog = [13, 13, 13, 13, 12, 13, 11, 13, 13, 13, 13, 13, 10, 10, 10, 10];
  const backlogDurations = [1110, 1150, 3475, 1760];
  const jobs = expiries.map((offset, i): DemoJob => {
    const endedAt = now - 60000 + offset;
    const [, task, typicalDuration] = workload[i % workload.length];
    const estimate = backlogDurations[i - 14] ?? typicalDuration;
    const startedAt = endedAt - estimate;
    const wait = backlog[i - 11] ?? i % 9;
    return {
      ...makeJob("past-" + i, task, startedAt - wait * 1000, estimate, zh),
      status: "done",
      startedAt,
      endedAt,
    };
  });
  for (let i = 0; i < 3; i++) {
    const endedAt = now - (i + 1) * 16000;
    jobs.push({
      ...makeJob("failed-" + i, "refund", endedAt - 4000, 2200, zh),
      startedAt: endedAt - 2200,
      endedAt,
      status: "failed",
      error: zh ? "服务请求超时" : "Provider timed out",
    });
  }
  const initial: [Task, number, number, number?, number?][] = [
    // Task, age, estimated duration, worker and elapsed processing time.
    ["embed4", 3000, 1446, 2, 1250],
    ["embed5", 2600, 1439.7, 1, 400],
    ["roadmap", 2150, 1061.1, 0, 50],
    ["pr500", 1550, 1176],
    ["tailspin", 1100, 1763],
    ["vip", 750, 1853, 3, 450],
  ];
  for (const [task, age, duration, slot, elapsed] of initial) {
    const job = makeJob(task, task, now - age, duration, zh);
    if (slot !== undefined && elapsed !== undefined) {
      job.status = "running";
      job.startedAt = now - elapsed;
      job.progress = elapsed / duration;
      job.worker = pool[slot].id;
    }
    jobs.push(job);
  }
  return { now, serial: 0, active: 4, jobs, workerReadyAt: {}, done: 131, failed: 3, paused: false };
}
const queueTick = 16;
const workloadPeriod = 65000;
function advance(s: QueueState, zh: boolean): QueueState {
  const now = s.now + queueTick;
  const from = limitStart(now);
  const until = from + limitDuration;
  const hold = now < until;
  const blocked = Math.max(0, Math.min(now, until) - Math.max(s.now, from));
  let { done, failed, serial } = s;
  const retries: DemoJob[] = [];
  let workerReadyAt = s.workerReadyAt;
  let jobs = s.jobs
    .filter((j) => !j.endedAt || j.endedAt >= now - 110000)
    .map((j): DemoJob => {
      if (j.status !== "running" || blocked === queueTick) return j;
      const progress = (j.progress ?? 0) + (queueTick - blocked) / (j.estimate ?? 3000);
      if (progress < 1) return { ...j, progress };
      const { outcome } = j;
      const firstTry = (j.attempt ?? 1) === 1;
      if (outcome === "retry" && firstTry) {
        // The worker is unavailable while its failed tile returns to the queue.
        if (j.worker) workerReadyAt = { ...workerReadyAt, [j.worker]: now + 704 };
        retries.push({
          ...j,
          status: "queued",
          attempt: 2,
          enqueuedAt: now,
          startedAt: undefined,
          worker: undefined,
          progress: 0,
        });
        return j;
      }
      const bad = outcome === "failed" && firstTry;
      if (bad) {
        failed++;
        if (j.worker) workerReadyAt = { ...workerReadyAt, [j.worker]: now + 688 };
      } else done++;
      return {
        ...j,
        progress: 1,
        status: bad ? "failed" : "done",
        endedAt: now,
        error: bad ? (zh ? "服务请求超时" : "Provider timed out") : undefined,
      };
    });
  if (retries.length) jobs = jobs.filter((job) => !retries.some((r) => r.id === job.id)).concat(retries);
  while (true) {
    const [offset, task, duration, outcome] = workload[serial % workload.length];
    const at = queueOrigin + Math.floor(serial / workload.length) * workloadPeriod + offset;
    if (at > now) break;
    if (jobs.filter((j) => j.status === "queued").length < 30)
      jobs.push({ ...makeJob(String(serial), task, at, duration, zh), outcome });
    serial++;
  }
  if (!hold && !s.paused) {
    const waiting = jobs
      .filter((j) => j.status === "queued")
      .sort((a, b) => Number(b.priority === "high") - Number(a.priority === "high"));
    for (const worker of pool.slice(0, s.active)) {
      // Wait for the outgoing tile to leave its slot before dispatching its successor.
      if (
        workerReadyAt[worker.id] > now ||
        jobs.some((j) => j.worker === worker.id && (j.status === "running" || (j.endedAt ?? 0) > now - 300))
      )
        continue;
      const next = waiting.shift();
      if (!next) break;
      jobs[jobs.indexOf(next)] = {
        ...next,
        worker: worker.id,
        startedAt: now,
        progress: 0,
        status: "running",
      };
    }
  }
  return { ...s, jobs, done, failed, serial, workerReadyAt, now };
}
export function QueueDemo() {
  const { locale } = useLanguage(),
    zh = locale === "zh";
  const [s, set] = useState<QueueState>(() => initialQueue(zh));
  useEffect(() => {
    // Keep arrivals on the same simulation clock even if the browser delivers a late tick.
    let last = performance.now();
    const resetClock = () => {
      last = performance.now();
    };
    document.addEventListener("visibilitychange", resetClock);
    const timer = setInterval(() => {
      if (document.hidden) return;
      const ticks = Math.round((performance.now() - last) / queueTick);
      if (ticks < 1) return;
      last += ticks * queueTick;
      set((old) => {
        let state = old;
        for (let i = 0; i < ticks; i++) state = advance(state, zh);
        return state;
      });
    }, queueTick * 2);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [zh]);
  return (
    <Queue
      jobs={s.jobs}
      depthHistory={depthHistory}
      workers={pool.slice(0, s.active)}
      locale={locale}
      name="agent-jobs"
      now={s.now}
      paused={s.paused}
      totals={s}
      window={96000}
      rateLimits={limitHistory(s.now)}
      backpressure={12}
      onPausedChange={(paused) => set((old) => ({ ...old, paused }))}
      onConcurrencyChange={(active) =>
        set((old) => ({
          ...old,
          active,
          jobs: old.jobs.map((j) =>
            j.status === "running" && !pool.slice(0, active).some((w) => w.id === j.worker)
              ? { ...j, status: "queued", startedAt: undefined, worker: undefined }
              : j,
          ),
        }))
      }
      onPromote={(job) =>
        set((old) => ({
          ...old,
          jobs: [{ ...job, priority: "high" }, ...old.jobs.filter((j) => j.id !== job.id)],
        }))
      }
      onCancel={(job) => set((old) => ({ ...old, jobs: old.jobs.filter((j) => j.id !== job.id) }))}
      onRetry={(job) =>
        set((old) => ({
          ...old,
          jobs: old.jobs.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  status: "queued",
                  attempt: (j.attempt ?? 1) + 1,
                  worker: undefined,
                  progress: 0,
                  startedAt: undefined,
                  endedAt: undefined,
                  enqueuedAt: old.now,
                  error: undefined,
                }
              : j,
          ),
        }))
      }
    />
  );
}
