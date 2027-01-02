import { useState, useEffect, useRef } from "react";
import { ToolCallCard, ToolCallGroup } from "./components/ToolCallCard";
import { useHydratedReducedMotion } from "./components/shared";

const samples = [
  {
    args: { query: "CRM pricing 2026 small sales team", max_results: 5 },
    result: {
      results: [
        { title: "HubSpot Sales Hub pricing", url: "https://www.hubspot.com/pricing/sales", price_per_seat: 90 },
        { title: "Pipedrive plans and pricing", url: "https://www.pipedrive.com/en/pricing", price_per_seat: 49 },
        { title: "Attio pricing", url: "https://attio.com/pricing", price_per_seat: 59 },
        { title: "Salesforce Starter Suite", url: "https://www.salesforce.com/sales/pricing", price_per_seat: 25 },
        { title: "Close CRM pricing", url: "https://www.close.com/pricing", price_per_seat: 49 },
      ],
      total: 5,
      cached: false,
    },
  },
  {
    args: { url: "https://www.hubspot.com/pricing/sales", timeout_ms: 8000 },
    result: { status: 200, title: "Sales Hub Pricing", words: 2140 },
  },
  {
    args: { stage: "negotiation", owner: "me", limit: 10 },
    result: {
      count: 4,
      deals: [
        { name: "Northwind", value: 18400 },
        { name: "Globex", value: 9600 },
      ],
    },
  },
];
type Props = { zh: boolean; detail?: boolean };
function Sequence({ zh, mode }: { zh: boolean; mode: number }) {
  const reduced = useHydratedReducedMotion();
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState(mode === 1 ? 2 : 0);
  const start = useRef(0);
  const [retryAt, setRetryAt] = useState(4300);
  const automatic = !mode && !reduced;
  useEffect(() => {
    if (!automatic) return;
    start.current = Date.now();
    setRetryAt(4300);
    setPhase(0);
    const timers = [1500, 2700, 4300, 5400, 6700].map((ms, i) => window.setTimeout(() => setPhase(i + 1), ms));
    timers.push(window.setTimeout(() => setCycle((c) => c + 1), 11500));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [cycle, automatic]);
  useEffect(() => {
    if (!automatic && phase === 3) {
      const timer = setTimeout(() => setPhase(5), reduced ? 0 : 1100);
      return () => clearTimeout(timer);
    }
  }, [phase, automatic, reduced]);
  const current = !mode && reduced ? 5 : phase;
  const failed = current === 2,
    running = !failed && current !== 5;
  const pageTime = 5400 - retryAt;
  const amount = [0, 1500, 2700, 2700, 2700 + pageTime, 4000 + pageTime][current];
  const retry = () => {
    if (automatic) setRetryAt(Math.min(Date.now() - start.current, 4300));
    setPhase(3);
  };
  const count = current === 0 ? 1 : current < 4 ? 2 : 3;
  return (
    <ToolCallGroup
      key={cycle}
      variant="compact"
      locale={zh ? "zh" : "en"}
      running={running}
      durationMs={amount}
      label={
        running
          ? zh
            ? "正在使用工具…"
            : "Using tools…"
          : zh
            ? "已使用 " + count + " 个工具"
            : "Used " + count + " tools"
      }
    >
      <ToolCallCard
        name="search_web"
        status={current ? "done" : "running"}
        durationMs={current ? 1500 : 0}
        summary={
          zh
            ? current
              ? "已搜索「2026 年 CRM 定价」"
              : "搜索「2026 年 CRM 定价」"
            : current
              ? "Searched the web for 'CRM pricing 2026'"
              : "Searching the web for 'CRM pricing 2026'"
        }
        args={samples[0].args}
        result={current ? samples[0].result : undefined}
      />
      {current >= 1 && (
        <ToolCallCard
          name="fetch_page"
          status={failed ? "error" : current < 4 ? "running" : "done"}
          durationMs={failed ? 1200 : current < 4 ? 0 : pageTime}
          summary={
            zh
              ? current < 4
                ? "正在读取 hubspot.com/pricing"
                : "已读取 hubspot.com/pricing"
              : current < 4
                ? "Reading hubspot.com/pricing"
                : "Read hubspot.com/pricing"
          }
          args={samples[1].args}
          result={current >= 4 ? samples[1].result : undefined}
          openOnError
          error={
            failed
              ? zh
                ? "请求在 8 秒后超时，hubspot.com 没有响应。"
                : "Request timed out after 8s – hubspot.com didn't respond."
              : undefined
          }
          onRetry={retry}
        />
      )}
      {current >= 4 && (
        <ToolCallCard
          name="crm.list_deals"
          status={current === 5 ? "done" : "running"}
          durationMs={current === 5 ? 1300 : 0}
          summary={
            zh
              ? current === 5
                ? "找到 4 笔洽谈中的交易"
                : "查询未完成的交易"
              : current === 5
                ? "Found 4 open deals in negotiation"
                : "Looking up open deals"
          }
          args={samples[2].args}
          result={current === 5 ? samples[2].result : undefined}
        />
      )}
    </ToolCallGroup>
  );
}

function Waiting({ zh }: { zh: boolean }) {
  const [approved, setApproved] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [retried, setRetried] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const prompt = zh ? "向哪些客户发送报价？" : "Which customers should receive quotes?";
  const recipients = zh ? "仅限已确认的客户" : "Confirmed customers only";
  return (
    <ToolCallGroup
      variant="compact"
      locale={zh ? "zh" : "en"}
      label={zh ? "报价准备" : "Prepare quotes"}
      durationMs={1800 + (retried ? 1100 : 0)}
    >
      <ToolCallCard
        name="send_quote"
        status={approved ? "done" : "approval"}
        durationMs={180}
        summary={zh ? "申请发送报价权限" : "Request permission to send quotes"}
        args={{ scope: "quotes:send" }}
        result={approved ? (zh ? "已批准" : "Approved") : undefined}
        detail={
          !approved ? (
            <button className="mtc-retry" type="button" onClick={() => setApproved(true)}>
              {zh ? "模拟批准" : "Simulate approval"}
            </button>
          ) : null
        }
      />
      <ToolCallCard
        name="ask_user"
        status={answered ? "done" : "answer"}
        durationMs={320}
        summary={prompt}
        detail={
          <div className="mtc-section">
            <strong>{prompt}</strong>
            {answered ? (
              recipients
            ) : (
              <button className="mtc-retry" type="button" onClick={() => setAnswered(true)}>
                {recipients}
              </button>
            )}
          </div>
        }
      />
      <ToolCallCard
        name="fetch_page"
        status={busy ? "running" : retried ? "done" : "error"}
        durationMs={busy ? 0 : retried ? 1100 : 1300}
        summary={zh ? "获取销售报价" : "Fetch sales pricing"}
        args={samples[1].args}
        error={!retried && !busy ? (zh ? "读取报价超时。" : "Pricing request timed out.") : undefined}
        result={retried ? samples[1].result : undefined}
        onRetry={() => {
          setBusy(true);
          timer.current = window.setTimeout(() => {
            setBusy(false);
            setRetried(true);
          }, 1100);
        }}
      />
    </ToolCallGroup>
  );
}

export default function ToolCallDemo({ zh, detail }: Props) {
  const [mode, setMode] = useState(0);
  return (
    <div className="b1-demo">
      <div className="b1-chat">
        <p className="b1-you">
          {mode === 2
            ? zh
              ? "准备报价，发送前先确认客户。"
              : "Prepare quotes and confirm recipients before sending."
            : zh
              ? "比较适合我们 10 人团队的 CRM 价格，查看未完成的交易。"
              : "Compare CRM pricing for our 10-person team and check open deals."}
        </p>
        {mode === 2 ? <Waiting zh={zh} /> : <Sequence key={mode} zh={zh} mode={mode} />}
      </div>
      {detail && (
        <div className="b1-controls">
          <label>
            {zh ? "演示场景" : "Demo scenario"}
            <select value={mode} onChange={(e) => setMode(Number(e.target.value))}>
              {(zh
                ? ["连续调用", "手动重试", "Mauvi · 等待与授权"]
                : ["Live calls", "Manual retry", "Mauvi · Waiting for input"]
              ).map((s, i) => (
                <option value={i} key={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
