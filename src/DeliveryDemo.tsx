import { useEffect, useState } from "react";
import { ArtifactCard } from "./components/ArtifactCard";
import { DeliveryPdfPreview } from "./components/DeliveryPdfPreview";

const brief = "Release-brief.pdf";
const url = (name: string) => "./samples/" + name;
const loadPdf = () => import("unpdf/pdfjs");
const choices = {
  ready: ["Download and preview", "下载与预览"],
  html: ["HTML preview", "HTML 预览"],
  expired: ["Expired link", "下载链接失效"],
  retry: ["Retry download", "下载失败后重试"],
  missing: ["Missing file", "文件缺失"],
  too_large: ["Size limit", "超过大小限制"],
  reference: ["Dropzone · PDF", "Dropzone · PDF"],
};
const documents = {
  multi: ["Three pages", "三页文档"],
  single: ["One page", "单页文档"],
  loading: ["Loading", "正在加载"],
  broken: ["Damaged PDF", "文件损坏"],
};

function Document({ scene, zh }: { scene: string; zh: boolean }) {
  const filename = scene === "single" ? "Summary.pdf" : brief;
  const [data, setData] = useState<Uint8Array>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (scene === "loading") return;
    if (scene === "broken") {
      setData(new TextEncoder().encode("Invalid PDF"));
      return;
    }
    const controller = new AbortController();
    fetch(url(filename), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error("Unavailable");
        return response.arrayBuffer();
      })
      .then((buffer) => {
        if (!controller.signal.aborted) setData(new Uint8Array(buffer));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [scene, filename]);
  return failed ? (
    <div role="alert">{zh ? "示例文件加载失败" : "Sample unavailable"}</div>
  ) : (
    <DeliveryPdfPreview
      filename={filename}
      documentKey={scene}
      locale={zh ? "zh" : "en"}
      bytes={data}
      loadPdf={loadPdf}
    />
  );
}

const sampleHtml =
  "<!doctype html><title>Release</title><body style='font:16px system-ui;padding:20px'><b>Release brief</b><p>All three workstreams are ready for review.</p></body>";
function FileExample({ scene, zh }: { scene: string; zh: boolean }) {
  const [open, show] = useState(false);
  const [tried, mark] = useState(false);
  const [removed, remove] = useState(false);
  const [htmlUrl, setUrl] = useState<string>();
  const html = scene === "html";
  const reference = scene === "reference";
  useEffect(() => {
    if (!html) return;
    const href = URL.createObjectURL(new Blob([sampleHtml], { type: "text/html" }));
    setUrl(href);
    return () => URL.revokeObjectURL(href);
  }, [html]);
  if (removed) return <div role="status">{zh ? "已移除" : "Removed"}</div>;
  const name = reference ? "Q3-Board-Report.pdf" : html ? "Release.html" : brief;
  const status = scene === "missing" || scene === "too_large" ? scene : "ready";
  return (
    <>
      <ArtifactCard
        locale={zh ? "zh" : "en"}
        artifact={{
          id: scene,
          name,
          status,
          sizeBytes: reference ? 4404019 : html ? sampleHtml.length : 14508,
        }}
        onDismiss={reference ? () => remove(true) : undefined}
        onPreview={reference ? undefined : () => show((v) => !v)}
        onDownload={
          scene === "expired" || scene === "retry"
            ? async () => {
                if (scene === "expired") throw { status: 410 };
                if (!tried) {
                  mark(true);
                  throw Error("Offline");
                }
                const link = document.createElement("a");
                link.href = url(brief);
                link.download = brief;
                link.click();
              }
            : undefined
        }
        downloadUrl={reference ? undefined : html ? htmlUrl : url(brief)}
      />
      {open &&
        (html ? (
          <iframe
            title="Release"
            srcDoc={sampleHtml}
            sandbox=""
            style={{ width: "100%", border: 0, background: "white", borderRadius: 10 }}
          />
        ) : (
          <Document scene="multi" zh={zh} />
        ))}
    </>
  );
}

export default function DeliveryDemo({ pdf, detail, zh }: { pdf?: boolean; detail: boolean; zh: boolean }) {
  const [scene, setScene] = useState(pdf ? "multi" : "ready");
  const [round, reset] = useState(0);
  return (
    <div className="mpde-demo-content">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={scene}
            onChange={(e) => setScene(e.target.value)}
          >
            {Object.entries(pdf ? documents : choices).map(([key, label]) => (
              <option key={key} value={key}>
                {label[zh ? 1 : 0]}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => reset((n) => n + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {pdf ? (
        <Document key={scene + round} scene={scene} zh={zh} />
      ) : (
        <FileExample key={scene + round} scene={scene} zh={zh} />
      )}
    </div>
  );
}
