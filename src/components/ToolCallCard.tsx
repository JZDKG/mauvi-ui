import { memo, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, formatMs, resolveLabels } from "./shared";
import {
  IconArcSpinner, IconCheck, IconCheckCircle, IconChevronDown, IconCopy,
  IconFile, IconPencil, IconRefresh, IconSearch, IconTerminal, IconWrench, IconXCircle,
} from "./icons";

export type ToolCallStatus = "running" | "done" | "error";

export interface ToolCallCardLabels {
  waiting?: string;
  statusRunning?: string;
  statusDone?: string;
  statusError?: string;
  arguments?: string;
  result?: string;
  error?: string;
  showAll?: string;
  showLess?: string;
  retry?: string;
  copySection?: (section: string) => string;
  copiedSection?: (section: string) => string;
  copySectionFailed?: (section: string) => string;
}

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
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnError?: boolean;
  startedAt?: number;
  /** 左侧图标；不传按工具名推断 */
  icon?: ReactNode;
  labels?: ToolCallCardLabels;
}

const DEFAULT_LABELS: Required<ToolCallCardLabels> = {
  waiting: "Waiting for result…",
  statusRunning: "Running",
  statusDone: "Completed",
  statusError: "Failed",
  arguments: "Arguments",
  result: "Result",
  error: "Error",
  showAll: "Show all",
  showLess: "Show less",
  retry: "Retry",
  copySection: (section) => `Copy ${section}`,
  copiedSection: (section) => `Copied ${section}`,
  copySectionFailed: (section) => `Failed to copy ${section}`,
};

function sanitizeDuration(ms?: number): number {
  return ms !== undefined && Number.isFinite(ms) && ms > 0 ? ms : 0;
}

function safeFormatValue(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    const ancestors: object[] = [];
    const json = JSON.stringify(
      value,
      function (_k, v) {
        if (typeof v === "bigint") return v.toString();
        if (typeof v === "object" && v !== null) {
          // JSON.stringify 的 this 是包含当前属性的对象。仅当前路径上的重复引用构成环。
          while (ancestors.length && ancestors[ancestors.length - 1] !== this) ancestors.pop();
          if (ancestors.includes(v)) return "[Circular]";
          ancestors.push(v);
        }
        return v;
      },
      2,
    );
    return json ?? String(value);
  } catch {
    try {
      return String(value);
    } catch {
      return "[Unserializable]";
    }
  }
}

function inferIcon(name: string) {
  if (/shell|bash|exec|run|terminal/i.test(name)) return <IconTerminal size={16} />;
  if (/edit|write|patch/i.test(name)) return <IconPencil size={16} />;
  if (/search|grep|find/i.test(name)) return <IconSearch size={16} />;
  if (/read|file|list|cat/i.test(name)) return <IconFile size={16} />;
  return <IconWrench size={16} />;
}

const JsonView = memo(function JsonView({ text }: { text: string }) {
  const parts = useMemo(
    () => text.split(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g),
    [text],
  );
  return (
    <pre className="mui-tcc-json">
      {parts.map((p, i) => {
        if (p === undefined) return null;
        if (p.startsWith('"')) {
          const isKey = /^\s*:/.test(parts[i + 1] ?? "");
          return <span key={i} className={isKey ? "mui-tcc-key" : "mui-tcc-str"}>{p}</span>;
        }
        if (/^(true|false|null)$/.test(p)) return <span key={i} className="mui-tcc-kw">{p}</span>;
        if (/^-?\d/.test(p)) return <span key={i} className="mui-tcc-num">{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </pre>
  );
});

const DetailBlock = memo(function DetailBlock({
  label,
  value,
  labels,
}: {
  label: string;
  value: unknown;
  labels: Required<ToolCallCardLabels>;
}) {
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [showAll, setShowAll] = useState(false);
  const mountedRef = useRef(true);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const text = useMemo(() => safeFormatValue(value), [value]);
  const long = useMemo(() => text.split("\n").length > 8, [text]);
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    if (!mountedRef.current) return;
    setCopyState(ok ? "ok" : "fail");
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      if (mountedRef.current) setCopyState("idle");
    }, 1500);
  };
  const copyLabel =
    copyState === "ok"
      ? labels.copiedSection(label)
      : copyState === "fail"
        ? labels.copySectionFailed(label)
        : labels.copySection(label);
  return (
    <div className="mui-tcc-block">
      <div className="mui-tcc-labelrow">
        <span className="mui-tcc-label">{label}</span>
        <button
          type="button"
          className={`mui-tcc-copy ${copyState !== "idle" ? copyState : ""}`}
          onClick={copy}
          aria-label={copyLabel}
        >
          {copyState === "ok" ? <IconCheck size={13} /> : <IconCopy size={13} />}
        </button>
        <span className="mui-tcc-sr" role="status" aria-live="polite">
          {copyState === "ok" ? labels.copiedSection(label) : copyState === "fail" ? labels.copySectionFailed(label) : ""}
        </span>
      </div>
      <div className={`mui-tcc-codewrap ${long && !showAll ? "clamped" : ""}`}>
        <JsonView text={text} />
        {long && !showAll && <div className="mui-tcc-fade" aria-hidden />}
      </div>
      {long && (
        <button
          type="button"
          className="mui-tcc-showall"
          aria-expanded={showAll}
          onClick={() => setShowAll((s) => !s)}
        >
          {showAll ? labels.showLess : labels.showAll}
        </button>
      )}
    </div>
  );
});

export function ToolCallCard(props: ToolCallCardProps) {
  const { name, summary, status = "done", durationMs, args, result, error, onRetry, defaultOpen = false, icon, labels } = props;
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const statusLabel = status === "running" ? L.statusRunning : status === "error" ? L.statusError : L.statusDone;
  const [manual, setManual] = useState<boolean>();
  const open = props.open ?? manual ?? (props.openOnError && status === "error" ? true : defaultOpen);
  const [elapsed, setElapsed] = useState(() => sanitizeDuration(durationMs));
  const startRef = useRef(Date.now());
  const panelId = useId();

  useEffect(() => {
    const initial = sanitizeDuration(durationMs);
    if (status !== "running") {
      if (durationMs != null) setElapsed(initial);
      return;
    }
    setElapsed(initial);
    startRef.current = props.startedAt !== undefined && Number.isFinite(props.startedAt)
      ? Math.min(Date.now(), props.startedAt) : Date.now() - initial;
    setElapsed(Date.now() - startRef.current);
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [status, durationMs, props.startedAt]);

  const canRetry = status === "error" && !!onRetry;
  const hasDetail = status === "running" || args !== undefined || result !== undefined || !!error || canRetry;
  const isOpen = hasDetail && open;

  const headContent = (
    <>
      <span className="mui-tcc-icon" aria-hidden>{icon ?? inferIcon(name)}</span>
      <span className="mui-tcc-name">{name}</span>
      <span className="mui-tcc-summary">{summary}</span>
      <span className="mui-tcc-status" role="img" aria-label={statusLabel}>
        {status === "running" && <IconArcSpinner size={16} className="mui-tcc-spin" />}
        {status === "done" && <IconCheckCircle size={16} />}
        {status === "error" && <IconXCircle size={16} />}
      </span>
      <span className="mui-tcc-time">{formatMs(elapsed)}</span>
      {hasDetail && <IconChevronDown size={15} className="mui-tcc-chev" />}
    </>
  );

  return (
    <div className={`mui-anim mui-tcc mui-tcc-${status} ${isOpen ? "open" : ""}`}>
      <ComponentStyles name="ToolCallCard" css={css} />
      {hasDetail ? (
        <button
          type="button"
          className="mui-tcc-head"
          onClick={() => {
            if (props.open === undefined) setManual(!open);
            props.onOpenChange?.(!open);
          }}
          aria-expanded={isOpen}
          aria-controls={panelId}
        >
          {headContent}
        </button>
      ) : (
        <div className="mui-tcc-head is-static">{headContent}</div>
      )}
      <div id={panelId} className="mui-tcc-body" inert={!isOpen}>
        <div className="mui-tcc-body-inner">
          <div className="mui-tcc-detail">
            {args !== undefined && <DetailBlock label={L.arguments} value={args} labels={L} />}
            {result !== undefined && <DetailBlock label={L.result} value={result} labels={L} />}
            {status === "running" && result === undefined && (
              <div className="mui-tcc-waiting" role="status">{L.waiting}</div>
            )}
            {error && (
              <div className="mui-tcc-block">
                <div className="mui-tcc-labelrow"><span className="mui-tcc-label err">{L.error}</span></div>
                <div className="mui-tcc-error-message">{error}</div>
              </div>
            )}
            {canRetry && (
              <button type="button" className="mui-tcc-retry" onClick={() => onRetry?.()}>
                <IconRefresh size={13} /> {L.retry}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 一组工具调用的组头：重叠小方块 + shimmer 文案 + 计时 + 折叠箭头 */
export function ToolCallGroup({ label, durationMs, running, children, defaultOpen = true, open: controlled, onOpenChange }: {
  label: string; durationMs?: number; running?: boolean; children: ReactNode; defaultOpen?: boolean;
  open?: boolean; onOpenChange?: (open: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const open = controlled ?? expanded;
  const [elapsed, setElapsed] = useState(() => sanitizeDuration(durationMs));
  const panelId = useId();
  useEffect(() => {
    const initial = sanitizeDuration(durationMs);
    if (!running) {
      if (durationMs != null) setElapsed(initial);
      return;
    }
    setElapsed(initial);
    const start = Date.now() - initial;
    const t = setInterval(() => setElapsed(Date.now() - start), 100);
    return () => clearInterval(t);
  }, [running, durationMs]);
  return (
    <div className="mui-anim mui-tcg">
      <ComponentStyles name="ToolCallCard" css={css} />
      <button
        type="button"
        className="mui-tcg-head"
        onClick={() => {
          if (controlled === undefined) setExpanded(!open);
          onOpenChange?.(!open);
        }}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="mui-tcg-marks" aria-hidden><i /><i /><i /></span>
        <span className={`mui-tcg-label ${running ? "shimmer" : ""}`}>{label}</span>
        <span className="mui-tcg-time">{formatMs(elapsed)}</span>
        <IconChevronDown size={15} className={`mui-tcg-chev ${open ? "open" : ""}`} />
      </button>
      <div id={panelId} className={`mui-tcg-body ${open ? "open" : ""}`} inert={!open}>
        <div className="mui-tcg-body-inner"><div className="mui-tcg-cards">{children}</div></div>
      </div>
    </div>
  );
}

const css = `
.mui-tcc-waiting{color:var(--mui-muted);font-size:13px;padding:6px 0}
.mui-tcc,.mui-tcc *,.mui-tcg,.mui-tcg *{box-sizing:border-box}
.mui-tcc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-tcc{border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-tcc-head{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0 14px 0 16px;background:none;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcc-head:hover{background:var(--mui-surface)}
.mui-tcc-head:active{background:var(--mui-surface-2)}
.mui-tcc-head:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px;border-radius:var(--mui-radius)}
.mui-tcc-head.is-static{cursor:default}
.mui-tcc-head.is-static:hover,.mui-tcc-head.is-static:active{background:none}
.mui-tcc-icon{flex:none;display:grid;place-items:center;color:var(--mui-icon)}
.mui-tcc-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;font-family:var(--mui-mono);font-size:13px;font-weight:600;white-space:nowrap}
.mui-tcc-summary{flex:1 100 0%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:13px}
.mui-tcc-status{flex:none;display:grid;place-items:center}
.mui-tcc-spin{animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-tcc-time{flex:none;white-space:nowrap;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-tcg .mui-tcc-time{min-width:6ch;text-align:right}
.mui-tcc-chev{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-tcc.open .mui-tcc-chev{transform:rotate(180deg)}
.mui-tcc-body{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-base) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-tcc.open .mui-tcc-body{grid-template-rows:1fr;opacity:1}
.mui-tcc-body-inner{overflow:hidden;min-height:0}
.mui-tcc-detail{padding:2px 16px 16px;display:grid;gap:14px;min-width:0}
.mui-tcc-block{min-width:0}
.mui-tcc-labelrow{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.mui-tcc-label{font-size:10.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--mui-muted)}
.mui-tcc-label.err{color:var(--mui-red)}
.mui-tcc-copy{display:grid;place-items:center;width:28px;height:28px;padding:0;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-icon);cursor:pointer;transition:color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcc-copy:hover{color:var(--mui-text);background:var(--mui-surface)}
.mui-tcc-copy:active{transform:scale(.97)}
.mui-tcc-copy:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-tcc-copy.ok{color:var(--mui-green)}
.mui-tcc-copy.fail{color:var(--mui-red)}
.mui-tcc-codewrap{position:relative;min-width:0}
.mui-tcc-codewrap.clamped{max-height:168px;overflow:hidden}
.mui-tcc-fade{position:absolute;left:1px;right:1px;bottom:1px;height:44px;background:linear-gradient(transparent,var(--mui-surface));border-radius:0 0 11px 11px;pointer-events:none}
.mui-tcc-json{margin:0;padding:14px 16px;background:var(--mui-surface);border:1px solid var(--mui-border);border-radius:12px;font-family:var(--mui-mono);font-size:12.5px;line-height:20px;overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;color:var(--mui-text)}
.mui-tcc-key{color:#404040} [data-theme="dark"] .mui-tcc-key{color:#d4d4d4}
.mui-tcc-str{color:#036791} [data-theme="dark"] .mui-tcc-str{color:#38bdf8}
.mui-tcc-num{color:#c2410c} [data-theme="dark"] .mui-tcc-num{color:#fb923c}
.mui-tcc-kw{color:#7c3aed} [data-theme="dark"] .mui-tcc-kw{color:#a78bfa}
.mui-tcc-showall{justify-self:start;margin-top:6px;min-height:24px;padding:0 2px;border:0;background:none;color:var(--mui-blue);font:inherit;font-size:12.5px;cursor:pointer;border-radius:4px;transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcc-showall:hover{text-decoration:underline}
.mui-tcc-showall:active{transform:scale(.97)}
.mui-tcc-showall:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-tcc-error-message{padding:12px 14px;border-radius:12px;background:var(--mui-red-soft);border:1px solid var(--mui-border);color:var(--mui-red);font-size:13px;line-height:1.55;overflow-wrap:anywhere}
.mui-tcc-retry{justify-self:start;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;transition:background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcc-retry:hover{background:var(--mui-surface-2)}
.mui-tcc-retry:active{transform:scale(.97)}
.mui-tcc-retry:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-tcg{font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-tcg-head{display:flex;align-items:center;gap:9px;width:100%;min-height:32px;padding:4px 6px;background:none;border:0;border-radius:8px;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcg-head:hover{background:var(--mui-surface-2)}
.mui-tcg-head:hover .mui-tcg-label:not(.shimmer){color:var(--mui-text)}
.mui-tcg-head:active{background:var(--mui-bubble)}
.mui-tcg-head:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-tcg-marks{position:relative;flex:none;width:26px;height:16px}
.mui-tcg-marks i{position:absolute;top:2px;width:12px;height:12px;border-radius:3.5px;border:1px solid var(--mui-border-strong);background:var(--mui-bg)}
.mui-tcg-marks i:nth-child(1){left:0;background:#dbeafe}
.mui-tcg-marks i:nth-child(2){left:7px;background:#fef3c7}
.mui-tcg-marks i:nth-child(3){left:14px;background:#dcfce7}
[data-theme="dark"] .mui-tcg-marks i:nth-child(1){background:#1e3a5f}
[data-theme="dark"] .mui-tcg-marks i:nth-child(2){background:#4a3510}
[data-theme="dark"] .mui-tcg-marks i:nth-child(3){background:#14532d}
.mui-tcg-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mui-muted);font-size:13px;transition:color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tcg-label.shimmer{background:linear-gradient(90deg,var(--mui-muted) 35%,var(--mui-text) 50%,var(--mui-muted) 65%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mui-shine 1.8s linear infinite}
@keyframes mui-shine{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-tcg-time{flex:none;white-space:nowrap;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-tcg-chev{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-tcg-chev.open{transform:rotate(180deg)}
.mui-tcg-body{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-base) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-tcg-body.open{grid-template-rows:1fr;opacity:1}
.mui-tcg-body-inner{overflow:hidden;min-height:0}
.mui-tcg-cards{display:grid;gap:8px;padding-top:10px}
@media (prefers-reduced-motion: reduce){
  .mui-tcc-spin,.mui-tcg-label.shimmer{animation:none}
  .mui-tcg-label.shimmer{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--mui-muted)}
  .mui-tcc-chev,.mui-tcg-chev,.mui-tcc-body,.mui-tcg-body{transition:none}
}
@media (forced-colors: active){
  .mui-tcg-label.shimmer{animation:none;background:none;-webkit-background-clip:initial;background-clip:initial;color:CanvasText}
}
`;
