// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconAlert, IconCheck } from "./icons";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  /** CSS 颜色，未传时按序取内置色板 */
  color?: string;
}

export interface ContextUsageLabels {
  title?: string;
  summaryLabel?: string;
  usageValueText?: (used: string, limit: string, pct: string) => string;
  progressAria?: (title: string) => string;
  compressedTargetsDone?: string;
  compressedFallbackDone?: string;
  warnDanger?: string;
  warnHigh?: string;
  compressing?: string;
  compress?: string;
  quotaTitle?: string;
  /** 重置倒计时，如 "resets in 2h 5m" */
  quotaReset?: (relative: string) => string;
  /** 重置绝对时间（超过 48 小时时使用），如 "resets Jan 3" */
  quotaResetAt?: (date: string) => string;
  quotaAria?: (title: string) => string;
}

export interface ContextQuota {
  used: number;
  limit: number;
  resetsAt?: string | Date;
  /** 覆盖限额区标题 */
  label?: string;
}

export interface ContextUsageProps {
  segments?: ContextSegment[];
  /** 上下文上限（tokens），默认 200000 */
  limit?: number;
  title?: string;
  /** 点击「压缩上下文」完成内部合并后回调 */
  onCompress?: () => void;
  /** 可选：账户/套餐限额（显示在上下文条下方） */
  quota?: ContextQuota;
  labels?: ContextUsageLabels;
}

const DEFAULT_LABELS: Required<ContextUsageLabels> = {
  title: "Context Window",
  summaryLabel: "Summary",
  usageValueText: (used, limit, pct) => `${used} of ${limit} used (${pct}%)`,
  progressAria: (title) => `${title} usage`,
  compressedTargetsDone: "Compressed — conversation and tool outputs merged into summary",
  compressedFallbackDone: "Compressed — largest segment merged into summary",
  warnDanger: "Context window is almost full — continuing may truncate earlier turns.",
  warnHigh: "Context usage is high — consider compacting before continuing.",
  compressing: "Compacting…",
  compress: "Compact context",
  quotaTitle: "Usage limit",
  quotaReset: (relative) => `resets in ${relative}`,
  quotaResetAt: (date) => `resets ${date}`,
  quotaAria: (title) => `${title} usage`,
};

function formatRelative(ms: number): string {
  const mins = Math.max(0, Math.ceil(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function useNowMinute(resetAt: number) {
  // Render the same markup on the server and during hydration, regardless of time zone.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!Number.isFinite(resetAt)) return;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const current = Date.now();
      setNow(current);
      if (current < resetAt) timer = setTimeout(tick, Math.min(60000, resetAt - current));
    }
    tick();
    return () => clearTimeout(timer);
  }, [resetAt]);
  return now;
}

const PALETTE = [
  "var(--mui-purple)",
  "var(--mui-blue)",
  "var(--mui-green)",
  "var(--mui-amber)",
  "var(--mui-faint)",
  "var(--mui-red)",
];

const EMPTY_SEGMENTS: ContextSegment[] = [];

const EASE_OUT = muiMotion.ease.out;

function formatTokens(n: number): string {
  const safe = Number.isFinite(n) && n > 0 ? n : 0;
  if (safe < 1000) return `${Math.round(safe)}`;
  const k = safe / 1000;
  return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
}

function sanitizeSegments(list: ContextSegment[]): ContextSegment[] {
  return list.map((s) => ({
    ...s,
    tokens: Number.isFinite(s.tokens) && s.tokens > 0 ? s.tokens : 0,
  }));
}

function segmentsSignature(list: ContextSegment[]): string {
  return list.map((s) => `${s.id}\0${s.label}\0${s.tokens}\0${s.color ?? ""}`).join("\n");
}

const isCompressible = (s: ContextSegment) =>
  /conversation|dialog|chat|message|tool/i.test(s.id) ||
  /conversation|dialog|chat|message|tool/i.test(s.label) ||
  /对话|工具/.test(s.label);

export function ContextUsage({
  segments: segmentsProp = EMPTY_SEGMENTS,
  limit = 200000,
  title: titleProp,
  onCompress,
  quota,
  labels,
}: ContextUsageProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const reduceMotion = useHydratedReducedMotion();
  const propSig = segmentsSignature(segmentsProp);
  const [segments, setSegments] = useState<ContextSegment[]>(() => sanitizeSegments(segmentsProp));
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [compressed, setCompressed] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressedKind, setCompressedKind] = useState<"targets" | "fallback">("targets");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quotaLimit = quota && Number.isFinite(quota.limit) && quota.limit > 0 ? quota.limit : 0;
  const resetAt = quotaLimit && quota?.resetsAt ? new Date(quota.resetsAt).getTime() : NaN;
  const now = useNowMinute(resetAt);
  const prevPropSig = useRef(propSig);

  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 0;
  const used = segments.reduce((sum, s) => sum + s.tokens, 0);
  const pct = safeLimit > 0 ? (used / safeLimit) * 100 : 0;
  const barBase = Math.max(safeLimit, used);
  const level = pct >= 95 ? "danger" : pct >= 80 ? "warn" : "ok";
  const colorOf = (s: ContextSegment, i: number) => s.color ?? PALETTE[i % PALETTE.length];

  // 平滑插值顶部总 token 与百分比数字（直接写入 DOM 避免高频重渲染）
  const usedMv = useMotionValue(used);
  const usedTextRef = useRef<HTMLSpanElement>(null);
  const pctTextRef = useRef<HTMLSpanElement>(null);
  const initialUsedTextRef = useRef(formatTokens(used));
  const initialPctTextRef = useRef(`${pct.toFixed(0)}%`);
  const safeLimitRef = useRef(safeLimit);
  safeLimitRef.current = safeLimit;

  useEffect(() => {
    const syncText = (v: number) => {
      if (usedTextRef.current) usedTextRef.current.textContent = formatTokens(v);
      if (pctTextRef.current) {
        const curLimit = safeLimitRef.current;
        const p = curLimit > 0 ? (v / curLimit) * 100 : 0;
        pctTextRef.current.textContent = `${p.toFixed(0)}%`;
      }
    };
    syncText(usedMv.get());
    return usedMv.on("change", syncText);
  }, [usedMv]);

  useEffect(() => {
    if (reduceMotion) {
      usedMv.jump(used);
      return;
    }
    const ctrl = animate(usedMv, used, { duration: 0.34, ease: EASE_OUT });
    return () => ctrl.stop();
  }, [used, reduceMotion, usedMv]);

  useEffect(() => {
    if (pctTextRef.current) {
      const p = safeLimit > 0 ? (usedMv.get() / safeLimit) * 100 : 0;
      pctTextRef.current.textContent = `${p.toFixed(0)}%`;
    }
  }, [safeLimit, usedMv]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setMounted(true);
      return;
    }
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, [reduceMotion]);

  useEffect(() => {
    if (prevPropSig.current === propSig) return;
    prevPropSig.current = propSig;
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setSegments(sanitizeSegments(segmentsProp));
    setCompressed(false);
    setCompressing(false);
    setHoverId(null);
  }, [propSig, segmentsProp]);

  const compress = () => {
    if (compressed || compressing) return;
    const targets = segments.filter((s) => isCompressible(s) && s.tokens > 0);
    // 无对话/工具段时，压缩最大的一段兜底
    const pool = targets.length
      ? targets
      : segments.length > 0
        ? [segments.reduce((a, b) => (b.tokens > a.tokens ? b : a), segments[0])]
        : [];
    const poolTokens = pool.reduce((sum, s) => sum + s.tokens, 0);
    if (!pool.length || poolTokens <= 0) return;

    const poolIds = new Set(pool.map((p) => p.id));
    const keptIds = new Set(segments.filter((s) => !poolIds.has(s.id)).map((s) => s.id));
    let summaryId = "summary";
    let suffix = 2;
    while (keptIds.has(summaryId)) {
      summaryId = `summary-${suffix++}`;
    }

    const summaryTokens = Math.min(poolTokens, Math.max(2000, Math.round(poolTokens * 0.15)));
    const summary: ContextSegment = {
      id: summaryId,
      label: L.summaryLabel,
      tokens: summaryTokens,
      color: "var(--mui-purple)",
    };

    const mergeIntoSummary = (prev: ContextSegment[]) => {
      const next: ContextSegment[] = [];
      let inserted = false;
      for (const s of prev) {
        if (poolIds.has(s.id)) {
          if (!inserted) {
            next.push(summary);
            inserted = true;
          }
        } else {
          next.push(s);
        }
      }
      return next;
    };

    setCompressedKind(targets.length > 0 ? "targets" : "fallback");
    setHoverId(null);

    if (timer.current) clearTimeout(timer.current);

    if (reduceMotion) {
      setSegments(mergeIntoSummary);
      setCompressed(true);
      onCompress?.();
      return;
    }

    // 先把目标段按比例收缩（段宽平滑过渡），再合并为单个「摘要」段
    setCompressing(true);
    setSegments(
      segments.map((s) =>
        poolIds.has(s.id)
          ? { ...s, tokens: Math.round((s.tokens / poolTokens) * summary.tokens) }
          : s,
      ),
    );
    timer.current = setTimeout(() => {
      timer.current = null;
      setSegments(mergeIntoSummary);
      setCompressing(false);
      setCompressed(true);
      onCompress?.();
    }, 340);
  };

  const quotaUsed = quota && Number.isFinite(quota.used) && quota.used > 0 ? quota.used : 0;
  const quotaPct = quotaLimit > 0 ? (quotaUsed / quotaLimit) * 100 : 0;
  const quotaLevel = quotaPct >= 95 ? "danger" : quotaPct >= 80 ? "warn" : "ok";
  const quotaTitle = quota?.label ?? L.quotaTitle;
  let quotaResetText: string | null = null;
  if (now !== null && resetAt > now) {
    const diff = resetAt - now;
    quotaResetText = diff <= 48 * 3600000
      ? L.quotaReset(formatRelative(diff))
      : L.quotaResetAt(new Date(resetAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }));
  }

  const bannerKey = compressed ? "done" : level !== "ok" ? `warn-${level}` : "none";

  return (
    <motion.div
      className="mui-anim mui-cu"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
    >
      <ComponentStyles name="ContextUsage" css={css} />
      <div className="mui-cu-head">
        <span className="mui-cu-title">{title}</span>
        <span className="mui-cu-usage">
          <span className="mui-cu-sr">
            {L.usageValueText(formatTokens(used), formatTokens(safeLimit), pct.toFixed(0))}
          </span>
          <span className="mui-cu-used-pair" aria-hidden="true">
            <span ref={usedTextRef}>{initialUsedTextRef.current}</span> / {formatTokens(safeLimit)}
          </span>
          <span ref={pctTextRef} className={`mui-cu-pct ${level}`} aria-hidden="true">
            {initialPctTextRef.current}
          </span>
        </span>
      </div>

      <div
        className="mui-cu-bar"
        role="progressbar"
        aria-valuenow={Math.min(100, Math.max(0, Math.round(pct)))}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={L.usageValueText(formatTokens(used), formatTokens(safeLimit), pct.toFixed(0))}
        aria-label={L.progressAria(title)}
        onMouseLeave={() => setHoverId(null)}
      >
        {segments.map((s, i) => {
          const widthPct = barBase > 0 ? Math.min(100, Math.max(0, (s.tokens / barBase) * 100)) : 0;
          const isActive = hoverId === s.id;
          const isDim = hoverId !== null && !isActive;
          return (
            <span
              key={s.id}
              aria-hidden="true"
              className={`mui-cu-seg${isActive ? " active" : ""}${isDim ? " dim" : ""}`}
              style={{
                width: mounted ? `${widthPct}%` : "0%",
                background: colorOf(s, i),
              }}
              onMouseEnter={() => setHoverId(s.id)}
            />
          );
        })}
      </div>

      <ul className="mui-cu-legend" role="list" onMouseLeave={() => setHoverId(null)}>
        <AnimatePresence initial={false}>
          {segments.map((s, i) => {
            const isActive = hoverId === s.id;
            const isDim = hoverId !== null && !isActive;
            const rowPct = safeLimit > 0 ? ((s.tokens / safeLimit) * 100).toFixed(1) : "0.0";
            return (
              <motion.li
                key={s.id}
                layout={reduceMotion ? false : "position"}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.22, ease: EASE_OUT }}
                tabIndex={0}
                className={`mui-cu-row${isActive ? " active" : ""}${isDim ? " dim" : ""}`}
                onMouseEnter={() => setHoverId(s.id)}
                onFocus={() => setHoverId(s.id)}
                onBlur={() => setHoverId((cur) => (cur === s.id ? null : cur))}
              >
                <span className="mui-cu-dot" style={{ background: colorOf(s, i) }} aria-hidden="true" />
                <span className="mui-cu-label">{s.label}</span>
                <span className="mui-cu-num">{formatTokens(s.tokens)}</span>
                <span className="mui-cu-num mui-cu-row-pct">{rowPct}%</span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {quotaLimit > 0 ? (
        <div className="mui-cu-quota">
          <div className="mui-cu-quota-head">
            <span className="mui-cu-quota-title">{quotaTitle}</span>
            <span className={`mui-cu-pct ${quotaLevel}`}>{quotaPct.toFixed(0)}%</span>
          </div>
          <div
            className="mui-cu-qbar"
            role="progressbar"
            aria-label={L.quotaAria(quotaTitle)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round(quotaPct))}
            aria-valuetext={`${formatTokens(quotaUsed)} / ${formatTokens(quotaLimit)} (${quotaPct.toFixed(0)}%)`}
          >
            <motion.span
              className={`mui-cu-qfill ${quotaLevel}`}
              initial={reduceMotion ? false : { width: "0%" }}
              animate={{ width: `${Math.min(100, quotaPct)}%` }}
              transition={reduceMotion ? { duration: 0 } : muiMotion.spring.gentle}
            />
          </div>
          <div className="mui-cu-quota-meta">
            <span>
              {formatTokens(quotaUsed)} / {formatTokens(quotaLimit)}
            </span>
            {quotaResetText ? <span>{quotaResetText}</span> : null}
          </div>
        </div>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        {bannerKey === "done" ? (
          <motion.div
            key="done"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.22, ease: EASE_OUT }}
            style={{ overflow: "hidden" }}
          >
            <div className="mui-cu-done" role="status">
              <span className="mui-cu-done-check" aria-hidden="true">
                <IconCheck size={12} />
              </span>
              <span>
                {compressedKind === "targets"
                  ? L.compressedTargetsDone
                  : L.compressedFallbackDone}
              </span>
            </div>
          </motion.div>
        ) : level !== "ok" ? (
          <motion.div
            key={bannerKey}
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.22, ease: EASE_OUT }}
            style={{ overflow: "hidden" }}
          >
            <div className={`mui-cu-warn ${level}`} role="alert">
              <span className="mui-cu-warn-icon" aria-hidden="true">
                <IconAlert size={15} />
              </span>
              <span className="mui-cu-warn-text">
                {level === "danger"
                  ? L.warnDanger
                  : L.warnHigh}
              </span>
              <button
                type="button"
                className="mui-cu-btn"
                onClick={compress}
                disabled={compressing}
                aria-busy={compressing || undefined}
              >
                {compressing ? L.compressing : L.compress}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

const css = `
.mui-cu,.mui-cu *{box-sizing:border-box}
.mui-cu{
  container:mui-cu / inline-size;
  
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-cu-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-bottom:12px}
.mui-cu-quota{margin-top:14px;padding-top:12px;border-top:1px solid var(--mui-border)}
.mui-cu-quota-head{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
.mui-cu-quota-title{font-weight:var(--mui-weight-medium);font-size:12.5px}
.mui-cu-qbar{height:6px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cu-qfill{display:block;height:100%;border-radius:99px;background:var(--mui-blue);transition:background var(--mui-dur-slow) var(--mui-ease-out)}
.mui-cu-qfill.warn{background:var(--mui-amber)}
.mui-cu-qfill.danger{background:var(--mui-red)}
.mui-cu-quota-meta{display:flex;flex-wrap:wrap;overflow-wrap:anywhere;justify-content:space-between;gap:12px;margin-top:6px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cu-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cu-title{font-size:14px;font-weight:var(--mui-weight-medium);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cu-usage{
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-family:var(--mui-mono);
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-cu-used-pair{min-width:0}
.mui-cu-pct{
  display:inline-grid;
  place-items:center;
  min-width:38px;
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-family:var(--mui-font);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  font-variant-numeric:tabular-nums;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cu-pct.warn{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-cu-pct.danger{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cu-bar{
  display:flex;
  height:10px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-cu-seg{
  flex:none;
  height:100%;
  box-shadow:inset -1px 0 0 var(--mui-panel);
  transition:width .34s var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out),filter var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cu-seg:last-child{box-shadow:none}
.mui-cu-seg.active{opacity:1;filter:brightness(1.06)}
.mui-cu-seg.dim{opacity:.26}
.mui-cu-legend{list-style:none;margin:11px -8px 0;padding:0;display:flex;flex-direction:column;gap:1px}
.mui-cu-row{
  display:flex;
  align-items:center;
  gap:8px;
  padding:5px 8px;
  border-radius:8px;
  font-size:13px;
  overflow:hidden;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cu-row.active{background:var(--mui-surface-2);opacity:1}
.mui-cu-row.dim{opacity:.42}
.mui-cu-row:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-1px}
.mui-cu-dot{width:8px;height:8px;border-radius:50%;flex:none;transition:transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cu-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cu-num{
  font-family:var(--mui-mono);
  font-size:12.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
  text-align:right;
  min-width:46px;
}
.mui-cu-row-pct{min-width:48px;color:var(--mui-faint)}
.mui-cu-warn{
  display:flex;
  align-items:center;
  gap:9px;
  margin-top:12px;
  padding:10px 12px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 28%,transparent);
  border-radius:11px;
  background:var(--mui-amber-soft);
  font-size:12.5px;
}
.mui-cu-warn.danger{
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 28%,transparent);
}
.mui-cu-warn-icon{display:inline-flex;flex:none}
.mui-cu-warn-text{flex:1;min-width:0;color:var(--mui-text);line-height:1.45}
.mui-cu-btn{
  flex:none;
  height:30px;
  padding:0 12px;
  border:0;
  border-radius:8px;
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  white-space:nowrap;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
@container mui-cu (max-width:350px){
  .mui-cu-warn{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start}
  .mui-cu-warn-icon{margin-top:2px}
  .mui-cu-btn{grid-column:2;justify-self:start}
}
.mui-cu-btn:hover{opacity:.88}
.mui-cu-btn:disabled{opacity:.6;cursor:default}
.mui-cu-btn:active{transform:scale(.97)}
.mui-cu-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-cu-done{
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:12px;
  padding:10px 12px;
  border:1px solid color-mix(in srgb,var(--mui-green) 26%,transparent);
  border-radius:11px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
}
.mui-cu-done-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:18px;
  height:18px;
  border-radius:50%;
  background:var(--mui-green);
  color:#fff;
  flex:none;
}
@media (prefers-reduced-motion: reduce){
  .mui-cu-seg{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn{transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cu-btn:active{transform:none}
}
`;
