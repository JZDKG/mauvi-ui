import { useState } from "react";
import { PlanInputContext, type PlanInputPart, type PlanInputData } from "./components/PlanInputContext";
const files = [
  { id: "schema", label: "schema.prisma", tokens: 9400 },
  { id: "billing", label: "billing.ts", tokens: 21300 },
  { id: "notes", label: "meeting-notes.md", tokens: 15400 },
];
export function Reference({ zh = false }: { zh?: boolean }) {
  const [items, set] = useState(files);
  const parts: PlanInputPart[] = [
    { id: "system", label: zh ? "系统提示" : "System prompt", tokens: 4200 },
    { id: "tools", label: zh ? "工具" : "Tools", tokens: 12800 },
    { id: "files", label: zh ? "文件" : "Files", items },
  ];
  return (
    <PlanInputContext
      locale={zh ? "zh" : "en"}
      parts={parts}
      onRemoveItem={(_, id) => set((prev) => prev.filter((item) => item.id !== id))}
    />
  );
}

function sample(zh: boolean): PlanInputData {
  return {
    goal: zh
      ? "为账单页添加 CSV 导出，保留当前筛选条件。"
      : "Export the filtered invoices from Billing as a CSV file.",
    threadContextTruncated: true,
    threadContext: [
      { role: "user", text: zh ? "只需要导出已付款的账单。" : "Only include paid invoices." },
      {
        role: "assistant",
        text: zh ? "我会沿用表格的列顺序和日期格式。" : "I’ll keep the table’s column order and date format.",
      },
    ],
    attachments: [
      { name: "billing.ts", summary: zh ? "账单筛选逻辑" : "Invoice filters" },
      { name: "meeting-notes.md", summary: zh ? "导出格式约定" : "Export format", truncated: true },
    ],
    refinements: zh
      ? ["文件名包含导出日期。", "空结果只保留表头。"]
      : ["Include the date in the filename.", "Keep the header for an empty result."],
  };
}
export default function InputContextDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, select] = useState("plan");
  const [version, reset] = useState(0);
  const data = sample(zh);
  const context = scene === "short" ? { goal: data.goal } : data;
  return (
    <div className="mpic-demo">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Demo scenario"}
            value={scene}
            onChange={(e) => select(e.target.value)}
          >
            <option value="plan">{zh ? "规划依据" : "Plan inputs"}</option>
            <option value="short">{zh ? "仅目标" : "Goal only"}</option>
            <option value="sources">{zh ? "来源分组" : "Context sources"}</option>
          </select>
          <button type="button" onClick={() => reset((v) => v + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {scene === "sources" ? (
        <Reference key={version} zh={zh} />
      ) : (
        <PlanInputContext
          key={version}
          contextId={scene}
          context={context}
          locale={zh ? "zh" : "en"}
          defaultOpen={!detail}
        />
      )}
    </div>
  );
}
