// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconX } from "./icons";

export type QueuePriority = "high" | "normal" | "low";
export type QueueWorkerStatus = "idle" | "busy";

export interface QueueTask {
  id: string;
  title: string;
  priority: QueuePriority;
  /** 预计耗时文案，如「约 3 分钟」 */
  eta: string;
  /** 指定执行者时优先使用此稳定 ID，目标忙碌或缺失则等待。 */
  workerId?: string;
  /** 兼容原有展示名。未传 workerId 时按 ID 或唯一名称匹配。 */
  agent?: string;
}

export interface QueueWorker {
  id: string;
  name: string;
  status: QueueWorkerStatus;
  currentTask?: string;
}

export interface AgentQueueLabels {
  title?: string;
  pendingCount?: (count: number) => string;
  pausedState?: string;
  runningState?: string;
  pauseSwitchAria?: string;
  workersHeading?: string;
  workerBusyFallback?: string;
  workerIdleText?: string;
  workerBusyBadge?: string;
  workerIdleBadge?: string;
  queueHeading?: string;
  claimNext?: string;
  claimDisabledPaused?: string;
  claimDisabledNoIdle?: string;
  claimDisabledEmpty?: string;
  claimDisabledTarget?: (name: string) => string;
  emptyQueue?: string;
  anyAgentPrefix?: string;
  priorityHigh?: string;
  priorityNormal?: string;
  priorityLow?: string;
  reorderAria?: (taskTitle: string, position: number) => string;
  removeTaskAria?: (taskTitle: string) => string;
  removeTaskTitle?: string;
  pausedNote?: string;
  assignedAnnouncement?: (taskTitle: string, workerName: string) => string;
  removedAnnouncement?: (taskTitle: string) => string;
  droppedAtAnnouncement?: (taskTitle: string, position: number) => string;
  droppedUnchangedAnnouncement?: (taskTitle: string) => string;
  grabbedAnnouncement?: (taskTitle: string, position: number) => string;
  moveCancelledAnnouncement?: (taskTitle: string) => string;
  movedToAnnouncement?: (taskTitle: string, position: number, total: number) => string;
}

export interface AgentQueueProps {
  tasks?: QueueTask[];
  workers?: QueueWorker[];
  paused?: boolean;
  title?: string;
  onReorder?: (tasks: QueueTask[]) => void;
  onTogglePause?: (paused: boolean) => void;
  onAssign?: (task: QueueTask, worker: QueueWorker) => void;
  /** 移除等待队列中的单条任务时回调，参数为任务 id */
  onRemove?: (id: string) => void;
  labels?: AgentQueueLabels;
}

const DEFAULT_LABELS: Required<AgentQueueLabels> = {
  title: "Dispatch Queue",
  pendingCount: (count) => `${count} pending`,
  pausedState: "Paused",
  runningState: "Running",
  pauseSwitchAria: "Pause queue",
  workersHeading: "Worker Slots",
  workerBusyFallback: "Running…",
  workerIdleText: "Idle, ready for tasks",
  workerBusyBadge: "Busy",
  workerIdleBadge: "Idle",
  queueHeading: "Waiting Queue",
  claimNext: "Claim next",
  claimDisabledPaused: "Queue is paused",
  claimDisabledNoIdle: "No idle worker slots",
  claimDisabledEmpty: "Queue is empty",
  claimDisabledTarget: (name) => `Waiting for ${name} to become available`,
  emptyQueue: "Queue is clear — all tasks have been dispatched",
  anyAgentPrefix: "Any agent · ",
  priorityHigh: "High",
  priorityNormal: "Normal",
  priorityLow: "Low",
  reorderAria: (taskTitle, position) => `Reorder "${taskTitle}" (position ${position})`,
  removeTaskAria: (taskTitle) => `Remove "${taskTitle}"`,
  removeTaskTitle: "Remove task",
  pausedNote: "Queue is paused. Resume to dispatch waiting tasks.",
  assignedAnnouncement: (taskTitle, workerName) => `Assigned "${taskTitle}" to ${workerName}`,
  removedAnnouncement: (taskTitle) => `Removed "${taskTitle}" from queue`,
  droppedAtAnnouncement: (taskTitle, position) => `Placed "${taskTitle}" at position ${position}`,
  droppedUnchangedAnnouncement: (taskTitle) => `Dropped "${taskTitle}"`,
  grabbedAnnouncement: (taskTitle, position) =>
    `Grabbed "${taskTitle}", position ${position}. Use Up and Down arrow keys to move, Space or Enter to drop, Escape to cancel`,
  moveCancelledAnnouncement: (taskTitle) => `Cancelled moving "${taskTitle}"`,
  movedToAnnouncement: (taskTitle, position, total) =>
    `Moved "${taskTitle}" to position ${position} of ${total}`,
};

const EMPTY_TASKS: QueueTask[] = [];
const EMPTY_WORKERS: QueueWorker[] = [];

function findTarget(task: QueueTask, workers: QueueWorker[]) {
  if (task.workerId !== undefined) return workers.find((worker) => worker.id === task.workerId);
  if (!task.agent) return undefined;
  const byId = workers.find((worker) => worker.id === task.agent);
  if (byId) return byId;
  const candidates = workers.filter((worker) => worker.name === task.agent);
  return candidates.length === 1 ? candidates[0] : undefined;
}

const AVATAR_COLORS: CSSProperties[] = [
  { background: "var(--mui-purple-soft)", color: "var(--mui-purple)" },
  { background: "var(--mui-blue-soft)", color: "var(--mui-blue)" },
  { background: "var(--mui-green-soft)", color: "var(--mui-green-text)" },
  { background: "var(--mui-amber-soft)", color: "var(--mui-aq-amber-text)" },
];

const EASE_OUT = muiMotion.ease.out;
const ROW_SPRING = muiMotion.spring.snappy;
const SWITCH_SPRING = muiMotion.spring.snappy;

const GripIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="5.5" cy="3.5" r="1.15" />
    <circle cx="10.5" cy="3.5" r="1.15" />
    <circle cx="5.5" cy="8" r="1.15" />
    <circle cx="10.5" cy="8" r="1.15" />
    <circle cx="5.5" cy="12.5" r="1.15" />
    <circle cx="10.5" cy="12.5" r="1.15" />
  </svg>
);

const sameOrder = (a: QueueTask[], b: QueueTask[]) =>
  a.length === b.length && a.every((t, i) => t.id === b[i]?.id);

const tasksSignature = (list: QueueTask[]) =>
  JSON.stringify(list.map((t) => [t.id, t.title, t.priority, t.eta, t.agent, t.workerId]));

const workersSignature = (list: QueueWorker[]) =>
  JSON.stringify(list.map((w) => [w.id, w.name, w.status, w.currentTask]));

export function AgentQueue({
  tasks: tasksProp = EMPTY_TASKS,
  workers: workersProp = EMPTY_WORKERS,
  paused: pausedProp = false,
  title: titleProp,
  onReorder,
  onTogglePause,
  onAssign,
  onRemove,
  labels,
}: AgentQueueProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const priorityLabels: Record<QueuePriority, string> = {
    high: L.priorityHigh,
    normal: L.priorityNormal,
    low: L.priorityLow,
  };
  const uid = useId();
  const reduceMotion = useHydratedReducedMotion();
  const [queue, setQueue] = useState<QueueTask[]>(tasksProp);
  const [workers, setWorkers] = useState<QueueWorker[]>(workersProp);
  const [paused, setPaused] = useState(pausedProp);
  const [dragId, setDragId] = useState<string | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const timers = useRef<number[]>([]);
  const claimingRef = useRef(false);
  const queueRef = useRef(queue);
  queueRef.current = queue;

  const prevTasksSigRef = useRef(tasksSignature(tasksProp));
  const prevWorkersSigRef = useRef(workersSignature(workersProp));
  const dragStartRef = useRef<QueueTask[] | null>(null);
  const dragDroppedRef = useRef(false);
  const grabStartRef = useRef<QueueTask[] | null>(null);
  const grabMovingRef = useRef(false);
  const handleRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const removeRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const pauseSwitchRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocusIdRef = useRef<string | null>(null);
  const pendingRemoveFocusIdRef = useRef<string | null>(null);
  const pendingEmptyFocusRef = useRef(false);

  useEffect(() => {
    setPaused(pausedProp);
  }, [pausedProp]);

  useEffect(() => {
    const nextSig = tasksSignature(tasksProp);
    if (nextSig !== prevTasksSigRef.current) {
      prevTasksSigRef.current = nextSig;
      // 上游更改队列后取消未提交排序，旧快照不能再覆盖新增或移除的任务。
      dragStartRef.current = null;
      grabStartRef.current = null;
      dragDroppedRef.current = false;
      grabMovingRef.current = false;
      pendingFocusIdRef.current = null;
      setDragId(null);
      setGrabbedId(null);
      queueRef.current = tasksProp;
      setQueue(tasksProp);
    }
  }, [tasksProp]);

  useEffect(() => {
    const nextSig = workersSignature(workersProp);
    if (nextSig !== prevWorkersSigRef.current) {
      prevWorkersSigRef.current = nextSig;
      setWorkers(workersProp);
    }
  }, [workersProp]);

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
      claimingRef.current = false;
    };
  }, []);

  useEffect(() => {
    const focusId = pendingFocusIdRef.current;
    if (focusId) {
      pendingFocusIdRef.current = null;
      handleRefs.current.get(focusId)?.focus({ preventScroll: true });
      grabMovingRef.current = false;
    }
    const removeFocusId = pendingRemoveFocusIdRef.current;
    if (removeFocusId) {
      pendingRemoveFocusIdRef.current = null;
      removeRefs.current.get(removeFocusId)?.focus({ preventScroll: true });
    }
    if (pendingEmptyFocusRef.current) {
      pendingEmptyFocusRef.current = false;
      pauseSwitchRef.current?.focus({ preventScroll: true });
    }
  }, [queue]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      fn();
    }, ms);
    timers.current.push(id);
  };

  const head = queue[0];
  const target = head && findTarget(head, workers);
  const constrained = head && (head.workerId !== undefined || !!head.agent);
  const idleWorker = constrained
    ? target?.status === "idle" ? target : undefined
    : workers.find((worker) => worker.status === "idle");
  const waitingFor = constrained && !idleWorker && !paused
    ? L.claimDisabledTarget(target?.name ?? head.agent ?? head.workerId ?? "")
    : undefined;
  const canClaim = !paused && !!head && !!idleWorker;

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    onTogglePause?.(next);
  };

  const claimNext = () => {
    if (!canClaim || !idleWorker || claimingRef.current) return;
    claimingRef.current = true;
    setGrabbedId(null);
    grabStartRef.current = null;
    const task = queue[0];
    const worker = idleWorker;
    // AnimatePresence mode="popLayout" handles smooth row exit while siblings glide up
    setQueue((q) => q.filter((t) => t.id !== task.id));
    setWorkers((ws) =>
      ws.map((w) =>
        w.id === worker.id
          ? { ...w, status: "busy" as const, currentTask: task.title }
          : w,
      ),
    );
    setHighlightId(worker.id);
    setAnnounce(L.assignedAnnouncement(task.title, worker.name));
    onAssign?.(task, worker);
    schedule(() => {
      claimingRef.current = false;
    }, 120);
    schedule(() => setHighlightId((cur) => (cur === worker.id ? null : cur)), 1400);
  };

  const removeTask = (task: QueueTask) => {
    const current = queueRef.current;
    const idx = current.findIndex((t) => t.id === task.id);
    if (idx < 0) return;
    if (grabbedId === task.id) {
      setGrabbedId(null);
      grabStartRef.current = null;
    }
    if (dragId === task.id) {
      setDragId(null);
      dragStartRef.current = null;
    }
    const next = current.filter((t) => t.id !== task.id);
    if (removeRefs.current.get(task.id) === document.activeElement) {
      if (next.length > 0) {
        pendingRemoveFocusIdRef.current = next[Math.min(idx, next.length - 1)].id;
      } else {
        pendingEmptyFocusRef.current = true;
      }
    }
    queueRef.current = next;
    setQueue(next);
    setAnnounce(L.removedAnnouncement(task.title));
    onRemove?.(task.id);
  };

  const onDragStartRow = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    setGrabbedId(null);
    grabStartRef.current = null;
    setDragId(taskId);
    dragStartRef.current = queueRef.current;
    dragDroppedRef.current = false;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
  };

  const onDragOverRow = (e: DragEvent<HTMLDivElement>, overId: string) => {
    if (!dragId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragId === overId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    setQueue((q) => {
      const from = q.findIndex((t) => t.id === dragId);
      const to = q.findIndex((t) => t.id === overId);
      if (from < 0 || to < 0) return q;
      if (from < to && e.clientY < midY) return q;
      if (from > to && e.clientY > midY) return q;
      const next = [...q];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      queueRef.current = next;
      return next;
    });
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!dragId) return;
    e.preventDefault();
    dragDroppedRef.current = true;
    const start = dragStartRef.current;
    const current = queueRef.current;
    dragStartRef.current = null;
    setDragId(null);
    if (start && !sameOrder(start, current)) {
      onReorder?.(current);
    }
  };

  const onDragEnd = () => {
    const start = dragStartRef.current;
    const dropped = dragDroppedRef.current;
    dragStartRef.current = null;
    dragDroppedRef.current = false;
    setDragId(null);
    if (!dropped && start && !sameOrder(start, queueRef.current)) {
      queueRef.current = start;
      setQueue(start);
    }
  };

  const onHandleKey = (e: KeyboardEvent<HTMLButtonElement>, task: QueueTask, index: number) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbedId === task.id) {
        const start = grabStartRef.current;
        grabStartRef.current = null;
        setGrabbedId(null);
        const current = queueRef.current;
        if (start && !sameOrder(start, current)) {
          onReorder?.(current);
          setAnnounce(L.droppedAtAnnouncement(task.title, index + 1));
        } else {
          setAnnounce(L.droppedUnchangedAnnouncement(task.title));
        }
      } else {
        grabStartRef.current = queueRef.current;
        setGrabbedId(task.id);
        setAnnounce(L.grabbedAnnouncement(task.title, index + 1));
      }
      return;
    }
    if (grabbedId !== task.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      const start = grabStartRef.current;
      grabStartRef.current = null;
      setGrabbedId(null);
      if (start && !sameOrder(start, queueRef.current)) {
        pendingFocusIdRef.current = task.id;
        queueRef.current = start;
        setQueue(start);
      }
      setAnnounce(L.moveCancelledAnnouncement(task.title));
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const current = queueRef.current;
      const from = current.findIndex((t) => t.id === task.id);
      const to = from + (e.key === "ArrowUp" ? -1 : 1);
      if (from < 0 || to < 0 || to >= current.length) return;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      grabMovingRef.current = true;
      pendingFocusIdRef.current = task.id;
      queueRef.current = next;
      setQueue(next);
      setAnnounce(L.movedToAnnouncement(task.title, to + 1, next.length));
    }
  };

  const onHandleBlur = (task: QueueTask) => {
    if (grabMovingRef.current || grabbedId !== task.id) return;
    const start = grabStartRef.current;
    grabStartRef.current = null;
    setGrabbedId(null);
    const current = queueRef.current;
    if (start && !sameOrder(start, current)) {
      onReorder?.(current);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.div
          className="mui-anim mui-aq"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="AgentQueue" css={css} />
          <div className="mui-aq-head">
            <span className="mui-aq-title">{title}</span>
            <span className="mui-aq-count">{L.pendingCount(queue.length)}</span>
            <span className="mui-aq-spacer" />
            <span className={`mui-aq-pause-label ${paused ? "on" : ""}`}>
              {paused ? L.pausedState : L.runningState}
            </span>
            <button
              ref={pauseSwitchRef}
              type="button"
              role="switch"
              aria-checked={paused}
              aria-label={L.pauseSwitchAria}
              className={`mui-aq-switch ${paused ? "on" : ""}`}
              onClick={togglePause}
            >
            <motion.i
              aria-hidden="true"
              animate={{ x: paused ? 16 : 0 }}
              transition={reduceMotion ? { duration: 0 } : SWITCH_SPRING}
            />
          </button>
        </div>

        <div className="mui-aq-section">{L.workersHeading}</div>
        <div className="mui-aq-workers">
          {workers.map((w, i) => (
            <div
              key={w.id}
              className={`mui-aq-worker ${highlightId === w.id ? "is-highlight" : ""}`}
            >
              <span
                className="mui-aq-avatar"
                style={AVATAR_COLORS[i % AVATAR_COLORS.length]}
                aria-hidden="true"
              >
                {w.name.trim().slice(0, 1).toUpperCase() || "?"}
                <i className={`mui-aq-dot ${w.status}`} aria-hidden="true" />
              </span>
              <span className="mui-aq-worker-main">
                <span className="mui-aq-worker-name">{w.name}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${w.status}-${w.currentTask ?? ""}`}
                    className="mui-aq-worker-task"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                  >
                    {w.status === "busy" ? w.currentTask ?? L.workerBusyFallback : L.workerIdleText}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className={`mui-aq-worker-status ${w.status}`}>
                {w.status === "busy" ? L.workerBusyBadge : L.workerIdleBadge}
              </span>
            </div>
          ))}
        </div>

        <div className="mui-aq-section mui-aq-section-row">
          <span>{L.queueHeading}</span>
          <button
            type="button"
            className="mui-aq-claim"
            disabled={!canClaim}
            onClick={claimNext}
            aria-describedby={waitingFor ? `${uid}-waiting` : undefined}
            title={paused ? L.claimDisabledPaused : !head ? L.claimDisabledEmpty : !idleWorker ? waitingFor ?? L.claimDisabledNoIdle : undefined}
          >
            {L.claimNext}
          </button>
        </div>

        {waitingFor && <div id={`${uid}-waiting`} className="mui-aq-paused-note" role="status">{waitingFor}</div>}
        <div className="mui-aq-list" onDragOver={(e) => { if (dragId) e.preventDefault(); }} onDrop={onDrop}>
          <AnimatePresence mode="popLayout" initial={false}>
            {queue.length === 0 ? (
              <motion.div
                key="aq-empty"
                className="mui-aq-empty"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              >
                <span className="mui-aq-empty-icon" aria-hidden="true">
                  <IconCheck size={14} />
                </span>
                <span>{L.emptyQueue}</span>
              </motion.div>
            ) : (
              queue.map((task, i) => {
                const assignedTo = task.workerId !== undefined
                  ? workers.find((worker) => worker.id === task.workerId)?.name ?? task.agent ?? task.workerId
                  : task.agent;
                const isGrabbed = grabbedId === task.id;
                const isDragging = dragId === task.id;
                return (
                  <motion.div
                    key={task.id}
                    layout={reduceMotion ? false : "position"}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.98 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            layout: ROW_SPRING,
                            opacity: { duration: 0.18, ease: EASE_OUT },
                            x: { duration: 0.2, ease: EASE_OUT },
                            y: { duration: 0.2, ease: EASE_OUT },
                            scale: { duration: 0.18, ease: EASE_OUT },
                          }
                    }
                    className="mui-aq-slot"
                  >
                    <div
                      draggable
                      onDragStart={(e) => onDragStartRow(e, task.id)}
                      onDragOver={(e) => onDragOverRow(e, task.id)}
                      onDragEnd={onDragEnd}
                      className={`mui-aq-row ${isDragging ? "is-dragging" : ""} ${
                        isGrabbed ? "is-grabbed" : ""
                      }`}
                    >
                      <button
                        ref={(el) => {
                          if (el) handleRefs.current.set(task.id, el);
                          else handleRefs.current.delete(task.id);
                        }}
                        type="button"
                        className="mui-aq-grip"
                        aria-pressed={isGrabbed}
                        aria-label={L.reorderAria(task.title, i + 1)}
                        onKeyDown={(e) => onHandleKey(e, task, i)}
                        onBlur={() => onHandleBlur(task)}
                      >
                        <GripIcon />
                      </button>
                      <span className="mui-aq-pos">{i + 1}</span>
                      <span className="mui-aq-task-main">
                        <span className="mui-aq-task-title">{task.title}</span>
                        <span className="mui-aq-task-meta">
                          {assignedTo ? `${assignedTo} · ` : L.anyAgentPrefix}
                          {task.eta}
                        </span>
                      </span>
                      <span className={`mui-aq-badge ${task.priority}`}>
                        {priorityLabels[task.priority]}
                      </span>
                      <button
                        ref={(el) => {
                          if (el) removeRefs.current.set(task.id, el);
                          else removeRefs.current.delete(task.id);
                        }}
                        type="button"
                        draggable={false}
                        className="mui-aq-remove"
                        aria-label={L.removeTaskAria(task.title)}
                        title={L.removeTaskTitle}
                        onDragStart={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeTask(task);
                        }}
                      >
                        <IconX size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {paused && queue.length > 0 && (
            <motion.div
              key="paused-note"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-aq-paused-note">{L.pausedNote}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mui-aq-sr" role="status" aria-live="polite" aria-atomic="true">{announce}</div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-aq,.mui-aq *{box-sizing:border-box}
.mui-aq{container:mui-aq / inline-size;--mui-aq-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
[data-theme="dark"] .mui-aq{--mui-aq-amber-text:var(--mui-amber)}
.mui-aq-head{display:flex;align-items:center;gap:8px;height:46px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-aq-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:var(--mui-text)}
.mui-aq-count{flex:none;padding:1px 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-aq-spacer{flex:1}
.mui-aq-pause-label{flex:none;font-size:12.5px;color:var(--mui-muted);transition:color var(--mui-dur-fast) var(--mui-ease-out)}
@container mui-aq (max-width:340px){
  .mui-aq-head{display:grid;grid-template-columns:minmax(0,1fr) auto auto;row-gap:4px;height:auto;padding-block:10px}
  .mui-aq-title{grid-column:1/-1}
  .mui-aq-count{justify-self:start}
  .mui-aq-spacer{display:none}
}
.mui-aq-pause-label.on{color:var(--mui-aq-amber-text);font-weight:600}
.mui-aq-switch{position:relative;width:40px;height:24px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px var(--mui-border-strong);cursor:pointer;transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);flex:none}
.mui-aq-switch:active{transform:scale(.97)}
.mui-aq-switch:focus-visible,.mui-aq-claim:focus-visible,.mui-aq-grip:focus-visible,.mui-aq-remove:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-aq-switch i{position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:50%;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);display:block}
.mui-aq-switch.on{background:var(--mui-amber);box-shadow:inset 0 0 0 1px var(--mui-amber)}
.mui-aq-switch.on i{background:#fff}
.mui-aq-section{padding:12px 16px 6px;font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--mui-muted)}
.mui-aq-section-row{display:flex;align-items:center;justify-content:space-between;padding-top:14px}
.mui-aq-workers{padding:0 8px;display:flex;flex-direction:column;gap:2px}
.mui-aq-worker{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid transparent;border-radius:10px;transition:background-color var(--mui-dur-base) var(--mui-ease-out),border-color var(--mui-dur-base) var(--mui-ease-out)}
.mui-aq-worker.is-highlight{background:var(--mui-blue-soft);border-color:color-mix(in srgb,var(--mui-blue) 28%,transparent)}
.mui-aq-avatar{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:9px;font-size:13.5px;font-weight:700}
.mui-aq-dot{position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;border:2px solid var(--mui-panel)}
.mui-aq-dot.idle{background:var(--mui-green)}
.mui-aq-dot.busy{background:var(--mui-blue);animation:mui-aq-pulse 1.6s ease-in-out infinite}
@keyframes mui-aq-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.mui-aq-worker-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-worker-name{font-weight:600;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-text)}
.mui-aq-worker-task{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-worker-status{flex:none;font-size:12px;font-weight:600}
.mui-aq-worker-status.idle{color:var(--mui-green-text)}
.mui-aq-worker-status.busy{color:var(--mui-blue)}
.mui-aq-claim{min-height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;letter-spacing:0;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-aq-claim:hover:not(:disabled){background:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg));border-color:color-mix(in srgb,var(--mui-primary) 86%,var(--mui-bg))}
.mui-aq-claim:active:not(:disabled){transform:scale(.97)}
.mui-aq-claim:disabled{opacity:.38;cursor:not-allowed}
.mui-aq-list{position:relative;display:flex;flex-direction:column;gap:2px;padding:2px 8px 12px}
.mui-aq-slot{min-width:0}
.mui-aq-empty{display:flex;align-items:center;justify-content:center;gap:7px;padding:22px 10px;text-align:center;color:var(--mui-muted);font-size:13px}
.mui-aq-empty-icon{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);flex:none}
.mui-aq-row{display:flex;align-items:center;gap:8px;padding:8px;border:1px solid transparent;border-radius:10px;cursor:grab;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-aq-row:hover{background:var(--mui-surface)}
.mui-aq-row:active{cursor:grabbing}
.mui-aq-row.is-dragging{opacity:.42;background:var(--mui-blue-soft);border-color:color-mix(in srgb,var(--mui-blue) 35%,transparent)}
.mui-aq-row.is-grabbed{background:var(--mui-bg);box-shadow:var(--mui-shadow);border-color:var(--mui-blue)}
.mui-aq-row:has(.mui-aq-grip:focus-visible){border-color:var(--mui-blue);background:var(--mui-surface)}
.mui-aq-grip{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:24px;min-height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-aq-grip:hover,.mui-aq-grip:focus-visible{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-aq-grip:active{cursor:grabbing;transform:scale(.95)}
.mui-aq-grip[aria-pressed="true"]{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-aq-pos{flex:none;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-aq-task-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-task-title{font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-text)}
.mui-aq-task-meta{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-badge{flex:none;padding:1px 8px;border-radius:99px;font-size:11.5px;font-weight:600}
.mui-aq-badge.high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-aq-badge.normal{background:var(--mui-amber-soft);color:var(--mui-aq-amber-text)}
.mui-aq-badge.low{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-aq-remove{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-faint);cursor:pointer;opacity:0;transition:opacity var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
@container mui-aq (max-width:420px){
  .mui-aq-row{display:grid;grid-template-columns:24px 20px minmax(0,1fr) auto 24px;gap:4px 6px}
  .mui-aq-task-main{display:contents}
  .mui-aq-task-title{grid-column:3/5;grid-row:1;white-space:normal;overflow-wrap:anywhere}
  .mui-aq-task-meta{grid-column:3;grid-row:2;white-space:normal;overflow-wrap:anywhere}
  .mui-aq-badge{grid-column:4/6;grid-row:2;justify-self:end}
  .mui-aq-remove{grid-column:5;grid-row:1}
}
.mui-aq-row:hover .mui-aq-remove,.mui-aq-row:focus-within .mui-aq-remove,.mui-aq-remove:focus-visible{opacity:1}
.mui-aq-remove:hover{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-aq-remove:active{transform:scale(.95)}
@media (hover: none){.mui-aq-remove{opacity:.75}}
.mui-aq-paused-note{margin:0 16px 14px;padding:8px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-aq-amber-text);font-size:12.5px}
.mui-aq-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-aq-dot.busy{animation:none!important}
  .mui-aq-switch,.mui-aq-claim,.mui-aq-grip,.mui-aq-remove,.mui-aq-row,.mui-aq-worker{transition:opacity var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-aq-switch:active,.mui-aq-claim:active:not(:disabled),.mui-aq-grip:active,.mui-aq-remove:active{transform:none}
}
`;
