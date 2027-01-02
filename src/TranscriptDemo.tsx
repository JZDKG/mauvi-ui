import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ThreadTranscript,
  type TranscriptPart,
  type TranscriptTurn,
  type TranscriptTool,
} from "./components/ThreadTranscript";
import { ComponentStyles, useHydratedReducedMotion } from "./components/shared";
import type { ApprovalStatus } from "./components/ApprovalCard";

// Reference fixtures are kept out of the installable component.
export function referenceTurn(zh: boolean, onOpen: (i: number) => void): TranscriptTurn {
  return {
    id: "northwind",
    seq: 1,
    at: "2:58 PM",
    prompt: zh
      ? "早上好。本周优先处理 Northwind 的数据管道、客户仪表盘和每周更新。API 迁移也别停。"
      : "Morning. Northwind first this week – the ingest pipeline, the client dashboard and the weekly update. Keep the API migration moving on the side.",
    parts: [
      {
        id: "parallel",
        seq: 1,
        kind: "tools",
        tools: [
          {
            id: "brief",
            icon: "file",
            label: zh ? "阅读 Northwind 简报" : "Read the Northwind brief",
            ms: 800,
            status: "done",
          },
          {
            id: "tasks",
            icon: "list",
            label: zh ? "查看待办任务" : "Looked through the open tasks",
            ms: 1400,
            status: "done",
          },
          {
            id: "history",
            icon: "chat",
            label: zh ? "阅读上周的对话" : "Read last week's thread",
            ms: 2100,
            status: "done",
          },
        ],
      },
      {
        id: "reply",
        seq: 2,
        kind: "text",
        text: zh
          ? "已拆成四项任务并行推进。遇到需要你决定的事项时，我再来确认。"
          : "On it. I split it into four tasks and started them side by side – you'll only hear from me when something needs a decision.",
      },
      {
        id: "dashboard",
        seq: 3,
        kind: "task",
        title: zh ? "客户仪表盘" : "Client dashboard",
        status: zh ? "正在绘制空状态" : "Drawing the empty states",
        done: 1,
        total: 3,
        onOpen: () => onOpen(0),
      },
      {
        id: "api",
        seq: 4,
        kind: "task",
        title: zh ? "API 迁移" : "API migration",
        status: zh ? "正在迁移内部应用" : "Moving our own apps",
        done: 1,
        total: 4,
        color: "orange",
        onOpen: () => onOpen(1),
      },
    ],
  };
}
export function liveTurn(zh: boolean, elapsed: number): TranscriptTurn {
  const tools: TranscriptTool[] = [
    {
      id: "doc",
      icon: "file",
      label: zh ? "阅读 ingest-design.md" : "Read ingest-design.md",
      ms: 1200,
      status: "done",
    },
    {
      id: "cluster",
      icon: "terminal",
      label: zh ? "检查预发集群" : "Checked the staging cluster",
      ms: 2600,
      status: "done",
    },
    {
      id: "search",
      icon: "search",
      label: zh ? "比较 Kafka、SQS 和 Postgres 队列" : "Compared Kafka, SQS and a Postgres queue",
      ms: 4200,
      status: "done",
    },
  ];
  const text = zh
    ? "预发环境已就绪，负载测试也通过了。还需要你决定服务使用哪种队列。Kafka 能保留一天的事件，方便部署失败后重放。SQS 维护更简单，但无法重放。我建议用 Kafka。"
    : "Staging is ready and the load test holds. One thing I can't decide for you: which queue the service runs on. Kafka keeps a day of events to replay after a bad deploy; SQS is less to run but can't replay. I'd pick Kafka.";
  const parts: TranscriptPart[] = [];
  if (elapsed >= 0)
    parts.push({
      id: "parallel",
      seq: 1,
      kind: "tools",
      tools: tools.map((t) => (elapsed < t.ms ? { ...t, status: "running", ms: elapsed } : t)),
    });
  if (elapsed >= 5200) {
    const words = zh ? [...text] : text.split(" ");
    const n = 2 + Math.floor((((elapsed - 5200) / 60) * words.length) / 33);
    parts.push({ id: "answer", kind: "text", seq: 2, text: words.slice(0, n).join(zh ? "" : " ") });
  }
  if (elapsed >= 7220)
    parts.push({
      id: "pipeline",
      kind: "task",
      seq: 3,
      title: zh ? "数据管道" : "Ingest pipeline",
      status: zh ? "选择队列" : "Picking a queue",
      done: 2,
      total: 4,
    });
  return {
    id: "deploy",
    seq: 2,
    at: "6:49 PM",
    prompt: zh
      ? "好，今天把数据管道部署到预发环境，需要我做什么就告诉我。"
      : "Good. Get ingest onto staging today – and tell me what you need from me.",
    streaming: elapsed >= 0 && elapsed < 7220,
    parts,
  };
}
function Stream({ zh }: { zh: boolean }) {
  const reduced = useHydratedReducedMotion();
  const [time, setTime] = useState(-750);
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const t = performance.now() - start - 750;
      setTime(t);
      if (t >= 7220) clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, [reduced]);
  return <ThreadTranscript locale={zh ? "zh" : "en"} turns={[liveTurn(zh, reduced ? 7500 : time)]} />;
}
function Business({ zh }: { zh: boolean }) {
  const [status, decide] = useState<ApprovalStatus>("pending");
  const [verified, verify] = useState(false);
  const approved = status === "approved";
  const parts: TranscriptPart[] = [
    {
      kind: "reasoning",
      id: "reason",
      seq: 1,
      summary: {
        text: zh
          ? "先核对支付接口的兼容性，再运行迁移检查。发布范围仅限预发环境。"
          : "Check payment API compatibility, then validate the migration. Limit deployment to staging.",
      },
    },
    {
      kind: "tools",
      id: "checks",
      seq: 2,
      tools: [
        {
          id: "diff",
          label: zh ? "核对接口变更" : "Reviewed API changes",
          status: "done",
          ms: 800,
          icon: "search",
        },
        {
          id: "tests",
          label: zh ? "运行迁移测试" : "Ran migration tests",
          status: "done",
          ms: 2300,
          icon: "terminal",
        },
      ],
    },
    {
      kind: "receipt",
      id: "note",
      seq: 3,
      status: verified ? "picked-up" : "unknown",
      text: zh ? "保留旧版支付接口" : "Keep the previous payment endpoint",
      onRecover: async () => {
        await new Promise((r) => setTimeout(r, 350));
        verify(true);
      },
    },
    {
      kind: "approval",
      id: "stage",
      seq: 4,
      request: {
        title: zh ? "部署到预发环境？" : "Deploy to staging?",
        risk: "medium",
        agent: "Mauvi",
        command: "deploy payments --env staging",
        actions: "card",
        status,
        onDecision: (d) => decide(d.decision === "approve" ? "approved" : "denied"),
      },
    },
  ];
  if (status !== "pending") {
    parts.push(
      {
        kind: "compaction",
        id: "compressed",
        seq: 5,
        event: {
          trigger: "auto",
          beforeTokens: 18500,
          afterTokens: 2100,
          summary: zh
            ? "支付接口兼容性测试通过。部署范围限于预发环境。"
            : "Compatibility checks passed. Deployment is scoped to staging.",
        },
      },
      {
        kind: "text",
        id: "reply",
        seq: 6,
        format: "markdown",
        text: approved
          ? zh
            ? "**预发部署完成。** 24 项测试全部通过。"
            : "**Staging deployed.** All 24 tests passed."
          : zh
            ? "**已取消部署。** 预发环境未改动。"
            : "**Deployment cancelled.** Staging is unchanged.",
      },
    );
  }
  return (
    <ThreadTranscript
      maxHeight={530}
      locale={zh ? "zh" : "en"}
      turns={[
        {
          id: "scope",
          seq: 0,
          agent: "Mauvi",
          at: "10:18",
          prompt: zh ? "支付接口迁移还差什么？" : "What remains for the payment API migration?",
          parts: [
            {
              id: "reply",
              seq: 1,
              kind: "text",
              text: zh
                ? "新接口已经就绪。还要验证旧客户端的兼容性，并在预发环境完成部署检查。"
                : "The new endpoint is ready. We still need to verify older clients and check the deployment in staging.",
            },
          ],
        },
        {
          id: "payments",
          seq: 1,
          agent: "Mauvi",
          at: "10:24",
          prompt: zh
            ? "验证支付接口迁移，测试通过后部署到预发环境。"
            : "Verify the payment API migration and deploy to staging if the tests pass.",
          parts,
        },
      ]}
    />
  );
}
export default function TranscriptDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, setScene] = useState("history");
  const [run, replay] = useState(0);
  return (
    <div className="mtt-demo">
      <ComponentStyles
        name="transcript-demo"
        css={`
          .mtt-demo {
            width: 100%;
            min-width: 0;
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            color: var(--mui-text);
            font: 13px/1.5 var(--mui-font);
          }
          .mtt-controls {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin: 0 12px 8px;
          }
          .mtt-controls :is(button, select),
          .mtt-detail button {
            border: 1px solid var(--mui-border);
            color: inherit;
            background: var(--mui-bg);
            font: inherit;
            border-radius: 8px;
            padding: 5px 9px;
            min-width: 0;
            cursor: pointer;
          }
          .mtt-controls button {
            flex: none;
          }
          .mtt-detail {
            display: grid;
            gap: 6px;
            padding: 14px;
            margin: 0 16px;
            border-radius: 10px;
            background: var(--mui-bg);
            box-shadow: var(--mui-shadow-sm);
            text-align: left;
          }
          .mtt-detail button {
            justify-self: start;
          }
        `}
      />
      {detail && (
        <div className="mtt-controls">
          <select
            aria-label={zh ? "演示场景" : "Demo scenario"}
            value={scene}
            onChange={(e) => {
              setScene(e.target.value);
            }}
          >
            <option value="history">{zh ? "对话与任务" : "Conversation and tasks"}</option>
            <option value="live">{zh ? "并行工具与流式回答" : "Parallel tools and streaming"}</option>
            <option value="business">{zh ? "Mauvi · 审批与回执" : "Mauvi · Approval and receipts"}</option>
          </select>
          <button
            onClick={() => {
              replay((i) => i + 1);
            }}
            type="button"
          >
            {zh ? "重播" : "Replay"}
          </button>
        </div>
      )}
      {scene === "live" ? (
        <Stream key={run} zh={zh} />
      ) : scene === "business" ? (
        <Business key={run} zh={zh} />
      ) : (
        <History key={run} zh={zh} />
      )}
    </div>
  );
}

export function History({ zh }: { zh: boolean }) {
  const [task, setTask] = useState<number>();
  const panel = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLButtonElement | null>(null);
  const turn = referenceTurn(zh, (index) => {
    source.current = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
    setTask(index);
  });
  const selected = task === undefined ? undefined : turn.parts[task + 2];
  useLayoutEffect(() => {
    if (
      task !== undefined &&
      (window.matchMedia("(max-width: 900px)").matches || source.current?.matches(":focus-visible"))
    )
      panel.current?.focus();
  }, [task]);
  function close() {
    setTask(undefined);
    source.current?.focus();
  }
  return (
    <>
      <ThreadTranscript turns={[turn]} locale={zh ? "zh" : "en"} />
      {selected?.kind === "task" && (
        <div
          className="mtt-detail"
          ref={panel}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          role="region"
          aria-label={selected.title}
        >
          <strong>{selected.title}</strong>
          {selected.status} · {selected.done}/{selected.total}
          <progress value={selected.done} max={selected.total} />
          <span>
            {task === 0
              ? zh
                ? "下一步：检查无数据和加载失败时的界面。"
                : "Next, review empty and failed states."
              : zh
                ? "下一步：验证客户端兼容性。"
                : "Next, verify client compatibility."}
          </span>
          <button type="button" onClick={close}>
            {zh ? "关闭" : "Close"}
          </button>
        </div>
      )}
    </>
  );
}
