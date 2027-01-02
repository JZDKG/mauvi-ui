// @dependency motion (motion/react)
import { useEffect, useMemo, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

export interface CostBreakdownItem {
  label: string;
  cost: number;
  /** 条形颜色，任意 CSS 颜色值；不传则按顺序取 token 色 */
  color?: string;
}

export interface CostCardLabels {
  monthSpendTitle?: string;
  deltaTooltip?: string;
  vsYesterday?: string;
  monthSpendSr?: (formattedAmount: string) => string;
  todayPrefix?: string;
  yesterdayText?: (formattedAmount: string) => string;
  budgetAria?: string;
  budgetValueText?: (pct: string, overFormatted?: string) => string;
  usedPrefix?: string;
  overBudgetSuffix?: (overFormatted: string) => string;
  budgetTotal?: (budgetFormatted: string) => string;
  breakdownHeading?: string;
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
  labels?: CostCardLabels;
}

const DEFAULT_LABELS: Required<CostCardLabels> = {
  monthSpendTitle: "Monthly Spend",
  deltaTooltip: "Today vs. yesterday",
  vsYesterday: "vs. yesterday",
  monthSpendSr: (formattedAmount) => `Monthly spend ${formattedAmount}`,
  todayPrefix: "Today",
  yesterdayText: (formattedAmount) => `Yesterday ${formattedAmount}`,
  budgetAria: "Budget usage",
  budgetValueText: (pct, overFormatted) =>
    `${pct}% used${overFormatted ? `, over budget by ${overFormatted}` : ""}`,
  usedPrefix: "Used",
  overBudgetSuffix: (overFormatted) => ` · Over by ${overFormatted}`,
  budgetTotal: (budgetFormatted) => `Budget ${budgetFormatted}`,
  breakdownHeading: "By Model",
};

const BAR_COLORS = [
  "var(--mui-blue)",
  "var(--mui-purple)",
  "var(--mui-green)",
  "var(--mui-amber)",
  "var(--mui-red)",
];

const EASE_OUT = muiMotion.ease.out;

export function CostCard({
  monthCost,
  todayCost,
  yesterdayCost,
  budget = 0,
  breakdown = [],
  currency = "$",
  labels,
}: CostCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const hasMonth = monthCost !== undefined && Number.isFinite(monthCost);
  const safeMonth = hasMonth ? Math.max(0, monthCost) : 0;
  const safeToday = todayCost !== undefined && Number.isFinite(todayCost) ? Math.max(0, todayCost) : null;
  const safeYesterday = yesterdayCost !== undefined && Number.isFinite(yesterdayCost) ? Math.max(0, yesterdayCost) : null;
  const safeBudget = Number.isFinite(budget) ? budget : 0;

  const amountMv = useMotionValue(reduceMotion ? safeMonth : 0);
  const amountRef = useRef<HTMLSpanElement>(null);
  const initialAmountRef = useRef((reduceMotion ? safeMonth : 0).toFixed(2));

  useEffect(() => {
    const sync = (v: number) => {
      if (amountRef.current) amountRef.current.textContent = v.toFixed(2);
    };
    sync(amountMv.get());
    return amountMv.on("change", sync);
  }, [amountMv]);

  useEffect(() => {
    if (reduceMotion) {
      amountMv.jump(safeMonth);
      return;
    }
    const ctrl = animate(amountMv, safeMonth, { duration: 0.72, ease: EASE_OUT });
    return () => ctrl.stop();
  }, [safeMonth, reduceMotion, amountMv]);

  const delta =
    safeToday !== null && safeYesterday !== null && safeYesterday > 0 ? ((safeToday - safeYesterday) / safeYesterday) * 100 : null;
  const isFlat = delta !== null && Math.abs(delta) < 0.05;
  const up = delta !== null && delta >= 0.05;

  const budgetPct = safeBudget > 0 ? (safeMonth / safeBudget) * 100 : 0;
  const budgetRatio = Math.min(1, Math.max(0, budgetPct / 100));
  const budgetState = budgetPct > 100 ? "over" : budgetPct > 80 ? "warn" : "ok";
  const budgetColor =
    budgetState === "over"
      ? "var(--mui-red)"
      : budgetState === "warn"
        ? "var(--mui-amber)"
        : "var(--mui-blue)";

  const safeBreakdown = breakdown.map((b) => ({
    ...b,
    cost: Number.isFinite(b.cost) ? Math.max(0, b.cost) : 0,
  }));
  const maxCost = Math.max(...safeBreakdown.map((b) => b.cost), 0);
  const totalBreakdown = safeBreakdown.reduce((sum, b) => sum + b.cost, 0);
  const fmt = (n: number) => `${currency}${(Number.isFinite(n) ? n : 0).toFixed(2)}`;

  return (
    <motion.div
      className="mui-anim mui-cost"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
    >
      <ComponentStyles name="CostCard" css={css} />
      <div className="mui-cost-head">
        <span className="mui-cost-title">{L.monthSpendTitle}</span>
        {delta !== null && (
          <span
            className={`mui-cost-pill ${isFlat ? "flat" : up ? "up" : "down"}`}
            title={L.deltaTooltip}
          >
            <span className="mui-cost-pill-val">
              {isFlat ? "0.0%" : `${up ? "↑" : "↓"} ${Math.abs(delta).toFixed(1)}%`}
            </span>
            <span className="mui-cost-pill-note">{L.vsYesterday}</span>
          </span>
        )}
      </div>

      <div className="mui-cost-amount">
        {hasMonth ? (
          <>
            <span className="mui-cost-sr">{L.monthSpendSr(fmt(safeMonth))}</span>
            <span className="mui-cost-currency" aria-hidden="true">{currency}</span>
            <span ref={amountRef} aria-hidden="true">{initialAmountRef.current}</span>
          </>
        ) : "—"}
      </div>

      {(safeToday !== null || safeYesterday !== null) && (
        <div className="mui-cost-today">
          {safeToday !== null && <>{L.todayPrefix} <strong>{fmt(safeToday)}</strong></>}
          {safeToday !== null && safeYesterday !== null && (
            <span className="mui-cost-today-sep" aria-hidden="true">·</span>
          )}
          {safeYesterday !== null && L.yesterdayText(fmt(safeYesterday))}
        </div>
      )}

      {hasMonth && safeBudget > 0 && (
        <div className="mui-cost-budget">
          <div
            className="mui-cost-budget-track"
            role="progressbar"
            aria-valuenow={Math.min(100, Math.max(0, Math.round(budgetPct)))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={L.budgetValueText(
              budgetPct.toFixed(0),
              budgetPct > 100 ? fmt(safeMonth - safeBudget) : undefined,
            )}
            aria-label={L.budgetAria}
          >
            <motion.span
              className="mui-cost-budget-fill"
              style={{ backgroundColor: budgetColor }}
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: budgetRatio }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.65, ease: EASE_OUT }}
            />
          </div>
          <div className="mui-cost-budget-meta">
            <span>
              {L.usedPrefix} <strong className={`mui-cost-budget-pct ${budgetState}`}>{budgetPct.toFixed(0)}%</strong>
              {budgetState === "over" && (
                <span className="mui-cost-over">{L.overBudgetSuffix(fmt(safeMonth - safeBudget))}</span>
              )}
            </span>
            <span>{L.budgetTotal(fmt(safeBudget))}</span>
          </div>
        </div>
      )}

      {safeBreakdown.length > 0 && (
        <div className="mui-cost-breakdown">
          <div className="mui-cost-breakdown-head">
            <span>{L.breakdownHeading}</span>
            <span className="mui-cost-breakdown-total">{fmt(totalBreakdown)}</span>
          </div>
          <ul className="mui-cost-rows" role="list">
            {safeBreakdown.map((item, i) => {
              const barColor = item.color ?? BAR_COLORS[i % BAR_COLORS.length];
              const ratio = maxCost > 0 ? Math.min(1, Math.max(0, item.cost / maxCost)) : 0;
              const share = totalBreakdown > 0 ? (item.cost / totalBreakdown) * 100 : 0;
              return (
                <li
                  key={`${item.label}-${i}`}
                  className="mui-cost-row"
                  title={`${item.label} · ${fmt(item.cost)} (${share.toFixed(1)}%)`}
                >
                  <span className="mui-cost-row-name">
                    <span className="mui-cost-row-dot" style={{ background: barColor }} aria-hidden="true" />
                    <span className="mui-cost-row-label">{item.label}</span>
                  </span>
                  <span className="mui-cost-row-track" aria-hidden="true">
                    <motion.span
                      className="mui-cost-row-bar"
                      style={{ backgroundColor: barColor }}
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: ratio }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { duration: 0.52, delay: i * 0.05, ease: EASE_OUT }
                      }
                    />
                  </span>
                  <span className="mui-cost-row-cost">{fmt(item.cost)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </motion.div>
  );
}

const css = `
.mui-cost,.mui-cost *{box-sizing:border-box}
.mui-cost{
  
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-cost-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-cost-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cost-title{font-size:14px;font-weight:var(--mui-weight-medium)}
.mui-cost-pill{
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 8px;
  border-radius:99px;
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-cost-pill.up{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cost-pill.down{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cost-pill.flat{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-cost-pill-val{letter-spacing:-.01em}
.mui-cost-pill-note{font-weight:var(--mui-weight-medium)}
.mui-cost-amount{
  display:flex;
  align-items:baseline;
  gap:2px;
  margin-top:10px;
  font-size:30px;
  line-height:1.12;
  font-weight:var(--mui-weight-strong);
  letter-spacing:-.025em;
  font-variant-numeric:tabular-nums;
}
.mui-cost-currency{
  font-size:18px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
}
.mui-cost-today{
  margin-top:5px;
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-cost-today strong{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mui-cost-today-sep{margin:0 6px;color:var(--mui-faint)}
.mui-cost-budget{margin-top:15px}
.mui-cost-budget-track{
  height:7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cost-budget-fill{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cost-budget-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-top:6px;
  font-size:12px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-cost-budget-pct{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-cost-budget-pct.warn{color:var(--mui-amber)}
.mui-cost-budget-pct.over{color:var(--mui-red)}
.mui-cost-over{color:var(--mui-red);font-weight:var(--mui-weight-medium)}
.mui-cost-breakdown{
  margin-top:16px;
  padding-top:14px;
  border-top:1px solid var(--mui-border);
}
.mui-cost-breakdown-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-cost-breakdown-total{
  font-family:var(--mui-mono);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:0;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-cost-rows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.mui-cost-row{
  display:grid;
  grid-template-columns:minmax(84px,112px) 1fr auto;
  align-items:center;
  gap:10px;
  padding:5px 8px;
  margin:0 -8px;
  border-radius:8px;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cost-row:hover{background:var(--mui-surface)}
.mui-cost-row-name{display:flex;align-items:center;gap:7px;min-width:0}
.mui-cost-row-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-cost-row-label{
  min-width:0;
  font-size:12.5px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cost-row:hover .mui-cost-row-label{color:var(--mui-text)}
.mui-cost-row-track{
  height:6px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cost-row-bar{
  display:block;
  width:100%;
  height:100%;
  border-radius:99px;
  transform-origin:left center;
}
.mui-cost-row-cost{
  min-width:56px;
  font-family:var(--mui-mono);
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  text-align:right;
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
@media (prefers-reduced-motion: reduce){
  .mui-cost-budget-fill{transition:background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cost-row,.mui-cost-row-label{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
}
`;
