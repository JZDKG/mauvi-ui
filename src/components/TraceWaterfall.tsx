import { useMemo, useState } from "react";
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
  llm: { label: "LLM", color: "#8b5cf6" },
  tool: { label: "Tool", color: "#2f7cf6" },
  agent: { label: "Agent", color: "#16a34a" },
};

/** 取 1/2/5×10^n 的整档步长，生成 4–5 档刻度 */
function ticks(total: number): number[] {
  const raw = total / 4;
  const mag = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let t = 0; t <= total; t += step) out.push(t);
  return out;
}

function fmtTokens(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;
}

export function TraceWaterfall({ spans, totalLabel }: TraceWaterfallProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const total = Math.max(1, ...spans.map((s) => s.startMs + s.durationMs));
  const totalCost = spans.reduce((sum, s) => sum + (s.cost ?? 0), 0);
  const marks = useMemo(() => ticks(total), [total]);

  return (
    <div className="mui-anim mui-tw">
      <style>{muiTokens + css}</style>
      <div className="mui-tw-head">
        <span className="mui-tw-title">Trace</span>
        <span className="mui-tw-head-meta">
          {totalLabel ?? formatMs(total)}
          {totalCost > 0 && <span className="mui-tw-head-cost">${totalCost.toFixed(totalCost < 0.1 ? 4 : 2)}</span>}
        </span>
      </div>

      <div className="mui-tw-body">
        {/* 虚线网格（覆盖轨道区） */}
        <div className="mui-tw-grid" aria-hidden>
          {marks.map((t) => (
            <i key={t} style={{ left: `${(t / total) * 100}%` }} />
          ))}
        </div>

        <div className="mui-tw-row mui-tw-axis">
          <span />
          <span className="mui-tw-track">
            {marks.map((t) => (
              <span
                key={t}
                className="mui-tw-tick"
                style={{
                  left: `${(t / total) * 100}%`,
                  transform: t === 0 ? "none" : "translateX(-50%)",
                }}
              >
                {formatMs(t)}
              </span>
            ))}
          </span>
        </div>

        {spans.map((span, i) => {
          const left = (span.startMs / total) * 100;
          const width = Math.max((span.durationMs / total) * 100, 0.6);
          const end = left + width;
          const labelInside = width > 14;
          const labelLeft = !labelInside && end > 85;
          const hovered = hoverId === span.id;
          return (
            <div className="mui-tw-row" key={span.id}>
              <span className="mui-tw-label" title={span.label}>
                <i className="mui-tw-type-dot" style={{ background: TYPE_META[span.type].color }} />
                <span className="mui-tw-label-text">{span.label}</span>
              </span>
              <span className="mui-tw-track">
                <span
                  className={`mui-tw-bar ${hovered ? "hovered" : ""}`}
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                    background: TYPE_META[span.type].color,
                    animationDelay: `${Math.min(i, 14) * 40}ms`,
                  }}
                  onMouseEnter={() => setHoverId(span.id)}
                  onMouseLeave={() => setHoverId(null)}
                >
                  {labelInside && <span className="mui-tw-bar-label">{formatMs(span.durationMs)}</span>}
                </span>
                {!labelInside && (
                  <span
                    className="mui-tw-out-label"
                    style={labelLeft
                      ? { right: `calc(${100 - left}% + 6px)` }
                      : { left: `calc(${end}% + 6px)` }}
                  >
                    {formatMs(span.durationMs)}
                  </span>
                )}
                {hovered && (
                  <span
                    className="mui-tw-tooltip"
                    style={{ left: `${Math.min(Math.max(left + width / 2, 10), 90)}%` }}
                  >
                    <strong>{span.label}</strong>
                    <span>
                      {TYPE_META[span.type].label} · {formatMs(span.durationMs)}
                      {span.tokens !== undefined && ` · ${fmtTokens(span.tokens)} tokens`}
                      {span.cost !== undefined && ` · $${span.cost.toFixed(span.cost < 0.1 ? 4 : 2)}`}
                    </span>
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
            <i className="mui-tw-type-dot" style={{ background: TYPE_META[type].color }} />
            {TYPE_META[type].label}
          </span>
        ))}
      </div>
    </div>
  );
}

const css = `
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
.mui-tw-bar{position:absolute;top:50%;height:18px;min-width:3px;border-radius:5px;opacity:.82;transform:translateY(-50%);transform-origin:left center;cursor:default;animation:mui-tw-grow .45s ease-out both;transition:opacity .15s ease-out,filter .15s ease-out}
@keyframes mui-tw-grow{from{scale:0 1}to{scale:1 1}}
.mui-tw-bar.hovered{opacity:1;filter:brightness(1.12)}
.mui-tw-bar-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.mui-tw-out-label{position:absolute;top:50%;transform:translateY(-50%);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-tw-tooltip{position:absolute;bottom:calc(100% + 2px);transform:translateX(-50%);z-index:5;display:flex;flex-direction:column;gap:1px;padding:7px 10px;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:12px;line-height:1.45;white-space:nowrap;pointer-events:none;animation:mui-tw-tip .15s ease-out both}
@keyframes mui-tw-tip{from{opacity:0;transform:translate(-50%,3px)}to{opacity:1;transform:translate(-50%,0)}}
.mui-tw-tooltip strong{font-weight:600}
.mui-tw-tooltip span{opacity:.75;font-variant-numeric:tabular-nums}
.mui-tw-empty{padding:10px 0;color:var(--mui-muted);font-size:13px}
.mui-tw-legend{display:flex;gap:16px;padding:10px 16px;border-top:1px solid var(--mui-border)}
.mui-tw-legend-item{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mui-muted)}
@media (max-width:560px){
  .mui-tw-row{grid-template-columns:92px 1fr}
  .mui-tw-grid{left:120px}
}
`;
