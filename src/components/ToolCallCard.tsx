import { useEffect, useRef, useState } from "react";
import { muiTokens, formatMs } from "./shared";

export type ToolCallStatus = "running" | "done" | "error";
export interface ToolCallCardProps {
  /** 工具名，如 shell / read_file */
  name: string;
  /** 一行摘要，如「运行 pnpm test」 */
  summary: string;
  status?: ToolCallStatus;
  /** 已耗时（ms）；running 时若不传则内部计时 */
  durationMs?: number;
  /** 调用参数（展开后 JSON 展示） */
  args?: unknown;
  /** 调用结果（展开后展示） */
  result?: unknown;
  /** 错误信息（status=error 时） */
  error?: string;
  onRetry?: () => void;
  defaultOpen?: boolean;
}

function JsonView({ value }: { value: unknown }) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const parts = text.split(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g);
  return (
    <pre className="mui-tcc-json">
      {parts.map((p, i) => {
        if (p === undefined) return null;
        if (p.startsWith('"')) return <span key={i} className="mui-tcc-str">{p}</span>;
        if (/^(true|false|null)$/.test(p)) return <span key={i} className="mui-tcc-kw">{p}</span>;
        if (/^-?\d/.test(p)) return <span key={i} className="mui-tcc-num">{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </pre>
  );
}

export function ToolCallCard(props: ToolCallCardProps) {
  const { name, summary, status = "done", durationMs, args, result, error, onRetry, defaultOpen = false } = props;
  const [open, setOpen] = useState(defaultOpen);
  const [elapsed, setElapsed] = useState(durationMs ?? 0);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (status !== "running") { if (durationMs != null) setElapsed(durationMs); return; }
    startRef.current = Date.now() - (durationMs ?? 0);
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [status, durationMs]);

  const hasDetail = args !== undefined || result !== undefined || !!error;
  return (
    <div className={`mui-anim mui-tcc mui-tcc-${status}`}>
      <style>{muiTokens + css}</style>
      <button type="button" className="mui-tcc-head" onClick={() => hasDetail && setOpen((o) => !o)} aria-expanded={open}>
        <span className="mui-tcc-dot" aria-hidden />
        <span className="mui-tcc-name">{name}</span>
        <span className="mui-tcc-summary">{summary}</span>
        <span className="mui-tcc-time">{formatMs(elapsed)}</span>
        {hasDetail && <span className={`mui-tcc-chev ${open ? "open" : ""}`} aria-hidden>›</span>}
      </button>
      {status === "running" && <div className="mui-tcc-shimmer" aria-hidden />}
      <div className={`mui-tcc-body ${open ? "open" : ""}`}>
        <div className="mui-tcc-body-inner">
          {args !== undefined && (<><div className="mui-tcc-label">参数</div><JsonView value={args} /></>)}
          {result !== undefined && (<><div className="mui-tcc-label">结果</div><JsonView value={result} /></>)}
          {error && <div className="mui-tcc-error">{error}</div>}
          {status === "error" && onRetry && (
            <button type="button" className="mui-tcc-retry" onClick={onRetry}>↻ 重试</button>
          )}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-tcc{position:relative;border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:14px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-text)}
.mui-tcc-head{display:flex;align-items:center;gap:9px;width:100%;padding:11px 14px;background:none;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit}
.mui-tcc-head:hover{background:var(--mui-surface)}
.mui-tcc-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--mui-green)}
.mui-tcc-running .mui-tcc-dot{background:var(--mui-accent);animation:mui-pulse 1.2s ease-in-out infinite}
.mui-tcc-error .mui-tcc-dot{background:var(--mui-red)}
@keyframes mui-pulse{0%,100%{box-shadow:0 0 0 0 var(--mui-accent-soft)}50%{box-shadow:0 0 0 6px var(--mui-accent-soft)}}
.mui-tcc-name{font-family:var(--mui-mono);font-size:12.5px;font-weight:600;padding:2px 8px;border-radius:7px;background:var(--mui-surface-2);border:1px solid var(--mui-border);white-space:nowrap}
.mui-tcc-summary{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted)}
.mui-tcc-time{font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-tcc-chev{color:var(--mui-faint);transition:transform .25s cubic-bezier(.4,0,.2,1);font-size:17px;line-height:1}
.mui-tcc-chev.open{transform:rotate(90deg)}
.mui-tcc-shimmer{height:2px;background:linear-gradient(90deg,transparent,var(--mui-accent),transparent);background-size:200% 100%;animation:mui-shimmer 1.4s linear infinite}
@keyframes mui-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-tcc-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s cubic-bezier(.4,0,.2,1)}
.mui-tcc-body.open{grid-template-rows:1fr}
.mui-tcc-body-inner{overflow:hidden;min-height:0;padding:0 14px}
.mui-tcc-body.open .mui-tcc-body-inner{padding-bottom:13px}
.mui-tcc-label{font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint);margin:10px 0 5px;text-transform:uppercase}
.mui-tcc-json{margin:0;padding:10px 12px;background:var(--mui-surface);border:1px solid var(--mui-border);border-radius:10px;font-family:var(--mui-mono);font-size:12.5px;line-height:1.6;overflow-x:auto;white-space:pre-wrap;word-break:break-word}
.mui-tcc-str{color:var(--mui-green)} .mui-tcc-num{color:var(--mui-amber)} .mui-tcc-kw{color:var(--mui-accent)}
.mui-tcc-error{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--mui-red-soft);color:var(--mui-red);font-size:13px}
.mui-tcc-retry{margin-top:10px;padding:6px 14px;border-radius:9px;border:1px solid var(--mui-border-strong);background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;transition:transform .15s,background .15s}
.mui-tcc-retry:hover{background:var(--mui-surface-2)} .mui-tcc-retry:active{transform:scale(.96)}
`;
