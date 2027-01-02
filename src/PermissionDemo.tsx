import { useState, type ReactNode } from "react";
import type { ChatComposerProps } from "./components/ChatComposer";
import type { PermissionHost, PermissionSnapshot } from "./components/permission-host.js";

// Isolated scenarios only. No native bridge, filesystem access or persistent grants.
export function PermissionDemo({
  zh,
  detail,
  composer,
  children,
}: {
  zh: boolean;
  detail: boolean;
  composer?: boolean;
  children: (host?: PermissionHost, home?: ChatComposerProps["newThread"]) => ReactNode;
}) {
  const [scenario, choose] = useState("reference");
  const [state, commit] = useState<PermissionSnapshot>({
    permissionVersion: 0,
    mode: "request_approval",
    fullAccessAvailable: true,
    fullAccessActive: false,
  });
  if (!detail) return children();
  const host: PermissionHost = {
    threadId: "example",
    state: {
      ...state,
      revocation:
        scenario === "revoking"
          ? { status: "pending" }
          : scenario === "failed"
            ? { status: "cleanup_failed", jobs: ["build"] }
            : undefined,
    },
    async apply(mode, { signal, expectedVersion }) {
      if (!signal.aborted)
        commit({ ...state, mode, permissionVersion: expectedVersion + 1, fullAccessActive: false });
    },
    confirmFullAccess:
      scenario !== "desktop"
        ? undefined
        : async ({ signal, expectedVersion }) => {
            await new Promise<void>((resolve) => window.setTimeout(resolve, 600));
            if (
              signal.aborted ||
              !window.confirm(
                zh
                  ? "仅作演示。模拟允许此会话完全访问？"
                  : "Simulation only. Allow full access for this thread?",
              )
            )
              return false;
            commit({ ...state, permissionVersion: expectedVersion + 1, fullAccessActive: true });
          },
  };
  return (
    <>
      <div
        className="permission-scenarios"
        style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}
      >
        <select
          aria-label={zh ? "权限演示场景" : "Permission scenario"}
          style={{
            background: "transparent",
            font: "inherit",
            color: "inherit",
            border: "1px solid var(--mui-border)",
            borderRadius: 8,
            padding: "4px 8px",
          }}
          value={scenario}
          onChange={(e) => {
            choose(e.target.value);
            commit({
              ...state,
              mode: "request_approval",
              permissionVersion: state.permissionVersion + 1,
              fullAccessActive: false,
            });
          }}
        >
          <option value="reference">{zh ? "默认演示" : "Default demo"}</option>
          <option value="web">{zh ? "普通浏览器" : "Browser only"}</option>
          <option value="desktop">{zh ? "模拟桌面确认" : "Simulated desktop"}</option>
          {composer && <option value="home">{zh ? "新会话首次发送" : "New thread"}</option>}
          <option value="revoking">{zh ? "正在收回" : "Revoking access"}</option>
          <option value="failed">{zh ? "收回未完成" : "Cleanup incomplete"}</option>
        </select>
      </div>
      {scenario === "home"
        ? children(undefined, {
            draftId: "example",
            confirmFullAccess: async (signal) => {
              await new Promise<void>((resolve) => window.setTimeout(resolve, 600));
              if (
                signal.aborted ||
                !window.confirm(
                  zh ? "仅作演示。确认完全访问并发送？" : "Simulation only. Confirm full access and send?",
                )
              )
                return false;
              return { ...state, fullAccessActive: true };
            },
          })
        : children(scenario === "reference" ? undefined : host)}
    </>
  );
}
