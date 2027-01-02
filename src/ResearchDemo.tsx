import { ResearchTaskSettings, type ResearchRequest } from "./components/ResearchTaskSettings.js";
import { useState } from "react";
import { Select } from "./components/research-select.js";
import { Switch } from "./components/research-switch.js";
import { Field } from "./components/research-field.js";

type Sample = "select" | "switch" | "text-field";
export function Reference({ kind }: { kind: Sample }) {
  const [name, setName] = useState("Maya Labs");
  if (kind === "switch")
    return (
      <Switch
        placement="end"
        label="Daily digest"
        description="Approvals waiting, runs that finished or failed"
        defaultChecked
      />
    );
  if (kind === "text-field")
    return <Field label="Workspace name" value={name} onChange={setName} maxLength={32} />;
  return (
    <Select
      label="Default model"
      defaultValue="auto"
      options={[
        { value: "auto", label: "Auto", description: "Picks the model for each message" },
        { value: "opus", label: "Claude Opus 5.5", description: "Best for hard, long questions" },
        { value: "sonnet", label: "Claude Sonnet 5.5", description: "Fast and strong for most work" },
        { value: "haiku", label: "Claude Haiku 5.5", description: "Quickest, for short answers" },
        {
          value: "custom",
          label: "Your own model",
          description: "Add an endpoint in Models first",
          disabled: true,
        },
      ]}
    />
  );
}
function Example({ zh, external }: { zh: boolean; external: boolean }) {
  const [workspace, choose] = useState("mauvi-ui");
  const [result, setResult] = useState<ResearchRequest>();
  return (
    <>
      <ResearchTaskSettings
        locale={zh ? "zh" : "en"}
        workspace={workspace}
        onChooseWorkspace={() => {
          choose(workspace ? "" : "mauvi-ui");
          setResult(undefined);
        }}
        defaultValue={{
          text: zh ? "为登录表单补充键盘导航测试。" : "Add keyboard navigation tests for the sign-in form.",
          enabled: true,
          verifyCommand: "npm test",
          executorId: external ? "codex" : "",
          model: "gpt-5",
          reasoningEffort: "medium",
          maxSteps: "40",
          brief: { acceptance: zh ? "Tab 键按顺序移动焦点。" : "Tab moves focus in order." },
        }}
        executors={[
          { id: "builtin", label: zh ? "内置执行器" : "Built-in" },
          { id: "codex", label: "Codex CLI" },
          {
            id: "claude",
            label: "Claude Code",
            available: false,
            description: zh ? "尚未配置" : "Not configured",
          },
        ]}
        models={[
          { id: "gpt-5", label: "GPT-5", efforts: ["low", "medium", "high"] },
          { id: "gpt-5-mini", label: "GPT-5 mini", efforts: ["minimal", "low", "medium", "high"] },
        ]}
        defaultEfforts={["low", "medium", "high"]}
        onChange={() => setResult(undefined)}
        onSubmit={(body) => {
          setResult(body);
          return true;
        }}
      />
      {result && (
        <div
          style={{
            width: "100%",
            maxWidth: 510,
            justifySelf: "center",
            font: "13px/20px var(--mui-font)",
            color: "var(--mui-text)",
          }}
        >
          {zh ? "本地请求预览，未发送" : "Local request preview · Nothing was sent"}
          <pre
            dir="ltr"
            style={{ fontSize: 12, whiteSpace: "pre-wrap", overflowWrap: "anywhere", textAlign: "left" }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </>
  );
}

export default function ResearchDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, setScene] = useState<"task" | "external" | Sample>("task");
  const [key, reset] = useState(0);
  return (
    <div className="mpde-demo-content">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={scene}
            onChange={(e) => setScene(e.target.value as typeof scene)}
          >
            <option value="task">{zh ? "研发任务" : "Research task"}</option>
            <option value="external">{zh ? "外部开发执行器" : "External developer"}</option>
            <option value="select">Select</option>
            <option value="switch">Switch</option>
            <option value="text-field">Text Field</option>
          </select>
          <button type="button" onClick={() => reset((k) => k + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {scene === "task" || scene === "external" ? (
        <Example key={scene + key} zh={zh} external={scene === "external"} />
      ) : (
        <div style={{ width: "100%", maxWidth: 320, margin: "auto", textAlign: "left" }}>
          <Reference key={scene + key} kind={scene} />
        </div>
      )}
    </div>
  );
}
