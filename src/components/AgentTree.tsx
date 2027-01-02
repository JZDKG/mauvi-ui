// @dependency motion (motion/react)
import { useId, useMemo, useRef, useState, useLayoutEffect, type ReactNode } from "react";
import { ComponentStyles, resolveLabels, usePendingAction, useHydratedReducedMotion } from "./shared";
import { IconChevronDown } from "./icons";
import { AnimatePresence, motion } from "motion/react";
import { AgentStyles, AgentMark as Mark, Inspector, useAgentTime, useChoice, useMeasuredWidth } from "./agent-ui";

export type AgentNodeStatus = "running" | "done" | "failed" | "waiting" | "idle";
export interface AgentNode {
  id: string;
  name: string;
  status: AgentNodeStatus;
  /** 当前动作，灰字截断 */
  action?: string;
  elapsedLabel?: string;
  /** 自身成本（美元），不含子级 */
  cost?: number;
  children?: AgentNode[];
}

export interface AgentTreeLabels {
  statusRunning?: string;
  statusDone?: string;
  statusFailed?: string;
  statusWaiting?: string;
  statusIdle?: string;
  subtotalCost?: (formattedCost: string) => string;
  toggleChildrenAria?: (agentName: string) => string;
  collapsedCount?: (count: number) => string;
  totalCost?: (formattedCost: string) => string;
}

export interface OutlineTreeProps {
  root: AgentNode;
  onToggle?: (id: string, collapsed: boolean) => void;
  labels?: AgentTreeLabels;
}

const DEFAULT_LABELS: Required<AgentTreeLabels> = {
  statusRunning: "Running",
  statusDone: "Done",
  statusFailed: "Failed",
  statusWaiting: "Waiting",
  statusIdle: "Idle",
  subtotalCost: (formattedCost) => `Subtotal ${formattedCost}`,
  toggleChildrenAria: (agentName) => `${agentName} sub-agents`,
  collapsedCount: (count) => `${count} ${count === 1 ? "sub-agent" : "sub-agents"}`,
  totalCost: (formattedCost) => `Total ${formattedCost}`,
};

const STATUS_KEYS: AgentNodeStatus[] = ["running", "done", "failed", "waiting", "idle"];

function safeCost(n?: number): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}
function fmtCost(n: number): string {
  const safe = safeCost(n);
  return `$${safe.toFixed(safe > 0 && safe < 0.1 ? 4 : 2)}`;
}

interface TreeMeta {
  order: Map<string, number>;
  totals: Map<string, number>;
  descStats: Map<string, { s: AgentNodeStatus; n: number }[]>;
}

/** 预计算先序顺序、子树成本汇总与后代状态统计（按路径防环，兼容共享引用） */
function analyzeTree(root: AgentNode): TreeMeta {
  const order = new Map<string, number>();
  const totals = new Map<string, number>();
  const descStats = new Map<string, { s: AgentNodeStatus; n: number }[]>();
  const statusKeys = STATUS_KEYS;
  let idx = 0;

  const walk = (
    node: AgentNode,
    ancestors: Set<AgentNode>,
  ): { total: number; counts: Record<AgentNodeStatus, number> } => {
    const counts: Record<AgentNodeStatus, number> = {
      running: 0,
      done: 0,
      failed: 0,
      waiting: 0,
      idle: 0,
    };
    if (ancestors.has(node)) return { total: 0, counts };
    if (!order.has(node.id)) order.set(node.id, idx++);

    const nextAnc = new Set(ancestors);
    nextAnc.add(node);

    let total = safeCost(node.cost);
    const children = node.children ?? [];
    for (const child of children) {
      if (nextAnc.has(child)) continue;
      const res = walk(child, nextAnc);
      counts[child.status] += 1;
      for (const s of statusKeys) counts[s] += res.counts[s];
      total += res.total;
    }

    const rounded = Number(total.toFixed(6));
    totals.set(node.id, rounded);
    descStats.set(
      node.id,
      statusKeys.map((s) => ({ s, n: counts[s] })).filter((x) => x.n > 0),
    );
    return { total: rounded, counts };
  };

  walk(root, new Set());
  return { order, totals, descStats };
}

interface NodeViewProps {
  node: AgentNode;
  meta: TreeMeta;
  collapsed: Set<string>;
  onToggle: (id: string) => void;
  idPrefix: string;
  ancestors: Set<AgentNode>;
  L: Required<AgentTreeLabels>;
  statusLabels: Record<AgentNodeStatus, string>;
  isChild?: boolean;
  isLast?: boolean;
}

function NodeView({
  node,
  meta,
  collapsed,
  onToggle,
  idPrefix,
  ancestors,
  L,
  statusLabels,
  isChild,
  isLast,
}: NodeViewProps) {
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const nextAncestors = new Set(ancestors);
  nextAncestors.add(node);
  const children = (node.children ?? []).filter((child) => !nextAncestors.has(child));
  const hasChildren = children.length > 0;
  const isCollapsed = collapsed.has(node.id);
  const total = meta.totals.get(node.id) ?? safeCost(node.cost);
  const stats = meta.descStats.get(node.id) ?? [];
  const panelId = `${idPrefix}-${node.id}`;

  const expandFromSummary = () => {
    onToggle(node.id);
    // 摘要行将折叠隐藏，把焦点还给折叠切换按钮避免丢失到 body
    toggleBtnRef.current?.focus();
  };

  return (
    <div className={`mui-at-node ${isChild ? "is-child" : ""} ${isLast ? "is-last" : ""}`}>
      {/* 包裹卡片独立定位，确保连接线肘弯始终精确锚定卡片自身高度的 50% */}
      <div className="mui-at-card-slot">
        <div
          className="mui-at-card"
          style={{ animationDelay: `${Math.min(meta.order.get(node.id) ?? 0, 12) * 40}ms` }}
        >
          <span className={`mui-at-dot status-${node.status}`} role="img" aria-label={statusLabels[node.status]} />
          <span className="mui-at-main">
            <span className="mui-at-name">{node.name}</span>
            {node.action && <span className="mui-at-action">{node.action}</span>}
          </span>
          <span className="mui-at-meta">
            <span className="mui-at-meta-top">
              {node.elapsedLabel && <span className="mui-at-elapsed">{node.elapsedLabel}</span>}
              {node.cost !== undefined && <span className="mui-at-cost">{fmtCost(node.cost)}</span>}
            </span>
            {hasChildren && total > 0 && <span className="mui-at-subcost">{L.subtotalCost(fmtCost(total))}</span>}
          </span>
          {hasChildren && (
            <button
              ref={toggleBtnRef}
              type="button"
              className="mui-at-toggle"
              aria-expanded={!isCollapsed}
              aria-controls={panelId}
              aria-label={L.toggleChildrenAria(node.name)}
              onClick={() => onToggle(node.id)}
            >
              <IconChevronDown size={15} className={isCollapsed ? "" : "open"} />
            </button>
          )}
        </div>
      </div>

      {hasChildren && (
        <>
          <div id={panelId} className={`mui-at-fold ${isCollapsed ? "closed" : ""}`} inert={isCollapsed}>
            <div className="mui-at-fold-inner">
              <div className="mui-at-children">
                {children.map((child, i) => (
                  <NodeView
                    key={child.id}
                    node={child}
                    meta={meta}
                    collapsed={collapsed}
                    onToggle={onToggle}
                    idPrefix={idPrefix}
                    ancestors={nextAncestors}
                    L={L}
                    statusLabels={statusLabels}
                    isChild
                    isLast={i === children.length - 1}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className={`mui-at-summary-fold ${isCollapsed ? "open" : ""}`} inert={!isCollapsed}>
            <div className="mui-at-summary-fold-inner">
              <div className="mui-at-children">
                <div className="mui-at-node is-child is-last">
                  <div className="mui-at-card-slot">
                    <button type="button" className="mui-at-summary" onClick={expandFromSummary}>
                      {L.collapsedCount(stats.reduce((count, stat) => count + stat.n, 0))}
                      {stats.map(({ s, n }) => (
                        <span key={s} className="mui-at-summary-stat">
                          <i className={`mui-at-dot small status-${s}`} aria-hidden="true" />
                          {statusLabels[s]} {n}
                        </span>
                      ))}
                      {total > 0 && <span className="mui-at-summary-cost">{L.totalCost(fmtCost(total))}</span>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function OutlineTree({ root, onToggle, labels }: OutlineTreeProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const statusLabels = useMemo<Record<AgentNodeStatus, string>>(
    () => ({
      running: L.statusRunning,
      done: L.statusDone,
      failed: L.statusFailed,
      waiting: L.statusWaiting,
      idle: L.statusIdle,
    }),
    [L],
  );
  const idPrefix = useId();
  const [collapsed, setCollapsed] = useState(() => new Set<string>());
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;

  const meta = useMemo(() => analyzeTree(root), [root]);

  const toggle = (id: string) => {
    const updated = new Set(collapsedRef.current);
    const next = !updated.has(id);
    if (next) updated.add(id);
    else updated.delete(id);
    collapsedRef.current = updated;
    setCollapsed(updated);
    onToggle?.(id, next);
  };

  return (
    <div className="mui-anim mui-at">
      <ComponentStyles name="AgentTree" css={css} />
      <NodeView
        node={root}
        meta={meta}
        collapsed={collapsed}
        onToggle={toggle}
        idPrefix={idPrefix}
        ancestors={new Set()}
        L={L}
        statusLabels={statusLabels}
      />
    </div>
  );
}

const css = `
.mui-at,.mui-at *{box-sizing:border-box}
.mui-at{container:mui-at / inline-size;--mui-at-line:var(--mui-border-strong);font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-at-node{position:relative}
/*
  精确整数连接线几何：
  - 父卡片 border(1px) + padding-left(14px) + 状态点(8px/2) = 19.00px（中心 X）
  - 子容器 margin-left: 32px，主干宽 2px，left: -14px → 父级坐标 18..20px，中心严格等于 19.00px
  - 横枝 width: 14px → 右端严格贴合子卡片外左边框 (32.00px)，任意嵌套层级零偏移、零缝隙
*/
.mui-at-children{margin-left:32px}
.mui-at-node.is-child{padding-top:8px}
.mui-at-card-slot{position:relative}
/* 非末子级：单条无断口竖直主干贯通整行与所有后代 */
.mui-at-node.is-child:not(.is-last)::after{content:"";position:absolute;left:-14px;top:0;bottom:0;width:2px;background:var(--mui-at-line);pointer-events:none}
/* 非末子级肘弯：自 calc(50% - 10px) 切线分出，避免与主干竖线叠画双线或产生缺口 */
.mui-at-node.is-child:not(.is-last)>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:calc(50% - 10px);width:14px;height:11px;border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 末子级（含折叠摘要行）：单条连续圆角 L 形肘弯直达卡片高度 50%，下方绝不过冲 */
.mui-at-node.is-child.is-last>.mui-at-card-slot::before{content:"";position:absolute;left:-14px;top:-8px;width:14px;height:calc(50% + 9px);border-left:2px solid var(--mui-at-line);border-bottom:2px solid var(--mui-at-line);border-bottom-left-radius:10px;pointer-events:none}
/* 卡片仅淡入避免入场时边框与连接线分离 */
.mui-at-card{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-at-in .26s ease-out both;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-at:has(.mui-at-toggle) .mui-at-card{display:grid;grid-template-columns:8px minmax(0,1fr) auto 26px}
@container mui-at (max-width:420px){
  .mui-at:has(.mui-at-toggle) .mui-at-card{grid-template-columns:8px minmax(0,1fr) 26px;row-gap:3px}
  .mui-at-meta{grid-row:2;grid-column:2/-1}
  .mui-at-toggle{grid-row:1;grid-column:3}
}
.mui-at-card:hover{border-color:var(--mui-border-strong)}
@keyframes mui-at-in{from{opacity:0}to{opacity:1}}
.mui-at-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--mui-faint)}
.mui-at-dot.small{width:6px;height:6px}
.mui-at-dot.status-running{background:var(--mui-blue);animation:mui-at-breath 1.6s ease-in-out infinite}
.mui-at-dot.status-done{background:var(--mui-green)}
.mui-at-dot.status-failed{background:var(--mui-red)}
.mui-at-dot.status-waiting{background:var(--mui-amber)}
@keyframes mui-at-breath{0%,100%{box-shadow:0 0 0 0 var(--mui-blue-soft);opacity:1}50%{box-shadow:0 0 0 5px var(--mui-blue-soft);opacity:.75}}
.mui-at-main{display:flex;align-items:baseline;gap:9px;flex:1;min-width:0;overflow:hidden}
.mui-at-name{flex:0 1 auto;min-width:0;max-width:100%;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-at-action{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-at-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.mui-at-meta-top{display:flex;gap:10px;font-family:var(--mui-mono);font-size:12.5px;font-variant-numeric:tabular-nums}
.mui-at-elapsed{color:var(--mui-muted)}
.mui-at-cost{font-weight:var(--mui-weight-medium)}
.mui-at-subcost{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:focus-visible,.mui-at-summary:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-at-toggle:active{transform:scale(.97)}
.mui-at-toggle svg{transition:transform var(--mui-dur-base) var(--mui-ease-out);transform:rotate(-90deg)}
.mui-at-toggle svg.open{transform:none}
.mui-at-fold{display:grid;grid-template-rows:1fr;opacity:1;transition:grid-template-rows .26s var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-at-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-slow) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-summary-fold.open{grid-template-rows:1fr;opacity:1}
.mui-at-summary-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;width:fit-content;max-width:100%;padding:8px 13px;border:1px dashed var(--mui-border-strong);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-summary:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-summary:active{transform:scale(.97)}
.mui-at-summary-stat{display:inline-flex;align-items:center;gap:5px}
.mui-at-summary-cost{font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion: reduce){
  .mui-at-card,.mui-at-dot.status-running{animation:none!important}
  .mui-at-fold,.mui-at-summary-fold,.mui-at-toggle svg{transition:none!important}
}
`;

export interface TreeAgent {
  id: string;
  name: string;
  task: string;
  model?: string;
  avatar?: ReactNode;
  tools?: ReactNode[];
  status: "queued" | "running" | "waiting" | "done" | "failed" | "stopped";
  ask?: string;
  error?: string;
  cost?: number;
  started?: number;
  ended?: number;
  children?: TreeAgent[];
}
export type TreeResolution = "approve" | "reject" | "retry" | "dismiss";
export interface BranchTreeProps {
  root: TreeAgent;
  now?: number;
  title?: string;
  locale?: "zh" | "en";
  className?: string;
  formatCost?: (cost: number) => string;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  onResolve?: (node: TreeAgent, action: TreeResolution) => unknown;
  onSelect?: (node: TreeAgent) => void;
}
export type AgentTreeProps = OutlineTreeProps | BranchTreeProps;
export function AgentTree(p: AgentTreeProps) {
  return "task" in p.root ? (
    <BranchTree {...(p as BranchTreeProps)} />
  ) : (
    <OutlineTree {...(p as OutlineTreeProps)} />
  );
}

function Decision({
  anchor,
  node,
  close,
  resolve,
  zh,
}: {
  anchor: Element;
  node: TreeAgent;
  close: () => void;
  resolve: BranchTreeProps["onResolve"];
  zh: boolean;
}) {
  const action = usePendingAction(),
    waiting = node.status === "waiting";
  const perform = (result: TreeResolution) => action.run(() => resolve?.(node, result), close);
  return (
    <Inspector anchor={anchor} label={node.name} close={close} closeLabel={zh ? "关闭" : "Close"}>
      <div className="bt-decision">
        <div className="mu-head">
          <span className={waiting ? "bt-warning" : "bt-alert"}>
            <Mark size={12} name={waiting ? "clock" : "triangle-alert"} />
          </span>
          <strong>{node.name}</strong>
          <span className="mu-small mu-elide">{node.task}</span>
        </div>
        <div className="bt-explain">{waiting ? node.ask : node.error}</div>
        {action.failed && (
          <div role="alert" className="mu-danger">
            {zh ? "操作失败，请重试" : "Action failed. Try again."}
          </div>
        )}
        {resolve && (
          <div className="mu-actions">
            <button type="button" disabled={action.busy} onClick={() => perform(waiting ? "reject" : "dismiss")}>
              {waiting ? (zh ? "拒绝" : "Reject") : zh ? "忽略" : "Dismiss"}
            </button>
            <button
              data-primary
              type="button"
              disabled={action.busy}
              onClick={() => perform(waiting ? "approve" : "retry")}
            >
              {waiting ? (zh ? "批准" : "Approve") : zh ? "重试" : "Retry"}
            </button>
          </div>
        )}
      </div>
    </Inspector>
  );
}
function BranchTree(p: BranchTreeProps) {
  const zh = p.locale === "zh";
  const [fold, setFold] = useChoice(p.collapsed, p.defaultCollapsed ?? [], p.onCollapsedChange);
  const [selection, select] = useState<{ id: string; anchor: Element; status: string } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const size = useMeasuredWidth(board);
  const cards = useRef(new Map<string, HTMLDivElement>());
  const reduced = useHydratedReducedMotion();
  const states = zh
    ? { running: "运行中", done: "完成", failed: "失败", waiting: "待审批", queued: "排队中", stopped: "已停止" }
    : {
        running: "Running",
        done: "Done",
        failed: "Failed",
        waiting: "Needs you",
        queued: "Queued",
        stopped: "Stopped",
      };
  const money = p.formatCost ?? ((cost: number) => (cost > 0 && cost < 0.01 ? "<$0.01" : "$" + cost.toFixed(2)));
  type Branch = {
    node: TreeAgent;
    cost: number;
    running: boolean;
    children: Branch[];
    depth: number;
    parent?: string;
  };
  const all = new Map<string, Branch>(),
    visible: Branch[] = [];
  let maxDepth = 0;
  function visit(node: TreeAgent, depth: number, show: boolean, parent?: string): Branch {
    const item: Branch = {
      node,
      cost: safeCost(node.cost),
      running: node.status === "running",
      children: [],
      depth,
      parent,
    };
    all.set(node.id, item);
    if (show) {
      visible.push(item);
      maxDepth = Math.max(maxDepth, depth);
    }
    for (const child of node.children ?? []) {
      if (all.has(child.id)) continue;
      const sub = visit(child, depth + 1, show && !fold.includes(node.id), node.id);
      item.cost += sub.cost;
      item.running ||= sub.running;
      item.children.push(sub);
    }
    return item;
  }
  const root = visit(p.root, 0, true);
  const clock = useAgentTime(p.now, root.running, 1000);
  const waiting = [...all.values()].filter((b) => b.node.status === "waiting"),
    failed = [...all.values()].filter((b) => b.node.status === "failed");
  const count = [...all.values()].filter((b) => b.node.status === "running").length;
  const columns = root.children.length;
  const wide = size >= 560 && columns > 0 && size / columns >= 173;
  const indent = Math.min(32, Math.max(8, (size - 212) / Math.max(maxDepth, 1)));
  const nested = Math.max(0, maxDepth - 1);
  const width = wide
    ? Math.min(216, (size - 8 * (columns - 1)) / columns - indent * nested)
    : Math.min(columns ? 310 : 216, size - indent * maxDepth);
  const layoutKey = JSON.stringify([size, wide, visible.map((b) => [b.node.id, b.parent])]);
  // Read the animated card positions while layout transitions are active.
  useLayoutEffect(() => {
    const el = board.current!;
    let frame = 0;
    const dots = new Map(
      [...el.querySelectorAll<SVGCircleElement>("circle[data-fork]")].map((dot) => [dot.dataset.fork!, dot]),
    );
    const draw = () => {
      const base = el.getBoundingClientRect(),
        scale = el.offsetWidth ? base.width / el.offsetWidth : 1;
      if (!scale) return;
      for (const line of el.querySelectorAll<SVGPathElement>("path[data-from]")) {
        const a = cards.current.get(line.dataset.from!)?.getBoundingClientRect(),
          b = cards.current.get(line.dataset.to!)?.getBoundingClientRect();
        if (!a || !b) continue;
        const across = line.dataset.across === "true";
        const x =
            (a.left - base.left + (across ? a.width / 2 : Math.min(21 * scale, (b.left - a.left) * 0.65625))) /
            scale,
          y = (a.bottom - base.top) / scale;
        const end = (b.left - base.left + (across ? b.width / 2 : 0)) / scale,
          h = (b.top - base.top) / scale + (across ? 0 : 20);
        const mid = across ? (y + h) / 2 : h,
          rad = Math.min(8, Math.abs(end - x) / 2, Math.abs(y - mid) / 2),
          dx = Math.sign(end - x) * rad;
        const d =
          "M" +
          x +
          " " +
          y +
          " V" +
          (mid - rad) +
          " Q" +
          x +
          " " +
          mid +
          " " +
          (x + dx) +
          " " +
          mid +
          (across
            ? " H" + (end - dx) + " Q" + end + " " + mid + " " + end + " " + (mid + rad) + " V" + h
            : " H" + end);
        line.setAttribute("d", across && x === end ? `M${x} ${y}V${mid}V${h}` : d);
        const dot = dots.get(line.dataset.from!);
        dot?.setAttribute("cx", String(x));
        dot?.setAttribute("cy", String(y));
      }
    };
    const start = performance.now();
    function tick() {
      draw();
      if (!reduced && performance.now() - start < 610) frame = requestAnimationFrame(tick);
    }
    tick();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    cards.current.forEach((c) => ro.observe(c));
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [layoutKey, reduced]);
  const picked = selection && all.get(selection.id)?.node;
  function inspect(node: TreeAgent, anchor: Element) {
    select(selection?.id === node.id ? null : { id: node.id, anchor, status: node.status });
  }
  function descendants(b: Branch): number {
    return b.children.reduce((n, child) => n + 1 + descendants(child), 0);
  }
  function branch(b: Branch, index: number): ReactNode {
    const { node: n, children } = b,
      closed = fold.includes(n.id);
    const status = states[n.status],
      question = n.status === "waiting" || n.status === "failed";
    const time = n.started === undefined ? null : Math.max(0, Math.round(((n.ended ?? clock) - n.started) / 1000));
    const icon =
      n.status === "running"
        ? ""
        : n.status === "done"
          ? "check"
          : n.status === "failed"
            ? "triangle-alert"
            : "clock";
    const badge = (
      <>
        {icon ? (
          <Mark name={icon} size={12} />
        ) : (
          <i className="mu-spin">
            <Mark name="spinner" size={12} />
          </i>
        )}
        {status}
      </>
    );
    const horizontal = wide && b === root;
    const cardWidth = wide
      ? Math.max(140, width)
      : Math.max(130, Math.min(width, size - Math.min(b.depth, 8) * indent));
    return (
      <motion.div
        role="treeitem"
        key={n.id}
        aria-expanded={children.length ? !closed : undefined}
        layout={reduced ? false : "position"}
        transition={{
          duration: reduced ? 0 : 0.36,
          ease: [0.32, 0.72, 0.24, 1],
          delay: reduced ? 0 : Math.min(index, 4) * 0.08,
        }}
        initial={false}
        exit={{ opacity: 0, y: 4, scale: 0.97 }}
        className="bt-branch"
        style={wide && b.depth === 1 ? { width: cardWidth + indent * nested } : undefined}
        data-wide={horizontal}
      >
        <div
          className="bt-card"
          data-status={n.status}
          style={{
            width: cardWidth,
            animationDelay: b.parent ? "160ms" : "0ms",
            marginInline: horizontal ? "auto" : undefined,
            left: horizontal ? (-indent * nested) / 2 : 0,
          }}
          ref={(el) => {
            if (el) cards.current.set(n.id, el);
            else cards.current.delete(n.id);
          }}
        >
          {p.onSelect && (
            <button
              type="button"
              className="bt-select"
              aria-label={n.name + ", " + status}
              onClick={() => p.onSelect?.(n)}
            />
          )}
          <div className="bt-head">
            <span className="mu-icon">{n.avatar ?? <Mark name={n.model ?? "star"} size={13} />}</span>
            <div className="bt-label">
              <strong className="mu-elide">{n.name}</strong>
              <span className="mu-elide">{n.model}</span>
            </div>
            {question ? (
              <button
                type="button"
                aria-expanded={picked?.id === n.id}
                className="bt-status"
                onClick={(e) => inspect(n, e.currentTarget)}
              >
                {badge}
              </button>
            ) : (
              <span className="bt-status">{badge}</span>
            )}
          </div>
          <div className="bt-task" dir="auto" title={typeof n.task === "string" ? n.task : undefined}>
            {!!n.tools?.length && (
              <span className="bt-tools">
                {n.tools.map((tool, i) => (
                  <span className="mu-icon" key={i}>
                    {typeof tool === "string" ? <Mark name={tool} size={10} /> : tool}
                  </span>
                ))}
              </span>
            )}
            {n.task}
          </div>
          <div className="bt-bottom">
            <span className={b.running ? "bt-shimmer" : ""}>{money(b.cost)}</span>
            {time !== null && (
              <span>
                {" · "}{time >= 60 ? Math.floor(time / 60) + "m " : ""}
                {String(time % 60).padStart(time >= 60 ? 2 : 1, "0")}s
              </span>
            )}
            {!!children.length && (
              <button
                type="button"
                aria-label={
                  (closed ? (zh ? "展开 " : "Show ") : zh ? "收起 " : "Fold ") + n.name + " · " + children.length
                }
                aria-expanded={!closed}
                onClick={() => {
                  select(null);
                  setFold(closed ? fold.filter((k) => k !== n.id) : [...fold, n.id]);
                }}
              >
                {closed ? "+" + descendants(b) : children.length}
                <Mark name="chevron-down" size={12} />
              </button>
            )}
          </div>
        </div>
        {!!children.length && (
          <div
            role="group"
            aria-label={zh ? n.name + " 的子任务" : "Subtasks of " + n.name}
            className="bt-children"
            style={{ paddingLeft: horizontal || b.depth >= 8 ? 0 : indent }}
          >
            <AnimatePresence initial={!reduced}>{!closed && children.map(branch)}</AnimatePresence>
          </div>
        )}
      </motion.div>
    );
  }
  return (
    <div className={"mui-anim mu-live bt-tree " + (p.className ?? "")}>
      <AgentStyles />
      <ComponentStyles name="BranchTree" css={branchCss} />
      <div className="bt-title">
        <Mark name="star" size={14} />
        <strong>{p.title ?? (zh ? "智能体" : "Agents")}</strong>
        <div className="bt-summary" aria-live="polite">
          <span>
            {all.size}
            {zh ? " 个智能体" : all.size === 1 ? " agent" : " agents"}
          </span>
          {count > 0 && (
            <span style={{ color: "var(--mui-blue)" }}>
              {count}
              {zh ? " 运行中" : " running"}
            </span>
          )}
          {[waiting, failed].map((group, i) =>
            group.length ? (
              <button
                key={i}
                type="button"
                className={i ? "mu-danger" : "mu-warn"}
                aria-expanded={selection?.id === group[0].node.id}
                onClick={(e) => inspect(group[0].node, e.currentTarget)}
              >
                {group.length} {states[group[0].node.status].toLowerCase()}
                <Mark name="chevron-down" size={12} />
              </button>
            ) : null,
          )}
          <strong><span className={root.running ? "bt-shimmer" : ""}>{money(root.cost)}</span></strong>
        </div>
      </div>
      <div
        role="tree"
        aria-label={p.title ?? (zh ? "智能体" : "Agents")}
        ref={board}
        className="bt-board"
        data-desktop={wide}
      >
        <svg className="bt-links" aria-hidden>
          <AnimatePresence>
            {visible
              .filter((b) => b.parent)
              .map((b) => (
                <motion.g
                  key={b.node.id}
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.path
                    data-from={b.parent}
                    data-to={b.node.id}
                    data-across={wide && b.depth === 1}
                    pathLength={1}
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    exit={{ pathLength: 0 }}
                    transition={{ duration: reduced ? 0 : 0.42, ease: [0.32, 0.72, 0.24, 1] }}
                    opacity={["queued", "stopped"].includes(b.node.status) ? 0.42 : 1}
                  />
                </motion.g>
              ))}
          </AnimatePresence>
        </svg>
        {branch(root, 0)}
        <svg className="bt-links bt-dots" aria-hidden>
          {visible.map(({ node, children }) =>
            children.length && !fold.includes(node.id) ? (
              <circle key={node.id} data-fork={node.id} r="3.25" fill="var(--mui-panel)" />
            ) : null,
          )}
        </svg>
      </div>
      {selection && picked && picked.status === selection.status && (
        <Decision
          key={selection.id}
          node={picked}
          anchor={selection.anchor}
          resolve={p.onResolve}
          zh={zh}
          close={() => {
            select(null);
            if (selection.anchor instanceof HTMLElement) selection.anchor.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
const branchCss = `
.bt-title,.bt-summary,.bt-head,.bt-bottom,.bt-children{display:flex;gap:8px;align-items:center}
.bt-title,.bt-summary{flex-wrap:wrap}.bt-summary{margin-left:auto;color:var(--sub);font-size:12px;gap:10px}
.bt-title strong{color:var(--mui-text)}.bt-summary button{padding:1px 4px;background:var(--soft)}
.bt-board{margin-top:16px;position:relative}.bt-branch{min-width:0}
.bt-links{position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke:#82bcff;fill:none;stroke-width:1.5;pointer-events:none;z-index:1}
.bt-children{flex-direction:column;align-items:flex-start;gap:12px}.bt-children:not(:empty){padding-top:12px}
.bt-branch[data-wide=true]>.bt-children{flex-direction:row;justify-content:center;gap:8px}.bt-branch[data-wide=true]>.bt-children:not(:empty){padding-top:40px}
.bt-branch[data-wide=true]>.bt-card{margin:auto}
.bt-card{position:relative;padding:10px 10px 8px;transition:box-shadow .2s,opacity .24s;background:var(--mui-panel);box-shadow:var(--elev);border-radius:8px;animation:btRise .36s var(--mu-ease) both}
.bt-card:is([data-status=queued],[data-status=stopped]){opacity:.68}
.bt-card .bt-select{position:absolute;inset:0}
.bt-head{align-items:flex-start;gap:8px;line-height:16px;flex-wrap:wrap}
.bt-label{flex:1;min-width:54px}
.bt-label>*{display:block}.bt-label span,.bt-bottom{color:var(--sub);font-size:11px;line-height:14px}
.bt-head>.mu-icon{margin-top:4px}
.bt-tree .bt-status{position:relative;display:flex;gap:4px;align-items:center;padding:0 5px;font-size:11px;border-radius:4px;line-height:18px;background:var(--soft);margin-left:auto}
.bt-tree .bt-status{font-weight:var(--mui-weight-medium);padding:0 6px 0 4px}
.bt-card[data-status=running] .bt-status{color:var(--mui-blue);background:var(--mui-blue-soft)}
.bt-card[data-status=done] .bt-status{color:var(--mui-green-text);background:var(--mui-green-soft)}
.bt-card[data-status=failed] .bt-status{color:var(--mui-red);background:var(--mui-red-soft)}
.bt-card[data-status=waiting] .bt-status{color:var(--mui-amber);background:var(--mui-amber-soft)}
.bt-task{font-size:12px;line-height:16px;color:var(--mui-muted);margin:4px -2px 3px;padding:2px 2px 3px;overflow-wrap:anywhere;min-height:37px}
.bt-tools{display:inline-flex;vertical-align:top;margin-right:6px}
.bt-tools .mu-icon{width:16px;height:16px;border-radius:4px}
.bt-bottom{gap:3px;height:20px}.bt-bottom span:first-child{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.bt-bottom button{margin-left:auto;position:relative;padding:0 4px 0 6px;gap:2px;border-radius:5px;min-height:20px}
.bt-tools>.mu-icon+.mu-icon{margin-left:-4px}
.mu-live.bt-tree .bt-summary .bt-shimmer,.bt-bottom span.bt-shimmer:first-child{background:var(--amount-shine) 0 0/300% 100%;background-clip:text;color:transparent;animation:muShine 1.1s linear infinite}
.bt-links{stroke:#83c7fe;z-index:auto}.bt-dots{z-index:2}
.bt-summary{min-height:16px;line-height:16px;font-variant-numeric:tabular-nums}
.mu-live.bt-tree .bt-summary strong{color:var(--mui-text)}
.bt-tree .bt-bottom{font-variant-numeric:tabular-nums;line-height:16px;gap:0}.bt-bottom span+span{white-space:pre}
.bt-tree .bt-bottom button{font-weight:var(--mui-weight-medium);line-height:20px}
.bt-tree .bt-head>.mu-icon{margin-top:4px}
.bt-tree .bt-status{line-height:16px;padding-block:1px}
@keyframes btRise{from{opacity:0;transform:translateY(6px) scale(.98)}}
@keyframes btPop{from{opacity:0;transform:translateY(-4px) scale(.98)}}
.bt-summary strong{min-width:44px;text-align:right}
.bt-summary button{background:var(--mui-amber-soft);height:22px;margin-block:-3px;padding:0 4px 0 7px;gap:2px;border-radius:5px;position:relative;font-weight:var(--mui-weight-medium)}
.bt-summary button.mu-danger{background:var(--mui-red-soft)}
.bt-summary button.mu-warn{background:var(--mui-amber-soft)}
.bt-summary button svg,.bt-bottom button svg{transition:transform .2s var(--mu-ease)}
.bt-summary button[aria-expanded=true] svg{transform:rotate(180deg)}
.bt-bottom button[aria-expanded=false] svg{transform:rotate(-90deg)}
.bt-board[data-desktop=false]>.bt-branch>.bt-card:only-child{margin:auto}
.bt-board[data-desktop=true] .bt-task{height:37px;min-height:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.bt-board .bt-card:has(.bt-select:hover){box-shadow:var(--pop)}
.bt-status:hover{filter:brightness(.96)}
.bt-tree .mu-inspector{width:min(300px,100%);display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:6px;overscroll-behavior:contain;font-size:13px;line-height:20px;animation:btPop .2s var(--mu-ease) both}
.bt-tree .mu-inspector .mu-dismiss{display:none}
.bt-decision{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;padding:8px;border-radius:7px}
.bt-tree .mu-head{padding:0;gap:8px;margin-bottom:0;height:20px;line-height:20px}
.bt-tree .mu-head strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bt-tree .mu-head .mu-elide{flex:1}
.bt-alert,.bt-warning{align-self:flex-start;display:grid;place-items:center;border-radius:4px;width:20px;height:18px;flex:none;color:var(--mui-red);background:var(--mui-red-soft)}
.bt-warning{color:var(--mui-amber);background:var(--mui-amber-soft)}
.bt-explain{font-size:12px;line-height:16px;padding-left:28px}
.bt-tree .mu-actions{margin-top:4px;gap:6px}
.bt-tree .mu-actions button:not([data-primary]):not(:hover){background:var(--mui-panel)}
.bt-tree .mu-actions button[data-primary]{box-shadow:none}
@container(max-width:559px){.bt-summary{width:100%;justify-content:flex-end;flex-wrap:wrap;height:auto;gap:6px}.bt-summary strong{min-width:auto}.bt-title{gap:4px}.bt-task{min-height:16px}.bt-tree .bt-board{margin-top:14px}}
`;
