import { useEffect, useId, useMemo, useState } from "react";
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
  const idPrefix = useId();
  const [activeId, setActiveId] = useState<string | null>(null);

  const { displayTotal, scaleTotal, totalCost, marks } = useMemo(() => {
    let maxEnd = 0;
    let costSum = 0;
    for (const s of spans) {
      const end = safeNonNeg(s.startMs) + safeNonNeg(s.durationMs);
      if (end > maxEnd) maxEnd = end;
      costSum += safeNonNeg(s.cost);
    }
    const scale = maxEnd > 0 ? maxEnd : 1;
    return {
      displayTotal: maxEnd,
      scaleTotal: scale,
      totalCost: Number(costSum.toFixed(6)),
      marks: ticks(scale),
    };
  }, [spans]);

  // WCAG 1.4.13：允许用户按 Esc 关闭悬停/聚焦提示而不移动指针或焦点
  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setActiveId(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeId]);

  return (
    <div className="mui-anim mui-tw">
      <style>{muiTokens + css}</style>
      <div className="mui-tw-head">
        <span className="mui-tw-title">Trace</span>
        <span className="mui-tw-head-meta">
          {totalLabel ?? formatMs(displayTotal)}
          {totalCost > 0 && <span className="mui-tw-head-cost">{fmtCost(totalCost)}</span>}
        </span>
      </div>

      <div className="mui-tw-body">
        {spans.length > 0 && (
          <>
            {/* 虚线网格（覆盖轨道区） */}
            <div className="mui-tw-grid" aria-hidden="true">
              {marks.map((t) => (
                <i key={t} style={{ left: `${(t / scaleTotal) * 100}%` }} />
              ))}
            </div>

            <div className="mui-tw-row mui-tw-axis" aria-hidden="true">
              <span />
              <span className="mui-tw-track">
                {marks.map((t) => (
                  <span
                    key={t}
                    className="mui-tw-tick"
                    style={{
                      left: `${(t / scaleTotal) * 100}%`,
                      transform: t === 0 ? "none" : "translateX(-50%)",
                    }}
                  >
                    {formatMs(t)}
                  </span>
                ))}
              </span>
            </div>
          </>
        )}

        {spans.map((span, i) => {
          const start = safeNonNeg(span.startMs);
          const duration = safeNonNeg(span.durationMs);
          const rawLeft = (start / scaleTotal) * 100;
          const rawWidth = Math.max((duration / scaleTotal) * 100, 0.6);
          const left = Math.min(Math.max(rawLeft, 0), 99.4);
          const width = Math.min(rawWidth, 100 - left);
          const end = left + width;
          const labelInside = width > 14;
          const labelLeft = !labelInside && end > 85;
          const active = activeId === span.id;
          const meta = TYPE_META[span.type];
          const tipId = `${idPrefix}-tip-${span.id}`;
          const tipBelow = i === 0;
          const descParts = [
            meta.label,
            formatMs(duration),
            span.tokens !== undefined ? `${fmtTokens(span.tokens)} tokens` : null,
            span.cost !== undefined ? fmtCost(span.cost) : null,
          ].filter(Boolean);

          return (
            <div className="mui-tw-row" key={span.id}>
              <span className="mui-tw-label" title={span.label}>
                <i className="mui-tw-type-dot" style={{ background: meta.color }} aria-hidden="true" />
                <span className="mui-tw-label-text">{span.label}</span>
              </span>
              <span
                className="mui-tw-track"
                onMouseEnter={() => setActiveId(span.id)}
                onMouseLeave={() => setActiveId((cur) => (cur === span.id ? null : cur))}
              >
                <button
                  type="button"
                  className={`mui-tw-bar ${active ? "hovered" : ""}`}
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                    background: meta.color,
                    animationDelay: `${Math.min(i, 14) * 40}ms`,
                  }}
                  aria-label={`${span.label}，${descParts.join("，")}`}
                  aria-describedby={active ? tipId : undefined}
                  onFocus={() => setActiveId(span.id)}
                  onBlur={() => setActiveId((cur) => (cur === span.id ? null : cur))}
                >
                  {labelInside && <span className="mui-tw-bar-label">{formatMs(duration)}</span>}
                </button>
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
                {active && (
                  <span
                    id={tipId}
                    role="tooltip"
                    className={`mui-tw-tooltip ${tipBelow ? "below" : ""}`}
                    style={{ left: `${Math.min(Math.max(left + width / 2, 12), 88)}%` }}
                  >
                    <strong>{span.label}</strong>
                    <span>{descParts.join(" · ")}</span>
                  </span>
                )}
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
            {TYPE_META[type].label}
          </span>
        ))}
      </div>
    </div>
  );
}

const css = `
.mui-tw,.mui-tw *{box-sizing:border-box}
.mui-tw{border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-tw-in .3s ease-out both}
@keyframes mui-tw-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-tw-head{display:flex;align-items:center;gap:10px;height:44px;padding:0 16px;border-bottom:1px solid var(--mui-border)}
.mui-tw-title{font-weight:600}
.mui-tw-head-meta{margin-left:auto;display:inline-flex;gap:10px;color:var(--mui-muted);font-size:12.5px;font-family:var(--mui-mono);font-variant-numeric:tabular-nums}
.mui-tw-head-cost{font-weight:600;color:var(--mui-text)}
.mui-tw-body{position:relative;padding:8px 16px 12px}
.mui-tw-grid{position:absolute;top:26px;bottom:12px;left:178px;right:16px;pointer-events:none}
.mui-tw-grid i{position:absolute;top:0;bottom:0;border-left:1px dashed var(--mui-border)}
.mui-tw-row{display:grid;grid-template-columns:150px 1fr;column-gap:12px;align-items:center;min-height:30px}
.mui-tw-axis{min-height:20px}
.mui-tw-track{position:relative;height:100%;min-height:20px}
.mui-tw-tick{position:absolute;top:0;font-size:11px;color:var(--mui-faint);font-family:var(--mui-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-label{display:flex;align-items:center;gap:7px;min-width:0}
.mui-tw-type-dot{flex:none;width:7px;height:7px;border-radius:50%}
.mui-tw-label-text{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted)}
.mui-tw-bar{position:absolute;top:50%;height:18px;min-width:3px;padding:0;border:0;border-radius:5px;opacity:.85;transform:translateY(-50%);transform-origin:left center;cursor:pointer;font:inherit;animation:mui-tw-grow .45s ease-out both;transition:opacity .15s ease-out,filter .15s ease-out}
@keyframes mui-tw-grow{from{scale:0 1}to{scale:1 1}}
.mui-tw-bar.hovered,.mui-tw-bar:focus-visible{opacity:1;filter:brightness(1.08)}
.mui-tw-bar:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-tw-bar-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--mui-primary-text);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.mui-tw-out-label{position:absolute;top:50%;transform:translateY(-50%);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
.mui-tw-tooltip{position:absolute;bottom:calc(100% + 4px);transform:translateX(-50%);z-index:5;display:flex;flex-direction:column;gap:1px;padding:7px 10px;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:12px;line-height:1.45;white-space:nowrap;animation:mui-tw-tip .15s ease-out both}
.mui-tw-tooltip::after{content:"";position:absolute;left:0;right:0;top:100%;height:6px}
.mui-tw-tooltip.below{bottom:auto;top:calc(100% + 4px)}
.mui-tw-tooltip.below::after{top:auto;bottom:100%}
@keyframes mui-tw-tip{from{opacity:0;transform:translate(-50%,3px)}to{opacity:1;transform:translate(-50%,0)}}
.mui-tw-tooltip.below{animation-name:mui-tw-tip-below}
@keyframes mui-tw-tip-below{from{opacity:0;transform:translate(-50%,-3px)}to{opacity:1;transform:translate(-50%,0)}}
.mui-tw-tooltip strong{font-weight:600}
.mui-tw-tooltip span{opacity:.8;font-variant-numeric:tabular-nums}
.mui-tw-empty{padding:10px 0;color:var(--mui-muted);font-size:13px;text-align:center}
.mui-tw-legend{display:flex;gap:16px;padding:10px 16px;border-top:1px solid var(--mui-border)}
.mui-tw-legend-item{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mui-muted)}
@media (max-width:560px){
  .mui-tw-row{grid-template-columns:92px 1fr}
  .mui-tw-grid{left:120px}
}
`;
