import { useId, useMemo, useRef, useState } from "react";
import { ComponentStyles, resolveLabels } from "./shared";
import { IconChevronDown } from "./icons";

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

export interface AgentTreeProps {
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

  const walk = (node: AgentNode, ancestors: Set<AgentNode>): { total: number; counts: Record<AgentNodeStatus, number> } => {
    const counts: Record<AgentNodeStatus, number> = {
      running: 0, done: 0, failed: 0, waiting: 0, idle: 0,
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

function NodeView({ node, meta, collapsed, onToggle, idPrefix, ancestors, L, statusLabels, isChild, isLast }: NodeViewProps) {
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

export function AgentTree({ root, onToggle, labels }: AgentTreeProps) {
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
.mui-at-name{flex:0 1 auto;min-width:0;max-width:100%;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-at-action{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-at-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.mui-at-meta-top{display:flex;gap:10px;font-family:var(--mui-mono);font-size:12.5px;font-variant-numeric:tabular-nums}
.mui-at-elapsed{color:var(--mui-muted)}
.mui-at-cost{font-weight:600}
.mui-at-subcost{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:focus-visible,.mui-at-summary:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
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
