import { useRef, useState } from "react";
import { PlanDraftEditor, type PlanDraft } from "./components/PlanDraftEditor";
import { PlanExample } from "./PlanExample";

export function Reference({ zh = false }: { zh?: boolean }) {
  return <PlanExample zh={zh} Card={PlanDraftEditor} />;
}
function Business({ zh }: { zh: boolean }) {
  const [draft, publish] = useState<PlanDraft>({
    planId: "billing",
    baseUpdatedAt: "v1",
    title: zh ? "为账单页添加 CSV 导出" : "Export filtered invoices",
    items: [
      {
        keyId: "filter",
        title: zh ? "保留账单筛选条件" : "Preserve invoice filters",
        executorId: "dev",
        prompt: zh ? "沿用当前表格的筛选条件" : "Use the existing table filters",
        scopeFiles: ["billing.ts"],
        dependsOn: [],
      },
      {
        keyId: "export",
        title: zh ? "导出已付款账单" : "Export paid invoices",
        executorId: "dev",
        prompt: zh ? "保留表格的列顺序" : "Keep the table column order",
        scopeFiles: ["billing.ts"],
        dependsOn: [],
        verifyCommand: "npm test",
        browserVerify: { startCommand: "npm run dev", mobile: true, viewport: { width: 1280, height: 800 } },
      },
      {
        keyId: "check",
        title: zh ? "检查导出文件" : "Verify the CSV",
        executorId: "qa",
        prompt: zh ? "核对导出总行数" : "Check row counts",
        dependsOn: ["export"],
      },
    ],
  });
  const version = useRef(1);
  const [notice, setNotice] = useState("");
  const executors = [
    { id: "dev", name: zh ? "开发" : "Development" },
    { id: "qa", name: zh ? "测试" : "QA" },
  ];
  const bump = (data: PlanDraft) => ({ ...data, baseUpdatedAt: "v" + ++version.current });
  const delay = (signal: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 600);
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(signal.reason);
        },
        { once: true },
      );
    });
  return (
    <>
      <PlanDraftEditor
        draft={draft}
        locale={zh ? "zh" : "en"}
        executors={executors}
        context={{
          goal: zh ? "按账单页当前筛选条件导出 CSV。" : "Use the current invoice filters when exporting CSV.",
        }}
        onDraftChange={() => setNotice("")}
        onSave={async (next, { signal }) => {
          await delay(signal);
          const saved = bump(next);
          publish(saved);
          setNotice(zh ? "已保存草稿" : "Draft saved");
          return saved;
        }}
        onRefine={async (text, next, { signal }) => {
          await delay(signal);
          return [
            {
              itemId: next.items[0].keyId,
              field: "prompt",
              proposedValue: next.items[0].prompt + "\n" + text,
            },
          ];
        }}
        onConfirm={async (next, { signal }) => {
          await delay(signal);
          setNotice((zh ? "已模拟确认 · " : "Simulated confirmation · ") + next.title);
        }}
      />
      <div className="mpic-controls">
        <button
          type="button"
          onClick={() => {
            publish(bump({ ...draft, title: zh ? "按月导出账单" : "Export monthly invoices" }));
            setNotice("");
          }}
        >
          {zh ? "模拟外部更新" : "Simulate external update"}
        </button>
        {notice && <span role="status">{notice}</span>}
      </div>
    </>
  );
}
export default function DraftDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [business, select] = useState(false);
  const [key, reset] = useState(0);
  return (
    <div className="mpde-demo">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Demo scenario"}
            value={business ? "draft" : "plan"}
            onChange={(e) => select(e.target.value === "draft")}
          >
            <option value="plan">{zh ? "计划预览" : "Agent plan"}</option>
            <option value="draft">{zh ? "Mauvi · 计划草稿" : "Mauvi · Draft editor"}</option>
          </select>
          <button type="button" onClick={() => reset((k) => k + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {business ? <Business zh={zh} key={key} /> : <Reference zh={zh} key={key} />}
    </div>
  );
}
