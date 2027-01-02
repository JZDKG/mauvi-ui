import { useEffect, useRef, useState, type ComponentType } from "react";
import type { DraftStep, DraftStepsProps } from "./components/plan-steps";
function sample(zh: boolean): DraftStep[] {
  return [
    {
      id: "sales",
      title: zh ? "拉取第三季度收入和 ARR" : "Pull Q3 revenue and ARR",
      detail: zh ? "月收入、ARR 与净留存率" : "Monthly revenue, ARR and net retention",
      tool: "stripe.query",
    },
    {
      id: "product",
      title: zh ? "汇总产品发布情况" : "Summarize product launches",
      detail: zh ? "已发布项目与采用情况" : "Shipped projects and adoption",
      tool: "linear.search",
    },
    {
      id: "slides",
      title: zh ? "制作 KPI 幻灯片" : "Build the KPI slides",
      detail: zh ? "在董事会模板中绘制六张图表" : "Six charts in the board template",
      tool: "slides.create",
    },
    {
      id: "memo",
      title: zh ? "撰写董事会备忘录" : "Draft the board memo",
      detail: zh ? "一页总结成果、风险和诉求" : "One page, wins, risks and asks",
      tool: "docs.write",
    },
    {
      id: "mail",
      title: zh ? "将草稿发给 Maya 审阅" : "Send the draft to Maya for review",
      tool: "gmail.draft",
    },
  ];
}
export function PlanExample({ zh = false, Card }: { zh?: boolean; Card: ComponentType<DraftStepsProps> }) {
  const [steps, set] = useState(() => sample(zh));
  const [status, phase] = useState<"draft" | "running" | "done">("draft");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function run(list: DraftStep[], start = 0, retry = false) {
    let current: DraftStep[] = list.map((s, i) =>
      i < start ? s : { ...s, status: "pending", duration: undefined, error: undefined },
    );
    phase("running");
    set(current);
    function advance(i: number) {
      if (i >= current.length) {
        phase("done");
        set(current);
        return;
      }
      const step = current[i],
        duration =
          ({ sales: 1300, product: 1100, slides: 1400, memo: 1250, mail: 900 } as Record<string, number>)[
            step.id
          ] ?? 1000;
      current = current.map((s, k) => (k === i ? { ...s, status: "active" } : s));
      set(current);
      timer.current = window.setTimeout(() => {
        const failed = !retry && step.id === "slides";
        current = current.map((s, k) =>
          k !== i
            ? s
            : failed
              ? {
                  ...s,
                  status: "failed",
                  error: zh ? "幻灯片 API 在 30 秒后超时" : "Slides API timed out after 30s",
                }
              : { ...s, status: "done", duration: duration / 1000 },
        );
        if (failed) set(current);
        else advance(i + 1);
      }, duration);
    }
    timer.current = window.setTimeout(() => advance(start), 350);
  }
  return (
    <div className="pl-demo">
      <Card
        locale={zh ? "zh" : "en"}
        title={zh ? "准备第三季度董事会汇报" : "Prepare the Q3 board update"}
        estimate={zh ? "约 2 分钟" : "~2 min"}
        steps={steps}
        status={status}
        onChange={set}
        onRun={(list) => run(list)}
        onRetry={(id) =>
          run(
            steps,
            steps.findIndex((s) => s.id === id),
            true,
          )
        }
        onCancel={() => set(sample(zh))}
      />
    </div>
  );
}
