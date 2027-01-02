// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { InboxHeader } from "./inbox-header.js";
import { Pagination } from "./collection-pages.js";
import { IconArrowUpRight, IconCheck, IconChevronDown, IconRefresh } from "./icons";

export type InboxStatus = "queued" | "interrupted" | "cancelled" | "waiting_user" | "completed" | "running" | "done" | "failed" | "waiting";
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

export interface AgentInboxLabels {
  title?: string;
  board?: string;
  list?: string;
  needsYou?: string;
  tabAll?: string;
  tabRunning?: string;
  tabWaiting?: string;
  tabFailed?: string;
  statusRunning?: string;
  statusDone?: string;
  statusFailed?: string;
  statusWaiting?: string;
  approve?: string;
  reject?: string;
  retry?: string;
  open?: string;
  feedbackPending?: string;
  feedbackFailed?: string;
  feedbackApproved?: string;
  feedbackRejected?: string;
  feedbackRetried?: string;
  totalCountAria?: (count: number) => string;
  filterAria?: (title: string) => string;
  emptyFilter?: (tabLabel: string) => string;
  viewAll?: string;
  recentStepsAria?: string;
  actionAnnouncement?: (taskTitle: string, feedbackLabel: string) => string;
}

export interface AgentInboxProps {
  tasks: InboxTask[];
  pageSize?: number;
  locale?: "en" | "zh";
  /** Keep all seven status filters visible even when a category is empty. */
  allStates?: boolean;
  view?: "list" | "board";
  defaultView?: "list" | "board";
  onViewChange?: (view: "list" | "board") => void;
  /** 任务 id 唯一。同步返回 true 或 Promise 成功表示已确认，false/抛错允许重试。
   * 无返回值时等待宿主更新任务状态或移除任务。 */
  onAction?: (id: string, action: InboxAction) => unknown;
  title?: string;
  labels?: AgentInboxLabels;
}

type ActionState = {
  status: InboxStatus;
  feedback: Exclude<InboxAction, "open"> | "pending" | "failed";
};

type Filter = "all" | Exclude<InboxStatus, "waiting_user" | "completed">;
function group(status: InboxStatus): Filter {
  return status === "waiting_user" ? "waiting" : status === "completed" ? "done" : status;
}

const DEFAULT_LABELS: Required<AgentInboxLabels> = {
  title: "Agent Inbox",
  board: "Board",
  list: "List",
  needsYou: "Needs you",
  tabAll: "All",
  tabRunning: "Running",
  tabWaiting: "Needs approval",
  tabFailed: "Failed",
  statusRunning: "Running",
  statusDone: "Done",
  statusFailed: "Failed",
  statusWaiting: "Needs approval",
  approve: "Approve",
  reject: "Reject",
  retry: "Retry",
  open: "Open",
  feedbackPending: "Awaiting confirmation…",
  feedbackFailed: "Action failed. Please try again.",
  feedbackApproved: "Approved",
  feedbackRejected: "Rejected",
  feedbackRetried: "Retry triggered",
  totalCountAria: (count) => `${count} ${count === 1 ? "task" : "tasks"} total`,
  filterAria: (title) => `${title} filters`,
  emptyFilter: (tabLabel) => `No "${tabLabel}" tasks`,
  viewAll: "View all",
  recentStepsAria: "Recent steps",
  actionAnnouncement: (taskTitle, fb) => `"${taskTitle}" — ${fb}`,
};

const EASE_OUT = muiMotion.ease.out;

export function AgentInbox({ tasks, pageSize, locale, allStates, onAction, title: titleProp, labels, view, defaultView = "list", onViewChange }: AgentInboxProps) {
  const [localView, setLocalView] = useState(defaultView);
  const board = (view ?? localView) === "board";
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const zh = locale === "zh";
  const [page, go] = useState(1);
  const size = pageSize && pageSize >= 1 ? Math.floor(pageSize) : Math.max(1, tasks.length);
  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: L.tabAll },
    { key: "running", label: L.tabRunning },
    { key: "waiting", label: L.tabWaiting },
    { key: "failed", label: L.tabFailed },
  ];
  const statusLabels: Record<InboxStatus, string> = {
    running: L.statusRunning,
    done: L.statusDone,
    failed: L.statusFailed,
    waiting: L.statusWaiting,
    waiting_user: zh ? "等待处理" : "Needs input",
    completed: L.statusDone,
    queued: zh ? "排队中" : "Queued",
    interrupted: zh ? "已中断" : "Interrupted",
    cancelled: zh ? "已取消" : "Cancelled",
  };
  if (allStates || tasks.some(t => t.status === "waiting_user")) {
    tabs[2].label = statusLabels.waiting_user;
  }
  for (const key of ["interrupted", "queued", "done", "cancelled"] as const) {
    if (allStates || tasks.some(t => group(t.status) === key)) tabs.push({key, label: statusLabels[key]});
  }
  const actionFeedback: Record<ActionState["feedback"], string> = {
    pending: L.feedbackPending,
    failed: L.feedbackFailed,
    approve: L.feedbackApproved,
    reject: L.feedbackRejected,
    retry: L.feedbackRetried,
  };
  const reduceMotion = useHydratedReducedMotion();
  const [requested, setFilter] = useState<Filter>("all");
  const filter = tabs.some(t => t.key === requested) ? requested : "all";
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState(() => new Map<string, ActionState>());
  const actions = useRef(feedback);
  const [announce, setAnnounce] = useState("");

  const prevIds = useRef<Set<string> | null>(null);
  const newTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const baseId = useId();
  const pillId = `${baseId}-tab-pill`;

  useEffect(() => () => {
    if (newTimerRef.current !== null) clearTimeout(newTimerRef.current);
    actions.current = new Map();
  }, []);

  // props 新增的任务入场高亮，并清理已移除任务的状态
  useEffect(() => {
    const statusById = new Map(tasks.map((task) => [task.id, task.status]));
    const ids = new Set(statusById.keys());
    const retained = new Map([...actions.current].filter(([id, state]) => statusById.get(id) === state.status));
    if (retained.size !== actions.current.size) {
      actions.current = retained;
      setFeedback(retained);
    }
    if (prevIds.current) {
      const added = tasks.filter((t) => !prevIds.current!.has(t.id)).map((t) => t.id);
      if (added.length) {
        setNewIds((prev) => {
          const next = new Set(prev);
          for (const id of added) next.add(id);
          return next;
        });
        if (newTimerRef.current !== null) clearTimeout(newTimerRef.current);
        newTimerRef.current = setTimeout(() => {
          newTimerRef.current = null;
          setNewIds(new Set());
        }, 1800);
      }
    }
    prevIds.current = ids;
    setExpandedId((cur) => (cur && !ids.has(cur) ? null : cur));
  }, [tasks]);

  const count = (f: Filter) => (f === "all" ? tasks.length : tasks.filter((t) => group(t.status) === f).length);
  const matching = filter === "all" ? tasks : tasks.filter(t => group(t.status) === filter);
  const current = Math.min(page, Math.max(1, Math.ceil(matching.length / size)));
  const visible = matching.slice((current - 1) * size, current * size);
  const pinned = tasks.find(t => t.id === expandedId);

  const columns = [
    { id: "attention", label: L.needsYou, rows: visible.filter(t => group(t.status) === "waiting" || t.status === "failed" || t.status === "interrupted") },
    { id: "running", label: visible.some(t=>t.status==="queued") ? (zh?"执行中与排队":"Active & queued") : L.statusRunning, rows: visible.filter(t => t.status === "running" || t.status === "queued") },
    { id: "done", label: visible.some(t=>t.status==="cancelled") ? (zh?"已结束":"Closed") : L.statusDone, rows: visible.filter(t => group(t.status) === "done" || t.status === "cancelled") },
  ];

  const act = async (e: MouseEvent, task: InboxTask, action: InboxAction) => {
    e.stopPropagation();
    if (!onAction) return;
    if (action === "open") {
      try {
        await onAction(task.id, action);
      } catch {
        setAnnounce(L.actionAnnouncement(task.title, L.feedbackFailed));
      }
      return;
    }
    const current = actions.current.get(task.id);
    if (current && current.feedback !== "failed") return;

    const update = (value: ActionState["feedback"]) => {
      const state = { status: task.status, feedback: value };
      actions.current = new Map(actions.current).set(task.id, state);
      setFeedback(actions.current);
      setAnnounce(L.actionAnnouncement(task.title, actionFeedback[value]));
      return state;
    };
    // 操作开始时就锁定。仅处理本次请求的回执，忽略任务移除、变更或重试后的旧结果。
    const pending = update("pending");
    try {
      const result = onAction(task.id, action);
      const asyncResult = result instanceof Promise || (typeof result === "object" && result && "then" in result);
      if (result !== true && result !== false && !asyncResult) return;
      const confirmed = await result;
      if (actions.current.get(task.id) === pending) update(confirmed === false ? "failed" : action);
    } catch {
      if (actions.current.get(task.id) === pending) update("failed");
    }
  };

  const selectTab = (nextKey: Filter, idx?: number) => {
    setFilter(nextKey);
    go(1);
    if (typeof idx === "number") {
      const btn = tabRefs.current[idx];
      btn?.focus();
      btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  const onTabKeyDown = (e: KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    selectTab(tabs[next].key, next);
  };

  const onRowKeyDown = (e: KeyboardEvent, taskId: string, expanded: boolean) => {
    if (e.key === "Escape" && expanded) {
      e.preventDefault();
      e.stopPropagation();
      setExpandedId(null);
      triggerRefs.current.get(taskId)?.focus();
    }
  };

  const foldTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.22, ease: EASE_OUT };

  const enterTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: EASE_OUT };

  const renderTask = (task: InboxTask, i: number) => {
    const expanded = expandedId === task.id;
    const panelId = `${baseId}-row-${task.id}`;
    const state = feedback.get(task.id);
    const fbAction = state?.status === task.status ? state.feedback : undefined;
    const locked = !onAction || (fbAction !== undefined && fbAction !== "failed");
    const isNew = newIds.has(task.id);
    return (
      <motion.div
        key={task.id}
        layout={reduceMotion ? false : "position"}
        className={`mui-ai-row ${expanded ? "is-open" : ""} ${isNew ? "is-new" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.18, delay: Math.min(i, 6) * 0.025, ease: EASE_OUT }
        }
        onKeyDown={(e) => onRowKeyDown(e, task.id, expanded)}
      >
        <button
          ref={(el) => {
            if (el) triggerRefs.current.set(task.id, el);
            else triggerRefs.current.delete(task.id);
          }}
          type="button"
          className="mui-ai-row-main"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpandedId(expanded ? null : task.id)}
        >
          <span className={`mui-ai-pill status-${task.status}`}>
            <i
              className={`mui-ai-dot ${task.status === "running" ? "pulse" : ""}`}
              aria-hidden="true"
            />
            {statusLabels[task.status]}
          </span>
          <span className="mui-ai-task">
            <span className="mui-ai-task-title">{task.title}</span>
            {task.executor && <span className="mui-ai-executor">{task.executor}</span>}
          </span>
          <span className="mui-ai-time">{task.timeLabel}</span>
          <IconChevronDown size={15} className={`mui-ai-chevron ${expanded ? "open" : ""}`} />
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="fold"
              id={panelId}
              className="mui-ai-fold"
              inert={!expanded}
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1, pointerEvents: "auto" }}
              exit={reduceMotion ? { opacity: 0, pointerEvents: "none" } : { height: 0, opacity: 0, pointerEvents: "none" }}
              transition={foldTransition}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-ai-detail">
                {task.steps && task.steps.length > 0 && (
                  <ul className="mui-ai-steps" aria-label={L.recentStepsAria}>
                    {task.steps.map((step, si) => (
                      <li key={si} className="mui-ai-step">
                        <span className="mui-ai-step-rail" aria-hidden="true">
                          <i className="mui-ai-step-dot" />
                        </span>
                        <span className="mui-ai-step-text">{step}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mui-ai-actions" aria-busy={fbAction === "pending"}>
                  {task.status === "waiting" && (
                    <>
                      <button type="button" className="mui-ai-btn primary" disabled={locked} onClick={(e) => act(e, task, "approve")}>{L.approve}</button>
                      <button type="button" className="mui-ai-btn" disabled={locked} onClick={(e) => act(e, task, "reject")}>{L.reject}</button>
                    </>
                  )}
                  {task.status === "failed" && (
                    <button type="button" className="mui-ai-btn primary" disabled={locked} onClick={(e) => act(e, task, "retry")}>
                      <IconRefresh size={13} /> {L.retry}
                    </button>
                  )}
                  <button type="button" className="mui-ai-btn" disabled={!onAction} onClick={(e) => act(e, task, "open")}>
                    {L.open} <IconArrowUpRight size={13} />
                  </button>
                  <AnimatePresence>
                    {fbAction && (
                      <motion.span
                        key={fbAction}
                        className={`mui-ai-feedback is-${fbAction}`}
                        role="status"
                        initial={reduceMotion ? false : { opacity: 0, y: 2, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                      >
                        {fbAction !== "pending" && fbAction !== "failed" && <IconCheck size={12} />}
                        {actionFeedback[fbAction]}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-ai"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <ComponentStyles name="AgentInbox" css={css} />
        <InboxHeader title={title} zh={zh} board={board} labels={L} change={mode => {
          if ((view ?? localView) === mode) return;
          if (view === undefined) setLocalView(mode);
          onViewChange?.(mode);
        }} />
        <span className="mui-ai-sr">{L.totalCountAria(tasks.length)}</span>
        <div className="mui-ai-tabs" role="tablist" aria-label={L.filterAria(title)}>
          {tabs.map((tab, idx) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                ref={(el) => { tabRefs.current[idx] = el; }}
                id={`${baseId}-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={active ? `${baseId}-panel` : undefined}
                tabIndex={active ? 0 : -1}
                className={`mui-ai-tab ${active ? "active" : ""}`}
                onClick={() => selectTab(tab.key)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
              >
                {active && (
                  <motion.span
                    layoutId={pillId}
                    className="mui-ai-tab-pill"
                    aria-hidden="true"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : muiMotion.spring.snappy
                    }
                  />
                )}
                <span className="mui-ai-tab-label">{tab.label}</span>
                <span className="mui-ai-tab-badge">{count(tab.key)}</span>
              </button>
            );
          })}
        </div>

        <div
          id={`${baseId}-panel`}
          className="mui-ai-list"
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${filter}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={filter + current + (board ? "-board" : "-list")}
              className={board && visible.length ? "mui-ai-board" : "mui-ai-list-inner"}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            >
              {visible.length === 0 ? (
                <div className="mui-ai-empty">
                  <span>{L.emptyFilter(tabs.find((t) => t.key === filter)?.label ?? filter)}</span>
                  {filter !== "all" && (
                    <button
                      type="button"
                      className="mui-ai-empty-reset"
                      onClick={() => selectTab("all", 0)}
                    >
                      {L.viewAll}
                    </button>
                  )}
                </div>
              ) : (
                board ? columns.filter(c => c.rows.length || filter === "all").map(column => (
                  <div className="mui-ai-lane" role="group" key={column.id} aria-label={column.label}>
                    <div className="mui-ai-lane-title">{column.label}<span>{column.rows.length}</span></div>
                    {column.rows.map(renderTask)}
                  </div>
                )) : visible.map(renderTask)
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {pinned && !visible.includes(pinned) && (
          <button className="mui-ai-locate" type="button" onClick={()=>{
            setFilter("all");
            go(1 + Math.floor(tasks.indexOf(pinned)/size));
          }}>{zh ? "定位当前任务" : "Locate task"} · {pinned.title}</button>
        )}
        {matching.length > size && <Pagination className="mui-ai-pages" zh={zh} page={current}
          total={matching.length} pageSize={size} onPageChange={go} />}
        <span className="mui-ai-sr" role="status" aria-live="polite" aria-atomic="true">{announce}</span>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-ai>.mih{padding:14px 14px 0}
.mui-ai .mui-ai-pages{border-top:1px solid var(--mui-line);padding:10px 14px}
.mui-ai .mui-ai-locate{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:8px 14px;color:var(--mui-blue);font:inherit;font-size:12px;cursor:pointer;background:none;border:0}
.mui-ai .mui-ai-pill.status-completed{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mui-ai .mui-ai-pill:is(.status-waiting_user,.status-interrupted){color:var(--mui-amber);background:var(--mui-amber-soft)}
.mui-ai .mui-ai-pill:is(.status-queued,.status-cancelled){color:var(--mui-muted);background:var(--mui-wash)}

.mui-ai,.mui-ai *{box-sizing:border-box}
.mui-ai{container:mui-ai / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ai-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ai-tabs{display:flex;gap:2px;padding:8px 12px 6px;border-bottom:1px solid var(--mui-border);overflow-x:auto;scrollbar-width:none;scroll-snap-type:inline proximity;scroll-padding-inline:12px}
.mui-ai-tabs::-webkit-scrollbar{display:none}
.mui-ai-tab{position:relative;flex:none;scroll-snap-align:start;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border:1px solid transparent;border-radius:99px;background:transparent;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-tab:hover{color:var(--mui-text)}
.mui-ai-tab:active{transform:scale(.97)}
.mui-ai-tab:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-tab.active{color:var(--mui-text)}
.mui-ai-tab-pill{position:absolute;inset:0;border-radius:99px;background:var(--mui-surface-2);border:1px solid var(--mui-border);z-index:0}
@media (forced-colors: active){.mui-ai-tab-pill{border:2px solid Highlight}}
.mui-ai-tab-label{position:relative;z-index:1}
.mui-ai-tab-badge{position:relative;z-index:1;padding:0 6px;border-radius:99px;background:var(--mui-panel);border:1px solid var(--mui-border);font-size:11px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);font-variant-numeric:tabular-nums;line-height:16px;transition:color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-tab.active .mui-ai-tab-badge{color:var(--mui-text)}
.mui-ai-list{padding:6px 8px 8px}
.mui-ai-list-inner{display:flex;flex-direction:column;gap:2px}
.mui-ai-empty{display:flex;align-items:center;justify-content:center;gap:10px;padding:22px 12px;color:var(--mui-muted);font-size:13px;flex-wrap:wrap}
.mui-ai-empty-reset{height:26px;padding:0 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-empty-reset:hover{background:var(--mui-surface-2)}
.mui-ai-empty-reset:active{transform:scale(.97)}
.mui-ai-empty-reset:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-row{border-radius:10px;border:1px solid transparent;transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-row.is-open{background:var(--mui-surface);border-color:var(--mui-border)}
.mui-ai-row.is-new{animation:mui-ai-new 1.8s var(--mui-ease-out) both}
@keyframes mui-ai-new{0%{background:var(--mui-blue-soft)}100%{background:transparent}}
.mui-ai-row-main{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;font:inherit;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-row:not(.is-open) .mui-ai-row-main:hover{background:var(--mui-surface)}
.mui-ai-row.is-open .mui-ai-row-main:hover{background:var(--mui-surface-2)}
.mui-ai-row-main:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-ai-pill{display:inline-flex;align-items:center;gap:6px;flex:none;height:22px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mui-ai-pill.status-running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ai-pill.status-done{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-pill.status-failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ai-pill.status-waiting{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ai-dot{flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}
.mui-ai-dot.pulse{animation:mui-ai-pulse 1.3s ease-in-out infinite}
@keyframes mui-ai-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.78)}}
.mui-ai-task{display:flex;align-items:baseline;gap:8px;flex:1;min-width:0}
.mui-ai-task-title{min-width:0;flex:0 1 auto;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ai-executor{flex:0 1 auto;max-width:35%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mui-muted);font-size:12.5px}
.mui-ai-time{flex:none;color:var(--mui-faint);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ai-chevron{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-ai-chevron.open{transform:rotate(180deg)}
.mui-ai-fold{min-width:0}
@supports (grid-template-columns:subgrid){
  .mui-ai-list-inner{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content max-content;column-gap:10px}
  .mui-ai-row,.mui-ai-row-main{display:grid;grid-template-columns:subgrid;grid-column:1/-1}
  .mui-ai-pill{justify-self:start}
  .mui-ai-time{justify-self:end}
  .mui-ai-fold,.mui-ai-empty{grid-column:1/-1}
}
@container mui-ai (max-width:450px){
  .mui-ai-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
  .mui-ai-tab{justify-content:center;gap:4px;padding:0 4px;font-size:12px}
  .mui-ai-tab-label{overflow:hidden;text-overflow:ellipsis}
}
@container mui-ai (max-width:416px){
  .mui-ai-list-inner{display:flex}
  .mui-ai-row{display:block}
  .mui-ai-row-main{display:grid;grid-template-columns:minmax(0,1fr) auto 15px;row-gap:5px}
  .mui-ai-task{grid-row:1;grid-column:1/3}
  .mui-ai-chevron{grid-row:1/3;grid-column:3}
  .mui-ai-pill{justify-self:start}
}
.mui-ai-board{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,178px),1fr));gap:8px;padding:4px}
@container mui-ai (max-width:570px){.mui-ai-board{grid-template-columns:minmax(0,1fr)}}
.mui-ai-lane{display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:11px;background:var(--mui-surface-2)}
.mui-ai-lane-title{display:flex;align-items:center;justify-content:space-between;padding:2px 4px;font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-muted)}
.mui-ai-board .mui-ai-row{display:block;background:var(--mui-panel);border-color:var(--mui-border)}
.mui-ai-board .mui-ai-row-main{display:grid;grid-template-columns:minmax(0,1fr) 16px;gap:6px;padding:9px}
.mui-ai-board .mui-ai-pill{grid-row:1;grid-column:1;justify-self:start}
.mui-ai-board .mui-ai-chevron{grid-row:1;grid-column:2}
.mui-ai-board .mui-ai-task,.mui-ai-board .mui-ai-time{display:grid;grid-column:1/-1;grid-row:auto;gap:3px;justify-self:start}
.mui-ai-board .mui-ai-task-title,.mui-ai-board .mui-ai-executor,.mui-ai-board .mui-ai-time{white-space:normal;overflow-wrap:anywhere;max-width:100%}
.mui-ai-board .mui-ai-detail{padding-inline:6px}
.mui-ai-board .mui-ai-actions{flex-wrap:wrap}
.mui-ai-detail{padding:2px 12px 12px 12px;border-top:1px solid var(--mui-border);margin:0 4px}
.mui-ai-steps{list-style:none;margin:10px 0 12px;padding:0;display:flex;flex-direction:column}
.mui-ai-step{position:relative;display:flex;align-items:stretch;gap:9px;color:var(--mui-muted);font-size:13px;line-height:1.5}
.mui-ai-step-rail{position:relative;flex:none;width:12px;display:flex;justify-content:center}
.mui-ai-step-rail::before{content:"";position:absolute;top:14px;bottom:-8px;left:50%;width:1px;transform:translateX(-50%);background:var(--mui-border-strong)}
.mui-ai-step:last-child .mui-ai-step-rail::before{display:none}
.mui-ai-step-dot{position:relative;z-index:1;width:6px;height:6px;margin-top:7px;border-radius:50%;background:linear-gradient(var(--mui-faint),var(--mui-faint)) var(--mui-panel)}
.mui-ai-step:last-child .mui-ai-step-dot{background:linear-gradient(var(--mui-blue),var(--mui-blue)) var(--mui-panel);box-shadow:0 0 0 3px var(--mui-blue-soft)}
.mui-ai-step-text{min-width:0;padding:1px 0 5px;overflow-wrap:anywhere}
.mui-ai-step:last-child .mui-ai-step-text{color:var(--mui-text);padding-bottom:0}
.mui-ai-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.mui-ai-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-ai-btn:hover{background:var(--mui-surface-2)}
.mui-ai-btn:active{transform:scale(.97)}
.mui-ai-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ai-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-ai-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-ai-feedback{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:var(--mui-weight-medium);white-space:nowrap}
.mui-ai-feedback.is-approve,.mui-ai-feedback.is-retry{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ai-btn:disabled{cursor:not-allowed;opacity:.6}
.mui-ai-feedback.is-pending{color:var(--mui-muted)}
.mui-ai-feedback.is-failed,.mui-ai-feedback.is-reject{background:var(--mui-red-soft);color:var(--mui-red)}
@media (prefers-reduced-motion: reduce){
  .mui-ai-dot.pulse,.mui-ai-row.is-new{animation:none}
  .mui-ai-chevron,.mui-ai-tab,.mui-ai-btn,.mui-ai-row,.mui-ai-row-main,.mui-ai-empty-reset{transition:none}
}
`;
