import { useState } from "react";
import { CommandMenu, ComposerCommands, type ComposerFile } from "./components/CommandMenu";
import { AttachmentTray, type AttachmentItem } from "./components/AttachmentTray";

const workspace: ComposerFile[] = [
  { path: "src/", kind: "dir" },
  { path: "src/App.tsx" },
  { path: "src/index.ts" },
  { path: "README.md" },
];
async function searchFiles(q: string) {
  return workspace.filter((x) => x.path.toLowerCase().includes(q.toLowerCase()));
}
// Progress only. Nothing leaves the page.
async function simulateUpload(file: File, progress: (fraction: number) => void, signal: AbortSignal) {
  const duration = 2000 + (file.size / 1024 / 1024) * 400;
  const begin = performance.now();
  while (!signal.aborted && performance.now() - begin < duration) {
    progress((performance.now() - begin) / duration);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}
async function loadSkills() {
  return [
    { name: "review", description: "Review changes" },
    { name: "release", description: "Release • offline", disabled: true },
  ];
}
const image =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#dadfea"/><circle cx="110" cy="34" r="16" fill="#fff1c4"/><path d="M0 64 42 24 140 100H0" fill="#91a3bb"/><path d="M0 100 112 54 160 82V100" fill="#58617a"/></svg>',
  );

function Draft({ zh, disabled, tray }: { zh: boolean; disabled: boolean; tray: boolean }) {
  const [text, setText] = useState(zh ? "请检查这一段 " : "Review this ");
  const [plan, switchPlan] = useState(false);
  const [items, setItems] = useState<AttachmentItem[]>([
    { id: "image", name: "hero.png", previewUrl: image, kind: "image", status: "ready", size: 82048 },
    {
      id: "notes",
      name: "notes.md",
      kind: "file",
      summary: zh ? "320 字" : "320 chars",
      status: "ready",
      truncated: true,
    },
    {
      id: "pdf",
      name: "report.pdf",
      kind: "file",
      status: "error",
      error: zh ? "解析失败" : "Parse failed",
      size: 224560,
    },
  ]);
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "minmax(0,1fr)", gap: 14 }}>
      {tray && (
        <AttachmentTray
          attachments={items}
          disabled={disabled}
          labels={
            zh
              ? {
                  title: "附件",
                  retry: "重试",
                  truncated: "已截断",
                  remove: (n) => "移除 " + n,
                  retryAria: (n) => "重试 " + n,
                  empty: "暂无附件",
                  parsing: "解析中",
                }
              : undefined
          }
          onRemove={(id) => setItems((prev) => prev.filter((a) => a.id !== id))}
          onRetry={async (id) => {
            setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status: "parsing" } : a)));
            await new Promise((r) => setTimeout(r, 650));
            setItems((prev) =>
              prev.map((a) => (a.id === id ? { ...a, status: "ready", error: undefined } : a)),
            );
          }}
        />
      )}
      <ComposerCommands
        value={text}
        onChange={setText}
        disabled={disabled}
        onPlan={() => switchPlan(true)}
        searchFiles={searchFiles}
        loadSkills={loadSkills}
        locale={zh ? "zh" : "en"}
      />
      <div role="status" style={{ textAlign: "center", fontSize: 12, color: "var(--mui-muted)" }}>
        {plan
          ? zh
            ? "已切换到任务拆解"
            : "Planning enabled"
          : disabled
            ? zh
              ? "只读草稿"
              : "Read-only draft"
            : zh
              ? "输入 / 选择命令或技能，@ 引用工作区文件"
              : "Type / for commands and skills or @ for workspace files"}
      </div>
    </div>
  );
}

export default function ComposerToolsDemo({
  zh = false,
  detail = false,
  tray = false,
}: {
  zh?: boolean;
  detail?: boolean;
  tray?: boolean;
}) {
  const [mode, setMode] = useState("reference"),
    [run, replay] = useState(0);
  const key = mode + run;
  return (
    <div className="mui-anim b5-wrap" style={{ width: "100%", minWidth: 0 }}>
      {mode === "draft" || mode === "disabled" ? (
        <Draft key={key} tray={tray} zh={zh} disabled={mode === "disabled"} />
      ) : tray ? (
        <AttachmentTray
          key={key}
          variant="dropzone"
          autoplay={mode === "reference"}
          onUpload={simulateUpload}
          accept={[".pdf", ".png", ".jpg", ".xlsx", ".docx", ".mp4"]}
        />
      ) : (
        <CommandMenu key={key} variant={mode === "dialog" ? "dialog" : "panel"} />
      )}
      {detail && (
        <div className="b5-controls">
          <label>
            {zh ? "演示场景" : "Demo scenario"}{" "}
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="reference">
                {tray ? (zh ? "拖放上传" : "Dropzone") : zh ? "命令面板" : "Command panel"}
              </option>
              <option value="draft">
                {tray
                  ? zh
                    ? "Mauvi · 草稿附件"
                    : "Mauvi · Draft attachments"
                  : zh
                    ? "Mauvi · 命令与文件"
                    : "Mauvi · Commands and files"}
              </option>
              <option value="disabled">{zh ? "只读草稿" : "Read-only draft"}</option>
              {tray ? (
                <option value="files">
                  {zh ? "选择本地文件 · 模拟上传" : "Local files · simulated upload"}
                </option>
              ) : (
                <option value="dialog">{zh ? "弹窗模式" : "Dialog"}</option>
              )}
            </select>
          </label>
          <button type="button" onClick={() => replay(run + 1)}>
            {zh ? "重播" : "Replay"}
          </button>
        </div>
      )}
    </div>
  );
}
