import { useEffect, useState } from "react";
import { AgentSteering, type SteeringNote, type SteeringRequest, type SteeringReceipt } from "./components/AgentSteering";
import { useHydratedReducedMotion } from "./components/shared";

type Scenario = "reference" | "receipt" | "reject" | "changed";
const times = [1400, 4600, 5200, 2600, 1800];
const messages = ["Use Postgres 16 syntax – prod isn't on 17 yet", "Keep the old users view for a week"];
const chinese = ["使用 Postgres 16 语法，生产环境还没升级到 17", "保留旧的 users 视图一周"];
const titles = ["Read schema and 14 migrations", "Plan the split into accounts and profiles",
  "Write migration 0042_split_users", "Dry run on staging", "Open a pull request for review"];
const zhTitles = ["读取表结构和 14 个迁移文件", "规划拆分为 accounts 和 profiles", "编写迁移 0042_split_users", "在预发布环境试运行", "创建拉取请求，等待审阅"];

interface Run {
  elapsed: number;
  index: number;
  stepTime: number;
  paused: boolean;
  auto: boolean;
  queue: SteeringNote[];
  notes: SteeringNote[][];
  round: number;
  restartIn?: number;
  clockOffset?: number;
}
function initial(auto: boolean, round = 0): Run {
  return { elapsed: 0, index: 1, stepTime: -200, paused: false, auto, queue: [],
    notes: times.map(() => []), round };
}
function pick(run: Run, notes: SteeringNote[], index: number) {
  const updated = run.notes.slice();
  updated[index] = [...updated[index], ...notes];
  return { ...run, notes: updated, queue: run.queue.filter(n => !notes.some(used => used.id === n.id)) };
}
function interrupt(run: Run, note: SteeringNote) {
  if (run.index >= times.length) return run;
  return { ...pick(run, [{ ...note, mode: "now" }], run.index), restartIn: 120 };
}

// Reproduce the two scripted inputs until the first user interaction.
function advance(run: Run, delta: number, copy: string[]): Run {
  // The preview clock measures wall time. Pausing suspends step changes only.
  if (run.paused) return { ...run, elapsed: run.elapsed + delta, stepTime: run.stepTime + delta };
  let r = run;
  for (let ms = 0; ms < delta; ms += 20) {
    if (r.index >= times.length) {
      if (!r.auto) break;
      r = r.stepTime >= 3780 ? initial(true, r.round + 1) : { ...r, stepTime: r.stepTime + 20 };
      continue;
    }
    r = { ...r, elapsed: r.elapsed + 20, stepTime: r.stepTime + 20 };
    if (r.restartIn) {
      r.restartIn -= 20;
      if (!r.restartIn) r.stepTime = 0;
    }
    if (r.auto) {
      if (r.elapsed === 3040 || r.elapsed === 7420) {
        const i = r.elapsed === 3040 ? 0 : 1;
        r = { ...r, queue: [{ id: "demo" + i, text: copy[i] }] };
      }
      if (r.elapsed === 8400 && r.queue.length) r = interrupt(r, r.queue[0]);
    }
    if (!r.restartIn && r.stepTime >= times[r.index]) {
      const index = r.index + 1;
      if (index < times.length) r = pick(r, r.queue, index);
      r = { ...r, index, stepTime: 0, queue: [] };
    }
  }
  return r;
}

function Playback({ zh, scenario }: { zh: boolean; scenario: Scenario }) {
  const reduce = useHydratedReducedMotion();
  const demo = scenario === "reference";
  const [run, setRun] = useState(() => initial(demo));
  const [startedRound, setStartedRound] = useState(-1);
  useEffect(() => { setStartedRound(run.round); }, [run.round]);
  const [changed, setChanged] = useState(false);
  const [retry, setRetry] = useState(false);
  const [stopped, setStopped] = useState(false);
  const copy = zh ? chinese : messages;
  const done = run.index === times.length || stopped;
  useEffect(() => {
    if ((reduce && run.auto) || (done && !run.auto) || !demo) return;
    let last = performance.now();
    const tick = window.setInterval(() => {
      const delta = Math.min(1000, Math.floor((performance.now() - last) / 20) * 20);
      if (delta <= 0) return;
      last += delta;
      setRun(r => advance(r, delta, copy));
    }, 20);
    return () => clearInterval(tick);
  }, [copy, reduce, run.auto, done, demo]);

  const interact = () => setRun(r => r.auto ? { ...r, auto: false } : r);
  const queue = (request: SteeringRequest): SteeringReceipt => {
    if (scenario === "receipt") return "unknown";
    if (scenario === "reject" && !retry) { setRetry(true); return "rejected"; }
    if (demo) setRun(r => ({ ...r, auto: false, queue: [...r.queue, { id: request.idempotencyKey, text: request.text }] }));
    return "accepted";
  };
  const type = (start: number, value: string) => value.slice(0, Math.max(0, 1 + Math.floor((run.elapsed - start) / 38)));
  // The 100 ms display interval starts afresh on resume.
  const sinceTick = (run.elapsed - (run.clockOffset ?? 0)) % 100;
  const suggestion = run.elapsed < 3040 ? type(900, copy[0]) : run.elapsed < 7420 ? type(5700, copy[1]) : "";
  return <>
    <AgentSteering key={run.round} title={zh ? "迁移用户表" : "Migrate users table"} model="Opus 5.5"
      locale={zh ? "zh" : "en"} targetId={changed ? "migration-2" : "migration-1"}
      status={stopped ? "stopped" : done ? "done" : run.paused ? "paused" : "running"}
      elapsedMs={126000 + run.elapsed - sinceTick} queue={run.queue}
      suggestion={run.auto && !reduce ? suggestion : ""} onInteract={interact}
      steps={(zh ? zhTitles : titles).map((title, i) => ({
        id: String(i), title: i === 2 && run.notes[i].length ? (zh ? "编写 Postgres 16 迁移 0042" : "Write migration 0042 for Postgres 16") : title,
        status: i < run.index ? (startedRound === run.round ? "done" : "pending") : !done && i === run.index && (run.stepTime >= 0 || !run.auto || reduce) ? "active" : "pending",
        elapsedMs: i < run.index ? times[i] : Math.max(0, Math.round((run.stepTime - sinceTick) / 100) * 100),
        notes: run.notes[i],
      }))}
      onQueue={queue}
      showReceipt={!demo}
      onStop={!demo ? () => setStopped(true) : undefined}
      onRecover={scenario === "receipt" ? async (): Promise<SteeringReceipt> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return "accepted";
      } : undefined}
      onInterrupt={demo ? request => {
        setRun(r => interrupt({ ...r, auto: false }, { id: request.idempotencyKey, text: request.text }));
        return "accepted";
      } : undefined}
      onPause={demo ? () => setRun(r => ({ ...r, paused: true })) : undefined}
      onResume={demo ? () => setRun(r => ({ ...r, paused: false, restartIn: 200, clockOffset: r.elapsed })) : undefined}
      onRemove={demo ? id => setRun(r => ({ ...r, queue: r.queue.filter(n => n.id !== id) })) : undefined}
      onApplyNow={demo ? id => setRun(r => {
        const note = r.queue.find(n => n.id === id);
        return note ? interrupt(r, note) : r;
      }) : undefined}
    />
    {scenario === "changed" && <button type="button" className="mst-change" onClick={() => setChanged(v => !v)}>
      {changed ? (zh ? "返回原执行目标" : "Restore original run") : (zh ? "切换执行目标" : "Change active run")}
    </button>}
  </>;
}

export default function SteeringDemo({ zh, detail }: { zh: boolean; detail: boolean }) {
  const [scenario, setScenario] = useState<Scenario>("reference");
  return <div className="mst-demo">
    <Playback key={scenario} zh={zh} scenario={scenario} />
    {detail && <label className="mst-scenario">{zh ? "演示场景" : "Demo scenario"}
      <select value={scenario} onChange={e => setScenario(e.target.value as Scenario)}>
        <option value="reference">{zh ? "追加与打断" : "Queue & interrupt"}</option>
        <option value="receipt">{zh ? "Mauvi · 核对回执" : "Mauvi · Check receipt"}</option>
        <option value="reject">{zh ? "Mauvi · 提交被拒" : "Mauvi · Rejected request"}</option>
        <option value="changed">{zh ? "Mauvi · 目标变化" : "Mauvi · Run changed"}</option>
      </select>
    </label>}
  </div>;
}
