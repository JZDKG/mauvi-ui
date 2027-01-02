import { useState } from "react";
import { TicketResultPanel, type TicketResultReport } from "./components/TicketResultPanel.js";
import {
  ResultSurface,
  ReviewHeading,
  ApproveAction,
  AcceptanceReceipt,
} from "./components/result-review.js";

export function Reference() {
  const [done, setDone] = useState(false);
  return (
    <ResultSurface>
      <div style={{ display: "grid", gap: 16, padding: 20 }}>
        <ReviewHeading
          title="Merge #511 – retries for webhook delivery"
          label="Why"
          reason="Deliveries time out under load – I added retries with backoff. Tests pass."
        />
        <ApproveAction label="Approve" onApprove={() => setDone(true)} />
        {done && <AcceptanceReceipt label="Approved" transient />}
      </div>
    </ResultSurface>
  );
}

const choices = {
  ready: ["Awaiting acceptance", "等待验收"],
  conflict: ["New version", "版本冲突"],
  error: ["Submission failed", "首次提交失败"],
  changed: ["Previous version accepted", "旧版已验收"],
  automatic: ["Direct delivery", "直接交付"],
  legacy: ["Legacy result", "历史成果"],
  waiting: ["Pending verification", "等待核验"],
  missing: ["Missing report", "报告未返回"],
  failed: ["Failed", "执行失败"],
  interrupted: ["Interrupted", "执行中断"],
  dropped: ["Dropped", "已丢弃"],
  cancelled: ["Cancelled", "已取消"],
  empty: ["No result", "暂无成果"],
  review: ["Review Center", "Review Center"],
} as const;
type Scene = keyof typeof choices;
function Example({ scene, zh }: { scene: Scene; zh: boolean }) {
  const [version, setVersion] = useState(1);
  const [tried, mark] = useState(false);
  const [receipt, setReceipt] = useState("");
  const outcome: TicketResultReport["outcome"] =
    scene === "failed" || scene === "interrupted" || scene === "cancelled" ? scene : "ready";
  const target =
    scene === "legacy"
      ? { verificationId: null }
      : {
          verificationId: "checkout-" + (version === 1 ? "9c42db87" : "b0512ea0"),
          commit: version === 1 ? "723db7e31e" : "4a9fdda812",
        };
  return (
    <>
      <TicketResultPanel
        locale={zh ? "zh" : "en"}
        ticket={
          scene === "empty"
            ? undefined
            : {
                id: "checkout",
                title: zh ? "修复结账页的窄屏布局" : "Fix checkout on narrow screens",
                status:
                  scene === "cancelled"
                    ? "cancelled"
                    : scene === "dropped" || scene === "changed"
                      ? "accepted"
                      : scene === "waiting"
                        ? "open"
                        : "ready",
                lifecycle: scene === "dropped" ? { endedOutcome: "dropped" } : undefined,
              }
        }
        reason={
          scene === "ready" || scene === "changed" || scene === "conflict" || scene === "error"
            ? zh
              ? "移动端布局检查通过，付款按钮在 390 px 宽度下完整可见。"
              : "Mobile checks passed. The pay button fits at 390 px."
            : undefined
        }
        report={
          scene === "missing"
            ? undefined
            : {
                assignmentId: "dev-2",
                stepsUsed: 12,
                activeMs: 94000,
                toolCalls: 8,
                resultKind: outcome === "ready" ? "final" : "partial",
                outcome,
              }
        }
        requiresAcceptance={scene !== "automatic"}
        waitStatus={scene === "waiting" ? { label: zh ? "等待核验" : "Verifying" } : undefined}
        acceptanceTarget={
          scene === "missing" || scene === "waiting" || scene === "automatic" ? undefined : target
        }
        onAccept={async (id, bound, signal) => {
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 850);
            signal.addEventListener(
              "abort",
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          });
          if (signal.aborted) return;
          if (scene === "conflict" && version === 1) throw Object.assign(Error(), { status: 409 });
          if (scene === "error" && !tried) {
            mark(true);
            throw Error();
          }
          setReceipt(JSON.stringify({ ticketId: id, target: bound }, null, 2));
        }}
      />
      {scene === "conflict" && version === 1 && !receipt && (
        <div className="mpic-controls">
          <button type="button" onClick={() => setVersion(2)}>
            {zh ? "刷新至最新版本" : "Load latest"}
          </button>
        </div>
      )}
      {receipt && (
        <div style={{ color: "var(--mui-muted)", font: "13px/20px var(--mui-font)", textAlign: "left" }}>
          {zh ? "本地验收回执，未发送" : "Local acceptance receipt · Nothing was sent"}
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{receipt}</pre>
        </div>
      )}
    </>
  );
}

export default function ResultDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, setScene] = useState<Scene>("ready");
  const [round, reset] = useState(0);
  return (
    <div className="mpde-demo-content">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={scene}
            onChange={(e) => setScene(e.target.value as Scene)}
          >
            {Object.entries(choices).map(([key, labels]) => (
              <option key={key} value={key}>
                {labels[zh ? 1 : 0]}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => reset((k) => k + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {scene === "review" ? <Reference key={round} /> : <Example key={scene + round} scene={scene} zh={zh} />}
    </div>
  );
}
