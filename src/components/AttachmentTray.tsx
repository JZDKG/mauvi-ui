// @dependency motion (motion/react)
import { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconAlert, IconFile, IconRefresh, IconTerminal, IconX } from "./icons";

export type AttachmentKind = "image" | "file" | "code";
export type AttachmentStatus = "uploading" | "parsing" | "ready" | "error";

export interface AttachmentItem {
  id: string;
  name: string;
  kind: AttachmentKind;
  /** 字节数 */
  size?: number;
  status: AttachmentStatus;
  /** 0–100，uploading 时使用 */
  progress?: number;
  /** 内容被截断 */
  truncated?: boolean;
}

export interface AttachmentTrayLabels {
  title?: string;
  retry?: string;
  truncated?: string;
  parsing?: string;
  failed?: string;
  remove?: (name: string) => string;
  retryAria?: (name: string) => string;
  uploadingAria?: (name: string, pct: number) => string;
  count?: (n: number, max: number) => string;
  overLimit?: (max: number) => string;
  empty?: string;
}

export interface AttachmentTrayProps {
  attachments?: AttachmentItem[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  maxCount?: number;
  labels?: AttachmentTrayLabels;
}

const DEFAULT_LABELS: Required<AttachmentTrayLabels> = {
  title: "Attachments",
  retry: "Retry",
  truncated: "Truncated",
  parsing: "Parsing…",
  failed: "Upload failed",
  remove: (name) => `Remove ${name}`,
  retryAria: (name) => `Retry ${name}`,
  uploadingAria: (name, pct) => `Uploading ${name}, ${pct}%`,
  count: (n, max) => `${n}/${max}`,
  overLimit: (max) => `Limit is ${max} attachments — remove some to send.`,
  empty: "No attachments",
};

const DEFAULT_ATTACHMENTS: AttachmentItem[] = [
  { id: "a1", name: "wireframe-v3.png", kind: "image", size: 482000, status: "uploading", progress: 62 },
  { id: "a2", name: "Q3-report.pdf", kind: "file", size: 2_400_000, status: "parsing" },
  { id: "a3", name: "server.log.ts", kind: "code", size: 912000, status: "ready", truncated: true },
  { id: "a4", name: "brief.docx", kind: "file", size: 128000, status: "error" },
];

function formatSize(n?: number): string {
  if (n === undefined || !Number.isFinite(n) || n < 0) return "";
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function extOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 && i < name.length - 1 ? name.slice(i + 1, i + 5).toUpperCase() : "FILE";
}

function hueOf(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

const RING_R = 15;

export function AttachmentTray({
  attachments = DEFAULT_ATTACHMENTS,
  onRemove,
  onRetry,
  maxCount = 5,
  labels,
}: AttachmentTrayProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduce = useReducedMotion();
  const count = attachments.length;
  const over = maxCount > 0 && count > maxCount;

  const enter = reduce
    ? { opacity: 0 }
    : { opacity: 0, y: muiMotion.rise, scale: 0.96, filter: `blur(${muiMotion.blur}px)` };
  const shown = { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" };
  const leave = reduce
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.92, filter: `blur(${muiMotion.blur}px)` };

  return (
    <section className="mui-anim mui-at" aria-label={L.title}>
      <style>{muiTokens + css}</style>
      <div className="mui-at-head">
        <span className="mui-at-title">{L.title}</span>
        <span className={`mui-at-count${over ? " over" : ""}`} aria-live="polite">
          {L.count(count, maxCount)}
        </span>
      </div>

      {count === 0 ? (
        <p className="mui-at-empty">{L.empty}</p>
      ) : (
        <ul className="mui-at-grid" role="list">
          <AnimatePresence initial>
            {attachments.map((a, i) => {
              const pct = Math.min(100, Math.max(0, Math.round(a.progress ?? 0)));
              const hue = hueOf(a.name);
              const isErr = a.status === "error";
              return (
                <motion.li
                  key={a.id}
                  layout={reduce ? false : "position"}
                  className={`mui-at-tile${isErr ? " err" : ""}`}
                  initial={enter}
                  animate={shown}
                  exit={leave}
                  transition={
                    reduce
                      ? { duration: muiMotion.duration.instant }
                      : {
                          ...muiMotion.spring.gentle,
                          delay: i * muiMotion.stagger,
                          opacity: { duration: muiMotion.duration.base, ease: muiMotion.ease.out },
                          filter: { duration: muiMotion.duration.base, ease: muiMotion.ease.out },
                        }
                  }
                >
                  <div
                    className="mui-at-thumb"
                    style={
                      a.kind === "image"
                        ? {
                            background: `linear-gradient(135deg,hsl(${hue} 70% 88%),hsl(${(hue + 50) % 360} 65% 78%))`,
                          }
                        : undefined
                    }
                  >
                    {a.kind === "image" ? (
                      <span className="mui-at-img-glyph" aria-hidden="true" />
                    ) : (
                      <span className="mui-at-fileicon" aria-hidden="true">
                        {a.kind === "code" ? <IconTerminal size={18} /> : <IconFile size={18} />}
                        <span className="mui-at-ext">{extOf(a.name)}</span>
                      </span>
                    )}

                    {a.status === "uploading" ? (
                      <div
                        className="mui-at-overlay"
                        role="progressbar"
                        aria-label={L.uploadingAria(a.name, pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                      >
                        <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
                          <circle cx="19" cy="19" r={RING_R} className="mui-at-ring-bg" />
                          <motion.circle
                            cx="19"
                            cy="19"
                            r={RING_R}
                            className="mui-at-ring"
                            transform="rotate(-90 19 19)"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: pct / 100 }}
                            transition={
                              reduce ? { duration: 0 } : { duration: muiMotion.duration.slower, ease: muiMotion.ease.out }
                            }
                          />
                        </svg>
                        <span className="mui-at-pct" aria-hidden="true">{pct}%</span>
                      </div>
                    ) : null}

                    {a.status === "parsing" ? <span className="mui-at-shimmer" aria-hidden="true" /> : null}

                    {a.truncated ? <span className="mui-at-badge">{L.truncated}</span> : null}
                  </div>

                  <div className="mui-at-meta">
                    <span className="mui-at-name" title={a.name}>{a.name}</span>
                    <span className="mui-at-sub">
                      {isErr ? (
                        <span className="mui-at-fail">
                          <IconAlert size={11} /> {L.failed}
                        </span>
                      ) : a.status === "parsing" ? (
                        L.parsing
                      ) : (
                        formatSize(a.size)
                      )}
                    </span>
                  </div>

                  {isErr ? (
                    <button
                      type="button"
                      className="mui-at-retry"
                      aria-label={L.retryAria(a.name)}
                      onClick={() => onRetry?.(a.id)}
                    >
                      <IconRefresh size={11} /> {L.retry}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="mui-at-x"
                    aria-label={L.remove(a.name)}
                    onClick={() => onRemove?.(a.id)}
                  >
                    <IconX size={11} />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <AnimatePresence initial={false}>
        {over ? (
          <motion.p
            key="over"
            className="mui-at-warn"
            role="alert"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: muiMotion.duration.base, ease: muiMotion.ease.out }}
          >
            <IconAlert size={13} /> {L.overLimit(maxCount)}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

const css = `
.mui-at{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:14px 16px;font:13px/1.45 var(--mui-font);color:var(--mui-text)}
.mui-at-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.mui-at-title{font-weight:600;font-size:13px}
.mui-at-count{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;padding:1px 8px;border-radius:99px;background:var(--mui-surface-2);transition:background var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out)}
.mui-at-count.over{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-at-empty{margin:0;padding:18px 0;text-align:center;color:var(--mui-faint)}
.mui-at-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.mui-at-tile{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);min-width:0;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-at-tile:hover{border-color:var(--mui-border-strong)}
.mui-at-tile.err{border-color:var(--mui-red);background:var(--mui-red-soft)}
.mui-at-thumb{position:relative;height:64px;border-radius:8px;background:var(--mui-surface-2);display:grid;place-items:center;overflow:hidden}
.mui-at-img-glyph{width:26px;height:18px;border-radius:4px;border:1.5px solid rgba(255,255,255,.85);background:linear-gradient(160deg,transparent 55%,rgba(255,255,255,.7) 56%);opacity:.9}
.mui-at-fileicon{display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--mui-icon)}
.mui-at-ext{font:600 10px/1 var(--mui-mono);letter-spacing:.04em;color:var(--mui-muted)}
.mui-at-overlay{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--mui-panel) 72%,transparent);backdrop-filter:blur(2px)}
.mui-at-overlay svg{grid-area:1/1}
.mui-at-ring-bg{fill:none;stroke:var(--mui-border-strong);stroke-width:3}
.mui-at-ring{fill:none;stroke:var(--mui-blue);stroke-width:3;stroke-linecap:round}
.mui-at-pct{grid-area:1/1;font:600 9.5px/1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-at-shimmer{position:absolute;left:8px;right:8px;bottom:8px;height:5px;border-radius:99px;background:linear-gradient(90deg,var(--mui-border) 0%,var(--mui-blue) 50%,var(--mui-border) 100%) 0 0/200% 100%;animation:mui-at-shimmer 1.3s linear infinite}
@keyframes mui-at-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-at-badge{position:absolute;left:5px;top:5px;padding:1px 6px;border-radius:99px;background:var(--mui-amber-soft);color:#b45309;border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font-size:10px;font-weight:600}
[data-theme="dark"] .mui-at-badge{color:var(--mui-amber)}
.mui-at-meta{display:flex;flex-direction:column;min-width:0;padding:0 2px}
.mui-at-name{font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-at-sub{font-size:11px;color:var(--mui-muted);min-height:16px}
.mui-at-fail{display:inline-flex;align-items:center;gap:3px;color:var(--mui-red)}
.mui-at-retry{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid var(--mui-red);border-radius:7px;background:var(--mui-panel);color:var(--mui-red);font:600 11.5px var(--mui-font);padding:3px 0;cursor:pointer;transition:transform var(--mui-dur-instant) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-at-retry:hover{background:var(--mui-red-soft)}
.mui-at-retry:active{transform:scale(var(--mui-press))}
.mui-at-x{position:absolute;top:-6px;right:-6px;width:20px;height:20px;display:grid;place-items:center;border-radius:50%;border:1px solid var(--mui-border-strong);background:var(--mui-panel);color:var(--mui-icon);cursor:pointer;box-shadow:var(--mui-shadow-sm);opacity:0;transform:scale(.8);transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-spring)}
.mui-at-tile:hover .mui-at-x,.mui-at-x:focus-visible{opacity:1;transform:scale(1)}
@media (hover:none){.mui-at-x{opacity:1;transform:none}}
.mui-at-x:hover{color:var(--mui-red)}
.mui-at-x:focus-visible,.mui-at-retry:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-at-warn{display:flex;align-items:center;gap:6px;margin:10px 0 0;overflow:hidden;color:var(--mui-red);font-size:12.5px}
@media (prefers-reduced-motion: reduce){
  .mui-at-shimmer{animation:none;background:var(--mui-blue);opacity:.5}
  .mui-at-x{transform:none}
}
`;
