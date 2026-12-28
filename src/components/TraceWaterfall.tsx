// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, formatMs } from "./shared";

export type TraceSpanType = "llm" | "tool" | "agent";
export interface TraceSpan {
  id: string;
  label: string;
  type: TraceSpanType;
  startMs: number;
  durationMs: number;
  tokens?: number;
  cost?: number;
}
export interface TraceWaterfallProps {
  spans: TraceSpan[];
  /** 头栏总耗时文案，缺省按 spans 计算 */
  totalLabel?: string;
}

const TYPE_META: Record<TraceSpanType, { label: string; color: string }> = {
  llm: { label: "LLM", color: "var(--mui-purple)" },
  tool: { label: "Tool", color: "var(--mui-blue)" },
  agent: { label: "Agent", color: "var(--mui-green)" },
};

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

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

export function TraceWaterfall({ spans, totalLabel }: TraceWaterfallProps) {
  const reduceMotion = useReducedMotion();
  const idPrefix = useId();
  const [activeId, setActiveId] = useState<string | null>(null);

  const bodyRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { displayTotal, scaleTotal, totalCost, marks, slowestId, slowestDuration, typeCounts } = useMemo(() => {
    let maxEnd = 0;
    let costSum = 0;
    let maxDur = 0;
    let maxId: string | null = null;
    const counts: Record<TraceSpanType, number> = { llm: 0, tool: 0, agent: 0 };

    for (const s of spans) {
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
      slowestId: spans.length > 1 && maxDur > 0 ? maxId : null,
      slowestDuration: maxDur,
      typeCounts: counts,
    };
  }, [spans]);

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

  const enterTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: EASE_OUT };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-tw"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <style>{muiTokens + css}</style>
        <div className="mui-tw-head">
          <span className="mui-tw-title">Trace</span>
          <span className="mui-tw-count" aria-label={`${spans.length} 个 span`}>{spans.length}</span>
          {slowestId && (
            <span className="mui-tw-slowest-chip" title={`最慢耗时 ${formatMs(slowestDuration)}`}>
              <i className="mui-tw-slowest-dot" aria-hidden="true" />
              最慢 {formatMs(slowestDuration)}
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
                <span className="mui-tw-axis-label">SPAN</span>
                <span className="mui-tw-track">
                  {marks.map((t, ti) => {
                    const isFirst = ti === 0;
                    const isLast = (t / scaleTotal) >= 0.96;
                    return (
                      <span
                        key={t}
                        className="mui-tw-tick"
                        style={{
                          left: `${(t / scaleTotal) * 100}%`,
                          transform: isFirst ? "none" : isLast ? "translateX(-100%)" : "translateX(-50%)",
                        }}
                      >
                        {formatMs(t)}
                      </span>
                    );
                  })}
                </span>
              </div>
            </>
          )}

          {spans.map((span, i) => {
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
            const meta = TYPE_META[span.type];
            const tipId = `${idPrefix}-tip-${span.id}`;
            const tipBelow = i === 0;
            const sharePct = displayTotal > 0 ? Math.round((duration / displayTotal) * 100) : 0;
            const descParts = [
              meta.label,
              formatMs(duration),
              span.tokens !== undefined ? `${fmtTokens(span.tokens)} tokens` : null,
              span.cost !== undefined && span.cost > 0 ? fmtCost(span.cost) : null,
              isSlowest ? "最慢" : null,
            ].filter(Boolean);

            return (
              <div className={`mui-tw-row ${active ? "is-active" : ""}`} key={span.id}>
                <span className="mui-tw-label" title={span.label}>
                  <i className="mui-tw-type-dot" style={{ background: meta.color }} aria-hidden="true" />
                  <span className="mui-tw-label-text">{span.label}</span>
                  {isSlowest && <span className="mui-tw-slow-tag">慢</span>}
                </span>
                <span
                  className="mui-tw-track"
                  onMouseEnter={() => { cancelHide(); setActiveId(span.id); }}
                  onMouseLeave={() => scheduleHide(span.id)}
                >
                  <motion.button
                    type="button"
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
                            scaleX: { duration: 0.34, delay: Math.min(i, 12) * 0.032, ease: EASE_OUT },
                            opacity: { duration: 0.14, ease: EASE_OUT },
                          }
                    }
                    aria-label={`${span.label}，${descParts.join("，")}`}
                    aria-describedby={active ? tipId : undefined}
                    onFocus={() => { cancelHide(); setActiveId(span.id); }}
                    onBlur={() => scheduleHide(span.id)}
                  >
                    {labelInside && <span className="mui-tw-bar-label">{formatMs(duration)}</span>}
                  </motion.button>
                  {!labelInside && (
                    <span
                      className="mui-tw-out-label"
                      style={labelLeft
                        ? { right: `calc(${100 - left}% + 6px)` }
                        : { left: `calc(${end}% + 6px)` }}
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
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                        onMouseEnter={cancelHide}
                        onMouseLeave={() => scheduleHide(span.id)}
                      >
                        <span className="mui-tw-tip-head">
                          <i className="mui-tw-type-dot" style={{ background: meta.color }} aria-hidden="true" />
                          <strong>{span.label}</strong>
                          {isSlowest && <em className="mui-tw-tip-badge">最慢</em>}
                        </span>
                        <span className="mui-tw-tip-meta">
                          <span>{meta.label}</span>
                          <span>{formatMs(duration)} ({sharePct}%)</span>
                          {start > 0 && <span>@{formatMs(start)}</span>}
                        </span>
                        {(span.tokens !== undefined || span.cost !== undefined) && (
                          <span className="mui-tw-tip-meta">
                            {span.tokens !== undefined && <span>{fmtTokens(span.tokens)} tokens</span>}
                            {span.cost !== undefined && <span>{fmtCost(span.cost)}</span>}
                          </span>
                        )}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </div>
            );
          })}
          {spans.length === 0 && <div className="mui-tw-empty">暂无 span</div>}
        </div>

        <div className="mui-tw-legend">
          {(Object.keys(TYPE_META) as TraceSpanType[]).map((type) => (
            <span key={type} className="mui-tw-legend-item">
              <i className="mui-tw-type-dot" style={{ background: TYPE_META[type].color }} aria-hidden="true" />
              <span>{TYPE_META[type].label}</span>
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
.mui-tw{--mui-tw-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
[data-theme="dark"] .mui-tw{--mui-tw-amber-text:var(--mui-amber)}
.mui-tw-head{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-tw-title{font-weight:600;font-size:14px}
.mui-tw-count{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-tw-slowest-chip{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:99px;background:var(--mui-amber-soft);color:var(--mui-tw-amber-text);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-slowest-dot{width:5px;height:5px;border-radius:50%;background:var(--mui-amber)}
.mui-tw-head-meta{margin-left:auto;display:inline-flex;align-items:center;gap:10px;color:var(--mui-muted);font-size:12.5px;font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-head-cost{font-weight:600;color:var(--mui-text)}
.mui-tw-body{position:relative;padding:8px 16px 12px}
.mui-tw-grid{position:absolute;top:26px;bottom:10px;left:0;right:0;padding:0 16px;display:grid;grid-template-columns:156px 1fr;column-gap:12px;pointer-events:none}
.mui-tw-grid-track{position:relative}
.mui-tw-grid-track i{position:absolute;top:0;bottom:0;border-left:1px dashed var(--mui-border)}
.mui-tw-row{position:relative;display:grid;grid-template-columns:156px 1fr;column-gap:12px;align-items:center;min-height:30px;padding:0 4px;margin:0 -4px;border-radius:8px;transition:background .14s ease-out}
.mui-tw-row.is-active{background:var(--mui-surface)}
.mui-tw-axis{min-height:22px;margin-bottom:2px}
.mui-tw-axis:hover,.mui-tw-axis.is-active{background:none}
.mui-tw-axis-label{font-size:10.5px;font-weight:600;letter-spacing:.05em;color:var(--mui-faint)}
.mui-tw-track{position:relative;height:100%;min-height:24px}
.mui-tw-tick{position:absolute;top:2px;font-size:11px;color:var(--mui-faint);font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-label{display:flex;align-items:center;gap:7px;min-width:0}
.mui-tw-type-dot{flex:none;width:7px;height:7px;border-radius:50%}
.mui-tw-label-text{min-width:0;flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted);transition:color .14s ease-out}
.mui-tw-row.is-active .mui-tw-label-text{color:var(--mui-text)}
.mui-tw-slow-tag{flex:none;padding:0 4px;border-radius:4px;background:var(--mui-amber-soft);color:var(--mui-tw-amber-text);font-size:10px;font-weight:600;line-height:15px}
.mui-tw-bar{position:absolute;top:50%;height:18px;min-width:4px;padding:0;border:0;border-radius:5px;cursor:pointer;font:inherit;transition:box-shadow .14s ease-out}
.mui-tw-bar.slowest{box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.mui-tw-bar.hovered{box-shadow:0 0 0 2px var(--mui-panel),0 0 0 3.5px var(--mui-border-strong)}
.mui-tw-bar:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-tw-bar-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--mui-primary-text);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.mui-tw-out-label{position:absolute;top:50%;transform:translateY(-50%);font-size:11.5px;color:var(--mui-muted);font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.mui-tw-tooltip{position:absolute;bottom:calc(100% + 6px);transform:translateX(-50%);z-index:10;display:flex;flex-direction:column;gap:3px;min-width:156px;max-width:min(280px,calc(100vw - 48px));padding:8px 10px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:12px;line-height:1.4;white-space:nowrap}
[data-theme="dark"] .mui-tw-tooltip{background:#262626;color:#f5f5f5;border-color:#404040}
.mui-tw-tooltip::after{content:"";position:absolute;left:0;right:0;top:100%;height:8px}
.mui-tw-tooltip.below{bottom:auto;top:calc(100% + 6px)}
.mui-tw-tooltip.below::after{top:auto;bottom:100%}
.mui-tw-tip-head{display:flex;align-items:center;gap:6px;min-width:0}
.mui-tw-tip-head strong{font-weight:600;overflow:hidden;text-overflow:ellipsis}
.mui-tw-tip-badge{font-style:normal;flex:none;padding:0 5px;border-radius:4px;background:rgba(245,158,11,.22);color:#fbbf24;font-size:10px;font-weight:600;line-height:15px}
.mui-tw-tip-meta{display:flex;align-items:center;gap:8px;opacity:.82;font-family:var(--mui-mono);font-size:11px;font-variant-numeric:tabular-nums}
.mui-tw-empty{padding:20px 0;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-tw-legend{display:flex;align-items:center;flex-wrap:wrap;gap:14px;padding:10px 16px;border-top:1px solid var(--mui-border)}
.mui-tw-legend-item{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mui-muted)}
.mui-tw-legend-count{font-family:var(--mui-mono);font-size:11px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
@media (max-width:560px){
  .mui-tw-row,.mui-tw-grid{grid-template-columns:96px 1fr;column-gap:8px}
  .mui-tw-slowest-chip{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-tw-row,.mui-tw-label-text,.mui-tw-bar{transition:none}
}
`;
