import { useState, type DragEvent } from "react";
import { muiTokens } from "./shared";

export interface AgentBoardColumn {
  id: string;
  label: string;
}

export type AgentBoardPriority = "high" | "normal" | "low";

export interface AgentBoardCard {
  id: string;
  title: string;
  agent: string;
  columnId: string;
  elapsedLabel?: string;
  /** 数字按美元格式化，字符串原样显示 */
  cost?: string | number;
  priority?: AgentBoardPriority;
}

export interface AgentBoardProps {
  columns?: AgentBoardColumn[];
  cards?: AgentBoardCard[];
  onMove?: (cardId: string, fromColumnId: string, toColumnId: string) => void;
}

const DEFAULT_COLUMNS: AgentBoardColumn[] = [
  { id: "queued", label: "排队" },
  { id: "running", label: "运行中" },
  { id: "approval", label: "待审批" },
  { id: "done", label: "已完成" },
];

const DEFAULT_CARDS: AgentBoardCard[] = [
  { id: "c1", title: "梳理 Mauvi 路由结构", agent: "研究 Agent", columnId: "queued", elapsedLabel: "—", cost: 0 },
  { id: "c2", title: "为组件库补暗色主题", agent: "设计 Agent", columnId: "queued", elapsedLabel: "—", cost: 0, priority: "low" },
  { id: "c3", title: "实现 AgentBoard 拖拽", agent: "编码 Agent", columnId: "running", elapsedLabel: "6m 12s", cost: 0.42, priority: "high" },
  { id: "c4", title: "跑全量类型检查", agent: "测试 Agent", columnId: "running", elapsedLabel: "1m 48s", cost: 0.08 },
  { id: "c5", title: "推送 mauvi-ui 到 GitHub", agent: "编码 Agent", columnId: "approval", elapsedLabel: "12m 03s", cost: 0.67, priority: "high" },
  { id: "c6", title: "删除旧版构建产物", agent: "运维 Agent", columnId: "approval", elapsedLabel: "3m 20s", cost: 0.11 },
  { id: "c7", title: "生成组件落地展示页", agent: "设计 Agent", columnId: "done", elapsedLabel: "18m 41s", cost: 1.24 },
  { id: "c8", title: "修复 AutonomyDial 键盘导航", agent: "编码 Agent", columnId: "done", elapsedLabel: "9m 07s", cost: 0.53 },
];

const COLUMN_DOT: Record<string, string> = {
  queued: "var(--mui-faint)",
  running: "var(--mui-blue)",
  approval: "var(--mui-amber)",
  done: "var(--mui-green)",
};

const formatCost = (cost: string | number) =>
  typeof cost === "number" ? `$${cost.toFixed(2)}` : cost;

const isApprovalColumn = (col: AgentBoardColumn) =>
  col.id === "approval" || col.label.includes("待审批");

export function AgentBoard({
  columns = DEFAULT_COLUMNS,
  cards: cardsProp = DEFAULT_CARDS,
  onMove,
}: AgentBoardProps) {
  const [cards, setCards] = useState<AgentBoardCard[]>(cardsProp);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);

  const onDragStart = (e: DragEvent, cardId: string) => {
    setDragId(cardId);
    e.dataTransfer.setData("text/plain", cardId);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDrop = (e: DragEvent, toColumnId: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData("text/plain") || dragId;
    setOverColumnId(null);
    setDragId(null);
    if (!cardId) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.columnId === toColumnId) return;
    const fromColumnId = card.columnId;
    // 移到数组末尾，使其落在目标列底部
    setCards([...cards.filter((c) => c.id !== cardId), { ...card, columnId: toColumnId }]);
    onMove?.(cardId, fromColumnId, toColumnId);
  };

  return (
    <div className="mui-anim mui-ab">
      <style>{muiTokens + css}</style>
      {columns.map((col) => {
        const colCards = cards.filter((c) => c.columnId === col.id);
        const approval = isApprovalColumn(col);
        return (
          <section
            key={col.id}
            className={`mui-ab-col ${overColumnId === col.id ? "over" : ""}`}
            aria-label={col.label}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setOverColumnId(col.id);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverColumnId(null);
            }}
            onDrop={(e) => onDrop(e, col.id)}
          >
            <header className="mui-ab-col-head">
              <span
                className={`mui-ab-col-dot ${col.id === "running" ? "pulse" : ""}`}
                style={{ background: COLUMN_DOT[col.id] ?? "var(--mui-faint)" }}
                aria-hidden
              />
              <span className="mui-ab-col-label">{col.label}</span>
              <span className="mui-ab-count">{colCards.length}</span>
            </header>
            <div className="mui-ab-cards">
              {colCards.map((card, i) => (
                <article
                  key={card.id}
                  className={`mui-ab-card ${approval ? "approval" : ""} ${dragId === card.id ? "dragging" : ""}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                  draggable
                  onDragStart={(e) => onDragStart(e, card.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverColumnId(null);
                  }}
                >
                  <div className="mui-ab-card-title">
                    {card.priority === "high" && (
                      <span className="mui-ab-priority" title="高优先级" aria-label="高优先级" />
                    )}
                    <span>{card.title}</span>
                  </div>
                  <div className="mui-ab-agent">{card.agent}</div>
                  {(card.elapsedLabel !== undefined || card.cost !== undefined) && (
                    <div className="mui-ab-meta">
                      <span>{card.elapsedLabel ?? ""}</span>
                      {card.cost !== undefined && <span>{formatCost(card.cost)}</span>}
                    </div>
                  )}
                </article>
              ))}
              {colCards.length === 0 && <div className="mui-ab-empty">拖到这里</div>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const css = `
.mui-ab,.mui-ab *{box-sizing:border-box}
.mui-ab{display:flex;gap:10px;overflow-x:auto;padding:2px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ab-in .25s ease-out both;scrollbar-width:thin}
@keyframes mui-ab-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ab-col{flex:1 0 178px;min-width:178px;padding:8px;border:1px dashed transparent;border-radius:12px;background:var(--mui-surface-2);transition:border-color .15s ease-out,background .15s ease-out}
.mui-ab-col.over{border-color:var(--mui-blue);background:var(--mui-blue-soft)}
.mui-ab-col-head{display:flex;align-items:center;gap:6px;padding:2px 4px 8px}
.mui-ab-col-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ab-col-dot.pulse{animation:mui-ab-pulse 1.6s ease-out infinite}
@keyframes mui-ab-pulse{0%{box-shadow:0 0 0 0 rgba(47,124,246,.45)}70%{box-shadow:0 0 0 6px rgba(47,124,246,0)}100%{box-shadow:0 0 0 0 rgba(47,124,246,0)}}
.mui-ab-col-label{font-size:12.5px;font-weight:600;color:var(--mui-muted)}
.mui-ab-count{padding:0 7px;border-radius:99px;background:var(--mui-bg);border:1px solid var(--mui-border);font-family:var(--mui-mono);font-size:11px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ab-cards{display:flex;flex-direction:column;gap:8px;min-height:44px}
.mui-ab-card{padding:10px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);cursor:grab;animation:mui-ab-card-in .25s ease-out both;transition:border-color .15s ease-out,opacity .15s ease-out}
.mui-ab-card:hover{border-color:var(--mui-border-strong)}
.mui-ab-card:active{cursor:grabbing}
.mui-ab-card.dragging{opacity:.45}
.mui-ab-card.approval{border-left:3px solid var(--mui-amber);background:var(--mui-amber-soft)}
@keyframes mui-ab-card-in{from{opacity:0;transform:translateY(5px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ab-card-title{display:flex;align-items:flex-start;gap:6px;font-size:13px;font-weight:600;line-height:1.4}
.mui-ab-priority{width:7px;height:7px;margin-top:5px;border-radius:50%;background:var(--mui-red);flex:none}
.mui-ab-agent{margin-top:3px;font-size:12px;color:var(--mui-muted)}
.mui-ab-meta{display:flex;justify-content:space-between;gap:8px;margin-top:8px;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ab-empty{padding:12px 8px;border:1px dashed var(--mui-border-strong);border-radius:10px;color:var(--mui-faint);font-size:12px;text-align:center}
`;
