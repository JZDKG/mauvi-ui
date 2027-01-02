import { AttachmentDropzone } from "./attachment-dropzone.js";
// @dependency motion (motion/react)
import { useMemo } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { ComponentStyles, usePendingAction, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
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
  previewUrl?: string;
  summary?: string;
  error?: string;
  disabled?: boolean;
}

export interface AttachmentTrayLabels {
  title?: string;
  retry?: string;
  actionFailed?: string;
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
  variant?: "compact" | "dropzone";
  disabled?: boolean;
  accept?: string[];
  maxSize?: number;
  /** Plays a scripted sample upload for showcases. Leave it off in an app. */
  autoplay?: boolean;
  hint?: string;
  onChange?: (items: import("./attachment-dropzone.js").UploadItem[]) => void;
  /** Dropzone only. Without it files are listed as "ready" and never reported as uploaded. */
  onUpload?: (file: File, progress: (fraction: number) => void, signal: AbortSignal) => Promise<void>;
  attachments?: AttachmentItem[];
  onRemove?: (id: string) => unknown;
  onRetry?: (id: string) => unknown;
  maxCount?: number;
  labels?: AttachmentTrayLabels;
}

const DEFAULT_LABELS: Required<AttachmentTrayLabels> = {
  title: "Attachments",
  retry: "Retry",
  actionFailed: "Action failed. Try again.",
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

const DEFAULT_ATTACHMENTS: AttachmentItem[] = [];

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

function AttachmentActions({ item, labels, onRetry, onRemove }: {
  item: AttachmentItem;
  labels: Required<AttachmentTrayLabels>;
} & Pick<AttachmentTrayProps, "onRetry" | "onRemove">) {
  const { busy, failed, run } = usePendingAction();
  const present = useIsPresent();
  return (
    <>
      {item.status === "error" && onRetry && (
        <button
          type="button"
          className="mui-tray-retry"
          disabled={item.disabled || busy || !present}
          aria-label={labels.retryAria(item.name)}
          onClick={() => void run(() => onRetry(item.id))}
        >
          <IconRefresh size={11} /> {labels.retry}
        </button>
      )}
      {onRemove && (
        <button
          type="button"
          className="mui-tray-x"
          disabled={item.disabled || busy || !present}
          aria-label={labels.remove(item.name)}
          onClick={() => void run(() => onRemove(item.id))}
        >
          <IconX size={11} />
        </button>
      )}
      {failed && <span role="alert" className="mui-action-error" data-flush="">{labels.actionFailed}</span>}
    </>
  );
}

export function AttachmentTray(props: AttachmentTrayProps) {
  return props.variant === "dropzone" ? <AttachmentDropzone {...props} /> : <LegacyAttachmentTray {...props} />;
}

function LegacyAttachmentTray({
  disabled,
  attachments = DEFAULT_ATTACHMENTS,
  onRemove,
  onRetry,
  maxCount = 5,
  labels,
}: AttachmentTrayProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduce = useHydratedReducedMotion();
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
    <section className="mui-anim mui-tray" aria-label={L.title}>
      <ComponentStyles name="AttachmentTray" css={css} />
      <div className="mui-tray-head">
        <span className="mui-tray-title">{L.title}</span>
        <span className={`mui-tray-count${over ? " over" : ""}`} aria-live="polite">
          {Number.isFinite(maxCount) && maxCount > 0 ? L.count(count, maxCount) : count}
        </span>
      </div>

      {count === 0 ? (
        <p className="mui-tray-empty">{L.empty}</p>
      ) : (
        <ul className="mui-tray-grid" role="list">
          <AnimatePresence initial>
            {attachments.map((a, i) => {
              const pct = Math.min(100, Math.max(0, Math.round(Number.isFinite(a.progress) ? a.progress! : 0)));
              const hue = hueOf(a.name);
              const isErr = a.status === "error";
              return (
                <motion.li
                  key={a.id}
                  layout={reduce ? false : "position"}
                  className={`mui-tray-tile${isErr ? " err" : ""}`}
                  initial={enter}
                  animate={shown}
                  exit={leave}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : {
                          ...muiMotion.spring.gentle,
                          delay: Math.min(i, 10) * muiMotion.stagger,
                          opacity: { duration: muiMotion.duration.base, ease: muiMotion.ease.out },
                          filter: { duration: muiMotion.duration.base, ease: muiMotion.ease.out },
                        }
                  }
                >
                  <div
                    className="mui-tray-thumb"
                    style={
                      a.kind === "image"
                        ? {
                            background: `linear-gradient(135deg,hsl(${hue} 70% 88%),hsl(${(hue + 50) % 360} 65% 78%))`,
                          }
                        : undefined
                    }
                  >
                    {a.kind === "image" ? (
                      a.previewUrl ? <img src={a.previewUrl} alt={a.name} style={{width:"100%",height:"100%",objectFit:"cover"}} /> : <span className="mui-tray-img-glyph" aria-hidden="true" />
                    ) : (
                      <span className="mui-tray-fileicon" aria-hidden="true">
                        {a.kind === "code" ? <IconTerminal size={18} /> : <IconFile size={18} />}
                        <span className="mui-tray-ext">{extOf(a.name)}</span>
                      </span>
                    )}

                    {a.status === "uploading" ? (
                      <div
                        className="mui-tray-overlay"
                        role="progressbar"
                        aria-label={L.uploadingAria(a.name, pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                      >
                        <svg width="46" height="46" viewBox="0 0 38 38" aria-hidden="true">
                          <circle cx="19" cy="19" r={RING_R} className="mui-tray-ring-bg" />
                          <motion.circle
                            cx="19"
                            cy="19"
                            r={RING_R}
                            className="mui-tray-ring"
                            transform="rotate(-90 19 19)"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: pct / 100 }}
                            transition={
                              reduce ? { duration: 0 } : { duration: muiMotion.duration.slower, ease: muiMotion.ease.out }
                            }
                          />
                        </svg>
                        <span className="mui-tray-pct" aria-hidden="true">{pct}%</span>
                      </div>
                    ) : null}

                    {a.status === "parsing" ? <span className="mui-tray-shimmer" aria-hidden="true" /> : null}
                  </div>

                  <div className="mui-tray-meta">
                    <span className="mui-tray-name" title={a.name}>{a.name}</span>
                    {a.truncated && <span className="mui-tray-badge">{L.truncated}</span>}
                    <span className="mui-tray-sub">
                      {isErr ? (
                        <span className="mui-tray-fail">
                          <IconAlert size={11} /> {a.error || L.failed}
                        </span>
                      ) : a.status === "parsing" ? (
                        L.parsing
                      ) : (
                        a.summary || formatSize(a.size)
                      )}
                    </span>
                  </div>

                  <AttachmentActions item={disabled ? { ...a, disabled } : a} labels={L} onRetry={onRetry} onRemove={onRemove} />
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
            className="mui-tray-warn"
            role="alert"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : muiMotion.duration.base, ease: muiMotion.ease.out }}
          >
            <IconAlert size={13} /> {L.overLimit(maxCount)}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

const css = `
.mui-tray{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:14px 16px;font:13px/1.45 var(--mui-font);color:var(--mui-text)}
.mui-tray-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.mui-tray-title{font-weight:var(--mui-weight-medium);font-size:13px}
.mui-tray-count{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;padding:1px 8px;border-radius:99px;background:var(--mui-surface-2);transition:background var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out)}
.mui-tray-count.over{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-tray-empty{margin:0;padding:18px 0;text-align:center;color:var(--mui-faint)}
.mui-tray-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(112px,100%),1fr));gap:10px}
.mui-tray-tile{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);min-width:0;transition:border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tray-tile:hover{border-color:var(--mui-border-strong)}
.mui-tray-tile.err{border-color:var(--mui-red);background:var(--mui-red-soft)}
.mui-tray-thumb{position:relative;height:64px;border-radius:8px;background:var(--mui-surface-2);display:grid;place-items:center;overflow:hidden}
.mui-tray-img-glyph{width:26px;height:18px;border-radius:4px;border:1.5px solid rgba(255,255,255,.85);background:linear-gradient(160deg,transparent 55%,rgba(255,255,255,.7) 56%);opacity:.9}
.mui-tray-fileicon{display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--mui-icon)}
.mui-tray-ext{font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);letter-spacing:.04em;color:var(--mui-muted)}
.mui-tray-overlay{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--mui-panel) 72%,transparent);backdrop-filter:blur(2px)}
.mui-tray-overlay svg{grid-area:1/1}
.mui-tray-ring-bg{fill:none;stroke:var(--mui-border-strong);stroke-width:3}
.mui-tray-ring{fill:none;stroke:var(--mui-blue);stroke-width:3;stroke-linecap:round}
.mui-tray-pct{grid-area:1/1;font:var(--mui-weight-medium) 11px/1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-tray-shimmer{position:absolute;left:8px;right:8px;bottom:8px;height:5px;border-radius:99px;background:linear-gradient(90deg,var(--mui-border) 0%,var(--mui-blue) 50%,var(--mui-border) 100%) 0 0/200% 100%;animation:mui-tray-shimmer 1.3s linear infinite}
@keyframes mui-tray-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-tray-badge{align-self:flex-start;max-width:100%;overflow-wrap:anywhere;margin:2px 0;padding:1px 6px;border-radius:99px;background:var(--mui-amber-soft);color:var(--mui-amber);border:1px solid color-mix(in srgb,var(--mui-amber) 35%,transparent);font-size:11px;font-weight:var(--mui-weight-medium)}
.mui-tray-meta{display:flex;flex-direction:column;min-width:0;padding:0 2px}
.mui-tray-name{font-size:12px;font-weight:var(--mui-weight-medium);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-tray-sub{font-size:11px;color:var(--mui-muted);min-height:16px}
.mui-tray-fail{display:inline-flex;align-items:center;gap:3px;color:var(--mui-red)}
.mui-tray-retry{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid var(--mui-red);border-radius:7px;background:var(--mui-panel);color:var(--mui-red);font:var(--mui-weight-medium) 11.5px var(--mui-font);padding:3px 0;cursor:pointer;transition:transform var(--mui-dur-instant) var(--mui-ease-out),background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tray-retry:hover{background:var(--mui-red-soft)}
.mui-tray-retry:active{transform:scale(var(--mui-press))}
.mui-tray-x{position:absolute;top:1px;right:1px;width:24px;height:24px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid var(--mui-border-strong);background:var(--mui-panel);color:var(--mui-icon);cursor:pointer;box-shadow:var(--mui-shadow-sm);opacity:0;transform:scale(.8);transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-spring)}
.mui-tray-tile:hover .mui-tray-x,.mui-tray-x:focus-visible{opacity:1;transform:scale(1)}
@media (hover:none){.mui-tray-x{opacity:1;transform:none}}
.mui-tray-x:hover{color:var(--mui-red)}
.mui-tray-x:focus-visible,.mui-tray-retry:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-tray-warn{display:flex;align-items:center;gap:6px;margin:10px 0 0;overflow:hidden;color:var(--mui-red);font-size:12.5px}
@media (prefers-reduced-motion: reduce){
  .mui-tray-shimmer{animation:none;background:var(--mui-blue);opacity:.5}
  .mui-tray-x{transform:none}
}
`;

export type { UploadItem } from "./attachment-dropzone.js";
