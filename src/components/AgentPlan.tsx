import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";
import { IconArcSpinner, IconCheck, IconX } from "./icons";

export type PlanStepStatus = "todo" | "running" | "done" | "failed";
export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  elapsedLabel?: string;
}
export interface AgentPlanProps {
  /** 初始步骤，内部 state 管理后续增删改与排序 */
  steps: PlanStep[];
  /** 执行中：当前 running 步高亮浅蓝底 */
  running?: boolean;
  onChange?: (steps: PlanStep[]) => void;
  title?: string;
}

// 六点拖拽手柄
const Grip = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden>
    {[2.5, 8, 13.5].map((y) => [2.5, 7.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
  </svg>
);

export function AgentPlan({ steps: initial, running, onChange, title = "执行计划" }: AgentPlanProps) {
  const [steps, setSteps] = useState(initial);
  const [dragId, setDragId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const cancelled = useRef(false);
  const seq = useRef(0);

  const emit = (next: PlanStep[]) => { setSteps(next); onChange?.(next); };
  const done = steps.filter((s) => s.status === "done").length;
  const pct = steps.length ? (done / steps.length) * 100 : 0;

  const startEdit = (step: PlanStep) => { cancelled.current = false; setDraft(step.title); setEditingId(step.id); };
  const saveEdit = (id: string) => {
    if (cancelled.current) { cancelled.current = false; setEditingId(null); return; }
    const t = draft.trim();
    setEditingId(null);
    if (t) emit(steps.map((s) => (s.id === id ? { ...s, title: t } : s)));
  };
  const onEditKey = (e: KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === "Enter") saveEdit(id);
    if (e.key === "Escape") { cancelled.current = true; setEditingId(null); }
  };
  const addStep = () => {
    const step: PlanStep = { id: `step-${Date.now()}-${seq.current++}`, title: "新步骤", status: "todo" };
    emit([...steps, step]);
    startEdit(step);
  };
  // 拖拽中实时换位
  const onDragOver = (e: DragEvent, overId: string) => {
    e.preventDefault();
    if (!dragId || dragId === overId) return;
    const from = steps.findIndex((s) => s.id === dragId);
    const to = steps.findIndex((s) => s.id === overId);
    if (from < 0 || to < 0) return;
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    emit(next);
  };

  const statusIcon = (s: PlanStep) => {
    if (s.status === "running") return <IconArcSpinner size={16} className="mui-ap-spin" />;
    if (s.status === "done") return <span className="mui-ap-badge done"><IconCheck size={11} /></span>;
    if (s.status === "failed") return <span className="mui-ap-badge failed"><IconX size={11} /></span>;
    return <span className="mui-ap-todo" />;
  };

  return (
    <div className="mui-anim mui-ap">
      <style>{muiTokens + css}</style>
      <div className="mui-ap-head">
        <span className="mui-ap-title">{title}</span>
        <span className="mui-ap-count">{done}/{steps.length}</span>
      </div>
      <div className="mui-ap-bar"><span style={{ width: `${pct}%` }} /></div>
      <div className="mui-ap-list">
        {steps.length === 0 && <div className="mui-ap-empty">暂无步骤</div>}
        {steps.map((s) => (
          <div
            key={s.id}
            className={`mui-ap-row ${dragId === s.id ? "dragging" : ""} ${running && s.status === "running" ? "current" : ""}`}
            draggable={editingId !== s.id}
            onDragStart={(e) => { setDragId(s.id); e.dataTransfer.effectAllowed = "move"; }}
            onDragOver={(e) => onDragOver(e, s.id)}
            onDragEnd={() => setDragId(null)}
          >
            <span className="mui-ap-grip" aria-hidden><Grip /></span>
            <span className="mui-ap-status">{statusIcon(s)}</span>
            {editingId === s.id ? (
              <input
                className="mui-ap-input"
                value={draft}
                autoFocus
                onFocus={(e) => e.target.select()}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => saveEdit(s.id)}
                onKeyDown={(e) => onEditKey(e, s.id)}
                aria-label="编辑步骤"
              />
            ) : (
              <span
                className={`mui-ap-name ${s.status === "done" ? "done" : ""}`}
                title="双击编辑"
                onDoubleClick={() => startEdit(s)}
              >{s.title}</span>
            )}
            {s.status === "failed" && (
              <button
                type="button"
                className="mui-ap-retry"
                onClick={() => emit(steps.map((x) => (x.id === s.id ? { ...x, status: "running" } : x)))}
              >重试</button>
            )}
            {s.elapsedLabel && <span className="mui-ap-elapsed">{s.elapsedLabel}</span>}
            <button
              type="button"
              className="mui-ap-del"
              aria-label={`删除「${s.title}」`}
              onClick={() => emit(steps.filter((x) => x.id !== s.id))}
            ><IconX size={13} /></button>
          </div>
        ))}
      </div>
      <button type="button" className="mui-ap-add" onClick={addStep}>+ 添加步骤</button>
    </div>
  );
}

const css = `
.mui-ap{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ap-in .25s ease-out both}
@keyframes mui-ap-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ap-head{display:flex;align-items:center;justify-content:space-between;height:44px;padding:0 16px}
.mui-ap-title{font-weight:600}
.mui-ap-count{font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ap-bar{height:3px;background:var(--mui-surface-2)}
.mui-ap-bar span{display:block;height:100%;background:var(--mui-blue);border-radius:0 99px 99px 0;transition:width .3s ease-out}
.mui-ap-list{padding:6px}
.mui-ap-empty{padding:14px 10px;color:var(--mui-muted);text-align:center}
.mui-ap-row{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;transition:background .15s ease-out,opacity .15s ease-out,box-shadow .15s ease-out;animation:mui-ap-in .2s ease-out both}
.mui-ap-row:hover{background:var(--mui-surface)}
.mui-ap-row.current{background:var(--mui-blue-soft)}
.mui-ap-row.dragging{opacity:.45;box-shadow:var(--mui-shadow);background:var(--mui-bg)}
.mui-ap-grip{display:grid;place-items:center;color:var(--mui-faint);cursor:grab;flex:none}
.mui-ap-grip:active{cursor:grabbing}
.mui-ap-status{display:grid;place-items:center;width:16px;height:16px;flex:none}
.mui-ap-spin{animation:mui-ap-rot .8s linear infinite}
@keyframes mui-ap-rot{to{transform:rotate(360deg)}}
.mui-ap-badge{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;color:#fff}
.mui-ap-badge.done{background:var(--mui-green)}
.mui-ap-badge.failed{background:var(--mui-red)}
.mui-ap-todo{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--mui-border-strong);box-sizing:border-box}
.mui-ap-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text}
.mui-ap-name.done{color:var(--mui-muted)}
.mui-ap-input{flex:1;min-width:0;height:26px;padding:0 8px;border:1px solid var(--mui-blue);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);font:inherit;font-size:13.5px;outline:none;box-shadow:0 0 0 3px var(--mui-blue-soft)}
.mui-ap-retry{flex:none;height:24px;padding:0 9px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-red);cursor:pointer;font:inherit;font-size:12px;font-weight:500;transition:background .15s ease-out,transform .15s ease-out}
.mui-ap-retry:hover{background:var(--mui-red-soft)}
.mui-ap-retry:active{transform:scale(.97)}
.mui-ap-elapsed{flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ap-del{display:grid;place-items:center;flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:pointer;opacity:0;transition:opacity .15s ease-out,color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ap-row:hover .mui-ap-del,.mui-ap-del:focus-visible{opacity:1}
.mui-ap-del:hover{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-ap-del:active{transform:scale(.97)}
.mui-ap-add{display:block;width:calc(100% - 12px);margin:0 6px 6px;height:34px;border:1px dashed var(--mui-border-strong);border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;transition:color .15s ease-out,border-color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ap-add:hover{color:var(--mui-text);border-color:var(--mui-faint);background:var(--mui-surface)}
.mui-ap-add:active{transform:scale(.97)}
`;
