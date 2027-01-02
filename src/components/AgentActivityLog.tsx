import { useEffect, useMemo, useRef, useState } from "react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, ActionNote, actionLabels, held, usePendingAction, type ActionLabels } from "./shared.js";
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

export interface AgentActivityLogLabels extends ActionLabels {
  title?: string;
  working?: string;
  stepsCount?: (count: number) => string;
  merged?: (lane: string) => string;
  approve?: string;
  deny?: string;
  approved?: string;
  deferred?: string;
  empty?: string;
}

export interface AgentActivityLogProps {
  title?: string;
  /** 头栏灰色任务名 */
  task?: string;
  /** 每次运行使用唯一标识，以便重置展示进度与已答问题。未提供时使用 task。 */
  runId?: string;
  entries: ActivityEntry[];
  stagger?: boolean;
  /** 入场节奏 ms/条，默认 1100（直播感） */
  intervalMs?: number;
  /** The answer is shown only after a receipt: return true or a promise, or update the entry. */
  onAnswer?: (entry: ActivityEntry, answer: "approved" | "denied") => unknown;
  labels?: AgentActivityLogLabels;
}

const DEFAULT_LABELS: Required<AgentActivityLogLabels> = {
  ...actionLabels,
  title: "Activity",
  working: "Working",
  stepsCount: (count) => `${count} ${count === 1 ? "step" : "steps"}`,
  merged: (lane) => `Merged ${lane}`,
  approve: "Approve",
  deny: "Not now",
  approved: "Approved",
  deferred: "Deferred",
  empty: "Nothing happened yet",
};

const LANE_COLORS = [
  "var(--mui-lane-0)",
  "var(--mui-lane-1)",
  "var(--mui-lane-2)",
  "var(--mui-lane-3)",
];
const CHIP_COLORS = ["#f59e0b", "#2f7cf6", "#16a34a", "#8b5cf6", "#db2777"];

// 轨道像素几何（全部采用整数像素中心，避免 DPR 缩放时的半像素偏移/接缝）
const MAIN_X = 4;      // 主轨中心 X（对应 8px 节点圆点 0..8px）
const LANE_STEP = 14;  // 相邻子车道中心间距
const NODE_Y = 15;     // 节点中心 Y（row padding-top 5px + 首行 line-height 20px / 2）
const CURVE_R = 8;     // 分叉/合并肘弯圆角半径

const laneXOf = (idx: number) => MAIN_X + (idx + 1) * LANE_STEP;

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

interface RowRailPlan {
  groupLabel: string | null;
  groupMainRail: boolean;
  groupLanes: number[];
  laneIdx: number;
  nodeCenterX: number;
  mainTopEnd: number | null; // null = 无上段主轨；否则为 0 -> mainTopEnd
  mainBelow: boolean;        // 是否画 NODE_Y -> 100% 下段主轨
  topLanes: number[];        // 进入当前行顶部、需要继续向下的车道索引（直通或收束至节点）
  laneTopStopY: Record<number, number>; // 若某车道在此行终止（无后续引用且非 merge），覆盖其上段终点
  belowLanes: number[];      // 离开当前行底部继续延伸的车道索引
  forkFromMain: number | null; // 当前行从主轨分叉出的车道索引
  mergeLanes: number[];      // 当前行合并回主轨的车道索引
}

function ActivityQuestion({ entry, onAnswer, labels }: {
  entry: ActivityEntry;
  onAnswer: AgentActivityLogProps["onAnswer"];
  labels: Required<AgentActivityLogLabels>;
}) {
  // 生命周期由运行、条目和问题内容共同决定。条目移除即销毁，避免历史回答污染新问题。
  const [answer, setAnswer] = useState<"approved" | "denied" | null>(null);
  const { state, run } = usePendingAction({ until: entry.status });
  const respond = (choice: "approved" | "denied") =>
    run(() => onAnswer?.(entry, choice), () => setAnswer(choice));
  return answer ? (
    <span className={`mui-log-answered ${answer}`} role="status">
      {answer === "approved" ? <><IconCheck size={12} /> {labels.approved}</> : labels.deferred}
    </span>
  ) : (
    <>
      <span className="mui-log-ask-btns">
        <button type="button" className="primary" disabled={!onAnswer} {...held(state)} onClick={() => respond("approved")}>{labels.approve}</button>
        <button type="button" disabled={!onAnswer} {...held(state)} onClick={() => respond("denied")}>{labels.deny}</button>
      </span>
      <ActionNote flush state={state} labels={labels} />
    </>
  );
}

export function AgentActivityLog(props: AgentActivityLogProps) {
  return <ActivityRun key={props.runId ?? props.task} {...props} />;
}

function ActivityRun({
  title: titleProp, task, entries, stagger = true, intervalMs = 1100, onAnswer, labels,
}: AgentActivityLogProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const reduced = useHydratedReducedMotion();
  const shouldStagger = stagger && Number.isFinite(intervalMs) && intervalMs > 0 && !reduced;
  const entryCount = entries.length;
  const [cursor, setCursor] = useState(shouldStagger ? 0 : entryCount);
  const shown = shouldStagger ? Math.min(cursor, entryCount) : entryCount;
  const listRef = useRef<HTMLDivElement>(null);
  const prevShownRef = useRef(shown);
  const hasPending = shown < entryCount;

  useEffect(() => {
    setCursor((cur) => shouldStagger ? Math.min(cur, entryCount) : entryCount);
  }, [entryCount, shouldStagger]);

  // 使用独立的展示节拍，即使消息追加比入场间隔更快也能持续前进。
  useEffect(() => {
    if (!hasPending) return;
    const timer = window.setInterval(() => setCursor((cur) => cur + 1), intervalMs);
    return () => window.clearInterval(timer);
  }, [hasPending, intervalMs]);

  useEffect(() => {
    const prev = prevShownRef.current;
    prevShownRef.current = shown;
    if (shown <= prev || prev === 0) return;
    const el = listRef.current;
    if (el && typeof el.scrollTo === "function") {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: reduced ? "auto" : "smooth",
      });
    }
  }, [shown, reduced]);

  const laneMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.lane && !map.has(e.lane)) {
        map.set(e.lane, map.size);
      }
    }
    return map;
  }, [entries]);

  const lastLaneRefMap = useMemo(() => {
    const last = new Map<string, number>();
    entries.forEach((e, i) => {
      if (e.lane) last.set(e.lane, i);
      e.merges?.forEach((m) => {
        if (laneMap.has(m)) last.set(m, i);
      });
    });
    return last;
  }, [entries, laneMap]);

  const maxLanes = laneMap.size;
  const gutterW = maxLanes > 0 ? MAIN_X + maxLanes * LANE_STEP + 4 + 10 : 19;

  const laneColorByIdx = (idx: number) =>
    idx >= 0 ? LANE_COLORS[idx % LANE_COLORS.length] : "var(--mui-blue)";
  const laneColor = (lane?: string) =>
    lane ? laneColorByIdx(laneMap.get(lane) ?? -1) : "var(--mui-blue)";

  const visible = useMemo(() => entries.slice(0, shown), [entries, shown]);
  const running = visible.some((e) => e.status === "running") || shown < entries.length;

  // 逐行计算无缝轨道拓扑：主轨、并行子车道、分叉弧线、合并弧线与分组行直通线段
  const railPlans = useMemo<RowRailPlan[]>(() => {
    const openLanes = new Set<string>();
    const raw: Array<{
      groupLabel: string | null;
      laneIdx: number;
      activeBefore: number[];
      forkFromMain: number | null;
      mergeLanes: number[];
      belowLanes: number[];
      touchesMain: boolean;
    }> = [];

    let lastGroup: string | undefined;
    for (let i = 0; i < visible.length; i++) {
      const e = visible[i];
      const groupLabel = e.group && e.group !== lastGroup ? e.group : null;
      lastGroup = e.group ?? lastGroup;

      const activeBefore = [...openLanes]
        .map((name) => laneMap.get(name)!)
        .filter((idx) => idx !== undefined)
        .sort((a, b) => a - b);

      const curLaneIdx = e.lane ? (laneMap.get(e.lane) ?? -1) : -1;
      let forkFromMain: number | null = null;
      if (e.lane && curLaneIdx >= 0 && !openLanes.has(e.lane)) {
        if (i > 0) forkFromMain = curLaneIdx;
        openLanes.add(e.lane);
      }

      const mergeSet = new Set<number>();
      if (e.merges) {
        for (const m of e.merges) {
          const mIdx = laneMap.get(m);
          if (mIdx !== undefined && openLanes.has(m)) {
            mergeSet.add(mIdx);
            openLanes.delete(m);
          }
        }
      }
      const mergeLanes = [...mergeSet].sort((a, b) => a - b);

      // 若车道在后续完整 entries 中不再出现/合并，或当前行已是最后一个可见行，则在当前行节点处收尾
      const nextOpen: string[] = [];
      for (const name of openLanes) {
        const lastIdx = lastLaneRefMap.get(name) ?? -1;
        if (lastIdx > i && i < visible.length - 1) {
          nextOpen.push(name);
        } else if (lastIdx <= i) {
          openLanes.delete(name);
        }
      }
      const belowLanes = nextOpen
        .map((name) => laneMap.get(name)!)
        .sort((a, b) => a - b);

      const touchesMain = curLaneIdx < 0 || forkFromMain !== null || mergeLanes.length > 0;
      raw.push({
        groupLabel,
        laneIdx: curLaneIdx,
        activeBefore,
        forkFromMain,
        mergeLanes,
        belowLanes,
        touchesMain,
      });
    }

    let firstMainIdx = -1;
    let lastMainIdx = -1;
    for (let i = 0; i < raw.length; i++) {
      if (raw[i].touchesMain) {
        if (firstMainIdx < 0) firstMainIdx = i;
        lastMainIdx = i;
      }
    }

    return raw.map((r, i) => {
      const hasMainAbove = firstMainIdx >= 0 && i > firstMainIdx && i <= lastMainIdx;
      const mainBelow = firstMainIdx >= 0 && i >= firstMainIdx && i < lastMainIdx;
      // 最后一个接触主轨的行若仅是分叉行（主轨无圆点），上段主轨止于弧线切点 NODE_Y - CURVE_R
      const mainTopEnd = hasMainAbove
        ? (i === lastMainIdx && r.laneIdx >= 0 && r.mergeLanes.length === 0 ? NODE_Y - CURVE_R : NODE_Y)
        : null;

      const laneTopStopY: Record<number, number> = {};
      for (const li of r.activeBefore) {
        if (r.mergeLanes.includes(li)) {
          laneTopStopY[li] = NODE_Y - CURVE_R;
        } else if (!r.belowLanes.includes(li) && li === r.laneIdx) {
          laneTopStopY[li] = NODE_Y;
        } else if (!r.belowLanes.includes(li)) {
          laneTopStopY[li] = NODE_Y;
        }
      }

      return {
        groupLabel: r.groupLabel,
        groupMainRail: hasMainAbove,
        groupLanes: r.activeBefore,
        laneIdx: r.laneIdx,
        nodeCenterX: r.laneIdx >= 0 ? laneXOf(r.laneIdx) : MAIN_X,
        mainTopEnd,
        mainBelow,
        topLanes: r.activeBefore.filter((li) => !r.mergeLanes.includes(li)),
        laneTopStopY,
        belowLanes: r.belowLanes,
        forkFromMain: r.forkFromMain,
        mergeLanes: r.mergeLanes,
      };
    });
  }, [visible, laneMap, lastLaneRefMap]);

  return (
    <div className="mui-anim mui-log">
      <ComponentStyles name="AgentActivityLog" css={css} />
      <div className="mui-log-head">
        <span className="mui-log-title">{title}</span>
        {task && <span className="mui-log-task">{task}</span>}
        <span className="mui-log-state">
          {running ? <><i className="mui-log-live" aria-hidden="true" />{L.working}</> : L.stepsCount(shown)}
        </span>
      </div>
      <div className="mui-log-list" ref={listRef} role="log" aria-label={title} aria-relevant="additions">
        <div className="mui-log-inner">
          {visible.map((e, i) => {
            const plan = railPlans[i];
            const isLatest = i === visible.length - 1 && shown < entries.length;
            const curveTopY = NODE_Y - CURVE_R;
            const hasCurves = plan.forkFromMain !== null || plan.mergeLanes.length > 0;
            return (
              <div key={e.id} className="mui-log-item">
                {plan.groupLabel && (
                  <div className="mui-log-group" style={{ paddingLeft: gutterW }}>
                    <span className="mui-log-gutter" style={{ width: gutterW }} aria-hidden="true">
                      {plan.groupMainRail && (
                        <span className="mui-log-seg main full" style={{ left: MAIN_X - 1 }} />
                      )}
                      {plan.groupLanes.map((li) => (
                        <span
                          key={li}
                          className="mui-log-seg lane full"
                          style={{ left: laneXOf(li) - 1, background: laneColorByIdx(li) }}
                        />
                      ))}
                    </span>
                    <span className="mui-log-group-text">{plan.groupLabel}</span>
                  </div>
                )}
                <div
                  className={`mui-log-row ${isLatest ? "latest" : ""}`}
                  style={{ paddingLeft: gutterW }}
                >
                  <span className="mui-log-gutter" style={{ width: gutterW }} aria-hidden="true">
                    {/* 主轨：上段 + 下段，零重叠零缺口，跨多行自动拉伸 */}
                    {plan.mainTopEnd !== null && plan.mainBelow ? (
                      <span className="mui-log-seg main full" style={{ left: MAIN_X - 1 }} />
                    ) : (
                      <>
                        {plan.mainTopEnd !== null && (
                          <span className="mui-log-seg main" style={{ left: MAIN_X - 1, top: 0, height: plan.mainTopEnd }} />
                        )}
                        {plan.mainBelow && (
                          <span className="mui-log-seg main" style={{ left: MAIN_X - 1, top: NODE_Y, bottom: 0 }} />
                        )}
                      </>
                    )}

                    {/* 并行子车道竖线（非分叉/合并段） */}
                    {plan.topLanes.map((li) => {
                      const goesBelow = plan.belowLanes.includes(li);
                      const x = laneXOf(li) - 1;
                      const color = laneColorByIdx(li);
                      if (goesBelow) {
                        return <span key={`l-${li}`} className="mui-log-seg lane full" style={{ left: x, background: color }} />;
                      }
                      const stopY = plan.laneTopStopY[li] ?? NODE_Y;
                      return <span key={`l-${li}`} className="mui-log-seg lane" style={{ left: x, top: 0, height: stopY, background: color }} />;
                    })}

                    {/* 当前行分叉/新建车道向下延伸段 */}
                    {plan.belowLanes
                      .filter((li) => !plan.topLanes.includes(li))
                      .map((li) => (
                        <span
                          key={`lb-${li}`}
                          className="mui-log-seg lane"
                          style={{ left: laneXOf(li) - 1, top: NODE_Y, bottom: 0, background: laneColorByIdx(li) }}
                        />
                      ))}

                    {/* 合并车道的上段直通至弧线切点 */}
                    {plan.mergeLanes.map((li) => (
                      <span
                        key={`mt-${li}`}
                        className="mui-log-seg lane"
                        style={{ left: laneXOf(li) - 1, top: 0, height: curveTopY, background: laneColorByIdx(li) }}
                      />
                    ))}

                    {/* 分叉与合并平滑圆角弧线 */}
                    {hasCurves && (
                      <svg
                        className="mui-log-curves"
                        width={gutterW}
                        height={20}
                        viewBox={`0 0 ${gutterW} 20`}
                        aria-hidden="true"
                      >
                        {plan.forkFromMain !== null && (() => {
                          const x1 = laneXOf(plan.forkFromMain);
                          return (
                            <path
                              className="mui-log-curve-path"
                              pathLength={1}
                              d={`M ${MAIN_X} ${curveTopY} A ${CURVE_R} ${CURVE_R} 0 0 0 ${MAIN_X + CURVE_R} ${NODE_Y} L ${x1} ${NODE_Y}`}
                              stroke={laneColorByIdx(plan.forkFromMain)}
                              strokeWidth="2"
                              strokeLinecap="butt"
                              fill="none"
                            />
                          );
                        })()}
                        {plan.mergeLanes.map((li) => {
                          const x1 = laneXOf(li);
                          return (
                            <path
                              key={`mc-${li}`}
                              className="mui-log-curve-path"
                              pathLength={1}
                              d={`M ${x1} ${curveTopY} A ${CURVE_R} ${CURVE_R} 0 0 1 ${x1 - CURVE_R} ${NODE_Y} L ${MAIN_X} ${NODE_Y}`}
                              stroke={laneColorByIdx(li)}
                              strokeWidth="2"
                              strokeLinecap="butt"
                              fill="none"
                            />
                          );
                        })}
                      </svg>
                    )}

                    {/* 节点圆点固定锚定在首行中心 (nodeCenterX, NODE_Y) */}
                    <span
                      className={`mui-log-node kind-${e.kind} ${e.status === "running" ? "running" : ""}`}
                      style={{
                        left: plan.nodeCenterX - 4,
                        top: NODE_Y - 4,
                        ...(e.lane ? { background: laneColor(e.lane) } : undefined),
                      }}
                    />
                  </span>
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
                        <span key={`${m}-${mi}`} className="mui-log-merge" style={{ color: laneColor(m) }}>{L.merged(m)}</span>
                      ))}
                      {e.time && <span className="mui-log-time">{e.time}</span>}
                    </div>
                    {e.quote && <div className="mui-log-quote">{e.quote}</div>}
                    {e.kind === "ask" && (
                      <ActivityQuestion
                        key={JSON.stringify([e.agent, e.action, e.chip, e.after, e.quote])}
                        entry={e}
                        onAnswer={onAnswer}
                        labels={L}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {shown === 0 && <div className="mui-log-empty" style={{ paddingLeft: gutterW }}>{L.empty}</div>}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-log,.mui-log *{box-sizing:border-box}
.mui-log{--mui-lane-0:#7145d4;--mui-lane-1:#076f86;--mui-lane-2:#b61c61;--mui-lane-3:#48760b;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13px/1.5 var(--mui-font);color:var(--mui-text);overflow:hidden}
:is(.dark,[data-theme="dark"]) .mui-log{--mui-lane-0:#a78bfa;--mui-lane-1:#22d3ee;--mui-lane-2:#f472b6;--mui-lane-3:#a3e635}
.mui-log-head{display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid var(--mui-border)}
.mui-log-title{flex:none;font-size:13px;font-weight:var(--mui-weight-medium)}
.mui-log-task{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:12.5px}
.mui-log-state{flex:none;display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-log-live{width:6px;height:6px;border-radius:50%;background:var(--mui-blue);animation:mui-log-pulse 1.4s ease-in-out infinite}
@keyframes mui-log-pulse{0%,100%{opacity:1}50%{opacity:.35}}
.mui-log-list{max-height:420px;overflow-y:auto;padding:12px 16px 16px;scrollbar-width:thin}
.mui-log-inner{position:relative}
.mui-log-item{position:relative}
.mui-log-group{position:relative;padding:10px 0 6px;font-size:12px;line-height:18px;color:var(--mui-muted);font-weight:var(--mui-weight-medium)}
.mui-log-item:first-child .mui-log-group{padding-top:0}
.mui-log-group-text{display:block;animation:mui-log-in .25s var(--mui-ease-out) both}
.mui-log-row{position:relative;padding:5px 0;min-height:30px}
.mui-log-gutter{position:absolute;left:0;top:0;bottom:0;pointer-events:none}
.mui-log-seg{position:absolute;width:2px;border-radius:0}
.mui-log-seg.full{top:0;bottom:0}
.mui-log-seg.main{background:var(--mui-rail)}
.mui-log-curves{position:absolute;left:0;top:0;display:block;pointer-events:none;overflow:visible}
.mui-log-curve-path{stroke-dasharray:1;stroke-dashoffset:0;animation:mui-log-draw var(--mui-dur-slow) var(--mui-ease-out) both}
@keyframes mui-log-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.mui-log-node{position:absolute;z-index:2;width:8px;height:8px;border-radius:50%;background:var(--mui-blue);animation:mui-log-dot-in var(--mui-dur-base) var(--mui-ease-out) both}
@keyframes mui-log-dot-in{from{transform:scale(.6);opacity:.4}to{transform:scale(1);opacity:1}}
.mui-log-node.kind-done{background:var(--mui-green)}
.mui-log-node.kind-error{background:var(--mui-red)}
.mui-log-node.kind-ask{background:var(--mui-amber)}
.mui-log-node.running{animation:mui-log-pulse 1.2s ease-in-out infinite}
/* 仅动画内容区，保持轨道线与分叉/合并弧线 100% 几何锁定 */
.mui-log-main{min-width:0;animation:mui-log-in var(--mui-dur-slow) var(--mui-ease-out) both}
.mui-log-row.latest .mui-log-main{animation:mui-log-latest .42s var(--mui-ease-out) both}
@keyframes mui-log-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes mui-log-latest{from{opacity:.3;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-log-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap;line-height:20px}
.mui-log-line strong{font-weight:var(--mui-weight-medium)}
.mui-log-action{color:var(--mui-muted);overflow-wrap:anywhere}
.mui-log-chip{display:inline-flex;align-items:center;gap:5px;max-width:100%;height:20px;padding:0 6px;border-radius:6px;background:var(--mui-surface-2);font-size:12px;color:var(--mui-text);overflow:hidden}
.mui-log-chip svg{flex:none}
.mui-log-chip-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-log-after{font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-log-merge{font-size:12px;font-weight:var(--mui-weight-medium)}
.mui-log-time{margin-left:auto;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-log-quote{margin-top:6px;padding:10px 12px;border-radius:10px;background:var(--mui-surface-2);color:var(--mui-text);font-size:13px;line-height:1.55;overflow-wrap:anywhere}
.mui-log-ask-btns{display:inline-flex;gap:8px;margin-top:8px}
.mui-log-ask-btns button{height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:var(--mui-weight-medium);transition:background var(--mui-dur-fast),border-color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-log-ask-btns button:hover{background:var(--mui-surface-2)}
.mui-log-ask-btns button:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-log-ask-btns button:active{transform:scale(.97)}
.mui-log-ask-btns button.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-log-ask-btns button.primary:hover{opacity:.88;background:var(--mui-primary)}
.mui-log-answered{display:inline-flex;align-items:center;gap:4px;margin-top:7px;height:24px;padding:0 10px;border-radius:99px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:12.5px;font-weight:var(--mui-weight-medium);animation:mui-log-in var(--mui-dur-base) var(--mui-ease-out) both}
.mui-log-answered.denied{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-log-empty{padding:8px 0 4px;color:var(--mui-faint);font-size:12.5px}
@media (prefers-reduced-motion: reduce){
  .mui-log-curve-path{stroke-dashoffset:0!important;animation:none!important}
  .mui-log-main,.mui-log-group-text,.mui-log-node{animation:none!important;filter:none!important;transform:none!important}
}
`;
