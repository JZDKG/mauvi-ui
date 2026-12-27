import { useEffect, useRef, useState } from "react";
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

export function NotificationStack({ items: initial, autoDismissMs = 0, onDismiss, onAction }: NotificationStackProps) {
  const [items, setItems] = useState(initial);
  const [closing, setClosing] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = (id: string) => {
    if (closing) return;
    setClosing(id);
    onDismiss?.(id);
    setTimeout(() => {
      setItems((list) => list.filter((i) => i.id !== id));
      setClosing(null);
    }, 320);
  };

  useEffect(() => {
    if (!autoDismissMs || items.length === 0 || closing) return;
    timer.current = setTimeout(() => dismiss(items[0].id), autoDismissMs);
    return () => { if (timer.current) clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, autoDismissMs, closing]);

  if (items.length === 0) {
    return (
      <div className="mui-anim mui-ns-empty">
        <style>{muiTokens + css}</style>
        <span className="mui-ns-empty-check"><IconCheck size={12} /></span> 没有新通知
      </div>
    );
  }

  return (
    <div className="mui-anim mui-ns" aria-live="polite">
      <style>{muiTokens + css}</style>
      {items.slice(0, 3).map((item, i) => (
        <article
          key={item.id}
          className={`mui-ns-card ${i === 0 && closing === item.id ? "closing" : ""}`}
          style={{
            transform: `translateY(${i * 8}px) scale(${1 - i * 0.03})`,
            zIndex: 10 - i,
          }}
          aria-hidden={i > 0}
        >
          <svg className="mui-ns-deco" width="150" height="150" viewBox="0 0 150 150" aria-hidden>
            {[24, 44, 64, 84].map((r) => (
              <circle key={r} cx="150" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth="1" />
            ))}
            <circle cx="106" cy="34" r="3" fill="#2f7cf6" stroke="none" />
          </svg>
          {item.badge && <span className="mui-ns-badge">{item.badge}</span>}
          <h4 className="mui-ns-title">{item.title}</h4>
          {item.detail && <p className="mui-ns-detail">{item.detail}</p>}
          {item.actionLabel && (
            <button
              type="button"
              className="mui-ns-action"
              tabIndex={i === 0 ? 0 : -1}
              onClick={() => onAction?.(item.id)}
            >
              {item.actionLabel}<IconArrowUpRight size={13} />
            </button>
          )}
          {i === 0 && (
            <button type="button" className="mui-ns-close" onClick={() => dismiss(item.id)} aria-label="关闭通知">
              <IconX size={14} />
            </button>
          )}
          {i === 0 && autoDismissMs > 0 && closing !== item.id && (
            <span key={item.id} className="mui-ns-progress" style={{ animationDuration: `${autoDismissMs}ms` }} aria-hidden />
          )}
        </article>
      ))}
    </div>
  );
}

const css = `
.mui-ns{position:relative;height:186px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-ns-card{position:absolute;inset:0;height:170px;padding:18px;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;transition:transform .32s cubic-bezier(.22,1.2,.36,1),opacity .28s ease-out;animation:mui-ns-in .3s ease-out both}
.mui-ns-card:nth-child(2){box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.06)}
.mui-ns-card:nth-child(3){box-shadow:0 2px 4px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}
@keyframes mui-ns-in{from{opacity:0;transform:translateY(6px) scale(.98);filter:blur(2px)}to{opacity:1;filter:none}}
.mui-ns-card.closing{opacity:0!important;transform:translate(56px,-14px) scale(.97)!important;transition:transform .3s ease-in,opacity .26s ease-in}
.mui-ns-deco{position:absolute;top:0;right:0;color:var(--mui-border);opacity:.55;pointer-events:none}
.mui-ns-badge{position:relative;display:inline-block;padding:2px 7px;border-radius:6px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:10px;font-weight:600;letter-spacing:.07em;text-transform:uppercase}
.mui-ns-title{position:relative;margin:10px 0 0;font-size:15px;font-weight:600;line-height:1.4;padding-right:24px}
.mui-ns-detail{position:relative;margin:5px 0 0;font-size:13.5px;line-height:20px;color:var(--mui-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mui-ns-action{position:relative;display:inline-flex;align-items:center;gap:5px;height:28px;margin-top:14px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s,transform .15s}
.mui-ns-action:hover{background:var(--mui-surface-2)}
.mui-ns-action:active{transform:scale(.97)}
.mui-ns-close{position:absolute;top:12px;right:12px;display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:7px;background:none;color:var(--mui-muted);cursor:pointer;transition:color .15s,background .15s,transform .15s}
.mui-ns-close:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ns-close:active{transform:scale(.97)}
.mui-ns-progress{position:absolute;left:0;bottom:0;height:2px;width:100%;transform-origin:left;background:var(--mui-blue);opacity:.5;animation:mui-ns-bar linear forwards}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-empty{display:flex;align-items:center;gap:9px;height:170px;justify-content:center;border:1px dashed var(--mui-border-strong);border-radius:16px;color:var(--mui-muted);font:13.5px/1.5 var(--mui-font);animation:mui-ns-in .3s ease-out both}
.mui-ns-empty-check{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
`;
