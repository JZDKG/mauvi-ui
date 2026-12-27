import { useState } from "react";
import { muiTokens } from "./shared";

export interface DecisionItem {
  id: string;
  title: string;
  detail?: string;
  /** 两个快捷答案，如 ["批准", "拒绝"] */
  actions: [string, string];
  /** 风险等级，决定左侧色点 */
  risk?: "low" | "medium" | "high";
}
export interface DecisionInboxProps {
  items: DecisionItem[];
  onDecide?: (id: string, action: string) => void;
  emptyText?: string;
}

export function DecisionInbox({ items: initial, onDecide, emptyText = "没有待决事项，Agent 可以继续了" }: DecisionInboxProps) {
  const [items, setItems] = useState(initial);
  const [leaving, setLeaving] = useState<Record<string, string>>({});

  const decide = (item: DecisionItem, action: string) => {
    if (leaving[item.id]) return;
    setLeaving((m) => ({ ...m, [item.id]: action }));
    onDecide?.(item.id, action);
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== item.id)), 650);
  };

  return (
    <div className="mui-anim mui-di">
      <style>{muiTokens + css}</style>
      <div className="mui-di-head">
        <span>待你决定</span>
        <span className="mui-di-count">{items.filter((i) => !leaving[i.id]).length}</span>
      </div>
      {items.length === 0 ? (
        <div className="mui-di-empty"><span className="mui-di-check">✓</span>{emptyText}</div>
      ) : (
        items.map((item) => {
          const done = leaving[item.id];
          return (
            <div key={item.id} className={`mui-di-item ${done ? "leaving" : ""}`}>
              <span className={`mui-di-risk mui-di-risk-${item.risk ?? "low"}`} aria-hidden />
              <div className="mui-di-main">
                <div className="mui-di-title">{item.title}</div>
                {item.detail && <div className="mui-di-detail">{item.detail}</div>}
              </div>
              {done ? (
                <span className="mui-di-done">✓ 已{done}</span>
              ) : (
                <div className="mui-di-actions">
                  <button type="button" className="mui-di-btn primary" onClick={() => decide(item, item.actions[0])}>{item.actions[0]}</button>
                  <button type="button" className="mui-di-btn" onClick={() => decide(item, item.actions[1])}>{item.actions[1]}</button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

const css = `
.mui-di{border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:14px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-text)}
.mui-di-head{display:flex;align-items:center;gap:8px;padding:12px 16px;font-weight:600;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-di-count{font-size:12px;font-weight:700;color:var(--mui-accent);background:var(--mui-accent-soft);border-radius:99px;padding:1px 8px;font-variant-numeric:tabular-nums}
.mui-di-item{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid var(--mui-border);max-height:120px;transition:opacity .45s ease,transform .45s ease,max-height .5s ease .15s,padding .5s ease .15s;animation:mui-di-in .4s cubic-bezier(.2,.9,.3,1) both}
.mui-di-item:last-child{border-bottom:0}
@keyframes mui-di-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.mui-di-item.leaving{opacity:0;transform:translateX(24px);max-height:0;padding-top:0;padding-bottom:0;overflow:hidden}
.mui-di-risk{flex:none;width:8px;height:8px;border-radius:50%;background:var(--mui-green)}
.mui-di-risk-medium{background:var(--mui-amber)} .mui-di-risk-high{background:var(--mui-red)}
.mui-di-main{flex:1;min-width:0}
.mui-di-title{font-weight:550}
.mui-di-detail{font-size:12.5px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--mui-mono)}
.mui-di-actions{display:flex;gap:8px;flex:none}
.mui-di-btn{padding:6px 15px;border-radius:9px;border:1px solid var(--mui-border-strong);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;transition:transform .15s,background .15s,border-color .15s}
.mui-di-btn:hover{background:var(--mui-surface-2)} .mui-di-btn:active{transform:scale(.95)}
.mui-di-btn.primary{background:var(--mui-accent);border-color:var(--mui-accent);color:#fff}
.mui-di-btn.primary:hover{filter:brightness(1.08)}
.mui-di-done{flex:none;color:var(--mui-green);font-weight:600;font-size:13px;animation:mui-di-pop .35s cubic-bezier(.2,1.4,.4,1) both}
@keyframes mui-di-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
.mui-di-empty{display:flex;align-items:center;gap:10px;padding:22px 16px;color:var(--mui-muted);animation:mui-di-in .4s ease both}
.mui-di-check{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green);font-weight:700}
@media(max-width:560px){.mui-di-item{flex-wrap:wrap}.mui-di-actions{margin-left:20px}}
`;
