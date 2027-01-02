// @dependency motion (motion/react)
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, muiMotion, ActionNote, actionLabels, held, usePendingAction, usePendingRows, type ActionLabels } from "./shared.js";
import { StepCard, type DraftStepsProps } from "./plan-steps.js";
import { LiveWorkbench, type LiveWorkbenchProps } from "./plan-live.js";
export type { LiveWorkbenchProps, LiveWorkItem, PlanAction, PlanRequest } from "./plan-live.js";
import { IconFile, IconTerminal } from "./icons";

export type WorkItemStatus =
  | "queued"
  | "running"
  | "verifying"
  | "review"
  | "merged"
  | "discarded"
  | "failed";

export interface WorkItem {
  id: string;
  title: string;
  status: WorkItemStatus;
  /** Ids of items that must be merged before this one can be dispatched / merged */
  dependsOn?: string[];
  /** Files that overlap with other items' changes */
  conflictFiles?: string[];
  executor?: string;
  verifyCommand?: string;
}

export interface PlanWorkbenchLabels extends ActionLabels {
  title?: string;
  progress?: (merged: number, total: number) => string;
  progressAria?: (merged: number, total: number) => string;
  statusQueued?: string;
  statusRunning?: string;
  statusVerifying?: string;
  statusReview?: string;
  statusMerged?: string;
  statusDiscarded?: string;
  statusFailed?: string;
  verify?: string;
  review?: string;
  merge?: string;
  discard?: string;
  retry?: string;
  pauseDispatch?: string;
  resumeDispatch?: string;
  dispatchPausedNote?: string;
  blockedBy?: (titles: string) => string;
  dependsOnAria?: (titles: string) => string;
  conflictsHeading?: (count: number) => string;
  conflictFileAria?: (path: string) => string;
  empty?: string;
  actionAria?: (action: string, title: string) => string;
  statusAnnouncement?: (title: string, status: string) => string;
}

interface ClassicWorkbenchProps {
  mode?: "classic";
  items: WorkItem[];
  /** Every action waits for a receipt: return true or a promise, or change the item's status. */
  onVerify?: (id: string) => unknown;
  onReview?: (id: string) => unknown;
  onMerge?: (id: string) => unknown;
  onDiscard?: (id: string) => unknown;
  onRetry?: (id: string) => unknown;
  /** When true, queued items are not dispatched */
  dispatchPaused?: boolean;
  onToggleDispatch?: (paused: boolean) => unknown;
  labels?: PlanWorkbenchLabels;
}

const DEFAULT_LABELS: Required<PlanWorkbenchLabels> = {
  ...actionLabels,
  title: "Plan workbench",
  progress: (m, t) => `${m} / ${t} merged`,
  progressAria: (m, t) => `${m} of ${t} items merged`,
  statusQueued: "Queued",
  statusRunning: "Running",
  statusVerifying: "Verifying",
  statusReview: "In review",
  statusMerged: "Merged",
  statusDiscarded: "Discarded",
  statusFailed: "Failed",
  verify: "Verify",
  review: "Review",
  merge: "Merge",
  discard: "Discard",
  retry: "Retry",
  pauseDispatch: "Pause dispatch",
  resumeDispatch: "Resume dispatch",
  dispatchPausedNote: "Dispatch paused — queued items will not start.",
  blockedBy: (t) => `Waiting for ${t}`,
  dependsOnAria: (t) => `Depends on ${t}`,
  conflictsHeading: (n) => `Conflicts (${n})`,
  conflictFileAria: (p) => `Conflicting file ${p}`,
  empty: "No work items yet.",
  actionAria: (a, t) => `${a}: ${t}`,
  statusAnnouncement: (t, s) => `${t} is now ${s}`,
};

const EASE_OUT = muiMotion.ease.out;
const SINGLE_ANCHOR_Y = 22; // y offset when a card has only incoming or only outgoing deps
const IN_ANCHOR_Y = 20;     // incoming y offset when a card has both incoming and outgoing deps
const OUT_ANCHOR_Y = 34;    // outgoing y offset when a card has both incoming and outgoing deps
const LANE_PAD = 10;        // outermost vertical lane x
const LANE_GAP = 9;         // spacing between parallel vertical lanes
const RIGHT_GAP = 14;       // distance from innermost lane to card left border
const CURVE_R = 6;          // rounded elbow radius
const DOT_R = 2.75;         // filled node dot radius
const HOLLOW_DOT_R = 2.5;   // pending hollow node dot radius

interface RailPath {
  key: string;
  d: string;
  met: boolean;
}

type NodeTone = "met" | "running" | "verifying" | "review" | "failed" | "pending";

interface AnchorNode {
  key: string;
  cx: number;
  cy: number;
  tone: NodeTone;
}

function ClassicWorkbench({
  items,
  onVerify,
  onReview,
  onMerge,
  onDiscard,
  onRetry,
  dispatchPaused = false,
  onToggleDispatch,
  labels,
}: ClassicWorkbenchProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const listRef = useRef<HTMLUListElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const [paths, setPaths] = useState<RailPath[]>([]);
  const [nodes, setNodes] = useState<AnchorNode[]>([]);
  const [announce, setAnnounce] = useState("");
  const prevStatus = useRef<Map<string, WorkItemStatus>>(new Map());

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const statusLabel = (s: WorkItemStatus) =>
    ({
      queued: L.statusQueued,
      running: L.statusRunning,
      verifying: L.statusVerifying,
      review: L.statusReview,
      merged: L.statusMerged,
      discarded: L.statusDiscarded,
      failed: L.statusFailed,
    })[s];

  // Precompute DAG adjacency and non-overlapping vertical lane assignments
  const topology = useMemo(() => {
    const indexById = new Map(items.map((it, idx) => [it.id, idx]));
    const inDepsById = new Map<string, string[]>();
    const outTargetsById = new Map<string, string[]>();

    for (const it of items) {
      const seen = new Set<string>();
      const validIn: string[] = [];
      for (const dep of it.dependsOn ?? []) {
        if (dep !== it.id && byId.has(dep) && !seen.has(dep)) {
          seen.add(dep);
          validIn.push(dep);
          const list = outTargetsById.get(dep) ?? [];
          list.push(it.id);
          outTargetsById.set(dep, list);
        }
      }
      if (validIn.length > 0) inDepsById.set(it.id, validIn);
    }

    const laneEndSlots: number[] = [];
    const laneBySource = new Map<string, number>();

    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const targets = outTargetsById.get(it.id);
      if (!targets || targets.length === 0) continue;
      const hasIn = inDepsById.has(it.id);
      const outSlot = hasIn ? idx * 2 + 1 : idx * 2;
      let minSlot = outSlot;
      let maxSlot = outSlot;
      for (const tId of targets) {
        const tIdx = indexById.get(tId);
        if (tIdx === undefined) continue;
        const inSlot = tIdx * 2;
        if (inSlot < minSlot) minSlot = inSlot;
        if (inSlot > maxSlot) maxSlot = inSlot;
      }

      let assigned = -1;
      for (let l = 0; l < laneEndSlots.length; l++) {
        if (laneEndSlots[l] < minSlot) {
          assigned = l;
          laneEndSlots[l] = maxSlot;
          break;
        }
      }
      if (assigned < 0) {
        assigned = laneEndSlots.length;
        laneEndSlots.push(maxSlot);
      }
      laneBySource.set(it.id, assigned);
    }

    const laneCount = laneEndSlots.length;
    const laneStep = laneCount > 5 ? 7 : LANE_GAP;
    const gw = laneCount > 0 ? LANE_PAD + (laneCount - 1) * laneStep + RIGHT_GAP : 0;

    return { inDepsById, outTargetsById, laneBySource, laneStep, gw };
  }, [items, byId]);

  const { gw } = topology;

  const toneForStatus = (s: WorkItemStatus): NodeTone => {
    switch (s) {
      case "merged":
        return "met";
      case "running":
        return "running";
      case "verifying":
        return "verifying";
      case "review":
        return "review";
      case "failed":
        return "failed";
      default:
        return "pending";
    }
  };

  // Measure cards and compute deduplicated rounded-elbow connector paths and node dots
  const measure = () => {
    if (!listRef.current || gw === 0) {
      setPaths((prev) => (prev.length === 0 ? prev : []));
      setNodes((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    const { inDepsById, outTargetsById, laneBySource, laneStep } = topology;
    const anchorCx = gw + 0.5;
    const inYById = new Map<string, number>();
    const outYById = new Map<string, number>();
    const inToneById = new Map<string, NodeTone>();
    const outToneById = new Map<string, NodeTone>();
    const nextNodes: AnchorNode[] = [];

    for (const it of items) {
      const el = rowRefs.current.get(it.id);
      if (!el) continue;
      const inDeps = inDepsById.get(it.id);
      const outTargets = outTargetsById.get(it.id);
      const hasIn = Boolean(inDeps && inDeps.length > 0);
      const hasOut = Boolean(outTargets && outTargets.length > 0);
      if (!hasIn && !hasOut) continue;

      const top = Math.round(el.offsetTop);
      const h = Math.round(el.offsetHeight);
      const both = hasIn && hasOut;

      if (hasIn && inDeps) {
        const inY = top + (both ? IN_ANCHOR_Y : SINGLE_ANCHOR_Y);
        const allMet = inDeps.every((d) => byId.get(d)?.status === "merged");
        const tone: NodeTone = allMet ? "met" : "pending";
        inYById.set(it.id, inY);
        inToneById.set(it.id, tone);
        nextNodes.push({ key: `in-${it.id}`, cx: anchorCx, cy: inY, tone });
      }

      if (hasOut) {
        const clampedOutOffset = both
          ? Math.max(IN_ANCHOR_Y + 12, Math.min(OUT_ANCHOR_Y, Math.max(IN_ANCHOR_Y + 12, h - 14)))
          : SINGLE_ANCHOR_Y;
        const outY = top + clampedOutOffset;
        const tone = toneForStatus(it.status);
        outYById.set(it.id, outY);
        outToneById.set(it.id, tone);
        nextNodes.push({ key: `out-${it.id}`, cx: anchorCx, cy: outY, tone });
      }
    }

    const lineEdgeX = (tone: NodeTone) =>
      tone === "pending" ? anchorCx - HOLLOW_DOT_R : anchorCx - DOT_R + 0.5;

    // For targets with multiple incoming dependencies, merge horizontal arms without overlapping
    interface TargetArmSpec {
      rIn: number;
      stopX: number;
      ty: number;
    }
    const armSpecByPair = new Map<string, TargetArmSpec>();

    for (const [tId, inDeps] of inDepsById.entries()) {
      const ty = inYById.get(tId);
      const tTone = inToneById.get(tId);
      if (ty === undefined || !tTone) continue;
      const targetEndX = lineEdgeX(tTone);

      const incoming = inDeps
        .map((depId) => {
          const sy = outYById.get(depId);
          const laneIdx = laneBySource.get(depId);
          if (sy === undefined || laneIdx === undefined || sy === ty) return null;
          const lx = LANE_PAD + laneIdx * laneStep;
          const rIn = Math.max(
            2,
            Math.min(CURVE_R, Math.floor(Math.abs(ty - sy) / 2), Math.floor((targetEndX - lx) / 2)),
          );
          return { depId, lx, rIn, elbowEndX: lx + rIn };
        })
        .filter((x): x is { depId: string; lx: number; rIn: number; elbowEndX: number } => x !== null)
        .sort((a, b) => a.elbowEndX - b.elbowEndX);

      for (let i = 0; i < incoming.length; i++) {
        const cur = incoming[i];
        const next = incoming[i + 1];
        const stopX = next ? Math.max(cur.elbowEndX, next.elbowEndX) : targetEndX;
        armSpecByPair.set(`${cur.depId}>${tId}`, { rIn: cur.rIn, stopX, ty });
      }
    }

    const nextPaths: RailPath[] = [];

    for (const it of items) {
      const outTargets = outTargetsById.get(it.id);
      const sy = outYById.get(it.id);
      const sTone = outToneById.get(it.id);
      const laneIdx = laneBySource.get(it.id);
      if (!outTargets || sy === undefined || !sTone || laneIdx === undefined) continue;

      const lx = LANE_PAD + laneIdx * laneStep;
      const srcStartX = lineEdgeX(sTone);
      const met = it.status === "merged";

      const down: Array<{ tId: string; spec: TargetArmSpec }> = [];
      const up: Array<{ tId: string; spec: TargetArmSpec }> = [];

      for (const tId of outTargets) {
        const spec = armSpecByPair.get(`${it.id}>${tId}`);
        if (!spec) continue;
        if (spec.ty > sy) down.push({ tId, spec });
        else if (spec.ty < sy) up.push({ tId, spec });
      }

      down.sort((a, b) => a.spec.ty - b.spec.ty);
      up.sort((a, b) => b.spec.ty - a.spec.ty);

      let drewSourceArm = false;

      if (down.length > 0) {
        const last = down[down.length - 1];
        const rTop = Math.max(
          2,
          Math.min(CURVE_R, Math.floor((last.spec.ty - sy) / 2), Math.floor((srcStartX - lx) / 2)),
        );
        const rBot = last.spec.rIn;
        nextPaths.push({
          key: `${it.id}>down-trunk`,
          d: `M ${srcStartX} ${sy} H ${lx + rTop} A ${rTop} ${rTop} 0 0 0 ${lx} ${sy + rTop} V ${last.spec.ty - rBot} A ${rBot} ${rBot} 0 0 0 ${lx + rBot} ${last.spec.ty} H ${last.spec.stopX}`,
          met,
        });
        drewSourceArm = true;

        for (let i = 0; i < down.length - 1; i++) {
          const mid = down[i];
          const rMid = mid.spec.rIn;
          nextPaths.push({
            key: `${it.id}>${mid.tId}`,
            d: `M ${lx} ${mid.spec.ty - rMid} A ${rMid} ${rMid} 0 0 0 ${lx + rMid} ${mid.spec.ty} H ${mid.spec.stopX}`,
            met,
          });
        }
      }

      if (up.length > 0) {
        const lastUp = up[up.length - 1];
        const rBot = Math.max(
          2,
          Math.min(CURVE_R, Math.floor((sy - lastUp.spec.ty) / 2), Math.floor((srcStartX - lx) / 2)),
        );
        const rTop = lastUp.spec.rIn;
        const prefix = drewSourceArm
          ? `M ${lx + rBot} ${sy}`
          : `M ${srcStartX} ${sy} H ${lx + rBot}`;
        nextPaths.push({
          key: `${it.id}>up-trunk`,
          d: `${prefix} A ${rBot} ${rBot} 0 0 1 ${lx} ${sy - rBot} V ${lastUp.spec.ty + rTop} A ${rTop} ${rTop} 0 0 1 ${lx + rTop} ${lastUp.spec.ty} H ${lastUp.spec.stopX}`,
          met,
        });

        for (let i = 0; i < up.length - 1; i++) {
          const midUp = up[i];
          const rMid = midUp.spec.rIn;
          nextPaths.push({
            key: `${it.id}>${midUp.tId}`,
            d: `M ${lx} ${midUp.spec.ty + rMid} A ${rMid} ${rMid} 0 0 1 ${lx + rMid} ${midUp.spec.ty} H ${midUp.spec.stopX}`,
            met,
          });
        }
      }
    }

    setPaths((prev) => (JSON.stringify(prev) === JSON.stringify(nextPaths) ? prev : nextPaths));
    setNodes((prev) => (JSON.stringify(prev) === JSON.stringify(nextNodes) ? prev : nextNodes));
  };

  useLayoutEffect(measure);

  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    for (const rowEl of rowRefs.current.values()) {
      ro.observe(rowEl);
    }
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, gw]);

  // Announce status transitions for assistive tech
  useEffect(() => {
    const prev = prevStatus.current;
    const changed: WorkItem[] = [];
    for (const it of items) {
      const p = prev.get(it.id);
      if (p && p !== it.status) changed.push(it);
    }
    prevStatus.current = new Map(items.map((i) => [i.id, i.status]));
    if (changed.length) {
      const last = changed[changed.length - 1];
      setAnnounce(L.statusAnnouncement(last.title, statusLabel(last.status)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const live = items.filter((i) => i.status !== "discarded");
  const merged = live.filter((i) => i.status === "merged").length;
  const pct = live.length ? Math.round((merged / live.length) * 100) : 0;
  const count = (s: WorkItemStatus) => items.filter((i) => i.status === s).length;

  const unmetDeps = (it: WorkItem) =>
    (it.dependsOn ?? []).filter((id) => byId.get(id)?.status !== "merged");

  const rows = usePendingRows(items, (it) => it.status);
  const dispatch = usePendingAction({ until: dispatchPaused });
  const act = (label: string, it: WorkItem, kind: string, handler: ((id: string) => unknown) | undefined, disabled = false) =>
    handler ? (
      <button
        key={kind}
        type="button"
        className={`mui-pw-btn${kind === "merge" || kind === "retry" ? " primary" : ""}${kind === "discard" ? " danger" : ""}`}
        disabled={disabled}
        {...held(rows.of(it))}
        aria-label={L.actionAria(label, it.title)}
        onClick={() => rows.run(it, () => handler(it.id))}
      >
        {label}
      </button>
    ) : null;

  const actionsFor = (it: WorkItem) => {
    const blocked = unmetDeps(it).length > 0;
    switch (it.status) {
      case "queued":
        return [act(L.discard, it, "discard", onDiscard)];
      case "running":
        return [act(L.verify, it, "verify", onVerify), act(L.discard, it, "discard", onDiscard)];
      case "verifying":
        return [act(L.review, it, "review", onReview), act(L.discard, it, "discard", onDiscard)];
      case "review":
        return [act(L.merge, it, "merge", onMerge, blocked), act(L.discard, it, "discard", onDiscard)];
      case "failed":
        return [act(L.retry, it, "retry", onRetry), act(L.discard, it, "discard", onDiscard)];
      default:
        return [];
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-pw"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="PlanWorkbench" css={css} />
        <span className="mui-pw-sr" role="status" aria-live="polite">
          {announce}
        </span>

        <div className="mui-pw-head">
          <div className="mui-pw-head-top">
            <span className="mui-pw-title">{L.title}</span>
            <span className="mui-pw-count">{L.progress(merged, live.length)}</span>
            {onToggleDispatch && (
              <button
                type="button"
                role="switch"
                aria-checked={dispatchPaused}
                className={`mui-pw-switch${dispatchPaused ? " on" : ""}`}
                {...held(dispatch.state)}
                onClick={() => dispatch.run(() => onToggleDispatch(!dispatchPaused))}
              >
                <span className="mui-pw-track" aria-hidden="true">
                  <span className="mui-pw-thumb" />
                </span>
                <span>{dispatchPaused ? L.resumeDispatch : L.pauseDispatch}</span>
              </button>
            )}
          </div>
          <div
            className="mui-pw-bar"
            role="progressbar"
            aria-label={L.title}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={L.progressAria(merged, live.length)}
          >
            <motion.span
              className="mui-pw-fill"
              initial={false}
              animate={{ scaleX: pct / 100 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE_OUT }}
            />
          </div>
          <div className="mui-pw-chips" aria-hidden="true">
            {(["running", "verifying", "review", "failed"] as WorkItemStatus[]).map(
              (s) =>
                count(s) > 0 && (
                  <span key={s} className={`mui-pw-mini ${s}`}>
                    <i className="mui-pw-dot" />
                    {count(s)} {statusLabel(s)}
                  </span>
                ),
            )}
          </div>
          <ActionNote state={dispatch.state} labels={L} />
          <AnimatePresence initial={false}>
            {dispatchPaused && (
              <motion.p
                key="paused"
                className="mui-pw-paused"
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
              >
                {L.dispatchPausedNote}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {items.length === 0 ? (
          <p className="mui-pw-empty">{L.empty}</p>
        ) : (
          <ul className="mui-pw-list" ref={listRef} style={{ paddingLeft: gw || 15 }}>
            {gw > 0 && (
              <svg className="mui-pw-lines" width={gw} height="100%" aria-hidden="true" focusable="false">
                {paths.map((p) => (
                  <path key={p.key} className={p.met ? "met" : "pending"} d={p.d} />
                ))}
                {nodes.map((n) => (
                  <circle
                    key={n.key}
                    className={`mui-pw-node ${n.tone}`}
                    cx={n.cx}
                    cy={n.cy}
                    r={n.tone === "pending" ? HOLLOW_DOT_R : DOT_R}
                  />
                ))}
              </svg>
            )}
            <AnimatePresence initial={false}>
              {items.map((it) => {
                const unmet = unmetDeps(it);
                const blocked = (it.status === "queued" || it.status === "review") && unmet.length > 0;
                const actions = actionsFor(it).filter(Boolean);
                const depTitles = (it.dependsOn ?? [])
                  .map((d) => byId.get(d)?.title ?? d)
                  .filter(Boolean)
                  .join(", ");
                return (
                  <motion.li
                    key={it.id}
                    layout={reduceMotion ? false : "position"}
                    ref={(el) => {
                      if (el) rowRefs.current.set(it.id, el);
                      else rowRefs.current.delete(it.id);
                    }}
                    className={`mui-pw-card s-${it.status}${blocked ? " is-blocked" : ""}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: it.status === "discarded" ? 0.6 : 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                    aria-label={`${it.title}: ${statusLabel(it.status)}`}
                  >
                    <div className="mui-pw-row">
                      <div className="mui-pw-main">
                        <span className="mui-pw-name">{it.title}</span>
                        <span className="mui-pw-meta">
                          {it.executor && <span className="mui-pw-exec">{it.executor}</span>}
                          {depTitles && (
                            <span className="mui-pw-dep" aria-label={L.dependsOnAria(depTitles)}>
                              <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" fill="none"
                                stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 2v5h8m-3-3 3 3-3 3" />
                              </svg>
                              {depTitles}
                            </span>
                          )}
                        </span>
                      </div>
                      <motion.span
                        key={it.status}
                        className={`mui-pw-pill ${it.status}`}
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                      >
                        <i className="mui-pw-dot" aria-hidden="true" />
                        {statusLabel(it.status)}
                      </motion.span>
                    </div>

                    {blocked && <p className="mui-pw-note">{L.blockedBy(unmet.map((id) => byId.get(id)?.title ?? id).join(", "))}</p>}

                    {it.verifyCommand && (it.status === "verifying" || it.status === "review" || it.status === "failed") && (
                      <div className="mui-pw-cmd">
                        <IconTerminal size={12} />
                        <code>{it.verifyCommand}</code>
                      </div>
                    )}

                    {it.conflictFiles && it.conflictFiles.length > 0 && it.status !== "merged" && it.status !== "discarded" && (
                      <details className="mui-pw-conflicts" open={it.conflictFiles.length <= 2}>
                        <summary className="mui-pw-micro">{L.conflictsHeading(it.conflictFiles.length)}</summary>
                        <ul className="mui-pw-files">
                          {it.conflictFiles.map((f) => (
                            <li key={f} className="mui-pw-file" aria-label={L.conflictFileAria(f)}>
                              <IconFile size={11} />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {actions.length > 0 && <div className="mui-pw-actions">{actions}</div>}
                    <ActionNote state={rows.of(it)} labels={L} />
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-anim.mui-pw .mui-action-error{margin:6px 0 0;font-size:12.5px}
.mui-pw,.mui-pw *{box-sizing:border-box}
.mui-pw{
  container:mui-pw / inline-size;
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-pw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-pw-head{padding:12px 15px;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-pw-head-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mui-pw-title{font-weight:var(--mui-weight-medium)}
.mui-pw-count{font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-pw-switch{
  margin-left:auto;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 4px 0 2px;
  border:0;background:transparent;color:var(--mui-text);font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;border-radius:8px;
}
.mui-pw-track{width:30px;height:18px;border-radius:99px;background:var(--mui-border-strong);padding:2px;display:inline-flex;transition:background var(--mui-dur-fast)}
.mui-pw-thumb{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:var(--mui-shadow-sm);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-pw-switch.on .mui-pw-track{background:var(--mui-amber)}
.mui-pw-switch.on .mui-pw-thumb{transform:translateX(12px)}
.mui-pw-bar{margin-top:10px;height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-pw-fill{display:block;width:100%;height:100%;border-radius:99px;background:var(--mui-green);transform-origin:left center}
.mui-pw-chips{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;min-height:0}
.mui-pw-chips:empty{display:none}
.mui-pw-mini{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mui-muted);font-weight:var(--mui-weight-medium)}
.mui-pw-paused{margin:8px 0 0;padding:6px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-amber);font-size:12px;font-weight:var(--mui-weight-medium);overflow:hidden}

.mui-pw-dot{width:6px;height:6px;border-radius:50%;display:inline-block;background:var(--mui-faint);flex:none}
.running .mui-pw-dot{background:var(--mui-blue);animation:mui-pw-pulse 1.6s ease-in-out infinite}
.verifying .mui-pw-dot{background:var(--mui-purple);animation:mui-pw-pulse 1.6s ease-in-out infinite}
.review .mui-pw-dot{background:var(--mui-amber)}
.merged .mui-pw-dot{background:var(--mui-green)}
.failed .mui-pw-dot{background:var(--mui-red)}
@keyframes mui-pw-pulse{0%,100%{opacity:1}50%{opacity:.35}}

.mui-pw-list{position:relative;list-style:none;margin:0;padding:14px 15px 14px 15px;display:flex;flex-direction:column;gap:10px}
.mui-pw-lines{position:absolute;left:0;top:0;z-index:2;height:100%;overflow:visible;pointer-events:none}
.mui-pw-lines path{fill:none;stroke-width:1.5;stroke-linecap:butt;stroke-linejoin:round}
.mui-pw-lines path.pending{stroke:var(--mui-border-strong)}
.mui-pw-lines path.met{stroke:var(--mui-rail)}
.mui-pw-node.pending{fill:var(--mui-panel);stroke:var(--mui-border-strong);stroke-width:1.5}
.mui-pw-node.met{fill:var(--mui-green)}
.mui-pw-node.running{fill:var(--mui-blue)}
.mui-pw-node.verifying{fill:var(--mui-purple)}
.mui-pw-node.review{fill:var(--mui-amber)}
.mui-pw-node.failed{fill:var(--mui-red)}

.mui-pw-card{
  position:relative;padding:11px 12px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
}
.mui-pw-card.s-review{border-color:color-mix(in srgb,var(--mui-amber) 45%,var(--mui-border))}
.mui-pw-card.s-failed{border-color:color-mix(in srgb,var(--mui-red) 40%,var(--mui-border))}
.mui-pw-card.s-merged{background:var(--mui-surface)}
.mui-pw-card.s-discarded .mui-pw-name{text-decoration:line-through;color:var(--mui-muted)}
.mui-pw-card.is-blocked{border-style:dashed}
.mui-pw-row{display:flex;align-items:flex-start;gap:10px;min-height:20px}
.mui-pw-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-pw-name{font-weight:var(--mui-weight-medium);overflow-wrap:anywhere}
.mui-pw-dep svg{vertical-align:-1px;margin-right:3px}
.mui-pw-meta{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--mui-muted)}
.mui-pw-exec{font-family:var(--mui-mono);font-size:11.5px}
.mui-pw-pill{
  flex:none;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:99px;
  font-size:11px;font-weight:var(--mui-weight-medium);background:var(--mui-surface-2);color:var(--mui-muted);
}
.mui-pw-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pw-pill.verifying{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pw-pill.review{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-pw-pill.merged{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pw-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-pw-note{margin:6px 0 0;font-size:12px;color:var(--mui-muted)}
.mui-pw-cmd{
  display:flex;align-items:center;gap:6px;min-width:0;margin-top:8px;padding:5px 8px;border-radius:8px;
  background:var(--mui-surface);color:var(--mui-muted);
}
.mui-pw-cmd svg{flex:none}
.mui-pw-cmd code{min-width:0;font:12px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-conflicts{margin-top:6px}
.mui-pw-conflicts summary{cursor:pointer;line-height:28px;border-radius:4px}
.mui-pw-conflicts summary:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-pw-micro{font-size:12px;font-weight:var(--mui-weight-medium);letter-spacing:.05em;text-transform:uppercase;color:var(--mui-muted)}
.mui-pw-files{list-style:none;margin:5px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.mui-pw-file{
  display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 7px;border-radius:6px;
  background:var(--mui-amber-soft);color:var(--mui-amber);
  border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font:11.5px/1.4 var(--mui-mono);
}
.mui-pw-file svg{flex:none}
.mui-pw-file span{overflow-wrap:anywhere}
.mui-pw-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.mui-pw-btn{
  height:28px;padding:0 11px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);
  color:var(--mui-text);font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;transition:background var(--mui-dur-fast),opacity var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-pw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-pw-btn:active:not(:disabled){transform:scale(.97)}
.mui-pw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-pw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-pw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}
.mui-pw-btn.danger{color:var(--mui-red)}
.mui-pw-empty{margin:0;padding:22px 15px;text-align:center;color:var(--mui-muted)}

.mui-pw-btn:focus-visible,.mui-pw-switch:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@container mui-pw (max-width:420px){
  .mui-pw-row{flex-direction:column;gap:6px}
  .mui-pw-main{width:100%;gap:3px}
  .mui-pw-meta,.mui-pw-note{overflow-wrap:anywhere}
  .mui-pw-card{padding-inline:10px}
  .mui-pw-actions{flex-wrap:wrap}
}
@media (prefers-reduced-motion: reduce){
  .mui-pw-btn:active:not(:disabled){transform:none}
  .mui-pw-dot{animation:none!important}
}
`;

export type PlanWorkbenchProps =
  ClassicWorkbenchProps | (DraftStepsProps & { mode: "plan" }) | LiveWorkbenchProps;
export function PlanWorkbench(props: PlanWorkbenchProps) {
  if (props.mode === "plan") return <StepCard {...props} />;
  if (props.mode === "live") return <LiveWorkbench key={props.planId} {...props} />;
  return <ClassicWorkbench {...props} />;
}
