import { useState } from "react";
import {
  EvidenceFeedback,
  type EvidenceFile,
  type EvidenceSnapshot,
  type EvidenceRequest,
} from "./components/EvidenceFeedback";
import { ReworkComparison, type ReworkRecord, type ReworkSnapshot } from "./components/ReworkComparison";

export const reviewFiles: EvidenceFile[] = [
  {
    path: "src/webhooks/deliver.ts",
    lines: [
      { type: "ctx", newNo: 38, text: "  const endpoint = await getEndpoint(event.accountId);" },
      {
        type: "del",
        oldNo: 39,
        text: "  if (!endpoint) return;",
        flag: {
          text: "if (!endpoint) return;",
          note: "Removed the null check – paused accounts have no endpoint, so this now throws for them.",
          source: "accounts.paused · 214 rows",
        },
      },
      { type: "add", newNo: 39, text: "  // endpoint is always set for active accounts" },
      { type: "ctx", newNo: 40, text: "  const body = JSON.stringify(event.payload);" },
      { type: "del", oldNo: 41, text: "  for (let i = 0; i < 3; i++) {" },
      {
        type: "add",
        newNo: 41,
        text: "  for (let i = 0; i < 10; i++) {",
        flag: {
          text: "i < 10",
          note: "Ten attempts can hold a worker for more than four minutes.",
          source: "Retry budget",
        },
      },
      { type: "ctx", newNo: 42, text: "    const res = await post(endpoint.url, body);" },
      { type: "add", newNo: 43, text: "    await sleep(250 * 2 ** i);" },
    ],
  },
  { path: "src/webhooks/deliver.test.ts", added: 14, removed: 0, lines: [] },
  { path: "src/queue/config.ts", added: 1, removed: 1, lines: [] },
];
const scenes = {
  feedback: ["Evidence feedback", "证据反馈"],
  conflict: ["Version conflict", "版本冲突"],
  failure: ["Retry after failure", "失败重试"],
  missing: ["No matching receipt", "缺少回执"],
  reference: ["Review Center", "Review Center"],
};
function Example({ zh, scene, detail }: { zh: boolean; scene: string; detail: boolean }) {
  const [version, bump] = useState(1);
  const [receipt, setReceipt] = useState<EvidenceRequest>();
  const [retry, setRetry] = useState(false);
  const reference = scene === "reference";
  const t = (en: string, cn: string) => (zh && !reference ? cn : en);
  const base = { sourceAssignmentId: "run" + version, contentId: "content" + version };
  const verificationId = "check" + version;
  const snapshot: EvidenceSnapshot = {
    route: { kind: "plan_item", threadId: "demo", ticketId: "webhook", planId: "sprint", itemId: "delivery" },
    assignmentId: base.sourceAssignmentId,
    version: { contentId: base.contentId, label: "v" + version },
    verificationId,
    executorId: "codex",
    model: "model",
    executors: [
      { id: "codex", label: "Codex", enabled: true, available: true },
      { id: "local", label: t("Local", "本地执行器"), enabled: true, available: true },
    ],
    options:
      scene === "missing"
        ? []
        : [
            {
              subject: "npm test · " + verificationId,
              note: t("Exit code 1 · paused account", "退出码 1 · 暂停的账户"),
              target: { ...base, kind: "command", verificationId },
            },
            {
              subject: "deliver.ts",
              target: { ...base, kind: "artifact", recordId: "receipt" + version, artifactId: "file" },
            },
            {
              subject: t("Delivery · mobile", "投递测试 · 移动端"),
              target: { ...base, kind: "browser_case", verificationId, caseId: "delivery", viewport: "mobile" },
            },
          ],
    files:
      version === 1
        ? reviewFiles
        : [
            {
              ...reviewFiles[0],
              lines: reviewFiles[0].lines.map((l) => (l.newNo ? { ...l, newNo: l.newNo + 10 } : l)),
            },
          ],
  };
  const target = receipt?.body.feedbackTarget;
  const previous: ReworkSnapshot | undefined = target && {
    assignmentId: target.sourceAssignmentId,
    version: snapshot.version,
    recordId: target.kind === "artifact" ? target.recordId : "verification:" + target.verificationId,
    ...(target.kind === "artifact" && { artifactId: target.artifactId }),
    ...(target.kind === "browser_case" && { caseId: target.caseId, viewport: target.viewport }),
    status: target.kind === "artifact" ? "available" : "failed",
    summary: snapshot.options.find((o) => o.target.kind === target.kind)?.subject ?? "",
  };
  const timeline: ReworkRecord[] = previous && target ? [{
    assignmentId: previous.assignmentId,
    recordId: previous.recordId,
    version: previous.version,
    kind: { artifact: "delivery", command: "verification", browser_case: "browser_verification" }[target.kind],
    evidence: target.kind === "artifact" ? {
      artifacts: [{ id: target.artifactId, name: "deliver.ts", path: reviewFiles[0].path, kind: "code", status: "archived" }],
    } : undefined,
  }] : [];
  async function submit(request: EvidenceRequest, signal: AbortSignal) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (signal.aborted) return;
    if (scene === "conflict" && version === 1) throw { status: 409 };
    if (scene === "failure" && !retry) {
      setRetry(true);
      throw new Error("Offline");
    }
    setReceipt(request);
  }
  return (
    <>
      {detail && !reference && !receipt && (
        <div className="mpic-controls">
          <button type="button" onClick={() => bump((v) => v + 1)}>
            {t("Update evidence", "模拟证据更新")} · v{version}
          </button>
        </div>
      )}
      <EvidenceFeedback
        title={t("Merge #511 – retries for webhook delivery", "合并 #511 · Webhook 投递重试")}
        description={t(
          "Deliveries time out under load – I added retries with backoff. Tests pass.",
          "高负载时投递超时，已增加退避重试。请核对暂停账户的处理逻辑。",
        )}
        locale={zh && !reference ? "zh" : "en"}
        snapshot={snapshot}
        onSubmit={reference ? undefined : submit}
        onDecision={reference ? () => true : undefined}
        onRefresh={() => bump((v) => v + 1)}
      />
      {receipt && (
        <ReworkComparison
          locale={zh ? "zh" : "en"}
          threadId={snapshot.route.threadId}
          timeline={timeline}
          comparison={{
            previous,
            feedback: receipt.body.feedback,
            target: receipt.body.feedbackTarget,
            currentAssignmentId: "retry",
            comparability: "pending",
            remainingChecks: [],
            missingEvidence: [],
          }}
        />
      )}
    </>
  );
}
export default function EvidenceDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, choose] = useState("feedback");
  const [round, reset] = useState(0);
  return (
    <div className="mpde-demo-content">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={scene}
            onChange={(e) => choose(e.target.value)}
          >
            {Object.entries(scenes).map(([key, name]) => (
              <option key={key} value={key}>
                {name[zh ? 1 : 0]}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => reset((n) => n + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      <Example key={scene + round} zh={zh} scene={scene} detail={detail} />
    </div>
  );
}
