import { useEffect, useLayoutEffect, useState, useRef, useId } from "react";
import { ComponentStyles } from "./shared";
import type { AttachmentTrayProps } from "./AttachmentTray.js";

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  file?: File;
  /** "ready" means selected but not sent: no onUpload was supplied. */
  status: "ready" | "uploading" | "done" | "error";
  /** Fraction from 0 to 1. */
  progress: number;
  error?: string;
}
type Row = UploadItem & { removing?: boolean; rejected?: boolean; seconds?: number };
const MB = 1024 * 1024;
const demoTypes = [".pdf", ".png", ".jpg", ".xlsx", ".docx", ".mp4"];
const sample = [
  ["Q3-Board-Report.pdf", 4.2],
  ["Hero-Shot.png", 2.6],
  ["Budget-2027.xlsx", 1.3],
  ["Product-Demo.mp4", 32],
] as const;
function sizeText(n: number) {
  return n >= MB ? +(n / MB).toFixed(1) + " MB" : n >= 1024 ? +(n / 1024).toFixed(1) + " KB" : n + " B";
}
function progressText(n: number, total: number) {
  const scale = total >= MB ? MB : total >= 1024 ? 1024 : 1;
  return (n / scale).toFixed(1) + " of " + sizeText(total);
}

export function AttachmentDropzone({
  autoplay,
  disabled,
  onUpload,
  onChange,
  onRemove,
  onRetry,
  maxCount = Infinity,
  accept = autoplay ? demoTypes : [],
  maxSize = 25 * MB,
  hint,
}: AttachmentTrayProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null),
    inner = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>([]),
    [drag, setDrag] = useState(0),
    [live, say] = useState("");
  const controllers = useRef(new Map<string, AbortController>());
  const timers = useRef(new Set<number>()),
    demo = useRef<number[]>([]);
  const seq = useRef(0),
    depth = useRef(0);
  const active = rows.filter((r) => !r.removing),
    running = active.filter((r) => r.status === "uploading");
  const done = active.filter((r) => r.status === "done").length,
    ready = active.filter((r) => r.status === "ready").length;
  const settled = done + ready,
    verb = ready ? "added" : "uploaded";
  const label = "Uploading " + running.length + " of " + active.length;
  const onUpdate = useRef(onChange);
  useLayoutEffect(() => {
    onUpdate.current = onChange;
  }, [onChange]);
  useEffect(() => {
    onUpdate.current?.(
      rows
        .filter((r) => !r.removing)
        .map(({ id, name, size, file, status, progress, error }) => ({
          id,
          name,
          size,
          file,
          status,
          progress,
          error,
        })),
    );
  }, [rows]);
  useLayoutEffect(() => {
    const el = inner.current!;
    const resize = () => {
      el.parentElement!.style.height = el.offsetHeight + "px";
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function later(fn: () => void, ms: number) {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }
  function stopDemo() {
    demo.current.forEach((t) => {
      clearTimeout(t);
      timers.current.delete(t);
    });
    demo.current = [];
    setDrag(0);
  }
  function start(row: Row, fail = false) {
    const { id, file, name, size } = row;
    controllers.current.get(id)?.abort();
    const controller = new AbortController();
    controllers.current.set(id, controller);
    const { signal } = controller;
    const begin = performance.now();
    const update = (patch: Partial<Row>) =>
      setRows((old) => old.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const finish = (error?: string) => {
      if (signal.aborted || controllers.current.get(id) !== controller) return;
      controllers.current.delete(id);
      update(error ? { status: "error", error } : { status: "done", progress: 1 });
      say(name + (error ? ": upload failed" : " uploaded"));
    };
    const report = (value: number) => {
      if (signal.aborted || controllers.current.get(id) !== controller || !Number.isFinite(value)) return;
      const progress = Math.max(0, Math.min(value, 1));
      update({
        progress,
        seconds: progress
          ? Math.ceil(((performance.now() - begin) * (1 - progress)) / progress / 1000)
          : undefined,
      });
    };
    if (file && !onUpload) {
      controllers.current.delete(id);
      update({ status: "ready" });
      say(name + " added");
    } else if (file && onUpload) {
      Promise.resolve()
        .then(() => (signal.aborted ? undefined : onUpload(file, report, signal)))
        .then(
          () => finish(),
          (e) => finish((e instanceof Error && e.message) || "Upload failed"),
        );
    } else {
      // Only the autoplay samples have no file. Their progress is scripted.
      const duration = 2000 + (size / MB) * 400;
      function tick() {
        if (signal.aborted) return;
        const p = (performance.now() - begin) / duration;
        if (fail && p >= 0.62) {
          report(0.62);
          finish("Connection lost");
        } else if (p >= 1) finish();
        else {
          report(p);
          later(tick, 100);
        }
      }
      later(tick, 100);
    }
  }
  function add(name: string, size: number, file?: File, fail = false, limit = false) {
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")).toLowerCase() : "";
    const error = limit
      ? "Too many files"
      : size > maxSize
        ? "Too large – max " + sizeText(maxSize)
        : accept.length && !accept.some((x) => x.toLowerCase() === ext)
          ? (ext || "These") + " files aren't supported"
          : undefined;
    const row: Row = {
      id: id + "-" + seq.current++,
      name,
      size,
      file,
      progress: 0,
      status: error ? "error" : file && !onUpload ? "ready" : "uploading",
      error,
      rejected: !!error,
    };
    setRows((old) => [...old, row]);
    if (error) say(name + ": " + error);
    else start(row, fail);
  }
  useEffect(() => {
    if (autoplay && !disabled) {
      demo.current.push(later(() => setDrag(4), 700));
      sample.forEach(([name, size], i) =>
        demo.current.push(
          later(
            () => {
              setDrag(0);
              add(name, Math.round(size * MB), undefined, i === 2, i >= maxCount);
            },
            1901 + i * 130,
          ),
        ),
      );
    }
    const pending = timers.current,
      uploads = controllers.current;
    return () => {
      pending.forEach((t) => clearTimeout(t));
      pending.clear();
      uploads.forEach((c) => c.abort());
      uploads.clear();
    };
  }, []);
  function files(list: FileList | null) {
    if (disabled || !list?.length) return;
    stopDemo();
    const count = active.filter((r) => !r.rejected).length;
    Array.from(list).forEach((file, i) => add(file.name, file.size, file, false, count + i >= maxCount));
  }
  function remove(items: Row[]) {
    const ids = new Set(items.map((r) => r.id));
    ids.forEach((id) => {
      controllers.current.get(id)?.abort();
      controllers.current.delete(id);
    });
    setRows((old) => old.map((r) => (ids.has(r.id) ? { ...r, removing: true } : r)));
    later(
      () => setRows((old) => old.filter((r) => !ids.has(r.id))),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 460,
    );
    ids.forEach((id) => onRemove?.(id));
  }
  function retry(row: Row) {
    setRows((old) =>
      old.map((r) =>
        r.id !== row.id
          ? r
          : { ...r, status: "uploading", progress: 0, error: undefined, seconds: undefined },
      ),
    );
    start(row);
    onRetry?.(row.id);
  }
  const types =
    accept
      .slice(0, 3)
      .map((x) => x.replace(/^\./, "").toUpperCase())
      .join(", ") + (accept.length > 3 ? " and more" : "");
  return (
    <>
      <ComponentStyles name="AttachmentDropzone" css={css} />
      <div className="mdz">
        <div className="mdz__card">
          <div className="mdz__body">
            <div ref={inner} className="mdz__inner">
              <input
                type="file"
                className="mdz__input"
                accept={accept.join(",")}
                disabled={disabled}
                multiple
                ref={input}
                tabIndex={-1}
                onChange={(e) => {
                  files(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={disabled}
                aria-describedby={id}
                className="mdz__area"
                data-dragging={!!drag || undefined}
                onClick={() => {
                  stopDemo();
                  input.current?.click();
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  if (disabled || !e.dataTransfer.types.includes("Files")) return;
                  stopDemo();
                  depth.current++;
                  setDrag(e.dataTransfer.items.length || 1);
                }}
                onDragLeave={() => {
                  if (--depth.current <= 0) {
                    depth.current = 0;
                    setDrag(0);
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  depth.current = 0;
                  setDrag(0);
                  files(e.dataTransfer.files);
                }}
              >
                <span className="mdz__stack" aria-hidden>
                  <span className="mdz__sheet mdz__sheet-l">{left}</span>
                  <span className="mdz__sheet mdz__sheet-r">{right}</span>
                  <span className="mdz__sheet mdz__sheet-m">{up}</span>
                </span>
                <span key={!!drag ? "drag" : "idle"} className="mdz__title">
                  {drag ? (
                    "Release to upload " + drag + (drag === 1 ? " file" : " files")
                  ) : (
                    <>
                      <span className="mdz__for-mouse">
                        Drop files here or <span className="mdz__browse">browse</span>
                      </span>
                      <span className="mdz__for-touch">
                        Tap to <span className="mdz__browse">choose files</span>
                      </span>
                    </>
                  )}
                </span>
                <span className="mdz__hint" id={id}>
                  {hint ?? (types || "Any file") + " · up to " + sizeText(maxSize) + " each"}
                </span>
              </button>
              <ul aria-label="Uploads" className="mdz__list">
                {rows.map((r) => (
                  <li
                    className="mdz__row"
                    data-status={r.status}
                    data-removing={r.removing || undefined}
                    key={r.id}
                  >
                    <div className="mdz__row-inner">
                      {fileIcon(r.name)}
                      <div className="mdz__info">
                        <div className="mdz__line">
                          <span className="mdz__name" dir="auto" title={r.name}>
                            {r.name}
                          </span>
                          {r.status === "done" && (
                            <span aria-label="Uploaded" className="mdz__done">
                              {ok}
                            </span>
                          )}
                        </div>
                        <div key={r.status} className="mdz__meta">
                          {r.error ? (
                            <span dir="auto" className="mdz__error">
                              {r.error}
                            </span>
                          ) : r.status === "done" || r.status === "ready" ? (
                            sizeText(r.size)
                          ) : (
                            <>
                              {progressText(r.size * r.progress, r.size)}
                              <span className="mdz__dot">·</span>
                              {r.seconds === undefined
                                ? "starting"
                                : r.seconds <= 1
                                  ? "almost done"
                                  : r.seconds + "s left"}
                            </>
                          )}
                        </div>
                        {!r.rejected && r.status !== "ready" && (
                          <div
                            aria-label={r.name + " upload"}
                            aria-valuemax={100}
                            aria-valuemin={0}
                            aria-valuenow={Math.round(r.progress * 100)}
                            className="mdz__bar"
                            data-hidden={r.status === "done" || undefined}
                            role="progressbar"
                          >
                            <span style={{ transform: "scaleX(" + r.progress + ")" }} />
                          </div>
                        )}
                      </div>
                      <div className="mdz__actions">
                        {r.status === "error" && !r.rejected && (
                          <button
                            type="button"
                            aria-label={"Retry " + r.name}
                            disabled={disabled || r.removing}
                            className="mdz__icon-btn mdz__retry"
                            onClick={() => retry(r)}
                          >
                            {retryIcon}
                          </button>
                        )}
                        <button
                          type="button"
                          className="mdz__icon-btn"
                          aria-label={"Remove " + r.name}
                          disabled={disabled || r.removing}
                          onClick={() => remove([r])}
                        >
                          {close}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mdz__foot">
            {!active.length ? (
              <span className="mdz__foot-idle">No files yet</span>
            ) : running.length ? (
              <span className="mdz__summary">
                <span className="mdz__shimmer" data-text={label}>
                  {label}
                </span>
                <span className="mdz__dot">·</span>
                {progressText(
                  running.reduce((a, r) => a + r.size * r.progress, 0),
                  running.reduce((a, r) => a + r.size, 0),
                )}
              </span>
            ) : (
              <span className="mdz__summary mdz__summary-done">
                {settled < active.length ? warning : ready ? null : success}
                {settled === active.length
                  ? settled + (settled === 1 ? " file " : " files ") + verb
                  : settled + " of " + active.length + " " + verb}
              </span>
            )}
            {!!active.length && !running.length && (
              <button type="button" className="mdz__clear" disabled={disabled} onClick={() => remove(active)}>
                Clear
              </button>
            )}
          </div>
        </div>
        <span aria-live="polite" className="mdz__live">
          {live}
        </span>
      </div>
    </>
  );
}
const left = (
  <svg viewBox="0 0 30 36" className="mdz__badge" aria-hidden="true">
    <path
      d="M5 1h14l10 10v20a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z"
      className="mdz__badge-sheet"
    ></path>
    <path d="M19 1v6a4 4 0 0 0 4 4h6" className="mdz__badge-fold"></path>
    <rect x="0" y="19" width="23.6" height="11" rx="3" fill="#f04438" fillOpacity="0.12"></rect>
    <text x="4" y="27.2" className="mdz__badge-text" fill="#f04438">
      PDF
    </text>
  </svg>
);
const right = (
  <svg viewBox="0 0 30 36" className="mdz__badge" aria-hidden="true">
    <path
      d="M5 1h14l10 10v20a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4z"
      className="mdz__badge-sheet"
    ></path>
    <path d="M19 1v6a4 4 0 0 0 4 4h6" className="mdz__badge-fold"></path>
    <rect
      x="6.399999999999999"
      y="19"
      width="23.6"
      height="11"
      rx="3"
      fill="#a651f0"
      fillOpacity="0.12"
    ></rect>
    <text x="10.399999999999999" y="27.2" className="mdz__badge-text" fill="#a651f0">
      PNG
    </text>
  </svg>
);
const up = (
  <svg viewBox="0 0 24 24" className="mdz__glyph" aria-hidden="true">
    <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15"></path>
  </svg>
);
function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const color = /^(png|jpg|jpeg|webp|gif)$/.test(ext)
    ? "#a651f0"
    : /^(xlsx|xls|csv)$/.test(ext)
      ? "#1e8a4f"
      : /^(mp4|mov)$/.test(ext)
        ? "#e8b000"
        : ext === "pdf"
          ? "#f04438"
          : "#0070d6";
  return (
    <svg viewBox="0 0 16 16" className="mdz__file" aria-hidden="true">
      <path
        className="mdz__file-sheet"
        d="M4 1.75h5l3.25 3.25v8A1.25 1.25 0 0 1 11 14.25H4A1.25 1.25 0 0 1 2.75 13V3A1.25 1.25 0 0 1 4 1.75Z"
      ></path>
      <path className="mdz__file-fold" d="M9 1.75V4a1 1 0 0 0 1 1h2.25"></path>
      <rect x="1" y="8.5" width="9" height="4.5" rx="1.25" fill={color}></rect>
    </svg>
  );
}
const ok = (
  <svg viewBox="0 0 16 16" className="mdz__glyph" data-solid="true" aria-hidden="true">
    <path d="M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm8.9-1.2a.5.5 0 0 0-.8-.6L7.44 9.23 6.35 8.15a.5.5 0 1 0-.7.7l1.5 1.5a.5.5 0 0 0 .76-.06l2.5-3.5Z"></path>
  </svg>
);
const close = (
  <svg viewBox="0 0 24 24" className="mdz__glyph" aria-hidden="true">
    <path d="M7 7l10 10M17 7 7 17"></path>
  </svg>
);
const retryIcon = (
  <svg viewBox="0 0 24 24" className="mdz__glyph" aria-hidden="true">
    <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5"></path>
  </svg>
);
const warning = (
  <svg viewBox="0 0 16 16" className="mdz__glyph mdz__warn" data-solid="true" aria-hidden="true">
    <path d="M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0ZM8 4.6a.6.6 0 0 0-.6.6v3.2a.6.6 0 0 0 1.2 0V5.2a.6.6 0 0 0-.6-.6Zm0 6.9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"></path>
  </svg>
);
const success = (
  <svg viewBox="0 0 16 16" className="mdz__glyph mdz__ok" data-solid="true" aria-hidden="true">
    <path d="M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm8.9-1.2a.5.5 0 0 0-.8-.6L7.44 9.23 6.35 8.15a.5.5 0 1 0-.7.7l1.5 1.5a.5.5 0 0 0 .76-.06l2.5-3.5Z"></path>
  </svg>
);
const css = `.mdz { --mdz-card: #ffffff; --mdz-ink: var(--aui-ink, rgba(0, 0, 0, 0.88)); --mdz-strong: #000000; --mdz-text: var(--aui-muted, rgba(0, 0, 0, 0.61)); --mdz-muted: var(--aui-muted, rgba(0, 0, 0, 0.45)); --mdz-faint: var(--aui-placeholder, rgba(0, 0, 0, 0.27)); --mdz-icon: var(--aui-muted, rgba(0, 0, 0, 0.447)); --mdz-line: var(--aui-border, rgba(0, 0, 0, 0.06)); --mdz-dash: rgba(0, 0, 0, 0.12); --mdz-dash-hover: rgba(0, 0, 0, 0.2); --mdz-sheet-line: rgba(0, 0, 0, 0.14); --mdz-track: rgba(0, 0, 0, 0.06); --mdz-wash: var(--aui-subtle, rgba(0, 0, 0, 0.03)); --mdz-wash-big: rgba(0, 0, 0, 0.015); --mdz-flash: rgba(0, 0, 0, 0.06); --mdz-accent: rgba(0, 96, 226, 0.765); --mdz-accent-soft: rgba(0, 96, 226, 0.035); --mdz-ok: var(--aui-success, #1e8a4f); --mdz-warn: var(--aui-amber, #e8b000); --mdz-danger: var(--aui-red, #f04438); --mdz-shine: rgba(255, 255, 255, 0.82); --mdz-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mdz-focus: var(--aui-focus, rgba(0, 96, 226, 0.7)); --mdz-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1)); position: relative; box-sizing: border-box; container-type: inline-size; display: grid; width: 100%; max-width: 520px; font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mdz-ink); -webkit-font-smoothing: antialiased; }
.mdz *, .mdz ::before, .mdz ::after { box-sizing: border-box; }
:where(.mdz) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mdz) svg { display: block; flex: 0 0 auto; }
.mdz button:focus-visible { outline: 2px solid var(--mdz-focus); outline-offset: 2px; }
.mdz__glyph { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.mdz__glyph[data-solid] { fill: currentcolor; stroke: none; }
.mdz__card { overflow: hidden; border-radius: var(--aui-radius-lg, 10px); background: var(--aui-surface, var(--mdz-card)); box-shadow: var(--aui-shadow-card, var(--mdz-shadow)); }
.mdz__body { overflow: hidden; transition: height 360ms var(--mdz-ease); }
.mdz__inner { display: flow-root; padding: 8px 8px 4px; }
.mdz__input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.mdz__area { position: relative; display: grid; justify-items: center; width: 100%; margin-bottom: 4px; padding: 24px 16px 20px; border: 1px dashed var(--mdz-dash); border-radius: var(--aui-radius-lg, 10px); background: var(--aui-surface, var(--mdz-card)); text-align: center; transition: background-color 160ms, border-color 160ms; }
.mdz__area:hover { border-color: var(--mdz-dash-hover); background-color: var(--mdz-wash-big); }
.mdz__area[data-dragging] { border-color: var(--mdz-accent); background-color: var(--mdz-accent-soft); }
.mdz__area:focus-visible { outline-offset: 2px; }
.mdz__stack { position: relative; width: 64px; height: 44px; margin-bottom: 12px; }
.mdz__sheet { position: absolute; left: 50%; bottom: 0px; width: 30px; height: 36px; margin-left: -15px; border-radius: 6px; background: var(--mdz-card); box-shadow: var(--mdz-shadow); transition: transform 420ms var(--mdz-ease); }
.mdz__sheet-l, .mdz__sheet-r { background: none; box-shadow: none; filter: drop-shadow(rgba(0, 0, 0, 0.05) 0px 1px 1.5px); }
.mdz__sheet .mdz__badge { width: 100%; height: 100%; }
.mdz__sheet-l { transform: translate(-12px, 2px) rotate(-10deg); }
.mdz__sheet-r { transform: translate(12px, 2px) rotate(10deg); }
.mdz__sheet-m { display: grid; place-items: center; transform: translateY(-2px); }
.mdz__sheet-m .mdz__glyph { color: var(--mdz-icon); transition: color 160ms; }
.mdz__area:hover .mdz__sheet-m { transform: translateY(-4px); }
.mdz__area:hover .mdz__sheet-m .mdz__glyph { color: var(--mdz-ink); }
.mdz__area[data-dragging] .mdz__sheet-l { transform: translate(-28px, 0px) rotate(-16deg); }
.mdz__area[data-dragging] .mdz__sheet-r { transform: translate(28px, 0px) rotate(16deg); }
.mdz__area[data-dragging] .mdz__sheet-m { transform: translateY(-8px) scale(1.05); }
.mdz__area[data-dragging] .mdz__sheet-m .mdz__glyph { color: var(--mdz-accent); animation: 900ms ease-in-out 0s infinite normal none running mdz-bob; }
.mdz__badge-sheet { fill: var(--mdz-card); stroke: var(--mdz-sheet-line); stroke-width: 0.9; }
.mdz__badge-fold { fill: none; stroke: var(--mdz-sheet-line); stroke-width: 0.9; stroke-linejoin: round; }
.mdz__badge-text { font-family: inherit; font-size: 6.5px; font-weight: 500; letter-spacing: 0.04em; }
.mdz__title { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-ink); animation: mdz-in 260ms var(--mdz-ease) both; }
.mdz__browse { color: var(--mdz-accent); }
.mdz__hint { font-size: 12px; line-height: 16px; color: var(--mdz-muted); overflow-wrap: anywhere; }
.mdz__list { display: grid; margin: 0px; padding: 0px; list-style: none; }
.mdz__list { max-height: 360px; overflow-y: auto; overscroll-behavior: contain; }
.mdz__row { display: grid; grid-template-rows: 1fr; animation: mdz-grow 420ms var(--mdz-ease) both; transition: grid-template-rows 260ms var(--mdz-ease), opacity 200ms ease; }
.mdz__row[data-removing] { grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 260ms var(--mdz-ease) 200ms, opacity 220ms ease 180ms; }
.mdz__row-inner { position: relative; isolation: isolate; display: flex; align-items: center; gap: 10px; min-height: 0px; overflow: hidden; padding: 8px 0px 8px 8px; }
.mdz__row-inner::before { content: ""; position: absolute; inset: 2px 0px; border-radius: 6px; background: var(--mdz-flash); opacity: 0; pointer-events: none; z-index: -1; }
.mdz__row[data-removing] .mdz__row-inner::before { animation: 280ms ease-out 0s 1 normal both running mdz-flash; }
.mdz__row[data-removing] { pointer-events: none; }
.mdz__row[data-removing] .mdz__icon-btn { background: none; }
.mdz__row + .mdz__row .mdz__row-inner { border-top: 0.5px solid var(--mdz-line); }
.mdz__file { align-self: flex-start; width: 16px; height: 16px; margin-top: 2px; overflow: visible; }
.mdz__file-sheet, .mdz__file-fold { fill: none; stroke: var(--mdz-icon); stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
.mdz__file-sheet { fill: var(--mdz-card); }
.mdz__info { flex: 1 1 0%; min-width: 0px; }
.mdz__line { display: flex; align-items: center; gap: 6px; min-width: 0px; }
.mdz__name { overflow: hidden; font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-ink); white-space: nowrap; text-overflow: ellipsis; }
.mdz__name:has(> .mdz__name-head) { display: flex; min-width: 0px; }
.mdz__name-head { min-width: 0px; overflow: hidden; text-overflow: ellipsis; }
.mdz__name-tail { flex: 0 0 auto; white-space: pre; }
.mdz__done { display: grid; place-items: center; flex: 0 0 auto; color: var(--mdz-ok); animation: 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 0s 1 normal both running mdz-pop; }
.mdz__done .mdz__glyph { width: 14px; height: 14px; }
.mdz__meta { font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mdz-muted); animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__dot { margin: 0px 5px; color: var(--mdz-faint); }
.mdz__error { color: var(--mdz-danger); overflow-wrap: anywhere; }
.mdz__row[data-status="error"] .mdz__row-inner { animation: 380ms ease 0s 1 normal both running mdz-shake; }
.mdz__bar { position: relative; height: 2px; margin-top: 6px; margin-bottom: 2px; overflow: hidden; border-radius: 1px; background: var(--mdz-track); transition: height 320ms var(--mdz-ease) 250ms, margin 320ms var(--mdz-ease) 250ms, opacity 200ms ease 200ms; }
.mdz__bar[data-hidden] { height: 0px; margin-top: 0px; margin-bottom: 0px; opacity: 0; }
.mdz__bar > span { position: absolute; inset: 0px; border-radius: inherit; background: var(--mdz-accent); transform-origin: left center; transition: transform 200ms linear, background-color 200ms; }
.mdz__row[data-status="error"] .mdz__bar > span { background: var(--mdz-danger); }
.mdz__actions { display: flex; flex: 0 0 auto; gap: 2px; }
.mdz__icon-btn { display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); color: var(--mdz-icon); transition: background-color 120ms, color 120ms; }
.mdz__icon-btn:hover { background: var(--mdz-wash); color: var(--mdz-ink); }
.mdz__retry:active .mdz__glyph { transform: rotate(120deg); transition: transform 300ms var(--mdz-ease); }
.mdz__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 44px; padding: 0px 8px 0px 16px; border-top: 0.5px solid var(--mdz-line); font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mdz-muted); }
.mdz__foot > span { min-width: 0px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__summary { color: var(--mdz-text); }
.mdz__summary .mdz__dot { color: var(--mdz-faint); }
.mdz__summary-done { display: inline-flex; align-items: center; gap: 6px; color: var(--mdz-ink); }
.mdz__ok { color: var(--mdz-ok); }
.mdz__warn { color: var(--mdz-warn); }
.mdz__summary-done .mdz__glyph { width: 16px; height: 16px; }
.mdz__clear { flex: 0 0 auto; height: 28px; padding: 0px 10px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); background: var(--aui-surface, var(--mdz-card)); box-shadow: var(--mdz-shadow); font-size: 13px; line-height: 20px; font-weight: 500; color: var(--mdz-strong); transition: background-color 120ms; animation: mdz-in 240ms var(--mdz-ease) both; }
.mdz__clear:hover { background: rgb(250, 250, 250); }
.mdz__live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mdz__shimmer { position: relative; }
.mdz__shimmer::after { content: attr(data-text) / ""; position: absolute; inset: 0px; white-space: nowrap; color: transparent; background:linear-gradient(90deg,transparent 38%,rgba(255,255,255,.82) 50%,transparent 62%) 0 0/300% 100%;background-clip:text; animation: 1.6s linear 0s infinite normal none running mdz-sweep; pointer-events: none; }
@keyframes mdz-in {
  0% { opacity: 0; transform: translateY(3px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mdz-grow {
  0% { grid-template-rows: 0fr; opacity: 0; }
  100% { grid-template-rows: 1fr; opacity: 1; }
}
@keyframes mdz-pop {
  0% { transform: scale(0.4); }
  60% { transform: scale(1.15); }
  100% { transform: scale(1); }
}
@keyframes mdz-bob {
  50% { transform: translateY(-3px); }
}
@keyframes mdz-flash {
  0% { opacity: 0; }
  35% { opacity: 1; }
  100% { opacity: 0; }
}
@keyframes mdz-shake {
  20%, 60% { transform: translateX(-3px); }
  40%, 80% { transform: translateX(3px); }
}
@keyframes mdz-sweep {
  0% { background-position: 100% 0px; }
  100% { background-position: 0% 0px; }
}
@container (max-width: 420px) {
  .mdz__area { padding: 20px 12px 16px; }
  .mdz__foot { padding-left: 12px; }
}
.mdz__for-touch { display: none; }
@media (hover: none) and (pointer: coarse) {
  .mdz__for-mouse { display: none; }
  .mdz__for-touch { display: inline; }
  .mdz__icon-btn { width: 36px; height: 36px; }
  .mdz__foot { height: 52px; }
  .mdz__clear { height: 34px; padding: 0px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .mdz *, .mdz ::before, .mdz ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mdz { --mdz-card: #1c1c1e; --mdz-ink: var(--aui-ink, rgba(255, 255, 255, 0.9)); --mdz-strong: #ffffff; --mdz-text: var(--aui-muted, rgba(255, 255, 255, 0.62)); --mdz-muted: var(--aui-muted, rgba(255, 255, 255, 0.46)); --mdz-faint: var(--aui-placeholder, rgba(255, 255, 255, 0.3)); --mdz-icon: var(--aui-muted, rgba(255, 255, 255, 0.5)); --mdz-line: var(--aui-border, rgba(255, 255, 255, 0.08)); --mdz-dash: rgba(255, 255, 255, 0.16); --mdz-dash-hover: rgba(255, 255, 255, 0.26); --mdz-sheet-line: rgba(255, 255, 255, 0.2); --mdz-track: rgba(255, 255, 255, 0.08); --mdz-wash: var(--aui-subtle, rgba(255, 255, 255, 0.05)); --mdz-wash-big: rgba(255, 255, 255, 0.02); --mdz-flash: rgba(255, 255, 255, 0.08); --mdz-accent: var(--aui-blue, #4fb0fe); --mdz-accent-soft: rgba(77, 141, 255, 0.07); --mdz-ok: var(--aui-green, #5fc88a); --mdz-danger: var(--aui-red, #ff6b5f); --mdz-shine: rgba(255, 255, 255, 0.82); --mdz-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --mdz-focus: var(--aui-focus, rgba(77, 141, 255, 0.8)); }
:where(.dark, [data-theme="dark"]) .mdz__clear:hover { background: rgb(35, 35, 38); }
`;
