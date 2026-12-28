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

export function DecisionInbox({ items: propItems, onDecide, emptyText = "没有待决事项，Agent 可以继续了", title }: DecisionInboxProps) {
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());
  const [phase, setPhase] = useState<Record<string, { phase: Phase; answer: string }>>({});
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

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
    setPhase((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of Object.keys(prev)) {
        if (!present.has(id)) {
          delete next[id];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [propItems]);

  const items = propItems.filter((i) => !removedIds.has(i.id));
  const remaining = items.filter((i) => !phase[i.id]).length;
  const activeId = items.find((i) => !phase[i.id])?.id;

  const decide = (item: DecisionItem, action: string) => {
    if (phase[item.id] || timers.current.has(item.id)) return;
    setPhase((m) => ({ ...m, [item.id]: { phase: "answered", answer: action } }));
    onDecide?.(item.id, action);
    const t1 = setTimeout(() => {
      setPhase((m) => ({ ...m, [item.id]: { phase: "collapsing", answer: action } }));
      const t2 = setTimeout(() => {
        timers.current.delete(item.id);
        setRemovedIds((prev) => new Set(prev).add(item.id));
        setPhase((m) => {
          const n = { ...m };
          delete n[item.id];
          return n;
        });
      }, 300);
      timers.current.set(item.id, t2);
    }, 900);
    timers.current.set(item.id, t1);
  };

  return (
    <div className="mui-anim mui-di">
      <style>{muiTokens + css}</style>
      <div className="mui-di-head">
        <IconAlert size={16} />
        <span aria-live={title ? undefined : "polite"}>{title ?? `${remaining} 项待你决定`}</span>
      </div>
      {items.length === 0 ? (
        <div className="mui-di-empty" role="status">
          <span className="mui-di-empty-check" aria-hidden><IconCheck size={13} /></span>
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
                <div className="mui-di-fold" inert={!expanded}>
                  <div className="mui-di-fold-inner">
                    {item.detail && <div className="mui-di-detail">{item.detail}</div>}
                    <div className="mui-di-actions">
                      {st ? (
                        <span className="mui-di-done" role="status"><IconCheck size={13} />{st.answer}</span>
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
.mui-di{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-di-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;font-size:13.5px;font-weight:600;border-bottom:1px solid var(--mui-border)}
.mui-di-head svg{flex:none}
.mui-di-head span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-di-item{border-bottom:1px solid var(--mui-border);display:grid;grid-template-rows:1fr;transition:grid-template-rows .3s ease-out,opacity .25s ease-out}
.mui-di-item:last-child{border-bottom:0}
.mui-di-item.collapsing{grid-template-rows:0fr;opacity:0}
.mui-di-item-inner{overflow:hidden;min-height:0;min-width:0;padding:14px 18px}
.mui-di-item.collapsing .mui-di-item-inner{padding-top:0;padding-bottom:0}
.mui-di-title{font-size:14px;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.mui-di-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease-out}
.mui-di-item.expanded .mui-di-fold{grid-template-rows:1fr}
.mui-di-fold-inner{overflow:hidden;min-height:0;min-width:0}
.mui-di-detail{margin-top:4px;font-size:13px;color:var(--mui-muted);line-height:1.55;overflow-wrap:anywhere;word-break:break-word}
.mui-di-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px;min-height:28px}
.mui-di-btn{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,color .15s,transform .15s}
.mui-di-btn:hover{background:var(--mui-surface-2)}
.mui-di-btn:active{transform:scale(.97)}
.mui-di-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-di-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-di-btn.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-di-done{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 12px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:13px;font-weight:600;animation:mui-di-in .2s ease-out both}
@keyframes mui-di-in{from{opacity:0;transform:translateY(3px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-di-empty{display:flex;align-items:center;gap:9px;padding:18px;color:var(--mui-muted);font-size:13.5px;animation:mui-di-in .25s ease-out both}
.mui-di-empty-check{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
`;
