import { useEffect, useRef, useState, type ReactNode } from "react";
import { ApprovalCard, type ApprovalDecision, type ApprovalStatus } from "./components/ApprovalCard";
import { useHydratedReducedMotion } from "./components/shared";

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function Message({ children }: { children: ReactNode }) {
  return (
    <div className="b3-agent">
      <span className="b3-bot" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7-5.6-1.9L10.1 9 12 3.5Z" />
        </svg>
      </span>
      <p className="b3-msg">{children}</p>
    </div>
  );
}

// Only the newsletter mock has autoplay. It has no external handlers or network access.
function Newsletter({ zh }: { zh: boolean }) {
  const chat = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<ApprovalStatus>("pending");
  const [manual, setManual] = useState(false);
  const reduce = useHydratedReducedMotion();
  useEffect(() => {
    if (reduce || manual) return;
    if (status !== "pending") {
      const timer = setTimeout(() => setStatus("pending"), 3200);
      return () => clearTimeout(timer);
    }
    const button = chat.current?.querySelector<HTMLButtonElement>(".mui-ac-approve");
    const press = setTimeout(() => button?.setAttribute("data-pressed", ""), 2800);
    const click = setTimeout(() => {
      button?.removeAttribute("data-pressed");
      button?.click();
    }, 3000);
    return () => {
      clearTimeout(press);
      clearTimeout(click);
      button?.removeAttribute("data-pressed");
    };
  }, [status, manual, reduce]);
  const stop = () => setManual(true);
  return (
    <div
      className="b3-chat"
      ref={chat}
      onPointerEnter={stop}
      onKeyDownCapture={stop}
      onPointerDownCapture={stop}
    >
      <Message>
        {zh ? "十月简报已起草好。现在发送吗？" : "I drafted the October newsletter. Ready to send?"}
      </Message>
      <ApprovalCard
        locale={zh ? "zh" : "en"}
        status={status}
        risk="medium"
        timeoutSec={0}
        allowAlways
        title={zh ? "发送营销邮件" : "Send campaign email"}
        description={zh ? "十月产品更新 · 简报" : "October product update · Newsletter"}
        icon={
          <svg viewBox="0 0 24 24">
            <path d="M4 6.5h16v11H4z" />
            <path d="m4.5 7 7.5 6 7.5-6" />
          </svg>
        }
        details={[
          { label: zh ? "主题" : "Subject", value: zh ? "十月新功能" : "What's new in October" },
          { label: zh ? "发送" : "Send", value: zh ? "今天，上午 9:00" : "Today, 9:00 AM" },
        ]}
        onDecision={(decision) => {
          if (decision.decision === "deny") {
            setStatus("denied");
            return;
          }
          return delay(700).then(() => setStatus("approved"));
        }}
      >
        <div className="b3-people">
          <span className="b3-avatars" aria-hidden="true">
            {["M", "J", "S", "A"].map((initial, i) => (
              <span className="b3-avatar" key={i} data-i={i}>
                {initial}
              </span>
            ))}
          </span>
          <span className="b3-to">
            <span className="b3-names">Mia, Jonas, Sara, Alex</span>
            <span className="b3-more">{zh ? "另有 38 人" : "+38 more"}</span>
          </span>
        </div>
      </ApprovalCard>
      {status !== "pending" && (manual || reduce) && (
        <button className="b3-replay" type="button" onClick={() => setStatus("pending")}>
          {zh ? "重播" : "Replay"}
        </button>
      )}
    </div>
  );
}

function Task({ mode, zh }: { mode: string; zh: boolean }) {
  const [revision, setRevision] = useState(1);
  const [receipt, setReceipt] = useState("");
  const [retry, setRetry] = useState(false);
  const external = mode === "message";
  const expired = (mode === "expired" || mode === "blocked") && revision === 1;
  const id = "ap_18c9_" + revision;
  async function answer(d: ApprovalDecision) {
    await delay(700);
    if (mode === "retry" && !retry) {
      setRetry(true);
      return false;
    }
    if (d.decision === "deny") {
      setReceipt(zh ? "已拒绝，操作未执行。" : "Denied. The action was skipped.");
      return true;
    }
    const granted =
      d.scope === "session"
        ? zh
          ? "已批准并记住本会话同类操作"
          : "Approved for this session"
        : d.editedArgs
          ? zh
            ? "已按修改后的内容批准本次操作"
            : "Approved once with your edits"
          : zh
            ? "已批准本次操作"
            : "Approved once";
    const next =
      mode === "offline"
        ? zh
          ? "，任务已重新排队，请确认本机执行器正在运行。"
          : ". Task requeued. Check the local runner."
        : zh
          ? "，正在继续执行…"
          : ". Resuming the task…";
    setReceipt(granted + next);
    return true;
  }
  return (
    <div className="b3-chat">
      <Message>
        {external
          ? zh
            ? "发布说明已准备好。请核对接收方。"
            : "Release notes are ready. Check the recipient."
          : zh
            ? "需要在工作区执行构建。请核对命令。"
            : "Review the build command before I run it."}
      </Message>
      <ApprovalCard
        requestId={id}
        locale={zh ? "zh" : "en"}
        timeoutSec={mode === "timer" ? 20 : 0}
        title={
          external ? (zh ? "发送发布说明" : "Send release notes") : zh ? "运行构建命令" : "Run build command"
        }
        description={external ? "MCP · send_message" : "Shell · mauvi-ui"}
        risk={external ? "high" : "medium"}
        editableFields={
          external
            ? [
                { label: zh ? "接收方" : "Recipient", key: "channel", value: "#releases" },
                {
                  label: zh ? "消息" : "Message",
                  key: "message",
                  value: zh ? "新版本已准备就绪。" : "The release is ready.",
                  multiline: true,
                },
              ]
            : [{ key: "command", label: zh ? "命令" : "Command", value: "npm run build", multiline: true }]
        }
        details={[
          {
            label: zh ? "影响" : "Impact",
            value: external
              ? zh
                ? "外部发送，无法撤回"
                : "External, irreversible"
              : zh
                ? "写入构建目录，可重新生成"
                : "Build output, reversible",
          },
          {
            label: zh ? "网络" : "Network",
            value: external ? (zh ? "仅本次联网" : "Online for this call") : zh ? "离线执行" : "Offline",
          },
          { label: zh ? "触发来源" : "Source", value: external ? "MCP · Release notes" : "Mauvi · Builder" },
        ]}
        technicalDetails={
          <p>
            {zh ? "调用" : "Call"} · call_742
            <br />
            {zh ? "审批" : "Approval"} · {id}
            <br />
            HEAD · 922c22eb0df3
            <br />
            {zh ? "尝试次数" : "Attempt"} · {revision}
          </p>
        }
        command={"mauvi task status task_42 --approval " + id + " --full"}
        allowSessionGrant={!external}
        expired={expired}
        onRecheck={async () => {
          await delay(700);
          if (mode === "blocked")
            return {
              status: "denied",
              reason: zh ? "当前策略已拒绝该操作。" : "Blocked by the current policy.",
            };
          setRevision((r) => r + 1);
        }}
        onDecision={answer}
        receipt={receipt}
      />
    </div>
  );
}
export default function ApprovalDemo({ zh, detail }: { zh: boolean; detail?: boolean }) {
  const [mode, setMode] = useState("email");
  const [version, setVersion] = useState(0);
  return (
    <div className="b3-demo">
      {mode === "email" ? (
        <Newsletter key={version} zh={zh} />
      ) : (
        <Task key={mode + version} zh={zh} mode={mode} />
      )}
      {detail && (
        <>
          <div className="b3-controls">
            <label>
              {zh ? "演示场景" : "Demo scenario"}{" "}
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                {[
                  ["email", "发送邮件", "Send email"],
                  ["command", "Mauvi · 命令审批", "Mauvi · Command"],
                  ["message", "Mauvi · 外部消息", "Mauvi · External message"],
                  ["expired", "Mauvi · 过期重检", "Mauvi · Expired"],
                  ["blocked", "Mauvi · 重检拒绝", "Mauvi · Policy denial"],
                  ["timer", "Mauvi · 倒计时", "Mauvi · Countdown"],
                  ["retry", "Mauvi · 提交失败", "Mauvi · Retry"],
                  ["offline", "Mauvi · 执行器离线", "Mauvi · Offline runner"],
                ].map(([key, cn, en]) => (
                  <option value={key} key={key}>
                    {zh ? cn : en}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => setVersion((v) => v + 1)}>
              {zh ? "重置" : "Reset"}
            </button>
          </div>
          <p className="b3-hint">
            {mode === "retry"
              ? zh
                ? "首次提交模拟失败，重试时保留修改。"
                : "First submission fails. Retry with edits intact."
              : zh
                ? "仅本地演示，不发送邮件或执行命令。"
                : "Local simulation. No emails or commands are sent."}
          </p>
        </>
      )}
    </div>
  );
}
