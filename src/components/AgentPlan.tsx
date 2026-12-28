// @dependency motion (motion/react)
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, Reorder, motion, useDragControls, useReducedMotion } from "motion/react";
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

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

// 六点拖拽手柄
const Grip = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
    {[2.5, 8, 13.5].map((y) => [2.5, 7.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" />))}
  </svg>
);

const sameOrder = (a: PlanStep[], b: PlanStep[]) =>
  a.length === b.length && a.every((item, i) => item.id === b[i]?.id);

interface PlanRowProps {
  step: PlanStep;
  index: number;
  isGrabbed: boolean;
  isDragging: boolean;
  isEditing: boolean;
  isCurrent: boolean;
  draft: string;
  reduceMotion: boolean | null;
  onDraftChange: (v: string) => void;
  onStartEdit: (step: PlanStep) => void;
  onSaveEdit: (id: string) => void;
  onEditKey: (e: KeyboardEvent<HTMLInputElement>, id: string) => void;
  onHandleKey: (e: KeyboardEvent<HTMLButtonElement>, step: PlanStep, index: number) => void;
  onHandleBlur: (step: PlanStep) => void;
  onHandleRef: (id: string, el: HTMLButtonElement | null) => void;
  onPointerDragSnapshot: () => void;
  onPointerDragStart: (id: string) => void;
  onPointerDragEnd: () => void;
  onRetry: (id: string) => void;
  onDelete: (id: string) => void;
}

function PlanRow({
  step: s,
  index: i,
  isGrabbed,
  isDragging,
  isEditing,
  isCurrent,
  draft,
  reduceMotion,
  onDraftChange,
  onStartEdit,
  onSaveEdit,
  onEditKey,
  onHandleKey,
  onHandleBlur,
  onHandleRef,
  onPointerDragSnapshot,
  onPointerDragStart,
  onPointerDragEnd,
  onRetry,
  onDelete,
}: PlanRowProps) {
  const dragControls = useDragControls();

  const statusIcon = () => {
    if (s.status === "running") return <IconArcSpinner size={16} className="mui-ap-spin" />;
    if (s.status === "done") return <span className="mui-ap-badge done"><IconCheck size={11} /></span>;
    if (s.status === "failed") return <span className="mui-ap-badge failed"><IconX size={11} /></span>;
    return <span className="mui-ap-todo" />;
  };

  return (
    <Reorder.Item
      value={s}
      as="div"
      dragListener={false}
      dragControls={dragControls}
      onDragStart={() => onPointerDragStart(s.id)}
      onDragEnd={onPointerDragEnd}
      className={`mui-ap-row ${isDragging ? "dragging" : ""} ${isGrabbed ? "grabbed" : ""} ${isCurrent ? "current" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, height: 0 }}
      animate={{
        opacity: 1,
        height: "auto",
        scale: isDragging ? 1.01 : 1,
      }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, overflow: "hidden" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              layout: { type: "spring", stiffness: 500, damping: 38, mass: 0.7 },
              opacity: { duration: 0.18, ease: EASE_OUT },
              height: { duration: 0.2, ease: EASE_OUT },
              scale: { duration: 0.14, ease: EASE_OUT },
            }
      }
      style={{ position: "relative", zIndex: isDragging ? 10 : isGrabbed ? 5 : 1 }}
    >
      <div className="mui-ap-row-inner">
        <button
          ref={(el) => onHandleRef(s.id, el)}
          type="button"
          className="mui-ap-grip"
          disabled={isEditing}
          aria-pressed={isGrabbed}
          aria-label={`排序「${s.title}」（第 ${i + 1} 项）`}
          onPointerDown={(e) => {
            if (isEditing || e.button !== 0) return;
            onPointerDragSnapshot();
            dragControls.start(e);
          }}
          onKeyDown={(e) => onHandleKey(e, s, i)}
          onBlur={() => onHandleBlur(s)}
        >
          <Grip />
        </button>

        <span className="mui-ap-status" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={s.status}
              className="mui-ap-status-icon"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.15, ease: EASE_OUT }}
            >
              {statusIcon()}
            </motion.span>
          </AnimatePresence>
        </span>

        {isEditing ? (
          <input
            className="mui-ap-input"
            value={draft}
            autoFocus
            onFocus={(e) => e.target.select()}
            onChange={(e) => onDraftChange(e.target.value)}
            onBlur={() => onSaveEdit(s.id)}
            onKeyDown={(e) => onEditKey(e, s.id)}
            aria-label="编辑步骤"
          />
        ) : (
          <span
            role="button"
            tabIndex={0}
            className={`mui-ap-name ${s.status === "done" ? "done" : ""}`}
            title="双击或按回车编辑"
            aria-label={`${s.title}，双击或按回车重命名`}
            onDoubleClick={() => onStartEdit(s)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "F2") {
                e.preventDefault();
                onStartEdit(s);
              }
            }}
          >
            {s.title}
          </span>
        )}

        {s.status === "failed" && (
          <button type="button" className="mui-ap-retry" onClick={() => onRetry(s.id)}>
            重试
          </button>
        )}

        {s.elapsedLabel && <span className="mui-ap-elapsed">{s.elapsedLabel}</span>}

        {!isEditing && (
          <button
            type="button"
            className="mui-ap-action mui-ap-edit"
            aria-label={`编辑「${s.title}」`}
            onClick={() => onStartEdit(s)}
          >
            <IconPencil size={12} />
          </button>
        )}

        <button
          type="button"
          className="mui-ap-action mui-ap-del"
          aria-label={`删除「${s.title}」`}
          onClick={() => onDelete(s.id)}
        >
          <IconX size={13} />
        </button>
      </div>
    </Reorder.Item>
  );
}

export function AgentPlan({ steps: initial, running, onChange, title = "执行计划" }: AgentPlanProps) {
  const reduceMotion = useReducedMotion();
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
  const total = steps.length;
  const ratio = total > 0 ? done / total : 0;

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
        setAnnounce(`已重命名为「${t}」`);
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
      setAnnounce("已取消重命名");
    }
  };

  const addStep = () => {
    const step: PlanStep = { id: `step-${Date.now()}-${seq.current++}`, title: "新步骤", status: "todo" };
    emit([...latestStepsRef.current, step]);
    startEdit(step);
    setAnnounce("已添加新步骤");
  };

  const deleteStep = (id: string) => {
    const target = latestStepsRef.current.find((x) => x.id === id);
    if (editingIdRef.current === id) {
      editingIdRef.current = null;
      setEditingId(null);
    }
    emit(latestStepsRef.current.filter((x) => x.id !== id));
    if (target) setAnnounce(`已删除「${target.title}」`);
  };

  const retryStep = (id: string) => {
    const target = latestStepsRef.current.find((x) => x.id === id);
    emit(latestStepsRef.current.map((x) => (x.id === id ? { ...x, status: "running" } : x)));
    if (target) setAnnounce(`正在重试「${target.title}」`);
  };

  const handlePointerDragSnapshot = () => {
    setGrabbedId(null);
    grabStartStepsRef.current = null;
    dragStartStepsRef.current = latestStepsRef.current;
  };

  const handlePointerDragStart = (id: string) => {
    if (!dragStartStepsRef.current) {
      dragStartStepsRef.current = latestStepsRef.current;
    }
    setDragId(id);
  };

  const handleReorder = (next: PlanStep[]) => {
    latestStepsRef.current = next;
    setSteps(next);
  };

  const handlePointerDragEnd = () => {
    const start = dragStartStepsRef.current;
    const current = latestStepsRef.current;
    dragStartStepsRef.current = null;
    setDragId(null);
    if (start && !sameOrder(start, current)) {
      onChange?.(current);
      setAnnounce("已更新步骤顺序");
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

  const enterTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: EASE_OUT };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-ap ${dragId ? "is-dragging" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <style>{muiTokens + css}</style>
        <div className="mui-ap-head">
          <span className="mui-ap-title">{title}</span>
          <span className="mui-ap-count" aria-label={`已完成 ${done}，共 ${total} 项`}>
            {done}/{total}
          </span>
        </div>

        <div
          className="mui-ap-bar"
          role="progressbar"
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={Math.max(total, 1)}
          aria-label={`${title}进度`}
        >
          <motion.div
            className={`mui-ap-bar-fill ${total > 0 && done === total ? "is-complete" : ""}`}
            initial={false}
            animate={{ scaleX: ratio }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 34, mass: 0.7 }
            }
          />
        </div>

        <div className="mui-ap-list">
          {steps.length === 0 ? (
            <div className="mui-ap-empty">暂无步骤</div>
          ) : (
            <Reorder.Group
              axis="y"
              values={steps}
              onReorder={handleReorder}
              as="div"
              className="mui-ap-group"
            >
              <AnimatePresence initial={false}>
                {steps.map((s, i) => (
                  <PlanRow
                    key={s.id}
                    step={s}
                    index={i}
                    isGrabbed={grabbedId === s.id}
                    isDragging={dragId === s.id}
                    isEditing={editingId === s.id}
                    isCurrent={Boolean(running && s.status === "running")}
                    draft={draft}
                    reduceMotion={reduceMotion}
                    onDraftChange={setDraft}
                    onStartEdit={startEdit}
                    onSaveEdit={saveEdit}
                    onEditKey={onEditKey}
                    onHandleKey={onHandleKey}
                    onHandleBlur={onHandleBlur}
                    onHandleRef={(id, el) => {
                      if (el) handleRefs.current.set(id, el);
                      else handleRefs.current.delete(id);
                    }}
                    onPointerDragSnapshot={handlePointerDragSnapshot}
                    onPointerDragStart={handlePointerDragStart}
                    onPointerDragEnd={handlePointerDragEnd}
                    onRetry={retryStep}
                    onDelete={deleteStep}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>
          )}
        </div>

        <button type="button" className="mui-ap-add" onClick={addStep}>
          + 添加步骤
        </button>
        <div className="mui-ap-sr" role="status" aria-live="polite" aria-atomic="true">
          {announce}
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-ap,.mui-ap *{box-sizing:border-box}
.mui-ap{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ap.is-dragging,.mui-ap.is-dragging *{cursor:grabbing!important}
.mui-ap-head{display:flex;align-items:center;justify-content:space-between;gap:12px;height:44px;padding:0 16px}
.mui-ap-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:14px}
.mui-ap-count{flex:none;font-family:var(--mui-mono);font-size:12px;font-weight:600;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ap-bar{position:relative;width:100%;height:3px;background:var(--mui-surface-2);overflow:hidden}
.mui-ap-bar-fill{width:100%;height:100%;background:var(--mui-blue);transform-origin:left center;transition:background .2s ease-out}
.mui-ap-bar-fill.is-complete{background:var(--mui-green)}
.mui-ap-list{padding:6px}
.mui-ap-group{position:relative;display:flex;flex-direction:column;gap:1px}
.mui-ap-empty{padding:18px 10px;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-ap-row{border-radius:8px;background:transparent;transition:background .15s ease-out,box-shadow .15s ease-out}
.mui-ap-row-inner{display:flex;align-items:center;gap:8px;padding:7px 8px;min-height:36px}
.mui-ap-row:hover{background:var(--mui-surface)}
.mui-ap-row.current{background:var(--mui-blue-soft)}
.mui-ap-row.dragging{background:var(--mui-panel);box-shadow:0 4px 16px rgba(0,0,0,.1),0 0 0 1px var(--mui-border)}
[data-theme="dark"] .mui-ap-row.dragging{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 1px var(--mui-border-strong)}
.mui-ap-row.grabbed{background:var(--mui-panel);box-shadow:var(--mui-shadow);outline:2px solid var(--mui-blue);outline-offset:-1px}
.mui-ap-grip{display:grid;place-items:center;width:18px;height:24px;padding:0;border:0;border-radius:4px;background:none;color:var(--mui-faint);cursor:grab;flex:none;touch-action:none;-webkit-user-select:none;user-select:none;transition:color .14s ease-out,background .14s ease-out}
.mui-ap-grip:hover:not(:disabled){color:var(--mui-muted);background:var(--mui-surface-2)}
.mui-ap-grip:active:not(:disabled){cursor:grabbing}
.mui-ap-grip:disabled{opacity:.35;cursor:default}
.mui-ap-grip:focus-visible,.mui-ap-name:focus-visible,.mui-ap-retry:focus-visible,.mui-ap-action:focus-visible,.mui-ap-add:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ap-status{display:grid;place-items:center;width:16px;height:16px;flex:none}
.mui-ap-status-icon{display:grid;place-items:center;width:16px;height:16px}
.mui-ap-spin{animation:mui-ap-rot .8s linear infinite}
@keyframes mui-ap-rot{to{transform:rotate(360deg)}}
.mui-ap-badge{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;color:var(--mui-primary-text)}
.mui-ap-badge.done{background:var(--mui-green)}
.mui-ap-badge.failed{background:var(--mui-red)}
.mui-ap-todo{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--mui-border-strong)}
.mui-ap-name{flex:1;min-width:0;border-radius:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text;padding:0 2px}
.mui-ap-name.done{color:var(--mui-muted);text-decoration:line-through;text-decoration-color:var(--mui-border-strong)}
.mui-ap-input{flex:1;min-width:0;height:26px;padding:0 8px;border:1px solid var(--mui-blue);border-radius:7px;background:var(--mui-panel);color:var(--mui-text);font:inherit;font-size:13.5px;outline:none;box-shadow:0 0 0 3px var(--mui-blue-soft)}
@media (forced-colors: active){.mui-ap-input:focus-visible{outline:2px solid Highlight;outline-offset:1px}}
.mui-ap-retry{flex:none;height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-red);cursor:pointer;font:inherit;font-size:12px;font-weight:500;transition:background .15s ease-out,transform .14s ease-out}
.mui-ap-retry:hover{background:var(--mui-red-soft)}
.mui-ap-retry:active{transform:scale(.97)}
.mui-ap-elapsed{flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ap-action{display:grid;place-items:center;flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:pointer;opacity:0;transition:opacity .15s ease-out,color .15s ease-out,background .15s ease-out,transform .14s ease-out}
.mui-ap-row:hover .mui-ap-action,.mui-ap-row:focus-within .mui-ap-action,.mui-ap-action:focus-visible{opacity:1}
.mui-ap-edit:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ap-del:hover{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-ap-action:active{transform:scale(.97)}
@media (hover: none){.mui-ap-action{opacity:.75}}
.mui-ap-add{display:block;width:calc(100% - 12px);margin:0 6px 6px;height:34px;border:1px dashed var(--mui-border-strong);border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:color .15s ease-out,border-color .15s ease-out,background .15s ease-out,transform .14s ease-out}
.mui-ap-add:hover{color:var(--mui-text);border-color:var(--mui-faint);background:var(--mui-surface)}
.mui-ap-add:active{transform:scale(.97)}
.mui-ap-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-ap-spin{animation:none}
  .mui-ap-row,.mui-ap-grip,.mui-ap-retry,.mui-ap-action,.mui-ap-add,.mui-ap-bar-fill{transition:none}
}
`;
