// @dependency motion (motion/react)
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion, usePendingAction, ActionNote, actionLabels, held, usePendingRows, type ActionLabels } from "./shared.js";
import { IconCheck, IconX } from "./icons";
import {
  AgentStyles,
  useMeasuredWidth,
  Stats,
  AgentMark as Mark,
  Inspector,
  useChoice,
  useAgentTime,
} from "./agent-ui";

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

export interface AgentQueueLabels extends ActionLabels {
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

export interface TaskQueueProps {
  tasks?: QueueTask[];
  workers?: QueueWorker[];
  paused?: boolean;
  title?: string;
  /** The new order shows at once. Return false or reject to restore the old one. */
  onReorder?: (tasks: QueueTask[]) => unknown;
  /** The switch moves at once. Return false or reject to move it back. */
  onTogglePause?: (paused: boolean) => unknown;
  /** The task is dispatched only after a receipt: return true or a promise, or update `tasks`. */
  onAssign?: (task: QueueTask, worker: QueueWorker) => unknown;
  /** 移除等待队列中的单条任务，参数为任务 id。收到回执（true 或 Promise）或 `tasks` 更新后才移除。 */
  onRemove?: (id: string) => unknown;
  labels?: AgentQueueLabels;
}

const DEFAULT_LABELS: Required<AgentQueueLabels> = {
  ...actionLabels,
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
  movedToAnnouncement: (taskTitle, position, total) => `Moved "${taskTitle}" to position ${position} of ${total}`,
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
  { background: "var(--mui-amber-soft)", color: "var(--mui-amber)" },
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

const sameOrder = (a: QueueTask[], b: QueueTask[]) => a.length === b.length && a.every((t, i) => t.id === b[i]?.id);

const tasksSignature = (list: QueueTask[]) =>
  JSON.stringify(list.map((t) => [t.id, t.title, t.priority, t.eta, t.agent, t.workerId]));

const workersSignature = (list: QueueWorker[]) =>
  JSON.stringify(list.map((w) => [w.id, w.name, w.status, w.currentTask]));

function TaskQueue({
  tasks: tasksProp = EMPTY_TASKS,
  workers: workersProp = EMPTY_WORKERS,
  paused: pausedProp = false,
  title: titleProp,
  onReorder,
  onTogglePause,
  onAssign,
  onRemove,
  labels,
}: TaskQueueProps) {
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
    ? target?.status === "idle"
      ? target
      : undefined
    : workers.find((worker) => worker.status === "idle");
  const waitingFor =
    constrained && !idleWorker && !paused
      ? L.claimDisabledTarget(target?.name ?? head.agent ?? head.workerId ?? "")
      : undefined;
  const canClaim = !paused && !!head && !!idleWorker;

  const pausing = usePendingAction();
  const ordering = usePendingAction();
  const assigning = usePendingAction({ until: tasksSignature(tasksProp) + workersSignature(workersProp) });
  const removing = usePendingRows(tasksProp, (task) => task.title);

  const togglePause = () => {
    if (pausing.busy) return;
    const next = !paused;
    setPaused(next);
    pausing.run(() => onTogglePause?.(next), undefined, () => setPaused(!next));
  };

  const reorder = (start: QueueTask[], next: QueueTask[], announcement?: string) => {
    const asked = prevTasksSigRef.current;
    ordering.run(
      () => onReorder?.(next),
      () => announcement && setAnnounce(announcement),
      () => {
        if (asked !== prevTasksSigRef.current) return;
        queueRef.current = start;
        setQueue(start);
      },
    );
  };

  const claimNext = () => {
    if (!canClaim || !idleWorker || claimingRef.current || held(assigning.state)) return;
    setGrabbedId(null);
    grabStartRef.current = null;
    const task = queue[0];
    const worker = idleWorker;
    const asked = prevTasksSigRef.current;
    assigning.run(() => onAssign?.(task, worker), () => {
      if (asked === prevTasksSigRef.current) showAssigned(task, worker);
    });
  };

  const showAssigned = (task: QueueTask, worker: QueueWorker) => {
    claimingRef.current = true;
    // AnimatePresence mode="popLayout" handles smooth row exit while siblings glide up
    setQueue((q) => q.filter((t) => t.id !== task.id));
    setWorkers((ws) =>
      ws.map((w) => (w.id === worker.id ? { ...w, status: "busy" as const, currentTask: task.title } : w)),
    );
    setHighlightId(worker.id);
    setAnnounce(L.assignedAnnouncement(task.title, worker.name));
    schedule(() => {
      claimingRef.current = false;
    }, 120);
    schedule(() => setHighlightId((cur) => (cur === worker.id ? null : cur)), 1400);
  };

  const removeTask = (task: QueueTask) =>
    removing.run(task, () => onRemove?.(task.id), (here) => { if (here) dropTask(task); });

  const dropTask = (task: QueueTask) => {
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
    if (start && !sameOrder(start, current)) reorder(start, current);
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
          reorder(start, current, L.droppedAtAnnouncement(task.title, index + 1));
        } else {
          setAnnounce(L.droppedUnchangedAnnouncement(task.title));
        }
      } else if (!ordering.busy) {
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
    if (start && !sameOrder(start, current)) reorder(start, current);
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
              {...held(pausing.state)}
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
              <div key={w.id} className={`mui-aq-worker ${highlightId === w.id ? "is-highlight" : ""}`}>
                <span className="mui-aq-avatar" style={AVATAR_COLORS[i % AVATAR_COLORS.length]} aria-hidden="true">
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
                      {w.status === "busy" ? (w.currentTask ?? L.workerBusyFallback) : L.workerIdleText}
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
              disabled={!canClaim || !onAssign}
              {...held(assigning.state)}
              onClick={claimNext}
              aria-describedby={waitingFor ? `${uid}-waiting` : undefined}
              title={
                paused
                  ? L.claimDisabledPaused
                  : !head
                    ? L.claimDisabledEmpty
                    : !idleWorker
                      ? (waitingFor ?? L.claimDisabledNoIdle)
                      : undefined
              }
            >
              {L.claimNext}
            </button>
          </div>

          <ActionNote state={pausing.state ?? ordering.state ?? assigning.state} labels={L} />
          {waitingFor && (
            <div id={`${uid}-waiting`} className="mui-aq-paused-note" role="status">
              {waitingFor}
            </div>
          )}
          <div
            className="mui-aq-list"
            onDragOver={(e) => {
              if (dragId) e.preventDefault();
            }}
            onDrop={onDrop}
          >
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
                  const assignedTo =
                    task.workerId !== undefined
                      ? (workers.find((worker) => worker.id === task.workerId)?.name ?? task.agent ?? task.workerId)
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
                        draggable={!ordering.busy}
                        onDragStart={(e) => onDragStartRow(e, task.id)}
                        onDragOver={(e) => onDragOverRow(e, task.id)}
                        onDragEnd={onDragEnd}
                        className={`mui-aq-row ${isDragging ? "is-dragging" : ""} ${isGrabbed ? "is-grabbed" : ""}`}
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
                        <span className={`mui-aq-badge ${task.priority}`}>{priorityLabels[task.priority]}</span>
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
                          disabled={!onRemove}
                          {...held(removing.of(task))}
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
                      <ActionNote state={removing.of(task)} labels={L} />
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

          <div className="mui-aq-sr" role="status" aria-live="polite" aria-atomic="true">
            {announce}
          </div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-aq,.mui-aq *{box-sizing:border-box}
.mui-aq{container:mui-aq / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-aq-head{display:flex;align-items:center;gap:8px;height:46px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-aq-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-aq-count{flex:none;padding:1px 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:12px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums}
.mui-aq-spacer{flex:1}
.mui-aq-pause-label{flex:none;font-size:12.5px;color:var(--mui-muted);transition:color var(--mui-dur-fast) var(--mui-ease-out)}
@container mui-aq (max-width:340px){
  .mui-aq-head{display:grid;grid-template-columns:minmax(0,1fr) auto auto;row-gap:4px;height:auto;padding-block:10px}
  .mui-aq-title{grid-column:1/-1}
  .mui-aq-count{justify-self:start}
  .mui-aq-spacer{display:none}
}
.mui-aq-pause-label.on{color:var(--mui-amber);font-weight:var(--mui-weight-medium)}
.mui-aq-switch{position:relative;width:40px;height:24px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px var(--mui-border-strong);cursor:pointer;transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);flex:none}
.mui-aq-switch:active{transform:scale(.97)}
.mui-aq-switch:focus-visible,.mui-aq-claim:focus-visible,.mui-aq-grip:focus-visible,.mui-aq-remove:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-aq-switch i{position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:50%;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);display:block}
.mui-aq-switch.on{background:var(--mui-amber);box-shadow:inset 0 0 0 1px var(--mui-amber)}
.mui-aq-switch.on i{background:#fff}
.mui-aq-section{padding:12px 16px 6px;font-size:11px;font-weight:var(--mui-weight-medium);letter-spacing:.05em;color:var(--mui-muted)}
.mui-aq-section-row{display:flex;align-items:center;justify-content:space-between;padding-top:14px}
.mui-aq-workers{padding:0 8px;display:flex;flex-direction:column;gap:2px}
.mui-aq-worker{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid transparent;border-radius:10px;transition:background-color var(--mui-dur-base) var(--mui-ease-out),border-color var(--mui-dur-base) var(--mui-ease-out)}
.mui-aq-worker.is-highlight{background:var(--mui-blue-soft);border-color:color-mix(in srgb,var(--mui-blue) 28%,transparent)}
.mui-aq-avatar{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:9px;font-size:13.5px;font-weight:var(--mui-weight-strong)}
.mui-aq-dot{position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;border:2px solid var(--mui-panel)}
.mui-aq-dot.idle{background:var(--mui-green)}
.mui-aq-dot.busy{background:var(--mui-blue);animation:mui-aq-pulse 1.6s ease-in-out infinite}
@keyframes mui-aq-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.mui-aq-worker-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-worker-name{font-weight:var(--mui-weight-medium);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-text)}
.mui-aq-worker-task{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-worker-status{flex:none;font-size:12px;font-weight:var(--mui-weight-medium)}
.mui-aq-worker-status.idle{color:var(--mui-green-text)}
.mui-aq-worker-status.busy{color:var(--mui-blue)}
.mui-aq-claim{min-height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:var(--mui-weight-medium);letter-spacing:0;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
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
.mui-aq-pos{flex:none;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums}
.mui-aq-task-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-task-title{font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-text)}
.mui-aq-task-meta{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-badge{flex:none;padding:1px 8px;border-radius:99px;font-size:11.5px;font-weight:var(--mui-weight-medium)}
.mui-aq-badge.high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-aq-badge.normal{background:var(--mui-amber-soft);color:var(--mui-amber)}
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
.mui-aq-paused-note{margin:0 16px 14px;padding:8px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-amber);font-size:12.5px}
.mui-aq-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-aq-dot.busy{animation:none!important}
  .mui-aq-switch,.mui-aq-claim,.mui-aq-grip,.mui-aq-remove,.mui-aq-row,.mui-aq-worker{transition:opacity var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-aq-switch:active,.mui-aq-claim:active:not(:disabled),.mui-aq-grip:active,.mui-aq-remove:active{transform:none}
}
`;

export interface QueueJob {
  id: string;
  name: string;
  kind: "llm" | "tool" | "agent" | "human";
  status: "queued" | "running" | "done" | "failed";
  enqueuedAt: number;
  startedAt?: number;
  endedAt?: number;
  worker?: string;
  priority?: QueuePriority;
  progress?: number;
  estimate?: number;
  attempt?: number;
  maxAttempts?: number;
  detail?: string;
  error?: string;
  icon?: ReactNode;
}
export interface JobQueueProps {
  jobs: QueueJob[];
  workers: { id: string; name: string; detail?: string; icon?: ReactNode }[];
  now?: number;
  /** Optional historical samples before the first streamed job. */
  depthHistory?: { start: number; step: number; values: number[] };
  rateLimits?: { from: number; until: number; label?: string }[];
  paused?: boolean;
  onPausedChange?: (paused: boolean) => unknown;
  onConcurrencyChange?: (count: number) => unknown;
  minConcurrency?: number;
  maxConcurrency?: number;
  backpressure?: number;
  window?: number;
  totals?: { done?: number; failed?: number };
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, job?: QueueJob) => void;
  onPromote?: (job: QueueJob) => unknown;
  onCancel?: (job: QueueJob) => unknown;
  onRetry?: (job: QueueJob) => unknown;
  title?: string;
  name?: string;
  locale?: "zh" | "en";
  className?: string;
}
export type AgentQueueProps = TaskQueueProps | JobQueueProps;
export function AgentQueue(p: AgentQueueProps) {
  return "jobs" in p ? <JobQueue {...p} /> : <TaskQueue {...p} />;
}

function JobActions({ job, p, close }: { job: QueueJob; p: JobQueueProps; close: () => void }) {
  const action = usePendingAction(),
    zh = p.locale === "zh";
  return (
    <>
      {action.failed && (
        <div role="alert" className="mu-danger">
          {zh ? "操作未完成，请重试" : "Action failed. Try again."}
        </div>
      )}
      <div className="mu-actions">
        {p.onCancel && ["queued", "running"].includes(job.status) && (
          <button type="button" disabled={action.busy} onClick={() => action.run(() => p.onCancel!(job), close)}>
            <Mark name="x" size={12} />
            {zh ? "取消任务" : "Cancel"}
          </button>
        )}
        {p.onPromote &&
          job.status === "queued" &&
          (!p.onCancel || p.jobs.find((j) => j.status === "queued")?.id !== job.id) && (
            <button
              data-primary
              type="button"
              disabled={action.busy}
              onClick={() => action.run(() => p.onPromote!(job), p.onCancel ? undefined : close)}
            >
              <Mark name="arrow-up" size={12} />
              {zh ? "移到队首" : "Move to front"}
            </button>
          )}
        {p.onRetry && job.status === "failed" && (
          <button
            data-primary
            type="button"
            disabled={action.busy}
            onClick={() => action.run(() => p.onRetry!(job), close)}
          >
            {zh ? "重试" : "Retry"}
          </button>
        )}
      </div>
    </>
  );
}

function JobQueue(p: JobQueueProps) {
  const zh = p.locale === "zh",
    t = (en: string, cn: string) => (zh ? cn : en);
  const reduced = useHydratedReducedMotion(),
    uid = useId();
  const [pin, setPin] = useChoice(p.openId, p.defaultOpenId ?? null);
  const control = usePendingAction();
  const [focus, setFocus] = useState("");
  const [group, setGroup] = useState<"done" | "failed" | null>(null);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const now = useAgentTime(p.now, true, reduced ? 1000 : 180);
  const limit = p.rateLimits?.find((r) => r.from <= now && r.until > now),
    paused = !!(p.paused || limit);
  const wait = p.jobs.filter((j) => j.status === "queued").sort((a, b) => priority(b) - priority(a));
  function priority(j: QueueJob) {
    return j.priority === "high" ? 2 : j.priority === "low" ? 0 : 1;
  }
  const running = p.jobs.filter((j) => j.status === "running");
  const slots = p.workers.map((w) => running.find((j) => j.worker === w.id));
  const remaining = running.filter((j) => !slots.includes(j));
  const assigned = slots.map((j) => j ?? remaining.shift());
  const results = p.jobs
    .filter((j) => j.status === "failed" || j.status === "done")
    .sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0));
  const counts = {
    done: p.totals?.done ?? results.filter((j) => j.status === "done").length,
    failed: p.totals?.failed ?? results.filter((j) => j.status === "failed").length,
  };
  const lastMinute = results.filter(
    (j) => j.endedAt !== undefined && j.endedAt > now - 60000 && j.endedAt <= now && j.status === "done",
  );
  const span = Math.max(1, p.window ?? 120000);
  const times = p.jobs
    .filter((j) => j.startedAt !== undefined && j.startedAt >= now - span && j.startedAt <= now)
    .map((j) => Math.max(0, j.startedAt! - j.enqueuedAt))
    .sort((a, b) => a - b);
  const p95 = times[Math.ceil(times.length * 0.95) - 1];
  const danger = p.backpressure !== undefined && wait.length > p.backpressure;
  const title = p.title ?? t("Queue", "队列"),
    workers = p.workers.length;
  const words = {
    done: t("Done", "完成"),
    failed: t("Failed", "失败"),
    queued: t("Waiting", "等待中"),
    running: t("Running", "运行中"),
  };
  const seconds = (ms: number) =>
    (ms >= 10000 ? Math.round(ms / 1000) : (Math.max(0, Math.round(ms / 100)) / 10).toFixed(1)) + "s";
  const body = useRef<HTMLDivElement>(null),
    size = useMeasuredWidth(body, 756);
  // Keep all moving jobs in a single layer so React preserves focus as a job changes lanes.
  const wide = size > 600 && !remaining.length && workers > 0;
  const queueWidth = Math.round((size - 172) * 0.337);
  const workerWidth = size - 172 - queueWidth;
  const trackWidth = Math.round((workerWidth - 14) * 0.606);
  const rows = Math.max(3, workers);
  const compact = wait.length > Math.floor((rows * 46 - 2) / 32);
  const fullRows = compact ? Math.min(3, Math.max(1, Math.floor((rows * 46 - 84) / 32))) : wait.length;
  const dots = Math.max(1, Math.floor((queueWidth - 15) / 16.5));
  const positions = new Map<string, { x: number; y: number; width: number; dot?: boolean }>();
  for (const [i, job] of assigned.entries())
    if (job) positions.set(job.id, { x: size - 138 - trackWidth, y: 46 + i * 46, width: trackWidth });
  for (const [i, job] of wait.entries()) {
    const n = i - fullRows;
    positions.set(
      job.id,
      n < 0
        ? { x: 16, y: 40 + i * 32, width: queueWidth }
        : {
            x: 26 + ((n % dots) * (queueWidth - 32)) / Math.max(1, dots - 1),
            y: 52 + fullRows * 32 + Math.floor(n / dots) * 16,
            width: 12,
            dot: true,
          },
    );
  }
  const active = p.jobs.find((j) => j.id === pin);
  const order = [...assigned, ...remaining, ...wait].filter((j): j is QueueJob => !!j);
  const current = order.find((j) => j.id === focus) ?? order[0];
  const from = now - span;
  const interval = span / 96;
  const shift = p.depthHistory ? ((from - p.depthHistory.start) / interval) % 1 : 0;
  const fraction = shift < 0 ? 1 + shift : shift;
  // Anchor history to the sample clock and join the live point once it
  // is at least a quarter interval beyond the latest full sample.
  const depth = Array.from({ length: fraction >= 0.25 ? 97 : 96 }, (_, i) => {
    const time = from + interval * (i - fraction);
    const history = p.depthHistory;
    if (history && history.step > 0) {
      const sample = history.values[Math.round((time - history.start) / history.step)];
      if (sample !== undefined) return sample;
    }
    return p.jobs.reduce(
      (n, j) => n + Number(j.enqueuedAt <= time && (j.startedAt ?? j.endedAt ?? Infinity) > time),
      0,
    );
  });
  depth.push(wait.length);
  const peak = Math.max(...depth),
    ceiling = Math.max(4, Math.ceil((Math.max(peak, p.backpressure ?? 0) + 1) / 8) * 8);
  const y = (v: number) => 100 - (v * 100) / ceiling;
  // Use CSS pixels along the time axis, with a clipped segment at each end.
  // Preserve the sample heights in the SVG so the gradient follows the plot scale.
  const plotWidth = Math.max(1, size - 58);
  const firstSample = fraction > 0 ? 1 : 0;
  const values = [depth[Math.round(fraction)], ...depth.slice(firstSample)];
  const x = (i: number) => {
    if (!i) return 0;
    if (i === values.length - 1) return plotWidth;
    return ((i - 1 + firstSample - fraction) * plotWidth) / 96;
  };
  // Harmonic slopes avoid overshooting at local extrema.
  const slopes = values.map((v, i) => {
    if (!i) return values[1] - v;
    if (i === values.length - 1) return v - values[i - 1];
    const a = v - values[i - 1],
      b = values[i + 1] - v;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const point = (u: number, v: number) => Math.round(u * 100) / 100 + "," + Math.round(v * 100) / 100;
  const line = values
    .map((v, i) => {
      if (!i) return "M" + point(0, v);
      const dx = (x(i) - x(i - 1)) / 3;
      return (
        "C" +
        point(x(i - 1) + dx, values[i - 1] + slopes[i - 1] / 3) +
        " " +
        point(x(i) - dx, v - slopes[i] / 3) +
        " " +
        point(x(i), v)
      );
    })
    .join("");
  const limitLabel = limit && (
    <>
      {limit.label ?? t("Rate limited", "限流")} ·{" "}
      <span className="jq-countdown">{Math.ceil((limit.until - now) / 1000)}s</span>
    </>
  );
  const [status, announce] = useState("");
  // Keep the progress estimate on processing time, even if the wall clock keeps ticking.
  const [pauseStart, setPauseStart] = useState<number | null>(null);
  const [manualHolds, setHolds] = useState<{ from: number; until: number }[]>([]);
  useEffect(() => {
    if (p.paused && pauseStart === null) setPauseStart(now);
    if (!p.paused && pauseStart !== null) {
      setHolds((list) => [
        ...list.filter((h) => h.until >= Math.min(...running.map((j) => j.startedAt ?? now))),
        { from: pauseStart, until: now },
      ]);
      setPauseStart(null);
    }
  }, [p.paused, now, pauseStart]);
  const holds = [
    ...(p.rateLimits ?? []),
    ...manualHolds,
    ...(pauseStart == null ? [] : [{ from: pauseStart, until: now }]),
  ].sort((a, b) => a.from - b.from);
  function worked(start: number) {
    let time = 0,
      cursor = start;
    for (const h of holds) {
      if (h.from >= now) break;
      time += Math.max(0, h.from - cursor);
      cursor = Math.max(cursor, h.until);
    }
    return time + Math.max(0, now - cursor);
  }
  const prev = useRef(new Map<string, string>());
  const first = useRef(now);
  useEffect(() => {
    const delta = p.jobs.find(
      (j) =>
        prev.current.has(j.id) &&
        prev.current.get(j.id) !== j.status &&
        (j.status === "failed" || j.status === "queued"),
    );
    if (delta) announce(delta.name + " · " + words[delta.status]);
    prev.current = new Map(p.jobs.map((j) => [j.id, j.status]));
  }, [p.jobs]);
  function select(job?: QueueJob) {
    setGroup(null);
    setPin(job?.id ?? null);
    p.onOpenChange?.(job?.id ?? null, job);
  }
  // Retain the original button during its flight to the result counter. Keeping
  // its React key and animating its bounds avoids stretching the label and icon.
  const landing =
    wide && !reduced
      ? results.filter(
          (j) =>
            j.endedAt != null &&
            j.endedAt > first.current &&
            j.endedAt > now - 850 &&
            p.workers.some((w) => w.id === j.worker),
        )
      : [];
  for (const job of landing) {
    const slot = p.workers.findIndex((w) => w.id === job.worker);
    positions.set(job.id, { x: size - 138 - trackWidth, y: 46 + slot * 46, width: trackWidth });
  }
  function jobButton(job: QueueJob) {
    const finishing = job.status === "done" || job.status === "failed";
    const working = job.status === "running";
    const elapsed = working ? worked(job.startedAt ?? now) : now - job.enqueuedAt;
    const progress = Math.max(0, Math.min(1, job.progress ?? (job.estimate ? elapsed / job.estimate : 0)));
    const summary = finishing ? words[job.status] : working && limit ? t("Paused", "已暂停") : seconds(elapsed);
    const pos = wide ? positions.get(job.id) : undefined;
    const style = pos
      ? {
          translate: pos.x + "px " + pos.y + "px",
          width: pos.width,
          height: pos.dot ? 12 : 28,
          "--destination": finishing
            ? size - 91 + "px " + (57 + (job.status === "failed" ? rows * 23 + 1 : 0)) + "px"
            : undefined,
        }
      : undefined;
    return (
      <button
        key={job.id}
        type="button"
        style={{ ...style, animationDelay: !working && !finishing ? Math.min(6, Math.max(0, wait.indexOf(job))) * 22 + "ms" : undefined }}
        data-result={finishing ? job.status : undefined}
        inert={finishing}
        aria-hidden={finishing || undefined}
        data-dot={!!pos?.dot}
        data-running={working}
        aria-label={pos?.dot ? job.name + ", " + words.queued : undefined}
        ref={(e) => {
          if (e && !finishing) refs.current.set(job.id, e);
          else refs.current.delete(job.id);
        }}
        className="jq-job"
        title={job.name}
        data-kind={job.kind}
        data-hold={working && !!limit}
        aria-expanded={pin === job.id}
        tabIndex={current?.id === job.id ? 0 : -1}
        aria-description={[
          words[job.status],
          job.kind,
          !working ? "#" + (wait.indexOf(job) + 1) : "",
          job.priority ?? "normal",
          t("Attempt ", "第 ") + (job.attempt ?? 1) + (zh ? " 次" : ""),
        ]
          .filter(Boolean)
          .join(", ")}
        onFocus={() => setFocus(job.id)}
        onClick={() => select(pin === job.id ? undefined : job)}
        onKeyDown={(e) => {
          const i = order.indexOf(job);
          const n: Record<string, number> = {
            Home: 0,
            End: order.length - 1,
            ArrowUp: i - 1,
            ArrowDown: i + 1,
            ArrowLeft: i - 1,
            ArrowRight: i + 1,
          };
          if (!Object.hasOwn(n, e.key)) return;
          e.preventDefault();
          refs.current.get(order[Math.max(0, Math.min(order.length - 1, n[e.key]))].id)?.focus();
        }}
      >
        {(working || finishing) && (
          <i style={{ "--progress": (finishing ? 100 : progress * 100) + "%" } as CSSProperties} />
        )}
        <span className="jq-content">
          <span className="jq-glyph">
            {job.icon ?? (
              <Mark
                size={11}
                name={
                  job.kind === "tool"
                    ? job.detail === "Docs"
                      ? "search"
                      : (job.detail?.split(" ")[0] ?? "database")
                    : job.kind === "human"
                      ? "hand"
                      : "sparkles"
                }
              />
            )}
          </span>
          <span className="mu-elide">{job.name}</span>
          {(job.attempt ?? 1) > 1 && <Mark name="rotate-cw" size={12} />}
          {job.priority === "high" && (
            <span className="jq-priority">
              <Mark name="arrow-up" size={10} />
            </span>
          )}
          <span className="mu-space mu-small">{summary}</span>
        </span>
      </button>
    );
  }
  return (
    <div className={"mui-anim mu-live mu-paper jq-live " + (p.className ?? "")}>
      <AgentStyles />
      <ComponentStyles name="JobQueue" css={jobCss} />
      <div className="mu-header">
        <Mark name="layers" size={16} />
        <strong>{title}</strong>
        <span className="mu-small mu-elide">{p.name}</span>
        <span className="mu-pill" data-status={limit ? "paused" : p.paused ? "idle" : "running"}>
          {limitLabel || (paused ? t("Paused", "已暂停") : t("Live", "实时"))}
        </span>
        <div className="jq-buttons mu-space">
          {p.onPausedChange && (
            <button
              type="button"
              className="mu-btn"
              aria-pressed={!!p.paused}
              {...held(control.state)}
              onClick={() => control.run(() => p.onPausedChange?.(!p.paused))}
            >
              <Mark size={16} name={p.paused ? "play" : "pause"} />
              {p.paused ? t("Resume", "继续") : t("Pause", "暂停")}
            </button>
          )}
          {p.onConcurrencyChange && (
            <div className="jq-step">
              <button
                type="button"
                aria-label={t("Remove worker", "减少并发")}
                disabled={workers <= (p.minConcurrency ?? 1)}
                {...held(control.state)}
                onClick={() => control.run(() => p.onConcurrencyChange?.(workers - 1))}
              >
                <Mark name="minus" size={14} />
              </button>
              <span aria-live="polite">{workers}</span>
              <button
                type="button"
                aria-label={t("Add worker", "增加并发")}
                disabled={workers >= (p.maxConcurrency ?? 8)}
                {...held(control.state)}
                onClick={() => control.run(() => p.onConcurrencyChange?.(workers + 1))}
              >
                <Mark name="plus" size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
      <ActionNote
        state={control.state}
        labels={{
          actionFailed: t("Action failed. Please try again.", "操作失败，请重试。"),
          awaitingConfirmation: t("Awaiting confirmation…", "等待确认…"),
        }}
      />
      <Stats
        values={[
          [words.queued, <span className={danger ? "mu-warn" : ""}>{wait.length}</span>],
          [
            words.running,
            <>
              {running.length}
              <span className="mu-small">/{workers}</span>
            </>,
          ],
          [
            t("Throughput", "吞吐量"),
            <>
              {lastMinute.length}
              <span className="mu-small">{t("/min", "/分")}</span>
            </>,
          ],
          [t("Wait P95", "等待 P95"), p95 == null ? "—" : seconds(p95)],
        ]}
      />
      <span className="mu-sr" role="status">
        {[
          status,
          limit?.label ?? (limit ? t("Rate limited", "限流") : ""),
          danger ? t("Backlog above limit", "积压超过阈值") : "",
        ].join(" ")}
      </span>
      <div
        ref={body}
        className="jq-body"
        data-wide={wide}
        style={
          { "--slots": rows, "--queue": queueWidth + "px", "--track": trackWidth + "px" } as CSSProperties
        }
      >
        <div>
          <div className="mu-caption">
            {t("Queue", "排队")} <b>{wait.length}</b>
          </div>
          <div className="jq-wait">
            {wait.length ? (
              wide ? (
                compact ? (
                  <div
                    className="jq-well"
                    style={{
                      marginTop: fullRows * 32 + 2,
                      height: Math.max(
                        rows * 46 - 8 - fullRows * 32,
                        Math.ceil((wait.length - fullRows) / dots) * 16 + 16,
                      ),
                    }}
                  />
                ) : null
              ) : wait.length > 4 ? (
                <>
                  {wait.slice(0, 2).map(jobButton)}
                  <div className="jq-mini">{wait.slice(2).map(jobButton)}</div>
                </>
              ) : (
                wait.map(jobButton)
              )
            ) : (
              <span className="mu-small">{t("Nothing waiting", "无等待任务")}</span>
            )}
          </div>
        </div>
        <div>
          <div className="mu-caption">
            {t("Workers", "执行器")}{" "}
            <b>
              {running.length}/{workers}
            </b>
          </div>
          {p.workers.map((w, i) => (
            <div key={w.id} className="jq-slot">
              <span className="mu-icon">{w.icon ?? <Mark name={w.name} size={14} />}</span>
              <span className="mu-elide" title={w.detail}>
                {w.name}
              </span>
              {assigned[i] ? (
                wide ? (
                  <div className="jq-track" />
                ) : (
                  jobButton(assigned[i]!)
                )
              ) : (
                <div className="jq-empty">{paused ? t("Paused", "已暂停") : t("Idle", "空闲")}</div>
              )}
            </div>
          ))}
          {remaining.map(jobButton)}
        </div>
        {wide && (
          <div className="jq-layer" role="group" aria-label={t("Jobs", "任务")}>
            {p.jobs.filter((job) => positions.has(job.id)).map(jobButton)}
          </div>
        )}
        <div className="jq-results">
          {(["done", "failed"] as const).map((key) => (
            <button
              type="button"
              key={key}
              aria-expanded={group === key}
              ref={(el) => {
                if (el) refs.current.set(uid + key, el);
              }}
              onClick={() => {
                select();
                setGroup(group === key ? null : key);
              }}
            >
              <span className="mu-caption">
                <Mark name={key === "done" ? "check" : "x"} size={14} />
                {words[key]}
              </span>
              <b key={counts[key]}>{counts[key]}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="jq-depth">
        <span className="mu-caption">{t("Queue depth", "积压趋势")}</span>
        <div
          className="jq-plot"
          role="img"
          aria-label={
            t("Waiting, peak, average, rate limits", "等待、峰值、平均值、限流次数") +
            " " +
            [
              wait.length,
              peak,
              Math.round(depth.reduce((a, b) => a + b, 0) / depth.length),
              p.rateLimits?.filter((r) => r.until >= from && r.from <= now).length ?? 0,
            ].join(", ")
          }
        >
          {[ceiling, ceiling / 2, 0].map((n) => (
            <span key={n} style={{ top: y(n) + "%" }}>
              {n}
            </span>
          ))}
          <svg viewBox={`0 0 ${plotWidth} 112`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={uid + "fill"} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="color(srgb 0 0 0 / 0)" />
                <stop offset="1" stopColor="color-mix(in srgb,#a651f0 14%,transparent)" />
              </linearGradient>
            </defs>
            {p.rateLimits?.map((r) => (
              <rect
                key={r.from}
                x={(plotWidth * Math.max(0, r.from - from)) / span}
                width={(plotWidth * Math.max(0, Math.min(now, r.until) - Math.max(from, r.from))) / span}
                height={112}
                fill="#e6c24d"
                opacity=".07"
              />
            ))}
            <g transform={`translate(0 112) scale(1 ${-112 / ceiling})`}>
              <path d={line + `L${plotWidth},0L0,0Z`} fill={"url(#" + uid + "fill)"} />
              <path
                d={line}
                vectorEffect="non-scaling-stroke"
                stroke="color-mix(in srgb,#a651f0 90%,white)"
                strokeWidth="1.25"
                fill="none"
              />
              {p.backpressure != null && (
                <line
                  x1={0}
                  x2={plotWidth}
                  y1={p.backpressure}
                  y2={p.backpressure}
                  stroke="#bababa"
                  vectorEffect="non-scaling-stroke"
                  strokeDasharray="3 3"
                />
              )}
            </g>
          </svg>
          <i style={{ top: y(wait.length) + "%" }} />
        </div>
        <div className="mu-small">
          {zh ? seconds(span) + " 前" : seconds(span) + " ago"}
          <span>{t("now", "现在")}</span>
        </div>
      </div>
      {group && (
        <Inspector
          anchor={refs.current.get(uid + group) ?? null}
          close={() => setGroup(null)}
          label={words[group]}
          closeLabel={t("Close", "关闭")}
        >
          <strong>{words[group]}</strong>
          {!results.some((j) => j.status === group) && <p>{t("No recent jobs", "暂无任务")}</p>}
          {results
            .filter((j) => j.status === group)
            .slice(0, 25)
            .map((job) => (
              <button type="button" key={job.id} className="jq-record" onClick={() => select(job)}>
                {job.name}
                <span className="mu-space">
                  {seconds((job.endedAt ?? now) - (job.startedAt ?? job.enqueuedAt))}
                </span>
              </button>
            ))}
        </Inspector>
      )}
      {active && (
        <Inspector
          key={active.id + active.status}
          anchor={() => refs.current.get(active.id) ?? refs.current.get(uid + active.status) ?? null}
          label={active.name}
          closeLabel={t("Close", "关闭")}
          close={() => select()}
        >
          <div className="mu-head">
            <span className="mu-icon jq-detail-icon" data-kind={active.kind}>
              {active.icon ?? (
                <Mark
                  size={15}
                  name={
                    active.kind === "tool"
                      ? active.detail === "Docs"
                        ? "search"
                        : (active.detail?.split(" ")[0] ?? "database")
                      : "sparkles"
                  }
                />
              )}
            </span>
            <div>
              <strong>{active.name}</strong>
              <span className="mu-small">
                {active.kind === "llm"
                  ? t("LLM call", "模型调用")
                  : active.kind === "tool"
                    ? t("Tool call", "工具调用")
                    : t("Sub-agent", "子智能体")}
                {active.detail && " · " + active.detail}
              </span>
            </div>
            <span
              className="mu-pill mu-space"
              data-status={active.status === "running" && limit ? "idle" : active.status}
            >
              {active.status === "running" && limit ? t("Paused", "已暂停") : words[active.status]}
            </span>
          </div>
          <Stats
            values={[
              [
                active.startedAt === undefined ? words.queued : t("Waited", "已等待"),
                seconds((active.startedAt ?? now) - active.enqueuedAt),
              ],
              ...(active.startedAt === undefined
                ? [
                    [t("Position", "位置"), wait.indexOf(active) + 1 + t(" of ", " / ") + wait.length] as [
                      string,
                      string,
                    ],
                  ]
                : ([
                    [words.running, seconds((active.endedAt ?? now) - active.startedAt)],
                    [t("Worker", "执行器"), p.workers.find((w) => w.id === active.worker)?.name ?? "—"],
                  ] as [string, string][])),
              [
                t("Priority", "优先级"),
                active.priority === "high"
                  ? t("High", "高")
                  : active.priority === "low"
                    ? t("Low", "低")
                    : t("Normal", "普通"),
              ],
              [t("Attempt", "尝试"), (active.attempt ?? 1) + t(" of ", " / ") + (active.maxAttempts ?? 1)],
            ]}
          />
          {active.error && <div className="mu-danger">{active.error}</div>}
          <JobActions p={p} job={active} close={() => select()} />
        </Inspector>
      )}
    </div>
  );
}
const jobCss = `
.jq-buttons,.jq-step,.jq-slot,.jq-results,.jq-results .mu-caption{display:flex;align-items:center;gap:7px}
.jq-step{border-radius:8px;box-shadow:var(--elev);gap:3px}
.jq-step button{width:28px;height:28px}
.jq-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.94fr) 92px;gap:24px;padding:14px 16px 18px}
.jq-body>div{min-width:0}
.jq-body .mu-caption b{font-weight:var(--mui-weight-medium);color:var(--mui-text);margin-left:4px;font-size:12px}
.jq-wait{margin:-1px;padding:2px;margin-top:7px;max-height:calc(var(--slots)*46px - 6px);overflow-y:auto;scrollbar-width:thin}
.jq-wait>.mu-small{display:block;text-align:center;margin:45px auto}
.jq-live .jq-job,.jq-empty{position:relative;z-index:1;overflow:hidden;justify-content:flex-start;white-space:nowrap;width:100%;padding:0 6px;height:28px;color:var(--mui-text);box-shadow:var(--elev);font-size:12px;font-weight:var(--mui-weight-regular);background:var(--mui-panel);--tone:#ad54ff}
.jq-live .jq-job:focus-visible{outline-offset:-2px}
.jq-wait .jq-job+.jq-job{margin-top:4px}
.jq-slot{height:40px;background:var(--mui-surface);padding:6px 7px;border-radius:8px;box-shadow:inset 0 0 0 1px var(--soft);margin-top:6px;font-weight:var(--mui-weight-medium)}
.jq-slot:nth-child(2){margin-top:9px}
.jq-slot>.mu-elide{flex:1}
.jq-slot .jq-job,.jq-empty{width:60%}
.jq-empty{display:flex;align-items:center;color:var(--queue-idle,var(--sub))}
.jq-job[data-kind=tool]{--tone:#0da891}.jq-job[data-kind=agent]{--tone:#8592af}.jq-job[data-kind=human]{--tone:#2882fb}
.jq-job>i{position:absolute;background:color-mix(in srgb,var(--tone) 10%,transparent)}
.jq-glyph{width:18px;height:18px;flex:none;display:grid;place-items:center;color:var(--tone);border-radius:4px;background:color-mix(in srgb,var(--tone) 12%,transparent)}
.jq-results{padding-top:25px;flex-direction:column;gap:9px}
.jq-results button{position:relative;width:100%;flex:1;align-items:flex-start;padding:12px;background:var(--mui-surface);box-shadow:inset 0 0 0 1px var(--soft);flex-direction:column;justify-content:space-between}
.jq-results svg{width:20px;height:20px;padding:4px;border-radius:5px;background:var(--mui-green-soft);color:var(--mui-green-text)}
.jq-results button+button svg{color:var(--mui-red);background:var(--mui-red-soft)}
.jq-results button+button b{color:var(--mui-red)}.jq-results b{font-size:20px;font-weight:var(--mui-weight-medium)}
.jq-live .jq-record{width:100%;padding:6px;margin-top:4px;justify-content:start;text-align:left}
.jq-depth{box-shadow:0 -1px var(--line);padding:10px 16px}
.jq-plot{position:relative;height:112px;margin:10px 0 6px 26px;}
.jq-plot:before,.jq-plot:after{content:"";position:absolute;inset:-.5px 0 auto -6px;height:.5px;background:var(--line)}
.jq-plot:after{top:auto;bottom:0;background:color-mix(in srgb,var(--mui-text) 11.5%,transparent)}
.jq-plot svg{width:100%;height:100%}.jq-plot span{position:absolute;right:calc(100% + 8px);transform:translateY(-50%);color:var(--sub);font-size:11px}
.jq-plot i{position:absolute;right:-3px;transform:translateY(-50%);width:6px;height:6px;background:#b051fe;box-shadow:0 0 0 4px #b051fe22;border-radius:50%;transition:top .2s}
.jq-depth>.mu-small{display:flex;justify-content:space-between;margin-left:26px}
.jq-live .mu-header{padding-right:12px}
.jq-live .mu-pill:is([data-status=idle],[data-status=queued]){color:var(--mui-muted);background:var(--line)}
.jq-live .mu-pill[data-status=paused]:before{display:block}
.jq-live .mu-header button{transition:background-color .14s}
.jq-live .jq-buttons .mu-btn{padding-left:6px;color:var(--mu-black)}
.jq-buttons .mu-btn[aria-pressed=false] svg{color:var(--sub)}
.jq-live .jq-buttons .mu-btn[aria-pressed=true]{color:var(--mui-blue)}
.jq-buttons{gap:8px}.jq-step{width:78px;justify-content:space-between;gap:0;font-weight:var(--mui-weight-medium)}.jq-step button{color:var(--sub)}
.jq-live>.mu-stats .mu-small{margin-left:1px;font-size:13px}
.jq-body{position:relative}
.jq-body[data-wide=true]{grid-template-columns:var(--queue) minmax(0,1fr) 92px;min-height:calc(46px * var(--slots) + 52px)}
.jq-body .mu-caption{line-height:16px;height:16px}
.jq-body>div:not(.jq-results)>.mu-caption{display:flex;align-items:center;gap:6px}
.jq-body .mu-caption b{letter-spacing:normal;margin-left:0;text-transform:none}
.jq-body[data-wide=true] .jq-wait{padding:0;margin:10px 0 0;overflow:visible;max-height:none;display:flow-root}
.jq-well{border-radius:6px;background:var(--mui-surface);box-shadow:inset 0 0 0 .5px var(--line)}
.jq-slot{gap:8px;padding:6px 6px 6px 8px;animation:jqSlot .42s var(--mu-ease) both;box-shadow:inset 0 0 0 .5px var(--line)}
.jq-slot:nth-child(2){margin-top:10px}
.jq-slot .mu-icon{width:24px;height:24px}
.jq-slot>.mu-elide{color:var(--mu-black);line-height:16px}
.jq-track,.jq-body[data-wide=true] .jq-empty{width:var(--track);height:28px;border-radius:6px}
.jq-track,.jq-empty{background:repeating-linear-gradient(-45deg,transparent 0 6px,var(--queue-hatch,var(--soft)) 6px 6.5px);box-shadow:inset 0 0 0 .5px var(--line)}
.jq-empty{padding:0 10px}
.jq-layer{position:absolute;inset:0 0 1px;pointer-events:none}
.jq-layer button.jq-job{pointer-events:auto;position:absolute;left:0;top:0;transition:translate .56s var(--mu-ease),width .56s var(--mu-ease),height .56s var(--mu-ease),border-radius .56s var(--mu-ease),background-color .32s,box-shadow .32s,opacity .24s}
.jq-live .jq-job{--tone:#a651f0;--edge-color:color-mix(in srgb,var(--tone) 30%,transparent);border-radius:6px;display:block;padding:0;line-height:16px}
.jq-content{display:flex;align-items:center;gap:6px;position:absolute;inset:0;padding:0 8px 0 6px;transition:opacity .2s .16s}
.jq-live .jq-job:where([data-running=false]:not([data-result])){box-shadow:var(--queue-shadow,var(--elev))}
.jq-live .jq-job[data-kind=tool]{--tone:#14b3f0;--edge-color:color-mix(in srgb,var(--tone) 28%,transparent)}
.jq-live .jq-job[data-kind=agent]{--tone:#757575}
.jq-live .jq-job[data-dot=true]{padding:0;border-radius:2px;background:color-mix(in srgb,var(--tone) 20%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--tone) 36%,transparent)}
.jq-job[data-dot=true]>*{opacity:0}
.jq-job[data-running=true]:not([data-hold=true]) .mu-small{color:var(--mui-blue)}
.jq-countdown{font-variant-numeric:tabular-nums}
.jq-job[data-kind=llm] .jq-glyph{color:var(--mu-llm-meta,var(--tone));background:color-mix(in srgb,var(--tone) 10%,transparent)}
.jq-job[data-kind=tool] .jq-glyph{color:var(--mu-tool-meta,var(--tone));background:var(--mui-panel);box-shadow:var(--elev)}
.jq-job[data-running=true]{background:var(--mui-panel);box-shadow:var(--elev)}
.jq-job>i{--edge:calc(100% - var(--progress));clip-path:inset(0 var(--edge) 0 0 round 6px);transition:clip-path .26s linear,opacity .3s var(--mu-ease),background-color .3s,box-shadow .3s;inset:0;border-radius:6px;box-shadow:inset 0 0 0 .5px var(--edge-color);animation:jqGrow .56s var(--mu-ease) backwards}
.jq-job[data-kind=tool]>i{background:color-mix(in srgb,var(--tone) 8.5%,transparent)}
.jq-job[data-running=true]:not([data-hold=true]) .mu-small{color:var(--mu-llm-meta,var(--mui-blue))}
.jq-job[data-kind=tool][data-running=true]:not([data-hold=true]) .mu-small{color:var(--mu-tool-meta,var(--mui-blue))}
.jq-live .jq-job:not([data-result]){animation:jqDrop .52s var(--mu-ease) backwards}
.jq-live .jq-job .mu-small,.jq-step,.jq-body .mu-caption b,.jq-depth{font-variant-numeric:tabular-nums}
.jq-live .jq-step{width:78px;padding:2px 2px 2px 10px;color:var(--mu-black)}
.jq-step button{width:24px;height:24px}
.jq-live .jq-slot{background:var(--mu-rail,var(--mui-surface))}
.jq-live .jq-results button{box-shadow:inset 0 0 0 .5px var(--line);background:var(--mu-rail,var(--mui-surface))}
.jq-live .jq-results b{line-height:24px;letter-spacing:-.2px}
.jq-layer .jq-job .mu-elide{flex:1;text-align:left}
.jq-live .mu-inspector{animation:jqOpen .2s var(--mu-ease) both}
@keyframes jqDrop{from{opacity:0;transform:translateY(-10px) scale(.6)}}
@keyframes jqGrow{from{clip-path:inset(0 100% 0 0 round 6px)}}
@keyframes jqOpen{from{opacity:0;transform:translateY(-4px) scale(.97)}}
@keyframes jqGlow{from{filter:opacity(.45)}to{filter:opacity(1)}}
.jq-job>i:before,.jq-job>i:after{content:"";position:absolute;inset:0;transition:opacity .3s var(--mu-ease)}
.jq-job>i:before{background:linear-gradient(90deg,transparent,white,transparent) no-repeat 0 0/60px 100%;opacity:.7;animation:muFlow 1.5s linear infinite}
.jq-job>i:after{left:auto;right:var(--edge);width:28px;background:linear-gradient(90deg,transparent,var(--edge-color));animation:jqGlow 1.1s ease-in-out alternate infinite}
.jq-job[data-hold=true]>i:before,.jq-job[data-hold=true]>i:after{opacity:0;animation-play-state:paused}
.jq-job[data-hold=true]>i{opacity:.55}
.jq-live .jq-results button{box-shadow:inset 0 0 0 .5px var(--line);min-height:0}
.jq-layer button.jq-job[data-result]{pointer-events:none;z-index:1;--tone:#14a04c;background:var(--mui-panel);animation:jqLand .48s var(--mu-ease) .2s forwards,jqVanish .2s ease .42s forwards}
.jq-layer button.jq-job[data-result=failed]{--tone:#ee4826}
.jq-job[data-result]>*:not(i){animation:jqVanish .16s ease .2s forwards}
.jq-job[data-result]>i:before,.jq-job[data-result]>i:after{display:none}
@keyframes jqLand{to{translate:var(--destination);width:10px;height:10px;padding:0;border-radius:3px;background-color:var(--tone);box-shadow:none}}
@keyframes jqVanish{to{opacity:0}}
.jq-live .mu-inspector .mu-dismiss{right:8px;top:14px;width:28px;height:28px}
.jq-live .mu-inspector .mu-dismiss svg{width:14px;height:14px}
.jq-live button.jq-job:is(:hover,[aria-expanded=true]){z-index:2}
.jq-live button.jq-job[data-running=false]:not([data-result]):is(:hover,[aria-expanded=true]){box-shadow:0 0 0 1px var(--edge-color),0 2px 8px -2px rgb(0 0 0 / 10%)}
.jq-priority{flex:none;display:grid;place-items:center;border-radius:4px;width:16px;height:16px;color:var(--mui-amber);background:var(--mui-amber-soft)}
.jq-results{padding-top:26px;gap:8px}
.jq-results .mu-caption{height:20px;gap:8px}
.jq-results b{line-height:28px;font-variant-numeric:tabular-nums;color:var(--mu-black)}
.jq-depth{padding:11px 16px 12px}
.jq-depth>.mu-caption{display:block;margin-top:1px}
.jq-depth>.mu-small{line-height:16px}
.jq-plot{box-sizing:content-box}
.jq-plot span{font-size:12px;line-height:16px}.jq-plot span:not(:nth-child(2)){right:calc(100% + 14px);margin-top:-.5px}
.jq-plot i{box-shadow:0 0 0 2px var(--mui-panel);background:#af62f2}
.jq-plot i:before{content:"";position:absolute;inset:0;background:inherit;border-radius:50%;animation:jqPing 1.6s ease-out infinite}
.jq-live .mu-inspector{width:min(280px,100%)}
.jq-live .mu-head>div{line-height:16px}
.jq-live .mu-head strong{line-height:18px}
.jq-live .mu-head>.mu-pill{flex-shrink:0}
.jq-live .mu-head{padding-right:28px}
.jq-live .mu-inspector .mu-stats{grid-template-columns:repeat(2,1fr);column-gap:12px}
.jq-live .mu-inspector .mu-stats>div{min-width:0}
.jq-live .jq-detail-icon[data-kind=llm]{background:#a651f01a;color:#a651f0;box-shadow:none}
.jq-live .mu-actions{justify-content:flex-start}
.jq-live .mu-actions button:not([data-primary]){color:var(--mui-red);order:1;padding-left:6px}
.jq-live .mu-actions button[data-primary]{color:var(--mu-black);background:var(--mui-panel)}
.jq-live .mu-actions button:hover{background:var(--soft)}
@keyframes jqPing{from{opacity:.5;transform:scale(1)}to{opacity:0;transform:scale(2.8)}}
@keyframes jqSlot{from{opacity:0;transform:translateX(-8px)}}
@container(max-width:600px){
.jq-body{grid-template-columns:1fr;gap:12px;padding:10px}
.jq-results{flex-direction:row;padding:0}.jq-results button{flex-direction:row;align-items:center}
.jq-live .jq-body{padding:12px;gap:12px}.jq-wait{max-height:139px;display:flex;flex-direction:column}.jq-wait button{flex-shrink:0}
.jq-mini{display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px;padding:10px;margin-top:6px;min-height:48px;background:var(--mui-surface);border-radius:6px}
.jq-live .jq-mini button.jq-job{width:12px;height:12px;overflow:hidden;padding:0;margin:0;border-radius:2px;background:color-mix(in srgb,var(--tone) 20%,transparent)}
.jq-mini .jq-job>*{opacity:0}
.jq-live .jq-results{flex-direction:row;padding-top:0}
.jq-results button{flex-direction:row;align-items:center;justify-content:flex-start;padding:10px;gap:6px}
.jq-results .mu-caption{display:contents}
.jq-results svg{order:-2}.jq-results b{order:-1;font-size:15px;line-height:20px}
.jq-wait>.mu-small{margin:10px auto}
.jq-slot>.mu-elide{display:none}.jq-slot .jq-job,.jq-empty{width:auto;flex:1}
}
@container(max-width:440px){
.jq-live .mu-header{flex-wrap:wrap}.jq-buttons{width:100%;justify-content:space-between}
.jq-live .mu-header>.mu-small{display:none}
}
`;
