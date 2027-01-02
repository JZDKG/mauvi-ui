import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  memo,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ComponentStyles, formatMs, resolveLabels, usePendingAction } from "./shared";
import {
  IconArcSpinner,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconCopy,
  IconFile,
  IconPencil,
  IconRefresh,
  IconSearch,
  IconTerminal,
  IconWrench,
  IconXCircle,
} from "./icons";

export type ToolCallStatus = "running" | "done" | "error" | "approval" | "answer";

export interface ToolCallCardLabels {
  waiting?: string;
  statusRunning?: string;
  statusDone?: string;
  statusError?: string;
  statusApproval?: string;
  statusAnswer?: string;
  retryFailed?: string;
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

export interface ToolCallCardProps extends ToolLayout {
  /** Host-supplied read-only question history or additional details. */
  detail?: ReactNode;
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
  statusApproval: "Awaiting approval",
  statusAnswer: "Awaiting answer",
  retryFailed: "Retry failed. Try again.",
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
          return (
            <span key={i} className={isKey ? "mui-tcc-key" : "mui-tcc-str"}>
              {p}
            </span>
          );
        }
        if (/^(true|false|null)$/.test(p))
          return (
            <span key={i} className="mui-tcc-kw">
              {p}
            </span>
          );
        if (/^-?\d/.test(p))
          return (
            <span key={i} className="mui-tcc-num">
              {p}
            </span>
          );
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
          {copyState === "ok"
            ? labels.copiedSection(label)
            : copyState === "fail"
              ? labels.copySectionFailed(label)
              : ""}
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

interface ToolLayout {
  variant?: "default" | "compact";
  locale?: "en" | "zh";
}

const Layout = createContext<ToolLayout>({});

function compactTime(ms: number, running: boolean) {
  return running ? (Math.floor(ms / 100) / 10).toFixed(1) + "s" : formatMs(ms);
}

function toolGlyph(name: string) {
  if (/search|grep|find/i.test(name))
    return (
      <svg viewBox="0 0 16 16">
        <circle cx="7" cy="7" r="4.25" />
        <path d="m10.25 10.25 3 3" />
      </svg>
    );
  if (/fetch|read|file/i.test(name))
    return (
      <svg viewBox="0 0 16 16">
        <path d="M4 2.75h5l3 3v7.5H4z" />
        <path d="M9 2.75v3h3M6 9h4M6 11h3" />
      </svg>
    );
  if (/crm|query|sql/i.test(name))
    return (
      <svg viewBox="0 0 16 16">
        <ellipse cx="8" cy="4" rx="4.75" ry="1.75" />
        <path d="M3.25 4v8c0 .97 2.13 1.75 4.75 1.75s4.75-.78 4.75-1.75V4M3.25 8c0 .97 2.13 1.75 4.75 1.75S12.75 8.97 12.75 8" />
      </svg>
    );
  return inferIcon(name);
}

const chevron = (
  <svg className="mtc-chevron" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3.5 5.25 6 7.75l2.5-2.5" />
  </svg>
);
const failure = (
  <svg className="mtc-err" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="7" />
    <path d="M8 4.9v3.5M8 10.9v.1" />
  </svg>
);

function highlight(text: string) {
  const tokens = /"(?:[^"\\]|\\.)*"|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  const output: ReactNode[] = [];
  let offset = 0;
  for (const match of text.matchAll(tokens)) {
    const value = match[0],
      i = match.index!;
    const between = text.slice(offset, i);
    // Keep the JSON delimiter and following whitespace as separate text runs.
    if (between.startsWith(":")) output.push(":", between.slice(1));
    else output.push(between);
    offset = i + value.length;
    const kind =
      value[0] === '"' ? (/^\s*:/.test(text.slice(offset)) ? "key" : "str") : /^[-\d]/.test(value) ? "num" : "lit";
    output.push(
      <span key={i} className={"mtc-t-" + kind}>
        {value}
      </span>,
    );
  }
  output.push(text.slice(offset));
  return output;
}

function CompactBlock({
  label,
  value,
  labels: L,
  zh,
  pending,
}: {
  label: string;
  value?: unknown;
  labels: Required<ToolCallCardLabels>;
  zh: boolean;
  pending?: string;
}) {
  const text = useMemo(() => safeFormatValue(value), [value]);
  const content = useMemo(() => (typeof value === "string" ? text : highlight(text)), [text, value]);
  const [expanded, expand] = useState(false);
  const [copy, setCopy] = useState<"ok" | "failed">();
  const pre = useRef<HTMLPreElement>(null);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const node = pre.current;
    if (!node) return;
    const update = () => setLong(node.scrollHeight > 220);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node.firstElementChild!);
    return () => observer.disconnect();
  }, [text, pending]);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("ok");
    } catch {
      setCopy("failed");
    }
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setCopy(undefined), 1400);
  }
  const title =
    copy === "ok"
      ? zh
        ? "已复制"
        : "Copied"
      : copy === "failed"
        ? L.copySectionFailed(label)
        : L.copySection(label.toLowerCase());
  return (
    <div className="mtc-section">
      <div className="mtc-section-head">
        <span className="mtc-label">{label}</span>
        {!pending && (
          <button
            type="button"
            className="mtc-copy"
            data-copied={copy === "ok" || undefined}
            onClick={copyValue}
            aria-label={title}
            title={title}
          >
            <svg className="mtc-copy-icon" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="5.5" y="5.5" width="8.5" height="8.5" rx="2" />
              <path d="M10.5 3.75v-.25A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5h.25" />
            </svg>
            <svg className="mtc-copy-done" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.4 6.6 11.3 12.5 4.9" pathLength="1" />
            </svg>
            {copy === "failed" && (
              <span className="mtc-sr" role="status">
                {title}
              </span>
            )}
          </button>
        )}
      </div>
      {pending ? (
        <p className="mtc-pending">{pending}</p>
      ) : (
        <pre
          ref={pre}
          className="mtc-code"
          data-capped={(long && !expanded) || undefined}
          data-scroll={(long && expanded) || undefined}
          style={{ maxHeight: long ? (expanded ? 640 : 220) : undefined }}
        >
          <code>{content}</code>
        </pre>
      )}
      {long && !pending && (
        <button type="button" className="mtc-more" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {expanded ? L.showLess : L.showAll}
        </button>
      )}
    </div>
  );
}

const zhLabels: ToolCallCardLabels = {
  waiting: "等待结果…",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusError: "失败",
  arguments: "参数",
  result: "结果",
  error: "错误",
  showAll: "显示全部",
  showLess: "收起",
  retry: "重试",
  copySection: (s) => "复制" + s,
  copySectionFailed: (s) => "复制" + s + "失败",
  copiedSection: (s) => "已复制" + s,
  statusApproval: "待审批",
  statusAnswer: "待回答",
  retryFailed: "重试失败，请再试一次",
};

export function ToolCallCard(props: ToolCallCardProps) {
  const {
    name,
    summary,
    status = "done",
    durationMs,
    args,
    result,
    error,
    onRetry,
    defaultOpen = false,
    icon,
    labels,
  } = props;
  const group = useContext(Layout);
  const compact = (props.variant ?? group.variant) === "compact";
  const zh = (props.locale ?? group.locale) === "zh";
  const retry = usePendingAction();
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, zh ? { ...zhLabels, ...labels } : labels), [labels, zh]);
  const waiting = status === "approval" || status === "answer";
  const statusLabel =
    status === "approval"
      ? L.statusApproval
      : status === "answer"
        ? L.statusAnswer
        : status === "running"
          ? L.statusRunning
          : status === "error"
            ? L.statusError
            : L.statusDone;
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
    startRef.current =
      props.startedAt !== undefined && Number.isFinite(props.startedAt)
        ? Math.min(Date.now(), props.startedAt)
        : Date.now() - initial;
    setElapsed(Date.now() - startRef.current);
    const t = setInterval(() => setElapsed(Date.now() - startRef.current), 100);
    return () => clearInterval(t);
  }, [status, durationMs, props.startedAt]);

  const canRetry = status === "error" && !!onRetry;
  const hasDetail =
    props.detail != null ||
    status === "running" ||
    args !== undefined ||
    result !== undefined ||
    !!error ||
    canRetry;
  const isOpen = hasDetail && open;

  const toggle = () => {
    if (props.open === undefined) setManual(!open);
    props.onOpenChange?.(!open);
  };
  const runRetry = () => void retry.run(() => onRetry?.());
  if (compact) {
    const announcement = zh ? statusLabel : status === "done" ? "finished" : statusLabel.toLowerCase();
    const hint = waiting && props.detail == null ? statusLabel : status === "running" ? L.waiting : undefined;
    const head = (
      <>
        <span className="mtc-icon" aria-hidden="true">
          {icon ?? toolGlyph(name)}
        </span>
        <span className="mtc-main">
          <code className="mtc-name" title={name}>
            {name}
          </code>
          <span className="mtc-summary" dir="auto" title={summary}>
            {summary}
          </span>
        </span>
        <span key={status} className="mtc-status">
          {status === "running" ? (
            <svg className="mtc-spinner" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 2a6 6 0 0 1 6 6" />
            </svg>
          ) : status === "done" ? (
            <svg className="mtc-ok" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="7" />
              <path d="M5.1 8.2 7.1 10.1 10.9 6" pathLength="1" />
            </svg>
          ) : status === "error" ? (
            failure
          ) : null}
          <span className="mtc-time">
            {waiting || status === "error" ? statusLabel : compactTime(elapsed, status === "running")}
          </span>
        </span>
        {hasDetail && chevron}
      </>
    );
    return (
      <div
        className="mui-anim mtc"
        data-status={status === "done" ? "success" : status}
        data-open={isOpen || undefined}
      >
        <ComponentStyles name="ToolCallCard" css={css} />
        <span className="mtc-sr" role="status" aria-live="polite">
          {name + " " + announcement + (error && status === "error" ? ": " + error : "")}
        </span>
        {hasDetail ? (
          <button
            type="button"
            className="mtc-head"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={toggle}
          >
            {head}
          </button>
        ) : (
          <div className="mtc-head">{head}</div>
        )}
        <div className="mtc-body" id={panelId} inert={!isOpen}>
          <div className="mtc-clip">
            <div className="mtc-sections">
              {status === "error" && (
                <div className="mtc-error">
                  {failure}
                  <p className="mtc-error-text" dir="auto">
                    {error || L.statusError}
                  </p>
                  {canRetry && (
                    <button type="button" className="mtc-retry" disabled={retry.busy} onClick={runRetry}>
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.77" />
                        <path d="M2.5 2.5v2.75h2.75" />
                      </svg>
                      {L.retry}
                    </button>
                  )}
                </div>
              )}
              {canRetry && retry.failed && (
                <span role="status" className="mtc-pending">
                  {L.retryFailed}
                </span>
              )}
              {args !== undefined && <CompactBlock label={L.arguments} value={args} labels={L} zh={zh} />}
              {(result !== undefined || hint) && (
                <CompactBlock
                  label={L.result}
                  value={result}
                  labels={L}
                  zh={zh}
                  pending={result === undefined ? hint : undefined}
                />
              )}
              {props.detail}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const headContent = (
    <>
      <span className="mui-tcc-icon" aria-hidden>
        {icon ?? inferIcon(name)}
      </span>
      <span className="mui-tcc-name">{name}</span>
      <span className="mui-tcc-summary">{summary}</span>
      {waiting ? (
        <span className="mtg-wait">{statusLabel}</span>
      ) : (
        <span className="mui-tcc-status" role="img" aria-label={statusLabel}>
          {status === "running" && <IconArcSpinner size={16} className="mui-tcc-spin" />}
          {status === "done" && <IconCheckCircle size={16} />}
          {status === "error" && <IconXCircle size={16} />}
        </span>
      )}
      {!waiting && <span className="mui-tcc-time">{formatMs(elapsed)}</span>}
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
          onClick={toggle}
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
              <div className="mui-tcc-waiting" role="status">
                {L.waiting}
              </div>
            )}
            {error && (
              <div className="mui-tcc-block">
                <div className="mui-tcc-labelrow">
                  <span className="mui-tcc-label err">{L.error}</span>
                </div>
                <div className="mui-tcc-error-message">{error}</div>
              </div>
            )}
            {props.detail}
            {canRetry && retry.failed && (
              <span role="status" className="mui-tcc-waiting">
                {L.retryFailed}
              </span>
            )}
            {canRetry && (
              <button type="button" className="mui-tcc-retry" onClick={runRetry} disabled={retry.busy}>
                <IconRefresh size={13} /> {L.retry}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface ToolCallGroupProps extends ToolLayout {
  label: string;
  durationMs?: number;
  running?: boolean;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Counts direct cards and cards inside fragments. Compact groups show counts by default. */
  showCounts?: boolean;
}

function collectCards(children: ReactNode) {
  const cards: React.ReactElement<ToolCallCardProps>[] = [];
  function visit(node: ReactNode) {
    if (!isValidElement<ToolCallCardProps>(node)) return;
    if (node.type === ToolCallCard) cards.push(node);
    else if (node.type === Fragment) Children.forEach((node.props as { children?: ReactNode }).children, visit);
  }
  Children.forEach(children, visit);
  return cards;
}

export function ToolCallGroup({
  label,
  durationMs,
  running: active,
  children,
  defaultOpen = true,
  open: controlled,
  onOpenChange,
  locale,
  variant = "default",
  showCounts,
}: ToolCallGroupProps) {
  const cards = collectCards(children);
  const count = (status: ToolCallStatus) => cards.filter((c) => c.props.status === status).length;
  const approval = count("approval"),
    answer = count("answer"),
    failed = count("error");
  const zh = locale === "zh";
  const running =
    (active ?? (variant === "compact" && count("running") > 0)) && (!(approval || answer) || count("running") > 0);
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
  const counts = (
    <>
      {failed > 0 && (
        <span className="mtg-failed">
          {"· "}
          {failed}
          {zh ? " 失败" : " failed"}
        </span>
      )}
      {approval > 0 && (
        <span className="mtg-wait">{"· " + approval + (zh ? " 待审批" : " awaiting approval")}</span>
      )}
      {answer > 0 && <span className="mtg-wait">{"· " + answer + (zh ? " 待回答" : " awaiting answer")}</span>}
    </>
  );
  if (variant === "compact") {
    const announced = [
      label,
      failed ? failed + (zh ? " 失败" : " failed") : "",
      approval ? approval + (zh ? " 待审批" : " awaiting approval") : "",
      answer ? answer + (zh ? " 待回答" : " awaiting answer") : "",
    ]
      .filter(Boolean)
      .join(zh ? "，" : ", ");
    return (
      <div className="mui-anim mtg" data-running={running || undefined} data-open={open || undefined}>
        <ComponentStyles name="ToolCallCard" css={css} />
        <span className="mtc-sr" role="status" aria-live="polite">
          {announced}
        </span>
        <button
          type="button"
          className="mtg-head"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            if (controlled === undefined) setExpanded(!open);
            onOpenChange?.(!open);
          }}
        >
          <span className="mtg-stack" aria-hidden="true">
            {cards.slice(0, 3).map(({ props, key }, i) => (
              <span key={key ?? i} className="mtc-icon">
                {props.icon ?? toolGlyph(props.name)}
              </span>
            ))}
          </span>
          <span
            key={running ? "active" : "idle"}
            className="mtg-title"
            data-waiting={!!(approval || answer) || undefined}
          >
            <span className={"mtg-label" + (running ? " mtc-shine" : "")} data-text={label}>
              {label}
            </span>
            {showCounts !== false && counts}
            <span className="mtg-time">
              {"· "}
              {compactTime(elapsed, !!running)}
            </span>
          </span>
          {chevron}
        </button>
        <div className="mtc-body" id={panelId} inert={!open}>
          <div className="mtc-clip">
            <div className="mtg-list">
              <Layout.Provider value={{ variant, locale }}>{children}</Layout.Provider>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="mui-anim mui-tcg">
      <ComponentStyles name="ToolCallCard" css={css} />
      <button
        type="button"
        className="mui-tcg-head"
        data-waiting={!!(approval || answer) || undefined}
        onClick={() => {
          if (controlled === undefined) setExpanded(!open);
          onOpenChange?.(!open);
        }}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="mui-tcg-marks" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={`mui-tcg-label ${running ? "shimmer" : ""}`}>{label}</span>
        {(showCounts ?? !!(approval || answer)) && counts}
        <span className="mui-tcg-time">{formatMs(elapsed)}</span>
        <IconChevronDown size={15} className={`mui-tcg-chev ${open ? "open" : ""}`} />
      </button>
      <div id={panelId} className={`mui-tcg-body ${open ? "open" : ""}`} inert={!open}>
        <div className="mui-tcg-body-inner">
          <div className="mui-tcg-cards">
            <Layout.Provider value={{ variant, locale }}>{children}</Layout.Provider>
          </div>
        </div>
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
.mtc, .mtg { --mtc-card: #ffffff; --mtc-strong: #000000; --mtc-ink: rgba(0, 0, 0, 0.88); --mtc-text: rgba(0, 0, 0, 0.61); --mtc-muted: rgba(0, 0, 0, 0.45); --mtc-faint: rgba(0, 0, 0, 0.27); --mtc-icon: rgba(0, 0, 0, 0.447); --mtc-line: rgba(0, 0, 0, 0.06); --mtc-wash: rgba(0, 0, 0, 0.03); --mtc-wash-big: rgba(0, 0, 0, 0.015); --mtc-code: #fafafa; --mtc-accent: rgba(0, 96, 226, 0.765); --mtc-red: #f04438; --mtc-red-bg: color-mix(in srgb, #f04438 4%, transparent); --mtc-red-line: color-mix(in srgb, #f04438 14%, transparent); --mtc-key: rgba(0, 0, 0, 0.88); --mtc-str: color-mix(in srgb, #14b3f0 90%, transparent); --mtc-num: #b25e00; --mtc-lit: #a651f0; --mtc-shine: rgba(255, 255, 255, 0.82); --mtc-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mtc-focus: rgba(0, 96, 226, 0.7); --mtc-ease: cubic-bezier(0.22, 1, 0.36, 1); --mtc-mono: ui-monospace, "SF Mono", Menlo, monospace; box-sizing: border-box; container-type: inline-size; min-width: 0; color: var(--mtc-ink); font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 20px; font-weight: 400; -webkit-font-smoothing: antialiased; }
.mtc *, .mtg * { box-sizing: border-box; }
.mtc { position: relative; border-radius: 10px; background: var(--mtc-card); box-shadow: var(--mtc-shadow); }
.mtc-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mtc-head { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; padding: 0 14px; border-radius: 10px; cursor: pointer; transition: background-color 160ms, border-radius 0s linear 380ms; }
.mtc[data-open] .mtc-head { border-radius: 10px 10px 0 0; transition: background-color 160ms; }
.mtc-head:focus-visible, .mtg-head:focus-visible, .mtc-copy:focus-visible, .mtc-more:focus-visible, .mtc-retry:focus-visible { outline: 2px solid var(--mtc-focus); outline-offset: 2px; }
@media (hover: hover) {
  .mtc-head:hover { background: var(--mtc-wash-big); }
  .mtc-head:hover .mtc-chevron { stroke: var(--mtc-ink); }
  .mtg-head:hover { background: var(--mtc-wash); color: var(--mtc-ink); }
  .mtc-copy:hover { background: var(--mtc-wash-big); color: var(--mtc-ink); }
  .mtc-more:hover { color: var(--mtc-ink); }
  .mtc-retry:hover { background: var(--mtc-wash-big); }
}
.mtc-icon { display: grid; place-items: center; flex: 0 0 auto; width: 16px; height: 16px; color: var(--mtc-icon); }
.mtc-icon > svg { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.mtc-main { display: flex; align-items: baseline; gap: 8px; flex: 1 1 0%; min-width: 0; }
.mtc-name { flex: 0 1 auto; max-width: 55%; overflow: hidden; color: var(--mtc-strong); font-family: var(--mtc-mono); font-size: 12px; font-weight: 500; letter-spacing: 0; text-overflow: ellipsis; white-space: nowrap; }
.mtc-summary { flex: 1 1 0; min-width: 0; overflow: hidden; color: var(--mtc-text); text-overflow: ellipsis; white-space: nowrap; }
.mtc-status { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; color: var(--mtc-muted); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; white-space: nowrap; animation: mtc-in 360ms var(--mtc-ease) backwards; }
.mtc[data-status="error"] .mtc-status { color: var(--mtc-red); font-weight: 500; }
.mtc-status > svg { width: 14px; height: 14px; flex: 0 0 auto; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.mtc-spinner circle { stroke: var(--mtc-line); stroke-width: 1.6; }
.mtc-spinner path { stroke: var(--mtc-accent); stroke-width: 1.6; }
.mtc-spinner { animation: 800ms linear 0s infinite normal none running mtc-spin; }
.mtc-ok { animation: 460ms cubic-bezier(0.34, 1.56, 0.64, 1) 0s 1 normal both running mtc-pop; }
.mtc-ok circle { fill: var(--mtc-accent); }
.mtc-ok path { stroke: rgb(255, 255, 255); stroke-width: 1.5; stroke-dasharray: 1; stroke-dashoffset: 1; animation: mtc-draw 360ms var(--mtc-ease) 160ms forwards; }
.mtc-err circle { fill: var(--mtc-red); }
.mtc-err path { stroke: rgb(255, 255, 255); stroke-width: 1.6; stroke-linecap: round; }
.mtc-chevron { flex: 0 0 auto; width: 12px; height: 12px; fill: none; stroke: var(--mtc-icon); stroke-width: 1.2; stroke-linecap: round; stroke-linejoin: round; transition: transform 360ms var(--mtc-ease), stroke 160ms ease; }
.mtc[data-open] > .mtc-head .mtc-chevron, .mtg[data-open] > .mtg-head .mtc-chevron { transform: rotate(180deg); }
.mtc-body { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 380ms var(--mtc-ease), opacity 240ms ease; }
.mtc[data-open] > .mtc-body, .mtg[data-open] > .mtc-body { grid-template-rows: 1fr; opacity: 1; }
.mtc-clip { min-height: 0; overflow: hidden; }
.mtc-sections { display: grid; gap: 14px; padding: 12px 14px 14px; border-top: 0.5px solid var(--mtc-line); }
.mtc-section { display: grid; gap: 6px; min-width: 0; }
.mtc-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; }
.mtc-label { color: var(--mtc-muted); font-size: 10px; line-height: 16px; font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase; }
.mtc-pending { margin: 0; color: var(--mtc-muted); font-size: 12px; line-height: 16px; }
.mtc-copy { all: unset; position: relative; display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(5px + 1px); background: var(--mtc-card); box-shadow: var(--mtc-shadow); color: var(--mtc-icon); cursor: pointer; transition: background-color 160ms, color 160ms; }
.mtc-copy svg { position: absolute; width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; transition: opacity 200ms ease, transform 320ms var(--mtc-ease), filter 200ms ease; }
.mtc-copy-icon rect { fill: currentcolor; stroke: none; }
.mtc-copy-done { opacity: 0; transform: scale(0.6); filter: blur(2px); stroke-width: 1.7; }
.mtc-copy[data-copied] { color: var(--mtc-accent); }
.mtc-copy[data-copied] .mtc-copy-icon { opacity: 0; transform: scale(0.6); filter: blur(2px); }
.mtc-copy[data-copied] .mtc-copy-done { opacity: 1; transform: none; filter: none; }
.mtc-code { position: relative; margin: 0; padding: 10px 12px; overflow: hidden; border-radius: calc(5px + 3px); background: var(--mtc-code); box-shadow: inset 0 0 0 0.5px var(--mtc-line); color: var(--mtc-muted); font-family: var(--mtc-mono); font-size: 12px; line-height: 20px; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; transition: max-height 420ms var(--mtc-ease); }
.mtc-code code { display: block; font: inherit; }
.mtc-code::after { content: ""; position: absolute; left: 0.5px; right: 0.5px; bottom: 0.5px; height: 56px; border-radius: 0 0 calc(5px + 2.5px) calc(5px + 2.5px); background: linear-gradient(to bottom, transparent, var(--mtc-code)); opacity: 0; transition: opacity 240ms; pointer-events: none; }
.mtc-code[data-capped]::after { opacity: 1; }
.mtc-code[data-scroll] { overflow-y: auto; overscroll-behavior: contain; }
.mtc-t-key { color: var(--mtc-key); }
.mtc-t-str { color: var(--mtc-str); }
.mtc-t-num { color: var(--mtc-num); }
.mtc-t-lit { color: var(--mtc-lit); }
.mtc-more { all: unset; justify-self: start; padding: 2px 4px; margin-left: -4px; border-radius: 6px; color: var(--mtc-text); font-size: 12px; line-height: 16px; font-weight: 500; cursor: pointer; transition: color 160ms; }
.mtc-error { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 8px 8px 12px; border-radius: calc(5px + 3px); background: var(--mtc-red-bg); box-shadow: inset 0 0 0 0.5px var(--mtc-red-line); }
.mtc-error > .mtc-err { flex: 0 0 auto; align-self: flex-start; width: 16px; height: 16px; margin-top: 6px; }
.mtc-error-text { flex: 1 1 0%; min-width: 0; max-height: 200px; margin: 0; overflow-y: auto; overscroll-behavior: contain; white-space: pre-line; color: var(--mtc-red); font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
.mtc-retry { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; height: 28px; padding: 0 10px 0 6px; border-radius: calc(5px + 1px); background: var(--mtc-card); box-shadow: var(--mtc-shadow); color: var(--mtc-strong); font-size: 13px; line-height: 20px; font-weight: 500; cursor: pointer; transition: background-color 160ms; }
.mtc-retry svg { width: 16px; height: 16px; fill: none; stroke: var(--mtc-icon); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.mtc-retry:active svg { transform: rotate(-60deg); transition: transform 200ms var(--mtc-ease); }
.mtg { display: grid; grid-template-columns: minmax(0, 1fr); }
.mtg-head { all: unset; min-width: 0; box-sizing: border-box; display: flex; align-items: center; gap: 8px; justify-self: start; max-width: 100%; min-height: 32px; margin-left: -6px; padding: 4px 10px 4px 6px; border-radius: calc(7px + 1px); color: var(--mtc-ink); cursor: pointer; transition: background-color 160ms, color 160ms; }
.mtg-stack { display: flex; flex: 0 0 auto; padding: 0.5px; }
.mtg-stack .mtc-icon { width: 22px; height: 22px; border-radius: 6px; background: var(--mtc-card); box-shadow: var(--mtc-shadow); animation: mtc-pop 420ms var(--mtc-ease) both; }
.mtg-stack .mtc-icon + .mtc-icon { margin-left: -4px; }
.mtg-stack .mtc-icon > svg { width: 12px; height: 12px; stroke-width: 1.5; }
.mtg-title { display: flex; align-items: baseline; gap: 6px; min-width: 0; white-space: nowrap; animation: mtc-in 360ms var(--mtc-ease) backwards; }
.mtg-label { position: relative; min-width: 0; overflow: hidden; text-overflow: ellipsis; color: inherit; font-weight: 500; }
.mtg-label.mtc-shine { color: var(--mtc-muted); }
.mtg-failed { flex: 0 0 auto; color: var(--mtc-red); }
.mtg-time { flex: 0 0 auto; color: var(--mtc-faint); font-variant-numeric: tabular-nums; }
.mtg-list { display: grid; gap: 8px; padding: 6px 0 2px; }
.mtc-shine::after { content: attr(data-text) / ""; position: absolute; inset: 0; white-space: nowrap; color: transparent; background:linear-gradient(90deg,transparent 38%,var(--mtc-shine) 50%,transparent 62%) no-repeat 100% 0/300% 100%;background-clip:text; animation: 1.8s linear 0s infinite normal none running mtc-sweep; pointer-events: none; }
@keyframes mtc-in {
  0% { opacity: 0; transform: translateY(3px); filter: blur(2px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes mtc-pop {
  0% { opacity: 0; transform: scale(0.6); }
  100% { opacity: 1; transform: none; }
}
@keyframes mtc-spin {
  100% { transform: rotate(360deg); }
}
@keyframes mtc-draw {
  100% { stroke-dashoffset: 0; }
}
@keyframes mtc-sweep {
  0% { background-position: 100% 0; }
  100% { background-position: 0% 0; }
}
@container (max-width: 360px) {
  .mtc-head { gap: 8px; padding: 0 12px; }
  .mtc-sections { padding: 12px; }
}
@media (pointer: coarse) {
  .mtc-head { min-height: 52px; }
}
@media (prefers-reduced-motion: reduce) {
  .mtc *, .mtg *, .mtc ::after, .mtg ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; }
  .mtc-shine::after { display: none; }
  .mtc-ok path { stroke-dashoffset: 0; }
}
[data-theme="dark"] .mtc, [data-theme="dark"] .mtg { --mtc-card: #1c1c1e; --mtc-strong: #ffffff; --mtc-ink: rgba(255, 255, 255, 0.9); --mtc-text: rgba(255, 255, 255, 0.62); --mtc-muted: rgba(255, 255, 255, 0.46); --mtc-faint: rgba(255, 255, 255, 0.3); --mtc-icon: rgba(255, 255, 255, 0.5); --mtc-line: rgba(255, 255, 255, 0.08); --mtc-wash: rgba(255, 255, 255, 0.04); --mtc-wash-big: rgba(255, 255, 255, 0.025); --mtc-code: #212123; --mtc-accent: #4fb0fe; --mtc-red: #ff8a7a; --mtc-red-bg: color-mix(in srgb, #ff6b5f 7%, transparent); --mtc-red-line: color-mix(in srgb, #ff6b5f 18%, transparent); --mtc-key: rgba(255, 255, 255, 0.9); --mtc-str: #5cc6ee; --mtc-num: #f2a15c; --mtc-lit: #cfaff5; --mtc-shine: #ffffff; --mtc-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --mtc-focus: rgba(77, 141, 255, 0.8); }
.mtc:not([data-agent-tones=reference] *),.mtg:not([data-agent-tones=reference] *){
 --mtc-ink:var(--mui-text);--mtc-text:var(--mui-muted);--mtc-muted:var(--mui-faint);--mtc-faint:var(--mui-faint);
 --mtc-red:var(--mui-red);--mtc-accent:var(--mui-blue);--mtc-card:var(--mui-bg);--mtc-code:var(--mui-surface);
 --mtc-str:var(--mui-blue);--mtc-lit:var(--mui-purple);--mtc-num:var(--mui-amber);--mtc-icon:var(--mui-icon)
}
.mtc-head:not(button){cursor:default}
.mtc-sections .mtc-retry{justify-self:start;max-width:100%;overflow-wrap:anywhere}
@container (max-width:360px){
  .mtc:is([data-status=approval],[data-status=answer]) .mtc-head{
    display:grid;grid-template-columns:16px minmax(0,1fr) auto;gap:2px 8px;padding-block:8px
  }
  .mtc:is([data-status=approval],[data-status=answer]) .mtc-status{grid-column:2;grid-row:2}
  .mtc:is([data-status=approval],[data-status=answer]) .mtc-chevron{grid-column:3;grid-row:1 / 3}
  .mtg-head:has([data-waiting]){align-items:flex-start}
  .mtg-title[data-waiting] + .mtc-chevron{margin-top:4px}
}
@container (max-width:270px){
  .mtg-title:has(.mtg-failed){flex-wrap:wrap;row-gap:2px}
  .mtg-title:has(.mtg-failed) .mtg-label{flex-basis:100%}
}
.mtc-retry:disabled,.mui-tcc-retry:disabled{cursor:progress;opacity:.55}
.mtc:is([data-status=approval],[data-status=answer]) .mtc-status,.mtg-wait{color:var(--mui-amber);font-weight:500}
.mtg-title[data-waiting],.mui-tcg-head[data-waiting]{flex-wrap:wrap;row-gap:2px}
.mtg-title[data-waiting] .mtg-label{flex-basis:100%}
.mtg-wait,.mui-tcg-head .mtg-failed{font-size:12px;white-space:nowrap}
.mui-tcg-head .mtg-failed{color:var(--mui-red)}
.mui-tcc .mtg-wait{flex:none}
.mtc-sections{min-width:0}
.mtc-section{overflow-wrap:anywhere}

`;
