// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion, ActionNote, actionLabels, held, usePendingRows, type ActionLabels } from "./shared.js";
import { IconAlert, IconCheck, IconChevronDown } from "./icons";

export interface DecisionItem {
  id: string;
  title: string;
  detail?: string;
  /** 两个快捷答案，如 ["Approve", "Deny"]，第一个为主钮 */
  actions: [string, string];
  risk?: "low" | "medium" | "high";
}

export interface DecisionInboxLabels extends ActionLabels {
  pendingTitle?: (count: number) => string;
  emptyText?: string;
  riskLow?: string;
  riskMedium?: string;
  riskHigh?: string;
  decidedAnnouncement?: (action: string, title: string) => string;
}

export interface DecisionInboxProps {
  items: DecisionItem[];
  /** The choice is shown only after a receipt: return true or a promise, or remove the item. */
  onDecide?: (id: string, action: string) => unknown;
  emptyText?: string;
  title?: string;
  labels?: DecisionInboxLabels;
}

const DEFAULT_LABELS: Required<DecisionInboxLabels> = {
  ...actionLabels,
  pendingTitle: (count) => `${count} pending ${count === 1 ? "decision" : "decisions"}`,
  emptyText: "All clear — the agent can continue.",
  riskLow: "Low risk",
  riskMedium: "Medium risk",
  riskHigh: "High risk",
  decidedAnnouncement: (action, itemTitle) => `Selected "${action}": ${itemTitle}`,
};

const EASE_OUT = muiMotion.ease.out;

export function DecisionInbox({
  items: propItems,
  onDecide,
  emptyText,
  title,
  labels,
}: DecisionInboxProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const resolvedEmptyText = emptyText ?? L.emptyText;
  const riskLabels: Record<NonNullable<DecisionItem["risk"]>, string> = {
    low: L.riskLow,
    medium: L.riskMedium,
    high: L.riskHigh,
  };
  const reduceMotion = useHydratedReducedMotion();
  const baseId = useId();
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());
  const [answers, setAnswers] = useState(() => new Map<string, string>());
  const [manualOpenId, setManualOpenId] = useState<string | null>(null);
  const [collapsedId, setCollapsedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const emptyRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<{ decidedId: string; hadFocus: boolean } | null>(null);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach(clearTimeout);
      map.clear();
    };
  }, []);

  // 父级移除的条目同步清理本地状态与定时器，避免复用同 id 时被误隐藏
  useEffect(() => {
    const present = new Set(propItems.map((i) => i.id));
    setRemovedIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of prev) {
        if (!present.has(id)) {
          next.delete(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    for (const [id, timer] of timers.current.entries()) {
      if (!present.has(id)) {
        clearTimeout(timer);
        timers.current.delete(id);
      }
    }
    setAnswers((prev) => {
      const next = new Map([...prev].filter(([id]) => present.has(id)));
      return next.size === prev.size ? prev : next;
    });
    setManualOpenId((prev) => (prev && !present.has(prev) ? null : prev));
    setCollapsedId((prev) => (prev && !present.has(prev) ? null : prev));
  }, [propItems]);

  const items = propItems.filter((i) => !removedIds.has(i.id));
  const pending = usePendingRows(propItems, (i) => JSON.stringify([i.title, i.detail, i.actions]));
  const remaining = items.filter((i) => !answers.has(i.id)).length;
  const firstPendingId = items.find((i) => !answers.has(i.id))?.id ?? null;

  const activeId = (() => {
    if (manualOpenId && items.some((i) => i.id === manualOpenId && !answers.has(i.id))) {
      return manualOpenId;
    }
    if (firstPendingId && collapsedId === firstPendingId) {
      return null;
    }
    return firstPendingId;
  })();

  useEffect(() => {
    const focus = pendingFocusRef.current;
    if (!focus) return;
    if (items.some((i) => i.id === focus.decidedId)) return;
    pendingFocusRef.current = null;
    if (!focus.hadFocus) return;
    // 延迟移除期间用户已主动切换焦点时，不能再把焦点移回列表。
    if (document.activeElement && document.activeElement !== document.body) return;
    const nextPending = items.find((i) => !answers.has(i.id));
    if (nextPending) {
      triggerRefs.current.get(nextPending.id)?.focus();
    } else {
      emptyRef.current?.focus();
    }
  }, [items, answers]);

  const toggleItem = (id: string) => {
    if (answers.has(id)) return;
    if (activeId === id) {
      setManualOpenId(null);
      setCollapsedId(id === firstPendingId ? id : null);
    } else {
      setCollapsedId(null);
      setManualOpenId(id);
    }
  };

  const decide = (item: DecisionItem, action: string) => {
    if (answers.has(item.id) || timers.current.has(item.id)) return;
    pending.run(item, () => onDecide?.(item.id, action), (here) => { if (here) showAnswer(item, action); });
  };

  const showAnswer = (item: DecisionItem, action: string) => {
    const hadFocus = !!rootRef.current?.contains(document.activeElement);
    pendingFocusRef.current = { decidedId: item.id, hadFocus };
    setAnswers((m) => new Map(m).set(item.id, action));
    setStatusMsg(L.decidedAnnouncement(action, item.title));
    if (manualOpenId === item.id) setManualOpenId(null);
    if (collapsedId === item.id) setCollapsedId(null);

    const delayMs = reduceMotion ? 600 : 880;
    const timer = setTimeout(() => {
      timers.current.delete(item.id);
      setRemovedIds((prev) => new Set(prev).add(item.id));
      setAnswers((m) => {
        const next = new Map(m);
        next.delete(item.id);
        return next;
      });
    }, delayMs);
    timers.current.set(item.id, timer);
  };

  const foldTransition = reduceMotion
    ? { duration: 0 }
    : { duration: muiMotion.duration.base, ease: EASE_OUT };

  const exitTransition = reduceMotion
    ? { duration: 0 }
    : { duration: muiMotion.duration.slow, ease: EASE_OUT };

  return (
    <div ref={rootRef} className="mui-anim mui-di">
      <ComponentStyles name="DecisionInbox" css={css} />
      <div className="mui-di-head">
        <IconAlert size={16} />
        <span className="mui-di-head-title" aria-live={title ? undefined : "polite"}>
          {title ?? L.pendingTitle(remaining)}
        </span>
        {title && remaining > 0 && (
          <span className="mui-di-count" aria-live="polite" aria-label={L.pendingTitle(remaining)}>
            {remaining}
          </span>
        )}
      </div>
      <span className="mui-di-sr" role="status" aria-live="polite">{statusMsg}</span>

      <div className="mui-di-list">
        <AnimatePresence initial={false}>
          {items.length === 0 ? (
            <motion.div
              key="__empty__"
              ref={emptyRef}
              tabIndex={-1}
              className="mui-di-empty"
              role="status"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={foldTransition}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-di-empty-inner">
                <span className="mui-di-empty-check" aria-hidden>
                  <IconCheck size={13} />
                </span>
                {resolvedEmptyText}
              </div>
            </motion.div>
          ) : (
            items.map((item) => {
              const answer = answers.get(item.id);
              const isResolved = answers.has(item.id);
              const expanded = item.id === activeId || isResolved;
              const panelId = `${baseId}-panel-${item.id}`;
              return (
                <motion.div
                  key={item.id}
                  layout={!reduceMotion}
                  className={`mui-di-item ${expanded ? "expanded" : ""} ${isResolved ? "resolved" : ""}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, height: 0, borderBottomWidth: 0, overflow: "hidden" }
                  }
                  transition={exitTransition}
                >
                  <div className="mui-di-item-inner">
                    <button
                      ref={(el) => {
                        if (el) triggerRefs.current.set(item.id, el);
                        else triggerRefs.current.delete(item.id);
                      }}
                      type="button"
                      className="mui-di-trigger"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      aria-disabled={isResolved || undefined}
                      onClick={() => toggleItem(item.id)}
                    >
                      <span className="mui-di-title">{item.title}</span>
                      {item.risk && (
                        <span className={`mui-di-risk risk-${item.risk}`}>
                          {riskLabels[item.risk]}
                        </span>
                      )}
                      <IconChevronDown
                        size={14}
                        className={`mui-di-chev ${expanded ? "open" : ""}`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          key="fold"
                          id={panelId}
                          className="mui-di-fold"
                          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={foldTransition}
                          style={{ overflow: "hidden" }}
                        >
                          <div className="mui-di-fold-inner">
                            {item.detail && <div className="mui-di-detail">{item.detail}</div>}
                            <div className="mui-di-actions">
                              <AnimatePresence mode="wait" initial={false}>
                                {isResolved ? (
                                  <motion.span
                                    key="pill"
                                    className="mui-di-done"
                                    role="status"
                                    initial={reduceMotion ? false : { opacity: 0, y: 3, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                                    transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.base, ease: EASE_OUT }}
                                  >
                                    <IconCheck size={13} />
                                    {answer}
                                  </motion.span>
                                ) : (
                                  <motion.div
                                    key="btns"
                                    className="mui-di-btn-row"
                                    initial={reduceMotion ? false : { opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                                    transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                                  >
                                    <button
                                      type="button"
                                      className="mui-di-btn primary"
                                      disabled={!onDecide}
                                      {...held(pending.of(item))}
                                      onClick={() => decide(item, item.actions[0])}
                                    >
                                      {item.actions[0]}
                                    </button>
                                    <button
                                      type="button"
                                      className="mui-di-btn"
                                      disabled={!onDecide}
                                      {...held(pending.of(item))}
                                      onClick={() => decide(item, item.actions[1])}
                                    >
                                      {item.actions[1]}
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            {!isResolved && <ActionNote flush state={pending.of(item)} labels={L} />}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const css = `
.mui-di,.mui-di *{box-sizing:border-box}
.mui-di{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-di-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-di-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;font-size:13.5px;font-weight:var(--mui-weight-medium);border-bottom:1px solid var(--mui-border)}
.mui-di-head svg{flex:none}
.mui-di-head-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-di-count{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums}
.mui-di-list{position:relative}
.mui-di-item{background:var(--mui-bg)}
.mui-di-item:not(:last-child){border-bottom:1px solid var(--mui-border)}
.mui-di-item-inner{min-width:0;padding:0}
.mui-di-trigger{display:flex;align-items:center;gap:8px;width:100%;padding:13px 16px 13px 18px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-di-trigger:hover{background:var(--mui-surface)}
.mui-di-trigger[aria-disabled="true"]{cursor:default}
.mui-di-trigger[aria-disabled="true"]:hover{background:none}
.mui-di-trigger:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-di-title{flex:1;min-width:0;font-size:14px;font-weight:var(--mui-weight-medium);line-height:1.45;overflow-wrap:anywhere}
.mui-di-risk{flex:none;height:20px;padding:0 8px;border-radius:99px;font-size:11.5px;font-weight:var(--mui-weight-medium);line-height:20px;white-space:nowrap}
.mui-di-risk.risk-low{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-di-risk.risk-medium{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-di-risk.risk-high{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-di-chev{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-di-chev.open{transform:rotate(180deg)}
.mui-di-fold-inner{min-width:0;padding:0 18px 14px}
.mui-di-detail{font-size:13px;color:var(--mui-muted);line-height:1.55;overflow-wrap:anywhere;word-break:break-word}
.mui-di-actions{display:flex;align-items:center;min-height:28px;margin-top:12px}
.mui-di-btn-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.mui-di-btn{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-di-btn:hover{background:var(--mui-surface-2)}
.mui-di-btn:active{transform:scale(.97)}
.mui-di-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-di-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-di-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-di-done{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:13px;font-weight:var(--mui-weight-medium)}
.mui-di-empty:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px;border-radius:0 0 15px 15px}
.mui-di-empty-inner{display:flex;align-items:center;gap:9px;padding:18px;color:var(--mui-muted);font-size:13.5px}
.mui-di-empty-check{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
@media (prefers-reduced-motion: reduce){
  .mui-di-chev,.mui-di-btn,.mui-di-trigger{transition:none}
}
`;
