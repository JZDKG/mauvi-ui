import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";
import { IconArcSpinner, IconCheck, IconPencil, IconX } from "./icons";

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
  <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
    {[2.5, 8, 13.5].map((y) => [2.5, 7.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
  </svg>
);

const sameOrder = (a: PlanStep[], b: PlanStep[]) =>
  a.length === b.length && a.every((item, i) => item.id === b[i]?.id);

export function AgentPlan({ steps: initial, running, onChange, title = "执行计划" }: AgentPlanProps) {
  const [steps, setSteps] = useState(initial);
  const [dragId, setDragId] = useState<string | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");

  const cancelled = useRef(false);
  const editingIdRef = useRef<string | null>(null);
  const seq = useRef(0);
  const latestStepsRef = useRef(steps);
  latestStepsRef.current = steps;

  const dragStartStepsRef = useRef<PlanStep[] | null>(null);
  const dragDroppedRef = useRef(false);
  const grabStartStepsRef = useRef<PlanStep[] | null>(null);
  const grabMovingRef = useRef(false);
  const handleRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const pendingFocusIdRef = useRef<string | null>(null);

  useEffect(() => {
    const focusId = pendingFocusIdRef.current;
    if (focusId) {
      pendingFocusIdRef.current = null;
      handleRefs.current.get(focusId)?.focus({ preventScroll: true });
      grabMovingRef.current = false;
    }
  }, [steps]);

  const emit = (next: PlanStep[]) => {
    latestStepsRef.current = next;
    setSteps(next);
    onChange?.(next);
  };
  const done = steps.filter((s) => s.status === "done").length;

  const startEdit = (step: PlanStep) => {
    cancelled.current = false;
    editingIdRef.current = step.id;
    setDraft(step.title);
    setEditingId(step.id);
  };
  const saveEdit = (id: string) => {
    if (cancelled.current) {
      cancelled.current = false;
      editingIdRef.current = null;
      setEditingId(null);
      return;
    }
    if (editingIdRef.current !== id) return;
    editingIdRef.current = null;
    const t = draft.trim();
    setEditingId(null);
    if (t) {
      const current = latestStepsRef.current;
      const target = current.find((s) => s.id === id);
      if (target && target.title !== t) {
        emit(current.map((s) => (s.id === id ? { ...s, title: t } : s)));
      }
    }
  };
  const onEditKey = (e: KeyboardEvent<HTMLInputElement>, id: string) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // 阻止输入法合成确认 Enter 误触发提交（含 Safari keyCode 229 回退）
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      saveEdit(id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cancelled.current = true;
      editingIdRef.current = null;
      setEditingId(null);
    }
  };
  const addStep = () => {
    const step: PlanStep = { id: `step-${Date.now()}-${seq.current++}`, title: "新步骤", status: "todo" };
    emit([...latestStepsRef.current, step]);
    startEdit(step);
  };

  // 拖拽中按行中线判断实时换位，避免不等高闪烁
  const onDragStart = (e: DragEvent, id: string) => {
    setGrabbedId(null);
    grabStartStepsRef.current = null;
    setDragId(id);
    dragStartStepsRef.current = latestStepsRef.current;
    dragDroppedRef.current = false;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };
  const onDragOver = (e: DragEvent<HTMLDivElement>, overId: string) => {
    if (!dragId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragId === overId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    setSteps((prev) => {
      const from = prev.findIndex((s) => s.id === dragId);
      const to = prev.findIndex((s) => s.id === overId);
      if (from < 0 || to < 0) return prev;
      if (from < to && e.clientY < midY) return prev;
      if (from > to && e.clientY > midY) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      latestStepsRef.current = next;
      return next;
    });
  };
  const onDrop = (e: DragEvent) => {
    if (!dragId) return;
    e.preventDefault();
    dragDroppedRef.current = true;
    const start = dragStartStepsRef.current;
    const current = latestStepsRef.current;
    dragStartStepsRef.current = null;
    setDragId(null);
    if (start && !sameOrder(start, current)) {
      onChange?.(current);
    }
  };
  const onDragEnd = () => {
    const start = dragStartStepsRef.current;
    const dropped = dragDroppedRef.current;
    dragStartStepsRef.current = null;
    dragDroppedRef.current = false;
    setDragId(null);
    if (!dropped && start && !sameOrder(start, latestStepsRef.current)) {
      latestStepsRef.current = start;
      setSteps(start);
    }
  };

  // 键盘排序（抓取 -> 上下移动 -> Space/Enter 放下，Esc 取消）
  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, step: PlanStep, index: number) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbedId === step.id) {
        const start = grabStartStepsRef.current;
        grabStartStepsRef.current = null;
        setGrabbedId(null);
        const current = latestStepsRef.current;
        if (start && !sameOrder(start, current)) {
          onChange?.(current);
          setAnnounce(`已将「${step.title}」放到第 ${index + 1} 项`);
        } else {
          setAnnounce(`已放下「${step.title}」`);
        }
      } else {
        grabStartStepsRef.current = latestStepsRef.current;
        setGrabbedId(step.id);
        setAnnounce(`已抓取「${step.title}」，当前第 ${index + 1} 项，按上下方向键移动，按空格或回车放下，按 Esc 取消`);
      }
      return;
    }
    if (grabbedId !== step.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      const start = grabStartStepsRef.current;
      grabStartStepsRef.current = null;
      setGrabbedId(null);
      if (start && !sameOrder(start, latestStepsRef.current)) {
        pendingFocusIdRef.current = step.id;
        latestStepsRef.current = start;
        setSteps(start);
      }
      setAnnounce(`已取消移动「${step.title}」`);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? -1 : 1;
      const current = latestStepsRef.current;
      const from = current.findIndex((s) => s.id === step.id);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= current.length) return;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      grabMovingRef.current = true;
      pendingFocusIdRef.current = step.id;
      latestStepsRef.current = next;
      setSteps(next);
      setAnnounce(`「${step.title}」已移至第 ${to + 1} 项，共 ${next.length} 项`);
    }
  };
  const onHandleBlur = (step: PlanStep) => {
    if (grabMovingRef.current || grabbedId !== step.id) return;
    const start = grabStartStepsRef.current;
    grabStartStepsRef.current = null;
    setGrabbedId(null);
    const current = latestStepsRef.current;
    if (start && !sameOrder(start, current)) {
      onChange?.(current);
    }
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
      <progress
        className="mui-ap-bar"
        value={done}
        max={Math.max(steps.length, 1)}
        aria-label={`${title}进度`}
      />
      <div className="mui-ap-list" onDragOver={(e) => { if (dragId) e.preventDefault(); }} onDrop={onDrop}>
        {steps.length === 0 && <div className="mui-ap-empty">暂无步骤</div>}
        {steps.map((s, i) => {
          const isGrabbed = grabbedId === s.id;
          return (
            <div
              key={s.id}
              className={`mui-ap-row ${dragId === s.id ? "dragging" : ""} ${isGrabbed ? "grabbed" : ""} ${running && s.status === "running" ? "current" : ""}`}
              draggable={editingId !== s.id}
              onDragStart={(e) => onDragStart(e, s.id)}
              onDragOver={(e) => onDragOver(e, s.id)}
              onDrop={onDrop}
              onDragEnd={onDragEnd}
            >
              <button
                ref={(el) => { handleRefs.current.set(s.id, el); }}
                type="button"
                className="mui-ap-grip"
                aria-pressed={isGrabbed}
                aria-label={`排序「${s.title}」（第 ${i + 1} 项）`}
                onKeyDown={(e) => onHandleKey(e, s, i)}
                onBlur={() => onHandleBlur(s)}
              ><Grip /></button>
              <span className="mui-ap-status" aria-hidden="true">{statusIcon(s)}</span>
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
                  onClick={() => emit(latestStepsRef.current.map((x) => (x.id === s.id ? { ...x, status: "running" } : x)))}
                >重试</button>
              )}
              {s.elapsedLabel && <span className="mui-ap-elapsed">{s.elapsedLabel}</span>}
              {editingId !== s.id && (
                <button
                  type="button"
                  className="mui-ap-action mui-ap-edit"
                  aria-label={`编辑「${s.title}」`}
                  onClick={() => startEdit(s)}
                ><IconPencil size={12} /></button>
              )}
              <button
                type="button"
                className="mui-ap-action mui-ap-del"
                aria-label={`删除「${s.title}」`}
                onClick={() => emit(latestStepsRef.current.filter((x) => x.id !== s.id))}
              ><IconX size={13} /></button>
            </div>
          );
        })}
      </div>
      <button type="button" className="mui-ap-add" onClick={addStep}>+ 添加步骤</button>
      <div className="mui-ap-sr" role="status" aria-live="polite" aria-atomic="true">{announce}</div>
    </div>
  );
}

const css = `
.mui-ap,.mui-ap *{box-sizing:border-box}
.mui-ap{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ap-in .25s ease-out both}
@keyframes mui-ap-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ap-head{display:flex;align-items:center;justify-content:space-between;gap:12px;height:44px;padding:0 16px}
.mui-ap-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.mui-ap-count{flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ap-bar{display:block;width:100%;height:3px;appearance:none;border:0;background:var(--mui-surface-2);overflow:clip}
.mui-ap-bar::-webkit-progress-bar{background:transparent}
.mui-ap-bar::-webkit-progress-value{background:var(--mui-blue);border-radius:0 99px 99px 0;transition:inline-size .3s ease-out}
.mui-ap-bar::-moz-progress-bar{background:var(--mui-blue);border-radius:0 99px 99px 0;transition:inline-size .3s ease-out}
.mui-ap-list{padding:6px}
.mui-ap-empty{padding:14px 10px;color:var(--mui-muted);text-align:center}
.mui-ap-row{display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:8px;transition:background .15s ease-out,opacity .15s ease-out,box-shadow .15s ease-out;animation:mui-ap-in .2s ease-out both}
.mui-ap-row:hover{background:var(--mui-surface)}
.mui-ap-row.current{background:var(--mui-blue-soft)}
.mui-ap-row.dragging{opacity:.45;box-shadow:var(--mui-shadow);background:var(--mui-bg)}
.mui-ap-row.grabbed{background:var(--mui-bg);box-shadow:var(--mui-shadow);outline:2px solid var(--mui-blue);outline-offset:-1px}
.mui-ap-grip{display:grid;place-items:center;width:16px;height:22px;padding:0;border:0;border-radius:4px;background:none;color:var(--mui-faint);cursor:grab;flex:none;touch-action:none;-webkit-user-select:none;user-select:none}
.mui-ap-grip:hover{color:var(--mui-muted)}
.mui-ap-grip:active{cursor:grabbing}
.mui-ap-grip:focus-visible,.mui-ap-retry:focus-visible,.mui-ap-action:focus-visible,.mui-ap-add:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ap-status{display:grid;place-items:center;width:16px;height:16px;flex:none}
.mui-ap-spin{animation:mui-ap-rot .8s linear infinite}
@keyframes mui-ap-rot{to{transform:rotate(360deg)}}
.mui-ap-badge{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;color:var(--mui-primary-text)}
.mui-ap-badge.done{background:var(--mui-green)}
.mui-ap-badge.failed{background:var(--mui-red)}
.mui-ap-todo{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--mui-border-strong)}
.mui-ap-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text}
.mui-ap-name.done{color:var(--mui-muted)}
.mui-ap-input{flex:1;min-width:0;height:26px;padding:0 8px;border:1px solid var(--mui-blue);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);font:inherit;font-size:13.5px;outline:none;box-shadow:0 0 0 3px var(--mui-blue-soft)}
@media (forced-colors: active){.mui-ap-input:focus-visible{outline:2px solid Highlight;outline-offset:1px}}
.mui-ap-retry{flex:none;height:24px;padding:0 9px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-red);cursor:pointer;font:inherit;font-size:12px;font-weight:500;transition:background .15s ease-out,transform .15s ease-out}
.mui-ap-retry:hover{background:var(--mui-red-soft)}
.mui-ap-retry:active{transform:scale(.97)}
.mui-ap-elapsed{flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ap-action{display:grid;place-items:center;flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:pointer;opacity:0;transition:opacity .15s ease-out,color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ap-row:hover .mui-ap-action,.mui-ap-row:focus-within .mui-ap-action,.mui-ap-action:focus-visible{opacity:1}
.mui-ap-edit:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ap-del:hover{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-ap-action:active{transform:scale(.97)}
@media (hover: none){.mui-ap-action{opacity:.7}}
.mui-ap-add{display:block;width:calc(100% - 12px);margin:0 6px 6px;height:34px;border:1px dashed var(--mui-border-strong);border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;transition:color .15s ease-out,border-color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ap-add:hover{color:var(--mui-text);border-color:var(--mui-faint);background:var(--mui-surface)}
.mui-ap-add:active{transform:scale(.97)}
.mui-ap-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
`;
