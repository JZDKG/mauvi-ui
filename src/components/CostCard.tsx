import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";

export interface CostBreakdownItem {
  label: string;
  cost: number;
  /** 条形颜色，任意 CSS 颜色值；不传则按顺序取 token 色 */
  color?: string;
}

export interface CostCardProps {
  /** 本月累计花费 */
  monthCost?: number;
  /** 今日花费 */
  todayCost?: number;
  /** 昨日花费，用于与今日对比的涨跌 pill */
  yesterdayCost?: number;
  /** 月预算上限；不传或为 0 时不显示预算进度条 */
  budget?: number;
  breakdown?: CostBreakdownItem[];
  currency?: string;
}

const DEFAULT_BREAKDOWN: CostBreakdownItem[] = [
  { label: "Claude Sonnet", cost: 48.2 },
  { label: "Codex", cost: 24.6 },
  { label: "Gemini Flash", cost: 9.85 },
  { label: "本地模型", cost: 3.75 },
];

const BAR_COLORS = [
  "var(--mui-blue)",
  "var(--mui-purple)",
  "var(--mui-green)",
  "var(--mui-amber)",
  "var(--mui-red)",
];

export function CostCard({
  monthCost = 86.4,
  todayCost = 4.72,
  yesterdayCost = 3.91,
  budget = 100,
  breakdown = DEFAULT_BREAKDOWN,
  currency = "$",
}: CostCardProps) {
  const [display, setDisplay] = useState(0);
  const [mounted, setMounted] = useState(false);
  const rafRef = useRef<number>(0);

  // 大数字滚动：mount / monthCost 变化时从 0 缓动滚到目标值
  useEffect(() => {
    const duration = 850;
    let start: number | null = null;
    const tick = (t: number) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(monthCost * eased);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [monthCost]);

  // 进度条 / 拆分条的入场生长
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const delta =
    yesterdayCost > 0 ? ((todayCost - yesterdayCost) / yesterdayCost) * 100 : null;
  const up = delta !== null && delta >= 0;

  const budgetPct = budget > 0 ? (monthCost / budget) * 100 : 0;
  const budgetColor =
    budgetPct > 100
      ? "var(--mui-red)"
      : budgetPct > 80
        ? "var(--mui-amber)"
        : "var(--mui-blue)";

  const maxCost = Math.max(...breakdown.map((b) => b.cost), 0.01);
  const fmt = (n: number) => `${currency}${n.toFixed(2)}`;

  return (
    <div className="mui-anim mui-cc">
      <style>{muiTokens + css}</style>
      <div className="mui-cc-head">
        <span className="mui-cc-title">本月花费</span>
        {delta !== null && (
          <span className={`mui-cc-pill ${up ? "up" : "down"}`} title="今日与昨日对比">
            {up ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}%
            <span className="mui-cc-pill-note">较昨日</span>
          </span>
        )}
      </div>

      <div className="mui-cc-amount">
        <span className="mui-cc-currency">{currency}</span>
        {display.toFixed(2)}
      </div>
      <div className="mui-cc-today">
        今日花费 <strong>{fmt(todayCost)}</strong>
        <span className="mui-cc-today-sep">·</span>
        昨日 {fmt(yesterdayCost)}
      </div>

      {budget > 0 && (
        <div className="mui-cc-budget">
          <div className="mui-cc-budget-track" role="progressbar" aria-valuenow={Math.round(budgetPct)} aria-valuemin={0} aria-valuemax={100} aria-label="预算使用进度">
            <span
              className="mui-cc-budget-fill"
              style={{
                width: mounted ? `${Math.min(100, budgetPct)}%` : "0%",
                background: budgetColor,
              }}
            />
          </div>
          <div className="mui-cc-budget-meta">
            <span>
              已用 {budgetPct.toFixed(0)}%
              {budgetPct > 100 && <span className="mui-cc-over"> · 已超支 {fmt(monthCost - budget)}</span>}
            </span>
            <span>预算 {fmt(budget)}</span>
          </div>
        </div>
      )}

      <div className="mui-cc-breakdown">
        <div className="mui-cc-breakdown-head">按模型拆分</div>
        {breakdown.map((item, i) => (
          <div key={item.label} className="mui-cc-row">
            <span className="mui-cc-row-label" title={item.label}>{item.label}</span>
            <span className="mui-cc-row-track">
              <span
                className="mui-cc-row-bar"
                style={{
                  width: mounted ? `${(item.cost / maxCost) * 100}%` : "0%",
                  background: item.color ?? BAR_COLORS[i % BAR_COLORS.length],
                  transitionDelay: `${i * 70}ms`,
                }}
              />
            </span>
            <span className="mui-cc-row-cost">{fmt(item.cost)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const css = `
.mui-cc{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-cc-in .25s ease-out both}
@keyframes mui-cc-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-cc-title{font-weight:600}
.mui-cc-pill{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:99px;font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-cc-pill.up{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cc-pill.down{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cc-pill-note{font-weight:500;opacity:.75}
.mui-cc-amount{margin-top:10px;font-size:28px;line-height:1.15;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.mui-cc-currency{font-size:18px;font-weight:600;color:var(--mui-muted);margin-right:1px}
.mui-cc-today{margin-top:4px;font-size:12.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-today strong{color:var(--mui-text);font-weight:600}
.mui-cc-today-sep{margin:0 5px;color:var(--mui-faint)}
.mui-cc-budget{margin-top:14px}
.mui-cc-budget-track{height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cc-budget-fill{display:block;height:100%;border-radius:99px;transition:width .7s ease-out}
.mui-cc-budget-meta{display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-over{color:var(--mui-red);font-weight:600}
.mui-cc-breakdown{margin-top:16px;padding-top:14px;border-top:1px solid var(--mui-border)}
.mui-cc-breakdown-head{font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint);margin-bottom:10px}
.mui-cc-row{display:grid;grid-template-columns:96px 1fr 56px;align-items:center;gap:10px;padding:3px 0}
.mui-cc-row-label{font-size:12.5px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-cc-row-track{height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cc-row-bar{display:block;height:100%;border-radius:99px;transition:width .6s ease-out}
.mui-cc-row-cost{font-size:12.5px;font-weight:500;text-align:right;font-variant-numeric:tabular-nums}
`;
