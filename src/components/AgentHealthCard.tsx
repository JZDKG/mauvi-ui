import { useId, useState } from "react";
import { muiTokens } from "./shared";
import { IconChevronDown } from "./icons";

export type HealthRunStatus = "success" | "failed" | "retry";

export interface HealthRun {
  status: HealthRunStatus;
  label?: string;
  detail?: string;
}

export interface HealthError {
  title: string;
  time: string;
}

export interface AgentHealthCardProps {
  name?: string;
  /** 成功率，百分比数值，如 94.6 */
  successRate?: number;
  /** 平均响应文案，如「1.8s」 */
  avgResponse?: string;
  /** 错误率，百分比数值，如 3.2 */
  errorRate?: number;
  runs?: HealthRun[];
  errors?: HealthError[];
}

const DEFAULT_RUNS: HealthRun[] = [
  { status: "success", label: "09:02", detail: "整理会话摘要 · 1.6s" },
  { status: "success", label: "09:14", detail: "补组件演示数据 · 2.1s" },
  { status: "success", label: "09:31", detail: "类型检查通过 · 0.9s" },
  { status: "retry", label: "09:47", detail: "网络抖动，重试后成功" },
  { status: "success", label: "10:05", detail: "更新展示页 · 1.8s" },
  { status: "success", label: "10:22", detail: "回复额度查询 · 1.2s" },
  { status: "failed", label: "10:40", detail: "GitHub 接口超时（30s）" },
  { status: "success", label: "11:03", detail: "生成每日文章 · 3.4s" },
  { status: "success", label: "11:19", detail: "修复终端乱码 · 2.6s" },
  { status: "success", label: "11:36", detail: "同步组件库索引 · 1.1s" },
  { status: "retry", label: "12:02", detail: "限流 429，退避重试成功" },
  { status: "success", label: "12:18", detail: "审查 PR #12 · 2.9s" },
  { status: "success", label: "12:41", detail: "部署 gh-pages · 1.7s" },
  { status: "success", label: "13:05", detail: "回答作息提醒 · 0.8s" },
];

const DEFAULT_ERRORS: HealthError[] = [
  { title: "GitHub 接口超时：GET /repos/JZDKG/mauvi-ui", time: "10:40" },
  { title: "模型限流 429，已自动退避重试", time: "12:02" },
  { title: "终端子进程退出码 1（tsc 类型错误）", time: "昨天 22:17" },
];

const RUN_LABEL: Record<HealthRunStatus, string> = {
  success: "成功",
  failed: "失败",
  retry: "重试后成功",
};

type HealthLevel = "healthy" | "degraded" | "critical";
const LEVEL_LABEL: Record<HealthLevel, string> = {
  healthy: "健康",
  degraded: "轻微降级",
  critical: "异常",
};

const clampPct = (v: number) => (Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0);

function healthLevel(successRate: number, errorRate: number): HealthLevel {
  if (successRate >= 95 && errorRate < 2) return "healthy";
  if (successRate >= 85 && errorRate < 8) return "degraded";
  return "critical";
}

export function AgentHealthCard({
  name = "Mauvi 主 Agent",
  successRate = 94.6,
  avgResponse = "1.8s",
  errorRate = 3.2,
  runs = DEFAULT_RUNS,
  errors = DEFAULT_ERRORS,
}: AgentHealthCardProps) {
  const [open, setOpen] = useState(false);
  const errorsPanelId = useId();
  const safeSuccess = clampPct(successRate);
  const safeError = clampPct(errorRate);
  const level = healthLevel(safeSuccess, safeError);

  const metrics = [
    { label: "成功率", value: `${safeSuccess.toFixed(1)}%` },
    { label: "平均响应", value: avgResponse },
    { label: "错误率", value: `${safeError.toFixed(1)}%` },
  ];

  return (
    <div className="mui-anim mui-ahc">
      <style>{muiTokens + css}</style>
      <div className="mui-ahc-head">
        <span className="mui-ahc-name">{name}</span>
        <span className={`mui-ahc-level ${level}`}>
          <i className="mui-ahc-level-dot" aria-hidden />
          {LEVEL_LABEL[level]}
        </span>
      </div>

      <div className="mui-ahc-metrics">
        {metrics.map((m) => (
          <div key={m.label} className="mui-ahc-metric">
            <div className="mui-ahc-metric-value">{m.value}</div>
            <div className="mui-ahc-metric-label">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="mui-ahc-runs-head">
        <span>近 {runs.length} 次运行</span>
        <span className="mui-ahc-legend">
          <i className="success" aria-hidden />成功 <i className="retry" aria-hidden />重试 <i className="failed" aria-hidden />失败
        </span>
      </div>
      {runs.length === 0 ? (
        <div className="mui-ahc-empty">暂无运行记录</div>
      ) : (
        <div className="mui-ahc-bars">
          {runs.map((run, i) => (
            <button
              key={i}
              type="button"
              className={`mui-ahc-bar ${run.status}`}
              style={{ animationDelay: `${i * 30}ms` }}
              aria-label={`${run.label ?? `第 ${i + 1} 次`} ${RUN_LABEL[run.status]}${run.detail ? `，${run.detail}` : ""}`}
            >
              <span className="mui-ahc-tooltip" aria-hidden>
                <strong>
                  {run.label ? `${run.label} · ` : ""}
                  {RUN_LABEL[run.status]}
                </strong>
                {run.detail && <span>{run.detail}</span>}
              </span>
            </button>
          ))}
        </div>
      )}

      {errors.length > 0 && (
        <>
          <button
            type="button"
            className="mui-ahc-errors-toggle"
            aria-expanded={open}
            aria-controls={errorsPanelId}
            onClick={() => setOpen((v) => !v)}
          >
            <span>最近错误</span>
            <span className="mui-ahc-errors-count">{errors.length}</span>
            <IconChevronDown size={15} className={`mui-ahc-chevron ${open ? "open" : ""}`} />
          </button>
          <div
            id={errorsPanelId}
            className={`mui-ahc-fold ${open ? "open" : ""}`}
            aria-hidden={!open || undefined}
            inert={!open}
          >
            <div className="mui-ahc-fold-inner">
              <div className="mui-ahc-errors">
                {errors.map((err, i) => (
                  <div key={i} className="mui-ahc-error">
                    <i className="mui-ahc-error-dot" aria-hidden />
                    <span className="mui-ahc-error-title">{err.title}</span>
                    <span className="mui-ahc-error-time">{err.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const css = `
.mui-ahc{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ahc-in .3s ease-out both}
@keyframes mui-ahc-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-ahc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mui-ahc-name{font-weight:600}
.mui-ahc-level{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:600}
.mui-ahc-level-dot{width:7px;height:7px;border-radius:50%;background:currentColor}
.mui-ahc-level.healthy{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ahc-level.degraded{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ahc-level.critical{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ahc-metrics{display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;padding:12px 0;border-top:1px solid var(--mui-border);border-bottom:1px solid var(--mui-border)}
.mui-ahc-metric{padding:0 14px}
.mui-ahc-metric:first-child{padding-left:0}
.mui-ahc-metric + .mui-ahc-metric{border-left:1px solid var(--mui-border)}
.mui-ahc-metric-value{font-size:24px;line-height:1.2;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.mui-ahc-metric-label{margin-top:2px;font-size:12px;color:var(--mui-muted)}
.mui-ahc-runs-head{display:flex;align-items:center;justify-content:space-between;margin-top:14px;font-size:12.5px;font-weight:600}
.mui-ahc-legend{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:500;color:var(--mui-muted)}
.mui-ahc-legend i{width:7px;height:7px;border-radius:2px;margin-left:7px}
.mui-ahc-legend i:first-child{margin-left:0}
.mui-ahc-legend i.success{background:var(--mui-green)}
.mui-ahc-legend i.retry{background:var(--mui-amber)}
.mui-ahc-legend i.failed{background:var(--mui-red)}
.mui-ahc-empty{margin-top:8px;padding:10px 12px;border:1px dashed var(--mui-border-strong);border-radius:8px;font-size:12.5px;color:var(--mui-muted);text-align:center}
.mui-ahc-bars{display:flex;align-items:flex-end;gap:4px;height:44px;margin-top:8px;padding-top:16px}
.mui-ahc-bar{position:relative;flex:1;min-width:0;height:28px;padding:0;border:0;border-radius:4px;font:inherit;cursor:pointer;transform-origin:bottom;transition:transform .18s ease-out,opacity .18s;animation:mui-ahc-bar-in .3s ease-out both}
@keyframes mui-ahc-bar-in{from{opacity:0;transform:scaleY(.3)}to{opacity:1;transform:scaleY(1)}}
.mui-ahc-bar.success{background:var(--mui-green)}
.mui-ahc-bar.retry{background:var(--mui-amber);height:20px}
.mui-ahc-bar.failed{background:var(--mui-red);height:14px}
.mui-ahc-bar:hover,.mui-ahc-bar:focus-visible{transform:scaleY(1.18) scaleX(1.12);z-index:10}
.mui-ahc-bar:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ahc-tooltip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translate(-50%,3px);display:flex;flex-direction:column;gap:1px;width:max-content;max-width:200px;padding:6px 9px;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);font:inherit;font-size:11.5px;line-height:1.45;text-align:left;white-space:normal;opacity:0;pointer-events:none;transition:opacity .16s ease-out,transform .16s ease-out;z-index:2;box-shadow:var(--mui-shadow)}
.mui-ahc-tooltip span{opacity:.75}
.mui-ahc-bar:hover .mui-ahc-tooltip,.mui-ahc-bar:focus-visible .mui-ahc-tooltip{opacity:1;transform:translate(-50%,0)}
.mui-ahc-bar:first-child .mui-ahc-tooltip{left:0;transform:translate(0,3px)}
.mui-ahc-bar:first-child:hover .mui-ahc-tooltip,.mui-ahc-bar:first-child:focus-visible .mui-ahc-tooltip{transform:translate(0,0)}
.mui-ahc-bar:last-child .mui-ahc-tooltip{left:auto;right:0;transform:translate(0,3px)}
.mui-ahc-bar:last-child:hover .mui-ahc-tooltip,.mui-ahc-bar:last-child:focus-visible .mui-ahc-tooltip{transform:translate(0,0)}
.mui-ahc-errors-toggle{display:flex;align-items:center;gap:7px;width:100%;margin-top:14px;padding:8px 2px 2px;border:0;border-top:1px solid var(--mui-border);background:transparent;color:inherit;cursor:pointer;font:inherit;font-size:13px;font-weight:600;transition:color .15s}
.mui-ahc-errors-toggle:hover{color:var(--mui-muted)}
.mui-ahc-errors-toggle:active{transform:scale(.995)}
.mui-ahc-errors-toggle:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;border-radius:6px}
.mui-ahc-errors-count{padding:0 6px;border-radius:99px;background:var(--mui-red-soft);color:var(--mui-red);font-size:11px;font-weight:600;line-height:16px;font-variant-numeric:tabular-nums}
.mui-ahc-chevron{margin-left:auto;color:var(--mui-faint);transition:transform .22s ease-out}
.mui-ahc-chevron.open{transform:rotate(180deg)}
.mui-ahc-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease-out}
.mui-ahc-fold.open{grid-template-rows:1fr}
.mui-ahc-fold-inner{overflow:hidden;min-height:0}
.mui-ahc-errors{padding:8px 2px 2px;display:flex;flex-direction:column}
.mui-ahc-error{display:flex;align-items:baseline;gap:9px;padding:5px 0;font-size:13px}
.mui-ahc-error-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--mui-red);transform:translateY(-1px)}
.mui-ahc-error-title{flex:1;min-width:0;color:var(--mui-muted)}
.mui-ahc-error-time{flex:none;color:var(--mui-faint);font-size:12px;font-variant-numeric:tabular-nums}
`;
