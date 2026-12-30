// @dependency motion (motion/react)
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion } from "./shared";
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

export interface PlanWorkbenchLabels {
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

export interface PlanWorkbenchProps {
  items: WorkItem[];
  onVerify?: (id: string) => void;
  onReview?: (id: string) => void;
  onMerge?: (id: string) => void;
  onDiscard?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** When true, queued items are not dispatched */
  dispatchPaused?: boolean;
  onToggleDispatch?: (paused: boolean) => void;
  labels?: PlanWorkbenchLabels;
}

const DEFAULT_LABELS: Required<PlanWorkbenchLabels> = {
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

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const HEAD_MID = 22; // y offset of the connector anchor inside a card (integer)
const LANE_GAP = 8;
const LANE_PAD = 12;

interface Edge {
  key: string;
  d: string;
  met: boolean;
  ty: number;
  gw: number;
}

export function PlanWorkbench({
  items,
  onVerify,
  onReview,
  onMerge,
  onDiscard,
  onRetry,
  dispatchPaused = false,
  onToggleDispatch,
  labels,
}: PlanWorkbenchProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const listRef = useRef<HTMLUListElement | null>(null);
  const rowRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const [edges, setEdges] = useState<Edge[]>([]);
  const [gutter, setGutter] = useState(0);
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

  // Dependency sources each get their own lane in the left gutter
  const lanes = useMemo(() => {
    const out = new Map<string, number>();
    for (const it of items) {
      for (const dep of new Set(it.dependsOn)) {
        if (byId.has(dep) && !out.has(dep)) out.set(dep, out.size);
      }
    }
    return out;
  }, [items, byId]);

  const gw = lanes.size ? LANE_PAD + Math.min(lanes.size, 6) * LANE_GAP + 6 : 0;

  // Measure cards and compute integer-pixel connector paths
  const measure = () => {
    if (!listRef.current) return;
    const next: Edge[] = [];
    for (const it of items) {
      const tEl = rowRefs.current.get(it.id);
      if (!tEl) continue;
      for (const dep of new Set(it.dependsOn)) {
        const sEl = rowRefs.current.get(dep);
        const src = byId.get(dep);
        if (!sEl || !src) continue;
        const lx = LANE_PAD + Math.min(lanes.get(dep) ?? 0, 5) * LANE_GAP;
        const sy = Math.round(sEl.offsetTop) + HEAD_MID;
        const ty = Math.round(tEl.offsetTop) + HEAD_MID;
        next.push({
          key: JSON.stringify([dep, it.id]),
          d: `M${gw} ${sy}H${lx}V${ty}H${gw - 4}`,
          met: src.status === "merged",
          ty,
          gw,
        });
      }
    }
    setEdges((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    setGutter(gw);
  };

  useLayoutEffect(measure);

  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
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

  const act = (label: string, it: WorkItem, kind: string, handler: ((id: string) => void) | undefined, disabled = false) =>
    handler ? (
      <button
        key={kind}
        type="button"
        className={`mui-pw-btn${kind === "merge" || kind === "retry" ? " primary" : ""}${kind === "discard" ? " danger" : ""}`}
        disabled={disabled}
        aria-label={L.actionAria(label, it.title)}
        onClick={() => handler(it.id)}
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
                onClick={() => onToggleDispatch(!dispatchPaused)}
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
          <ul className="mui-pw-list" ref={listRef} style={{ paddingLeft: gutter || 15 }}>
            {gutter > 0 && (
              <svg className="mui-pw-lines" width={gutter} height="100%" aria-hidden="true" focusable="false">
                {edges.map((e) => (
                  <g key={e.key} className={e.met ? "met" : "pending"}>
                    <path d={e.d} />
                    <rect x={e.gw - 5} y={e.ty - 2} width={4} height={4} />
                  </g>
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
                      <div className="mui-pw-conflicts">
                        <span className="mui-pw-micro">{L.conflictsHeading(it.conflictFiles.length)}</span>
                        <ul className="mui-pw-files">
                          {it.conflictFiles.map((f) => (
                            <li key={f} className="mui-pw-file" aria-label={L.conflictFileAria(f)}>
                              <IconFile size={11} />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {actions.length > 0 && <div className="mui-pw-actions">{actions}</div>}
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
.mui-pw,.mui-pw *{box-sizing:border-box}
.mui-pw{
  container:mui-pw / inline-size;
  --mui-pw-amber-text:var(--mui-amber);
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-pw{--mui-pw-amber-text:var(--mui-amber)}
.mui-pw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-pw-head{padding:12px 15px;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-pw-head-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mui-pw-title{font-weight:600}
.mui-pw-count{font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-pw-switch{
  margin-left:auto;display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 4px 0 2px;
  border:0;background:transparent;color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;border-radius:8px;
}
.mui-pw-track{width:30px;height:18px;border-radius:99px;background:var(--mui-border-strong);padding:2px;display:inline-flex;transition:background .15s}
.mui-pw-thumb{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:var(--mui-shadow-sm);transition:transform .18s cubic-bezier(.22,1,.36,1)}
.mui-pw-switch.on .mui-pw-track{background:var(--mui-amber)}
.mui-pw-switch.on .mui-pw-thumb{transform:translateX(12px)}
.mui-pw-bar{margin-top:10px;height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-pw-fill{display:block;width:100%;height:100%;border-radius:99px;background:var(--mui-green);transform-origin:left center}
.mui-pw-chips{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:8px;min-height:0}
.mui-pw-chips:empty{display:none}
.mui-pw-mini{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mui-muted);font-weight:500}
.mui-pw-paused{margin:8px 0 0;padding:6px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);font-size:12px;font-weight:500;overflow:hidden}

.mui-pw-dot{width:6px;height:6px;border-radius:50%;display:inline-block;background:var(--mui-faint);flex:none}
.running .mui-pw-dot{background:var(--mui-blue);animation:mui-pw-pulse 1.4s ease-in-out infinite}
.verifying .mui-pw-dot{background:var(--mui-purple);animation:mui-pw-pulse 1.4s ease-in-out infinite}
.review .mui-pw-dot{background:var(--mui-amber)}
.merged .mui-pw-dot{background:var(--mui-green)}
.failed .mui-pw-dot{background:var(--mui-red)}
@keyframes mui-pw-pulse{0%,100%{opacity:1}50%{opacity:.35}}

.mui-pw-list{position:relative;list-style:none;margin:0;padding:14px 15px 14px 15px;display:flex;flex-direction:column;gap:10px}
.mui-pw-lines{position:absolute;left:0;top:0;height:100%;overflow:visible;pointer-events:none;shape-rendering:crispEdges}
.mui-pw-lines path{fill:none;stroke-width:2}
.mui-pw-lines g.pending path{stroke:var(--mui-border-strong)}
.mui-pw-lines g.pending rect{fill:var(--mui-border-strong)}
.mui-pw-lines g.met path{stroke:var(--mui-green)}
.mui-pw-lines g.met rect{fill:var(--mui-green)}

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
.mui-pw-name{font-weight:600;overflow-wrap:anywhere}
.mui-pw-dep svg{vertical-align:-1px;margin-right:3px}
.mui-pw-meta{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--mui-muted)}
.mui-pw-exec{font-family:var(--mui-mono);font-size:11.5px}
.mui-pw-pill{
  flex:none;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px;border-radius:99px;
  font-size:11px;font-weight:600;background:var(--mui-surface-2);color:var(--mui-muted);
}
.mui-pw-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pw-pill.verifying{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pw-pill.review{background:var(--mui-amber-soft);color:var(--mui-pw-amber-text)}
.mui-pw-pill.merged{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pw-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-pw-note{margin:6px 0 0;font-size:12px;color:var(--mui-muted)}
.mui-pw-cmd{
  display:flex;align-items:center;gap:6px;margin-top:8px;padding:5px 8px;border-radius:8px;
  background:var(--mui-surface);color:var(--mui-muted);
}
.mui-pw-cmd code{font:12px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-conflicts{margin-top:8px}
.mui-pw-micro{font-size:10.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--mui-muted)}
.mui-pw-files{list-style:none;margin:5px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.mui-pw-file{
  display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:2px 7px;border-radius:6px;
  background:var(--mui-amber-soft);color:var(--mui-pw-amber-text);
  border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font:11.5px/1.4 var(--mui-mono);
}
.mui-pw-file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-pw-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.mui-pw-btn{
  height:28px;padding:0 11px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);
  color:var(--mui-text);font:600 12px/1 var(--mui-font);cursor:pointer;transition:background .15s,opacity .15s,transform .1s;
}
.mui-pw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-pw-btn:active:not(:disabled){transform:scale(.97)}
.mui-pw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-pw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-pw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}
.mui-pw-btn.danger{color:var(--mui-red)}
.mui-pw-empty{margin:0;padding:22px 15px;text-align:center;color:var(--mui-muted)}

.mui-pw-btn:focus-visible,.mui-pw-switch:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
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
