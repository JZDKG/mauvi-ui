import { TableBlock, type MarkdownTable, type TableColumn } from "./components/TableBlock";
import { MarkdownMessage } from "./components/MarkdownMessage";
import { useEffect, useState } from "react";
const design: MarkdownTable = {
  header: ["Tool", "Category", "Website", "Renews"],
  rows: [
    ["Figma", "Design", "figma.com", "Mar 12, 2026"],
    ["Linear", "Issue tracking", "linear.app", "Jan 4, 2026"],
    ["Vercel", "Hosting", "vercel.com", "Aug 21, 2026"],
    ["Framer", "Website", "framer.com", "May 2, 2026"],
    ["Loom", "Video", "loom.com", "Nov 18, 2026"],
  ],
};
const columns: TableColumn[] = [
  { type: "title", width: "30%" },
  {
    type: "tag",
    width: "26%",
    options: design.rows.map((x) => x[1]),
    tones: { Design: "violet", "Issue tracking": "blue", Hosting: "gray", Website: "pink", Video: "green" },
  },
  { type: "link" },
  {
    type: "text",
    width: "18%",
    icon: (
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 4.5h10v9H3zM3 7.5h10M6 2.5v3M10 2.5v3"></path>
      </svg>
    ),
  },
];
export function DesignStack() {
  return (
    <TableBlock title="Design Stack" table={design} columns={columns} editable logos={Object.values(logos)} />
  );
}
// Brand marks from the public Design Stack demo belong to the respective vendors.
const logos = {
  figma: (
    <svg viewBox="0 0 38 57" aria-hidden="true">
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0Z" fill="#1ABCFE"></path>
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0Z" fill="#0ACF83"></path>
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262"></path>
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E"></path>
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF"></path>
    </svg>
  ),
  linear: (
    <svg viewBox="0 0 24 24" fill="#5E6AD2" aria-hidden="true">
      <path d="M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z"></path>
    </svg>
  ),
  vercel: (
    <svg viewBox="0 0 24 24" fill="#171717" className="mtb-mono" aria-hidden="true">
      <path d="M24 22.525H0l12-21.05 12 21.05z"></path>
    </svg>
  ),
  framer: (
    <svg viewBox="0 0 24 24" fill="#171717" className="mtb-mono" aria-hidden="true">
      <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z"></path>
    </svg>
  ),
  loom: (
    <svg viewBox="0 0 24 24" fill="#625DF5" aria-hidden="true">
      <path d="M24 10.665h-7.018l6.078-3.509-1.335-2.312-6.078 3.509 3.508-6.077L16.843.94l-3.508 6.077V0h-2.67v7.018L7.156.94 4.844 2.275l3.509 6.077-6.078-3.508L.94 7.156l6.078 3.509H0v2.67h7.017L.94 16.844l1.335 2.313 6.077-3.508-3.509 6.077 2.312 1.335 3.509-6.078V24h2.67v-7.017l3.508 6.077 2.312-1.335-3.509-6.078 6.078 3.509 1.335-2.313-6.077-3.508h7.017v-2.67H24zm-12 4.966a3.645 3.645 0 1 1 0-7.29 3.645 3.645 0 0 1 0 7.29z"></path>
    </svg>
  ),
};
export function CodeDemo() {
  return <MarkdownMessage highlightLines={[8, 9]} text={sample} />;
}
const sample =
  '```ts agents/reviewer.ts\nimport { defineAgent } from "@acme/agents";\n\nexport const reviewer = defineAgent({\n  name: "Code reviewer",\n  model: "claude-opus",\n  tools: ["github", "linear"],\n  // Ask before anything leaves the repo\n  approval: { required: true, timeout: "2h" },\n  maxSteps: 24,\n});\n```';

const enReport =
  "**Alfama** is the best fit for the 12-person offsite. The plan fits within budget.\n\n| Area | Room | Cost |\n|---|---|---:|\n| **Alfama** | Studio | €480 |\n| Chiado | Loft | €620 |\n\nSee `pli_2026` for availability.";
const zhReport =
  "**阿尔法玛**适合这次 12 人的团队活动。场地费用在预算内。\n\n| 街区 | 场地 | 日租 |\n|---|---|---:|\n| **阿尔法玛** | 工作室 | €480 |\n| 希亚多 | 阁楼 | €620 |\n\n查看 `pli_2026` 的预订进度。";
function Report({ zh, stream }: { zh: boolean; stream: boolean }) {
  const [length, setLength] = useState(0),
    [task, setTask] = useState("");
  const text = stream
    ? (zh
        ? "**检查完成**，以下是本次审查采用的配置。"
        : "**Review complete.** Here is the configuration I used.") +
      "\n\n" +
      sample
    : zh
      ? zhReport
      : enReport;
  useEffect(() => {
    if (!stream) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLength(text.length);
      return;
    }
    let n = 0;
    const timer = setInterval(() => {
      n += 3;
      setLength(n);
      if (n >= text.length) clearInterval(timer);
    }, 48);
    return () => clearInterval(timer);
  }, [text, stream]);
  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <MarkdownMessage
        text={stream ? text.slice(0, length) : text}
        locale={zh ? "zh" : "en"}
        streaming={stream && length < text.length}
        highlightLines={[8, 9]}
        onOpenTaskReference={(ref) => setTask(ref.rowId)}
      />
      {task && (
        <p role="status" style={{ fontSize: 13 }}>
          {task} · {zh ? "已确认预订" : "Booking confirmed"}
        </p>
      )}
    </div>
  );
}
export default function MessageDemo({
  zh,
  table,
  detail,
}: {
  zh: boolean;
  table?: boolean;
  detail?: boolean;
}) {
  const [mode, setMode] = useState(detail ? "reference" : "report"),
    [run, replay] = useState(0);
  const locale = zh ? "zh" : "en";
  const reference = mode === "reference";
  return (
    <div className="b5-wrap mui-anim">
      <div
        key={mode + run}
        style={{ width: "100%", minWidth: 0, maxWidth: table ? 720 : reference ? 480 : 590 }}
      >
        {table ? (
          reference ? (
            <DesignStack />
          ) : (
            <TableBlock
              table={design}
              title={zh ? "设计工具" : "Design Stack"}
              locale={locale}
              onCopy={
                mode === "failure" ? () => Promise.reject(new Error("Clipboard unavailable")) : undefined
              }
            />
          )
        ) : reference ? (
          <CodeDemo />
        ) : (
          <Report zh={zh} stream={mode === "stream"} />
        )}
      </div>
      {detail && (
        <div className="b5-controls">
          <label>
            {zh ? "演示场景" : "Demo scenario"}{" "}
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="reference">{table ? "Design Stack" : "agents/reviewer.ts"}</option>
              <option value="report">
                {table
                  ? zh
                    ? "Mauvi · 只读导出"
                    : "Mauvi · Export"
                  : zh
                    ? "Mauvi · 表格与任务"
                    : "Mauvi · Report"}
              </option>
              {table ? (
                <option value="failure">{zh ? "复制失败" : "Copy failure"}</option>
              ) : (
                <option value="stream">{zh ? "流式代码" : "Stream code"}</option>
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
