// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, ActionNote, actionLabels, held, usePendingAction, type ActionLabels } from "./shared.js";
import { IconArcSpinner, IconCheck } from "./icons";

export interface AgentCheckpoint {
  id: string;
  label: string;
  timeLabel: string;
  detail?: string;
}

export interface AgentCheckpointsLabels extends ActionLabels {
  title?: string;
  hint?: string;
  empty?: string;
  currentTag?: string;
  abandonedTag?: string;
  runningTag?: string;
  rewindHere?: string;
  newBranchLabel?: string;
  justNow?: string;
  newBranchDetail?: (fromLabel: string) => string;
  abandonedListAria?: string;
  activeBranchAria?: string;
}

export interface AgentCheckpointsProps {
  checkpoints?: AgentCheckpoint[];
  title?: string;
  /** 点击「回退到此处」后回调，参数为目标节点 id */
  /** The new branch is shown only after a receipt: return true or a promise, or update `checkpoints`. */
  onRewind?: (checkpointId: string) => unknown;
  labels?: AgentCheckpointsLabels;
}

type NodeStatus = "done" | "current" | "abandoned" | "running";

interface Node extends AgentCheckpoint {
  status: NodeStatus;
}

const DEFAULT_LABELS: Required<AgentCheckpointsLabels> = {
  ...actionLabels,
  title: "Checkpoints",
  hint: "Select a node to rewind and branch like git",
  empty: "No checkpoints yet",
  currentTag: "Current",
  abandonedTag: "Abandoned branch",
  runningTag: "Running",
  rewindHere: "Rewind to here",
  newBranchLabel: "New branch · Retry from here",
  justNow: "Just now",
  newBranchDetail: (fromLabel) => `Restarting from "${fromLabel}" — subsequent steps will regenerate`,
  abandonedListAria: "Abandoned branch",
  activeBranchAria: "New branch",
};

const EMPTY_CHECKPOINTS: AgentCheckpoint[] = [];

// 主轴与分叉轴像素几何（全部采用整数中心 X/Y，避免 DPR 缩放偏移）
const MAIN_X = 10;       // 主轴中心 X（20px 宽轨道正中）
const BRANCH_X = 34;     // 新分支轴中心 X（分叉时轨道宽 44px）
const NODE_Y = 20;       // 节点中心 Y（body margin-top 2 + inner padding-top 8 + label line-height 20/2）
const FORK_R = 12;       // 分叉弧线圆角半径（MAIN_X + 12 = 22 = BRANCH_X - 12）
const FORK_SVG_H = 36;   // 分叉弧线容器高度（止于 NODE_Y + FORK_R + 4）

const toNodes = (list: AgentCheckpoint[]): Node[] =>
  list.map((c, i) => ({ ...c, status: i === list.length - 1 ? "current" : "done" }));

const checkpointsSignature = (list: AgentCheckpoint[]) =>
  JSON.stringify(list.map((c) => [c.id, c.label, c.timeLabel, c.detail]));

export function AgentCheckpoints({
  checkpoints = EMPTY_CHECKPOINTS,
  title: titleProp,
  onRewind,
  labels,
}: AgentCheckpointsProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const idPrefix = useId();
  const shouldReduce = useHydratedReducedMotion();
  const signature = checkpointsSignature(checkpoints);
  const rewinding = usePendingAction({ until: signature });
  const [rewindId, setRewindId] = useState<string>();
  const [nodes, setNodes] = useState<Node[]>(() => toNodes(checkpoints));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [abSpineHeight, setAbSpineHeight] = useState<number | null>(null);
  const branchCount = useRef(0);
  const prevPropSigRef = useRef(checkpointsSignature(checkpoints));
  const triggerRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const branchZoneRef = useRef<HTMLDivElement>(null);
  const lastAbandonedRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const nextSig = checkpointsSignature(checkpoints);
    if (nextSig !== prevPropSigRef.current) {
      prevPropSigRef.current = nextSig;
      setNodes(toNodes(checkpoints));
      setSelectedId(null);
      setAbSpineHeight(null);
    }
  }, [checkpoints]);

  const firstAbandonedIdx = nodes.findIndex((n) => n.status === "abandoned");
  const hasBranch = firstAbandonedIdx > 0;
  const forkIdx = hasBranch ? firstAbandonedIdx - 1 : -1;
  const mainNodes = hasBranch ? nodes.slice(0, forkIdx) : nodes;
  const forkNode = hasBranch ? nodes[forkIdx] : null;
  const abandonedNodes = hasBranch
    ? nodes.slice(firstAbandonedIdx).filter((n) => n.status === "abandoned")
    : [];
  const branchNodes = hasBranch
    ? nodes.slice(firstAbandonedIdx).filter((n) => n.status !== "abandoned")
    : [];

  // 用单一连续虚线脊柱连接分叉点至最后一个已放弃节点中心，杜绝跨行相位断裂与多行漂移
  useLayoutEffect(() => {
    if (!hasBranch) {
      setAbSpineHeight(null);
      return;
    }
    const zoneEl = branchZoneRef.current;
    const lastEl = lastAbandonedRef.current;
    if (!zoneEl || !lastEl) return;

    const measure = () => {
      const zoneTop = zoneEl.getBoundingClientRect().top;
      const lastTop = lastEl.getBoundingClientRect().top;
      setAbSpineHeight(Math.max(0, lastTop - zoneTop));
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(zoneEl);
    ro.observe(lastEl);
    return () => ro.disconnect();
  }, [hasBranch, nodes.length, selectedId]);

  const selectable = (n: Node) => n.status === "done" || n.status === "current";

  const rewind = (id: string) => {
    if (held(rewinding.state)) return;
    setRewindId(id);
    rewinding.run(
      () => onRewind?.(id),
      // A host that already replaced the list has drawn the branch itself.
      () => { if (prevPropSigRef.current === signature) showBranch(id); },
    );
  };

  const showBranch = (id: string) => {
    const idx = nodes.findIndex((n) => n.id === id);
    if (idx < 0 || !selectable(nodes[idx])) return;

    const existingIds = new Set(nodes.map((n) => n.id));
    let branchId = "";
    do {
      branchCount.current += 1;
      branchId = `${idPrefix}-branch-${branchCount.current}`;
    } while (existingIds.has(branchId));

    const branch: Node = {
      id: branchId,
      label: L.newBranchLabel,
      timeLabel: L.justNow,
      detail: L.newBranchDetail(nodes[idx].label),
      status: "running",
    };
    setNodes((prev) => {
      const i = prev.findIndex((n) => n.id === id);
      if (i < 0) return prev;
      return [
        ...prev.slice(0, i).map((n) =>
          n.status === "abandoned" ? n : { ...n, status: "done" as NodeStatus },
        ),
        { ...prev[i], status: "done" },
        ...prev.slice(i + 1).map((n) => ({ ...n, status: "abandoned" as NodeStatus })),
        branch,
      ];
    });
    setSelectedId(null);
    if (!document.activeElement || document.activeElement.closest(".mui-ack-actions")) triggerRefs.current.get(id)?.focus();
  };

  const railWidth = hasBranch ? 44 : 20;

  const renderNodeBody = (n: Node, selected: boolean, actionId: string) => {
    const canSelect = selectable(n);
    return (
      <div className="mui-ack-body">
        {canSelect ? (
          <button
            ref={(el) => { triggerRefs.current.set(n.id, el); }}
            type="button"
            className="mui-ack-trigger"
            aria-expanded={selected}
            aria-controls={selected ? actionId : undefined}
            onClick={() => setSelectedId(selected ? null : n.id)}
          >
            <span className="mui-ack-row">
              <span className="mui-ack-label">{n.label}</span>
              {n.status === "current" && <span className="mui-ack-tag current">{L.currentTag}</span>}
              <span className="mui-ack-time">{n.timeLabel}</span>
            </span>
            {n.detail && <span className="mui-ack-detail">{n.detail}</span>}
          </button>
        ) : (
          <div className="mui-ack-static">
            <div className="mui-ack-row">
              <span className="mui-ack-label">{n.label}</span>
              {n.status === "abandoned" && <span className="mui-ack-tag">{L.abandonedTag}</span>}
              {n.status === "running" && <span className="mui-ack-tag running">{L.runningTag}</span>}
              <span className="mui-ack-time">{n.timeLabel}</span>
            </div>
            {n.detail && <p className="mui-ack-detail">{n.detail}</p>}
          </div>
        )}
        <AnimatePresence initial={false}>
          {selected && (
            <motion.div
              key="actions"
              id={actionId}
              className="mui-ack-actions-wrap"
              initial={shouldReduce ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={shouldReduce ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: shouldReduce ? 0 : 0.2, ease: "easeOut" }}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-ack-actions">
                <button
                  type="button"
                  className="mui-ack-rewind"
                  disabled={!onRewind}
                  {...held(rewinding.state)}
                  onClick={() => rewind(n.id)}
                >
                  {L.rewindHere}
                </button>
                {rewindId === n.id && <ActionNote flush state={rewinding.state} labels={L} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderDot = (status: NodeStatus, centerX: number) => {
    const size = status === "current" ? 20 : 18;
    return (
      <span
        className={`mui-ack-dot status-${status}`}
        style={{ left: centerX - size / 2, top: NODE_Y - size / 2, width: size, height: size }}
        aria-hidden="true"
      >
        {status === "done" && <IconCheck size={10} />}
        {status === "running" && <IconArcSpinner size={18} className="mui-ack-spinner" />}
      </span>
    );
  };

  return (
    <div className="mui-anim mui-ack">
      <ComponentStyles name="AgentCheckpoints" css={css} />
      <div className="mui-ack-head">
        <span className="mui-ack-title">{title}</span>
        <span className="mui-ack-hint">{L.hint}</span>
      </div>
      {nodes.length === 0 ? (
        <div className="mui-ack-empty">{L.empty}</div>
      ) : !hasBranch ? (
        <ol className="mui-ack-list" aria-label={title}>
          {nodes.map((n, i) => {
            const selected = selectedId === n.id && selectable(n);
            const isFirst = i === 0;
            const isLast = i === nodes.length - 1;
            const actionId = `${idPrefix}-action-${n.id}`;
            return (
              <li
                key={n.id}
                className={`mui-ack-node ${n.status} ${selected ? "selected" : ""}`}
                style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
              >
                <span className="mui-ack-rail" style={{ width: railWidth }} aria-hidden="true">
                  {!isFirst && !isLast ? (
                    <span className="mui-ack-spine full" style={{ left: MAIN_X - 1 }} />
                  ) : (
                    <>
                      {!isFirst && (
                        <span className="mui-ack-spine" style={{ left: MAIN_X - 1, top: 0, height: NODE_Y }} />
                      )}
                      {!isLast && (
                        <span className="mui-ack-spine" style={{ left: MAIN_X - 1, top: NODE_Y, bottom: 0 }} />
                      )}
                    </>
                  )}
                  {renderDot(n.status, MAIN_X)}
                </span>
                {renderNodeBody(n, selected, actionId)}
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mui-ack-branched">
          {mainNodes.length > 0 && (
            <ol className="mui-ack-list" aria-label={title}>
              {mainNodes.map((n, i) => {
                const selected = selectedId === n.id && selectable(n);
                const isFirst = i === 0;
                const actionId = `${idPrefix}-action-${n.id}`;
                return (
                  <li
                    key={n.id}
                    className={`mui-ack-node ${n.status} ${selected ? "selected" : ""}`}
                  >
                    <span className="mui-ack-rail" style={{ width: railWidth }} aria-hidden="true">
                      {!isFirst ? (
                        <span className="mui-ack-spine full" style={{ left: MAIN_X - 1 }} />
                      ) : (
                        <span className="mui-ack-spine" style={{ left: MAIN_X - 1, top: NODE_Y, bottom: 0 }} />
                      )}
                      {renderDot(n.status, MAIN_X)}
                    </span>
                    {renderNodeBody(n, selected, actionId)}
                  </li>
                );
              })}
            </ol>
          )}

          {/* 分叉区：包裹分叉点 + 所有已放弃节点，连续绘制虚线已放弃脊柱与蓝色活跃分支线 */}
          <div className="mui-ack-branch-zone" ref={branchZoneRef}>
            <span
              className="mui-ack-ab-spine"
              style={{
                left: MAIN_X - 1,
                top: NODE_Y,
                height: abSpineHeight !== null ? abSpineHeight : `calc(100% - ${NODE_Y + 24}px)`,
              }}
              aria-hidden="true"
            />
            {branchNodes.length > 0 && (
              <span
                className="mui-ack-branch-stem"
                style={{ left: BRANCH_X - 1, top: FORK_SVG_H, bottom: 0 }}
                aria-hidden="true"
              />
            )}

            {forkNode && (() => {
              const selected = selectedId === forkNode.id && selectable(forkNode);
              const actionId = `${idPrefix}-action-${forkNode.id}`;
              return (
                <div className={`mui-ack-node fork ${forkNode.status} ${selected ? "selected" : ""}`}>
                  <span className="mui-ack-rail" style={{ width: railWidth }} aria-hidden="true">
                    {forkIdx > 0 && (
                      <span className="mui-ack-spine" style={{ left: MAIN_X - 1, top: 0, height: NODE_Y }} />
                    )}
                    {branchNodes.length > 0 && (
                      <svg
                        className="mui-ack-fork-svg"
                        width={railWidth}
                        height={FORK_SVG_H}
                        viewBox={`0 0 ${railWidth} ${FORK_SVG_H}`}
                        aria-hidden="true"
                      >
                        <motion.path
                          key={`fork-${branchNodes[0].id}`}
                          d={`M ${MAIN_X} ${NODE_Y} L ${BRANCH_X - FORK_R} ${NODE_Y} A ${FORK_R} ${FORK_R} 0 0 1 ${BRANCH_X} ${NODE_Y + FORK_R} L ${BRANCH_X} ${FORK_SVG_H}`}
                          stroke="var(--mui-blue)"
                          strokeWidth="2"
                          strokeLinecap="butt"
                          fill="none"
                          initial={shouldReduce ? { pathLength: 1 } : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: shouldReduce ? 0 : 0.28, ease: "easeOut" }}
                        />
                      </svg>
                    )}
                    {renderDot(forkNode.status, MAIN_X)}
                  </span>
                  {renderNodeBody(forkNode, selected, actionId)}
                </div>
              );
            })()}

            <ol className="mui-ack-list mui-ack-ab-list" aria-label={L.abandonedListAria}>
              {abandonedNodes.map((n, i) => {
                const isLastAb = i === abandonedNodes.length - 1;
                const actionId = `${idPrefix}-action-${n.id}`;
                return (
                  <li
                    key={n.id}
                    ref={isLastAb ? lastAbandonedRef : undefined}
                    className={`mui-ack-node ${n.status}`}
                  >
                    <span className="mui-ack-rail" style={{ width: railWidth }} aria-hidden="true">
                      {renderDot(n.status, MAIN_X)}
                    </span>
                    {renderNodeBody(n, false, actionId)}
                  </li>
                );
              })}
            </ol>
          </div>

          {branchNodes.length > 0 && (
            <ol className="mui-ack-list mui-ack-active-list" aria-label={L.activeBranchAria}>
              {branchNodes.map((n, i) => {
                const isLastBr = i === branchNodes.length - 1;
                const actionId = `${idPrefix}-action-${n.id}`;
                return (
                  <li
                    key={n.id}
                    className={`mui-ack-node ${n.status}`}
                  >
                    <span className="mui-ack-rail" style={{ width: railWidth }} aria-hidden="true">
                      {isLastBr ? (
                        <span className="mui-ack-branch-stem" style={{ left: BRANCH_X - 1, top: 0, height: NODE_Y }} />
                      ) : (
                        <span className="mui-ack-branch-stem full" style={{ left: BRANCH_X - 1 }} />
                      )}
                      {renderDot(n.status, BRANCH_X)}
                    </span>
                    <motion.div
                      className="mui-ack-branch-body-anim"
                      initial={shouldReduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: shouldReduce ? 0 : 0.24, ease: "easeOut" }}
                    >
                      {renderNodeBody(n, false, actionId)}
                    </motion.div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

const css = `
.mui-ack,.mui-ack *{box-sizing:border-box}
.mui-ack{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ack-in .25s var(--mui-ease-out) both}
@keyframes mui-ack-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.mui-ack-head{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;margin-bottom:10px}
.mui-ack-title{font-weight:var(--mui-weight-strong)}
.mui-ack-hint{font-size:12px;color:var(--mui-faint)}
.mui-ack-empty{padding:12px 0;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-ack-list{list-style:none;margin:0;padding:0}
.mui-ack-branch-zone{position:relative}
.mui-ack-node{position:relative;display:flex;gap:12px;min-height:40px}
.mui-ack-node>.mui-ack-body{animation:mui-ack-in var(--mui-dur-base) var(--mui-ease-out) both}
.mui-ack-branch-zone .mui-ack-node>.mui-ack-body{animation:none}
.mui-ack-rail{position:relative;flex:none}
.mui-ack-spine{position:absolute;width:2px;background:var(--mui-rail)}
.mui-ack-spine.full{top:0;bottom:0}
.mui-ack-ab-spine{position:absolute;z-index:0;width:2px;background:repeating-linear-gradient(180deg,var(--mui-border-strong) 0 4px,transparent 4px 8px);pointer-events:none}
.mui-ack-branch-stem{position:absolute;z-index:1;width:2px;background:var(--mui-blue);pointer-events:none}
.mui-ack-branch-stem.full{top:0;bottom:0}
.mui-ack-fork-svg{position:absolute;left:0;top:0;z-index:1;display:block;pointer-events:none;overflow:visible}
.mui-ack-dot{position:absolute;z-index:2;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:var(--mui-blue);color:var(--mui-primary-text);transition:background var(--mui-dur-base) var(--mui-ease-out),opacity .25s var(--mui-ease-out)}
.mui-ack-dot.status-current{background:var(--mui-bg);border:3px solid var(--mui-blue);animation:mui-ack-pulse 1.8s var(--mui-ease-out) infinite}
@keyframes mui-ack-pulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--mui-blue) 40%,transparent)}70%{box-shadow:0 0 0 8px transparent}100%{box-shadow:0 0 0 0 transparent}}
.mui-ack-dot.status-abandoned{background:var(--mui-bg);border:2px dashed var(--mui-border-strong);color:transparent;opacity:.65}
.mui-ack-dot.status-running{background:var(--mui-bg)}
.mui-ack-spinner{animation:mui-ack-spin .8s linear infinite}
@keyframes mui-ack-spin{to{transform:rotate(360deg)}}
.mui-ack-branch-body-anim{flex:1;min-width:0}
.mui-ack-body{flex:1;min-width:0;margin:2px 0;border-radius:10px;transition:background var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-slow) var(--mui-ease-out)}
.mui-ack-node.abandoned .mui-ack-body{opacity:.48}
.mui-ack-node.done .mui-ack-body:hover,.mui-ack-node.current .mui-ack-body:hover{background:var(--mui-surface-2)}
.mui-ack-node.selected .mui-ack-body{background:var(--mui-blue-soft)}
.mui-ack-trigger{display:block;width:100%;padding:8px 10px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.mui-ack-trigger:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-ack-static{display:block;padding:8px 10px}
.mui-ack-row{display:flex;align-items:center;gap:8px;min-height:20px}
.mui-ack-label{min-width:0;font-size:14px;line-height:20px;font-weight:var(--mui-weight-strong);overflow-wrap:anywhere}
.mui-ack-node.abandoned .mui-ack-label{text-decoration:line-through;text-decoration-color:var(--mui-faint)}
.mui-ack-tag{flex:none;padding:0 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11px;font-weight:var(--mui-weight-strong);white-space:nowrap}
.mui-ack-tag.current,.mui-ack-tag.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ack-time{margin-left:auto;flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ack-detail{display:block;margin:2px 0 0;font-size:13px;color:var(--mui-muted);line-height:1.55;overflow-wrap:anywhere}
.mui-ack-actions{padding:2px 10px 8px}
.mui-ack-rewind{height:30px;padding:0 14px;border:0;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:var(--mui-weight-strong);transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ack-rewind:hover{opacity:.85}
.mui-ack-rewind:active{transform:scale(.97)}
.mui-ack-rewind:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-ack,.mui-ack-node>.mui-ack-body{animation:none!important}
  .mui-ack-dot.status-current{animation:none!important}
}
`;
