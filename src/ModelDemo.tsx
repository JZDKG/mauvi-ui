import { messages } from "./i18n/messages";
import { useEffect, useRef, useState } from "react";
import { ModelPicker } from "./components/ModelPicker";
import { ComponentStyles } from "./components/shared";
export function Reference() {
  const [open, setOpen] = useState(false);
  const autoplay = useRef<number | undefined>(undefined);
  useEffect(() => {
    autoplay.current = window.setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(autoplay.current);
  }, []);
  return (
    <>
      <ComponentStyles name="ModelPreview" css={previewCSS} />
      <div className="mdp-demo mdp-demo--clean">
        <div className="mdp-demo__composer">
          <div className="mdp-demo__text">Ask anything…</div>
          <div className="mdp-demo__bar">
            <ModelPicker
              variant="metrics"
              defaultValue="sonnet"
              open={open}
              onOpenChange={(next) => {
                clearTimeout(autoplay.current);
                setOpen(next);
              }}
            />
            <span className="mdp-demo__send" aria-hidden>
              {send}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
const send = (
  <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
    <path
      d="M7 11.5v-9M3.2 6.3 7 2.5l3.8 3.8"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></path>
  </svg>
);
const previewCSS = `.mdp-demo { grid-template-columns: min(360px, 100%, 100vw - 64px); color: #0a0a0a; font-size: 13px; line-height: 18.571px; place-content: start center; width: 100%; height: 470px; font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; display: grid; }
.mdp-demo__composer { background: rgb(255, 255, 255); border-radius: 18px; padding: 12px 10px 8px; box-shadow: rgb(236, 236, 236) 0px 0px 0px 1px, rgba(0, 0, 0, 0.04) 0px 1px 2px; }
.mdp-demo__text { color: rgb(143, 143, 143); padding: 0px 6px 14px; font-size: 13.5px; line-height: 20px; }
.mdp-demo__bar { justify-content: space-between; align-items: center; gap: 8px; display: flex; }
.mdp-demo__send { color: rgb(255, 255, 255); background: rgb(23, 23, 23); border-radius: 50%; place-items: center; width: 30px; height: 30px; display: grid; }
:where(.dark, [data-theme="dark"]) .mdp-demo { color: #ededed; }
:where(.dark, [data-theme="dark"]) .mdp-demo__composer { background: rgb(25, 25, 27); box-shadow: rgb(42, 42, 46) 0px 0px 0px 1px; }
:where(.dark, [data-theme="dark"]) .mdp-demo__send { color: rgb(23, 23, 23); background: rgb(237, 237, 237); }
.mdp-demo--clean .mdp-demo__composer { border-radius: 10px; padding: 14px 10px 10px; box-shadow: rgba(0, 0, 0, 0.06) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.1) 0px 1px 1px -1px, rgba(0, 0, 0, 0.05) 0px 1px 2px; }
.mdp-demo--clean .mdp-demo__text { color: rgba(0, 0, 0, 0.27); padding: 0px 4px 14px; font-size: 13px; }
.mdp-demo--clean .mdp-demo__send { color: rgb(252, 252, 252); background: rgba(0, 0, 0, 0.88); border-radius: 6px; width: 28px; height: 28px; }
:where(.dark, [data-theme="dark"]) .mdp-demo--clean .mdp-demo__composer { background: rgb(28, 28, 30); box-shadow: rgba(255, 255, 255, 0.1) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.4) 0px 1px 2px; }
:where(.dark, [data-theme="dark"]) .mdp-demo--clean .mdp-demo__text { color: rgba(255, 255, 255, 0.3); }
:where(.dark, [data-theme="dark"]) .mdp-demo--clean .mdp-demo__send { color: rgb(22, 22, 24); background: rgba(255, 255, 255, 0.92); }`;
import { ModelCatalogPicker, type ModelCatalog } from "./components/ModelPicker";
import { EffortSlider } from "./components/EffortSlider";

const catalog: ModelCatalog = {
  defaultModel: "sonnet",
  models: [
    {
      id: "sonnet",
      name: "Sonnet 5.5",
      group: "Cloud",
      reasoningEfforts: ["low", "medium", "high", "xhigh"],
    },
    { id: "swift", name: "Swift", group: "Cloud", reasoningEfforts: ["low", "medium"] },
    {
      id: "local-reasoning-extended",
      name: "Mauvi local reasoning · Extended context 128K",
      group: "On device",
      reasoningEfforts: ["none", "minimal", "medium", "ultra"],
    },
    { id: "offline", name: "Offline", group: "On device", disabled: true },
  ],
};
function CatalogDemo({ zh, mode }: { zh: boolean; mode: string }) {
  const [model, setModel] = useState(""),
    [effort, setEffort] = useState("high"),
    [steps, setSteps] = useState(""),
    [ready, configure] = useState(mode !== "setup");
  const attempts = useRef(0);
  return (
    <div style={{ width: "100%", maxWidth: 340, minHeight: 420, padding: "8px 0" }}>
      <ModelCatalogPicker
        locale={zh ? "zh" : "en"}
        model={model}
        reasoningEffort={effort}
        maxStepsInput={steps}
        onMaxStepsChange={setSteps}
        onModelChange={(id, next) => {
          setModel(id);
          setEffort(next);
        }}
        onEffortChange={setEffort}
        setupWaiting={!ready}
        onSetup={() => configure(true)}
        disabled={mode === "disabled"}
        loadCatalog={async () => {
          await new Promise((resolve) => setTimeout(resolve, 320));
          if (mode === "retry" && !attempts.current++) throw Error("Offline");
          return catalog;
        }}
        defaultModel="sonnet"
      />
    </div>
  );
}
export default function ModelControlsDemo({
  zh = false,
  detail = false,
  effort = false,
}: {
  zh?: boolean;
  detail?: boolean;
  effort?: boolean;
}) {
  const [mode, set] = useState(effort ? "segments" : "reference"),
    [key, replay] = useState(0);
  const text = (en: string, cn: string) => (zh ? cn : en);
  return (
    <div className="mui-anim b5-wrap" style={{ width: "100%", minWidth: 0 }}>
      <div
        key={mode + key}
        style={{
          display: "grid",
          width: "100%",
          justifyItems: "center",
          gridTemplateColumns: "minmax(0,1fr)",
        }}
      >
        {mode === "reference" ? (
          <Reference />
        ) : mode === "segments" ? (
          <EffortSlider variant="segmented" />
        ) : mode === "legacy" ? (
          effort ? (
            <EffortSlider />
          ) : (
            <LegacyPicker zh={zh} />
          )
        ) : (
          <CatalogDemo zh={zh} mode={mode} />
        )}
      </div>
      {detail && (
        <div className="b5-controls">
          <label>
            {text("Demo scenario", "演示场景")}{" "}
            <select value={mode} onChange={(e) => set(e.target.value)}>
              <option value="reference">{text("Model metrics", "模型对比")}</option>
              <option value="segments">{text("Effort control", "推理强度")}</option>
              <option value="catalog">{text("Mauvi · Model catalog", "Mauvi · 模型目录")}</option>
              <option value="setup">{text("Connection setup", "连接设置")}</option>
              <option value="retry">{text("Retry on error", "目录失败与重试")}</option>
              <option value="disabled">{text("Read only", "只读状态")}</option>
              <option value="legacy">
                {effort ? text("Dot slider", "点阵滑杆") : text("Searchable picker", "搜索选择器")}
              </option>
            </select>
          </label>
          <button type="button" onClick={() => replay((k) => k + 1)}>
            {text("Replay", "重播")}
          </button>
        </div>
      )}
    </div>
  );
}

function LegacyPicker({ zh }: { zh: boolean }) {
  const t = messages[zh ? "zh" : "en"];
  const [thinking, setThinking] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [effort, setEffort] = useState<"low" | "medium" | "high">("medium");
  return (
    <div className="row">
      <span className="demo-hint">{t.demos.modelPicker.activeLabel}</span>
      <ModelPicker
        models={t.demos.modelPicker.models}
        labels={t.componentLabels.modelPicker}
        thinking={thinking}
        onThinkingChange={setThinking}
        effort={effort}
        onEffortChange={setEffort}
        webSearch={webSearch}
        onWebSearchChange={setWebSearch}
      />
    </div>
  );
}
