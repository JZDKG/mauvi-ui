import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";

export type QueuePriority = "high" | "normal" | "low";
export type QueueWorkerStatus = "idle" | "busy";

export interface QueueTask {
  id: string;
  title: string;
  priority: QueuePriority;
  /** 预计耗时文案，如「约 3 分钟」 */
  eta: string;
  /** 期望执行的 Agent，未指定则任意空闲槽位可领取 */
  agent?: string;
}

export interface QueueWorker {
  id: string;
  name: string;
  status: QueueWorkerStatus;
  currentTask?: string;
}

export interface AgentQueueProps {
  tasks?: QueueTask[];
  workers?: QueueWorker[];
  paused?: boolean;
  title?: string;
  onReorder?: (tasks: QueueTask[]) => void;
  onTogglePause?: (paused: boolean) => void;
  onAssign?: (task: QueueTask, worker: QueueWorker) => void;
}

const DEFAULT_TASKS: QueueTask[] = [
  { id: "q1", title: "修复 Mauvi 终端输出乱码", priority: "high", eta: "约 4 分钟", agent: "Codex" },
  { id: "q2", title: "为组件库补 TerminalView 演示", priority: "normal", eta: "约 6 分钟", agent: "Claude" },
  { id: "q3", title: "整理昨晚的会话摘要并归档", priority: "normal", eta: "约 2 分钟" },
  { id: "q4", title: "检查 OpenHands 额度是否到账", priority: "low", eta: "约 1 分钟", agent: "Gemini" },
  { id: "q5", title: "给 mauvi-ui 写发布说明草稿", priority: "low", eta: "约 5 分钟" },
];

const DEFAULT_WORKERS: QueueWorker[] = [
  { id: "w1", name: "Claude", status: "busy", currentTask: "重构 AgentInbox 筛选逻辑" },
  { id: "w2", name: "Codex", status: "busy", currentTask: "跑 mauvi-ui 类型检查" },
  { id: "w3", name: "Gemini", status: "idle" },
];

const PRIORITY_LABEL: Record<QueuePriority, string> = {
  high: "高优先级",
  normal: "中优先级",
  low: "低优先级",
};

const AVATAR_COLORS: CSSProperties[] = [
  { background: "var(--mui-purple-soft)", color: "var(--mui-purple)" },
  { background: "var(--mui-blue-soft)", color: "var(--mui-blue)" },
  { background: "var(--mui-green-soft)", color: "var(--mui-green-text)" },
  { background: "var(--mui-amber-soft)", color: "var(--mui-aq-amber-text)" },
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const sameOrder = (a: QueueTask[], b: QueueTask[]) =>
  a.length === b.length && a.every((t, i) => t.id === b[i]?.id);

const tasksSignature = (list: QueueTask[]) =>
  JSON.stringify(list.map((t) => [t.id, t.title, t.priority, t.eta, t.agent]));

const workersSignature = (list: QueueWorker[]) =>
  JSON.stringify(list.map((w) => [w.id, w.name, w.status, w.currentTask]));

export function AgentQueue({
  tasks: tasksProp = DEFAULT_TASKS,
  workers: workersProp = DEFAULT_WORKERS,
  paused: pausedProp = false,
  title = "任务队列",
  onReorder,
  onTogglePause,
  onAssign,
}: AgentQueueProps) {
  const [queue, setQueue] = useState<QueueTask[]>(tasksProp);
  const [workers, setWorkers] = useState<QueueWorker[]>(workersProp);
  const [paused, setPaused] = useState(pausedProp);
  const [dragId, setDragId] = useState<string | null>(null);
  const [grabbedId, setGrabbedId] = useState<string | null>(null);
  const [leavingId, setLeavingId] = useState<string | null>(null);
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
  const pendingFocusIdRef = useRef<string | null>(null);

  useEffect(() => {
    setPaused(pausedProp);
  }, [pausedProp]);

  useEffect(() => {
    const nextSig = tasksSignature(tasksProp);
    if (nextSig !== prevTasksSigRef.current) {
      prevTasksSigRef.current = nextSig;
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
  }, [queue]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      fn();
    }, ms);
    timers.current.push(id);
  };

  const idleWorker = workers.find((w) => w.status === "idle");
  const canClaim = !paused && !leavingId && queue.length > 0 && !!idleWorker;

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
    const leaveDelay = prefersReducedMotion() ? 0 : 280;
    // 队首先滑出，再落入空闲槽位并高亮
    setLeavingId(task.id);
    schedule(() => {
      setQueue((q) => q.filter((t) => t.id !== task.id));
      setWorkers((ws) =>
        ws.map((w) =>
          w.id === worker.id
            ? { ...w, status: "busy" as const, currentTask: task.title }
            : w,
        ),
      );
      setLeavingId(null);
      claimingRef.current = false;
      setHighlightId(worker.id);
      setAnnounce(`已将「${task.title}」分配给 ${worker.name}`);
      onAssign?.(task, worker);
      schedule(() => setHighlightId((cur) => (cur === worker.id ? null : cur)), 1400);
    }, leaveDelay);
  };

  const onDragStartRow = (e: DragEvent, taskId: string) => {
    setGrabbedId(null);
    grabStartRef.current = null;
    setDragId(taskId);
    dragStartRef.current = queueRef.current;
    dragDroppedRef.current = false;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", taskId);
  };

  const onDragOverRow = (e: DragEvent<HTMLDivElement>, overId: string) => {
    if (!dragId || overId === leavingId) return;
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

  const onDrop = (e: DragEvent) => {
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
    if (leavingId) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbedId === task.id) {
        const start = grabStartRef.current;
        grabStartRef.current = null;
        setGrabbedId(null);
        const current = queueRef.current;
        if (start && !sameOrder(start, current)) {
          onReorder?.(current);
          setAnnounce(`已将「${task.title}」放到第 ${index + 1} 位`);
        } else {
          setAnnounce(`已放下「${task.title}」`);
        }
      } else {
        grabStartRef.current = queueRef.current;
        setGrabbedId(task.id);
        setAnnounce(`已抓取「${task.title}」，当前第 ${index + 1} 位，按上下方向键移动，按空格或回车放下，按 Esc 取消`);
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
      setAnnounce(`已取消移动「${task.title}」`);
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
      setAnnounce(`「${task.title}」已移至第 ${to + 1} 位，共 ${next.length} 项`);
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
    <div className="mui-anim mui-aq">
      <style>{muiTokens + css}</style>
      <div className="mui-aq-head">
        <span className="mui-aq-title">{title}</span>
        <span className="mui-aq-count">{queue.length} 待处理</span>
        <span className="mui-aq-spacer" />
        <span className={`mui-aq-pause-label ${paused ? "on" : ""}`}>
          {paused ? "已暂停" : "运行中"}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={paused}
          aria-label="暂停队列"
          className={`mui-aq-switch ${paused ? "on" : ""}`}
          onClick={togglePause}
        >
          <i aria-hidden="true" />
        </button>
      </div>

      <div className="mui-aq-section">执行槽位</div>
      <div className="mui-aq-workers">
        {workers.map((w, i) => (
          <div
            key={w.id}
            className={`mui-aq-worker ${highlightId === w.id ? "is-highlight" : ""}`}
          >
            <span
              className="mui-aq-avatar"
              style={AVATAR_COLORS[i % AVATAR_COLORS.length]}
            >
              {w.name.trim().slice(0, 1).toUpperCase() || "?"}
              <i className={`mui-aq-dot ${w.status}`} aria-hidden="true" />
            </span>
            <span className="mui-aq-worker-main">
              <span className="mui-aq-worker-name">{w.name}</span>
              <span className="mui-aq-worker-task">
                {w.status === "busy" ? w.currentTask ?? "执行中…" : "空闲，等待领取"}
              </span>
            </span>
            <span className={`mui-aq-worker-status ${w.status}`}>
              {w.status === "busy" ? "忙碌" : "空闲"}
            </span>
          </div>
        ))}
      </div>

      <div className="mui-aq-section mui-aq-section-row">
        <span>等待队列</span>
        <button
          type="button"
          className="mui-aq-claim"
          disabled={!canClaim}
          onClick={claimNext}
          title={
            paused
              ? "队列已暂停"
              : !idleWorker
                ? "没有空闲槽位"
                : queue.length === 0
                  ? "队列为空"
                  : undefined
          }
        >
          领取下一个
        </button>
      </div>

      <div className="mui-aq-list" onDragOver={(e) => { if (dragId) e.preventDefault(); }} onDrop={onDrop}>
        {queue.length === 0 && (
          <div className="mui-aq-empty">队列已清空，所有任务都已分配 🎉</div>
        )}
        {queue.map((task, i) => {
          const isGrabbed = grabbedId === task.id;
          return (
            <div
              key={task.id}
              draggable={!leavingId}
              onDragStart={(e) => onDragStartRow(e, task.id)}
              onDragOver={(e) => onDragOverRow(e, task.id)}
              onDragEnd={onDragEnd}
              className={`mui-aq-row ${dragId === task.id ? "is-dragging" : ""} ${
                isGrabbed ? "is-grabbed" : ""
              } ${leavingId === task.id ? "is-leaving" : ""}`}
              style={{ animationDelay: `${Math.min(i, 6) * 35}ms` }}
            >
              <button
                ref={(el) => { handleRefs.current.set(task.id, el); }}
                type="button"
                className="mui-aq-grip"
                aria-pressed={isGrabbed}
                aria-label={`排序「${task.title}」（第 ${i + 1} 位）`}
                disabled={!!leavingId}
                onKeyDown={(e) => onHandleKey(e, task, i)}
                onBlur={() => onHandleBlur(task)}
              >⠿</button>
              <span className="mui-aq-pos">{i + 1}</span>
              <span className="mui-aq-task-main">
                <span className="mui-aq-task-title">{task.title}</span>
                <span className="mui-aq-task-meta">
                  {task.agent ? `${task.agent} · ` : "任意 Agent · "}
                  {task.eta}
                </span>
              </span>
              <span className={`mui-aq-badge ${task.priority}`}>
                {PRIORITY_LABEL[task.priority]}
              </span>
            </div>
          );
        })}
      </div>
      {paused && queue.length > 0 && (
        <div className="mui-aq-paused-note">队列已暂停，恢复后可继续领取任务。</div>
      )}
      <div className="mui-aq-sr" role="status" aria-live="polite" aria-atomic="true">{announce}</div>
    </div>
  );
}

const css = `
.mui-aq,.mui-aq *{box-sizing:border-box}
.mui-aq{--mui-aq-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-aq-in .3s ease-out both}
[data-theme="dark"] .mui-aq{--mui-aq-amber-text:var(--mui-amber)}
@keyframes mui-aq-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-aq-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-aq-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.mui-aq-count{flex:none;padding:1px 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-aq-spacer{flex:1}
.mui-aq-pause-label{flex:none;font-size:12.5px;color:var(--mui-muted);transition:color .18s}
.mui-aq-pause-label.on{color:var(--mui-aq-amber-text);font-weight:600}
.mui-aq-switch{position:relative;width:36px;height:20px;padding:0;border:0;border-radius:99px;background:var(--mui-border-strong);cursor:pointer;transition:background .2s ease-out,transform .15s;flex:none}
.mui-aq-switch:active{transform:scale(.97)}
.mui-aq-switch:focus-visible,.mui-aq-claim:focus-visible,.mui-aq-grip:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-aq-switch i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:var(--mui-shadow-sm);transition:transform .22s ease-out}
.mui-aq-switch.on{background:var(--mui-amber)}
.mui-aq-switch.on i{transform:translateX(16px)}
.mui-aq-section{padding:12px 16px 6px;font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint)}
.mui-aq-section-row{display:flex;align-items:center;justify-content:space-between;padding-top:14px}
.mui-aq-workers{padding:0 8px;display:flex;flex-direction:column;gap:2px}
.mui-aq-worker{display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;transition:background .3s ease-out}
.mui-aq-worker.is-highlight{animation:mui-aq-highlight 1.4s ease-out both}
@keyframes mui-aq-highlight{0%{background:var(--mui-blue-soft)}100%{background:transparent}}
.mui-aq-avatar{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:32px;height:32px;border-radius:9px;font-size:14px;font-weight:700}
.mui-aq-dot{position:absolute;right:-2px;bottom:-2px;width:9px;height:9px;border-radius:50%;border:2px solid var(--mui-bg)}
.mui-aq-dot.idle{background:var(--mui-green)}
.mui-aq-dot.busy{background:var(--mui-blue);animation:mui-aq-pulse 1.3s ease-in-out infinite}
@keyframes mui-aq-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.mui-aq-worker-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-worker-name{font-weight:600;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-worker-task{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-worker-status{flex:none;font-size:12px;font-weight:600}
.mui-aq-worker-status.idle{color:var(--mui-green-text)}
.mui-aq-worker-status.busy{color:var(--mui-blue)}
.mui-aq-claim{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;letter-spacing:0;transition:opacity .15s ease-out,transform .15s}
.mui-aq-claim:hover:not(:disabled){opacity:.88}
.mui-aq-claim:active:not(:disabled){transform:scale(.97)}
.mui-aq-claim:disabled{opacity:.35;cursor:not-allowed}
.mui-aq-list{padding:2px 8px 12px}
.mui-aq-empty{padding:20px 10px;text-align:center;color:var(--mui-muted);font-size:13px;animation:mui-aq-in .25s ease-out both}
.mui-aq-row{display:flex;align-items:center;gap:9px;padding:9px 8px;border-radius:10px;cursor:grab;transition:background .15s ease-out,opacity .28s ease-out,transform .28s ease-out;animation:mui-aq-in .28s ease-out both}
.mui-aq-row:hover{background:var(--mui-surface)}
.mui-aq-row:active{cursor:grabbing}
.mui-aq-row.is-dragging{opacity:.45;background:var(--mui-blue-soft)}
.mui-aq-row.is-grabbed{background:var(--mui-bg);box-shadow:var(--mui-shadow);outline:2px solid var(--mui-blue);outline-offset:-1px}
.mui-aq-row.is-leaving{opacity:0;transform:translateX(28px);filter:blur(2px)}
.mui-aq-grip{flex:none;display:grid;place-items:center;width:16px;height:22px;padding:0;border:0;border-radius:4px;background:none;color:var(--mui-faint);cursor:grab;font:inherit;font-size:13px;line-height:1;touch-action:none;-webkit-user-select:none;user-select:none}
.mui-aq-grip:hover{color:var(--mui-muted)}
.mui-aq-grip:active{cursor:grabbing}
.mui-aq-grip:disabled{cursor:not-allowed;opacity:.5}
.mui-aq-pos{flex:none;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-aq-task-main{display:flex;flex-direction:column;flex:1;min-width:0}
.mui-aq-task-title{font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-task-meta{color:var(--mui-muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-aq-badge{flex:none;padding:1px 8px;border-radius:99px;font-size:11.5px;font-weight:600}
.mui-aq-badge.high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-aq-badge.normal{background:var(--mui-amber-soft);color:var(--mui-aq-amber-text)}
.mui-aq-badge.low{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-aq-paused-note{margin:0 16px 14px;padding:8px 10px;border-radius:8px;background:var(--mui-amber-soft);color:var(--mui-aq-amber-text);font-size:12.5px;animation:mui-aq-in .25s ease-out both}
.mui-aq-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
`;
