import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconArrowUpRight, IconChevronDown, IconRefresh } from "./icons";

export type InboxStatus = "running" | "done" | "failed" | "waiting";
export type InboxAction = "approve" | "reject" | "retry" | "open";
export interface InboxTask {
  id: string;
  title: string;
  executor?: string;
  status: InboxStatus;
  timeLabel: string;
  /** 最近步骤，展开时展示 */
  steps?: string[];
}
export interface AgentInboxProps {
  tasks: InboxTask[];
  onAction?: (id: string, action: InboxAction) => void;
  title?: string;
}

type Filter = "all" | "running" | "waiting" | "failed";
const TABS: { key: Filter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "running", label: "运行中" },
  { key: "waiting", label: "待审批" },
  { key: "failed", label: "失败" },
];
const STATUS_LABEL: Record<InboxStatus, string> = {
  running: "运行中", done: "已完成", failed: "失败", waiting: "待审批",
};

export function AgentInbox({ tasks, onAction, title = "Agent Inbox" }: AgentInboxProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const prevIds = useRef<Set<string> | null>(null);

  // props 新增的任务入场高亮
  useEffect(() => {
    const ids = new Set(tasks.map((t) => t.id));
    if (prevIds.current) {
      const added = tasks.filter((t) => !prevIds.current!.has(t.id)).map((t) => t.id);
      if (added.length) {
        setNewIds(new Set(added));
        const timer = setTimeout(() => setNewIds(new Set()), 1800);
        prevIds.current = ids;
        return () => clearTimeout(timer);
      }
    }
    prevIds.current = ids;
  }, [tasks]);

  const count = (f: Filter) => (f === "all" ? tasks.length : tasks.filter((t) => t.status === f).length);
  const visible = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);
  const act = (e: React.MouseEvent, id: string, action: InboxAction) => {
    e.stopPropagation();
    onAction?.(id, action);
  };

  return (
    <div className="mui-anim mui-ai">
      <style>{muiTokens + css}</style>
      <div className="mui-ai-head">
        <span className="mui-ai-title">{title}</span>
        <span className="mui-ai-count">{tasks.length}</span>
      </div>
      <div className="mui-ai-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`mui-ai-tab ${filter === tab.key ? "active" : ""}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
            <span className="mui-ai-tab-badge">{count(tab.key)}</span>
          </button>
        ))}
      </div>

      {/* key 随筛选变化，行重新淡入 */}
      <div className="mui-ai-list" key={filter}>
        {visible.length === 0 && <div className="mui-ai-empty">没有符合筛选的任务</div>}
        {visible.map((task, i) => {
          const expanded = expandedId === task.id;
          return (
            <div
              key={task.id}
              className={`mui-ai-row ${newIds.has(task.id) ? "is-new" : ""}`}
              style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
            >
              <button
                type="button"
                className="mui-ai-row-main"
                aria-expanded={expanded}
                onClick={() => setExpandedId(expanded ? null : task.id)}
              >
                <span className={`mui-ai-pill status-${task.status}`}>
                  {task.status === "running" && <i className="mui-ai-pulse" />}
                  {STATUS_LABEL[task.status]}
                </span>
                <span className="mui-ai-task">
                  <span className="mui-ai-task-title">{task.title}</span>
                  {task.executor && <span className="mui-ai-executor">{task.executor}</span>}
                </span>
                <span className="mui-ai-time">{task.timeLabel}</span>
                <IconChevronDown size={15} className={`mui-ai-chevron ${expanded ? "open" : ""}`} />
              </button>

              <div className={`mui-ai-fold ${expanded ? "open" : ""}`}>
                <div className="mui-ai-fold-inner">
                  <div className="mui-ai-detail">
                    {task.steps && task.steps.length > 0 && (
                      <div className="mui-ai-steps">
                        {task.steps.map((step, si) => (
                          <div key={si} className="mui-ai-step">
                            <i className="mui-ai-step-dot" />
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="mui-ai-actions">
                      {task.status === "waiting" && (
                        <>
                          <button type="button" className="mui-ai-btn primary" onClick={(e) => act(e, task.id, "approve")}>Approve</button>
                          <button type="button" className="mui-ai-btn" onClick={(e) => act(e, task.id, "reject")}>Reject</button>
                        </>
                      )}
                      {task.status === "failed" && (
                        <button type="button" className="mui-ai-btn primary" onClick={(e) => act(e, task.id, "retry")}>
                          <IconRefresh size={13} /> Retry
                        </button>
                      )}
                      <button type="button" className="mui-ai-btn" onClick={(e) => act(e, task.id, "open")}>
                        Open <IconArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const css = `
.mui-ai{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ai-in .3s ease-out both}
@keyframes mui-ai-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-ai-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ai-title{font-weight:600}
.mui-ai-count{padding:1px 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-ai-tabs{display:flex;gap:4px;padding:10px 12px 0}
.mui-ai-tab{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border:1px solid transparent;border-radius:99px;background:transparent;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .18s ease-out,color .18s,transform .15s}
.mui-ai-tab:hover{color:var(--mui-text)}
.mui-ai-tab:active{transform:scale(.97)}
.mui-ai-tab.active{background:var(--mui-surface-2);color:var(--mui-text);font-weight:600}
.mui-ai-tab-badge{padding:0 6px;border-radius:99px;background:var(--mui-bg);border:1px solid var(--mui-border);font-size:11px;font-weight:600;color:var(--mui-muted);font-variant-numeric:tabular-nums;line-height:16px}
.mui-ai-tab.active .mui-ai-tab-badge{color:var(--mui-text)}
.mui-ai-list{padding:8px 8px 10px}
.mui-ai-empty{padding:18px 10px;color:var(--mui-muted);font-size:13px;animation:mui-ai-in .25s ease-out both}
.mui-ai-row{border-radius:10px;animation:mui-ai-in .28s ease-out both}
.mui-ai-row.is-new{animation:mui-ai-new 1.8s ease-out both}
@keyframes mui-ai-new{0%{opacity:0;transform:translateY(-6px);filter:blur(3px);background:var(--mui-blue-soft)}18%{opacity:1;transform:none;filter:none}100%{background:transparent}}
.mui-ai-row-main{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;font:inherit;text-align:left;transition:background .15s ease-out}
.mui-ai-row-main:hover{background:var(--mui-surface)}
.mui-ai-pill{display:inline-flex;align-items:center;gap:5px;flex:none;height:22px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600}
.mui-ai-pill.status-running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ai-pill.status-done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-pill.status-failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ai-pill.status-waiting{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ai-pulse{width:6px;height:6px;border-radius:50%;background:var(--mui-blue);animation:mui-ai-pulse 1.3s ease-in-out infinite}
@keyframes mui-ai-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}
.mui-ai-task{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}
.mui-ai-task-title{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ai-executor{flex:none;color:var(--mui-muted);font-size:12.5px}
.mui-ai-time{flex:none;color:var(--mui-faint);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ai-chevron{flex:none;color:var(--mui-faint);transition:transform .22s ease-out}
.mui-ai-chevron.open{transform:rotate(180deg)}
.mui-ai-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease-out}
.mui-ai-fold.open{grid-template-rows:1fr}
.mui-ai-fold-inner{overflow:hidden;min-height:0}
.mui-ai-detail{padding:2px 10px 12px 10px}
.mui-ai-steps{position:relative;margin:2px 0 10px;padding-left:2px}
.mui-ai-step{position:relative;display:flex;gap:10px;padding:3px 0;color:var(--mui-muted);font-size:13px}
.mui-ai-step::before{content:"";position:absolute;left:2.5px;top:16px;bottom:-6px;width:1px;background:var(--mui-border-strong)}
.mui-ai-step:last-child::before{display:none}
.mui-ai-step-dot{flex:none;width:6px;height:6px;margin-top:7px;border-radius:50%;background:var(--mui-faint)}
.mui-ai-step:last-child .mui-ai-step-dot{background:var(--mui-blue)}
.mui-ai-actions{display:flex;gap:8px}
.mui-ai-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,opacity .15s,transform .15s}
.mui-ai-btn:hover{background:var(--mui-surface-2)}
.mui-ai-btn:active{transform:scale(.97)}
.mui-ai-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ai-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
`;
