import { useEffect, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconCheck } from "./icons";

export type ActivityKind = "read" | "edit" | "tool" | "message" | "ask" | "done" | "error";
export interface ActivityEntry {
  id: string;
  kind: ActivityKind;
  agent: string;
  action: string;
  /** 对象 chip（文件/工具/PR），含彩色像素标记 */
  chip?: string;
  /** chip 后补充，如 diff「+62 −8」 */
  after?: string;
  /** 引用气泡（消息原文） */
  quote?: string;
  /** 阶段标签，如 Plan / Build，变化时成行展示 */
  group?: string;
  time?: string;
  lane?: string;
  merges?: string[];
  status?: "running" | "done" | "failed";
}
export interface AgentActivityLogProps {
  title?: string;
  /** 头栏灰色任务名 */
  task?: string;
  entries: ActivityEntry[];
  stagger?: boolean;
  /** 入场节奏 ms/条，默认 1100（直播感） */
  intervalMs?: number;
  onAnswer?: (entry: ActivityEntry, answer: "approved" | "denied") => void;
}

const LANE_COLORS = [
  "var(--mui-lane-0)",
  "var(--mui-lane-1)",
  "var(--mui-lane-2)",
  "var(--mui-lane-3)",
];
const CHIP_COLORS = ["#f59e0b", "#2f7cf6", "#16a34a", "#8b5cf6", "#db2777"];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function PixelMark({ seed }: { seed: string }) {
  const color = CHIP_COLORS[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % CHIP_COLORS.length];
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect x="0" y="0" width="4.4" height="4.4" rx="1" fill={color} />
      <rect x="5.6" y="0" width="4.4" height="4.4" rx="1" fill={color} opacity=".45" />
      <rect x="0" y="5.6" width="4.4" height="4.4" rx="1" fill={color} opacity=".45" />
      <rect x="5.6" y="5.6" width="4.4" height="4.4" rx="1" fill={color} opacity=".75" />
    </svg>
  );
}

export function AgentActivityLog({
  title = "Activity", task, entries, stagger = true, intervalMs = 1100, onAnswer,
}: AgentActivityLogProps) {
  const validInterval = Number.isFinite(intervalMs) && intervalMs > 0;
  const shouldStagger = stagger && validInterval && !prefersReducedMotion();
  const [shown, setShown] = useState(shouldStagger ? 0 : entries.length);
  const [answers, setAnswers] = useState<Record<string, "approved" | "denied">>({});
  const answeredIdsRef = useRef<Set<string>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);
  const prevFirstIdRef = useRef<string | undefined>(entries[0]?.id);

  const firstId = entries[0]?.id;
  const entryCount = entries.length;

  useEffect(() => {
    const listReplaced = firstId !== prevFirstIdRef.current;
    prevFirstIdRef.current = firstId;

    if (!stagger || !Number.isFinite(intervalMs) || intervalMs <= 0 || prefersReducedMotion()) {
      setShown(entryCount);
      return;
    }
    if (entryCount === 0) {
      setShown(0);
      return;
    }
    // 列表整体替换时重置从 0 播放；追加条目时保留已展示条目，避免整列闪烁重放
    if (listReplaced) {
      setShown(0);
    } else {
      setShown((s) => Math.min(s, entryCount));
    }

    const t = window.setInterval(() => {
      setShown((s) => {
        if (s >= entryCount) {
          window.clearInterval(t);
          return s;
        }
        return s + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [entryCount, firstId, stagger, intervalMs]);

  useEffect(() => {
    if (shown === 0) return;
    const el = listRef.current;
    if (el && typeof el.scrollTo === "function") {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  }, [shown]);

  const laneMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.lane && !map.has(e.lane)) {
        map.set(e.lane, map.size);
      }
    }
    return map;
  }, [entries]);

  const laneIdx = (lane?: string) => (lane ? (laneMap.get(lane) ?? -1) : -1);
  const laneColor = (lane?: string) => {
    const idx = laneIdx(lane);
    return idx >= 0 ? LANE_COLORS[idx % LANE_COLORS.length] : "var(--mui-blue)";
  };
  const visible = entries.slice(0, shown);
  const running = visible.some((e) => e.status === "running") || shown < entries.length;

  const answer = (entry: ActivityEntry, a: "approved" | "denied") => {
    if (answers[entry.id] || answeredIdsRef.current.has(entry.id)) return;
    answeredIdsRef.current.add(entry.id);
    setAnswers((m) => ({ ...m, [entry.id]: a }));
    onAnswer?.(entry, a);
  };

  let lastGroup: string | undefined;
  return (
    <div className="mui-anim mui-log">
      <style>{muiTokens + css}</style>
      <div className="mui-log-head">
        <span className="mui-log-title">{title}</span>
        {task && <span className="mui-log-task">{task}</span>}
        <span className="mui-log-state">
          {running ? <><i className="mui-log-live" aria-hidden="true" />Working</> : `${shown} 步`}
        </span>
      </div>
      <div className="mui-log-list" ref={listRef} role="log" aria-label={title} aria-relevant="additions">
        <div className={`mui-log-inner ${visible.length === 0 ? "is-empty" : ""}`}>
          {visible.map((e, i) => {
            const groupRow = e.group && e.group !== lastGroup ? e.group : null;
            lastGroup = e.group ?? lastGroup;
            const lane = laneIdx(e.lane);
            const isLatest = i === visible.length - 1 && shown < entries.length;
            return (
              <div key={e.id}>
                {groupRow && <div className="mui-log-group">{groupRow}</div>}
                <div
                  className={`mui-log-row ${e.lane ? "lane" : ""} ${isLatest ? "latest" : ""}`}
                  style={e.lane && lane >= 0 ? { marginLeft: 14 + lane * 14, ["--mui-lane-off" as string]: `${14 + lane * 14}px` } : undefined}
                >
                  <span
                    className={`mui-log-node kind-${e.kind} ${e.status === "running" ? "running" : ""}`}
                    style={e.lane ? { background: laneColor(e.lane) } : undefined}
                    aria-hidden="true"
                  />
                  <div className="mui-log-main">
                    <div className="mui-log-line">
                      <strong>{e.agent}</strong>
                      <span className="mui-log-action">{e.action}</span>
                      {e.chip && (
                        <span className="mui-log-chip" title={e.chip}>
                          <PixelMark seed={e.chip} />
                          <span className="mui-log-chip-text">{e.chip}</span>
                        </span>
                      )}
                      {e.after && <span className="mui-log-after">{e.after}</span>}
                      {e.merges?.map((m, mi) => (
                        <span key={`${m}-${mi}`} className="mui-log-merge" style={{ color: laneColor(m) }}>合并 {m}</span>
                      ))}
                      {e.time && <span className="mui-log-time">{e.time}</span>}
                    </div>
                    {e.quote && <div className="mui-log-quote">{e.quote}</div>}
                    {e.kind === "ask" && (
                      answers[e.id] ? (
                        <span className={`mui-log-answered ${answers[e.id]}`}>
                          {answers[e.id] === "approved" ? <><IconCheck size={12} /> 已批准</> : "已暂缓"}
                        </span>
                      ) : (
                        <span className="mui-log-ask-btns">
                          <button type="button" className="primary" onClick={() => answer(e, "approved")}>Approve</button>
                          <button type="button" onClick={() => answer(e, "denied")}>Not now</button>
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {shown === 0 && <div className="mui-log-empty">Nothing happened yet</div>}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-log,.mui-log *{box-sizing:border-box}
.mui-log{--mui-lane-0:#8b5cf6;--mui-lane-1:#0891b2;--mui-lane-2:#db2777;--mui-lane-3:#65a30d;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13px/1.5 var(--mui-font);color:var(--mui-text);overflow:hidden}
[data-theme="dark"] .mui-log{--mui-lane-0:#a78bfa;--mui-lane-1:#22d3ee;--mui-lane-2:#f472b6;--mui-lane-3:#a3e635}
.mui-log-head{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--mui-border)}
.mui-log-title{flex:none;font-size:13px;font-weight:600}
.mui-log-task{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-log-state{flex:none;display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-log-live{width:6px;height:6px;border-radius:50%;background:var(--mui-blue);animation:mui-log-pulse 1.4s ease-in-out infinite}
@keyframes mui-log-pulse{0%,100%{opacity:1}50%{opacity:.35}}
.mui-log-list{max-height:420px;overflow-y:auto;padding:12px 16px 16px;scrollbar-width:thin}
.mui-log-inner{position:relative}
.mui-log-inner:not(.is-empty)::before{content:"";position:absolute;left:3.25px;top:14px;bottom:10px;width:1.5px;background:var(--mui-rail);border-radius:2px}
.mui-log-group{position:relative;margin:10px 0 6px 19px;font-size:12px;color:var(--mui-muted);font-weight:500}
.mui-log-group:first-child{margin-top:0}
.mui-log-row{position:relative;display:flex;gap:11px;padding:5px 0;animation:mui-log-in .35s ease-out both}
@keyframes mui-log-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-log-row.latest{animation:mui-log-latest .5s ease-out both}
@keyframes mui-log-latest{from{opacity:.35;filter:blur(4px);transform:translateY(4px)}to{opacity:1;filter:none;transform:none}}
.mui-log-row.lane::before{content:"";position:absolute;left:calc(3.25px - var(--mui-lane-off,14px));top:-5px;width:calc(var(--mui-lane-off,14px) - 3.25px);height:20.75px;border-left:1.5px solid var(--mui-rail);border-bottom:1.5px solid var(--mui-rail);border-bottom-left-radius:8px}
.mui-log-node{flex:none;z-index:1;width:8px;height:8px;margin-top:6px;border-radius:50%;background:var(--mui-blue)}
.mui-log-node.kind-error{background:var(--mui-red)}
.mui-log-node.kind-ask{background:var(--mui-amber)}
.mui-log-node.running{animation:mui-log-pulse 1.2s ease-in-out infinite}
.mui-log-main{flex:1;min-width:0}
.mui-log-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap;line-height:20px}
.mui-log-line strong{font-weight:600}
.mui-log-action{color:var(--mui-muted);overflow-wrap:anywhere}
.mui-log-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;height:20px;padding:0 6px;border-radius:6px;background:var(--mui-surface-2);font-size:12px;color:var(--mui-text);overflow:hidden}
.mui-log-chip svg{flex:none}
.mui-log-chip-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-log-after{font-size:12px;font-weight:600;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-log-merge{font-size:12px;font-weight:600}
.mui-log-time{margin-left:auto;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-log-quote{margin-top:6px;padding:10px 12px;border-radius:10px;background:var(--mui-surface-2);color:var(--mui-text);font-size:13px;line-height:1.55;overflow-wrap:anywhere}
.mui-log-ask-btns{display:inline-flex;gap:8px;margin-top:8px}
.mui-log-ask-btns button{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s,transform .15s}
.mui-log-ask-btns button:hover{background:var(--mui-surface-2)}
.mui-log-ask-btns button:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-log-ask-btns button:active{transform:scale(.97)}
.mui-log-ask-btns button.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-log-ask-btns button.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-log-answered{display:inline-flex;align-items:center;gap:4px;margin-top:7px;height:24px;padding:0 10px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:12.5px;font-weight:600;animation:mui-log-in .25s ease-out both}
.mui-log-answered.denied{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-log-empty{padding:8px 0 4px 19px;color:var(--mui-faint);font-size:12.5px}
`;
