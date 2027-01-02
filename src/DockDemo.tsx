import { ChatComposer } from "./components/ChatComposer";
import { PlanWorkbench, type LiveWorkItem } from "./components/PlanWorkbench";
import type { DockPlan, DockTarget } from "./components/PlanDockTray";
import { useEffect, useState } from "react";
import { PlanDockTray, type DockTask } from "./components/PlanDockTray";

const seed: DockTask[] = [
  { id: "ingest", title: "Ingest pipeline", step: "Embedding chunks", done: 2, total: 4, state: "running" },
  {
    id: "refund",
    title: "Refund review",
    step: "Approve a $240 refund to Acme",
    done: 1,
    total: 3,
    state: "needs-you",
  },
  { id: "report", title: "Weekly report", step: "Drafting the summary", done: 1, total: 5, state: "running" },
  { id: "deps", title: "Dependency upgrade", step: "Running 212 tests", done: 1, total: 4, state: "paused" },
  { id: "leads", title: "Lead enrichment", step: "Loading 420 leads", done: 0, total: 6, state: "running" },
];
const steps: Record<string, string[]> = {
  ingest: ["", "", "Embedding chunks", "Writing the index"],
  refund: ["", "Checking the order", "Sending the refund"],
  report: ["", "Drafting the summary", "Building 4 charts", "Checking numbers", "Formatting the report"],
  deps: ["", "Running 212 tests", "Reviewing changes", "Writing release notes"],
  leads: [
    "Loading 420 leads",
    "Matching companies",
    "Finding titles",
    "Checking details",
    "Merging results",
    "Exporting leads",
  ],
};
export function TaskExample({ zh = false, onSelect }: { zh?: boolean; onSelect?: (id?: string) => void }) {
  const [tasks, set] = useState(seed);
  useEffect(() => {
    let cursor = 1;
    const timer = setInterval(() => {
      const index = cursor++;
      set((list) => {
        const active = list.filter((x) => x.state === "running");
        if (!active.length) return list;
        const i = list.indexOf(active[index % active.length]);
        return list.map((t, n) => {
          if (i !== n) return t;
          const done = t.done + 1;
          return {
            ...t,
            step: steps[t.id][done] ?? "",
            done,
            state: done === t.total ? "done" : "running",
          };
        });
      });
    }, 1900);
    return () => clearInterval(timer);
  }, []);
  function change(id: string, state: DockTask["state"]) {
    set((list) => list.map((t) => (id === t.id ? { ...t, state, step: steps[id][t.done] ?? t.step } : t)));
  }
  return (
    <PlanDockTray
      mode="tasks"
      tasks={tasks}
      defaultOpen
      locale={zh ? "zh" : "en"}
      onPause={(id) => change(id, "paused")}
      onResume={(id) => change(id, "running")}
      onOpen={(id) => {
        if (tasks.find((t) => t.id === id)?.state === "needs-you") change(id, "running");
        onSelect?.(id);
      }}
      onOpenAll={() => onSelect?.()}
    />
  );
}

function InvoiceDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const t = (a: string, b: string) => (zh ? b : a);
  const [paused, pause] = useState(false);
  const [stage, set] = useState(0);
  const [target, open] = useState<DockTarget>();
  const [message, note] = useState("");
  const titles = [
    t("Read invoice filters", "读取账单筛选条件"),
    t("Export the CSV", "导出 CSV 文件"),
    t("Check the row count", "核对行数"),
    t("Generate a link", "生成下载链接"),
  ];
  const title = t("Export filtered invoices", "导出筛选后的账单");
  const items: LiveWorkItem[] = titles.map((title, i) => ({
    id: "task" + i,
    title,
    ticketId: "T" + (i + 1),
    overallPhase:
      i === 0
        ? "merged"
        : i === 1
          ? stage === 0
            ? "running"
            : "merged"
          : i === 2
            ? stage < 2
              ? "queued"
              : stage === 2
                ? "verify_running"
                : "merged"
            : stage < 3
              ? "queued"
              : stage === 3
                ? "waiting_user"
                : stage === 4
                  ? "awaiting_acceptance"
                  : "merged",
    waitReason: i === 3 && stage === 3 ? "approval" : undefined,
    executor: i === 2 ? t("QA", "测试") : t("Dev", "开发"),
  }));
  const status = stage === 5 ? "completed" : paused ? "paused" : "running";
  const plan: DockPlan = {
    id: "invoices",
    title,
    status: stage === 4 ? "completed" : status,
    progress: {
      done: items.filter((i) => i.overallPhase === "merged").length,
      total: 4,
      needsAcceptance: stage === 4,
    },
    items: items.map((i) => ({ ...i, attentionKind: i.waitReason })),
  };
  const waiting = paused && stage === 1;
  return (
    <>
      <PlanDockTray
        plan={plan}
        locale={zh ? "zh" : "en"}
        onPause={() => pause(true)}
        onResume={() => pause(false)}
        onOpenPlanPanel={open}
      >
        <ChatComposer
          variant="agent"
          locale={zh ? "zh" : "en"}
          tray={false}
          onSubmitPrompt={(text) => note(text)}
        />
      </PlanDockTray>
      {detail && (
        <div className="mpic-controls">
          <button
            type="button"
            disabled={waiting}
            onClick={() => {
              set(stage === 5 ? 0 : stage + 1);
              if (stage === 5) pause(false);
            }}
          >
            {stage === 5
              ? t("Start again", "重新开始")
              : stage === 3
                ? t("Simulate approval", "模拟审批")
                : stage === 4
                  ? t("Simulate acceptance", "模拟验收")
                  : t("Simulate next step", "模拟下一步")}
          </button>
          {paused && (
            <span role="status">
              {t("Active tasks continue. New tasks wait.", "已运行任务继续，后续任务等待派发。")}
            </span>
          )}
          {message && (
            <span role="status">
              {t("Local draft", "本地消息")} · {message}
            </span>
          )}
        </div>
      )}
      {target && (
        <div
          className="mpde-demo-content"
          onKeyDown={(e) => {
            if (e.key === "Escape") open(undefined);
          }}
        >
          <PlanWorkbench
            mode="live"
            planId={plan.id}
            title={title}
            status={stage === 4 ? "running" : status}
            items={items}
            focusItemId={target.itemId}
            selectedTicketId={target.ticketId}
            defaultExpanded
            locale={zh ? "zh" : "en"}
          />
          <div className="mpic-controls">
            <button type="button" onClick={() => open(undefined)}>
              {t("Close details", "收起详情")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
export default function DockDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [mode, select] = useState("plan");
  const [round, reset] = useState(0);
  const [notice, notify] = useState("");
  return (
    <div className="mpde-demo-content mpdt-demo">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Demo scenario"}
            value={mode}
            onChange={(e) => {
              select(e.target.value);
              notify("");
            }}
          >
            <option value="plan">{zh ? "计划进度托盘" : "Plan dock"}</option>
            <option value="tasks">Running Now · {zh ? "后台任务" : "Background tasks"}</option>
          </select>
          <button
            type="button"
            onClick={() => {
              reset(round + 1);
              notify("");
            }}
          >
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {mode === "plan" ? (
        <InvoiceDemo key={round} zh={zh} detail={detail} />
      ) : (
        <div className="mpdt-example">
          <div className="mpdt-bar">
            <span>Acme　/　{zh ? "智能体" : "Agents"}</span>
            <TaskExample
              key={round}
              zh={zh}
              onSelect={(id) =>
                notify(id ? (seed.find((t) => t.id === id)?.title ?? "") : zh ? "全部任务" : "All tasks")
              }
            />
          </div>
          {notice && <span role="status">{notice}</span>}
        </div>
      )}
    </div>
  );
}
