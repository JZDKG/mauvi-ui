import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconArrowUpRight, IconCheck, IconX } from "./icons";

export interface NotificationItem {
  id: string;
  /** 顶部大写微标签，如「额度到账」 */
  badge?: string;
  title: string;
  detail?: string;
  kind?: "info" | "success" | "warning" | "error";
  actionLabel?: string;
}
export interface NotificationStackProps {
  items: NotificationItem[];
  /** 自动消失毫秒；0 表示不自动消失（默认 0，与演示一致靠手动关闭） */
  autoDismissMs?: number;
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
}

const KIND_COLORS: Record<NonNullable<NotificationItem["kind"]>, string> = {
  info: "var(--mui-blue)",
  success: "var(--mui-green)",
  warning: "var(--mui-amber)",
  error: "var(--mui-red)",
};

export function NotificationStack({ items: initial, autoDismissMs = 0, onDismiss, onAction }: NotificationStackProps) {
  const safeAutoDismiss = Number.isFinite(autoDismissMs) && autoDismissMs > 0 ? autoDismissMs : 0;
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => new Set());
  const [closing, setClosing] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef<{ id: string | null; ms: number; duration: number; startedAt: number }>({
    id: null,
    ms: safeAutoDismiss,
    duration: safeAutoDismiss,
    startedAt: 0,
  });

  const items = useMemo(
    () => initial.filter((item) => !dismissedIds.has(item.id)),
    [initial, dismissedIds],
  );
  const frontId = items[0]?.id ?? null;
  const paused = hovered || focused;

  useEffect(() => () => {
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  // 如果正在关闭的卡片已被外部移除，清理 closing 状态
  useEffect(() => {
    if (closing && !items.some((item) => item.id === closing)) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setClosing(null);
    }
  }, [closing, items]);

  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  const dismiss = useCallback((id: string) => {
    if (closeTimerRef.current) return;
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    restoreFocusRef.current = !!rootRef.current?.contains(document.activeElement);
    setClosing(id);
    onDismissRef.current?.(id);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setDismissedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setClosing(null);
    }, 320);
  }, []);

  // 当通过键盘/聚焦关闭通知后，将焦点移至下一张通知或空状态
  useEffect(() => {
    if (!restoreFocusRef.current || closing) return;
    restoreFocusRef.current = false;
    if (items.length > 0) {
      closeBtnRef.current?.focus({ preventScroll: true });
    } else {
      emptyRef.current?.focus({ preventScroll: true });
    }
  }, [items.length, closing]);

  // 自动消失：悬停或聚焦时暂停，并保留剩余时间
  useEffect(() => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (!safeAutoDismiss || !frontId || closing) {
      if (!frontId || !safeAutoDismiss) {
        remainingRef.current = { id: null, ms: safeAutoDismiss, duration: safeAutoDismiss, startedAt: 0 };
      }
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
  }, [frontId, safeAutoDismiss, closing, paused, dismiss]);

  if (items.length === 0) {
    return (
      <div ref={emptyRef} className="mui-anim mui-ns-empty" role="status" tabIndex={-1}>
        <style>{muiTokens + css}</style>
        <span className="mui-ns-empty-check"><IconCheck size={12} /></span> 没有新通知
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="mui-anim mui-ns"
      role="region"
      aria-label="通知"
      aria-live="polite"
      aria-atomic="false"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) {
          setFocused(false);
        }
      }}
    >
      <style>{muiTokens + css}</style>
      {items.slice(0, 3).map((item, i) => (
        <article
          key={item.id}
          className={`mui-ns-card ${i === 0 && closing === item.id ? "closing" : ""}`}
          style={{
            transform: `translateY(${i * 8}px) scale(${1 - i * 0.03})`,
            zIndex: 10 - i,
          }}
          aria-hidden={i > 0 || undefined}
          inert={i > 0}
        >
          <svg className="mui-ns-deco" width="150" height="150" viewBox="0 0 150 150" aria-hidden>
            {[24, 44, 64, 84].map((r) => (
              <circle key={r} cx="150" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth="1" />
            ))}
            <circle cx="106" cy="34" r="3" fill={KIND_COLORS[item.kind ?? "info"]} stroke="none" />
          </svg>
          {item.badge && <span className="mui-ns-badge">{item.badge}</span>}
          <div className="mui-ns-title">{item.title}</div>
          {item.detail && <p className="mui-ns-detail">{item.detail}</p>}
          {item.actionLabel && (
            <button
              type="button"
              className="mui-ns-action"
              onClick={() => onAction?.(item.id)}
            >
              {item.actionLabel}<IconArrowUpRight size={13} />
            </button>
          )}
          {i === 0 && (
            <button
              ref={closeBtnRef}
              type="button"
              className="mui-ns-close"
              onClick={() => dismiss(item.id)}
              aria-label={`关闭通知：${item.title}`}
            >
              <IconX size={14} />
            </button>
          )}
          {i === 0 && safeAutoDismiss > 0 && closing !== item.id && (
            <span
              key={`${item.id}-${safeAutoDismiss}`}
              className="mui-ns-progress"
              style={{
                animationDuration: `${safeAutoDismiss}ms`,
                animationPlayState: paused ? "paused" : "running",
              }}
              aria-hidden
            />
          )}
        </article>
      ))}
    </div>
  );
}

const css = `
.mui-ns{position:relative;height:186px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ns-card{position:absolute;inset:0;height:170px;padding:18px;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);overflow:hidden;transition:transform .32s cubic-bezier(.22,1.2,.36,1),opacity .28s ease-out;animation:mui-ns-in .3s ease-out both}
.mui-ns-card:nth-of-type(2){box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.06)}
.mui-ns-card:nth-of-type(3){box-shadow:0 2px 4px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}
[data-theme="dark"] .mui-ns-card:nth-of-type(2){box-shadow:0 2px 4px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.36)}
[data-theme="dark"] .mui-ns-card:nth-of-type(3){box-shadow:0 2px 4px rgba(0,0,0,.45),0 12px 32px rgba(0,0,0,.42)}
@keyframes mui-ns-in{from{opacity:0;transform:translateY(6px) scale(.98);filter:blur(2px)}to{opacity:1;filter:none}}
.mui-ns-card.closing{opacity:0!important;transform:translate(56px,-14px) scale(.97)!important;transition:transform .3s ease-in,opacity .26s ease-in}
.mui-ns-deco{position:absolute;top:0;right:0;color:var(--mui-border);opacity:.55;pointer-events:none}
.mui-ns-badge{position:relative;display:inline-block;padding:2px 7px;border-radius:6px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:10px;font-weight:600;letter-spacing:.07em;text-transform:uppercase}
.mui-ns-title{position:relative;margin:10px 0 0;font-size:15px;font-weight:600;line-height:1.4;padding-right:24px}
.mui-ns-detail{position:relative;margin:5px 0 0;font-size:13.5px;line-height:20px;color:var(--mui-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mui-ns-action{position:relative;display:inline-flex;align-items:center;gap:5px;min-height:28px;margin-top:14px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s,transform .15s}
.mui-ns-action:hover{background:var(--mui-surface-2)}
.mui-ns-action:active{transform:scale(.97)}
.mui-ns-action:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-close{position:absolute;top:12px;right:12px;display:grid;place-items:center;min-width:26px;min-height:26px;border:0;border-radius:7px;background:none;color:var(--mui-muted);cursor:pointer;transition:color .15s,background .15s,transform .15s}
.mui-ns-close:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ns-close:active{transform:scale(.97)}
.mui-ns-close:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-progress{position:absolute;left:0;bottom:0;height:2px;width:100%;transform-origin:left;background:var(--mui-blue);opacity:.5;animation:mui-ns-bar linear forwards}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-empty{display:flex;align-items:center;gap:9px;height:170px;justify-content:center;border:1px dashed var(--mui-border-strong);border-radius:16px;color:var(--mui-muted);font:13.5px/1.5 var(--mui-font);animation:mui-ns-in .3s ease-out both;outline:none}
.mui-ns-empty:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ns-empty-check{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
`;
