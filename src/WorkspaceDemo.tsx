import { useEffect, useState, useRef } from "react";
import { WorkspacePicker, type WorkspaceNode, type WorkspaceDirectory } from "./components/WorkspacePicker";
import { useHydratedReducedMotion } from "./components/shared";
export function Reference({ zh = false }: { zh?: boolean }) {
  const [expanded, expand] = useState<string[]>([]),
    [selected, select] = useState<string | null>(null);
  const touched = useRef(false);
  const reduce = useHydratedReducedMotion();
  useEffect(() => {
    if (reduce || touched.current) return;
    const steps: [number, () => void][] = [
      [900, () => expand(["runs"])],
      [2000, () => expand(["runs", "runs/418"])],
      [3100, () => select("runs/418/report")],
    ];
    const timers = steps.map(([ms, run]) =>
      window.setTimeout(() => {
        if (!touched.current) run();
      }, ms),
    );
    return () => timers.forEach((n) => clearTimeout(n));
  }, [reduce]);
  return (
    <WorkspacePicker
      mode="tree"
      locale={zh ? "zh" : "en"}
      project="research-agent"
      items={items}
      expanded={expanded}
      selected={selected}
      onExpandedChange={(ids) => {
        touched.current = true;
        expand(ids);
      }}
      onSelect={(id) => {
        touched.current = true;
        select(id);
      }}
    />
  );
}

const icons = {
  text: (
    <svg
      color="currentColor"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 7L16 7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M8 11L12 11"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
    </svg>
  ),
  csv: (
    <svg
      color="currentColor"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7.5 17.2196C7.44458 16.0292 6.62155 16 5.50505 16C3.78514 16 3.5 16.406 3.5 18V20C3.5 21.594 3.78514 22 5.50505 22C6.62154 22 7.44458 21.9708 7.5 20.7804M20.5 16L18.7229 20.6947C18.3935 21.5649 18.2288 22 17.968 22C17.7071 22 17.5424 21.5649 17.213 20.6947L15.4359 16M12.876 16H11.6951C11.2231 16 10.9872 16 10.8011 16.0761C10.1672 16.3354 10.1758 16.9448 10.1758 17.5C10.1758 18.0553 10.1672 18.6647 10.8011 18.9239C10.9872 19 11.2232 19 11.6951 19C12.167 19 12.4029 19 12.5891 19.0761C13.2229 19.3354 13.2143 19.9447 13.2143 20.5C13.2143 21.0553 13.2229 21.6647 12.5891 21.9239C12.4029 22 12.167 22 11.6951 22H10.4089"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
    </svg>
  ),
  picture: (
    <svg
      color="currentColor"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="7.5"
        cy="7.5"
        r="1.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></circle>
      <path
        d="M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
      ></path>
      <path
        d="M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424"
        stroke="currentColor"
        strokeWidth="1.6"
      ></path>
    </svg>
  ),
  pdf: (
    <svg
      color="currentColor"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 13V10.6569C20 9.83935 20 9.4306 19.8478 9.06306C19.6955 8.69552 19.4065 8.40649 18.8284 7.82843L14.0919 3.09188C13.593 2.593 13.3436 2.34355 13.0345 2.19575C12.9702 2.165 12.9044 2.13772 12.8372 2.11401C12.5141 2 12.1614 2 11.4558 2C8.21082 2 6.58831 2 5.48933 2.88607C5.26731 3.06508 5.06508 3.26731 4.88607 3.48933C4 4.58831 4 6.21082 4 9.45584V13M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M19.75 16H17.25C16.6977 16 16.25 16.4477 16.25 17V19M16.25 19V22M16.25 19H19.25M4.25 22V19.5M4.25 19.5V16H6C6.9665 16 7.75 16.7835 7.75 17.75C7.75 18.7165 6.9665 19.5 6 19.5H4.25ZM10.25 16H11.75C12.8546 16 13.75 16.8954 13.75 18V20C13.75 21.1046 12.8546 22 11.75 22H10.25V16Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
    </svg>
  ),
  code: (
    <svg
      color="currentColor"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 18C10 18 7.50004 16.1588 7.50003 15.5C7.50003 14.8412 10 13 10 13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M14 18C14 18 16.5 16.1588 16.5 15.5C16.5 14.8412 14 13 14 13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
      <path
        d="M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      ></path>
    </svg>
  ),
};
const items: WorkspaceNode[] = [
  {
    id: "prompts",
    label: "prompts",
    meta: "3",
    children: [
      { id: "prompts/system", label: "system.md", icon: icons.text },
      { id: "prompts/tools", label: "tools.md", icon: icons.text },
      { id: "prompts/style", label: "style-guide.md", icon: icons.text },
    ],
  },
  {
    id: "runs",
    label: "runs",
    children: [
      {
        id: "runs/418",
        label: "run-418",
        meta: "Today",
        children: [
          { id: "runs/418/report", label: "report.md", meta: "12 KB", icon: icons.text },
          { id: "runs/418/sources", label: "sources.csv", meta: "48 rows", icon: icons.csv },
          {
            id: "runs/418/charts",
            label: "charts",
            children: [
              { id: "runs/418/charts/revenue", label: "revenue-by-region.png", icon: icons.picture },
            ],
          },
        ],
      },
      {
        id: "runs/417",
        label: "run-417",
        meta: "Yesterday",
        children: [{ id: "runs/417/report", label: "report.md", meta: "9 KB", icon: icons.text }],
      },
      { id: "runs/409", label: "run-409 · archived", disabled: true, children: [] },
    ],
  },
  { id: "memory", label: "memory", children: [] },
  {
    id: "knowledge",
    label: "knowledge",
    children: [
      {
        id: "knowledge/pricing",
        label: "pricing-2026-competitor-analysis-final-v3-reviewed.pdf",
        meta: "2.4 MB",
        icon: icons.pdf,
      },
    ],
  },
  { id: "agent", label: "agent.yaml", icon: icons.code },
  { id: "readme", label: "README.md", icon: icons.text },
];

const directories: Record<string, string[]> = {
  "/": ["Users", "Volumes"],
  "/Users": ["alex", "team"],
  "/Users/alex": ["Projects", "Documents", "Downloads"],
  "/Users/alex/Projects": ["research-agent", "design-system", "notes"],
  "/Users/alex/Projects/research-agent": ["prompts", "runs", "memory", "knowledge"],
  "/Users/alex/Projects/research-agent/runs": ["run-418", "run-417"],
  "/Users/team": ["research-agent", "marketing"],
  "/Volumes": ["Lab"],
};
const recent = [
  "/Users/alex/Projects/research-agent",
  "/Users/team/research-agent",
  "/Users/alex/Projects/design-system",
  "/Users/alex/Projects/notes",
];
function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Cancelled", "AbortError"));
      },
      { once: true },
    );
  });
}
function PickerExample({ zh, mode }: { zh: boolean; mode: string }) {
  const [value, setValue] = useState(mode === "failure" ? "" : recent[0]);
  const [notice, setNotice] = useState("");
  const fail = useRef(mode === "failure");
  async function read(path = recent[0], signal: AbortSignal): Promise<WorkspaceDirectory> {
    await delay(280, signal);
    if (fail.current) {
      fail.current = false;
      throw new Error(zh ? "目录暂不可读" : "Folder unavailable");
    }
    return {
      current: path,
      parent: path === "/" ? null : path.slice(0, path.lastIndexOf("/")) || "/",
      directories: (directories[path] ?? []).map((name) => ({
        name,
        path: (path === "/" ? "" : path) + "/" + name,
      })),
    };
  }
  return (
    <div style={{ width: "100%", maxWidth: 360, textAlign: mode === "dialog" ? "center" : "start" }}>
      <WorkspacePicker
        locale={zh ? "zh" : "en"}
        inline={mode !== "dialog"}
        value={value}
        recent={recent}
        projects={["/Users/team/marketing", recent[0] + "/"]}
        browse={read}
        onCancel={() => setNotice(zh ? "已取消切换" : "Selection cancelled")}
        onChange={async (path, signal) => {
          await delay(180, signal);
          if (!signal.aborted) {
            setValue(path);
            setNotice(path || (zh ? "无工作区" : "No workspace"));
          }
        }}
      />
      <div
        role="status"
        style={{ minHeight: 20, fontSize: 12, marginTop: 12, textAlign: "center", overflowWrap: "anywhere" }}
      >
        {notice}
      </div>
    </div>
  );
}
export default function WorkspaceDemo({
  zh = false,
  detail = false,
  list = false,
}: {
  zh?: boolean;
  detail?: boolean;
  list?: boolean;
}) {
  const [mode, setMode] = useState(list ? "picker" : "reference"),
    [run, replay] = useState(0);
  return (
    <div className="mui-anim b5-wrap" style={{ width: "100%", minWidth: 0 }}>
      {mode === "reference" ? (
        <Reference key={run} zh={zh} />
      ) : (
        <PickerExample key={mode + run} zh={zh} mode={mode} />
      )}
      {detail && (
        <div className="b5-controls">
          <label>
            {zh ? "演示场景" : "Demo scenario"}{" "}
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="reference">{zh ? "目录树" : "Workspace tree"}</option>
              <option value="picker">{zh ? "Mauvi · 选择工作目录" : "Mauvi · Select folder"}</option>
              <option value="dialog">{zh ? "弹窗选择" : "Dialog"}</option>
              <option value="failure">{zh ? "读取失败与重试" : "Retry on error"}</option>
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
