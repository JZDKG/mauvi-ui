import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconAlert, IconCheck } from "./icons";

export interface DecisionItem {
  id: string;
  title: string;
  detail?: string;
  /** 两个快捷答案，如 ["批准", "拒绝"]，第一个为主钮 */
  actions: [string, string];
  risk?: "low" | "medium" | "high";
}
export interface DecisionInboxProps {
  items: DecisionItem[];
  onDecide?: (id: string, action: string) => void;
  emptyText?: string;
  title?: string;
}

type Phase = "open" | "answered" | "collapsing";

export function DecisionInbox({ items: initial, onDecide, emptyText = "没有待决事项，Agent 可以继续了", title }: DecisionInboxProps) {
  const [items, setItems] = useState(initial);
  const [phase, setPhase] = useState<Record<string, { phase: Phase; answer: string }>>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const remaining = items.filter((i) => !phase[i.id]).length;
  const activeId = items.find((i) => !phase[i.id])?.id;

  const decide = (item: DecisionItem, action: string) => {
    if (phase[item.id]) return;
    setPhase((m) => ({ ...m, [item.id]: { phase: "answered", answer: action } }));
    onDecide?.(item.id, action);
    timers.current.push(setTimeout(() => {
      setPhase((m) => ({ ...m, [item.id]: { phase: "collapsing", answer: action } }));
      timers.current.push(setTimeout(() => {
        setItems((list) => list.filter((i) => i.id !== item.id));
        setPhase((m) => { const n = { ...m }; delete n[item.id]; return n; });
      }, 300));
    }, 900));
  };

  return (
    <div className="mui-anim mui-di">
      <style>{muiTokens + css}</style>
      <div className="mui-di-head">
        <IconAlert size={16} />
        <span>{title ?? `${remaining} 项待你决定`}</span>
      </div>
      {items.length === 0 ? (
        <div className="mui-di-empty">
          <span className="mui-di-empty-check"><IconCheck size={13} /></span>
          {emptyText}
        </div>
      ) : (
        items.map((item) => {
          const st = phase[item.id];
          const expanded = item.id === activeId || !!st;
          return (
            <div key={item.id} className={`mui-di-item ${st?.phase === "collapsing" ? "collapsing" : ""} ${expanded ? "expanded" : ""}`}>
              <div className="mui-di-item-inner">
                <div className="mui-di-title">{item.title}</div>
                <div className="mui-di-fold">
                  <div className="mui-di-fold-inner">
                    {item.detail && <div className="mui-di-detail">{item.detail}</div>}
                    <div className="mui-di-actions">
                      {st ? (
                        <span className="mui-di-done"><IconCheck size={13} />{st.answer}</span>
                      ) : (
                        <>
                          <button type="button" className="mui-di-btn primary" onClick={() => decide(item, item.actions[0])}>{item.actions[0]}</button>
                          <button type="button" className="mui-di-btn" onClick={() => decide(item, item.actions[1])}>{item.actions[1]}</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

const css = `
.mui-di{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);transition:height .3s ease-out}
.mui-di-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;font-size:13.5px;font-weight:600;border-bottom:1px solid var(--mui-border)}
.mui-di-item{border-bottom:1px solid var(--mui-border);display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease-out,opacity .25s ease-out}
.mui-di-item:last-child{border-bottom:0}
.mui-di-item.collapsing{grid-template-rows:0fr;opacity:0}
.mui-di-item-inner{overflow:hidden;min-height:0;padding:14px 18px}
.mui-di-item.collapsing .mui-di-item-inner{padding-top:0;padding-bottom:0}
.mui-di-title{font-size:14px;font-weight:600;line-height:1.45}
.mui-di-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease-out}
.mui-di-item.expanded .mui-di-fold{grid-template-rows:1fr}
.mui-di-fold-inner{overflow:hidden;min-height:0}
.mui-di-detail{margin-top:4px;font-size:13px;color:var(--mui-muted);line-height:1.55;word-break:break-all}
.mui-di-actions{display:flex;align-items:center;gap:8px;margin-top:12px;min-height:28px}
.mui-di-btn{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,color .15s,transform .15s}
.mui-di-btn:hover{background:var(--mui-surface-2)}
.mui-di-btn:active{transform:scale(.97)}
.mui-di-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-di-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-di-done{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:13px;font-weight:600;animation:mui-di-in .2s ease-out both}
@keyframes mui-di-in{from{opacity:0;transform:translateY(3px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-di-empty{display:flex;align-items:center;gap:9px;padding:18px;color:var(--mui-muted);font-size:13.5px;animation:mui-di-in .25s ease-out both}
.mui-di-empty-check{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
`;
