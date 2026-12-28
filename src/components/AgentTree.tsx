import { useId, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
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
export interface AgentTreeProps {
  root: AgentNode;
  onToggle?: (id: string, collapsed: boolean) => void;
}

const STATUS_LABEL: Record<AgentNodeStatus, string> = {
  running: "运行中", done: "已完成", failed: "失败", waiting: "等待中", idle: "空闲",
};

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

/** 一次遍历预计算先序顺序、子树成本汇总与后代状态统计（含环防护） */
function analyzeTree(root: AgentNode): TreeMeta {
  const order = new Map<string, number>();
  const totals = new Map<string, number>();
  const descStats = new Map<string, { s: AgentNodeStatus; n: number }[]>();
  const visited = new Set<AgentNode>();
  const statusKeys = Object.keys(STATUS_LABEL) as AgentNodeStatus[];
  let idx = 0;

  const walk = (node: AgentNode): Record<AgentNodeStatus, number> => {
    const counts: Record<AgentNodeStatus, number> = {
      running: 0, done: 0, failed: 0, waiting: 0, idle: 0,
    };
    if (visited.has(node)) return counts;
    visited.add(node);
    order.set(node.id, idx++);

    let total = safeCost(node.cost);
    const children = node.children ?? [];
    for (const child of children) {
      if (visited.has(child)) continue;
      const childCounts = walk(child);
      counts[child.status] += 1;
      for (const s of statusKeys) counts[s] += childCounts[s];
      total += totals.get(child.id) ?? 0;
    }

    // 避免浮点累加误差（如 0.1 + 0.2 = 0.30000000000000004）
    totals.set(node.id, Number(total.toFixed(6)));
    descStats.set(
      node.id,
      statusKeys.map((s) => ({ s, n: counts[s] })).filter((x) => x.n > 0),
    );
    return counts;
  };

  walk(root);
  return { order, totals, descStats };
}

interface NodeViewProps {
  node: AgentNode;
  meta: TreeMeta;
  collapsed: Record<string, boolean>;
  onToggle: (id: string) => void;
  idPrefix: string;
  ancestors: Set<AgentNode>;
  isChild?: boolean;
  isLast?: boolean;
}

function NodeView({ node, meta, collapsed, onToggle, idPrefix, ancestors, isChild, isLast }: NodeViewProps) {
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const nextAncestors = new Set(ancestors);
  nextAncestors.add(node);
  const children = (node.children ?? []).filter((child) => !nextAncestors.has(child));
  const hasChildren = children.length > 0;
  const isCollapsed = !!collapsed[node.id];
  const total = meta.totals.get(node.id) ?? safeCost(node.cost);
  const stats = meta.descStats.get(node.id) ?? [];
  const panelId = `${idPrefix}-${node.id}`;

  const expandFromSummary = () => {
    onToggle(node.id);
    // 摘要按钮将卸载，把焦点还给折叠切换按钮避免丢失到 body
    toggleBtnRef.current?.focus();
  };

  return (
    <div className={`mui-at-node ${isChild ? "is-child" : ""} ${isLast ? "is-last" : ""}`}>
      <div className="mui-at-card" style={{ animationDelay: `${Math.min(meta.order.get(node.id) ?? 0, 12) * 45}ms` }}>
        <span className={`mui-at-dot status-${node.status}`} role="img" aria-label={STATUS_LABEL[node.status]} />
        <span className="mui-at-main">
          <span className="mui-at-name">{node.name}</span>
          {node.action && <span className="mui-at-action">{node.action}</span>}
        </span>
        <span className="mui-at-meta">
          <span className="mui-at-meta-top">
            {node.elapsedLabel && <span className="mui-at-elapsed">{node.elapsedLabel}</span>}
            {node.cost !== undefined && <span className="mui-at-cost">{fmtCost(node.cost)}</span>}
          </span>
          {hasChildren && total > 0 && <span className="mui-at-subcost">含子级 {fmtCost(total)}</span>}
        </span>
        {hasChildren && (
          <button
            ref={toggleBtnRef}
            type="button"
            className="mui-at-toggle"
            aria-expanded={!isCollapsed}
            aria-controls={panelId}
            aria-label={`${node.name} 子 Agent`}
            onClick={() => onToggle(node.id)}
          >
            <IconChevronDown size={15} className={isCollapsed ? "" : "open"} />
          </button>
        )}
      </div>

      {hasChildren && (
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
                  isChild
                  isLast={i === children.length - 1}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      {hasChildren && isCollapsed && (
        <button type="button" className="mui-at-summary" onClick={expandFromSummary}>
          {children.length} 个子 Agent
          {stats.map(({ s, n }) => (
            <span key={s} className="mui-at-summary-stat">
              <i className={`mui-at-dot small status-${s}`} aria-hidden="true" />
              {STATUS_LABEL[s]} {n}
            </span>
          ))}
          {total > 0 && <span className="mui-at-summary-cost">总成本 {fmtCost(total)}</span>}
        </button>
      )}
    </div>
  );
}

export function AgentTree({ root, onToggle }: AgentTreeProps) {
  const idPrefix = useId();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const collapsedRef = useRef(collapsed);
  collapsedRef.current = collapsed;

  const meta = useMemo(() => analyzeTree(root), [root]);

  const toggle = (id: string) => {
    const next = !collapsedRef.current[id];
    const updated = { ...collapsedRef.current, [id]: next };
    collapsedRef.current = updated;
    setCollapsed(updated);
    onToggle?.(id, next);
  };

  return (
    <div className="mui-anim mui-at">
      <style>{muiTokens + css}</style>
      <NodeView node={root} meta={meta} collapsed={collapsed} onToggle={toggle} idPrefix={idPrefix} ancestors={new Set()} />
    </div>
  );
}

const css = `
.mui-at,.mui-at *{box-sizing:border-box}
.mui-at{font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-at-node{position:relative}
/* 子级缩进 + 肘弯连接线 */
.mui-at-children{margin-left:32px}
.mui-at-node.is-child{padding-top:8px}
.mui-at-node.is-child::before{content:"";position:absolute;left:-13.75px;top:0;width:13.75px;height:30.75px;border-left:1.5px solid var(--mui-border-strong);border-bottom:1.5px solid var(--mui-border-strong);border-bottom-left-radius:10px}
.mui-at-children>.mui-at-node.is-child:first-child::before{top:-4px;height:34.75px}
.mui-at-node.is-child:not(.is-last)::after{content:"";position:absolute;left:-13.75px;top:30px;bottom:0;border-left:1.5px solid var(--mui-border-strong)}
.mui-at-card{display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-at-in .3s ease-out both;transition:border-color .15s ease-out}
.mui-at-card:hover{border-color:var(--mui-border-strong)}
@keyframes mui-at-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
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
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background .15s ease-out,color .15s,transform .15s}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:focus-visible,.mui-at-summary:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-at-toggle:active{transform:scale(.97)}
.mui-at-toggle svg{transition:transform .22s ease-out;transform:rotate(-90deg)}
.mui-at-toggle svg.open{transform:none}
.mui-at-fold{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease-out,opacity .25s ease-out}
.mui-at-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-at-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:8px 0 0 32px;padding:8px 13px;border:1px dashed var(--mui-border-strong);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;text-align:left;animation:mui-at-in .25s ease-out both;transition:background .15s ease-out,color .15s,transform .15s}
.mui-at-summary:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-summary:active{transform:scale(.99)}
.mui-at-summary-stat{display:inline-flex;align-items:center;gap:5px}
.mui-at-summary-cost{font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
`;
