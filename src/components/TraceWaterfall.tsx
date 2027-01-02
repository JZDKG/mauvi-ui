// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, formatMs, resolveLabels, muiMotion } from "./shared";
import { IconChevronDown } from "./icons";
import { AgentStyles, Inspector, AgentMark as Mark, Stats, useAgentTime, useChoice } from "./agent-ui";

export type TraceSpanType = "llm" | "tool" | "agent";
export interface TraceSpan {
  id: string;
  label: string;
  type: TraceSpanType;
  startMs: number;
  durationMs: number;
  tokens?: number;
  cost?: number;
  /** 父级 span id；传入后按树形缩进展示、绘制连接引导线并支持折叠子树，缺省为顶层 span */
  parentId?: string;
}

export interface TraceWaterfallLabels {
  title?: string;
  axisSpanLabel?: string;
  typeLlm?: string;
  typeTool?: string;
  typeAgent?: string;
  spanCountAria?: (count: number) => string;
  slowestChip?: (duration: string) => string;
  slowestChipTitle?: (duration: string) => string;
  slowTag?: string;
  slowestBadge?: string;
  toggleExpandAria?: (label: string, childCount: number) => string;
  toggleCollapseAria?: (label: string, childCount: number) => string;
  foldPillText?: (count: number, duration: string) => string;
  foldPillTitle?: (count: number, duration: string) => string;
  foldPillAria?: (label: string, count: number, duration: string) => string;
  collapsedDesc?: (count: number, duration: string) => string;
  barAria?: (label: string, parts: string[]) => string;
  tooltipCollapsedCount?: (count: number) => string;
  tooltipChildrenDuration?: (duration: string) => string;
  empty?: string;
}

export interface FlatTraceProps {
  spans: TraceSpan[];
  /** 头栏总耗时文案，缺省按 spans 计算 */
  totalLabel?: string;
  /** 初始折叠的父级 span id 列表 */
  defaultCollapsedIds?: string[];
  /** 折叠或展开父级 span 子树时的回调 */
  onToggle?: (id: string, collapsed: boolean) => void;
  labels?: TraceWaterfallLabels;
}

const DEFAULT_LABELS: Required<TraceWaterfallLabels> = {
  title: "Trace",
  axisSpanLabel: "SPAN",
  typeLlm: "LLM",
  typeTool: "Tool",
  typeAgent: "Agent",
  spanCountAria: (count) => `${count} ${count === 1 ? "span" : "spans"}`,
  slowestChip: (duration) => `Slowest ${duration}`,
  slowestChipTitle: (duration) => `Slowest span: ${duration}`,
  slowTag: "Slow",
  slowestBadge: "Slowest",
  toggleExpandAria: (label, childCount) =>
    `Expand ${label} (${childCount} ${childCount === 1 ? "child" : "children"})`,
  toggleCollapseAria: (label, childCount) =>
    `Collapse ${label} (${childCount} ${childCount === 1 ? "child" : "children"})`,
  foldPillText: (count, duration) => `${count} ${count === 1 ? "item" : "items"} · ${duration}`,
  foldPillTitle: (count, duration) =>
    `Click to expand: ${count} ${count === 1 ? "child" : "children"} · total ${duration}`,
  foldPillAria: (label, count, duration) =>
    `Expand ${count} ${count === 1 ? "child" : "children"} of ${label}, total child duration ${duration}`,
  collapsedDesc: (count, duration) => `${count} collapsed (${duration})`,
  barAria: (label, parts) => `${label}, ${parts.join(", ")}`,
  tooltipCollapsedCount: (count) => `${count} collapsed`,
  tooltipChildrenDuration: (duration) => `Children ${duration}`,
  empty: "No spans",
};

const TYPE_COLORS: Record<TraceSpanType, string> = {
  llm: "var(--mui-purple)",
  tool: "var(--mui-blue)",
  agent: "var(--mui-green)",
};

const EASE_OUT = muiMotion.ease.out;
const TREE_INDENT = 16;
const MAX_VISUAL_DEPTH = 5;

function safeNonNeg(n?: number): number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
}

/** 取 1/2/5×10^n 的整档步长，生成 4–5 档刻度 */
function ticks(total: number): number[] {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 1;
  const raw = safeTotal / 4;
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let t = 0; t <= safeTotal && out.length < 16; t += step) out.push(t);
  return out;
}

function fmtTokens(n: number): string {
  const safe = safeNonNeg(n);
  return safe >= 1000 ? `${(safe / 1000).toFixed(1)}k` : `${Math.round(safe)}`;
}

function fmtCost(n: number): string {
  const safe = safeNonNeg(n);
  return `$${safe.toFixed(safe > 0 && safe < 0.1 ? 4 : 2)}`;
}

/** 合并重叠时间区间，计算子树活跃总时长（避免并行或嵌套孙级重复累加） */
function mergeIntervalsDuration(intervals: [number, number][]): number {
  if (intervals.length === 0) return 0;
  const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let total = 0;
  let [curStart, curEnd] = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= curEnd) {
      if (e > curEnd) curEnd = e;
    } else {
      total += curEnd - curStart;
      curStart = s;
      curEnd = e;
    }
  }
  total += curEnd - curStart;
  return total;
}

interface SpanTreeNode {
  span: TraceSpan;
  children: SpanTreeNode[];
  depth: number;
  orderIndex: number;
  descendantCount: number;
}

// 每个节点最多检查一次父链。缺失、自引用或循环的父链退化为顶层行。
function buildSpanTree(spans: TraceSpan[]) {
  const nodeMap = new Map<string, SpanTreeNode>();
  for (const span of spans) {
    if (nodeMap.has(span.id)) continue;
    nodeMap.set(span.id, { span, children: [], depth: 0, orderIndex: 0, descendantCount: 0 });
  }
  const valid = new Map<SpanTreeNode, boolean>();
  for (const start of nodeMap.values()) {
    if (valid.has(start)) continue;
    const path: SpanTreeNode[] = [];
    let current: SpanTreeNode | undefined = start;
    while (current && !valid.has(current)) {
      path.push(current);
      valid.set(current, false); // 暂标记为无效，沿当前链再次遇到即为环
      const parentId: string | undefined = current.span.parentId;
      current = parentId !== undefined && parentId !== current.span.id ? nodeMap.get(parentId) : undefined;
    }
    if (!current || valid.get(current)) {
      for (const node of path) valid.set(node, true);
    }
  }

  const roots: SpanTreeNode[] = [];
  for (const node of nodeMap.values()) {
    const { parentId, id } = node.span;
    const parent = parentId !== undefined && parentId !== id && valid.get(node) ? nodeMap.get(parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  // 先序布局使每棵子树占用一个连续区间，无需在每一层复制后代 ID。
  const order: SpanTreeNode[] = [];
  const stack = roots.slice().reverse();
  while (stack.length) {
    const node = stack.pop()!;
    node.orderIndex = order.length;
    order.push(node);
    for (let i = node.children.length - 1; i >= 0; i--) {
      const child = node.children[i];
      child.depth = node.depth + 1;
      stack.push(child);
    }
  }
  for (let i = order.length - 1; i >= 0; i--) {
    const node = order[i];
    for (const child of node.children) node.descendantCount += child.descendantCount + 1;
  }
  return { roots, nodeMap, order, hasTree: order.length !== roots.length };
}

function collapsedDurations(order: SpanTreeNode[], collapsedIds: Set<string>) {
  const durations = new Map<string, number>();
  if (!collapsedIds.size) return durations;
  // 只为实际显示的折叠摘要合并时间区间。嵌套的子树由外层摘要一次覆盖。
  for (let i = 0; i < order.length; i++) {
    const { span, descendantCount } = order[i];
    if (!descendantCount || !collapsedIds.has(span.id)) continue;
    const intervals: [number, number][] = [];
    const end = i + descendantCount;
    while (i < end) {
      const child = order[++i].span;
      const start = safeNonNeg(child.startMs);
      intervals.push([start, start + safeNonNeg(child.durationMs)]);
    }
    durations.set(span.id, mergeIntervalsDuration(intervals));
  }
  return durations;
}

function FlatTrace({ spans, totalLabel, defaultCollapsedIds, onToggle, labels }: FlatTraceProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const typeMeta: Record<TraceSpanType, { label: string; color: string }> = {
    llm: { label: L.typeLlm, color: TYPE_COLORS.llm },
    tool: { label: L.typeTool, color: TYPE_COLORS.tool },
    agent: { label: L.typeAgent, color: TYPE_COLORS.agent },
  };
  const reduceMotion = useHydratedReducedMotion();
  const idPrefix = useId();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set(defaultCollapsedIds ?? []));

  const bodyRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const toggleRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { roots, nodeMap, order, hasTree } = useMemo(() => buildSpanTree(spans), [spans]);
  const durations = useMemo(() => collapsedDurations(order, collapsedIds), [order, collapsedIds]);

  const { displayTotal, scaleTotal, totalCost, marks, slowestId, slowestDuration, typeCounts } = useMemo(() => {
    let maxEnd = 0;
    let costSum = 0;
    let maxDur = 0;
    let maxId: string | null = null;
    const counts: Record<TraceSpanType, number> = { llm: 0, tool: 0, agent: 0 };

    for (const { span: s } of order) {
      const start = safeNonNeg(s.startMs);
      const dur = safeNonNeg(s.durationMs);
      const end = start + dur;
      if (end > maxEnd) maxEnd = end;
      if (dur > maxDur) {
        maxDur = dur;
        maxId = s.id;
      }
      costSum += safeNonNeg(s.cost);
      counts[s.type] += 1;
    }
    const scale = maxEnd > 0 ? maxEnd : 1;
    return {
      displayTotal: maxEnd,
      scaleTotal: scale,
      totalCost: Number(costSum.toFixed(6)),
      marks: ticks(scale),
      slowestId: order.length > 1 && maxDur > 0 ? maxId : null,
      slowestDuration: maxDur,
      typeCounts: counts,
    };
  }, [order]);

  const cancelHide = () => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const scheduleHide = (id: string) => {
    cancelHide();
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      setActiveId((cur) => (cur === id ? null : cur));
    }, 80);
  };

  const toggleCollapse = (id: string, restoreFocus = false) => {
    const targetNode = nodeMap.get(id);
    const nextCollapsed = !collapsedIds.has(id);
    const active = activeId !== null ? nodeMap.get(activeId) : undefined;
    if (
      nextCollapsed &&
      active &&
      targetNode &&
      active.orderIndex > targetNode.orderIndex &&
      active.orderIndex <= targetNode.orderIndex + targetNode.descendantCount
    ) {
      cancelHide();
      setActiveId(null);
    }
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (nextCollapsed) next.add(id);
      else next.delete(id);
      return next;
    });
    onToggle?.(id, nextCollapsed);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        toggleRefs.current.get(id)?.focus({ preventScroll: true });
      });
    }
  };

  useEffect(() => () => cancelHide(), []);

  // WCAG 1.4.13：允许用户按 Esc 关闭悬停/聚焦提示而不移动指针或焦点
  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelHide();
        setActiveId(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  // 弹窗水平位置严格钳制在卡片边界内（同步重置后测量，避免跨行切换时累加偏移）
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const tip = tipRef.current;
    if (!activeId || !body || !tip) return;
    const clamp = () => {
      tip.style.marginLeft = "0px";
      const bodyRect = body.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      const pad = 10;
      let delta = 0;
      if (tipRect.left < bodyRect.left + pad) {
        delta = bodyRect.left + pad - tipRect.left;
      } else if (tipRect.right > bodyRect.right - pad) {
        delta = bodyRect.right - pad - tipRect.right;
      }
      if (delta !== 0) tip.style.marginLeft = `${Math.round(delta)}px`;
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, [activeId]);

  const enterTransition = reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.base, ease: EASE_OUT };

  // 超过视觉缩进上限后按先序平铺剩余行，保留折叠语义，避免深链渲染栈溢出。
  const rowsUnder = (node: SpanTreeNode) => {
    if (node.depth < MAX_VISUAL_DEPTH) return node.children;
    const rows: SpanTreeNode[] = [];
    const end = node.orderIndex + node.descendantCount;
    for (let i = node.orderIndex + 1; i <= end; i++) {
      const child = order[i];
      rows.push(child);
      if (collapsedIds.has(child.span.id)) i += child.descendantCount;
    }
    return rows;
  };

  const renderNode = (node: SpanTreeNode, isLast: boolean, isFirstTopRow: boolean): ReactNode => {
    const { span, children, depth, orderIndex } = node;
    const hasChildren = children.length > 0;
    const isCollapsed = hasChildren && collapsedIds.has(span.id);
    const summaryDuration = isCollapsed ? formatMs(durations.get(span.id) ?? 0) : "";
    const effDepth = Math.min(depth, MAX_VISUAL_DEPTH);
    const parentEffDepth = Math.min(Math.max(depth - 1, 0), MAX_VISUAL_DEPTH);

    // 精确整数连接线几何：每个层级轴心 X = 16*d + 7.5px（1px 线落于 left = 16*d + 7px）
    const selfAxisX = effDepth * TREE_INDENT + 7;
    const trunkX = parentEffDepth * TREE_INDENT + 7;
    const targetLeftX = hasChildren ? effDepth * TREE_INDENT : effDepth * TREE_INDENT + 4;
    const elbowWidth = Math.max(6, targetLeftX - trunkX);
    const showGuide = hasTree && depth > 0;

    const start = safeNonNeg(span.startMs);
    const duration = safeNonNeg(span.durationMs);
    const rawLeft = (start / scaleTotal) * 100;
    const rawWidth = Math.max((duration / scaleTotal) * 100, 0.8);
    const left = Math.min(Math.max(rawLeft, 0), 99.2);
    const width = Math.min(rawWidth, 100 - left);
    const end = left + width;
    const labelInside = width > 14;
    const labelLeft = !labelInside && end > 84;
    const active = activeId === span.id;
    const isSlowest = slowestId === span.id;
    const meta = typeMeta[span.type];
    const tipId = `${idPrefix}-tip-${span.id}`;
    const childrenPanelId = depth <= MAX_VISUAL_DEPTH ? `${idPrefix}-sub-${span.id}` : undefined;
    const tipBelow = isFirstTopRow;
    const sharePct = displayTotal > 0 ? Math.round((duration / displayTotal) * 100) : 0;
    const descParts = [
      meta.label,
      formatMs(duration),
      span.tokens !== undefined ? `${fmtTokens(span.tokens)} tokens` : null,
      span.cost !== undefined && span.cost > 0 ? fmtCost(span.cost) : null,
      isSlowest ? L.slowestBadge : null,
      isCollapsed ? L.collapsedDesc(node.descendantCount, summaryDuration) : null,
    ].filter((x): x is string => Boolean(x));

    return (
      <div className="mui-tw-node" key={span.id}>
        {showGuide && !isLast && <i className="mui-tw-trunk" style={{ left: trunkX }} aria-hidden="true" />}
        <div className={`mui-tw-row-wrap ${active ? "is-elevated" : ""}`}>
          {showGuide && (
            <i
              className={`mui-tw-elbow ${isLast ? "is-last" : ""}`}
              style={{ left: trunkX, width: elbowWidth }}
              aria-hidden="true"
            />
          )}
          {hasTree && hasChildren && !isCollapsed && (
            <i className="mui-tw-stem" style={{ left: selfAxisX }} aria-hidden="true" />
          )}
          <div className={`mui-tw-row ${active ? "is-active" : ""}`}>
            <span
              className={`mui-tw-label ${hasTree ? "is-tree" : ""}`}
              style={hasTree && effDepth > 0 ? { paddingLeft: effDepth * TREE_INDENT } : undefined}
              title={span.label}
            >
              {hasTree ? (
                hasChildren ? (
                  <button
                    ref={(el) => {
                      if (el) toggleRefs.current.set(span.id, el);
                      else toggleRefs.current.delete(span.id);
                    }}
                    type="button"
                    className="mui-tw-toggle"
                    aria-expanded={!isCollapsed}
                    aria-controls={!isCollapsed ? childrenPanelId : undefined}
                    aria-label={
                      isCollapsed
                        ? L.toggleExpandAria(span.label, node.descendantCount)
                        : L.toggleCollapseAria(span.label, node.descendantCount)
                    }
                    onClick={() => toggleCollapse(span.id)}
                  >
                    <IconChevronDown size={12} className={`mui-tw-chev ${isCollapsed ? "closed" : ""}`} />
                  </button>
                ) : (
                  <span className="mui-tw-dot-slot" aria-hidden="true">
                    <i className="mui-tw-type-dot" style={{ background: meta.color }} />
                  </span>
                )
              ) : null}
              {(!hasTree || hasChildren) && (
                <i className="mui-tw-type-dot" style={{ background: meta.color }} aria-hidden="true" />
              )}
              <span className="mui-tw-label-text">{span.label}</span>
              {isSlowest && !isCollapsed && <span className="mui-tw-slow-tag">{L.slowTag}</span>}
              <AnimatePresence initial={false}>
                {hasChildren && isCollapsed && (
                  <motion.button
                    key="fold-pill"
                    type="button"
                    className="mui-tw-fold-pill"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                    }
                    aria-label={L.foldPillAria(span.label, node.descendantCount, summaryDuration)}
                    title={L.foldPillTitle(node.descendantCount, summaryDuration)}
                    onClick={() => toggleCollapse(span.id, true)}
                  >
                    {L.foldPillText(node.descendantCount, summaryDuration)}
                  </motion.button>
                )}
              </AnimatePresence>
            </span>

            <span
              className="mui-tw-track"
              onMouseEnter={() => {
                cancelHide();
                setActiveId(span.id);
              }}
              onMouseLeave={() => scheduleHide(span.id)}
            >
              <button
                type="button"
                className="mui-tw-hit"
                aria-label={L.barAria(span.label, descParts)}
                aria-describedby={active ? tipId : undefined}
                onFocus={() => {
                  cancelHide();
                  setActiveId(span.id);
                }}
                onBlur={() => scheduleHide(span.id)}
                onClick={() => {
                  cancelHide();
                  setActiveId(span.id);
                }}
              >
                <motion.span
                  className={`mui-tw-bar ${active ? "hovered" : ""} ${isSlowest ? "slowest" : ""}`}
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                    background: meta.color,
                    y: "-50%",
                    transformOrigin: "left center",
                  }}
                  initial={reduceMotion ? false : { scaleX: 0, opacity: 0.5 }}
                  animate={{ scaleX: 1, opacity: active ? 1 : 0.88 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : {
                          scaleX: { duration: 0.34, delay: Math.min(orderIndex, 12) * 0.032, ease: EASE_OUT },
                          opacity: { duration: muiMotion.duration.fast, ease: EASE_OUT },
                        }
                  }
                >
                  {labelInside && <span className="mui-tw-bar-label">{formatMs(duration)}</span>}
                </motion.span>
              </button>
              {!labelInside && (
                <span
                  className="mui-tw-out-label"
                  style={labelLeft ? { right: `calc(${100 - left}% + 6px)` } : { left: `calc(${end}% + 6px)` }}
                >
                  {formatMs(duration)}
                </span>
              )}
              <AnimatePresence>
                {active && (
                  <motion.span
                    key={span.id}
                    ref={tipRef}
                    id={tipId}
                    role="tooltip"
                    className={`mui-tw-tooltip ${tipBelow ? "below" : ""}`}
                    style={{
                      left: `${Math.min(Math.max(left + width / 2, 10), 90)}%`,
                    }}
                    initial={reduceMotion ? false : { opacity: 0, y: tipBelow ? -3 : 3, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: tipBelow ? -2 : 2, scale: 0.97 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                    }
                    onMouseEnter={cancelHide}
                    onMouseLeave={() => scheduleHide(span.id)}
                  >
                    <span className="mui-tw-tip-head">
                      <i className="mui-tw-type-dot" style={{ background: meta.color }} aria-hidden="true" />
                      <strong>{span.label}</strong>
                      {isSlowest && <em className="mui-tw-tip-badge">{L.slowestBadge}</em>}
                    </span>
                    <span className="mui-tw-tip-meta">
                      <span>{meta.label}</span>
                      <span>
                        {formatMs(duration)} ({sharePct}%)
                      </span>
                      {start > 0 && <span>@{formatMs(start)}</span>}
                    </span>
                    {(span.tokens !== undefined || span.cost !== undefined) && (
                      <span className="mui-tw-tip-meta">
                        {span.tokens !== undefined && <span>{fmtTokens(span.tokens)} tokens</span>}
                        {span.cost !== undefined && <span>{fmtCost(span.cost)}</span>}
                      </span>
                    )}
                    {hasChildren && isCollapsed && (
                      <span className="mui-tw-tip-meta">
                        <span>{L.tooltipCollapsedCount(node.descendantCount)}</span>
                        <span>{L.tooltipChildrenDuration(summaryDuration)}</span>
                      </span>
                    )}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </div>
        </div>

        {hasChildren && childrenPanelId && (
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                key="children"
                id={childrenPanelId}
                className="mui-tw-children"
                initial={reduceMotion ? false : { height: 0, opacity: 0, overflow: "hidden" }}
                animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0, overflow: "hidden" }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        height: { duration: muiMotion.duration.base, ease: EASE_OUT },
                        opacity: { duration: muiMotion.duration.fast, ease: EASE_OUT },
                      }
                }
              >
                {rowsUnder(node).map((child, ci, rows) => renderNode(child, ci === rows.length - 1, false))}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-tw ${hasTree ? "has-tree" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <ComponentStyles name="TraceWaterfall" css={css} />
        <div className="mui-tw-head">
          <span className="mui-tw-title">{L.title}</span>
          <span className="mui-tw-count" aria-label={L.spanCountAria(order.length)}>
            {order.length}
          </span>
          {slowestId && (
            <span className="mui-tw-slowest-chip" title={L.slowestChipTitle(formatMs(slowestDuration))}>
              <i className="mui-tw-slowest-dot" aria-hidden="true" />
              {L.slowestChip(formatMs(slowestDuration))}
            </span>
          )}
          <span className="mui-tw-head-meta">
            <span>{totalLabel ?? formatMs(displayTotal)}</span>
            {totalCost > 0 && <span className="mui-tw-head-cost">{fmtCost(totalCost)}</span>}
          </span>
        </div>

        <div className="mui-tw-body" ref={bodyRef}>
          {spans.length > 0 && (
            <>
              {/* 与数据行共享两列网格，确保刻度与虚线在任意宽度下零偏移对齐 */}
              <div className="mui-tw-grid" aria-hidden="true">
                <span />
                <span className="mui-tw-grid-track">
                  {marks.map((t) => (
                    <i key={t} style={{ left: `${(t / scaleTotal) * 100}%` }} />
                  ))}
                </span>
              </div>

              <div className="mui-tw-row mui-tw-axis" aria-hidden="true">
                <span className="mui-tw-axis-label">{L.axisSpanLabel}</span>
                <span className="mui-tw-track">
                  {marks.map((t) => {
                    const isLast = t / scaleTotal >= 0.96;
                    return (
                      <span
                        key={t}
                        className={`mui-tw-tick${isLast ? " is-end" : ""}`}
                        style={{ left: `${(t / scaleTotal) * 100}%` }}
                      >
                        {formatMs(t)}
                      </span>
                    );
                  })}
                </span>
              </div>
            </>
          )}

          {roots.map((rootNode, ri) => renderNode(rootNode, ri === roots.length - 1, ri === 0))}
          {spans.length === 0 && <div className="mui-tw-empty">{L.empty}</div>}
        </div>

        <div className="mui-tw-legend">
          {(Object.keys(typeMeta) as TraceSpanType[]).map((type) => (
            <span key={type} className="mui-tw-legend-item">
              <i className="mui-tw-type-dot" style={{ background: typeMeta[type].color }} aria-hidden="true" />
              <span>{typeMeta[type].label}</span>
              <span className="mui-tw-legend-count">{typeCounts[type]}</span>
            </span>
          ))}
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-tw,.mui-tw *{box-sizing:border-box}
.mui-tw{--mui-tw-col:156px;--mui-tw-line:var(--mui-border-strong);border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-tw.has-tree{--mui-tw-col:232px}
.mui-tw-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-tw-title{font-weight:var(--mui-weight-medium);font-size:14px}
.mui-tw-count{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums}
.mui-tw-slowest-chip{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:99px;background:var(--mui-amber-soft);color:var(--mui-amber);font-size:11px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-slowest-dot{width:5px;height:5px;border-radius:50%;background:var(--mui-amber)}
.mui-tw-head-meta{margin-left:auto;display:inline-flex;align-items:center;gap:10px;color:var(--mui-muted);font-size:12.5px;font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-head-cost{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-tw-body{position:relative;padding:8px 16px 12px}
.mui-tw-grid{position:absolute;top:26px;bottom:10px;left:0;right:0;padding:0 16px;display:grid;grid-template-columns:var(--mui-tw-col) 1fr;column-gap:12px;pointer-events:none}
.mui-tw-grid-track{position:relative}
.mui-tw-grid-track i{position:absolute;top:0;bottom:0;border-left:1px dashed var(--mui-border)}
.mui-tw-node{position:relative}
.mui-tw-row-wrap{position:relative}
.mui-tw-row-wrap.is-elevated{z-index:15}
.mui-tw-trunk{position:absolute;top:0;bottom:0;width:1px;background:var(--mui-tw-line);pointer-events:none;z-index:2}
.mui-tw-stem{position:absolute;top:23px;bottom:0;width:1px;background:var(--mui-tw-line);pointer-events:none;z-index:2}
.mui-tw-elbow{position:absolute;top:9.5px;height:6px;border-left:1px solid var(--mui-tw-line);border-bottom:1px solid var(--mui-tw-line);border-bottom-left-radius:6px;pointer-events:none;z-index:2}
.mui-tw-elbow.is-last{top:0;height:15.5px}
.mui-tw-row{position:relative;display:grid;grid-template-columns:var(--mui-tw-col) 1fr;column-gap:12px;align-items:center;height:30px;padding:0 4px;margin:0 -4px;border-radius:8px;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tw-row.is-active{background:var(--mui-surface)}
.mui-tw-axis .mui-tw-track{container:mui-tw-axis / inline-size}
.mui-tw-axis{height:22px;margin-bottom:2px}
.mui-tw-axis:hover,.mui-tw-axis.is-active{background:none}
.mui-tw-axis-label{font-size:10.5px;font-weight:var(--mui-weight-medium);letter-spacing:.05em;color:var(--mui-faint)}
.mui-tw-track{position:relative;height:100%;min-height:24px}
.mui-tw-tick{position:absolute;top:2px;font-size:11px;color:var(--mui-faint);font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-tick:not(:first-child){transform:translateX(-50%)}
.mui-tw-tick.is-end{transform:translateX(-100%)}
@container mui-tw-axis (max-width:230px){
  .mui-tw-tick:not(:first-child,:last-child){display:none}
  .mui-tw-tick:last-child:not(:first-child){transform:translateX(-100%)}
}
.mui-tw-label{position:relative;z-index:3;display:flex;align-items:center;gap:7px;min-width:0}
.mui-tw-label.is-tree{gap:5px}
.mui-tw-toggle{position:relative;flex:none;display:inline-grid;place-items:center;width:15px;height:15px;padding:0;border:0;border-radius:4px;background:none;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tw-toggle::before{content:"";position:absolute;inset:-5px}
.mui-tw-toggle:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-tw-toggle:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-tw-chev{transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-tw-chev.closed{transform:rotate(-90deg)}
.mui-tw-dot-slot{flex:none;display:inline-grid;place-items:center end;width:11px;height:15px}
.mui-tw-type-dot{flex:none;width:7px;height:7px;border-radius:50%}
.mui-tw-label-text{min-width:0;flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted);transition:color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tw-row.is-active .mui-tw-label-text{color:var(--mui-text)}
.mui-tw-slow-tag{flex:none;padding:0 4px;border-radius:4px;background:var(--mui-amber-soft);color:var(--mui-amber);font-size:10px;font-weight:var(--mui-weight-medium);line-height:15px}
.mui-tw-fold-pill{flex:none;display:inline-flex;align-items:center;height:18px;padding:0 6px;border:1px solid var(--mui-border);border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);cursor:pointer;font-family:var(--mui-mono);font-size:10.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums;white-space:nowrap;transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tw-fold-pill:hover{background:var(--mui-panel);border-color:var(--mui-border-strong);color:var(--mui-text)}
.mui-tw-fold-pill:active{transform:scale(.96)}
.mui-tw-fold-pill:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-tw-hit{position:absolute;inset:0;padding:0;border:0;border-radius:5px;background:none;font:inherit;cursor:pointer}
.mui-tw-bar{position:absolute;top:50%;height:18px;min-width:4px;padding:0;border:0;border-radius:5px;cursor:pointer;font:inherit;transition:box-shadow var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tw-bar.slowest{box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.mui-tw-bar.hovered{box-shadow:0 0 0 2px var(--mui-panel),0 0 0 3.5px var(--mui-border-strong)}
.mui-tw-hit:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px;z-index:2}
.mui-tw-bar-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--mui-primary-text);font-size:11px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.mui-tw-out-label{position:absolute;top:50%;transform:translateY(-50%);font-size:11.5px;color:var(--mui-muted);font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.mui-tw-tooltip{position:absolute;bottom:calc(100% + 6px);transform:translateX(-50%);z-index:20;display:flex;flex-direction:column;gap:3px;min-width:156px;max-width:min(280px,calc(100vw - 48px));padding:8px 10px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:12px;line-height:1.4;white-space:nowrap}
:is(.dark,[data-theme="dark"]) .mui-tw-tooltip{background:#262626;color:#f5f5f5;border-color:#404040}
.mui-tw-tooltip::after{content:"";position:absolute;left:0;right:0;top:100%;height:8px}
.mui-tw-tooltip.below{bottom:auto;top:calc(100% + 6px)}
.mui-tw-tooltip.below::after{top:auto;bottom:100%}
.mui-tw-tip-head{display:flex;align-items:center;gap:6px;min-width:0}
.mui-tw-tip-head strong{font-weight:var(--mui-weight-medium);overflow:hidden;text-overflow:ellipsis}
.mui-tw-tip-badge{font-style:normal;flex:none;padding:0 5px;border-radius:4px;background:rgba(245,158,11,.22);color:#fbbf24;font-size:10px;font-weight:var(--mui-weight-medium);line-height:15px}
.mui-tw-tip-meta{display:flex;align-items:center;gap:8px;opacity:.82;font-family:var(--mui-mono);font-size:11px;font-variant-numeric:tabular-nums}
.mui-tw-empty{padding:20px 0;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-tw-legend{display:flex;align-items:center;flex-wrap:wrap;gap:14px;padding:10px 16px;border-top:1px solid var(--mui-border)}
.mui-tw-legend-item{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mui-muted)}
.mui-tw-legend-count{font-family:var(--mui-mono);font-size:11px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
@media (max-width:560px){
  .mui-tw{--mui-tw-col:96px}
  .mui-tw.has-tree{--mui-tw-col:148px}
  .mui-tw-row,.mui-tw-grid{column-gap:8px}
  .mui-tw-slowest-chip{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-tw-row,.mui-tw-label-text,.mui-tw-bar,.mui-tw-toggle,.mui-tw-chev,.mui-tw-fold-pill{transition:none}
  .mui-tw-fold-pill:active{transform:none}
}
`;

export interface RunSpan {
  id: string;
  name: string;
  kind: TraceSpanType | "subagent";
  status: "running" | "done" | "failed";
  start: number;
  end?: number;
  detail?: string;
  icon?: ReactNode;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: RunSpan[];
}
export interface TraceRunProps {
  root: RunSpan;
  now?: number;
  startedAt?: number;
  minRange?: number;
  markSlowest?: boolean;
  locale?: "zh" | "en";
  formatCost?: (n: number) => string;
  title?: string;
  className?: string;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  openId?: string | null;
  defaultOpenId?: string | null;
  /** Informational previews can open without moving keyboard focus. */
  passivePreview?: boolean;
  onOpenChange?: (id: string | null, span?: RunSpan) => void;
}
export type TraceWaterfallProps = TraceRunProps | FlatTraceProps;
export function TraceWaterfall(props: TraceWaterfallProps) {
  return "root" in props ? <TraceRun {...props} /> : <FlatTrace {...props} />;
}

function elapsed(ms: number) {
  if (ms < 1000) return Math.max(0, Math.round(ms)) + "ms";
  if (ms < 10000) return (ms / 1000).toFixed(1) + "s";
  const secs = Math.round(ms / 1000);
  return secs < 60 ? secs + "s" : Math.floor(secs / 60) + "m " + String(secs % 60).padStart(2, "0") + "s";
}
function toolMark(span: RunSpan) {
  const detail = span.detail?.toLowerCase();
  if (span.kind !== "tool") return "star";
  if (detail && ["github", "notion", "figma", "slack", "stripe", "hubspot"].includes(detail)) return detail;
  if (detail === "postgres") return "database";
  if (detail?.startsWith("#") || span.id === "retry") return "github";
  return span.id === "g2" ? "globe" : "search";
}
// Move every tick, bar and label on the same scale, even when a second
// range change interrupts the current zoom.
function useTraceRange(target: number, reduced: boolean) {
  const [range, setRange] = useState(target);
  const displayed = useRef(target);
  useLayoutEffect(() => {
    const from = displayed.current;
    if (target === from) return;
    if (reduced || target < from) {
      displayed.current = target;
      setRange(target);
      return;
    }
    const start = performance.now();
    let frame: number;
    function zoom(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 720));
      const progress = t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
      displayed.current = from + (target - from) * progress;
      setRange(displayed.current);
      if (t < 1) frame = requestAnimationFrame(zoom);
    }
    frame = requestAnimationFrame(zoom);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);
  return range;
}

function TraceRun(p: TraceRunProps) {
  const zh = p.locale === "zh",
    t = (en: string, cn: string) => (zh ? cn : en);
  const [fold, setFold] = useChoice(p.collapsed, p.defaultCollapsed ?? [], p.onCollapsedChange);
  const [open, setOpen] = useChoice(p.openId, p.defaultOpenId ?? null);
  const [target, focus] = useState(p.root.id);
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const reduced = useHydratedReducedMotion();
  const live = p.root.status === "running";
  const clock = useAgentTime(p.now, live, reduced ? 1000 : 80);
  const epoch = useRef<number | null>(null);
  useEffect(() => {
    epoch.current = Date.now();
  }, [p.root.id]);
  const now = p.now ?? Math.max(0, clock - (p.startedAt ?? epoch.current ?? clock));
  const money = p.formatCost ?? ((cost: number) => cost === 0 ? "$0" : "$" + (cost + Number.EPSILON).toFixed(cost < 0.01 ? 3 : 2));
  type Row = {
    span: RunSpan;
    depth: number;
    parent?: string;
    duration: number;
    cost: number;
    input: number;
    output: number;
    last: number;
  };
  const all: Row[] = [],
    visible: Row[] = [],
    seen = new Set<string>();
  let slow: Row | undefined,
    latest = 0,
    llm = 0,
    tools = 0,
    errors = 0;
  function visit(span: RunSpan, depth: number, show: boolean, parent?: string): Row | undefined {
    if (seen.has(span.id)) return;
    seen.add(span.id);
    const end = span.end ?? (span.status === "running" ? now : span.start);
    latest = Math.max(latest, end, span.start);
    const row: Row = {
      span,
      depth,
      parent,
      duration: Math.max(0, end - span.start),
      cost: safeNonNeg(span.cost),
      input: safeNonNeg(span.tokensIn),
      output: safeNonNeg(span.tokensOut),
      last: all.length,
    };
    all.push(row);
    if (show) visible.push(row);
    if (span.kind === "llm") llm++;
    if (span.kind === "tool") tools++;
    if (span.status === "failed") errors++;
    if (
      (span.kind === "llm" || span.kind === "tool") &&
      span.status !== "running" &&
      (!slow || row.duration > slow.duration)
    )
      slow = row;
    for (const child of span.children ?? []) {
      const sub = visit(child, depth + 1, show && !fold.includes(span.id), span.id);
      if (sub) {
        row.input += sub.input;
        row.output += sub.output;
        row.cost += sub.cost;
      }
    }
    row.last = all.length;
    return row;
  }
  const total = visit(p.root, 0, true)!;
  const completedCalls = all.filter(({ span }) => span.status !== "running" && (span.kind === "llm" || span.kind === "tool")).length;
  const range = Math.max(1, p.minRange ?? 10000, latest * 1.2);
  const [targetRange, step] = [
    [1000, 200],
    [2500, 500],
    [5000, 1000],
    [10000, 2000],
    [15000, 3000],
    [20000, 5000],
    [30000, 10000],
    [45000, 10000],
    [60000, 15000],
    [90000, 20000],
    [120000, 30000],
    [180000, 60000],
    [300000, 60000],
    [600000, 120000],
  ].find(([d]) => d >= range) ?? [Math.ceil(range / 300000) * 300000, Math.ceil(range / 1200000) * 60000];
  const duration = useTraceRange(targetRange, reduced);
  const pct = (n: number) => Math.max(0, (n / duration) * 100) + "%";
  const selected = visible.find((r) => r.span.id === open);
  const focused = visible.some((r) => r.span.id === target) ? target : p.root.id;
  function select(span?: RunSpan) {
    const next = span?.id ?? null;
    setOpen(next);
    p.onOpenChange?.(next, span);
  }
  function toggle(row: Row) {
    const key = row.span.id;
    if (!row.span.children?.length) return;
    if (!fold.includes(key) && selected && all.slice(all.indexOf(row) + 1, row.last).includes(selected)) select();
    setFold(fold.includes(key) ? fold.filter((v) => v !== key) : [...fold, key]);
  }
  const label = { done: t("Done", "完成"), running: t("Running", "运行中"), failed: t("Failed", "失败") };
  const title = p.title ?? t("Trace", "执行追踪");
  const times = Array.from({ length: Math.ceil(targetRange / step) }, (_, i) => i * step);
  const status = p.root.status;
  return (
    <div className={"mui-anim mu-live mu-paper rt-trace " + (p.className ?? "")}>
      <AgentStyles />
      <ComponentStyles name="TraceRun" css={runCss} />
      <header className="mu-header">
        <Mark name="star" size={14} />
        <strong>{title}</strong>
        <span className="mu-elide mu-small">{p.root.input || p.root.name}</span>
        <span role="status" className="mu-space mu-pill" data-status={status}>
          {live ? t("Live", "实时") : label[status]}
        </span>
      </header>
      <Stats
        values={[
          [t("Duration", "总耗时"), elapsed(latest)],
          [t("Cost", "费用"), money(total.cost)],
          [t("Tokens", "词元"), fmtTokens(total.input + total.output)],
          [t("LLM calls", "模型调用"), llm],
          [t("Tool calls", "工具调用"), tools],
          [t("Errors", "错误"), <span className={errors ? "mu-danger" : ""}>{errors}</span>],
        ]}
      />
      <div className="rt-chart">
        <div className="rt-axis" aria-hidden>
          <div className="mu-caption">{t("Span", "调用")}</div>
          <div className="rt-grid">
            {times.map((n) => (
              <span key={n} style={{ left: pct(n) }}>
                {n === 0 ? "0s" : n % 60000 === 0 ? n / 60000 + "m" : n < 60000 ? n / 1000 + "s" : elapsed(n)}
              </span>
            ))}
            {live && <i style={{ left: pct(now) }} />}
          </div>
        </div>
        <div role="tree" aria-label={title}>
          <AnimatePresence initial={!reduced}>
            {visible.map((row, i) => {
              const { span, depth, parent } = row,
                branch = !!span.children?.length,
                closed = fold.includes(span.id),
                active = span.status === "running";
              const tag = slow === row && completedCalls >= 2 && p.markSlowest !== false;
              const text = elapsed(row.duration) + (row.cost ? " · " + money(row.cost) : "");
              return (
                <motion.div
                  role="treeitem"
                  aria-description={[span.kind, label[span.status]].join(", ")}
                  aria-level={depth + 1}
                  aria-expanded={branch ? !closed : undefined}
                  aria-selected={open === span.id}
                  key={span.id}
                  className="rt-row"
                  style={{ animationDelay: i === 0 ? "60ms" : "0ms" }}
                  data-kind={span.kind}
                  data-status={span.status}
                  ref={(el) => {
                    if (el) nodes.current.set(span.id, el);
                    else nodes.current.delete(span.id);
                  }}
                  initial={false}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.36, opacity: {duration: reduced ? 0 : 0.26}, ease: [0.32, 0.72, 0.24, 1] }}
                  tabIndex={focused === span.id ? 0 : -1}
                  onFocus={() => focus(span.id)}
                  onClick={(e) => {
                    e.currentTarget.focus({ preventScroll: true });
                    select(open === span.id ? undefined : span);
                  }}
                  onKeyDown={(e) => {
                    let next: string | undefined;
                    switch (e.key) {
                      case "ArrowDown":
                        next = visible[i + 1]?.span.id;
                        break;
                      case "ArrowUp":
                        next = visible[i - 1]?.span.id;
                        break;
                      case "Home":
                        next = p.root.id;
                        break;
                      case "End":
                        next = visible.at(-1)?.span.id;
                        break;
                      case "ArrowLeft":
                        if (branch && !closed) toggle(row);
                        else next = parent;
                        break;
                      case "ArrowRight":
                        if (branch && closed) toggle(row);
                        else if (branch) next = visible[i + 1]?.span.id;
                        break;
                      case " ":
                      case "Enter":
                        select(open === span.id ? undefined : span);
                        break;
                      case "Escape":
                        select();
                        break;
                      default:
                        return;
                    }
                    e.preventDefault();
                    if (next) nodes.current.get(next)?.focus();
                  }}
                >
                  <div className="rt-name" style={{ paddingLeft: 10 + Math.min(depth, 6) * 14 }}>
                    <span
                      className="rt-chevron"
                      aria-hidden
                      onClick={(e) => {
                        if (branch) {
                          e.stopPropagation();
                          toggle(row);
                        }
                      }}
                    >
                      {branch && <Mark name="chevron-down" size={12} />}
                    </span>
                    <span className="mu-icon">
                      {span.icon ?? <Mark name={span.model ?? toolMark(span)} size={12} />}
                    </span>
                    <span className="mu-elide">{span.name}</span>
                    <span className="mu-small mu-elide">{span.detail || span.model}</span>
                    {closed && branch ? (
                      <span className="rt-folded">+{row.last - all.indexOf(row) - 1}</span>
                    ) : span.status === "failed" ? (
                      <span className="mu-danger">
                        <Mark name="triangle-alert" size={12} />
                      </span>
                    ) : active && !branch ? (
                      <i aria-hidden className="mu-spin rt-spin">
                        <Mark name="spinner" size={12} />
                      </i>
                    ) : null}
                    <small>{elapsed(row.duration)}</small>
                  </div>
                  <div className="rt-track">
                    <div
                      className="rt-band"
                      data-kind={span.status === "failed" ? "failed" : span.kind}
                      data-running={active}
                      style={{
                        left: pct(span.start),
                        width: pct(row.duration),
                        animationDelay: i === 0 ? "120ms" : "60ms",
                      }}
                    />
                    {closed &&
                      all.slice(all.indexOf(row) + 1, row.last).map(({ span: s }) => (
                        <i
                          aria-hidden
                          className="rt-mark"
                          key={s.id}
                          data-kind={s.status === "failed" ? "failed" : s.kind}
                          style={{ left: pct(s.start), width: pct((s.end ?? now) - s.start) }}
                        />
                      ))}
                    <span
                      className="rt-time"
                      style={
                        !active && span.start + row.duration > duration * (row.cost ? 0.84 : 0.92)
                          ? { right: 4 }
                          : { left: "calc(" + pct(span.start + row.duration) + " + 6px)" }
                      }
                    >
                      {text}
                      {tag && <em>{t("Slowest", "最慢")}</em>}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
      {selected && (
        <Inspector
          key={selected.span.id}
          passive={p.passivePreview}
          label={selected.span.name}
          closeLabel={t("Close", "关闭")}
          anchor={() => nodes.current.get(selected.span.id) ?? null}
          close={() => select()}
        >
          <div className="mu-head">
            <span className="mu-icon">
              {selected.span.icon ?? <Mark name={selected.span.model ?? toolMark(selected.span)} />}
            </span>
            <div>
              <strong>{selected.span.name}</strong>
              <span className="mu-small">
                {selected.span.kind === "llm"
                  ? t("LLM call", "模型调用")
                  : selected.span.kind === "tool"
                    ? t("Tool call", "工具调用")
                    : selected.span.kind === "subagent"
                      ? t("Sub-agent", "子智能体")
                      : t("Agent run", "智能体执行")}
                {selected.span.detail && " · " + selected.span.detail}
              </span>
            </div>
            <span className="mu-space mu-pill" data-status={selected.span.status}>
              {label[selected.span.status]}
            </span>
          </div>
          <Stats
            values={[
              [t("Duration", "耗时"), elapsed(selected.duration)],
              [t("Started", "开始"), "+" + elapsed(selected.span.start)],
              ...(selected.cost ? [[t("Cost", "费用"), money(selected.cost)] as [string, string]] : []),
              ...(selected.input || selected.output
                ? ([
                    [t("Tokens in", "输入量"), fmtTokens(selected.input)],
                    [t("Tokens out", "输出量"), fmtTokens(selected.output)],
                  ] as [string, string][])
                : []),
              ...(selected.last - all.indexOf(selected) > 1
                ? [[t("Spans", "调用数"), selected.last - all.indexOf(selected) - 1] as [string, number]]
                : []),
            ]}
          />
          {selected.span.error && (
            <div className="mu-copy mu-danger rt-error">
              <Mark name="triangle-alert" size={12} />
              {selected.span.error}
            </div>
          )}
          {(["input", "output"] as const).map(
            (key, i) =>
              selected.span[key] && (
                <div key={key} className="mu-copy">
                  <div className="mu-caption">{zh ? ["输入", "输出"][i] : key}</div>
                  <pre>{selected.span[key]}</pre>
                </div>
              ),
          )}
        </Inspector>
      )}
    </div>
  );
}
const runCss = `
.rt-trace{--label:min(256px,38%)}
.rt-trace:has(.mu-header [data-status=running])>.mu-stats>div:nth-child(-n+3) .mu-value{background:var(--amount-shine);background-size:300% 100%;background-clip:text;color:transparent;animation:muShine 1.1s linear infinite}
.rt-trace .mu-head>div{line-height:16px}
.rt-trace .mu-head strong{line-height:18px}
.rt-error{display:flex;gap:8px;padding:8px 10px;border-radius:7px;background:var(--mui-red-soft)}
.rt-error svg{margin-top:2px}
.rt-chart{position:relative;padding-bottom:18px;font-size:13px}
.rt-axis{height:30px;border-bottom:1px solid var(--line);padding:7px 16px;margin-bottom:4px}
.rt-grid{overflow:hidden;position:absolute;inset:0 16px 0 var(--label);pointer-events:none}
.rt-grid span,.rt-grid>i{position:absolute;inset-block:0;background:var(--rt-tick,var(--soft));width:.5px;color:var(--sub);font-size:12px;white-space:nowrap;text-indent:6px;padding-top:5px;animation:muFade .42s ease both}
.rt-grid span:first-child{background:var(--rt-zero,var(--line))}
.rt-grid>i{width:1px;background:var(--rt-now,#2781ff80);transition:none}
.rt-grid>i:before{content:"";position:absolute;top:28px;left:-2px;background:#2684ff;box-shadow:0 0 0 2px var(--mui-panel);width:5px;height:5px;border-radius:50%}
.rt-row{animation:rtEnter .42s var(--mu-ease) backwards;display:grid;grid-template-columns:var(--label) minmax(0,1fr);align-items:center;cursor:pointer;position:relative;overflow:hidden;transition:background-color .16s}
.rt-row:hover{background:color-mix(in srgb,var(--mui-text) 2%,transparent)}
.rt-row[aria-selected=true]{background:var(--rt-selection,#3487ff10)}
.rt-trace .rt-row:focus-visible{outline-offset:-2px;border-radius:6px}
.rt-chevron svg{transition:transform .2s var(--mu-ease)}
.rt-row[aria-expanded=false] .rt-chevron svg{transform:rotate(-90deg)}
.rt-name{height:30px;display:flex;gap:6px;align-items:center;padding-right:14px;min-width:0}
.rt-name>.mu-small{flex:1 4 auto;position:relative;top:.5px}
.rt-name .mu-icon+.mu-elide{flex:0 1 auto}
.rt-name .mu-icon+.mu-elide:not(:last-child){min-width:0;flex-shrink:0;max-width:78%}
.rt-name>.mu-danger,.rt-name>.rt-spin{margin-right:2px}.rt-name>.mu-danger{display:grid;place-items:center;flex:none}

.rt-row:is([data-kind=agent],[data-kind=subagent]) .mu-icon+.mu-elide{font-weight:var(--mui-weight-medium);color:var(--mu-black)}
.rt-name small{display:none}
.rt-folded{font-size:11px;line-height:18px;padding:0 5px;border-radius:4px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);background:var(--line)}
.rt-spin,.rt-folded{animation:rtPop .26s var(--mu-ease)}
.rt-name .mu-icon{width:20px;height:20px;margin-right:2px;border-radius:5px}
.rt-chevron{flex:none;display:grid;place-items:center;width:16px;height:100%;margin-right:-2px;color:var(--sub)}
.rt-track{overflow:hidden;white-space:nowrap;position:relative;margin-right:16px;height:30px}
.rt-band{position:absolute;top:8px;height:14px;min-width:3px;border-radius:4px;--ink:color-mix(in srgb,var(--mui-text) 48%,transparent);background:color-mix(in srgb,var(--ink) 10%,transparent);box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--ink) 28%,transparent);overflow:hidden;transition:background-color .24s,box-shadow .16s;animation:rtDraw .56s var(--mu-ease) backwards}
.rt-band[data-kind=llm],.rt-mark[data-kind=llm]{--ink:#a651f0}
.rt-band[data-kind=tool],.rt-mark[data-kind=tool]{--ink:#14b3f0}
.rt-band[data-kind=failed],.rt-mark[data-kind=failed]{--ink:#f04438}
.rt-band[data-kind=failed]{background:var(--mui-red-soft);box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--ink) 34%,transparent)}
.rt-row[aria-expanded=false] .rt-band{opacity:.75}
.rt-mark[data-kind=llm]{background:color-mix(in srgb,var(--ink) 72%,transparent)}
.rt-trace .rt-row:is(:hover,[aria-selected=true]) .rt-band{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 62%,transparent)}
.rt-row[data-status=failed] .rt-time{color:var(--mui-red)}
.rt-band[data-running=true]:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#ffffffb0,transparent) no-repeat 0 0/60px 100%;animation:muFlow 1.5s linear infinite}
.rt-band[data-running=true]:before{content:"";position:absolute;inset:0;box-shadow:inset -12px 0 12px -8px color-mix(in srgb,var(--ink) 22%,transparent);animation:muGlow 1.1s ease-in-out alternate infinite}
.rt-mark{height:5px;top:12.5px;position:absolute;--ink:var(--mui-muted);background:color-mix(in srgb,var(--ink) 62%,transparent);opacity:.9;border-radius:1.5px}
.rt-time{position:absolute;top:6px;line-height:16px;padding:1px 4px;margin-left:-4px;font-variant-numeric:tabular-nums;color:var(--mui-muted);font-size:12px;background:var(--mui-panel);border-radius:4px;transition:color .14s}
.rt-time em{display:inline-block;vertical-align:1px;font-weight:var(--mui-weight-medium);letter-spacing:.04em;text-transform:uppercase;color:var(--mui-amber);background:var(--mui-amber-soft);padding:0 5px;line-height:16px;margin-left:6px;border-radius:4px;font-size:10px;font-style:normal}
.rt-grid,.rt-time{font-variant-numeric:tabular-nums}
.rt-chart .rt-grid span{line-height:16px;padding-top:7px}.rt-grid>i{animation:none}.rt-folded{font-variant-numeric:tabular-nums}
.rt-name>.mu-elide:nth-child(3){color:var(--mui-text)}
.rt-row[data-status=running]:not([aria-expanded]) .rt-name>.mu-elide:nth-child(3){color:var(--mui-text);font-weight:var(--mui-weight-regular)}
.rt-row[data-status=running] .rt-time{background:var(--amount-shine) 0 0/300% 100%;background-clip:text;color:transparent;animation:muShine 1.1s linear infinite}
.rt-trace .mu-inspector .mu-stats{column-gap:8px}
.rt-row .rt-band[data-kind=tool]{background:color-mix(in srgb,var(--ink) 8.5%,transparent)}
.rt-row .rt-band:is([data-kind=agent],[data-kind=subagent]){background:var(--rt-tick,color-mix(in srgb,var(--mui-text) 5%,transparent));box-shadow:inset 0 0 0 .5px var(--rt-zero,color-mix(in srgb,var(--mui-text) 11.4%,transparent))}
.rt-row[data-kind=llm] .rt-band{box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--ink) 30%,transparent)}
@keyframes rtEnter{from{height:0;opacity:0;transform:translateY(-4px)}to{height:30px;opacity:1;transform:none}}
@keyframes rtDraw{from{clip-path:inset(0 100% 0 0 round 4px)}to{clip-path:inset(0 round 4px)}}
@keyframes rtPop{from{opacity:0;transform:scale(.9)}}
@container(max-width:560px){
.rt-axis .mu-caption,.rt-time,.rt-spin,.rt-name>.mu-small{display:none}
.rt-chart .rt-grid{height:30px}
.rt-chart .rt-grid>i:before{display:none}
.rt-track .rt-mark{top:3px;height:4px}
.rt-name .rt-folded{margin-left:auto}
.rt-name .rt-folded+small{margin-left:2px}
.rt-grid{left:10px;right:10px}
.rt-row{display:block}
.rt-name .mu-icon+.mu-elide:not(:last-child){min-width:0;flex-shrink:1}
.rt-name small{display:block;margin-left:auto;color:var(--sub);white-space:nowrap;font-size:11px}
.rt-track{margin:0 10px;height:16px}.rt-band{height:10px;top:0}
}
`;
