// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, animate, motion, useMotionValue } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

export interface UsagePoint { label: string; value: number }

export interface UsageChartLabels {
  title?: (range: number) => string;
  dailyAvg?: (formattedAvg: string) => string;
  trendLine?: string;
  rangeGroupAria?: string;
  rangeOption?: (days: number) => string;
  emptyTitle?: string;
  emptyDesc?: (unit: string) => string;
  plotAria?: (range: number, total: string, unit: string, peak: string) => string;
  barAria?: (label: string, formattedValue: string, unit: string) => string;
}

export interface UsageChartProps {
  /** 近 7 天数据；传空数组显示空状态 */
  data7?: UsagePoint[];
  /** 近 30 天数据；传空数组显示空状态 */
  data30?: UsagePoint[];
  /** 或传完整序列，按当前 range 截取最后 7 / 30 条（data7/data30 优先） */
  data?: UsagePoint[];
  /** 初始范围，默认 7 */
  range?: 7 | 30;
  /** 单位，默认 "tokens" */
  unit?: string;
  /** 初始是否叠加折线，默认 true；面板内可开关 */
  showLine?: boolean;
  labels?: UsageChartLabels;
}

const DEFAULT_LABELS: Required<UsageChartLabels> = {
  title: (range) => `Usage · Last ${range} days`,
  dailyAvg: (formattedAvg) => `Avg ${formattedAvg}/day`,
  trendLine: "Trend",
  rangeGroupAria: "Time range",
  rangeOption: (days) => `${days}d`,
  emptyTitle: "No usage data yet",
  emptyDesc: (unit) => `Daily ${unit} consumption will appear here once Mauvi starts running tasks.`,
  plotAria: (range, total, unit, peak) =>
    `Usage bar chart for the last ${range} days, total ${total} ${unit}, peak ${peak}. Use Left and Right arrow keys to browse`,
  barAria: (label, formattedValue, unit) => `${label}: ${formattedValue} ${unit}`,
};

const EASE_OUT = muiMotion.ease.out;
const PILL_SPRING = muiMotion.spring.snappy;

/** 数值格式化：1234 → 1,234，1234567 → 1.23M */
export function formatUsage(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (Math.abs(n) >= 1e4) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return Math.round(n).toLocaleString("en-US");
}

/** 向上取整到 1/2/2.5/5×10^n 的「好看」上限 */
function niceMax(v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (v <= m * pow) return m * pow;
  return 10 * pow;
}

export function UsageChart({
  data7, data30, data, range: initialRange = 7, unit = "tokens", showLine: initialLine = true, labels,
}: UsageChartProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const groupId = useId();
  const tipIdBase = useId();

  const [range, setRange] = useState<7 | 30>(initialRange);
  const [lineOn, setLineOn] = useState(initialLine);
  const [hover, setHover] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState(0);

  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setRange(initialRange);
    setHover(null);
    setFocusedIdx(0);
  }, [initialRange]);

  useEffect(() => {
    setLineOn(initialLine);
  }, [initialLine]);

  const points = useMemo<UsagePoint[]>(() => {
    const raw = range === 7
      ? (data7 ?? data?.slice(-7) ?? [])
      : (data30 ?? data?.slice(-30) ?? []);
    return raw.map((p) => ({
      ...p,
      value: Number.isFinite(p.value) && p.value > 0 ? p.value : 0,
    }));
  }, [range, data7, data30, data]);

  useEffect(() => {
    barRefs.current.length = points.length;
    setHover((cur) => (cur !== null && cur >= points.length ? null : cur));
    setFocusedIdx((cur) => (points.length === 0 ? 0 : Math.min(cur, points.length - 1)));
  }, [points.length]);

  const cancelHide = () => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const scheduleHide = (idx: number) => {
    cancelHide();
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      setHover((cur) => (cur === idx ? null : cur));
    }, 80);
  };

  useEffect(() => () => cancelHide(), []);

  // WCAG 1.4.13：按 Esc 关闭当前提示框且不移走焦点
  useEffect(() => {
    if (hover === null) return;
    const onKeyDown = (e: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelHide();
        setHover(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hover]);

  const total = points.reduce((s, p) => s + p.value, 0);
  const max = Math.max(...points.map((p) => p.value), 0);
  const peakIdx = points.findIndex((p) => p.value === max && max > 0);
  const axisMax = niceMax(max);
  const barH = (v: number) => (axisMax > 0 ? (v / axisMax) * 78 : 0);

  // 总计数字使用 MotionValue 直接更新 DOM，避免高频重渲染
  const totalMv = useMotionValue(reduceMotion ? total : 0);
  const totalTextRef = useRef<HTMLSpanElement>(null);
  const initialTotalRef = useRef(formatUsage(reduceMotion ? total : 0));

  useEffect(() => {
    const sync = (v: number) => {
      if (totalTextRef.current) totalTextRef.current.textContent = formatUsage(v);
    };
    sync(totalMv.get());
    return totalMv.on("change", sync);
  }, [totalMv]);

  useEffect(() => {
    if (reduceMotion) {
      totalMv.jump(total);
      return;
    }
    const ctrl = animate(totalMv, total, { duration: 0.58, ease: EASE_OUT });
    return () => ctrl.stop();
  }, [total, reduceMotion, totalMv]);

  const linePoints =
    points.length > 1
      ? points
          .map((p, i) => `${((i + 0.5) / points.length) * 100},${100 - barH(p.value)}`)
          .join(" ")
      : "";

  const moveFocus = (nextIdx: number) => {
    if (points.length === 0) return;
    const clamped = Math.max(0, Math.min(points.length - 1, nextIdx));
    setFocusedIdx(clamped);
    setHover(clamped);
    barRefs.current[clamped]?.focus();
  };

  const onBarKeyDown = (e: KeyboardEvent<HTMLDivElement>, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      moveFocus(idx + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveFocus(idx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(points.length - 1);
    }
  };

  const activePoint = hover !== null ? points[hover] : null;
  const activeTipId = hover !== null ? `${tipIdBase}-tip-${hover}` : undefined;
  const activeTipShift =
    hover === null || points.length <= 1
      ? "-50%"
      : hover === 0
        ? "0%"
        : hover === points.length - 1
          ? "-100%"
          : "-50%";
  const activeTipLeft =
    hover === null || points.length <= 1
      ? "50%"
      : hover === 0
        ? "0%"
        : hover === points.length - 1
          ? "100%"
          : `${((hover + 0.5) / points.length) * 100}%`;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={groupId}>
        <motion.div
          className="mui-anim mui-uc"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="UsageChart" css={css} />
          <div className="mui-uc-head">
            <div>
              <div className="mui-uc-title">{L.title(range)}</div>
              <div className="mui-uc-total">
                <span className="mui-uc-sr">{formatUsage(total)} {unit}</span>
                <span ref={totalTextRef} aria-hidden="true">{initialTotalRef.current}</span>
                <span className="mui-uc-unit">{unit}</span>
                {points.length > 0 && (
                  <span className="mui-uc-avg">{L.dailyAvg(formatUsage(total / points.length))}</span>
                )}
              </div>
            </div>
            <div className="mui-uc-tools">
              <button
                type="button"
                className={`mui-uc-line-btn${lineOn ? " active" : ""}`}
                aria-pressed={lineOn}
                onClick={() => setLineOn((v) => !v)}
              >
                <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
                  <polyline points="1,8 5,3 9,6 15,1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {L.trendLine}
              </button>
              <div className="mui-uc-seg" role="group" aria-label={L.rangeGroupAria}>
                {([7, 30] as const).map((r) => {
                  const active = range === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      className={`mui-uc-seg-btn${active ? " active" : ""}`}
                      aria-pressed={active}
                      onClick={() => { setRange(r); setHover(null); setFocusedIdx(0); }}
                    >
                      {active && (
                        <motion.span
                          className="mui-uc-seg-pill"
                          layoutId="range-pill"
                          transition={reduceMotion ? { duration: 0 } : PILL_SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span className="mui-uc-seg-label">{L.rangeOption(r)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {points.length === 0 ? (
            <div className="mui-uc-empty">
              <div className="mui-uc-empty-title">{L.emptyTitle}</div>
              <div className="mui-uc-empty-desc">{L.emptyDesc(unit)}</div>
            </div>
          ) : (
            <>
              <div
                className="mui-uc-plot"
                role="group"
                aria-label={L.plotAria(range, formatUsage(total), unit, formatUsage(max))}
                onMouseLeave={() => {
                  if (hover !== null) scheduleHide(hover);
                }}
              >
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <div key={f} className="mui-uc-grid" style={{ bottom: `${f * 78}%` }} aria-hidden="true">
                    <span className="mui-uc-grid-label">{formatUsage(axisMax * f)}</span>
                  </div>
                ))}

                <div key={range} className="mui-uc-bars" data-range={range}>
                  {points.map((p, i) => {
                    const h = barH(p.value);
                    const isPeak = i === peakIdx;
                    const isActive = hover === i;
                    const isDimmed = hover !== null && !isActive;
                    return (
                      <div
                        key={`${p.label}-${i}`}
                        ref={(el) => { barRefs.current[i] = el; }}
                        className="mui-uc-col"
                        role="img"
                        tabIndex={i === focusedIdx ? 0 : -1}
                        aria-label={L.barAria(p.label, p.value.toLocaleString("en-US"), unit)}
                        aria-describedby={isActive ? activeTipId : undefined}
                        onMouseEnter={() => { cancelHide(); setHover(i); }}
                        onMouseLeave={() => scheduleHide(i)}
                        onFocus={() => { cancelHide(); setFocusedIdx(i); setHover(i); }}
                        onBlur={() => scheduleHide(i)}
                        onKeyDown={(e) => onBarKeyDown(e, i)}
                      >
                        <AnimatePresence>
                          {isPeak && hover !== i && (
                            <motion.span
                              key="peak"
                              className="mui-uc-peak"
                              style={{ bottom: `calc(${h}% + 5px)`, x: "-50%" }}
                              initial={reduceMotion ? false : { opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={reduceMotion ? { duration: 0 } : { duration: 0.2, delay: 0.16, ease: EASE_OUT }}
                              aria-hidden="true"
                            >
                              {formatUsage(p.value)}
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <motion.span
                          className={`mui-uc-bar${isPeak ? " peak" : ""}${isActive ? " hover" : ""}${isDimmed ? " dimmed" : ""}`}
                          style={{ height: `${Math.max(h, p.value > 0 ? 1.5 : 0)}%` }}
                          initial={reduceMotion ? false : { scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.36,
                                  delay: Math.min(i * (range === 7 ? 0.032 : 0.01), 0.24),
                                  ease: EASE_OUT,
                                }
                          }
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {activePoint && hover !== null && activeTipId && (
                    <motion.span
                      key={hover}
                      id={activeTipId}
                      className="mui-uc-tip"
                      role="tooltip"
                      style={{
                        bottom: `calc(${barH(activePoint.value)}% + 10px)`,
                        left: activeTipLeft,
                        x: activeTipShift,
                      }}
                      initial={reduceMotion ? false : { opacity: 0, y: 3, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.97 }}
                      transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                      onMouseEnter={cancelHide}
                      onMouseLeave={() => scheduleHide(hover)}
                    >
                      <span className="mui-uc-tip-label">{activePoint.label}</span>
                      {activePoint.value.toLocaleString("en-US")} {unit}
                    </motion.span>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {lineOn && points.length > 1 && (
                    <motion.svg
                      key={`line-${range}`}
                      className="mui-uc-line"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={reduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
                    >
                      <motion.polyline
                        points={linePoints}
                        fill="none"
                        stroke="var(--mui-purple)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        initial={reduceMotion ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                      />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </div>
              <div className="mui-uc-xlabels" data-range={range} aria-hidden="true">
                {points.map((p, i) => (
                  <span key={`${p.label}-${i}`} className={`mui-uc-xlabel${hover === i ? " hover" : ""}`}>
                    {range === 7 || i % 5 === 0 || i === points.length - 1 ? p.label : ""}
                  </span>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-uc{container:mui-uc / inline-size;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:16px 18px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-uc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-uc-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.mui-uc-title{font-size:14px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-uc-total{margin-top:4px;font-size:26px;line-height:1.15;font-weight:var(--mui-weight-strong);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--mui-text)}
.mui-uc-unit{margin-left:5px;font-size:12.5px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);letter-spacing:0}
.mui-uc-avg{margin-left:10px;font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);letter-spacing:0}
.mui-uc-tools{display:flex;align-items:center;gap:8px}
.mui-uc-line-btn{display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:var(--mui-weight-medium);color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-uc-line-btn:hover{color:var(--mui-text);border-color:var(--mui-border-strong)}
.mui-uc-line-btn:active{transform:scale(.97)}
.mui-uc-line-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-uc-line-btn.active{background:var(--mui-purple-soft);border-color:transparent;color:var(--mui-purple)}
.mui-uc-seg{display:inline-flex;padding:2px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface)}
.mui-uc-seg-btn{position:relative;min-height:24px;padding:2px 12px;border:0;border-radius:6px;background:transparent;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-uc-seg-btn:hover{color:var(--mui-text)}
.mui-uc-seg-btn:active{transform:scale(.97)}
.mui-uc-seg-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-uc-seg-btn.active{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-uc-seg-pill{position:absolute;inset:0;border-radius:6px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);z-index:0}
.mui-uc-seg-label{position:relative;z-index:1}
.mui-uc-plot{position:relative;height:178px;margin:16px 0 0 46px}
.mui-uc-grid{position:absolute;left:0;right:0;border-top:1px dashed var(--mui-border);pointer-events:none}
.mui-uc-grid-label{position:absolute;right:calc(100% + 8px);top:0;transform:translateY(-50%);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-uc-bars{position:absolute;inset:0;display:flex;align-items:stretch}
.mui-uc-col{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;min-width:0;border-radius:6px;cursor:pointer}
.mui-uc-col:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px;z-index:4}
.mui-uc-bars[data-range="7"]{--mui-uc-gap:10px}
.mui-uc-bars[data-range="30"]{--mui-uc-gap:4px}
.mui-uc-bar{display:block;width:max(50%,calc(100% - var(--mui-uc-gap)));max-width:38px;border-radius:5px 5px 2px 2px;background:var(--mui-rail);opacity:.78;transform-origin:bottom center;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-uc-bar.dimmed{opacity:.42}
.mui-uc-bar.peak{background:var(--mui-blue);opacity:1}
.mui-uc-bar.hover{background:var(--mui-blue);opacity:1}
.mui-uc-peak{position:absolute;left:50%;font-size:11px;font-weight:var(--mui-weight-strong);color:var(--mui-blue);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.mui-uc-tip{position:absolute;z-index:8;display:flex;flex-direction:column;gap:1px;padding:6px 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font-size:12px;font-weight:var(--mui-weight-medium);color:var(--mui-text);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-uc-tip-label{font-size:11px;font-weight:var(--mui-weight-medium);color:var(--mui-muted)}
.mui-uc-line{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.mui-uc-xlabels{display:flex;margin:8px 0 0 46px}
.mui-uc-xlabel{flex:1;min-width:0;display:flex;justify-content:center;font-size:11.5px;color:var(--mui-muted);white-space:nowrap;font-variant-numeric:tabular-nums;transition:color var(--mui-dur-fast) var(--mui-ease-out)}
@container mui-uc (max-width:320px){
  .mui-uc-xlabels[data-range="7"] .mui-uc-xlabel:nth-child(even):not(:last-child),
  .mui-uc-xlabels[data-range="30"] .mui-uc-xlabel:not(:nth-child(10n+1),:last-child){visibility:hidden}
}
.mui-uc-xlabel.hover{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-uc-empty{margin-top:14px;padding:38px 16px;border:1px dashed var(--mui-border-strong);border-radius:12px;text-align:center}
.mui-uc-empty-title{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-uc-empty-desc{margin-top:4px;font-size:12.5px;color:var(--mui-muted)}
`;
