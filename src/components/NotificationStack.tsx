import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";

export interface NotificationItem {
  id: string;
  title: string;
  detail?: string;
  kind?: "info" | "success" | "warning" | "error";
}
export interface NotificationStackProps {
  items: NotificationItem[];
  /** 自动消失毫秒；0 表示不自动消失 */
  autoDismissMs?: number;
  onDismiss?: (id: string) => void;
}

const KIND_ICON = { info: "ℹ", success: "✓", warning: "⚠", error: "✕" } as const;

export function NotificationStack({ items: initial, autoDismissMs = 5000, onDismiss }: NotificationStackProps) {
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
    }, 380);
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
        <span>✓</span> 没有新通知
      </div>
    );
  }

  return (
    <div className="mui-anim mui-ns" aria-live="polite">
      <style>{muiTokens + css}</style>
      {items.slice(0, 3).map((item, i) => (
        <div
          key={item.id}
          className={`mui-ns-card kind-${item.kind ?? "info"} ${i === 0 && closing === item.id ? "closing" : ""}`}
          style={{
            transform: `translateY(${i * 10}px) scale(${1 - i * 0.045})`,
            zIndex: 10 - i,
            opacity: 1 - i * 0.25,
          }}
        >
          <span className="mui-ns-icon" aria-hidden>{KIND_ICON[item.kind ?? "info"]}</span>
          <div className="mui-ns-main">
            <div className="mui-ns-title">{item.title}</div>
            {item.detail && <div className="mui-ns-detail">{item.detail}</div>}
          </div>
          {i === 0 && (
            <button type="button" className="mui-ns-close" onClick={() => dismiss(item.id)} aria-label="关闭通知">✕</button>
          )}
          {i === 0 && autoDismissMs > 0 && closing !== item.id && (
            <span key={item.id} className="mui-ns-progress" style={{ animationDuration: `${autoDismissMs}ms` }} aria-hidden />
          )}
        </div>
      ))}
      {items.length > 1 && <div className="mui-ns-more">还有 {items.length - 1} 条</div>}
    </div>
  );
}

const css = `
.mui-ns{position:relative;padding-bottom:26px;font:14px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-text)}
.mui-ns-card{position:relative;display:flex;align-items:flex-start;gap:11px;padding:14px 16px;border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;transition:transform .45s cubic-bezier(.2,.9,.3,1),opacity .35s ease;animation:mui-ns-in .45s cubic-bezier(.2,1.1,.35,1) both}
.mui-ns-card + .mui-ns-card{position:absolute;left:0;right:0;top:0}
@keyframes mui-ns-in{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1}}
.mui-ns-card.closing{opacity:0!important;transform:translateX(48px) scale(.97)!important}
.mui-ns-icon{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;font-size:12px;font-weight:700;background:var(--mui-accent-soft);color:var(--mui-accent)}
.kind-success .mui-ns-icon{background:var(--mui-green-soft);color:var(--mui-green)}
.kind-warning .mui-ns-icon{background:var(--mui-amber-soft);color:var(--mui-amber)}
.kind-error .mui-ns-icon{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ns-main{flex:1;min-width:0}
.mui-ns-title{font-weight:600}
.mui-ns-detail{font-size:13px;color:var(--mui-muted)}
.mui-ns-close{flex:none;border:0;background:none;color:var(--mui-faint);cursor:pointer;font-size:13px;padding:3px 6px;border-radius:7px;transition:all .15s}
.mui-ns-close:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ns-progress{position:absolute;left:0;bottom:0;height:2.5px;width:100%;transform-origin:left;background:var(--mui-accent);opacity:.55;animation:mui-ns-bar linear forwards}
@keyframes mui-ns-bar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.mui-ns-more{position:absolute;bottom:0;left:0;right:0;text-align:center;font-size:12px;color:var(--mui-faint)}
.mui-ns-empty{display:flex;align-items:center;gap:9px;padding:16px;border:1px dashed var(--mui-border-strong);border-radius:var(--mui-radius);color:var(--mui-muted);font:14px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;animation:mui-ns-in .4s ease both}
.mui-ns-empty span{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green);font-weight:700;font-size:12px}
`;
