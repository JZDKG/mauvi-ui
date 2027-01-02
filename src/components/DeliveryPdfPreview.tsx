"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ComponentStyles } from "./shared";
import { Pagination } from "./collection-pages.js";

// Structural subset of PDF.js. The host owns the import, worker and CSP policy.
interface Viewport {
  width: number;
  height: number;
}
interface PdfPage {
  getViewport(options: { scale: number }): Viewport;
  render(options: { canvas: HTMLCanvasElement | null; viewport: Viewport }): {
    promise: Promise<unknown>;
    cancel(): void;
  };
  getTextContent?(): Promise<{ items: unknown[] }>;
  cleanup?(): void;
}
interface PdfDocument {
  numPages: number;
  getPage(number: number): Promise<PdfPage>;
}
export interface DeliveryPdfRenderer {
  getDocument(options: { data: Uint8Array; useSystemFonts: true; useWasm: false }): {
    promise: Promise<PdfDocument>;
    destroy(): Promise<void> | void;
  };
}
export interface DeliveryPdfPreviewProps {
  filename: string;
  documentKey: string;
  /** Keep the byte array stable between renders. Omit while loading. */
  bytes?: Uint8Array;
  loadPdf: () => Promise<DeliveryPdfRenderer>;
  locale?: "en" | "zh";
  onPageChange?: (page: number) => void;
}

type Loaded = { bytes: Uint8Array; doc?: PdfDocument; empty?: boolean };

export function DeliveryPdfPreview(props: DeliveryPdfPreviewProps) {
  return <Reader key={props.documentKey} {...props} />;
}

function Reader({ filename, bytes, loadPdf, locale, onPageChange }: DeliveryPdfPreviewProps) {
  const [loaded, setLoaded] = useState<Loaded>();
  const [attempt, retry] = useState(0);
  const loader = useRef(loadPdf);
  useEffect(() => {
    loader.current = loadPdf;
  }, [loadPdf]);
  useEffect(() => {
    setLoaded(undefined);
    if (!bytes) return;
    let cancelled = false;
    let task: ReturnType<DeliveryPdfRenderer["getDocument"]> | undefined;
    const dispose = async () => {
      const pending = task;
      task = undefined;
      try {
        await pending?.destroy();
      } catch {
        /* The worker may already have stopped. */
      }
    };
    async function open(data: Uint8Array) {
      try {
        const pdf = await loader.current();
        if (cancelled) return;
        task = pdf.getDocument({ data: data.slice(), useSystemFonts: true, useWasm: false });
        const doc = await task.promise;
        if (cancelled) return;
        if (!Number.isSafeInteger(doc.numPages) || doc.numPages < 1) {
          void dispose();
          setLoaded({ bytes: data, empty: true });
        } else {
          setLoaded({ bytes: data, doc });
        }
      } catch {
        void dispose();
        if (!cancelled) setLoaded({ bytes: data });
      }
    }
    void open(bytes);
    return () => {
      cancelled = true;
      void dispose();
    };
  }, [bytes, attempt]);

  const result = loaded?.bytes === bytes ? loaded : undefined;
  const zh = locale === "zh";
  return (
    <section className="mdp mui-anim" aria-label={filename}>
      <ComponentStyles name="delivery-pdf-preview" css={css} />
      {result?.doc ? (
        <Pages doc={result.doc} filename={filename} zh={zh} onPageChange={onPageChange} />
      ) : result ? (
        <Failure
          zh={zh}
          retry={() => {
            setLoaded(undefined);
            retry((n) => n + 1);
          }}
        >
          {result.empty
            ? zh
              ? "PDF 没有可预览的页面。"
              : "This PDF has no pages."
            : zh
              ? "无法解析 PDF，请核对原文件。"
              : "Cannot read this PDF. Check the original file."}
        </Failure>
      ) : (
        <div className="mdp-note" role="status">
          {zh ? "正在加载 PDF…" : "Loading PDF…"}
        </div>
      )}
    </section>
  );
}

function Failure({ zh, children, retry }: { zh: boolean; children: string; retry: () => void }) {
  return (
    <div className="mdp-note" role="alert" data-delivery-preview-error="true">
      {children}
      <button type="button" onClick={retry}>
        {zh ? "重试" : "Retry"}
      </button>
    </div>
  );
}

function Pages({
  doc,
  filename,
  zh,
  onPageChange,
}: {
  doc: PdfDocument;
  filename: string;
  zh: boolean;
  onPageChange?: (page: number) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const description = useId();
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(1);
  const [attempt, retry] = useState(0);
  const [frame, setFrame] = useState<{ key: string; text?: string; error?: boolean }>();
  const key = [page, width, attempt].join(":");
  const current = frame?.key === key ? frame : undefined;

  useEffect(() => {
    const el = stage.current!;
    const resize = () => {
      const next = Math.min(640, Math.max(180, (el.clientWidth || 296) - 16));
      setWidth((prev) => (Math.abs(prev - next) >= 4 ? next : prev));
    };
    resize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    let cancelled = false;
    let sheet: PdfPage | undefined;
    let task: ReturnType<PdfPage["render"]> | undefined;
    async function paint() {
      try {
        sheet = await doc.getPage(page);
        if (cancelled) {
          sheet.cleanup?.();
          return;
        }
        const base = sheet.getViewport({ scale: 1 });
        const scale = Math.min(3, width / base.width) * Math.min(window.devicePixelRatio || 1, 2);
        const viewport = sheet.getViewport({ scale });
        // Bound malformed dimensions and keep a cancelled render off the visible canvas.
        const w = Math.floor(viewport.width),
          h = Math.floor(viewport.height);
        if (!(w >= 1 && h >= 1 && w <= 4096 && h <= 16384 && w * h <= 16777216))
          throw Error("Invalid PDF dimensions");
        const buffer = document.createElement("canvas");
        buffer.width = w;
        buffer.height = h;
        task = sheet.render({ canvas: buffer, viewport });
        await task.promise;
        if (cancelled) return;
        const output = canvas.current!;
        output.width = w;
        output.height = h;
        const context = output.getContext("2d");
        if (!context) throw Error("Canvas unavailable");
        context.drawImage(buffer, 0, 0);
        setFrame({ key });
        try {
          const content = await sheet.getTextContent?.();
          if (!content || cancelled) return;
          let text = "";
          for (const item of content.items) {
            if (item && typeof item === "object" && "str" in item && typeof item.str === "string")
              text += " " + item.str.replace(/\s+/g, " ").trim();
            if (text.length > 2000) break;
          }
          setFrame({ key, text: text.trim().slice(0, 2000) });
        } catch {
          /* Scans can lack extractable text. */
        }
      } catch {
        if (!cancelled) setFrame({ key, error: true });
      }
    }
    void paint();
    return () => {
      cancelled = true;
      try {
        task?.cancel();
      } catch {
        /* The document can be destroyed before this effect. */
      }
      try {
        sheet?.cleanup?.();
      } catch {
        /* A cancelled page can already be gone. */
      }
    };
  }, [doc, page, width, key]);

  return (
    <div data-pdf-page={page} data-pdf-total-pages={doc.numPages}>
      <Pagination
        compact
        page={page}
        pageCount={doc.numPages}
        zh={zh}
        disabled={!current}
        aria-label={zh ? "PDF 页面导航" : "PDF pages"}
        onPageChange={(next) => {
          setPage(next);
          onPageChange?.(next);
        }}
      />
      <div className="mdp-stage" ref={stage} aria-busy={!current}>
        {current?.error && (
          <Failure zh={zh} retry={() => retry((n) => n + 1)}>
            {zh ? "此页渲染失败。" : "Could not render this page."}
          </Failure>
        )}
        {!current && (
          <div className="mdp-note" role="status">
            {zh ? "正在渲染…" : "Rendering…"}
          </div>
        )}
        <canvas
          ref={canvas}
          hidden={current?.error}
          role="img"
          style={{ width }}
          aria-hidden={!current || undefined}
          aria-label={filename + (zh ? " 第 " + page + " 页" : " page " + page)}
          aria-describedby={description}
        />
        <span id={description} className="mdp-sr" data-pdf-page-text="">
          {current?.text}
        </span>
      </div>
    </div>
  );
}

const css = `
.mdp{min-width:0;width:100%;overflow:hidden;border-radius:10px;box-shadow:var(--mui-shadow-card);background:var(--mui-panel);color:var(--mui-text);font:var(--mui-weight-regular) 13px/20px var(--mui-reference-font);text-align:start}
.mdp .mui-pages{padding:8px 12px}
.mdp-stage{position:relative;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-items:start;padding:8px;background:var(--mui-wash);border-top:1px solid var(--mui-line)}
.mdp-stage canvas{max-width:100%;height:auto;box-shadow:var(--mui-shadow-card);background:white}
.mdp-stage[aria-busy="true"] canvas{visibility:hidden;grid-area:1 / 1}
.mdp-stage[aria-busy="true"] .mdp-note{grid-area:1 / 1;align-self:center}
.mdp-stage canvas[hidden]{display:none}
.mdp-note{min-height:128px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:16px;color:var(--mui-muted)}
.mdp-note[role="alert"]{color:var(--mui-red)}
.mdp-note button{padding:4px 10px;font:inherit;color:var(--mui-text);background:var(--mui-panel);border:0;border-radius:6px;box-shadow:var(--mui-shadow-card);cursor:pointer}
.mdp-note button:hover{background:var(--mui-surface)}
.mdp-note button:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mdp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;
