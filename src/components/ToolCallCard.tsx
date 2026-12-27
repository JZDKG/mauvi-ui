import { useEffect, useRef, useState, type ReactNode } from "react";
import { muiTokens, formatMs } from "./shared";
import {
  IconArcSpinner, IconCheck, IconCheckCircle, IconChevronDown, IconCopy,
  IconFile, IconPencil, IconRefresh, IconSearch, IconTerminal, IconWrench, IconXCircle,
} from "./icons";

export type ToolCallStatus = "running" | "done" | "error";
export interface ToolCallCardProps {
  /** 工具名，如 shell / read_file */
  name: string;
  /** 一行摘要，如「运行 pnpm test」 */
  summary: string;
  status?: ToolCallStatus;
  /** 已耗时（ms）；running 时内部计时 */
  durationMs?: number;
  args?: unknown;
  result?: unknown;
  error?: string;
  onRetry?: () => void;
  defaultOpen?: boolean;
  /** 左侧图标；不传按工具名推断 */
  icon?: ReactNode;
}

function inferIcon(name: string) {
  if (/shell|bash|exec|run|terminal/.test(name)) return <IconTerminal size={16} />;
  if (/edit|write|patch/.test(name)) return <IconPencil size={16} />;
  if (/search|grep|find/.test(name)) return <IconSearch size={16} />;
  if (/read|file|list|cat/.test(name)) return <IconFile size={16} />;
  return <IconWrench size={16} />;
}

function JsonView({ value }: { value: unknown }) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const parts = text.split(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g);
  return (
    <pre className="mui-tcc-json">
      {parts.map((p, i) => {
        if (p === undefined) return null;
        if (p.startsWith('"')) {
          const isKey = /^\s*:/.test(parts[i + 1] ?? "") || (parts[i + 1] ?? "").includes(":");
          return <span key={i} className={isKey ? "mui-tcc-key" : "mui-tcc-str"}>{p}</span>;
        }
        if (/^(true|false|null)$/.test(p)) return <span key={i} className="mui-tcc-kw">{p}</span>;
        if (/^-?\d/.test(p)) return <span key={i} className="mui-tcc-num">{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </pre>
  );
}

function DetailBlock({ label, value }: { label: string; value: unknown }) {
  const [copied, setCopied] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const long = text.split("\n").length > 8;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* 静默 */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="mui-tcc-block">
      <div className="mui-tcc-labelrow">
        <span className="mui-tcc-label">{label}</span>
        <button type="button" className={`mui-tcc-copy ${copied ? "ok" : ""}`} onClick={copy} aria-label={`复制 ${label}`}>
          {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
        </button>
      </div>
      <div className={`mui-tcc-codewrap ${long && !showAll ? "clamped" : ""}`}>
        <JsonView value={value} />
        {long && !showAll && <div className="mui-tcc-fade" aria-hidden />}
      </div>
      {long && (
        <button type="button" className="mui-tcc-showall" onClick={() => setShowAll((s) => !s)}>
          {showAll ? "Show less" : "Show all"}
        </button>
      )}
    </div>
  );
}

export function ToolCallCard(props: ToolCallCardProps) {
  const { name, summary, status = "done", durationMs, args, result, error, onRetry, defaultOpen = false, icon } = props;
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
    <div className={`mui-anim mui-tcc mui-tcc-${status} ${open ? "open" : ""}`}>
      <style>{muiTokens + css}</style>
      <button type="button" className="mui-tcc-head" onClick={() => hasDetail && setOpen((o) => !o)} aria-expanded={open}>
        <span className="mui-tcc-icon" aria-hidden>{icon ?? inferIcon(name)}</span>
        <span className="mui-tcc-name">{name}</span>
        <span className="mui-tcc-summary">{summary}</span>
        <span className="mui-tcc-status" aria-hidden>
          {status === "running" && <IconArcSpinner size={16} className="mui-tcc-spin" />}
          {status === "done" && <IconCheckCircle size={16} />}
          {status === "error" && <IconXCircle size={16} />}
        </span>
        <span className="mui-tcc-time">{formatMs(elapsed)}</span>
        {hasDetail && <IconChevronDown size={15} className="mui-tcc-chev" />}
      </button>
      <div className="mui-tcc-body">
        <div className="mui-tcc-body-inner">
          <div className="mui-tcc-detail">
            {args !== undefined && <DetailBlock label="Arguments" value={args} />}
            {result !== undefined && <DetailBlock label="Result" value={result} />}
            {error && (
              <div className="mui-tcc-block">
                <div className="mui-tcc-labelrow"><span className="mui-tcc-label err">Error</span></div>
                <div className="mui-tcc-error">{error}</div>
              </div>
            )}
            {status === "error" && onRetry && (
              <button type="button" className="mui-tcc-retry" onClick={onRetry}>
                <IconRefresh size={13} /> 重试
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 一组工具调用的组头：重叠小方块 + shimmer 文案 + 计时 + 折叠箭头 */
export function ToolCallGroup({ label, durationMs, running, children, defaultOpen = true }: {
  label: string; durationMs?: number; running?: boolean; children: ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [elapsed, setElapsed] = useState(durationMs ?? 0);
  useEffect(() => {
    if (!running) { if (durationMs != null) setElapsed(durationMs); return; }
    const start = Date.now() - (durationMs ?? 0);
    const t = setInterval(() => setElapsed(Date.now() - start), 100);
    return () => clearInterval(t);
  }, [running, durationMs]);
  return (
    <div className="mui-anim mui-tcg">
      <style>{muiTokens + css}</style>
      <button type="button" className="mui-tcg-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="mui-tcg-marks" aria-hidden><i /><i /><i /></span>
        <span className={`mui-tcg-label ${running ? "shimmer" : ""}`}>{label}</span>
        <span className="mui-tcg-time">{formatMs(elapsed)}</span>
        <IconChevronDown size={15} className={`mui-tcg-chev ${open ? "open" : ""}`} />
      </button>
      <div className={`mui-tcg-body ${open ? "open" : ""}`}>
        <div className="mui-tcg-body-inner"><div className="mui-tcg-cards">{children}</div></div>
      </div>
    </div>
  );
}

const css = `
.mui-tcc{border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-tcc-head{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 14px 0 16px;background:none;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:background .15s ease-out}
.mui-tcc-head:hover{background:var(--mui-surface)}
.mui-tcc-head:active{background:var(--mui-surface-2)}
.mui-tcc-icon{flex:none;display:grid;place-items:center;color:var(--mui-icon)}
.mui-tcc-name{font-family:var(--mui-mono);font-size:13px;font-weight:600;white-space:nowrap}
.mui-tcc-summary{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:13px}
.mui-tcc-status{flex:none;display:grid;place-items:center}
.mui-tcc-spin{animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-tcc-time{flex:none;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-tcc-chev{flex:none;color:var(--mui-faint);transition:transform .2s ease-out}
.mui-tcc.open .mui-tcc-chev{transform:rotate(180deg)}
.mui-tcc-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .26s ease-out}
.mui-tcc.open .mui-tcc-body{grid-template-rows:1fr}
.mui-tcc-body-inner{overflow:hidden;min-height:0}
.mui-tcc-detail{padding:2px 16px 16px;display:grid;gap:14px}
.mui-tcc-labelrow{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.mui-tcc-label{font-size:10.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--mui-muted)}
.mui-tcc-label.err{color:var(--mui-red)}
.mui-tcc-copy{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-icon);cursor:pointer;transition:color .15s,background .15s,transform .15s}
.mui-tcc-copy:hover{color:var(--mui-text);background:var(--mui-surface)}
.mui-tcc-copy:active{transform:scale(.97)}
.mui-tcc-copy.ok{color:var(--mui-green)}
.mui-tcc-codewrap{position:relative}
.mui-tcc-codewrap.clamped{max-height:168px;overflow:hidden}
.mui-tcc-fade{position:absolute;left:0;right:0;bottom:0;height:44px;background:linear-gradient(transparent,var(--mui-surface));border-radius:0 0 12px 12px;pointer-events:none}
.mui-tcc-json{margin:0;padding:14px 16px;background:var(--mui-surface);border:1px solid var(--mui-border);border-radius:12px;font-family:var(--mui-mono);font-size:12.5px;line-height:20px;overflow-x:auto;white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-tcc-key{color:#404040} [data-theme="dark"] .mui-tcc-key{color:#d4d4d4}
.mui-tcc-str{color:#0284c7} [data-theme="dark"] .mui-tcc-str{color:#38bdf8}
.mui-tcc-num{color:#ea580c} [data-theme="dark"] .mui-tcc-num{color:#fb923c}
.mui-tcc-kw{color:#7c3aed} [data-theme="dark"] .mui-tcc-kw{color:#a78bfa}
.mui-tcc-showall{justify-self:start;margin-top:6px;padding:0;border:0;background:none;color:var(--mui-blue);font:inherit;font-size:12.5px;cursor:pointer}
.mui-tcc-showall:hover{text-decoration:underline}
.mui-tcc-error{padding:12px 14px;border-radius:12px;background:var(--mui-red-soft);border:1px solid var(--mui-border);color:var(--mui-red);font-size:13px;line-height:1.55}
.mui-tcc-retry{justify-self:start;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;transition:background .15s,transform .15s}
.mui-tcc-retry:hover{background:var(--mui-surface-2)} .mui-tcc-retry:active{transform:scale(.97)}
.mui-tcg{font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-tcg-head{display:flex;align-items:center;gap:9px;width:100%;padding:4px 2px;background:none;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit}
.mui-tcg-marks{position:relative;flex:none;width:26px;height:16px}
.mui-tcg-marks i{position:absolute;top:2px;width:12px;height:12px;border-radius:3.5px;border:1px solid var(--mui-border-strong);background:var(--mui-bg)}
.mui-tcg-marks i:nth-child(1){left:0;background:#dbeafe}
.mui-tcg-marks i:nth-child(2){left:7px;background:#fef3c7}
.mui-tcg-marks i:nth-child(3){left:14px;background:#dcfce7}
[data-theme="dark"] .mui-tcg-marks i:nth-child(1){background:#1e3a5f}
[data-theme="dark"] .mui-tcg-marks i:nth-child(2){background:#4a3510}
[data-theme="dark"] .mui-tcg-marks i:nth-child(3){background:#14532d}
.mui-tcg-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:13px}
.mui-tcg-label.shimmer{background:linear-gradient(90deg,var(--mui-muted) 35%,var(--mui-text) 50%,var(--mui-muted) 65%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mui-shine 1.8s linear infinite}
@keyframes mui-shine{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-tcg-time{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-tcg-chev{color:var(--mui-faint);transition:transform .2s ease-out}
.mui-tcg-chev.open{transform:rotate(180deg)}
.mui-tcg-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .26s ease-out}
.mui-tcg-body.open{grid-template-rows:1fr}
.mui-tcg-body-inner{overflow:hidden;min-height:0}
.mui-tcg-cards{display:grid;gap:8px;padding-top:10px}
`;
