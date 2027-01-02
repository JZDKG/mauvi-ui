// @dependency motion (motion/react)
import { NoticeCards, type NoticePattern } from "./notice-cards.js";
export type { NoticePattern } from "./notice-cards.js";
export { InlineNotice, ErrorNotice, type InlineNoticeProps, type ErrorNoticeProps } from "./inline-notice.js";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconArrowUpRight, IconCheck, IconX } from "./icons";

export interface NotificationItem {
  id: string;
  /** 顶部大写微标签，如「Credits」 */
  badge?: string;
  title: string;
  detail?: string;
  kind?: "info" | "success" | "warning" | "error";
  actionLabel?: string;
  /** Link and artwork for the cards variant. */
  href?: string;
  external?: boolean;
  pattern?: NoticePattern;
}

export interface NotificationStackLabels {
  regionAria?: string;
  empty?: string;
  countAria?: (total: number) => string;
  closeAria?: (title: string) => string;
  dismissedNextAnnouncement?: (dismissedTitle: string, nextTitle: string) => string;
  dismissedEmptyAnnouncement?: (dismissedTitle: string) => string;
}

export interface NotificationStackProps {
  variant?: "stack" | "cards";
  items: NotificationItem[];
  /** 自动消失毫秒；0 表示不自动消失（默认 0，与演示一致靠手动关闭） */
  autoDismissMs?: number;
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
  labels?: NotificationStackLabels;
}

const DEFAULT_LABELS: Required<NotificationStackLabels> = {
  regionAria: "Notifications",
  empty: "No new notifications",
  countAria: (total) => `${total} ${total === 1 ? "notification" : "notifications"} total`,
  closeAria: (title) => `Dismiss notification: ${title}`,
  dismissedNextAnnouncement: (cur, next) => `Dismissed notification: ${cur}. Next: ${next}`,
  dismissedEmptyAnnouncement: (cur) => `Dismissed notification: ${cur}. No new notifications`,
};

const KIND_COLORS: Record<NonNullable<NotificationItem["kind"]>, string> = {
  info: "var(--mui-blue)",
  success: "var(--mui-green)",
  warning: "var(--mui-amber)",
  error: "var(--mui-red)",
};

const EASE_OUT = muiMotion.ease.out;
const STACK_SPRING = muiMotion.spring.gentle;

export function NotificationStack(props: NotificationStackProps) {
  return props.variant === "cards" ? <NoticeCards {...props} /> : <LegacyStack {...props} />;
}

function LegacyStack({ items: initial, autoDismissMs = 0, onDismiss, onAction, labels }: NotificationStackProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const labelsRef = useRef(L);
  labelsRef.current = L;
  const reduceMotion = useHydratedReducedMotion();
  const safeAutoDismiss = Number.isFinite(autoDismissMs) && autoDismissMs > 0 ? autoDismissMs : 0;
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [announceMsg, setAnnounceMsg] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef<{ id: string | null; ms: number; duration: number; startedAt: number }>({
    id: null,
    ms: safeAutoDismiss,
    duration: safeAutoDismiss,
    startedAt: 0,
  });

  // 同步清理已被父级移除的 id，避免同 id 复用时被误隐藏
  useEffect(() => {
    const present = new Set(initial.map((item) => item.id));
    setDismissedIds((prev) => {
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
  }, [initial]);

  const items = useMemo(
    () => initial.filter((item) => !dismissedIds.has(item.id)),
    [initial, dismissedIds],
  );
  const frontItem = items[0] ?? null;
  const frontId = frontItem?.id ?? null;
  const paused = hovered || focused;
  const fanned = paused && items.length > 1;

  useEffect(() => () => {
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
  }, []);

  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const dismiss = useCallback((id: string) => {
    const target = items.find((item) => item.id === id);
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    restoreFocusRef.current = !!rootRef.current?.contains(document.activeElement);
    setDismissedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    if (target) {
      const remaining = items.filter((item) => item.id !== id);
      const next = remaining[0];
      setAnnounceMsg(
        next
          ? labelsRef.current.dismissedNextAnnouncement(target.title, next.title)
          : labelsRef.current.dismissedEmptyAnnouncement(target.title),
      );
    }
    onDismissRef.current?.(id);
  }, [items]);

  // 键盘/聚焦关闭后将焦点移到下一张通知的关闭按钮，或空状态容器
  useEffect(() => {
    if (!restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    requestAnimationFrame(() => {
      if (items.length > 0) {
        closeBtnRef.current?.focus({ preventScroll: true });
      } else {
        emptyRef.current?.focus({ preventScroll: true });
      }
    });
  }, [frontId, items.length]);

  // 自动消失：悬停或聚焦时暂停并保留剩余时间
  useEffect(() => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (!safeAutoDismiss || !frontId) {
      remainingRef.current = { id: null, ms: safeAutoDismiss, duration: safeAutoDismiss, startedAt: 0 };
      return;
    }
    if (remainingRef.current.id !== frontId || remainingRef.current.duration !== safeAutoDismiss) {
      remainingRef.current = { id: frontId, ms: safeAutoDismiss, duration: safeAutoDismiss, startedAt: 0 };
    }
    if (paused) return;
    const wait = Math.max(0, remainingRef.current.ms);
    remainingRef.current.startedAt = Date.now();
    autoTimerRef.current = setTimeout(() => {
      autoTimerRef.current = null;
      dismiss(frontId);
    }, wait);
    return () => {
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      if (remainingRef.current.id === frontId && remainingRef.current.startedAt > 0) {
        const elapsed = Date.now() - remainingRef.current.startedAt;
        remainingRef.current.ms = Math.max(0, remainingRef.current.ms - elapsed);
        remainingRef.current.startedAt = 0;
      }
    };
  }, [frontId, safeAutoDismiss, paused, dismiss]);

  const onCardKeyDown = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      e.stopPropagation();
      dismiss(id);
    }
  };

  const visibleItems = items.slice(0, 3);
  const stackStepY = fanned ? 13 : 9;
  const stackStepScale = fanned ? 0.025 : 0.035;

  return (
    <div
      ref={rootRef}
      className="mui-anim mui-ns-wrap"
      role="region"
      aria-label={L.regionAria}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) {
          setFocused(false);
        }
      }}
    >
      <ComponentStyles name="NotificationStack" css={css} />
      <span className="mui-ns-sr" role="status" aria-live="polite" aria-atomic="true">
        {announceMsg}
      </span>
      <div className="mui-ns">
        <AnimatePresence initial={false} mode="popLayout">
          {visibleItems.length === 0 ? (
            <motion.div
              key="empty"
              ref={emptyRef}
              className="mui-ns-empty"
              role="status"
              tabIndex={-1}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: muiMotion.duration.base, ease: EASE_OUT }}
            >
              <span className="mui-ns-empty-check" aria-hidden="true"><IconCheck size={12} /></span>
              <span>{L.empty}</span>
            </motion.div>
          ) : (
            visibleItems.map((item, i) => {
              const isFront = i === 0;
              const kind = item.kind ?? "info";
              const yOffset = i * stackStepY;
              const scaleVal = 1 - i * stackStepScale;
              const targetOpacity = isFront ? 1 : fanned ? 1 - i * 0.05 : 1 - i * 0.08;

              return (
                <motion.article
                  key={item.id}
                  layout={false}
                  className={`mui-ns-card depth-${i}`}
                  style={{ zIndex: 10 - i, transformOrigin: "center bottom" }}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: yOffset + 10, scale: Math.max(0.9, scaleVal - 0.02) }}
                  animate={{ opacity: targetOpacity, y: yOffset, scale: scaleVal }}
                  exit={reduceMotion
                    ? { opacity: 0, transition: { duration: muiMotion.duration.fast } }
                    : {
                        opacity: 0,
                        x: 56,
                        y: -14,
                        scale: 0.96,
                        rotate: 1.5,
                        transition: { duration: muiMotion.duration.slow, ease: [0.32, 0, 0.67, 0] },
                      }}
                  transition={reduceMotion ? { duration: muiMotion.duration.fast } : STACK_SPRING}
                  aria-hidden={!isFront || undefined}
                  inert={!isFront}
                  onKeyDown={isFront ? (e) => onCardKeyDown(e, item.id) : undefined}
                >
                  <svg className="mui-ns-deco" width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
                    {[24, 44, 64, 84].map((r) => (
                      <circle key={r} cx="150" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth="1" />
                    ))}
                    <circle cx="106" cy="34" r="3" fill={KIND_COLORS[kind]} stroke="none" />
                  </svg>
                  <div className="mui-ns-meta">
                    {item.badge && (
                      <span className="mui-ns-badge">
                        <span className="mui-ns-dot" style={{ background: KIND_COLORS[kind] }} aria-hidden="true" />
                        {item.badge}
                      </span>
                    )}
                    {isFront && items.length > 1 && (
                      <span className="mui-ns-count" aria-label={L.countAria(items.length)}>
                        1/{items.length}
                      </span>
                    )}
                  </div>
                  <div className="mui-ns-title">{item.title}</div>
                  {item.detail && <p className="mui-ns-detail">{item.detail}</p>}
                  {item.actionLabel && (
                    <button
                      type="button"
                      className="mui-ns-action"
                      onClick={() => onAction?.(item.id)}
                    >
                      {item.actionLabel}
                      <IconArrowUpRight size={13} />
                    </button>
                  )}
                  {isFront && (
                    <button
                      ref={closeBtnRef}
                      type="button"
                      className="mui-ns-close"
                      onClick={() => dismiss(item.id)}
                      aria-label={L.closeAria(item.title)}
                    >
                      <IconX size={14} />
                    </button>
                  )}
                  {isFront && safeAutoDismiss > 0 && (
                    <span
                      key={`${item.id}-${safeAutoDismiss}`}
                      className="mui-ns-progress"
                      style={{
                        background: KIND_COLORS[kind],
                        animationDuration: `${safeAutoDismiss}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      aria-hidden="true"
                    />
                  )}
                </motion.article>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const css = `
.mui-ns-wrap{position:relative;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ns{position:relative;min-height:198px}
.mui-ns-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ns-card{
  position:absolute;
  inset:0 0 auto 0;
  min-height:172px;
  padding:18px;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}
.mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.06)}
.mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}
:is(.dark,[data-theme="dark"]) .mui-ns-card.depth-1{box-shadow:0 2px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.36)}
:is(.dark,[data-theme="dark"]) .mui-ns-card.depth-2{box-shadow:0 2px 4px rgba(0,0,0,.45),0 12px 32px rgba(0,0,0,.42)}
.mui-ns-deco{position:absolute;top:0;right:0;color:var(--mui-border);opacity:.6;pointer-events:none}
.mui-ns-meta{
  position:relative;
  display:flex;
  align-items:center;
  gap:8px;
  padding-right:30px;
}
.mui-ns-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  padding:2px 8px;
  border-radius:6px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.06em;
  text-transform:uppercase;
}
.mui-ns-dot{width:6px;height:6px;border-radius:50%;flex:none}
.mui-ns-count{
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ns-title{
  position:relative;
  margin:10px 0 0;
  font-size:15px;
  font-weight:var(--mui-weight-medium);
  line-height:1.4;
  padding-right:26px;
  overflow-wrap:anywhere;
}
.mui-ns-detail{
  position:relative;
  margin:5px 0 0;
  font-size:13.5px;
  line-height:20px;
  color:var(--mui-muted);
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.mui-ns-action{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  margin-top:14px;
  padding:0 12px;
  border-radius:8px;
  border:1px solid var(--mui-border);
  background:var(--mui-bg);
  box-shadow:var(--mui-shadow-sm);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  font-weight:var(--mui-weight-medium);
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ns-action:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-ns-action:active{transform:scale(.97)}
.mui-ns-action:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ns-close{
  position:absolute;
  top:9px;
  right:9px;
  display:grid;
  place-items:center;
  min-width:32px;
  min-height:32px;
  border:0;
  border-radius:7px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ns-close:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ns-close:active{transform:scale(.97)}
.mui-ns-close:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ns-progress{
  position:absolute;
  left:0;
  bottom:0;
  height:2px;
  width:100%;
  transform-origin:left;
  opacity:.65;
  animation:mui-ns-bar linear forwards;
}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-empty{
  position:absolute;
  inset:0 0 auto 0;
  display:flex;
  align-items:center;
  gap:9px;
  min-height:172px;
  justify-content:center;
  border:1px dashed var(--mui-border-strong);
  border-radius:16px;
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:13.5px/1.5 var(--mui-font);
  outline:none;
}
.mui-ns-empty:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ns-empty-check{
  display:grid;
  place-items:center;
  width:22px;
  height:22px;
  border-radius:50%;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
@media (prefers-reduced-motion: reduce){
  .mui-ns-action,.mui-ns-close{transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ns-action:active,.mui-ns-close:active{transform:none}
  .mui-ns-progress{animation:none!important;opacity:.35}
}
`;
