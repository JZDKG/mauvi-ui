import { useEffect, useId, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";

export interface UsagePoint { label: string; value: number }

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
}

const DEFAULT_30: UsagePoint[] = [
  38200, 41500, 29800, 52100, 66400, 48900, 33700, 44200, 57800, 61300,
  39600, 28400, 45700, 70200, 81500, 63900, 51200, 42800, 36900, 55400,
  72600, 88400, 67100, 49300, 34800, 46100, 59800, 74300, 69200, 52700,
].map((value, i) => ({ label: `12/${i + 1}`, value }));

/** 数值格式化：1234 → 1.2k，1234567 → 1.23M */
export function formatUsage(n: number): string {
  if (!Number.isFinite(n)) return "0";
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
  if (Math.abs(n) >= 1e4) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return Math.round(n).toLocaleString("zh-CN");
}

/** 向上取整到 1/2/2.5/5×10^n 的「好看」上限 */
function niceMax(v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 4;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (v <= m * pow) return m * pow;
  return 10 * pow;
}

export function UsageChart({
  data7, data30, data, range: initialRange = 7, unit = "tokens", showLine: initialLine = true,
}: UsageChartProps) {
  const [range, setRange] = useState<7 | 30>(initialRange);
  const [lineOn, setLineOn] = useState(initialLine);
  const [hover, setHover] = useState<number | null>(null);
  const tipIdBase = useId();

  useEffect(() => {
    setRange(initialRange);
    setHover(null);
  }, [initialRange]);

  useEffect(() => {
    setLineOn(initialLine);
  }, [initialLine]);

  const points = useMemo<UsagePoint[]>(() => {
    const raw = range === 7
      ? (data7 ?? data?.slice(-7) ?? DEFAULT_30.slice(-7))
      : (data30 ?? data?.slice(-30) ?? DEFAULT_30);
    return raw.map((p) => ({
      ...p,
      value: Number.isFinite(p.value) && p.value > 0 ? p.value : 0,
    }));
  }, [range, data7, data30, data]);

  useEffect(() => {
    setHover((cur) => (cur !== null && cur >= points.length ? null : cur));
  }, [points.length]);

  const total = points.reduce((s, p) => s + p.value, 0);
  const max = Math.max(...points.map((p) => p.value), 0);
  const peakIdx = points.findIndex((p) => p.value === max && max > 0);
  const axisMax = niceMax(max);
  const barH = (v: number) => (axisMax > 0 ? (v / axisMax) * 78 : 0); // 顶部留白给峰值标签/tooltip

  // 总计数字滚动（rAF 缓动，切换范围时重滚；reduced-motion 直接落位）
  const [displayTotal, setDisplayTotal] = useState(0);
  const rafRef = useRef<number>(0);
  const displayTotalRef = useRef(0);
  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || displayTotalRef.current === total) {
      displayTotalRef.current = total;
      setDisplayTotal(total);
      return;
    }

    const from = displayTotalRef.current;
    let start: number | null = null;
    const tick = (t: number) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / 750);
      const next = from + (total - from) * (1 - Math.pow(1 - p, 3));
      displayTotalRef.current = next;
      setDisplayTotal(next);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [total]);

  const linePoints =
    points.length > 1
      ? points
          .map((p, i) => `${((i + 0.5) / points.length) * 100},${100 - barH(p.value)}`)
          .join(" ")
      : "";
  const gap = range === 7 ? 10 : 4;

  return (
    <div className="mui-anim mui-uc">
      <style>{muiTokens + css}</style>
      <div className="mui-uc-head">
        <div>
          <div className="mui-uc-title">用量 · 近 {range} 天</div>
          <div className="mui-uc-total">
            {formatUsage(displayTotal)}
            <span className="mui-uc-unit">{unit}</span>
            {points.length > 0 && (
              <span className="mui-uc-avg">日均 {formatUsage(total / points.length)}</span>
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
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden>
              <polyline points="1,8 5,3 9,6 15,1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            折线
          </button>
          <div className="mui-uc-seg" role="group" aria-label="时间范围">
            {([7, 30] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`mui-uc-seg-btn${range === r ? " active" : ""}`}
                aria-pressed={range === r}
                onClick={() => { setRange(r); setHover(null); }}
              >
                {r} 天
              </button>
            ))}
          </div>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="mui-uc-empty">
          <div className="mui-uc-empty-title">暂无用量数据</div>
          <div className="mui-uc-empty-desc">Mauvi 开始执行任务后，这里会按天汇总 {unit} 消耗。</div>
        </div>
      ) : (
        <>
          <div
            className="mui-uc-plot"
            role="group"
            aria-label={`近 ${range} 天用量柱状图，总计 ${formatUsage(total)} ${unit}，峰值 ${formatUsage(max)}`}
            onMouseLeave={() => setHover(null)}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <div key={f} className="mui-uc-grid" style={{ bottom: `${f * 78}%` }} aria-hidden>
                <span className="mui-uc-grid-label">{formatUsage(axisMax * f)}</span>
              </div>
            ))}
            <div key={range} className="mui-uc-bars" style={{ gap }}>
              {points.map((p, i) => {
                const h = barH(p.value);
                const isPeak = i === peakIdx;
                const tipId = `${tipIdBase}-tip-${i}`;
                const tipShift =
                  points.length === 1
                    ? "-50%"
                    : i === 0
                      ? "-12%"
                      : i === points.length - 1
                        ? "-88%"
                        : "-50%";
                return (
                  <div
                    key={`${p.label}-${i}`}
                    className="mui-uc-col"
                    role="img"
                    tabIndex={0}
                    aria-label={`${p.label}：${p.value.toLocaleString("zh-CN")} ${unit}`}
                    aria-describedby={hover === i ? tipId : undefined}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover((cur) => (cur === i ? null : cur))}
                  >
                    {isPeak && hover !== i && (
                      <span className="mui-uc-peak" style={{ bottom: `calc(${h}% + 5px)` }} aria-hidden>
                        {formatUsage(p.value)}
                      </span>
                    )}
                    {hover === i && (
                      <span
                        id={tipId}
                        className="mui-uc-tip"
                        role="tooltip"
                        style={{
                          bottom: `calc(${h}% + 8px)`,
                          transform: `translateX(${tipShift})`,
                        }}
                      >
                        <span className="mui-uc-tip-label">{p.label}</span>
                        {p.value.toLocaleString("zh-CN")} {unit}
                      </span>
                    )}
                    <span
                      className={`mui-uc-bar${isPeak ? " peak" : ""}${hover === i ? " hover" : ""}`}
                      style={{ height: `${Math.max(h, p.value > 0 ? 1.2 : 0)}%`, animationDelay: `${i * 22}ms` }}
                      aria-hidden
                    />
                  </div>
                );
              })}
            </div>
            {lineOn && points.length > 1 && (
              <svg
                key={`line-${range}`}
                className="mui-uc-line"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden
              >
                <polyline
                  points={linePoints}
                  fill="none"
                  stroke="var(--mui-purple)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={100}
                  className="mui-uc-line-path"
                />
              </svg>
            )}
          </div>
          <div className="mui-uc-xlabels" style={{ gap }} aria-hidden>
            {points.map((p, i) => (
              <span key={`${p.label}-${i}`} className={`mui-uc-xlabel${hover === i ? " hover" : ""}`}>
                {range === 7 || i % 5 === 0 || i === points.length - 1 ? p.label : ""}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const css = `
.mui-uc{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-uc-in .25s ease-out both}
@keyframes mui-uc-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-uc-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.mui-uc-title{font-weight:600}
.mui-uc-total{margin-top:4px;font-size:26px;line-height:1.15;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.mui-uc-unit{margin-left:5px;font-size:12.5px;font-weight:500;color:var(--mui-muted);letter-spacing:0}
.mui-uc-avg{margin-left:10px;font-size:12px;font-weight:500;color:var(--mui-faint);letter-spacing:0}
.mui-uc-tools{display:flex;align-items:center;gap:8px}
.mui-uc-line-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:500;color:var(--mui-muted);cursor:pointer;transition:background .15s ease-out,border-color .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-uc-line-btn:hover{color:var(--mui-text);border-color:var(--mui-border-strong)}
.mui-uc-line-btn:active{transform:scale(.97)}
.mui-uc-line-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-uc-line-btn.active{background:var(--mui-purple-soft);border-color:transparent;color:var(--mui-purple)}
.mui-uc-seg{display:inline-flex;padding:2px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface)}
.mui-uc-seg-btn{padding:3px 12px;border:0;border-radius:6px;background:none;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-uc-seg-btn:hover{color:var(--mui-text)}
.mui-uc-seg-btn:active{transform:scale(.97)}
.mui-uc-seg-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-uc-seg-btn.active{background:var(--mui-bg);color:var(--mui-text);font-weight:600;box-shadow:var(--mui-shadow-sm)}
.mui-uc-plot{position:relative;height:176px;margin:14px 0 0 38px}
.mui-uc-grid{position:absolute;left:0;right:0;border-top:1px dashed var(--mui-border);pointer-events:none}
.mui-uc-grid-label{position:absolute;right:calc(100% + 8px);top:0;transform:translateY(-50%);font-size:10.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-uc-bars{position:absolute;inset:0;display:flex;align-items:stretch}
.mui-uc-col{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;min-width:0;border-radius:6px}
.mui-uc-col:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:4}
.mui-uc-bar{display:block;width:100%;max-width:38px;border-radius:5px 5px 2px 2px;background:var(--mui-rail);opacity:.65;transition:background .15s ease-out,opacity .15s ease-out;animation:mui-uc-grow .55s ease-out both}
@keyframes mui-uc-grow{from{height:0}}
.mui-uc-bar.peak{background:var(--mui-blue);opacity:1}
.mui-uc-bar.hover{background:var(--mui-blue);opacity:1}
.mui-uc-peak{position:absolute;left:50%;transform:translateX(-50%);font-size:11px;font-weight:700;color:var(--mui-blue);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;animation:mui-uc-in .3s .35s ease-out both}
.mui-uc-tip{position:absolute;left:50%;z-index:5;display:flex;flex-direction:column;gap:1px;padding:6px 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;animation:mui-uc-tip-in .15s ease-out both}
@keyframes mui-uc-tip-in{from{opacity:0;filter:blur(2px)}to{opacity:1;filter:none}}
.mui-uc-tip-label{font-size:11px;font-weight:500;color:var(--mui-muted)}
.mui-uc-line{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.mui-uc-line-path{stroke-dasharray:100;stroke-dashoffset:0}
@media (prefers-reduced-motion: no-preference){
  .mui-uc-line-path{animation:mui-uc-draw .8s ease-out .15s both}
}
@keyframes mui-uc-draw{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
.mui-uc-xlabels{display:flex;margin:7px 0 0 38px}
.mui-uc-xlabel{flex:1;min-width:0;text-align:center;font-size:10.5px;color:var(--mui-faint);white-space:nowrap;font-variant-numeric:tabular-nums;transition:color .15s ease-out}
.mui-uc-xlabel.hover{color:var(--mui-text);font-weight:600}
.mui-uc-empty{margin-top:14px;padding:38px 16px;border:1px dashed var(--mui-border-strong);border-radius:12px;text-align:center;animation:mui-uc-in .25s ease-out both}
.mui-uc-empty-title{font-weight:600}
.mui-uc-empty-desc{margin-top:4px;font-size:12.5px;color:var(--mui-muted)}
`;
