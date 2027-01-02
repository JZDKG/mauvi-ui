import { useState, type ReactNode } from "react";
import type { LiveWorkItem, LiveWorkbenchProps, PlanRequest } from "./components/PlanWorkbench";
import { AgentPlan } from "./components/AgentPlan";
import { PlanWorkbench } from "./components/PlanWorkbench";
import type { DraftStepsProps } from "./components/plan-steps";
import { PlanExample } from "./PlanExample";
function AgentCard(props: DraftStepsProps) {
  return <AgentPlan {...props} mode="plan" />;
}
function WorkCard(props: DraftStepsProps) {
  return <PlanWorkbench {...props} mode="plan" />;
}
export function Reference({ zh = false, work = false }: { zh?: boolean; work?: boolean }) {
  return <PlanExample zh={zh} Card={work ? WorkCard : AgentCard} />;
}
function ProgressExample({ zh }: { zh: boolean }) {
  const [position, set] = useState(1);
  const descriptions = zh
    ? ["读取筛选条件", "导出已付款账单", "检查 CSV 表头和行数", "生成下载链接"]
    : [
        "Read invoice filters",
        "Export paid invoices",
        "Check CSV headers and row count",
        "Generate download link",
      ];
  return (
    <>
      <AgentPlan
        mode="progress"
        locale={zh ? "zh" : "en"}
        steps={descriptions.map((description, i) => ({
          description,
          id: String(i),
          status: i < position ? "completed" : i === position ? "in_progress" : "pending",
        }))}
      />
      <div className="mpic-controls">
        <button type="button" onClick={() => set((position + 1) % (descriptions.length + 1))}>
          {position === descriptions.length
            ? zh
              ? "重新开始"
              : "Start again"
            : zh
              ? "模拟下一步"
              : "Simulate next step"}
        </button>
      </div>
    </>
  );
}
const yes = { allowed: true };
function sampleItems(zh: boolean): LiveWorkItem[] {
  return [
    {
      id: "a",
      title: zh ? "保留账单筛选条件" : "Preserve invoice filters",
      ticketId: "T1",
      executorId: "dev",
      overallPhase: "merged",
      availableActions: { inspect: yes },
    },
    {
      id: "b",
      title: zh ? "导出已付款账单" : "Export paid invoices",
      ticketId: "T2",
      executorId: "dev",
      overallPhase: "verify_failed",
      dependsOn: ["a"],
      verifyCommand: "npm test -- csv",
      verifyExitCode: 1,
      verifyOutputTail: "csv.test.ts:42\nExpected 24 rows, received 23.",
      reworkSummary: { used: 1, limit: 3 },
      recommendedAction: "retry",
      availableActions: { retry: yes, verify: yes, inspect: yes, review: yes, discard: yes },
    },
    {
      id: "c",
      title: zh ? "检查文件命名规则" : "Verify filenames",
      ticketId: "T3",
      executorId: "qa",
      overallPhase: "awaiting_acceptance",
      acceptanceTarget: { verificationId: "check-3", commit: "3ae20f1" },
      currentVerificationId: "check-3",
      recommendedAction: "accept",
      availableActions: { accept: yes, retry: yes },
      reviews: [{ id: "r1", summary: zh ? "已核对日期和时区。" : "Date and time zone checked." }],
    },
    {
      id: "d",
      title: zh ? "生成下载链接" : "Generate download link",
      executorId: "dev",
      overallPhase: "queued",
      dependsOn: ["b", "c"],
    },
  ];
}
function LiveExample({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [items, setItems] = useState(() => sampleItems(zh));
  const [selected, select] = useState<string>();
  const [notice, notify] = useState("");
  const [paused, pause] = useState(false);
  const [cancelled, cancel] = useState(false);
  const advance = (s: LiveWorkItem): LiveWorkItem => {
    switch (s.overallPhase) {
      case "running":
      case "verify_running":
      case "review_running":
        return {
          ...s,
          overallPhase: "awaiting_acceptance",
          verifyExitCode: 0,
          verifyOutputTail: undefined,
          currentVerificationId: "check-" + s.id,
          acceptanceTarget: { verificationId: "check-" + s.id },
          recommendedAction: "accept",
          availableActions: { accept: yes, retry: yes },
        };
      case "queued":
        if (!paused && s.dependsOn?.every((id) => items.find((x) => x.id === id)?.overallPhase === "merged"))
          return { ...s, ticketId: "T4", overallPhase: "running", availableActions: { stop: yes } };
    }
    return s;
  };
  const waiting = items.filter((x) => x.overallPhase !== "merged" && x.overallPhase !== "discarded");
  const status = cancelled ? "cancelled" : !waiting.length ? "completed" : paused ? "paused" : "running";
  const actions: LiveWorkbenchProps["actions"] = {
    pause: yes,
    resume: yes,
    cancel: yes,
    mergeAll: { allowed: !!waiting.length && waiting.every((x) => x.overallPhase === "awaiting_merge") },
  };
  function perform({ action, itemId, executorId }: PlanRequest) {
    if (action === "pause" || action === "resume") {
      pause(action === "pause");
      return;
    }
    if (action === "inspect") {
      notify((zh ? "已模拟查看变更 · " : "Simulated diff · ") + items.find((x) => x.id === itemId)?.title);
      return;
    }
    if (action === "cancel") cancel(true);
    setItems((list) =>
      list.map((s): LiveWorkItem => {
        if (s.overallPhase === "merged" || s.overallPhase === "discarded" || (itemId && itemId !== s.id))
          return s;
        const base = { ...s, availableActions: {}, recommendedAction: undefined };
        switch (action) {
          case "cancel":
            return { ...base, overallPhase: "cancelled" };
          case "mergeAll":
          case "merge":
            return { ...base, overallPhase: "merged", availableActions: { inspect: yes } };
          case "discard":
            return { ...base, overallPhase: "discarded" };
          case "stop":
            return { ...base, overallPhase: "interrupted", availableActions: { retry: yes } };
          case "accept":
            return { ...base, overallPhase: "awaiting_merge", availableActions: { merge: yes } };
          case "verify":
          case "review":
          case "retry":
            return {
              ...base,
              overallPhase:
                action === "verify" ? "verify_running" : action === "review" ? "review_running" : "running",
              executorId: executorId ?? s.executorId,
              availableActions: { stop: yes },
            };
          default:
            return s;
        }
      }),
    );
  }
  return (
    <>
      <PlanWorkbench
        mode="live"
        planId="invoices"
        title={zh ? "为账单页添加 CSV 导出" : "Export filtered invoices"}
        items={items}
        status={status}
        actions={actions}
        locale={zh ? "zh" : "en"}
        onAction={perform}
        executors={[
          { id: "dev", name: zh ? "开发" : "Dev" },
          { id: "qa", name: zh ? "测试" : "QA" },
        ]}
        selectedTicketId={selected}
        onSelectTicket={(id) => {
          select(id);
          notify((zh ? "已选择工单 " : "Selected ticket ") + id);
        }}
      />
      {detail && (
        <div className="mpic-controls">
          {notice && <span role="status">{notice}</span>}
          <button
            type="button"
            disabled={!items.some((s) => advance(s) !== s)}
            onClick={() => setItems(items.map(advance))}
          >
            {zh ? "模拟下一步" : "Simulate next step"}
          </button>
        </div>
      )}
    </>
  );
}
export default function PlanDemo({
  zh,
  detail,
  work = false,
  all = false,
  classic,
}: {
  zh: boolean;
  detail: boolean;
  work?: boolean;
  all?: boolean;
  classic?: ReactNode;
}) {
  const [scene, set] = useState(work ? "live" : "plan");
  const [round, reset] = useState(0);
  return (
    <div className="mpde-demo">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Demo scenario"}
            value={scene}
            onChange={(e) => set(e.target.value)}
          >
            {(!work || all) && (
              <>
                <option value="plan">AgentPlan · {zh ? "编辑与运行" : "Edit and run"}</option>
                <option value="progress">{zh ? "只读任务进度" : "Read-only progress"}</option>
              </>
            )}
            {(work || all) && (
              <>
                <option value="live">{zh ? "执行看板" : "Live workbench"}</option>
                <option value="work">PlanWorkbench · {zh ? "编辑与运行" : "Edit and run"}</option>
              </>
            )}
            {classic && <option value="classic">{zh ? "经典视图" : "Classic view"}</option>}
          </select>
          <button type="button" onClick={() => reset((n) => n + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      <div className="mpde-demo-content" key={scene + round}>
        {scene === "classic" ? (
          classic
        ) : scene === "live" ? (
          <LiveExample zh={zh} detail={detail} />
        ) : scene === "progress" ? (
          <ProgressExample zh={zh} />
        ) : (
          <Reference zh={zh} work={scene === "work"} />
        )}
      </div>
    </div>
  );
}
