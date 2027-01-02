import { useState, useRef, useEffect } from "react";
import { InterruptedPanel, RunControls, type RunStatus } from "./components/InterruptedPanel";
import { useHydratedReducedMotion } from "./components/shared";
const request = "Plan four days in Lisbon in March – good food, one day trip, nothing too touristy.";
const first =
  "Day 1 – Alfama and Graça. Start at the Miradouro da Senhora do Monte before the crowds, then walk down through Graça to a late lunch at a tasca near the Feira da Ladra.\n\n";
const redirect = "Keep it to three days";
const rest =
  "Three days it is – the market moves to Day 1's afternoon.\n\nDay 2 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to the dolphins in the Sado estuary, the train back in time for dinner.\n\nDay 3 – Marvila and the river. Breweries in old warehouses, the tile museum on the way, and sunset at Cais do Sodré.";
const originalPlan =
  "Day 2 – Campode Ourique and the market. Coffee and a pastel at the old bakery on Rua Saraiva de Carvalho, then lunch at the market stalls and a slow afternoon in Estrela park.\n\nDay 3 – Day trip to Setúbal. Grilled cuttlefish by the harbour, a boat out to see the dolphins in the Sado estuary, back by train for dinner.\n\nDay 4 – Marvila and the river. Small breweries in old warehouses, the tile museum on the way, and sunset along the river at Cais do Sodré.";
const next = "Add a packing list for March weather";
const packing =
  "March in Lisbon is mild but changeable – around 17 °C by day, cooler and windy by the river at night.\n\n· A light rain jacket and a warm layer for the evenings\n· Shoes with grip – the calçada gets slippery when it's wet\n· A small day bag for the Setúbal trip, sunglasses and sunscreen";
function streamParts(text: string) {
  return text.match(/\s*\S+\s*/gu) ?? [];
}
function Trip({ zh }: { zh: boolean }) {
  const prompt = zh ? "规划三月的里斯本四日游，想吃得好，安排一次一日游，避开游客扎堆的地方。" : request;
  const followup = zh ? "补充三月出游的行李清单" : next;
  const start = zh
    ? "第一天，去阿尔法玛和格拉萨。清早从山顶的观景台出发，沿街下坡，在跳蚤市场附近的小馆吃午饭。\n\n"
    : first;
  const trip =
    start +
    (zh
      ? "改成三天。市场放在第一天下午。\n\n第二天，坐火车去塞图巴尔，在港口吃烤墨鱼，乘船去萨杜河口看海豚。\n\n第三天，逛马尔维拉的老仓库和瓷砖博物馆，傍晚去河边看日落。"
      : rest);
  const reduced = useHydratedReducedMotion();
  const [turn, change] = useState({ prompt, version: 0 });
  const [status, update] = useState<RunStatus>("running");
  const [queue, setQueue] = useState([{ id: "packing", text: followup }]);
  const [answer, setAnswer] = useState("");
  const [count, setCount] = useState(0);
  const [steers, setSteers] = useState<{ at: number; text: string }[]>([]);
  const [took, setTook] = useState(0);
  const stream = useRef<string[]>([]);
  const seq = useRef(0);
  const automatic = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const started = useRef(0);
  function split(text: string) {
    return zh ? Array.from(text) : streamParts(text);
  }
  function begin(text: string) {
    clearTimeout(timer.current);
    update("running");
    setAnswer("");
    setSteers([]);
    setCount(0);
    change((t) => ({ prompt: text, version: t.version + 1 }));
  }
  useEffect(() => {
    const text = turn.prompt;
    const source =
      text === prompt
        ? trip
        : text === followup
          ? zh
            ? "三月的里斯本日间温和，夜里河边风大。带上轻便雨衣、保暖外套、防滑鞋、小背包和防晒用品。"
            : packing
          : zh
            ? "我先整理一下“" + text + "”的要点，你可以随时调整方向。"
            : "Here's a first pass at “" +
              text +
              "”. I'll keep it short and to the point, then you can steer me if it should go a different way – or stop me and pick it up later from where I left off.";
    stream.current = split(source);
    automatic.current = text === prompt;
    started.current = Date.now();
  }, [turn, zh]);
  useEffect(() => {
    if (status !== "running") return;
    let live = true;
    const remaining = split(trip).length - split(start).length - 1;
    function tick() {
      if (!live) return;
      const word = stream.current.shift();
      if (word === undefined) {
        update("done");
        setTook((Date.now() - started.current) / 1000);
        return;
      }
      if (automatic.current && stream.current.length === remaining) {
        setSteers([{ at: start.length, text: zh ? "改成三天" : redirect }]);
        automatic.current = false;
      }
      setAnswer((prev) => prev + word);
      setCount((n) => n + 1);
      timer.current = window.setTimeout(tick, 32 + Math.random() * 36);
    }
    if (reduced) {
      const remainingWords = stream.current;
      setAnswer((prev) => prev + remainingWords.join(""));
      setCount((n) => n + remainingWords.length);
      if (automatic.current) setSteers([{ at: start.length, text: zh ? "改成三天" : redirect }]);
      stream.current = [];
      update("done");
    } else timer.current = window.setTimeout(tick, answer ? 60 : 900);
    return () => {
      live = false;
      clearTimeout(timer.current);
    };
  }, [status, turn, reduced]);
  useEffect(() => {
    if (reduced || status !== "done" || !queue.length) return;
    const handle = setTimeout(() => {
      begin(queue[0].text);
      setQueue((q) => q.slice(1));
    }, 1100);
    return () => clearTimeout(handle);
  }, [status, queue, reduced]);
  return (
    <div className="b5-demo">
      <RunControls
        locale={zh ? "zh" : "en"}
        agent={{ id: "travel", name: zh ? "旅行规划师" : "Trip planner" }}
        status={status}
        prompt={turn.prompt}
        answer={answer}
        steers={steers}
        queue={queue}
        took={took}
        context={0.34 + count * 0.0021}
        onSend={begin}
        onQueue={(text) => {
          const id = String(++seq.current);
          setQueue((q) => [...q, { id, text }]);
        }}
        onUnqueue={(id) => setQueue((q) => q.filter((i) => i.id !== id))}
        onSteer={(text) => {
          // A manual steer before the first day replaces the scripted three-day request.
          if (automatic.current && !zh) {
            stream.current = [...split(start.slice(answer.length)), ...split(originalPlan)];
          }
          automatic.current = false;
          setSteers((q) => [...q, { at: answer.length, text }]);
          stream.current.unshift(
            ...split(
              zh ? " 已收到，" + text + "。 " : " Noted – " + text[0].toLowerCase() + text.slice(1) + ". ",
            ),
          );
        }}
        onStop={() => update("stopped")}
        onResume={() => update("running")}
        onRetry={() => begin(turn.prompt)}
        onDismiss={() => {
          update("idle");
          setAnswer("");
          setSteers([]);
          setCount(0);
          change((t) => ({ ...t, prompt: "" }));
        }}
      />
    </div>
  );
}

function RecoveryExample({ zh, mode }: { zh: boolean; mode: string }) {
  const [fail, setFail] = useState(mode === "retry");
  const safe = mode === "safe";
  const submit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 550));
    if (fail) {
      setFail(false);
      return false;
    }
    return true;
  };
  return (
    <InterruptedPanel
      taskId="task_7241"
      locale={zh ? "zh" : "en"}
      checkpoint={
        safe
          ? { phase: "planned", reason: zh ? "终端执行器已离线。" : "Terminal runner disconnected." }
          : {
              phase: "executing",
              tool: "stripe.refunds.create",
              callId: mode === "missing" ? undefined : "call_83b47f",
              argsSummary: zh ? "订单 #4821 · 退款 $120.00" : "Order #4821 · Refund $120.00",
              reason: zh
                ? "等待支付服务返回时连接中断。"
                : "Connection lost while waiting for the payment service.",
            }
      }
      onResolve={submit}
      onContinue={submit}
    />
  );
}
export default function InterruptedDemo({
  zh,
  detail,
  list,
}: {
  zh: boolean;
  detail?: boolean;
  list?: boolean;
}) {
  const [mode, setMode] = useState(list ? "verify" : "reference");
  const [key, replay] = useState(0);
  const demo =
    mode === "reference" ? (
      <Trip zh={zh} key={key} />
    ) : (
      <RecoveryExample zh={zh} key={mode + key} mode={mode} />
    );
  if (!detail) return demo;
  return (
    <div className="b5-wrap">
      {demo}
      <div className="b5-controls">
        <label>
          {zh ? "演示场景" : "Demo scenario"}{" "}
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="reference">{zh ? "运行控制" : "Run controls"}</option>
            <option value="verify">{zh ? "Mauvi · 核对工具执行" : "Mauvi · Verify result"}</option>
            <option value="safe">{zh ? "Mauvi · 安全恢复" : "Mauvi · Safe resume"}</option>
            <option value="missing">{zh ? "Mauvi · 缺少调用 ID" : "Mauvi · Missing call ID"}</option>
            <option value="retry">{zh ? "Mauvi · 失败重试" : "Mauvi · Retry"}</option>
          </select>
        </label>
        <button type="button" onClick={() => replay(key + 1)}>
          {zh ? "重播" : "Replay"}
        </button>
      </div>
    </div>
  );
}
