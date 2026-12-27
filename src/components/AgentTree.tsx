import { useMemo, useState } from "react";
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

function fmtCost(n: number): string {
  return `$${n.toFixed(n < 0.1 ? 4 : 2)}`;
}
/** 子树成本汇总（含自身） */
function subtreeCost(node: AgentNode): number {
  return (node.cost ?? 0) + (node.children ?? []).reduce((s, c) => s + subtreeCost(c), 0);
}
function collect(node: AgentNode, out: AgentNode[] = []): AgentNode[] {
  out.push(node);
  (node.children ?? []).forEach((c) => collect(c, out));
  return out;
}

interface NodeViewProps {
  node: AgentNode;
  order: Map<string, number>;
  collapsed: Record<string, boolean>;
  onToggle: (id: string) => void;
  isChild?: boolean;
  isLast?: boolean;
}

function NodeView({ node, order, collapsed, onToggle, isChild, isLast }: NodeViewProps) {
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const isCollapsed = !!collapsed[node.id];
  const total = subtreeCost(node);

  const descendants = hasChildren ? children.flatMap((c) => collect(c)) : [];
  const stats = (Object.keys(STATUS_LABEL) as AgentNodeStatus[])
    .map((s) => ({ s, n: descendants.filter((d) => d.status === s).length }))
    .filter((x) => x.n > 0);

  return (
    <div className={`mui-at-node ${isChild ? "is-child" : ""} ${isLast ? "is-last" : ""}`}>
      <div className="mui-at-card" style={{ animationDelay: `${Math.min(order.get(node.id) ?? 0, 12) * 45}ms` }}>
        <span className={`mui-at-dot status-${node.status}`} aria-label={STATUS_LABEL[node.status]} />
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
            type="button"
            className="mui-at-toggle"
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? "展开子 Agent" : "折叠子 Agent"}
            onClick={() => onToggle(node.id)}
          >
            <IconChevronDown size={15} className={isCollapsed ? "" : "open"} />
          </button>
        )}
      </div>

      {hasChildren && (
        <div className={`mui-at-fold ${isCollapsed ? "closed" : ""}`}>
          <div className="mui-at-fold-inner">
            <div className="mui-at-children">
              {children.map((child, i) => (
                <NodeView
                  key={child.id}
                  node={child}
                  order={order}
                  collapsed={collapsed}
                  onToggle={onToggle}
                  isChild
                  isLast={i === children.length - 1}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      {hasChildren && isCollapsed && (
        <button type="button" className="mui-at-summary" onClick={() => onToggle(node.id)}>
          {children.length} 个子 Agent
          {stats.map(({ s, n }) => (
            <span key={s} className="mui-at-summary-stat">
              <i className={`mui-at-dot small status-${s}`} />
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
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  // 入场错峰顺序（先序遍历）
  const order = useMemo(() => new Map(collect(root).map((n, i) => [n.id, i])), [root]);

  const toggle = (id: string) => {
    setCollapsed((m) => {
      const next = !m[id];
      onToggle?.(id, next);
      return { ...m, [id]: next };
    });
  };

  return (
    <div className="mui-anim mui-at">
      <style>{muiTokens + css}</style>
      <NodeView node={root} order={order} collapsed={collapsed} onToggle={toggle} />
    </div>
  );
}

const css = `
.mui-at{font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-at-node{position:relative}
/* 子级缩进 + 肘弯连接线 */
.mui-at-children{margin-left:26px}
.mui-at-node.is-child{padding-top:8px}
.mui-at-node.is-child::before{content:"";position:absolute;left:-16px;top:-2px;width:16px;height:28px;border-left:1.5px solid var(--mui-border-strong);border-bottom:1.5px solid var(--mui-border-strong);border-bottom-left-radius:10px;opacity:.7}
.mui-at-node.is-child:not(.is-last)::after{content:"";position:absolute;left:-16px;top:26px;bottom:-10px;border-left:1.5px solid var(--mui-border-strong);opacity:.7}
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
.mui-at-main{display:flex;align-items:baseline;gap:9px;flex:1;min-width:0}
.mui-at-name{flex:none;font-weight:600}
.mui-at-action{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-at-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.mui-at-meta-top{display:flex;gap:10px;font-family:var(--mui-mono);font-size:12.5px;font-variant-numeric:tabular-nums}
.mui-at-elapsed{color:var(--mui-muted)}
.mui-at-cost{font-weight:600}
.mui-at-subcost{font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-at-toggle{display:grid;place-items:center;flex:none;width:26px;height:26px;border:0;border-radius:8px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background .15s ease-out,color .15s,transform .15s}
.mui-at-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-toggle:active{transform:scale(.97)}
.mui-at-toggle svg{transition:transform .22s ease-out;transform:rotate(-90deg)}
.mui-at-toggle svg.open{transform:none}
.mui-at-fold{display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease-out,opacity .25s ease-out}
.mui-at-fold.closed{grid-template-rows:0fr;opacity:0}
.mui-at-fold-inner{overflow:hidden;min-height:0}
.mui-at-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:8px 0 0 26px;padding:8px 13px;border:1px dashed var(--mui-border-strong);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;animation:mui-at-in .25s ease-out both;transition:background .15s ease-out,color .15s,transform .15s}
.mui-at-summary:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-at-summary:active{transform:scale(.99)}
.mui-at-summary-stat{display:inline-flex;align-items:center;gap:5px}
.mui-at-summary-cost{font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
`;
