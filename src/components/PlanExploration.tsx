import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, usePendingAction } from "./shared";
import { ReasoningSummary } from "./ReasoningSummary.js";

type Locale = "en" | "zh";
type Outcome = "completed" | "cancelled" | "failed";
export interface PlanExplorationRun {
  id: string;
  threadId?: string;
  createdAt: string;
  updatedAt: string;
  status: "queued" | "running" | "waiting_user" | Outcome;
  progress?: {
    phase: "clarifying" | "reviewing" | "writing" | "checking";
    written: number;
    total?: number;
    lastActivityAt?: string;
    pausedMs: number;
  };
  error?: string;
}
export interface PlanExplorationData {
  runId: string;
  elapsedMs?: number;
  outcome?: Outcome;
  steps: readonly {
    id: string;
    tool: string;
    status: "running" | "succeeded" | "failed" | "interrupted";
    path?: string;
    summary?: string;
    task?: { index: number; title: string; rationale: string };
    finding?: { quote: string; rationale: string };
  }[];
  questions?: readonly {
    id: string;
    runId: string;
    threadId?: string;
    status: "pending" | "answered" | "cancelled";
    entries?: readonly { prompt: string; answer?: string; skipped?: boolean }[];
  }[];
}
export interface ExplorationSource {
  label: string;
  href?: string;
  tooltip?: string;
  icon?: ReactNode;
}
export type ExplorationStep =
  | {
      kind: "search";
      label: string;
      activeLabel?: string;
      sources: readonly ExplorationSource[];
      moreSources?: readonly ExplorationSource[];
    }
  | { kind: "step"; label: string };
interface Common {
  locale?: Locale;
  className?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
type LiveProps = Common & {
  exploration: PlanExplorationData;
  run?: PlanExplorationRun;
  onRetry?: (runId: string) => unknown;
  maxHeight?: number | string;
};
type PlaybackProps = Common & {
  steps: readonly ExplorationStep[];
  stepMs?: number;
  loop?: boolean;
  collapseOnDone?: boolean;
  doneLabel?: string;
  onDone?: (seconds: number) => void;
};
export type PlanExplorationProps = LiveProps | PlaybackProps;

function Mark() {
  return (
    <span className="mpe-mark" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} style={{ animationDelay: 120 * ((i % 3) + Math.floor(i / 3)) + "ms" }} />
      ))}
    </span>
  );
}
function Shimmer({ text }: { text: string }) {
  return (
    <span className="mpe-shine" data-text={text}>
      {text}
    </span>
  );
}
function NodeIcon({ kind }: { kind: string }) {
  if (kind === "search")
    return (
      <svg className="mpe-globe" viewBox="0 0 24 24">
        <path d="M22 12A10 10 0 1 0 12 22" />
        <path d="M20 5.7c-.93.07-2.13.43-2.96 1.5-1.5 1.94-3 2.1-4 1.46-1.5-.97-.24-2.54-2-3.4-1.15-.56-1.31-2.07-.67-3.26" />
        <path d="M2 11c.76.66 1.83 1.27 3.09 1.27 2.6 0 3.12.5 3.12 2.48s0 1.99.52 3.48c.34.97.46 1.94-.22 2.77" />
        <path d="m19.9 19.93 2.1 2.07m-.89-4.95a4.05 4.05 0 1 1-8.11 0 4.05 4.05 0 0 1 8.11 0Z" />
      </svg>
    );
  if (kind === "done")
    return (
      <svg className="mpe-check" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M5.4 8.3l1.75 1.75L10.7 6.4" />
      </svg>
    );
  return <span className="mpe-dot" />;
}
function Source({ source, delay }: { source: ExplorationSource; delay: number }) {
  const { icon, label, href, tooltip } = source;
  const link = href && /^https?:\/\//i.test(href);
  const style = { animationDelay: delay + "ms" };
  const content = (
    <>
      {icon && <span className="mpe-icon">{icon}</span>}
      <span className="mpe-source-name" dir="auto">
        {label}
      </span>
    </>
  );
  return link ? (
    <a href={href} target="_blank" rel="noreferrer" className="mpe-source" style={style}>
      {content}
      <span className="mpe-tip" aria-hidden="true">
        {tooltip ?? href.replace(/^https?:\/\//i, "")}
      </span>
    </a>
  ) : (
    <span style={style} className="mpe-source">
      {content}
    </span>
  );
}
function Sources({ step, zh }: { step: Extract<ExplorationStep, { kind: "search" }>; zh: boolean }) {
  const [show, toggle] = useState(false);
  const { sources, moreSources = [] } = step;
  return (
    <div className="mpe-sources">
      {sources.map((s, i) => (
        <Source key={i} source={s} delay={120 + 160 * i} />
      ))}
      {show && moreSources.map((s, i) => <Source key={i} source={s} delay={70 * i} />)}
      {moreSources.length > 0 && (
        <button
          type="button"
          className="mpe-source mpe-more"
          style={{ animationDelay: 120 + 160 * sources.length + "ms" }}
          onClick={() => toggle(!show)}
          aria-expanded={show}
        >
          {show
            ? zh
              ? "收起"
              : "Show less"
            : zh
              ? `另有 ${moreSources.length} 个`
              : `+${moreSources.length} more`}
        </button>
      )}
    </div>
  );
}
function Row({
  kind = "step",
  active = false,
  label,
  children,
}: {
  kind?: string;
  active?: boolean;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <li className="mpe-item" data-kind={kind} data-active={active || undefined}>
      <span className="mpe-node" aria-hidden="true">
        <NodeIcon kind={kind} />
      </span>
      <div className="mpe-content">
        {label && (
          <span
            className={"mpe-label" + (active ? " mpe-shine" : "")}
            data-text={kind === "done" ? undefined : label}
            dir="auto"
          >
            {label}
          </span>
        )}
        {children}
      </div>
    </li>
  );
}
function Timeline({
  options,
  title,
  done,
  children,
  initial,
  interactive = true,
  onInteract,
  maxHeight,
  follow = false,
  state,
}: {
  options: Common;
  title: ReactNode;
  done: boolean;
  children: ReactNode;
  initial: boolean;
  interactive?: boolean;
  onInteract?: () => void;
  maxHeight?: number | string;
  follow?: boolean;
  state?: PlanExplorationRun["status"];
}) {
  const [choice, choose] = useState(options.defaultOpen);
  const open = options.open ?? choice ?? initial;
  const list = useRef<HTMLOListElement>(null);
  // Scroll offset of the bottom when the list position was last checked or set.
  const end = useRef(0);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) end.current = 0;
    if (!follow || !open || !el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    // Scroll events arrive a frame late, so read the position itself to tell whether the user
    // left the end. A shorter list clamps it to the new bottom, which still counts as the end.
    if (Math.min(end.current, bottom) - el.scrollTop > 8) {
      end.current = bottom;
      return;
    }
    if (el.querySelector('details[open],button[aria-expanded="true"]')) return;
    el.scrollTop = el.scrollHeight;
    end.current = bottom;
  }, [children, follow, open]);
  const heading = (
    <>
      <Mark />
      {title}
      {interactive && (
        <span className="mpe-chevron" aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <path d="M4.5 6.25 8 9.75l3.5-3.5" />
          </svg>
        </span>
      )}
    </>
  );
  return (
    <div
      className={["mpe mui-anim", options.className].filter(Boolean).join(" ")}
      data-done={done || undefined}
      data-state={state}
      onClickCapture={onInteract}
    >
      <ComponentStyles name="plan-exploration" css={css} />
      {interactive ? (
        <button
          type="button"
          className="mpe-head"
          aria-expanded={open}
          onClick={() => {
            choose(!open);
            options.onOpenChange?.(!open);
          }}
        >
          {heading}
        </button>
      ) : (
        <div className="mpe-head">{heading}</div>
      )}
      {interactive && (
        <div className="mpe-body" data-open={open}>
          <div className="mpe-clip" aria-hidden={!open || undefined} inert={!!state && !open}>
            <ol
              className="mpe-list"
              aria-live="polite"
              ref={list}
              style={{ maxHeight }}
              onScroll={(e) => {
                const n = e.currentTarget;
                end.current = n.scrollHeight - n.clientHeight;
              }}
            >
              {children}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
function Playback(props: PlaybackProps) {
  const { steps, stepMs = 1300, locale, loop, collapseOnDone } = props;
  const zh = locale === "zh";
  const [index, advance] = useState(0);
  const [seconds, update] = useState(0);
  const [cycle, next] = useState(0);
  const touched = useRef(false);
  const onDone = useRef(props.onDone);
  onDone.current = props.onDone;
  const delay = Math.max(1, stepMs);
  // Include the stagger of the first search results before moving to the next step.
  const lead =
    steps[0]?.kind === "search"
      ? 160 * (steps[0].sources.length + (steps[0].moreSources?.length ? 1 : 0))
      : 0;
  const length = steps.length;
  useEffect(() => {
    if (!length) return;
    touched.current = false;
    advance(0);
    update(0);
    const timer = setInterval(() => update((t) => t + 1), 1000);
    let current = 0;
    function reveal() {
      current++;
      advance(current);
      if (current < length) {
        timeout = setTimeout(reveal, delay);
        return;
      }
      clearInterval(timer);
      const elapsed = Math.floor((length * delay + lead) / 1000);
      update(elapsed);
      onDone.current?.(elapsed);
      if (loop)
        timeout = setTimeout(() => {
          if (!touched.current) {
            advance(0);
            update(0);
            next((i) => i + 1);
          }
        }, 4000);
    }
    let timeout = setTimeout(reveal, delay + lead);
    return () => {
      clearTimeout(timeout);
      clearInterval(timer);
    };
  }, [length, delay, lead, loop, cycle]);
  const done = index >= length;
  if (!length) return null;
  const title = (
    <span className="mpe-title" key={done ? "done" : "working"}>
      {done ? (
        zh ? (
          `用时 ${seconds} 秒`
        ) : (
          `Worked for ${seconds}s`
        )
      ) : (
        <>
          <Shimmer text={zh ? "思考中" : "Thinking"} />
          <span className="mpe-time">{seconds + "s"}</span>
        </>
      )}
    </span>
  );
  return (
    <Timeline
      options={props}
      key={cycle}
      title={title}
      done={done}
      initial={!(done && collapseOnDone)}
      onInteract={() => {
        touched.current = true;
      }}
    >
      {steps.slice(0, index + 1).map((step, i) => {
        const active = i === index;
        const label =
          step.kind === "search" && active
            ? (step.activeLabel ?? (zh ? "正在搜索" : "Searching"))
            : step.label;
        return (
          <Row key={i} kind={step.kind} active={active} label={label}>
            {step.kind === "search" && <Sources step={step} zh={zh} />}
          </Row>
        );
      })}
      {done && <Row kind="done" label={props.doneLabel ?? (zh ? "思考完成" : "Finished thinking")} />}
    </Timeline>
  );
}

const phases = {
  en: {
    clarifying: "Analyzing requirements",
    reviewing: "Reviewing the project",
    writing: "Writing tasks",
    checking: "Checking the draft",
  },
  zh: {
    clarifying: "正在分析需求",
    reviewing: "正在核对需求与项目",
    writing: "正在拆分任务",
    checking: "正在检查草稿",
  },
};
function duration(ms: number, zh: boolean) {
  const seconds = Math.max(0, Math.round(ms / 1000)) || 0;
  const hours = Math.floor(seconds / 3600),
    minutes = Math.floor(seconds / 60) % 60;
  const parts = zh ? ["小时", "分", "秒"] : ["h", "m", "s"];
  return (
    [hours, minutes, hours ? 0 : seconds % 60]
      .map((v, i) => (v ? v + (zh ? " " : "") + parts[i] : ""))
      .filter(Boolean)
      .join(" ") || (zh ? "0 秒" : "0s")
  );
}
const activeStatus = (status: PlanExplorationRun["status"]) =>
  status === "queued" || status === "running" || status === "waiting_user";
function elapsed(run: PlanExplorationRun, now: number) {
  const value = now - Date.parse(run.createdAt) - Math.max(0, run.progress?.pausedMs ?? 0);
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}
function Clock({ run, locale }: { run: PlanExplorationRun; locale: Locale }) {
  const { status, progress } = run;
  const ticking = status === "queued" || status === "running";
  const [now, setNow] = useState<number>();
  useEffect(() => {
    if (!ticking) return;
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = setInterval(refresh, 1000);
    return () => clearInterval(timer);
  }, [ticking]);
  const end = ticking && now !== undefined ? now : Date.parse(run.updatedAt);
  const pending = status === "waiting_user";
  const zh = locale === "zh";
  const stale =
    status === "running" &&
    progress?.phase !== "checking" &&
    end - Date.parse(progress?.lastActivityAt ?? run.updatedAt) >= 15000;
  const label =
    status === "queued"
      ? zh
        ? "规划已排队"
        : "Queued"
      : pending
        ? zh
          ? "等待你的回答"
          : "Waiting for your answer"
        : phases[locale][progress?.phase ?? "clarifying"];
  const count =
    progress?.total === undefined || status !== "running" ? "" : ` · ${progress.written}/${progress.total}`;
  const full = label + count + (stale ? (zh ? " · 等待模型响应" : " · Waiting for model") : "");
  return (
    <span className="mpe-title mpe-live">
      <span role="status" title={full}>
        {pending || stale ? full : <Shimmer text={full} />}
      </span>
      <span role="timer" className="mpe-time">
        {duration(elapsed(run, end), zh)}
      </span>
    </span>
  );
}
export function PlanRunStatusBar({ run, locale = "en" }: { run: PlanExplorationRun; locale?: Locale }) {
  if (!activeStatus(run.status)) return null;
  return (
    <Timeline
      key={run.id}
      options={{ locale }}
      title={<Clock run={run} locale={locale} />}
      done={run.status === "waiting_user"}
      initial={false}
      interactive={false}
      state={run.status}
    >
      {null}
    </Timeline>
  );
}

const toolNames = {
  zh: { read_file: "读取文件", list_dir: "查看目录", find_files: "查找文件", search: "搜索项目" },
  en: {
    read_file: "Read file",
    list_dir: "List directory",
    find_files: "Find files",
    search: "Search project",
  },
};
function PlanStep({
  step,
  locale,
  live,
}: {
  step: PlanExplorationData["steps"][number];
  locale: Locale;
  live: boolean;
}) {
  const zh = locale === "zh";
  const active = live && step.status === "running";
  if (step.tool === "plan_summary")
    return (
      <Row active={active}>
        <ReasoningSummary locale={locale} compact text={step.summary} streaming={active} />
      </Row>
    );
  if (step.task)
    return (
      <Row active={active}>
        <ReasoningSummary locale={locale} compact text={step.task.rationale} />
        <div className="mpe-task">
          {zh ? "写入任务" : "Task"} · {step.task.index + 1}. {step.task.title}
        </div>
      </Row>
    );
  const names = toolNames[locale];
  const name = Object.hasOwn(names, step.tool) ? names[step.tool as keyof typeof names] : step.tool;
  const status =
    step.status === "running" && !live
      ? zh
        ? "已暂停"
        : "Paused"
      : (zh
          ? { running: "读取中", failed: "失败", interrupted: "已中断", succeeded: "成功" }
          : { running: "Reading", failed: "Failed", interrupted: "Interrupted", succeeded: "Succeeded" })[
          step.status
        ];
  return (
    <Row kind={step.status === "failed" ? "failed" : "search"} active={active}>
      <details>
        <summary>
          <span className={active ? "mpe-shine" : undefined} data-text={name}>
            {name}
          </span>
          {step.path && " · " + step.path}
          {(!step.path || step.status !== "succeeded") && " · " + status}
        </summary>
        <pre>{step.summary || status}</pre>
      </details>
      {step.finding && (
        <ReasoningSummary
          locale={locale}
          compact
          text={step.finding.rationale}
          evidence={step.finding.quote}
        />
      )}
    </Row>
  );
}
function Live(props: LiveProps) {
  const { exploration, locale = "en", onRetry } = props;
  const run = props.run?.id === exploration.runId ? props.run : undefined;
  const status = exploration.outcome ?? run?.status;
  const active = run && status && activeStatus(status) ? run : undefined;
  const zh = locale === "zh";
  const { busy, failed, run: retry } = usePendingAction();
  const receipts = [
    ...new Map(
      (exploration.questions ?? [])
        .filter(
          (q) =>
            q.runId === exploration.runId && (!run?.threadId || !q.threadId || q.threadId === run.threadId),
        )
        .map((q) => [q.id, q]),
    ).values(),
  ].filter((q) => q.status === "answered" || (q.status === "cancelled" && status !== "cancelled"));
  const steps = [...new Map(exploration.steps.map((s) => [s.id, s])).values()];
  const written = steps.filter((s) => s.task).length;
  const history = !!(steps.length || receipts.length);
  if (!history && !status) return null;
  const ms = exploration.elapsedMs ?? (run ? elapsed(run, Date.parse(run.updatedAt)) : undefined);
  const heading =
    status === "failed"
      ? zh
        ? "规划未完成"
        : "Planning failed"
      : status === "cancelled"
        ? zh
          ? "规划已停止"
          : "Planning stopped"
        : zh
          ? "规划思路"
          : "Planning history";
  const summary = [
    heading,
    written && (zh ? `已写入 ${written} 项` : `${written} tasks written`),
    ms !== undefined && duration(ms, zh),
  ]
    .filter(Boolean)
    .join(" · ");
  const title = active ? (
    <Clock run={active} locale={locale} />
  ) : (
    <span className="mpe-title">{summary}</span>
  );
  return (
    <section
      className="mpe-plan"
      aria-label={zh ? "规划探索" : "Plan exploration"}
      data-run-id={exploration.runId}
    >
      <Timeline
        title={title}
        done={status !== "running" && status !== "queued"}
        state={status}
        interactive={history}
        initial={!!active}
        options={props}
        follow={status === "running"}
        maxHeight={props.maxHeight ?? 320}
      >
        {receipts.map((q) => {
          const entries = q.entries ?? [];
          const count = entries.filter((e) => !e.skipped).length;
          const text =
            q.status === "cancelled"
              ? zh
                ? "已取消"
                : "Cancelled"
              : entries.length
                ? zh
                  ? `${count}/${entries.length} 已回答`
                  : `${count}/${entries.length} answered`
                : zh
                  ? "已回答"
                  : "Answered";
          return (
            <Row key={"q" + q.id} label={(zh ? "提问" : "Question") + " · " + text}>
              {entries.length > 0 && (
                <dl aria-label={zh ? "我的回答" : "My answers"}>
                  {entries.map((entry, i) => (
                    <div key={i}>
                      <dt>{entry.prompt}</dt>
                      <dd>
                        {entry.skipped
                          ? zh
                            ? "已跳过"
                            : "Skipped"
                          : entry.answer || (zh ? "已回答" : "Answered")}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </Row>
          );
        })}
        {steps.map((step) => (
          <PlanStep key={"s" + step.id} step={step} locale={locale} live={status === "running"} />
        ))}
      </Timeline>
      {status === "failed" && (
        <div className="mpe-failure">
          <span role="alert">
            {run?.error || (zh ? "规划未能生成草稿。" : "Unable to generate the draft.")}
          </span>
          {onRetry && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void retry(() => onRetry(exploration.runId))}
            >
              {busy ? (zh ? "重试中…" : "Retrying…") : zh ? "重试" : "Retry"}
            </button>
          )}
          {failed && <span role="alert">{zh ? "重试失败，请稍后再试。" : "Retry failed. Try again."}</span>}
        </div>
      )}
    </section>
  );
}
export function PlanExploration(props: PlanExplorationProps) {
  return "exploration" in props ? <Live key={props.exploration.runId} {...props} /> : <Playback {...props} />;
}

const css = `
.mpe{
 --pe-base:#fff;--pe-tip:#fff;--pe-ink:rgba(0,0,0,.88);--pe-text:rgba(0,0,0,.61);--pe-muted:var(--mui-muted);--pe-faint:var(--mui-faint);--pe-icon:rgba(0,0,0,.447);
 --pe-rail:rgba(0,0,0,.08);--pe-line:rgba(0,0,0,.06);--pe-wash:rgba(0,0,0,.03);--pe-accent:rgba(0,96,226,.765);--pe-shine:rgba(255,255,255,.82);--pe-focus:rgba(0,96,226,.7);
 --pe-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --pe-popup:0 0 0 .5px rgba(0,0,0,.08),0 12px 28px -10px rgba(0,0,0,.16),0 1px 2px rgba(0,0,0,.05);
 --pe-ring:0 0 0 .5px rgba(0,0,0,.1);--pe-ease:cubic-bezier(.22,1,.36,1);
 position:relative;container-type:inline-size;width:100%;max-width:440px;letter-spacing:normal;text-align:left;
 font:400 13px/20px Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--pe-ink);-webkit-font-smoothing:antialiased
}
[data-agent-tones=reference] .mpe{--pe-muted:rgba(0,0,0,.45);--pe-faint:rgba(0,0,0,.27)}
:where(.dark,[data-theme=dark]) .mpe{
 --pe-base:#1c1c1e;--pe-tip:#232326;--pe-ink:rgba(255,255,255,.9);--pe-text:rgba(255,255,255,.62);--pe-icon:rgba(255,255,255,.5);
 --pe-rail:rgba(255,255,255,.1);--pe-line:rgba(255,255,255,.08);--pe-wash:rgba(255,255,255,.04);--pe-accent:#4fb0fe;--pe-shine:#fff;--pe-focus:rgba(77,141,255,.8);
 --pe-shadow:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4);
 --pe-popup:0 0 0 .5px rgba(255,255,255,.12),0 12px 28px -10px rgba(0,0,0,.6);
 --pe-ring:0 0 0 .5px rgba(255,255,255,.14)
}
:where(.dark,[data-theme=dark]) [data-agent-tones=reference] .mpe,[data-theme=dark][data-agent-tones=reference] .mpe{--pe-muted:rgba(255,255,255,.46);--pe-faint:rgba(255,255,255,.3)}
.mpe :is(button.mpe-head,button.mpe-more){font:inherit;color:inherit;cursor:pointer;border:0;background:none;margin:0}
.mpe :is(button,a,summary):focus-visible{outline:2px solid var(--pe-focus);outline-offset:2px}
.mpe :is(.mpe-head,.mpe-node,.mpe-icon) svg{display:block;flex:none}
.mpe-head{display:flex;align-items:center;gap:10px;width:fit-content;max-width:100%;height:36px;padding:0 8px;text-align:left;border-radius:8px}
.mpe-mark{display:grid;place-content:center;width:16px;height:16px;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;gap:1.5px}
.mpe-mark i{border-radius:.75px;background:var(--pe-accent);animation:mpe-pixel 1.2s ease-in-out infinite both}
.mpe[data-done] .mpe-mark i{animation:mpe-settle 420ms var(--pe-ease) both}
.mpe-title{display:inline-flex;min-width:0;gap:8px;white-space:nowrap;font-weight:500;color:var(--pe-ink);transition:color 160ms;animation:mpe-in 420ms var(--pe-ease) both}
.mpe-head:hover .mpe-title,.mpe-title .mpe-shine{color:var(--pe-muted)}
.mpe-time{font-weight:400;font-variant-numeric:tabular-nums;color:var(--pe-faint)}
.mpe-chevron{display:grid;place-items:center;width:16px;height:16px;margin-left:-4px;color:var(--pe-icon);opacity:0;transition:opacity 160ms}
.mpe-head:is(:hover,:focus-visible) .mpe-chevron{opacity:.6}
.mpe-chevron svg,.mpe-globe{width:16px;height:16px;fill:none;stroke-linecap:round;stroke-linejoin:round}
.mpe-chevron svg{stroke:currentColor;stroke-width:1.1;transform:rotate(-90deg);transition:transform 260ms var(--pe-ease)}
.mpe-head[aria-expanded=true] .mpe-chevron svg{transform:none}
.mpe-body{display:grid;grid-template-rows:1fr;transition:grid-template-rows 360ms var(--pe-ease),opacity 260ms}
.mpe-body[data-open=false]{grid-template-rows:0fr;opacity:0;interactivity:inert;pointer-events:none}
.mpe-clip{min-height:0}
.mpe-body[data-open=false] .mpe-clip{overflow:hidden}
.mpe .mpe-list{list-style:none;margin:0;padding:8px 8px 0}
.mpe-item{position:relative;display:grid;grid-template-columns:16px minmax(0,1fr);gap:10px;padding-bottom:12px;animation:mpe-in 520ms var(--pe-ease) both}
.mpe-item:not(:last-child)::before{content:"";position:absolute;top:22px;bottom:2px;left:7.5px;width:1px;background:var(--pe-rail);transform-origin:center top;animation:mpe-line 520ms var(--pe-ease) both}
.mpe-node{width:16px;height:20px;display:grid;place-items:center}
.mpe-globe{stroke:var(--pe-icon);stroke-width:1.6}
.mpe-dot{width:5px;height:5px;border-radius:50%;background:var(--pe-faint);transition:background-color 300ms,border-radius 300ms}
.mpe-item[data-active] .mpe-dot{width:6px;height:6px;border-radius:1.5px;background:var(--pe-accent);animation:mpe-pulse 1s ease-in-out infinite}
.mpe-check{width:16px;height:16px;animation:mpe-pop 460ms cubic-bezier(.34,1.56,.64,1) both}
.mpe-check circle{fill:var(--pe-accent)}
.mpe-check path{fill:none;stroke:white;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:9;stroke-dashoffset:9;animation:mpe-draw 360ms var(--pe-ease) 180ms forwards}
.mpe-content{min-width:0}
.mpe-label{display:inline-block;position:relative;max-width:100%;overflow-wrap:anywhere;white-space:pre-line;text-align:start;color:var(--pe-text);transition:color 300ms}
.mpe-item[data-active] .mpe-label{color:var(--pe-muted)}
.mpe-item[data-kind=done] .mpe-label{font-weight:500;color:var(--pe-ink)}
.mpe-sources{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;padding:1px 0 2px}
.mpe .mpe-source{display:inline-flex;align-items:center;gap:6px;max-width:100%;height:26px;padding:0 8px 0 6px;border-radius:6px;background:var(--pe-base);box-shadow:var(--pe-shadow);color:var(--pe-ink);font-size:12px;line-height:16px;text-decoration:none;animation:mpe-chip 420ms var(--pe-ease) both}
.mpe :is(a.mpe-source,.mpe-more){position:relative;transition:background-color 160ms,color 160ms}
.mpe a.mpe-source:hover,.mpe button.mpe-more:hover{background:var(--pe-wash);color:var(--pe-ink)}
.mpe button.mpe-more{padding:0 8px;background:none;box-shadow:inset 0 0 0 .5px var(--pe-line);font-size:12px;line-height:16px;font-weight:500;color:var(--pe-text)}
.mpe button.mpe-more[aria-expanded=true]{background:var(--pe-line);color:var(--pe-ink)}
.mpe-source-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mpe-icon{flex:none;display:grid;place-items:center;width:14px;height:14px;border-radius:4px;overflow:hidden;box-shadow:var(--pe-ring)}
.mpe-icon svg{width:100%;height:100%}
.mpe-tip{position:absolute;z-index:2;left:50%;bottom:calc(100% + 6px);width:max-content;max-width:min(320px,80vw);padding:4px 8px;border-radius:6px;background:var(--pe-tip);box-shadow:var(--pe-popup);color:var(--pe-text);font-size:12px;line-height:16px;overflow-wrap:anywhere;pointer-events:none;opacity:0;transform:translate(-50%,4px);transition:opacity 140ms,transform 200ms var(--pe-ease)}
.mpe-source:is(:hover,:focus-visible) .mpe-tip{opacity:1;transform:translate(-50%,0);transition-delay:250ms}
.mpe-shine{position:relative}
.mpe-shine::after{position:absolute;inset:0;content:attr(data-text) / "";white-space:inherit;overflow-wrap:inherit;color:transparent;background:linear-gradient(90deg,transparent 38%,var(--pe-shine) 50%,transparent 62%) 0 0/300% 100% no-repeat;background-clip:text;animation:mpe-sweep 1.6s linear infinite;pointer-events:none}
@keyframes mpe-sweep{from{background-position:100% 0}to{background-position:0% 0}}
@keyframes mpe-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes mpe-chip{from{opacity:0;transform:translateY(4px) scale(.92)}to{opacity:1;transform:none}}
@keyframes mpe-line{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes mpe-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mpe-pulse{50%{transform:scale(.7);opacity:.45}}
@keyframes mpe-settle{from{opacity:.2;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes mpe-pop{0%{transform:scale(.5)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes mpe-draw{to{stroke-dashoffset:0}}
.mpe-plan{width:100%;max-width:440px;min-width:0}
.mpe-plan .mpe-list{overflow:auto;overscroll-behavior:contain}
.mpe-plan .mpe-title{white-space:normal;overflow-wrap:anywhere}
.mpe[data-state] .mpe-head{min-height:36px;height:auto;padding-block:6px}
.mpe[data-state] :is(.mpe-mark,.mpe-chevron){flex:none}
.mpe-live .mpe-time{white-space:nowrap;flex:none;min-width:5ch;text-align:end}
.mpe-live [role=status]{min-width:0;white-space:normal;overflow-wrap:anywhere}
.mpe[data-state] .mpe-shine{display:inline-block;vertical-align:top;max-width:100%}
.mpe[data-state=waiting_user] .mpe-mark i{background:var(--mui-amber)}
.mpe[data-state=failed] .mpe-mark i,.mpe-item[data-kind=failed] .mpe-dot{background:var(--mui-red)}
.mpe:is([data-state=cancelled],[data-state=queued]) .mpe-mark i{background:var(--pe-icon)}
.mpe-content details,.mpe-task{font-size:13px;color:var(--pe-text);overflow-wrap:anywhere}
.mpe-content summary{cursor:pointer}
.mpe-content pre,.mpe-content dl{white-space:pre-wrap;overflow-wrap:anywhere;padding:8px 12px;border-radius:8px;background:var(--pe-wash);font:inherit;margin:6px 0 0}
.mpe-content dd{margin:0;color:var(--pe-text)}
.mpe-content dl>div+div{margin-top:6px}
.mpe-content .mrs{margin:5px 0}
.mpe-failure{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:13px/20px var(--mui-font);color:var(--mui-red);overflow-wrap:anywhere;padding:4px 8px}
.mpe-failure button{color:var(--mui-text);background:var(--mui-bg);font:inherit;border:1px solid var(--mui-border);border-radius:6px;cursor:pointer;padding:4px 10px}
.mpe-item[data-kind=failed] summary{color:var(--mui-red)}
@media(pointer:coarse){.mpe .mpe-head{min-height:52px}.mpe .mpe-source{height:32px}}
@media(prefers-reduced-motion:reduce){.mpe .mpe-shine::after{display:none}.mpe .mpe-check path{stroke-dashoffset:0}}
`;
