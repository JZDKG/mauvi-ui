import { PlanChanges, type ChangeReviewProps, type PlanDecision } from "./components/PlanChanges";
import { useState, useEffect } from "react";

import { useHydratedReducedMotion } from "./components/shared";

const timeline = [
  ["brief", "Read the brief", "阅读需求", 20, 0, 16, 0.03, []],
  ["copy", "Draft the copy", "撰写文案", 40, 17, 69, 0.23, ["brief"]],
  ["layout", "Build the layout", "搭建布局", 60, 17, 102, 0.47, ["brief"]],
  ["tests", "Write the tests", "编写测试", 30, 70, 98, 0.09, ["copy"]],
  ["stripe", "Wire up Stripe", "接入 Stripe", 45, 103, 141, 0.14, ["layout"]],
  ["fix", "Run tests and fix", "运行测试并修复", 35, 142, 197, 0.31, ["stripe", "tests"]],
  ["pr", "Open the pull request", "创建合并请求", 15, 198, 212, 0.03, ["fix"]],
] as const;

export function Timeline({ time, zh = false }: { time: number; zh?: boolean }) {
  const now = Math.min(212000, time);
  const steps = timeline.map(([id, en, cn, plan, begin, finish, price, deps]) => {
    const start = begin * 1000,
      end = finish * 1000;
    return {
      id,
      title: zh ? cn : en,
      plan: plan * 1000,
      deps,
      start: now >= start ? start : undefined,
      end: now >= end ? end : undefined,
      cost: price * Math.min(1, Math.max(0, (now - start) / (end - start))),
    };
  });
  return (
    <PlanChanges
      mode="actual"
      steps={steps}
      now={now}
      budget={1.03}
      task={zh ? "上线定价页面" : "Ship the pricing page"}
      locale={zh ? "zh" : "en"}
    />
  );
}
function seed(zh: boolean): ChangeReviewProps["plan"] {
  return {
    id: "release",
    items: [
      { id: "draft", title: zh ? "定价页文案" : "Pricing copy", executorId: "Writer" },
      {
        id: "pay",
        title: zh ? "结账流程" : "Checkout",
        verifyCommand: "npm test",
        executorId: "Atlas",
        dependsOn: ["draft"],
      },
    ],
    changes: [
      {
        id: "c1",
        demandKey: "PAY-18",
        updatedAt: "v2",
        basePlanVersion: "v1",
        targetItemId: "pay",
        changeKind: "supplement",
        status: "pending_confirmation",
        title: zh ? "增加移动端结账验收" : "Check mobile checkout",
        summary: zh
          ? "发布前验证窄屏下的支付按钮。"
          : "Verify the payment button on narrow screens before release.",
        proposedItem: {
          verifyCommand: "npm run test:checkout",
          acceptance: zh ? "在 390px 宽度下可完成支付" : "Pay at 390px without horizontal scrolling",
        },
        sourceReceiptId: "QA-14",
      },
    ],
    handoffs: [
      {
        id: "h1",
        planItemId: "draft",
        reviewId: "R-21",
        fromExecutorId: "Writer",
        toExecutorId: "Atlas",
        status: "pending_confirmation",
        findings: [zh ? "试用期限与结账页不一致。" : "The trial period differs from checkout."],
        actions: [
          { kind: "review", status: "pending", label: zh ? "复核试用条款" : "Review the trial terms" },
        ],
      },
    ],
  };
}

function ReviewDemo({ zh }: { zh: boolean }) {
  const [plan, setPlan] = useState(() => seed(zh));
  function act(request: PlanDecision) {
    setPlan((p) => {
      if (request.kind === "handoff") {
        const status = request.action === "confirm" ? ("completed" as const) : ("cancelled" as const);
        return {
          ...p,
          handoffs: p.handoffs?.map((h) => ({
            ...h,
            status,
            actions: h.actions?.map((a) => ({ ...a, status })),
          })),
        };
      }
      const status = ({ confirm: "confirmed", defer: "deferred", cancel: "cancelled" } as const)[
        request.action
      ];
      return {
        ...p,
        changes: p.changes?.map((c) => ({
          ...c,
          status,
          updatedAt: c.updatedAt + "+",
          history: [
            ...(c.history ?? []),
            { at: c.updatedAt, status, summary: c.title, priorSnapshot: p.items?.[1] },
          ],
        })),
      };
    });
  }
  return <PlanChanges plan={plan} onAction={act} locale={zh ? "zh" : "en"} />;
}

function LiveDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const reduced = useHydratedReducedMotion();
  const [time, setTime] = useState(0);
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (paused || reduced) return;
    let last = performance.now();
    let id = requestAnimationFrame(function advance(t) {
      if (t - last >= 30) {
        const delta = (t - last) * 10;
        setTime((old) => (old + delta) % 252000);
        last = t;
      }
      id = requestAnimationFrame(advance);
    });
    return () => cancelAnimationFrame(id);
  }, [paused, reduced]);
  return (
    <>
      <Timeline time={reduced ? 120000 : time} zh={zh} />
      {detail && !reduced && (
        <div className="mpic-controls">
          <button type="button" onClick={() => pause(!paused)}>
            {paused ? (zh ? "继续" : "Resume") : zh ? "暂停" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => {
              setTime(212000);
              pause(true);
            }}
          >
            {zh ? "查看结果" : "Show result"}
          </button>
        </div>
      )}
    </>
  );
}

export default function ChangesDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [review, select] = useState(false);
  const [key, reset] = useState(0);
  return (
    <div className="mpde-demo-content mpch-demo">
      {detail && (
        <div className="mpic-controls">
          <select
            aria-label={zh ? "演示场景" : "Example"}
            value={review ? "review" : "actual"}
            onChange={(e) => select(e.target.value === "review")}
          >
            <option value="actual">{zh ? "计划与实际" : "Plan vs actual"}</option>
            <option value="review">{zh ? "变更与交接" : "Changes and handoffs"}</option>
          </select>
          <button type="button" onClick={() => reset((k) => k + 1)}>
            {zh ? "重置" : "Reset"}
          </button>
        </div>
      )}
      {review ? <ReviewDemo key={key} zh={zh} /> : <LiveDemo key={key} zh={zh} detail={detail} />}
    </div>
  );
}
