import { useEffect, useState } from "react";
import { muiTokens } from "./shared";

export type ActivityKind = "read" | "edit" | "tool" | "message" | "ask" | "done" | "error";
export interface ActivityEntry {
  id: string;
  kind: ActivityKind;
  /** 执行者，如「主 Agent」「子 Agent · 测试」 */
  agent: string;
  /** 一句话描述，如「读取了 DESIGN.md」 */
  action: string;
  /** 文件/工具小标签 */
  chip?: string;
  time?: string;
  /** 子 Agent 泳道 id；不填为主线 */
  lane?: string;
  /** 本条目合并回主线的泳道 id 列表 */
  merges?: string[];
  status?: "running" | "done" | "failed";
}
export interface AgentActivityLogProps {
  title?: string;
  entries: ActivityEntry[];
  /** 逐个入场（演示/直播感）；默认 true */
  stagger?: boolean;
  onAnswer?: (entry: ActivityEntry, answer: "approved" | "denied") => void;
}

const KIND_ICON: Record<ActivityKind, string> = {
  read: "◐", edit: "✎", tool: "⚙", message: "❝", ask: "?", done: "✓", error: "!",
};
const LANE_COLORS = ["#8b5cf6", "#0891b2", "#db2777", "#65a30d"];

export function AgentActivityLog({ title = "运行日志", entries, stagger = true, onAnswer }: AgentActivityLogProps) {
  const [shown, setShown] = useState(stagger ? 0 : entries.length);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!stagger) { setShown(entries.length); return; }
    setShown(0);
    const t = setInterval(() => {
      setShown((s) => {
        if (s >= entries.length) { clearInterval(t); return s; }
        return s + 1;
      });
    }, 420);
    return () => clearInterval(t);
  }, [entries.length, stagger]);

  const lanes = [...new Set(entries.map((e) => e.lane).filter(Boolean))] as string[];
  const laneColor = (lane?: string) => (lane ? LANE_COLORS[lanes.indexOf(lane) % LANE_COLORS.length] : "var(--mui-accent)");
  const running = entries.some((e) => e.status === "running");

  const answer = (entry: ActivityEntry, a: "approved" | "denied") => {
    setAnswers((m) => ({ ...m, [entry.id]: a }));
    onAnswer?.(entry, a);
  };

  return (
    <div className="mui-anim mui-log">
      <style>{muiTokens + css}</style>
      <div className="mui-log-head">
        <span className="mui-log-title">{title}</span>
        <span className="mui-log-state">{running ? "● 运行中" : `${entries.length} 步`}</span>
      </div>
      <div className="mui-log-list">
        {entries.slice(0, shown).map((e) => (
          <div key={e.id} className={`mui-log-row ${e.lane ? "lane" : ""}`} style={e.lane ? { marginLeft: 34 } : undefined}>
            <span
              className={`mui-log-dot kind-${e.kind} ${e.status === "running" ? "running" : ""}`}
              style={{ borderColor: laneColor(e.lane), color: laneColor(e.lane) }}
              aria-hidden
            >{KIND_ICON[e.kind]}</span>
            <div className="mui-log-main">
              <div className="mui-log-line">
                <strong>{e.agent}</strong>
                <span className="mui-log-action">{e.action}</span>
                {e.chip && <span className="mui-log-chip">{e.chip}</span>}
                {e.merges?.map((m) => (
                  <span key={m} className="mui-log-merge" style={{ color: laneColor(m), borderColor: laneColor(m) }}>⤴ 合并 {m}</span>
                ))}
                {e.time && <span className="mui-log-time">{e.time}</span>}
              </div>
              {e.kind === "ask" && (
                answers[e.id] ? (
                  <span className={`mui-log-answered ${answers[e.id]}`}>{answers[e.id] === "approved" ? "✓ 已批准" : "已暂缓"}</span>
                ) : (
                  <span className="mui-log-ask-btns">
                    <button type="button" className="primary" onClick={() => answer(e, "approved")}>Approve</button>
                    <button type="button" onClick={() => answer(e, "denied")}>Not now</button>
                  </span>
                )
              )}
            </div>
          </div>
        ))}
        {shown < entries.length && <div className="mui-log-more">…</div>}
      </div>
    </div>
  );
}

const css = `
.mui-log{border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-bg);box-shadow:var(--mui-shadow);font:14px/1.55 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-text);overflow:hidden}
.mui-log-head{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-log-title{font-weight:650}
.mui-log-state{font-size:12.5px;color:var(--mui-muted)}
.mui-log-list{position:relative;padding:14px 16px 16px}
.mui-log-list::before{content:"";position:absolute;left:27px;top:22px;bottom:24px;width:1.5px;background:linear-gradient(var(--mui-border-strong),var(--mui-border));border-radius:2px}
.mui-log-row{position:relative;display:flex;gap:12px;padding:6px 0;animation:mui-log-in .45s cubic-bezier(.2,.9,.3,1) both}
@keyframes mui-log-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.mui-log-row.lane::before{content:"";position:absolute;left:-23px;top:17px;width:22px;height:14px;border-left:1.5px solid var(--mui-border-strong);border-bottom:1.5px solid var(--mui-border-strong);border-bottom-left-radius:10px}
.mui-log-dot{flex:none;z-index:1;display:grid;place-items:center;width:23px;height:23px;border-radius:50%;border:1.5px solid;background:var(--mui-bg);font-size:11px;font-weight:700}
.mui-log-dot.kind-error{color:var(--mui-red)!important;border-color:var(--mui-red)!important;background:var(--mui-red-soft)}
.mui-log-dot.kind-done{background:var(--mui-green-soft)}
.mui-log-dot.running{animation:mui-pulse 1.2s ease-in-out infinite}
@keyframes mui-pulse{0%,100%{box-shadow:0 0 0 0 var(--mui-accent-soft)}50%{box-shadow:0 0 0 6px var(--mui-accent-soft)}}
.mui-log-main{flex:1;min-width:0;padding-top:2px}
.mui-log-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mui-log-action{color:var(--mui-muted)}
.mui-log-chip{font-family:var(--mui-mono);font-size:11.5px;padding:1.5px 8px;border-radius:7px;background:var(--mui-surface-2);border:1px solid var(--mui-border)}
.mui-log-merge{font-size:11.5px;padding:1.5px 8px;border-radius:99px;border:1px dashed;font-weight:600}
.mui-log-time{margin-left:auto;font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-log-ask-btns{display:inline-flex;gap:8px;margin-top:8px}
.mui-log-ask-btns button{padding:5px 16px;border-radius:9px;border:1px solid var(--mui-border-strong);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;transition:all .15s}
.mui-log-ask-btns button:hover{background:var(--mui-surface-2)}
.mui-log-ask-btns button:active{transform:scale(.95)}
.mui-log-ask-btns button.primary{background:var(--mui-accent);border-color:var(--mui-accent);color:#fff}
.mui-log-answered{display:inline-block;margin-top:7px;font-size:13px;font-weight:600;color:var(--mui-green);animation:mui-log-in .35s ease both}
.mui-log-answered.denied{color:var(--mui-muted)}
.mui-log-more{padding-left:35px;color:var(--mui-faint)}
`;
