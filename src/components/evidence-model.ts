import type { DiffAnnotationLine } from "./DiffAnnotation.js";
import type { RetryRoute, RetryTarget, RetryExecutor } from "./RetryTaskForm.js";

export type EvidenceFile = {
  path: string;
  lines: readonly (DiffAnnotationLine & { flag?: { text: string; note: string; source?: string } })[];
  added?: number;
  removed?: number;
};
export type EvidenceOption = { subject: string; target: RetryTarget; note?: string };
export type EvidenceSnapshot = {
  route: RetryRoute;
  assignmentId: string;
  version: { contentId: string; label: string };
  verificationId?: string;
  executorId: string;
  model?: string;
  executors: readonly RetryExecutor[];
  /** Host-verified receipts only. Omit running checks and unavailable archives. */
  options: readonly EvidenceOption[];
  files?: readonly EvidenceFile[];
  readOnly?: boolean;
};
export type EvidenceFinding = {
  id: string;
  file?: string;
  line?: number;
  severity: "blocking" | "suggestion" | "question";
  body: string;
  versionContentId: string;
  author: { kind: "human"; id: "local" };
};
export type EvidenceRequest = {
  route: RetryRoute;
  body: {
    executorId: string;
    model?: string;
    feedback: string;
    feedbackTarget: RetryTarget;
    requestId: string;
    findings?: EvidenceFinding[];
    versionContentId?: string;
  };
};

// Project host records onto the wire contract before comparing or sending them.
export function feedbackRoute(r: RetryRoute): RetryRoute {
  const { threadId, ticketId, kind } = r;
  return kind === "plan_item"
    ? { kind, threadId, ticketId, planId: r.planId, itemId: r.itemId }
    : { kind, threadId, ticketId, assignmentId: r.assignmentId };
}
export function feedbackTarget(t: RetryTarget): RetryTarget {
  const base = { sourceAssignmentId: t.sourceAssignmentId, contentId: t.contentId };
  switch (t.kind) {
    case "artifact":
      return { ...base, kind: t.kind, recordId: t.recordId, artifactId: t.artifactId };
    case "command":
      return { ...base, kind: t.kind, verificationId: t.verificationId };
    case "browser_case":
      return {
        ...base, kind: t.kind, verificationId: t.verificationId, caseId: t.caseId,
        ...(t.viewport !== undefined ? { viewport: t.viewport } : {}),
      };
  }
}
export function targetKey(t: RetryTarget) {
  return JSON.stringify(feedbackTarget(t));
}
export function routeKey(r: RetryRoute) {
  // Keep the editor on the same ticket when its assignment changes.
  return JSON.stringify([
    r.kind,
    r.threadId,
    r.ticketId,
    ...(r.kind === "plan_item" ? [r.planId, r.itemId] : []),
  ]);
}
export function snapshotKey(s: EvidenceSnapshot) {
  return JSON.stringify([
    routeKey(s.route),
    s.assignmentId,
    s.version.contentId,
    s.verificationId,
    s.executorId,
    s.model,
  ]);
}
const validId = (id: string | undefined) =>
  !!id && id.length <= 512 && id.trim() === id && !/[\u0000-\u001f\u007f-\u009f]/.test(id);
export function choices(s: EvidenceSnapshot) {
  const { route } = s;
  if (
    s.readOnly ||
    ![route.threadId, route.ticketId, s.assignmentId, s.version.contentId].every(validId) ||
    (route.kind === "plan_item"
      ? !validId(route.planId) || !validId(route.itemId)
      : route.assignmentId !== s.assignmentId)
  )
    return [];
  const options = new Map<string, EvidenceOption | null>();
  for (const option of s.options) {
    const t = option.target;
    if (t.sourceAssignmentId !== s.assignmentId || t.contentId !== s.version.contentId) continue;
    if (t.kind === "artifact") {
      if (!validId(t.recordId) || !validId(t.artifactId)) continue;
    } else if (
      !validId(t.verificationId) ||
      (s.verificationId && t.verificationId !== s.verificationId) ||
      (t.kind === "browser_case" && (!validId(t.caseId) || (t.viewport !== undefined && !validId(t.viewport))))
    )
      continue;
    const key = targetKey(t);
    options.set(key, options.has(key) ? null : option);
  }
  return Array.from(options.values()).filter((x): x is EvidenceOption => !!x);
}
export function hasLocation(s: EvidenceSnapshot, n: Pick<EvidenceFinding, "file" | "line">) {
  if (n.file === undefined) return n.line === undefined;
  const files = s.files?.filter((f) => f.path === n.file);
  if (
    files?.length !== 1 ||
    !validId(n.file) ||
    /[\\:]/.test(n.file) ||
    n.file.split("/").some((p) => !p || p === "." || p === "..")
  )
    return false;
  return (
    n.line === undefined ||
    (Number.isSafeInteger(n.line) &&
      n.line > 0 &&
      files[0].lines.some((l) => l.type !== "del" && l.newNo === n.line))
  );
}
export const severityNames = { blocking: "需修复", suggestion: "建议", question: "疑问" };
export function formatFeedback(notes: EvidenceFinding[], plain: boolean) {
  if (plain) return notes[0].body.trim();
  // This is the host's canonical wire format, independent of the UI locale.
  return notes
    .map(
      (n, i) =>
        i +
        1 +
        ". [" +
        severityNames[n.severity] +
        "] " +
        (n.file ?? "整体") +
        (n.line ? ":" + n.line : "") +
        "：" +
        n.body.trim(),
    )
    .join("\n");
}
