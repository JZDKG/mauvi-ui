import type { ReworkLine } from "./rework-chart.js";

export interface ReworkArtifact {
  id: string;
  name: string;
  path: string;
  kind: string;
  status: string;
  sizeBytes?: number;
  sha256?: string;
}
export interface ReworkSnapshot {
  assignmentId: string;
  version?: { label: string; contentId: string; commit?: string };
  recordId: string;
  artifactId?: string;
  caseId?: string;
  viewport?: string;
  status: "passed" | "failed" | "unverified" | "running" | "available" | "missing";
  summary: string;
}
export interface ReworkRecord {
  kind: string;
  assignmentId?: string;
  recordId?: string;
  version?: ReworkSnapshot["version"];
  at?: string;
  evidence?: {
    artifacts?: readonly ReworkArtifact[];
    browserCases?: readonly { id: string; viewport?: string; status: string }[];
  };
}
export interface ReworkComparisonData {
  feedback: string;
  target: { sourceAssignmentId: string; contentId?: string } & (
    | { kind: "artifact"; recordId: string; artifactId: string }
    | { kind: "command"; verificationId: string }
    | { kind: "browser_case"; verificationId: string; caseId: string; viewport?: string }
  );
  currentAssignmentId: string;
  previous?: ReworkSnapshot;
  current?: ReworkSnapshot;
  comparability: "comparable" | "spec_changed" | "pending" | "missing";
  remainingChecks: readonly string[];
  missingEvidence: readonly string[];
}
export interface ReworkArchive {
  threadId: string;
  recordId: string;
  artifact: ReworkArtifact;
}
export type ReworkLoader = (
  archive: ReworkArchive,
  signal: AbortSignal,
) => Promise<{ status: number; bytes: Uint8Array; sha256: string }>;
interface Side {
  snapshot?: ReworkSnapshot;
  record?: ReworkRecord;
  archive?: ReworkArchive;
  uniquePath?: boolean;
  status: ReworkSnapshot["status"];
}
function unique<T>(items: readonly T[]) {
  return items.length === 1 ? items[0] : undefined;
}

export function resolveSide(
  data: ReworkComparisonData,
  previous: boolean,
  records: readonly ReworkRecord[],
  threadId?: string,
): Side {
  const { target } = data;
  const snapshot = previous ? data.previous : data.current;
  const missing: Side = { snapshot, status: "missing" };
  if (!snapshot) return target.kind === "artifact" ? missing : { status: "unverified" };
  if (
    !snapshot.assignmentId ||
    snapshot.assignmentId !== (previous ? target.sourceAssignmentId : data.currentAssignmentId) ||
    !snapshot.version?.contentId ||
    !snapshot.recordId ||
    (!previous && data.currentAssignmentId === target.sourceAssignmentId)
  )
    return missing;
  if (previous) {
    if (target.contentId && target.contentId !== snapshot.version.contentId) return missing;
    if (
      target.kind === "artifact"
        ? target.recordId !== snapshot.recordId || target.artifactId !== snapshot.artifactId
        : "verification:" + target.verificationId !== snapshot.recordId
    )
      return missing;
  }
  const kind = { artifact: "delivery", command: "verification", browser_case: "browser_verification" }[
    target.kind
  ];
  const record = unique(
    records.filter(
      (r) =>
        r.kind === kind &&
        r.assignmentId === snapshot.assignmentId &&
        r.recordId === snapshot.recordId &&
        r.version?.contentId === snapshot.version?.contentId,
    ),
  );
  if (!record) return missing;
  if (target.kind === "browser_case") {
    if (
      !target.caseId ||
      snapshot.caseId !== target.caseId ||
      (target.viewport !== undefined && snapshot.viewport !== target.viewport)
    )
      return missing;
    const cases = record.evidence?.browserCases;
    if (cases) {
      const entry = unique(
        cases.filter((c) => c.id === target.caseId && (!target.viewport || c.viewport === target.viewport)),
      );
      if (
        !entry ||
        snapshot.viewport !== entry.viewport ||
        (snapshot.status === "passed" && entry.status !== "passed")
      )
        return missing;
    }
  }
  if (target.kind !== "artifact") return { snapshot, record, status: snapshot.status };
  if (!threadId || !snapshot.artifactId || snapshot.status !== "available") return missing;
  const files = record.evidence?.artifacts ?? [];
  const artifact = unique(files.filter((a) => a.id === snapshot.artifactId));
  if (artifact?.status !== "archived") return missing;
  return {
    snapshot,
    record,
    status: "available",
    archive: { threadId, recordId: snapshot.recordId, artifact },
    uniquePath: !!artifact.path && !!unique(files.filter((a) => a.path === artifact.path)),
  };
}

export const byteLimit = 64 * 1024;
export async function readArchive(ref: ReworkArchive, load: ReworkLoader, signal: AbortSignal) {
  const { bytes, status, sha256 } = await load(ref, signal);
  if (
    status !== 200 ||
    bytes.byteLength !== ref.artifact.sizeBytes ||
    bytes.byteLength > byteLimit ||
    sha256 !== ref.artifact.sha256
  )
    throw new Error();
  const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  if (text.includes("\0")) throw new Error();
  return text;
}

// Bounded Myers search. Each diagonal stores just its furthest endpoint and
// a persistent chain of changes. Equal runs do not consume the 200-line budget.
interface Cursor {
  x: number;
  y: number;
  change?: ReworkLine;
  parent?: Cursor;
}
export function changedLines(before: string, after: string, zh: boolean) {
  const split = (text: string) => text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  const a = split(before),
    b = split(after);
  function advance(c: Cursor) {
    while (c.x < a.length && a[c.x] === b[c.y]) {
      c.x++;
      c.y++;
    }
    return c;
  }
  const showEnd = before.endsWith("\n") !== after.endsWith("\n") && before && after;
  const display = (s: string) =>
    s.replace(/\n$/, "").replaceAll("\r", "␍") +
    (showEnd && !s.endsWith("\n") ? (zh ? " （末尾无换行）" : " (no final newline)") : "");
  let best = advance({ x: 0, y: 0 });
  let frontier = new Map([[0, best]]);
  for (let depth = 0; depth < 200 && (best.x < a.length || best.y < b.length); depth++) {
    const next = new Map<number, Cursor>();
    for (const parent of frontier.values()) {
      const { x, y } = parent;
      function visit(pos: Cursor) {
        const k = pos.x - pos.y;
        if ((next.get(k)?.x ?? -1) >= pos.x) return;
        const end = advance(pos);
        next.set(k, end);
        if (
          end.x + end.y > best.x + best.y ||
          (end.x + end.y === best.x + best.y && Math.abs(k) < Math.abs(best.x - best.y))
        )
          best = end;
      }
      if (x < a.length) visit({ x: x + 1, y, parent, change: { kind: "del", text: display(a[x]) } });
      if (y < b.length) visit({ x, y: y + 1, parent, change: { kind: "add", text: display(b[y]) } });
    }
    frontier = next;
  }
  const lines: ReworkLine[] = [];
  for (let c: Cursor | undefined = best; c?.change; c = c.parent) lines.push(c.change);
  return { lines: lines.reverse(), truncated: best.x < a.length || best.y < b.length };
}
