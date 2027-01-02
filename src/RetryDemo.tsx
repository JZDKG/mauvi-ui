import { useState } from "react";
import { RetryTaskForm, type RetryRequest } from "./components/RetryTaskForm.js";
import { Reference as Model } from "./ResearchDemo";
import { Button } from "./components/retry-button.js";
import { TextArea } from "./components/retry-area.js";
type Sample = "select" | "text-area" | "button";
export function Reference({ kind }: { kind: Sample }) {
  if (kind === "select") return <Model kind="select" />;
  if (kind === "text-area")
    return (
      <TextArea
        label="Company context"
        defaultValue={
          "We're Acme, a 40-person B2B company selling scheduling software to clinics in Germany and Austria.\nCommon terms: MRR, churn, onboarding call, practice (= customer).\nAnswer in English unless someone writes in German."
        }
        hint="Added to every chat in this workspace."
        expandedRows={12}
        maxLength={2000}
        expandable
        counter
      />
    );
  return (
    <>
      <style
        href="mrt-demo"
        precedence="default"
      >{`.mrt-actions{font:13px/1.42854 Inter,ui-sans-serif,system-ui,-apple-system,sans-serif;color:#0a0a0a}:where(.dark,[data-theme="dark"]) .mrt-actions{color:#ededed}`}</style>
      <div
        className="mrt-actions"
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
      >
        <span>
          <Button variant="ghost">Cancel</Button>
        </span>
        <span>
          <Button
            variant="secondary"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16.5 7.5S13.19 3 12 3 7.5 7.5 7.5 7.5M12 4v11"></path>
                <path d="M3 16.5v1.5A3 3 0 0 0 6 21h12a3 3 0 0 0 3-3v-1.5"></path>
              </svg>
            }
          >
            Upload
          </Button>
        </span>
        <span>
          <Button
            iconRight={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5.5V19"></path>
                <path d="M18 11s-4.42-6-6-6-6 6-6 6"></path>
              </svg>
            }
          >
            Send
          </Button>
        </span>
      </div>
    </>
  );
}
type ExampleKind = "plan" | "task" | "failure" | "evidence" | "conflict" | "interrupted";
function Example({ scene, zh }: { scene: ExampleKind; zh: boolean }) {
  const [result, setResult] = useState<RetryRequest>();
  const [version, setVersion] = useState(1);
  const [failed, setFailed] = useState(false);
  const independent = scene === "task";
  const evidence = ["evidence", "conflict", "interrupted"].includes(scene);
  const ticket = { threadId: "thread-7", ticketId: "ticket-42" };
  return (
    <div style={{ textAlign: "left", minWidth: 0 }}>
      <RetryTaskForm
        title={zh ? "修复结账页的窄屏布局" : "Fix checkout on narrow screens"}
        detail={
          evidence
            ? zh
              ? "等待复核 · 第 2 次交付"
              : "Ready for review · Attempt 2"
            : zh
              ? "验证失败 · 付款按钮超出屏幕"
              : "Verification failed · Pay button is off screen"
        }
        route={
          independent
            ? { ...ticket, kind: "independent_ticket", assignmentId: "dev-2" }
            : { ...ticket, kind: "plan_item", planId: "plan-1", itemId: "checkout" }
        }
        initialExecutorId="codex"
        locale={zh ? "zh" : "en"}
        executors={[
          { id: "codex", label: "Codex CLI", available: true, enabled: true },
          { id: "claude-code", label: "Claude Code", available: true, enabled: true },
          {
            id: "agy",
            label: "AGY CLI",
            available: false,
            enabled: true,
            reason: zh ? "此工作区未安装" : "Not installed in this workspace",
          },
        ]}
        evidence={
          evidence
            ? {
                target: {
                  kind: "browser_case",
                  sourceAssignmentId: "dev-2",
                  verificationId: "check-2",
                  caseId: "checkout",
                  viewport: "390x844",
                  contentId: "checkout-v" + version,
                },
                summary: (zh ? "结账页" : "Checkout") + " · 390 × 844 · v" + version,
                model: "gpt-5",
              }
            : undefined
        }
        onRefresh={() => setVersion((v) => v + 1)}
        onSubmit={async (request, signal) => {
          await new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 650);
            signal.addEventListener(
              "abort",
              () => {
                window.clearTimeout(timer);
                resolve();
              },
              { once: true },
            );
          });
          if (signal.aborted) return;
          if (!failed) {
            setFailed(true);
            if (scene === "failure") throw Error(zh ? "请求超时，请重试。" : "Request timed out. Try again.");
            if (scene === "conflict") throw Object.assign(Error("Conflict"), { status: 409 });
            if (scene === "interrupted") {
              setVersion((v) => v + 1);
              throw Error(zh ? "未收到确认。" : "No acknowledgement received.");
            }
          }
          setResult(request);
        }}
      />
      {result && (
        <div style={{ font: "13px/20px var(--mui-font)", marginTop: 16, color: "var(--mui-text)" }}>
          {zh ? "本地请求预览，未发送" : "Local request preview · Nothing was sent"}
          <pre style={{ fontSize: 12, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default function RetryDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scene, setScene] = useState<ExampleKind | Sample>("plan");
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
            <option value="plan">{zh ? "计划项重试" : "Plan item"}</option>
            <option value="task">{zh ? "独立研发任务" : "Independent task"}</option>
            <option value="failure">{zh ? "首次提交失败" : "First request fails"}</option>
            <option value="evidence">{zh ? "针对证据提出修改" : "Evidence feedback"}</option>
            <option value="conflict">{zh ? "证据冲突" : "Version conflict"}</option>
            <option value="interrupted">{zh ? "回执丢失" : "Lost response"}</option>
            <option value="select">Select</option>
            <option value="text-area">Text Area</option>
            <option value="button">Button</option>
          </select>
          <button type="button" onClick={() => reset((v) => v + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {scene === "select" || scene === "text-area" || scene === "button" ? (
        <div style={{ width: "100%", maxWidth: 420, margin: "auto", textAlign: "left" }}>
          <Reference key={scene + key} kind={scene} />
        </div>
      ) : (
        <Example key={scene + key} scene={scene} zh={zh} />
      )}
    </div>
  );
}
