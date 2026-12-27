import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconAlert, IconCheck } from "./icons";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  /** CSS 颜色，未传时按序取内置色板 */
  color?: string;
}

export interface ContextUsageProps {
  segments?: ContextSegment[];
  /** 上下文上限（tokens），默认 200000 */
  limit?: number;
  title?: string;
  /** 点击「压缩上下文」完成内部合并后回调 */
  onCompress?: () => void;
}

const PALETTE = [
  "var(--mui-purple)",
  "var(--mui-blue)",
  "var(--mui-green)",
  "var(--mui-amber)",
  "var(--mui-faint)",
  "var(--mui-red)",
];

const DEFAULT_SEGMENTS: ContextSegment[] = [
  { id: "system", label: "系统提示", tokens: 18000 },
  { id: "memory", label: "记忆", tokens: 12000 },
  { id: "files", label: "文件", tokens: 46000 },
  { id: "conversation", label: "对话", tokens: 62000 },
  { id: "tools", label: "工具结果", tokens: 38000 },
];

function formatTokens(n: number): string {
  if (n < 1000) return `${Math.round(n)}`;
  const k = n / 1000;
  return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
}

const isCompressible = (s: ContextSegment) =>
  /conversation|dialog|chat|tool/i.test(s.id) || /对话|工具/.test(s.label);

export function ContextUsage({
  segments: segmentsProp = DEFAULT_SEGMENTS,
  limit = 200000,
  title = "上下文用量",
  onCompress,
}: ContextUsageProps) {
  const [segments, setSegments] = useState<ContextSegment[]>(segmentsProp);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [compressed, setCompressed] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => {
      cancelAnimationFrame(t);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const used = segments.reduce((sum, s) => sum + s.tokens, 0);
  const pct = limit > 0 ? (used / limit) * 100 : 0;
  const level = pct >= 95 ? "danger" : pct >= 80 ? "warn" : "ok";
  const colorOf = (s: ContextSegment, i: number) => s.color ?? PALETTE[i % PALETTE.length];

  const compress = () => {
    if (compressed || compressing) return;
    const targets = segments.filter(isCompressible);
    // 无对话/工具段时，压缩最大的一段兜底
    const pool = targets.length
      ? targets
      : [segments.reduce((a, b) => (b.tokens > a.tokens ? b : a), segments[0])].filter(Boolean);
    if (!pool.length) return;
    const poolTokens = pool.reduce((sum, s) => sum + s.tokens, 0);
    const summary: ContextSegment = {
      id: "summary",
      label: "摘要",
      tokens: Math.max(2000, Math.round(poolTokens * 0.15)),
      color: "var(--mui-purple)",
    };
    // 先把目标段按比例收缩（段宽 transition），再合并为单个「摘要」段
    setCompressing(true);
    setHoverId(null);
    setSegments(
      segments.map((s) =>
        pool.includes(s)
          ? { ...s, tokens: Math.round((s.tokens / poolTokens) * summary.tokens) }
          : s,
      ),
    );
    timer.current = setTimeout(() => {
      setSegments((prev) => {
        const next: ContextSegment[] = [];
        let inserted = false;
        for (const s of prev) {
          if (pool.some((p) => p.id === s.id)) {
            if (!inserted) {
              next.push(summary);
              inserted = true;
            }
          } else {
            next.push(s);
          }
        }
        return next;
      });
      setCompressing(false);
      setCompressed(true);
      onCompress?.();
    }, 320);
  };

  return (
    <div className="mui-anim mui-cu">
      <style>{muiTokens + css}</style>
      <div className="mui-cu-head">
        <span className="mui-cu-title">{title}</span>
        <span className="mui-cu-usage">
          {formatTokens(used)} / {formatTokens(limit)}
          <span className={`mui-cu-pct ${level}`}>{pct.toFixed(0)}%</span>
        </span>
      </div>

      <div
        className="mui-cu-bar"
        role="img"
        aria-label={`已用 ${formatTokens(used)}，共 ${formatTokens(limit)}，占 ${pct.toFixed(0)}%`}
        onMouseLeave={() => setHoverId(null)}
      >
        {segments.map((s, i) => (
          <span
            key={s.id}
            className={`mui-cu-seg ${hoverId && hoverId !== s.id ? "dim" : ""}`}
            style={{
              width: mounted ? `${Math.min(100, (s.tokens / limit) * 100)}%` : "0%",
              background: colorOf(s, i),
            }}
            onMouseEnter={() => setHoverId(s.id)}
          />
        ))}
      </div>

      <ul className="mui-cu-legend" onMouseLeave={() => setHoverId(null)}>
        {segments.map((s, i) => (
          <li
            key={s.id}
            className={`mui-cu-row ${hoverId === s.id ? "active" : ""} ${hoverId && hoverId !== s.id ? "dim" : ""}`}
            onMouseEnter={() => setHoverId(s.id)}
          >
            <span className="mui-cu-dot" style={{ background: colorOf(s, i) }} aria-hidden />
            <span className="mui-cu-label">{s.label}</span>
            <span className="mui-cu-num">{formatTokens(s.tokens)}</span>
            <span className="mui-cu-num mui-cu-row-pct">
              {limit > 0 ? ((s.tokens / limit) * 100).toFixed(1) : "0.0"}%
            </span>
          </li>
        ))}
      </ul>

      {compressed ? (
        <div className="mui-cu-done" role="status">
          <span className="mui-cu-done-check"><IconCheck size={12} /></span>
          已压缩，对话与工具结果已合并为摘要
        </div>
      ) : level !== "ok" ? (
        <div className={`mui-cu-warn ${level}`} role="alert">
          <IconAlert size={15} />
          <span className="mui-cu-warn-text">
            {level === "danger"
              ? "上下文即将用满，再继续可能截断早期内容。"
              : "上下文占用偏高，建议压缩后再继续。"}
          </span>
          <button type="button" className="mui-cu-btn" onClick={compress} disabled={compressing}>
            {compressing ? "压缩中…" : "压缩上下文"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

const css = `
.mui-cu,.mui-cu *{box-sizing:border-box}
.mui-cu{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-cu-in .25s ease-out both}
@keyframes mui-cu-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cu-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
.mui-cu-title{font-weight:600}
.mui-cu-usage{display:inline-flex;align-items:center;gap:8px;font-family:var(--mui-mono);font-size:12.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cu-pct{padding:1px 8px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-family:var(--mui-font);font-size:11.5px;font-weight:600}
.mui-cu-pct.warn{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-cu-pct.danger{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cu-bar{display:flex;height:10px;border-radius:99px;background:var(--mui-surface-2);overflow:hidden}
.mui-cu-seg{flex:none;height:100%;transition:width .3s ease-out,opacity .15s ease-out}
.mui-cu-seg:first-child{border-radius:99px 0 0 99px}
.mui-cu-seg.dim{opacity:.3}
.mui-cu-legend{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column}
.mui-cu-row{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;font-size:13px;transition:background .15s ease-out,opacity .15s ease-out}
.mui-cu-row.active{background:var(--mui-surface-2)}
.mui-cu-row.dim{opacity:.45}
.mui-cu-dot{width:8px;height:8px;border-radius:50%;flex:none}
.mui-cu-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cu-num{font-family:var(--mui-mono);font-size:12.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;text-align:right;min-width:44px}
.mui-cu-row-pct{min-width:48px;color:var(--mui-faint)}
.mui-cu-warn{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--mui-amber-soft);font-size:13px;animation:mui-cu-in .22s ease-out both}
.mui-cu-warn.danger{background:var(--mui-red-soft)}
.mui-cu-warn-text{flex:1;color:var(--mui-text)}
.mui-cu-btn{flex:none;height:30px;padding:0 12px;border:0;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;transition:opacity .15s ease-out,transform .15s ease-out}
.mui-cu-btn:hover{opacity:.85}
.mui-cu-btn:disabled{opacity:.6;cursor:default}
.mui-cu-btn:active{transform:scale(.97)}
.mui-cu-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cu-done{display:flex;align-items:center;gap:8px;margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:13px;font-weight:500;animation:mui-cu-in .22s ease-out both}
.mui-cu-done-check{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:var(--mui-green);color:#fff;flex:none}
`;
