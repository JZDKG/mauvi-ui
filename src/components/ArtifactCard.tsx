"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ComponentStyles, receipt } from "./shared";

export interface DeliveryFile {
  id: string;
  name: string;
  /** For display only. Never use this path as the download URL. */
  path?: string;
  sizeBytes?: number;
  status: "ready" | "missing" | "too_large";
}

export interface ArtifactCardProps {
  artifact: DeliveryFile;
  locale?: "en" | "zh";
  /** Label for a server-reported size limit. Defaults to 5 MiB. */
  maxSizeBytes?: number;
  downloadUrl?: string;
  inlineUrl?: string;
  /** Overrides the native link. Reject with { status: 404 | 410 } for an expired file. */
  onDownload?: (id: string, signal: AbortSignal) => boolean | void | Promise<boolean | void>;
  onPreview?: (id: string) => void;
  /** Hides this item in the host, without deleting the file. */
  onDismiss?: (id: string) => void;
}

function sizeLabel(bytes?: number) {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return "";
  const unit = bytes < 1024 ? 0 : bytes < 1024 ** 2 ? 1 : bytes < 1024 ** 3 ? 2 : 3;
  return Number((bytes / 1024 ** unit).toFixed(unit ? 1 : 0)) + "\u00a0" + ["B", "KB", "MB", "GB"][unit];
}

const paths = {
  download: "M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2",
  open: "M7 17 17 7M8 7h9v9",
  retry: "M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5",
  remove: "M7 7l10 10M17 7 7 17",
};
function glyph(action: keyof typeof paths) {
  return (
    <svg viewBox="0 0 24 24" className="mac-glyph" aria-hidden="true">
      <path d={paths[action]} />
    </svg>
  );
}

function FileIcon({ name }: { name: string }) {
  const color = /\.pdf$/i.test(name)
    ? "#f04438"
    : /\.(png|gif|webp|jpe?g)$/i.test(name)
      ? "#a651f0"
      : /\.(csv|xlsx?)$/i.test(name)
        ? "#1e8a4f"
        : /\.(mov|mp4)$/i.test(name)
          ? "#e8b000"
          : "var(--mui-accent)";
  return (
    <svg viewBox="0 0 16 16" className="mac-file" aria-hidden="true">
      <path d="M4 1.75h5l3.25 3.25v8A1.25 1.25 0 0 1 11 14.25H4A1.25 1.25 0 0 1 2.75 13V3A1.25 1.25 0 0 1 4 1.75Z" />
      <path d="M9 1.75V4a1 1 0 0 0 1 1h2.25" />
      <rect x="1" y="8.5" width="9" height="4.5" rx="1.25" fill={color} />
    </svg>
  );
}

function safeUrl(value?: string) {
  if (!value?.trim()) return;
  try {
    if (["https:", "http:", "blob:"].includes(new URL(value, "https://localhost/").protocol)) return value;
  } catch {
    /* Malformed URLs leave the corresponding action unavailable. */
  }
}

export function ArtifactCard(props: ArtifactCardProps) {
  const { artifact, downloadUrl } = props;
  return <FileCard key={JSON.stringify([artifact.id, artifact.status, downloadUrl])} {...props} />;
}

function FileCard({
  artifact,
  locale,
  maxSizeBytes,
  downloadUrl,
  inlineUrl,
  onDownload,
  onPreview,
  onDismiss,
}: ArtifactCardProps) {
  const { id, name, path, status } = artifact;
  const [phase, setPhase] = useState<"idle" | "pending" | "expired" | "failed">("idle");
  const [removing, setRemoving] = useState(false);
  const dismiss = useRef(onDismiss);
  useLayoutEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);
  useLayoutEffect(() => {
    if (!removing) return;
    const timer = setTimeout(() => dismiss.current?.(id), 460);
    return () => clearTimeout(timer);
  }, [id, removing]);
  const active = useRef<AbortController | null>(null);
  useLayoutEffect(() => () => active.current?.abort(), []);
  const t = (en: string, zh: string) => (locale === "zh" ? zh : en);
  const ready = status === "ready" && phase !== "expired";
  const failed = phase === "failed";
  const busy = phase === "pending";
  const download = safeUrl(downloadUrl);
  const open = safeUrl(inlineUrl);
  const hasActions = ready && (onDownload || download || onPreview || open);
  const limit = sizeLabel(maxSizeBytes) || "5\u00a0MB";
  const meta =
    status === "missing"
      ? t("File no longer exists", "文件已不存在")
      : status === "too_large"
        ? t("Too large – max " + limit, "超过 " + limit)
        : phase === "expired"
          ? t("Download expired", "下载已失效")
          : failed
            ? t("Download failed", "下载失败")
            : busy
              ? t("Downloading…", "正在下载…")
              : sizeLabel(artifact.sizeBytes) || t("Unknown size", "大小未知");

  async function save() {
    if (!ready || !onDownload || active.current) return;
    const task = new AbortController();
    active.current = task;
    setPhase("pending");
    try {
      await receipt(onDownload(id, task.signal));
      if (!task.signal.aborted) setPhase("idle");
    } catch (error) {
      const code = (error as { status?: number } | null)?.status;
      if (!task.signal.aborted) setPhase(code === 404 || code === 410 ? "expired" : "failed");
    } finally {
      active.current = null;
    }
  }

  const action = (label: string) => ({ className: "mac-btn", "aria-label": label + " " + name, title: label });
  const dl = action(failed ? t("Retry", "重试") : t("Download", "下载"));
  const preview = action(onPreview ? t("Preview", "打开预览") : t("Open", "打开"));
  return (
    <article className="mac mui-anim" aria-label={name}>
      <ComponentStyles name="artifact-card" css={css} />
      <ul className="mac-list">
        <li
          className="mac-row"
          data-removing={removing || undefined}
          inert={removing}
          data-status={!ready || failed ? "error" : "done"}
        >
          <div className="mac-inner">
            <FileIcon name={name} />
            <div className="mac-info">
              <div className="mac-line">
                <span className="mac-name" title={path || name} dir="auto">
                  {name}
                </span>
                {ready && !failed && !busy && (
                  <span className="mac-done" aria-label={t("Ready", "已就绪")} role="img">
                    <svg viewBox="0 0 16 16" className="mac-glyph" data-solid="true" aria-hidden="true">
                      <path d="M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm8.9-1.2a.5.5 0 0 0-.8-.6L7.44 9.23 6.35 8.15a.5.5 0 1 0-.7.7l1.5 1.5a.5.5 0 0 0 .76-.06l2.5-3.5Z" />
                    </svg>
                  </span>
                )}
              </div>
              <div className="mac-meta" role="status">
                {!ready || failed ? (
                  <span className="mac-error" dir="auto">
                    {meta}
                  </span>
                ) : (
                  meta
                )}
              </div>
            </div>
            <div className="mac-actions">
              {ready &&
                (onDownload ? (
                  <button type="button" {...dl} data-retry={failed || undefined} disabled={busy} onClick={save}>
                    {glyph(failed ? "retry" : "download")}
                  </button>
                ) : (
                  download && (
                    <a {...dl} href={download} download={name}>
                      {glyph("download")}
                    </a>
                  )
                ))}
              {ready &&
                (onPreview ? (
                  <button type="button" {...preview} onClick={() => onPreview(id)}>
                    {glyph("open")}
                  </button>
                ) : (
                  open && (
                    <a {...preview} href={open} target="_blank" rel="noreferrer">
                      {glyph("open")}
                    </a>
                  )
                ))}
              {!hasActions && !onDismiss && (
                <span aria-disabled="true">
                  {status === "too_large" ? t("Unavailable", "不可用") : t("No download", "不可下载")}
                </span>
              )}
              {onDismiss && (
                <button
                  type="button"
                  {...action(t("Remove", "移除"))}
                  onClick={() => {
                    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) onDismiss(id);
                    else setRemoving(true);
                  }}
                >
                  {glyph("remove")}
                </button>
              )}
            </div>
          </div>
        </li>
      </ul>
    </article>
  );
}

const css = `
.mac{--mac-ok:#1e8a4f;--mac-hover:var(--mui-wash);--mac-note:var(--mui-muted);--mac-error:var(--mui-red);
 display:grid;box-sizing:border-box;min-width:0;width:100%;max-width:520px;text-align:start;
 background:var(--mui-panel);box-shadow:var(--mui-shadow-card);padding:4px 8px;border-radius:10px;
 font:var(--mui-weight-regular) 13px/20px var(--mui-reference-font);color:var(--mui-text);-webkit-font-smoothing:antialiased}
:where(.dark,[data-theme="dark"]) .mac{--mac-ok:#5fc88a;--mac-hover:rgba(255,255,255,.05)}
[data-agent-tones="reference"] .mac{--mac-note:var(--mui-faint);--mac-error:var(--mac-red,#f04438)}
:where(.dark,[data-theme="dark"]) .mac{--mac-red:#ff6b5f}
.mac *{box-sizing:border-box}
.mac svg{display:block;flex:none}
.mac-list{display:grid;min-width:0;margin:0;padding:0;list-style:none}
.mac-row{display:grid;min-width:0;grid-template-rows:1fr;animation:mac-grow 420ms var(--mui-ease-out) both;transition:grid-template-rows 260ms var(--mui-ease-out),opacity 200ms ease}
.mac-inner{position:relative;isolation:isolate;display:flex;align-items:center;gap:10px;min-height:0;min-width:0;overflow:hidden;padding:8px 0 8px 8px}
.mac-inner::before{content:"";position:absolute;inset:2px 0;border-radius:6px;background:var(--mui-fill);opacity:0;pointer-events:none;z-index:-1}
.mac-row[data-removing]{grid-template-rows:0fr;opacity:0;pointer-events:none;transition:grid-template-rows 260ms var(--mui-ease-out) 200ms,opacity 220ms ease 180ms}
.mac-row[data-removing] .mac-inner::before{animation:mac-flash 280ms ease-out both}
@keyframes mac-flash{0%,100%{opacity:0}35%{opacity:1}}
.mac-file{align-self:flex-start;width:16px;height:16px;margin-top:2px;overflow:visible}
.mac-file path{fill:none;stroke:var(--mui-icon);stroke-width:1.1;stroke-linejoin:round;stroke-linecap:round}
.mac-file path:first-child{fill:var(--mui-panel)}
.mac-info{flex:1;min-width:0}
.mac-line{display:flex;align-items:center;gap:6px;min-width:0}
.mac-name{overflow:hidden;font-size:13px;line-height:20px;font-weight:var(--mui-weight-medium);color:var(--mui-text);white-space:nowrap;text-overflow:ellipsis}
.mac-done{display:grid;place-items:center;flex:none;color:var(--mac-ok);animation:mac-pop 420ms var(--mui-ease-spring) both}
.mac-glyph{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.mac-done .mac-glyph{width:14px;height:14px;fill:currentColor;stroke:none}
.mac-meta{font-size:12px;line-height:16px;font-variant-numeric:tabular-nums;color:var(--mac-note);animation:mac-in 240ms var(--mui-ease-out) both}
.mac-error{color:var(--mac-error);overflow-wrap:anywhere}
.mac-row[data-status="error"] .mac-inner{animation:mac-shake 380ms ease both}
.mac-actions{display:flex;align-items:center;flex:none;gap:2px}
.mac-actions span{color:var(--mui-muted);font-size:12px}
.mac .mac-btn{margin:0;padding:0;border:0;background:none;font:inherit;cursor:pointer;display:grid;place-items:center;width:28px;height:28px;border-radius:6px;color:var(--mui-icon);transition:background-color 120ms,color 120ms}
.mac .mac-btn:hover{background:var(--mac-hover);color:var(--mui-text)}
.mac .mac-btn:disabled{opacity:.4;cursor:wait}
.mac-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mac-btn[data-retry]:active .mac-glyph{transform:rotate(120deg);transition:transform 300ms var(--mui-ease-out)}
@keyframes mac-grow{from{grid-template-rows:0fr;opacity:0}to{grid-template-rows:1fr;opacity:1}}
@keyframes mac-pop{from{transform:scale(.4)}60%{transform:scale(1.15)}to{transform:scale(1)}}
@keyframes mac-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@keyframes mac-shake{20%,60%{transform:translateX(-3px)}40%,80%{transform:translateX(3px)}}
@media(pointer:coarse){.mac .mac-btn{width:36px;height:36px}}
@media(prefers-reduced-motion:reduce){.mac .mac-row,.mac .mac-inner,.mac .mac-done,.mac .mac-meta,.mac .mac-btn,.mac .mac-glyph{animation:none;transition:none}}
`;
