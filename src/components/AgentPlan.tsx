// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, Reorder, motion, useDragControls } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { StepCard, type DraftStepsProps } from "./plan-steps.js";
import { PlanSnapshot, type SnapshotStep } from "./plan-snapshot.js";
import { IconArcSpinner, IconCheck, IconPencil, IconX } from "./icons";

export type PlanStepStatus = "todo" | "running" | "done" | "failed";
export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  elapsedLabel?: string;
}

export interface AgentPlanLabels {
  statusTodo?: string;
  statusRunning?: string;
  statusDone?: string;
  statusFailed?: string;
  title?: string;
  reorderAria?: (stepTitle: string, position: number) => string;
  editInputAria?: string;
  editHintTitle?: string;
  renameStepAria?: (stepTitle: string) => string;
  retry?: string;
  editStepAria?: (stepTitle: string) => string;
  deleteStepAria?: (stepTitle: string) => string;
  newStepDefaultTitle?: string;
  countAria?: (done: number, total: number) => string;
  progressAria?: (planTitle: string) => string;
  empty?: string;
  addStep?: string;
  renamedAnnouncement?: (newTitle: string) => string;
  renameCancelledAnnouncement?: string;
  addedAnnouncement?: string;
  deletedAnnouncement?: (stepTitle: string) => string;
  retryingAnnouncement?: (stepTitle: string) => string;
  orderUpdatedAnnouncement?: string;
  droppedAtAnnouncement?: (stepTitle: string, position: number) => string;
  droppedUnchangedAnnouncement?: (stepTitle: string) => string;
  grabbedAnnouncement?: (stepTitle: string, position: number) => string;
  moveCancelledAnnouncement?: (stepTitle: string) => string;
  movedToAnnouncement?: (stepTitle: string, position: number, total: number) => string;
}

interface LegacyPlanProps {
  mode?: "classic";
  readOnly?: boolean;
  locale?: "zh" | "en";
  /** 初始步骤，内部 state 管理后续增删改与排序 */
  steps: PlanStep[];
  /** 执行中：当前 running 步高亮浅蓝底 */
  running?: boolean;
  onChange?: (steps: PlanStep[]) => void;
  title?: string;
  labels?: AgentPlanLabels;
}

const DEFAULT_LABELS: Required<AgentPlanLabels> = {
  title: "Execution Plan",
  statusTodo: "To do",
  statusRunning: "Running",
  statusDone: "Completed",
  statusFailed: "Failed",
  reorderAria: (stepTitle, position) => `Reorder "${stepTitle}" (item ${position})`,
  editInputAria: "Edit step",
  editHintTitle: "Double-click or press Enter to edit",
  renameStepAria: (stepTitle) => `${stepTitle}, double-click or press Enter to rename`,
  retry: "Retry",
  editStepAria: (stepTitle) => `Edit "${stepTitle}"`,
  deleteStepAria: (stepTitle) => `Delete "${stepTitle}"`,
  newStepDefaultTitle: "New step",
  countAria: (done, total) => `${done} of ${total} completed`,
  progressAria: (planTitle) => `${planTitle} progress`,
  empty: "No steps yet",
  addStep: "+ Add step",
  renamedAnnouncement: (newTitle) => `Renamed to "${newTitle}"`,
  renameCancelledAnnouncement: "Rename cancelled",
  addedAnnouncement: "Added new step",
  deletedAnnouncement: (stepTitle) => `Deleted "${stepTitle}"`,
  retryingAnnouncement: (stepTitle) => `Retrying "${stepTitle}"`,
  orderUpdatedAnnouncement: "Step order updated",
  droppedAtAnnouncement: (stepTitle, position) => `Placed "${stepTitle}" at item ${position}`,
  droppedUnchangedAnnouncement: (stepTitle) => `Dropped "${stepTitle}"`,
  grabbedAnnouncement: (stepTitle, position) =>
    `Grabbed "${stepTitle}", item ${position}. Use Up and Down arrow keys to move, Space or Enter to drop, Escape to cancel`,
  moveCancelledAnnouncement: (stepTitle) => `Cancelled moving "${stepTitle}"`,
  movedToAnnouncement: (stepTitle, position, total) =>
    `Moved "${stepTitle}" to item ${position} of ${total}`,
};

const EASE_OUT = muiMotion.ease.out;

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
  L: Required<AgentPlanLabels>;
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
  L,
}: PlanRowProps) {
  const dragControls = useDragControls();

  const statusLabels: Record<PlanStepStatus, string> = {
    todo: L.statusTodo,
    running: L.statusRunning,
    done: L.statusDone,
    failed: L.statusFailed,
  };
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
              layout: muiMotion.spring.snappy,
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
          aria-label={L.reorderAria(s.title, i + 1)}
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

        <span className="mui-ap-status" role="img" aria-label={statusLabels[s.status]}>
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
            aria-label={L.editInputAria}
          />
        ) : (
          <span
            role="button"
            tabIndex={0}
            className={`mui-ap-name ${s.status === "done" ? "done" : ""}`}
            title={L.editHintTitle}
            aria-label={L.renameStepAria(s.title)}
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
            {L.retry}
          </button>
        )}

        {s.elapsedLabel && <span className="mui-ap-elapsed">{s.elapsedLabel}</span>}

        {!isEditing && (
          <button
            type="button"
            className="mui-ap-action mui-ap-edit"
            aria-label={L.editStepAria(s.title)}
            onClick={() => onStartEdit(s)}
          >
            <IconPencil size={12} />
          </button>
        )}

        <button
          type="button"
          className="mui-ap-action mui-ap-del"
          aria-label={L.deleteStepAria(s.title)}
          onClick={() => onDelete(s.id)}
        >
          <IconX size={13} />
        </button>
      </div>
    </Reorder.Item>
  );
}

function ClassicPlan({ steps: initial, running, onChange, title: titleProp, labels }: LegacyPlanProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const reduceMotion = useHydratedReducedMotion();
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
        setAnnounce(L.renamedAnnouncement(t));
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
      setAnnounce(L.renameCancelledAnnouncement);
    }
  };

  const addStep = () => {
    const step: PlanStep = { id: `step-${Date.now()}-${seq.current++}`, title: L.newStepDefaultTitle, status: "todo" };
    emit([...latestStepsRef.current, step]);
    startEdit(step);
    setAnnounce(L.addedAnnouncement);
  };

  const deleteStep = (id: string) => {
    const target = latestStepsRef.current.find((x) => x.id === id);
    if (editingIdRef.current === id) {
      editingIdRef.current = null;
      setEditingId(null);
    }
    emit(latestStepsRef.current.filter((x) => x.id !== id));
    if (target) setAnnounce(L.deletedAnnouncement(target.title));
  };

  const retryStep = (id: string) => {
    const target = latestStepsRef.current.find((x) => x.id === id);
    emit(latestStepsRef.current.map((x) => (x.id === id ? { ...x, status: "running" } : x)));
    if (target) setAnnounce(L.retryingAnnouncement(target.title));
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
      setAnnounce(L.orderUpdatedAnnouncement);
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
          setAnnounce(L.droppedAtAnnouncement(step.title, index + 1));
        } else {
          setAnnounce(L.droppedUnchangedAnnouncement(step.title));
        }
      } else {
        grabStartStepsRef.current = latestStepsRef.current;
        setGrabbedId(step.id);
        setAnnounce(L.grabbedAnnouncement(step.title, index + 1));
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
      setAnnounce(L.moveCancelledAnnouncement(step.title));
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
      setAnnounce(L.movedToAnnouncement(step.title, to + 1, next.length));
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
        <ComponentStyles name="AgentPlan" css={css} />
        <div className="mui-ap-head">
          <span className="mui-ap-title">{title}</span>
          <span className="mui-ap-count" aria-label={L.countAria(done, total)}>
            {done}/{total}
          </span>
        </div>

        <div
          className="mui-ap-bar"
          role="progressbar"
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={Math.max(total, 1)}
          aria-label={L.progressAria(title)}
        >
          <motion.div
            className={`mui-ap-bar-fill ${total > 0 && done === total ? "is-complete" : ""}`}
            initial={false}
            animate={{ scaleX: ratio }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : muiMotion.spring.gentle
            }
          />
        </div>

        <div className="mui-ap-list">
          {steps.length === 0 ? (
            <div className="mui-ap-empty">{L.empty}</div>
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
                    L={L}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>
          )}
        </div>

        <button type="button" className="mui-ap-add" onClick={addStep}>
          {L.addStep}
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
.mui-ap{container:mui-ap / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ap.is-dragging,.mui-ap.is-dragging *{cursor:grabbing!important}
.mui-ap-head{display:flex;align-items:center;justify-content:space-between;gap:12px;height:44px;padding:0 16px}
.mui-ap-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--mui-weight-medium);font-size:14px}
.mui-ap-count{flex:none;font-family:var(--mui-mono);font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ap-bar{position:relative;width:100%;height:3px;background:var(--mui-surface-2);overflow:hidden}
.mui-ap-bar-fill{width:100%;height:100%;background:var(--mui-blue);transform-origin:left center;transition:background var(--mui-dur-base) var(--mui-ease-out)}
.mui-ap-bar-fill.is-complete{background:var(--mui-green)}
.mui-ap-list{padding:6px}
.mui-ap-group{position:relative;display:flex;flex-direction:column;gap:1px}
.mui-ap-empty{padding:18px 10px;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-ap-row{border-radius:8px;background:transparent;transition:background var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ap-row-inner{display:flex;align-items:center;gap:8px;padding:4px 8px;min-height:36px}
.mui-ap-row:hover{background:var(--mui-surface)}
.mui-ap-row.current{background:var(--mui-blue-soft)}
.mui-ap-row.dragging{background:var(--mui-panel);box-shadow:0 4px 16px rgba(0,0,0,.1),0 0 0 1px var(--mui-border)}
:is(.dark,[data-theme="dark"]) .mui-ap-row.dragging{box-shadow:0 6px 20px rgba(0,0,0,.45),0 0 0 1px var(--mui-border-strong)}
.mui-ap-row.grabbed{background:var(--mui-panel);box-shadow:var(--mui-shadow);outline:2px solid var(--mui-focus);outline-offset:-1px}
.mui-ap-grip{display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:4px;background:none;color:var(--mui-faint);cursor:grab;flex:none;touch-action:none;-webkit-user-select:none;user-select:none;transition:color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ap-grip:hover:not(:disabled){color:var(--mui-muted);background:var(--mui-surface-2)}
.mui-ap-grip:active:not(:disabled){cursor:grabbing}
.mui-ap-grip:disabled{opacity:.35;cursor:default}
.mui-ap-grip:focus-visible,.mui-ap-name:focus-visible,.mui-ap-retry:focus-visible,.mui-ap-action:focus-visible,.mui-ap-add:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ap-status{display:grid;place-items:center;width:16px;height:16px;flex:none}
.mui-ap-status-icon{display:grid;place-items:center;width:16px;height:16px}
.mui-ap-spin{animation:mui-ap-rot .8s linear infinite}
@keyframes mui-ap-rot{to{transform:rotate(360deg)}}
.mui-ap-badge{display:grid;place-items:center;width:16px;height:16px;border-radius:50%;color:var(--mui-primary-text)}
.mui-ap-badge.done{background:var(--mui-green)}
.mui-ap-badge.failed{background:var(--mui-red)}
.mui-ap-todo{width:14px;height:14px;border-radius:50%;border:1.5px solid var(--mui-border-strong)}
.mui-ap-name{flex:1;min-width:0;min-height:24px;line-height:24px;border-radius:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:text;padding:0 2px}
.mui-ap-name.done{color:var(--mui-muted);text-decoration:line-through;text-decoration-color:var(--mui-border-strong)}
.mui-ap-input{flex:1;min-width:0;height:26px;padding:0 8px;border:1px solid var(--mui-blue);border-radius:7px;background:var(--mui-panel);color:var(--mui-text);font:inherit;font-size:13.5px;outline:none;box-shadow:0 0 0 3px var(--mui-blue-soft)}
@media (forced-colors: active){.mui-ap-input:focus-visible{outline:2px solid Highlight;outline-offset:1px}}
.mui-ap-retry{flex:none;height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-red);cursor:pointer;font:inherit;font-size:12px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ap-retry:hover{background:var(--mui-red-soft)}
.mui-ap-retry:active{transform:scale(.97)}
.mui-ap-elapsed{flex:none;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ap-action{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:pointer;opacity:0;transition:opacity var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out),transform .14s ease-out}
@container mui-ap (max-width:370px){
  .mui-ap-row-inner{display:grid;grid-template-columns:32px 16px minmax(0,1fr) auto 26px 26px;gap:4px 6px}
  .mui-ap-name,.mui-ap-input{grid-column:3/-1}
  .mui-ap-name{white-space:normal;overflow-wrap:anywhere;line-height:1.45;min-height:0;padding-block:3px}
  .mui-ap-elapsed{grid-row:2;grid-column:3;padding-left:2px}
  .mui-ap-retry{grid-row:2;grid-column:4}
  .mui-ap-action{grid-row:2;opacity:1}
  .mui-ap-edit{grid-column:5}
  .mui-ap-del{grid-column:6}
}
.mui-ap-row:hover .mui-ap-action,.mui-ap-row:focus-within .mui-ap-action,.mui-ap-action:focus-visible{opacity:1}
.mui-ap-edit:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ap-del:hover{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-ap-action:active{transform:scale(.97)}
@media (hover: none){.mui-ap-action{opacity:.75}}
.mui-ap-add{display:block;width:calc(100% - 12px);margin:0 6px 6px;height:34px;border:1px dashed var(--mui-border-strong);border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ap-add:hover{color:var(--mui-text);border-color:var(--mui-faint);background:var(--mui-surface)}
.mui-ap-add:active{transform:scale(.97)}
.mui-ap-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-ap-spin{animation:none}
  .mui-ap-row,.mui-ap-grip,.mui-ap-retry,.mui-ap-action,.mui-ap-add,.mui-ap-bar-fill{transition:none}
}
`;

export interface TaskProgressStep {
  id: string;
  description: string;
  status: "pending" | "in_progress" | "completed";
}
export interface ProgressPlanProps {
  mode: "progress";
  steps: readonly TaskProgressStep[];
  title?: string;
  locale?: "zh" | "en";
  className?: string;
}
export type AgentPlanProps = LegacyPlanProps | ProgressPlanProps | (DraftStepsProps & { mode: "plan" });

export function AgentPlan(props: AgentPlanProps) {
  if (props.mode === "plan") return <StepCard {...props} />;
  if (props.mode !== "progress" && !props.readOnly) return <ClassicPlan {...props} />;
  const zh = props.locale === "zh";
  const steps: SnapshotStep[] =
    props.mode === "progress"
      ? props.steps.map((step) => ({
          id: step.id,
          title: step.description,
          status: step.status === "completed" ? "done" : step.status === "in_progress" ? "active" : "pending",
        }))
      : props.steps.map((s) => ({
          id: s.id,
          title: s.title,
          detail: s.elapsedLabel,
          status: s.status === "todo" ? "pending" : s.status === "running" ? "active" : s.status,
        }));
  return (
    <PlanSnapshot
      title={
        props.title ??
        (props.mode !== "progress" && props.labels?.title
          ? props.labels.title
          : zh
            ? "任务进度"
            : "Task progress")
      }
      locale={props.locale}
      className={props.mode === "progress" ? props.className : undefined}
      steps={steps}
    />
  );
}
