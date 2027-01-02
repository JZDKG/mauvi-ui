import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PlanInputContext, type PlanInputData } from "./PlanInputContext.js";
import { PlanSnapshot, type SnapshotStep } from "./plan-snapshot.js";
import { ComponentStyles, receipt } from "./shared";

const phases = {
  pending: ["Pending", "待派发"],
  queued: ["Queued", "排队中"],
  running: ["Running", "执行中"],
  waiting_user: ["Waiting for input", "等待输入"],
  interrupted: ["Interrupted", "已中断"],
  failed: ["Failed", "执行失败"],
  cancelled: ["Cancelled", "已取消"],
  verify_running: ["Verifying", "验证中"],
  verify_pending: ["Awaiting verification", "待验证"],
  verify_failed: ["Verification failed", "验证失败"],
  review_running: ["In review", "审阅中"],
  review_changes_requested: ["Changes requested", "需要修改"],
  review_pending: ["Awaiting review", "待审阅"],
  blocked: ["Blocked", "受阻"],
  awaiting_acceptance: ["Awaiting acceptance", "待验收"],
  awaiting_merge: ["Awaiting merge", "待合并"],
  upstream_discarded: ["Dependency discarded", "前置任务已丢弃"],
  accepted: ["Accepted", "已验收"],
  done: ["Done", "已完成"],
  merged: ["Merged", "已合并"],
  discarded: ["Discarded", "已丢弃"],
} as const;
const labels = {
  inspect: ["View diff", "查看变更"],
  stop: ["Stop", "停止"],
  verify: ["Verify", "验证"],
  review: ["Review", "审阅"],
  retry: ["Retry", "重试"],
  accept: ["Accept", "验收"],
  merge: ["Merge", "合并"],
  discard: ["Discard", "丢弃"],
  pause: ["Pause dispatch", "暂停派发"],
  resume: ["Resume dispatch", "恢复派发"],
  cancel: ["Cancel plan", "取消计划"],
  mergeAll: ["Merge all", "合并全部"],
} as const;
export type PlanAction = keyof typeof labels;
type GlobalAction = "pause" | "resume" | "mergeAll" | "cancel";
type ItemAction = Exclude<PlanAction, GlobalAction>;
type Availability<K extends PlanAction> = Partial<Record<K, { allowed: boolean; blockedReason?: string }>>;
type Target = { verificationId: string | null; commit?: string };
export interface LiveWorkItem {
  id: string;
  title: string;
  overallPhase: keyof typeof phases;
  seq?: number;
  ticketId?: string;
  executorId?: string;
  executor?: string;
  dependsOn?: readonly string[];
  conflictFiles?: readonly string[];
  startCondition?: string;
  summary?: string;
  blockedReason?: string;
  waitReason?: "approval" | "user_input";
  dispatchWaitReason?: string;
  verifyCommand?: string;
  verifyExitCode?: number;
  verifyOutputTail?: string;
  browserVerify?: unknown;
  currentVerificationId?: string;
  acceptanceTarget?: Target;
  reworkSummary?: { used: number; limit: number };
  reviews?: readonly { id: string; summary: string; retryable?: boolean }[];
  stages?: { development: string; verification: string; review: string };
  suggestedOptions?: readonly string[];
  availableActions?: Availability<ItemAction>;
  recommendedAction?: ItemAction;
}
export interface PlanRequest {
  planId: string;
  revision?: string;
  action: PlanAction;
  itemId?: string;
  ticketId?: string;
  acceptanceTarget?: Target;
  strategy?: "squash" | "merge";
  command?: string;
  executorId?: string;
  model?: string;
  feedback?: string;
  reviewId?: string;
}
export interface LiveWorkbenchProps {
  mode: "live";
  planId: string;
  title: string;
  revision?: string;
  items: readonly LiveWorkItem[];
  status: "running" | "paused" | "partial_failed" | "completed" | "cancelled";
  actions?: Availability<GlobalAction>;
  executors?: readonly { id: string; name: string; available?: boolean }[];
  baseBranch?: string;
  context?: PlanInputData;
  notes?: string;
  selectedTicketId?: string;
  focusItemId?: string;
  defaultExpanded?: boolean;
  busy?: boolean;
  onSelectTicket?: (ticketId: string) => void;
  onAction?: (request: PlanRequest, signal: AbortSignal) => unknown;
  locale?: "zh" | "en";
  className?: string;
}
function marker(phase: LiveWorkItem["overallPhase"]): SnapshotStep["status"] {
  switch (phase) {
    case "merged":
    case "done":
    case "accepted":
      return "done";
    case "running":
    case "verify_running":
    case "review_running":
      return "active";
    case "failed":
    case "verify_failed":
    case "interrupted":
    case "blocked":
    case "review_changes_requested":
    case "upstream_discarded":
      return "failed";
    case "cancelled":
    case "discarded":
      return "skipped";
    default:
      return "pending";
  }
}
type Panel = { request: PlanRequest; stamp: string };
export function LiveWorkbench(p: LiveWorkbenchProps) {
  const { items, planId, revision, status, locale, onAction } = p;
  const zh = locale === "zh";
  const t = (a: string, b: string) => (zh ? b : a);
  const label = (a: PlanAction) => labels[a][zh ? 1 : 0];
  const [expanded, expand] = useState(p.defaultExpanded ?? status !== "completed");
  const [panel, setPanel] = useState<Panel>();
  const [pending, setPending] = useState<PlanAction>();
  const [error, fail] = useState("");
  const request = useRef<{ controller: AbortController; intent: Panel } | null>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const focused = useRef<string | undefined>(undefined);
  const locked = !!(p.busy || pending);
  const byId = new Map(items.map((i) => [i.id, i]));
  const name = (id: string) => byId.get(id)?.title ?? id;
  const waiting = (s: LiveWorkItem) =>
    s.dependsOn?.filter((id) => byId.get(id)?.overallPhase !== "merged") ?? [];
  const options = p.executors?.filter((x) => x.available !== false);
  const executable = (s: LiveWorkItem, a: ItemAction) => {
    if (!onAction || !s.availableActions?.[a]?.allowed || (status === "cancelled" && a !== "inspect"))
      return false;
    if (a === "accept")
      return (
        !!s.ticketId &&
        !!s.acceptanceTarget &&
        (!s.currentVerificationId || s.currentVerificationId === s.acceptanceTarget.verificationId)
      );
    if (a === "merge") return !waiting(s).length && !s.conflictFiles?.length;
    if (a === "inspect") return !!s.ticketId;
    return true;
  };
  const globalAllowed = (action: GlobalAction) => {
    if (!onAction || !p.actions?.[action]?.allowed || status === "cancelled") return false;
    if (action === "mergeAll") return canMergeAll(items);
    if (action === "cancel") return status !== "completed";
    return action === "pause" ? status === "running" : status === "paused";
  };
  // Bind a confirmation to the displayed receipt. A later host snapshot cannot
  // silently reuse approval for an older verification, review or branch.
  function stamp(id?: string) {
    const s = id === undefined ? undefined : byId.get(id);
    return JSON.stringify([
      revision,
      status,
      p.baseBranch,
      s
        ? [
            s.id,
            s.ticketId,
            s.overallPhase,
            s.acceptanceTarget,
            s.currentVerificationId,
            s.verifyCommand,
            s.executorId,
            s.reviews?.at(-1)?.id,
            s.verifyExitCode,
            s.verifyOutputTail,
            s.dependsOn,
            s.conflictFiles,
          ]
        : items.map((x) => [x.id, x.overallPhase, x.acceptanceTarget, x.dependsOn, x.conflictFiles]),
    ]);
  }
  function current({ request: r, stamp: seen }: Panel) {
    if (stamp(r.itemId) !== seen) return false;
    if (r.itemId === undefined) return globalAllowed(r.action as GlobalAction);
    const s = byId.get(r.itemId);
    return (
      !!s &&
      executable(s, r.action as ItemAction) &&
      (!r.reviewId || !!s.reviews?.some((x) => x.id === r.reviewId && x.retryable))
    );
  }
  useLayoutEffect(() => {
    if (panel && !current(panel)) setPanel(undefined);
    if (request.current && !current(request.current.intent)) {
      request.current.controller.abort();
      request.current = null;
      setPending(undefined);
    }
  });
  useEffect(() => () => request.current?.controller.abort(), []);
  useEffect(() => {
    const id = p.focusItemId;
    if (!id) {
      focused.current = undefined;
      return;
    }
    if (focused.current === id || !byId.has(id)) return;
    if (!expanded) {
      expand(true);
      return;
    }
    const el = rows.current.get(id);
    if (!el) return;
    function focus() {
      if (!el || !el.getClientRects().length || focused.current === id) return;
      el.focus({ preventScroll: true });
      if (document.activeElement === el) {
        el.scrollIntoView({ block: "nearest" });
        focused.current = id;
      }
    }
    focus();
    if (focused.current !== id && typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(focus);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [p.focusItemId, items, expanded]);
  async function send(intent: Panel) {
    if (!onAction || locked || request.current || !current(intent)) return;
    const controller = new AbortController();
    request.current = { controller, intent };
    fail("");
    setPending(intent.request.action);
    try {
      await receipt(onAction(intent.request, controller.signal));
      if (!controller.signal.aborted) setPanel(undefined);
    } catch (e) {
      if (!controller.signal.aborted)
        fail((e instanceof Error && e.message) || t("Action failed. Try again.", "操作失败，请重试。"));
    } finally {
      if (request.current?.controller === controller) {
        request.current = null;
        setPending(undefined);
      }
    }
  }
  function open(action: PlanAction, s?: LiveWorkItem, feedback?: string, reviewId?: string) {
    if (locked) return;
    const data: PlanRequest = { planId, revision, action, itemId: s?.id, ticketId: s?.ticketId };
    if (action === "accept") data.acceptanceTarget = s?.acceptanceTarget;
    if (action === "merge") data.strategy = "squash";
    if (action === "verify") data.command = s?.verifyCommand?.trim() || undefined;
    if (action === "retry" || action === "review") {
      data.reviewId = reviewId;
      data.executorId =
        action === "retry"
          ? s?.executorId
          : (options?.find((x) => x.id !== s?.executorId)?.id ?? options?.[0]?.id);
      data.feedback =
        feedback ??
        (action === "retry"
          ? [
              s?.blockedReason,
              s?.verifyCommand,
              s?.verifyExitCode != null ? "exit " + s.verifyExitCode : "",
              s?.verifyOutputTail?.slice(-2000),
            ]
              .filter(Boolean)
              .join("\n")
          : "");
    }
    const intent = { request: data, stamp: stamp(s?.id) };
    if (!current(intent)) return;
    fail("");
    setPanel(undefined);
    if (
      action === "inspect" ||
      action === "pause" ||
      action === "resume" ||
      (action === "verify" && (data.command || s?.browserVerify))
    )
      void send(intent);
    else setPanel(intent);
  }
  function form(item?: LiveWorkItem) {
    if (!panel || panel.request.itemId !== item?.id || !current(panel)) return null;
    const r = panel.request,
      action = r.action;
    const update = (next: Partial<PlanRequest>) => setPanel({ ...panel, request: { ...r, ...next } });
    const execInvalid = !!(options && (!r.executorId || !options.some((x) => x.id === r.executorId)));
    const invalid =
      (action === "verify" && !r.command?.trim()) ||
      ((action === "review" || action === "retry") && execInvalid);
    return (
      <div
        className="mpde-tools mlw-form"
        role="group"
        aria-label={label(action)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !locked) setPanel(undefined);
        }}
      >
        <fieldset disabled={locked}>
          {action === "verify" && (
            <label>
              {t("Verification command", "验证命令")}
              <input value={r.command ?? ""} onChange={(e) => update({ command: e.target.value })} />
            </label>
          )}
          {(action === "retry" || action === "review") && (
            <>
              {options && (
                <label>
                  {t("Executor", "执行器")}
                  <select value={r.executorId ?? ""} onChange={(e) => update({ executorId: e.target.value })}>
                    {execInvalid && (
                      <option disabled value={r.executorId ?? ""}>
                        {t("Choose executor", "选择执行器")}
                      </option>
                    )}
                    {options.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                {t("Model (optional)", "模型（可选）")}
                <input value={r.model ?? ""} onChange={(e) => update({ model: e.target.value })} />
              </label>
              <label>
                {action === "retry" ? t("Feedback", "返工要求") : t("Review focus", "审阅关注点")}
                <textarea value={r.feedback ?? ""} onChange={(e) => update({ feedback: e.target.value })} />
              </label>
            </>
          )}
          {action === "merge" && (
            <label>
              {t("Merge strategy", "合并策略")}
              <select
                value={r.strategy}
                onChange={(e) => update({ strategy: e.target.value === "merge" ? "merge" : "squash" })}
              >
                <option value="squash">Squash</option>
                <option value="merge">Merge</option>
              </select>
            </label>
          )}
          {(action === "mergeAll" || action === "merge") && (
            <span>
              {action === "mergeAll"
                ? t("Merge in dependency order into ", "按依赖顺序合并至 ")
                : t("Merge into ", "合并至 ")}
              {p.baseBranch ?? "main"}
            </span>
          )}
          {action === "accept" && (
            <span>
              {t("Accept this result", "验收此结果")} ·{" "}
              {r.acceptanceTarget?.verificationId ?? t("Legacy result", "旧版结果")}{" "}
              {r.acceptanceTarget?.commit}
            </span>
          )}
          {action === "cancel" && (
            <span>
              {t(
                "Stop all active tasks and reviews? This cannot be undone.",
                "停止全部进行中的任务和审阅？取消后不可恢复。",
              )}
            </span>
          )}
          {action === "discard" && <span>{t("Discard these changes?", "丢弃此项更改？")}</span>}
          {action === "stop" && <span>{t("Stop this task?", "停止这项任务？")}</span>}
          <div className="mlw-actions">
            <button type="button" onClick={() => setPanel(undefined)}>
              {t("Back", "返回")}
            </button>
            <button
              type="button"
              className="mlw-primary"
              disabled={!!invalid}
              onClick={() => void send(panel)}
            >
              {t("Confirm ", "确认") + label(action)}
            </button>
          </div>
        </fieldset>
      </div>
    );
  }
  const actionList: ItemAction[] = [
    "inspect",
    "verify",
    "review",
    "retry",
    "accept",
    "merge",
    "stop",
    "discard",
  ];
  function details(s: LiveWorkItem) {
    const all = actionList.filter((a) => s.availableActions?.[a]?.allowed && onAction);
    const primary = s.recommendedAction && all.includes(s.recommendedAction) ? s.recommendedAction : all[0];
    const secondary = all.filter((a) => a !== primary);
    const missing = waiting(s);
    const button = (a: ItemAction) => (
      <button type="button" key={a} disabled={locked || !executable(s, a)} onClick={() => open(a, s)}>
        {label(a)}
      </button>
    );
    const panelContent = form(s);
    const latest = s.reviews?.at(-1);
    const failure = s.overallPhase === "verify_failed";
    const reason =
      s.blockedReason ??
      (s.recommendedAction && s.availableActions?.[s.recommendedAction]?.blockedReason) ??
      (all.includes("accept") && !executable(s, "accept")
        ? t("Waiting for current acceptance evidence", "等待最新验收依据")
        : undefined);
    return (
      <div className="mpde-tools mlw-detail">
        {s.stages && (
          <span>
            {t("Dev ", "开发 ")}
            {s.stages.development} · {t("Test ", "测试 ")}
            {s.stages.verification} · {t("Review ", "审阅 ")}
            {s.stages.review}
          </span>
        )}
        {!!s.reworkSummary?.used && (
          <span>
            {t("Rework ", "返工 ")}
            {s.reworkSummary.used}/{s.reworkSummary.limit}
          </span>
        )}
        {s.dependsOn?.length ? (
          <span>
            {missing.length ? t("Waiting for ", "等待 ") : t("Depends on ", "依赖 ")}
            {(missing.length ? missing : s.dependsOn).map(name).join(", ")}
          </span>
        ) : null}
        {s.startCondition && !s.ticketId && (
          <span>
            {t("Starts when ", "开工条件 ")}
            {s.startCondition}
          </span>
        )}
        {s.dispatchWaitReason && <span>{s.dispatchWaitReason}</span>}
        {(reason || s.summary) && <span>{reason || s.summary}</span>}
        {!!s.conflictFiles?.length && (
          <details>
            <summary>
              {t("Conflicts", "冲突文件")} ({s.conflictFiles.length})
            </summary>
            <pre>{s.conflictFiles.join("\n")}</pre>
          </details>
        )}
        {failure && (
          <div className="mlw-evidence">
            {s.verifyCommand && <code>{s.verifyCommand}</code>}{" "}
            {s.verifyExitCode != null && (
              <span>
                {t("Exit ", "退出码 ")}
                {s.verifyExitCode}
              </span>
            )}
            {s.verifyOutputTail && (
              <details>
                <summary>{t("Output", "运行日志")}</summary>
                <pre>{s.verifyOutputTail}</pre>
              </details>
            )}
          </div>
        )}
        {latest && (
          <details>
            <summary>
              {t("Reviews", "审阅意见")} ({s.reviews!.length})
            </summary>
            {s.reviews!.map((x) => (
              <div key={x.id}>
                {x.summary}
                {x.retryable && latest.id === x.id && (
                  <div className="mlw-actions">
                    {executable(s, "retry") && (
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => open("retry", s, x.summary, x.id)}
                      >
                        {t("Apply feedback", "按意见修复")}
                      </button>
                    )}
                    {executable(s, "review") && (
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => open("review", s, x.summary, x.id)}
                      >
                        {t("Review again", "重新审阅")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </details>
        )}
        {executable(s, "retry") &&
          s.suggestedOptions?.map((option) => (
            <button key={option} type="button" disabled={locked} onClick={() => open("retry", s, option)}>
              {option}
            </button>
          ))}
        {panelContent ??
          (primary && (
            <div className="mlw-actions">
              {button(primary)}
              {secondary.length > 0 && (
                <details>
                  <summary>{t("More", "更多")}</summary>
                  <div className="mlw-actions">{secondary.map(button)}</div>
                </details>
              )}
            </div>
          ))}
      </div>
    );
  }
  const steps: SnapshotStep[] = items.map((s) => {
    const caption =
      s.overallPhase === "waiting_user" && s.waitReason === "approval"
        ? t("Awaiting approval", "等待审批")
        : phases[s.overallPhase][zh ? 1 : 0];
    return {
      id: s.id,
      status: marker(s.overallPhase),
      title:
        s.ticketId && p.onSelectTicket ? (
          <button
            type="button"
            className="mlw-link"
            aria-current={s.ticketId === p.selectedTicketId || undefined}
            onClick={() => p.onSelectTicket?.(s.ticketId!)}
          >
            {s.title}
          </button>
        ) : (
          s.title
        ),
      selected: !!s.ticketId && s.ticketId === p.selectedTicketId,
      tool: s.executor ?? p.executors?.find((x) => x.id === s.executorId)?.name ?? s.executorId,
      detail: caption,
      content: details(s),
    };
  });
  const controls: GlobalAction[] = ["pause", "resume", "mergeAll", "cancel"];
  const enabled = controls.filter(globalAllowed);
  const statusText = {
    running: t("Running", "运行中"),
    paused: t("Dispatch paused", "已暂停派发"),
    partial_failed: t("Needs attention", "需要处理"),
    completed: t("Completed", "已完成"),
    cancelled: t("Cancelled", "已取消"),
  }[status];
  return (
    <>
      <ComponentStyles name="plan-live" css={css} />
      <PlanSnapshot
        live
        locale={locale}
        title={p.title}
        className={p.className}
        steps={steps}
        rowRef={(id, row) => {
          if (row) rows.current.set(id, row);
          else rows.current.delete(id);
        }}
        expanded={expanded}
        meta={
          <button
            type="button"
            className="mlw-toggle"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {statusText}
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="m5 6.75 3 3 3-3" />
            </svg>
          </button>
        }
        before={
          (p.context || p.notes || status === "paused") && (
            <div className="mpde-tools mlw-before">
              {status === "paused" && (
                <span>
                  {t("Active tasks continue. New tasks will wait.", "进行中的任务继续运行，新任务等待派发。")}
                </span>
              )}
              {p.context && <PlanInputContext context={p.context} contextId={planId} locale={locale} />}
              {p.notes && (
                <details>
                  <summary>{t("Goals and constraints", "目标与约束")}</summary>
                  <pre>{p.notes}</pre>
                </details>
              )}
            </div>
          )
        }
        footer={
          <>
            {error && (
              <div className="mlw-message" role="alert">
                {error}
              </div>
            )}
            {locked && (
              <div className="mlw-message" role="status">
                {pending ? label(pending) : t("Working", "处理中")}…
              </div>
            )}
            {enabled.length > 0 && (
              <div className="mpde-tools mlw-bottom">
                {form() ?? (
                  <div className="mlw-actions">
                    {enabled.map((a) => (
                      <button type="button" key={a} disabled={locked} onClick={() => open(a)}>
                        {label(a)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        }
      />
    </>
  );
}
// The host grants batch merge separately. Check the remaining graph for
// missing predecessors, discarded tasks and cycles before showing the action.
function canMergeAll(items: readonly LiveWorkItem[]) {
  const complete = new Set(items.filter((s) => s.overallPhase === "merged").map((s) => s.id));
  const pending = items.filter((s) => s.overallPhase !== "merged" && s.overallPhase !== "discarded");
  if (!pending.length || pending.some((s) => s.conflictFiles?.length)) return false;
  const remaining = new Set(pending);
  while (remaining.size) {
    const size = remaining.size;
    for (const s of remaining)
      if (s.dependsOn?.every((id) => complete.has(id)) ?? true) {
        complete.add(s.id);
        remaining.delete(s);
      }
    if (remaining.size === size) return false;
  }
  return true;
}
const css = `
.mps .mlw-toggle{display:inline-flex;gap:4px;align-items:center;margin:-4px 0 -4px auto;min-height:24px;color:var(--mpde-text)}
.mps .mlw-toggle svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.1;stroke-linecap:round;transition:transform 300ms var(--mpde-ease)}
.mlw-toggle[aria-expanded=true] svg{transform:rotate(180deg)}
.mlw-actions{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.mlw-actions details[open]{width:100%}
.mlw-actions summary{min-height:26px}
.mps .mlw-actions button{min-height:26px;max-width:100%;overflow-wrap:anywhere}
.mps .mlw-actions button.mlw-primary{background:var(--mpde-primary);color:var(--mpde-on-primary)}
.mps .mlw-actions button.mlw-primary:hover{background:var(--mpde-primary-hover)}
.mps .mlw-link{text-align:start;overflow-wrap:anywhere;max-width:100%}
.mlw-link:hover{text-decoration:underline}
.mps button:focus-visible{outline:2px solid var(--mpde-focus);outline-offset:2px}
.mlw-before,.mlw-message{margin:0 16px 8px}
.mlw-message{color:var(--mpde-text);overflow-wrap:anywhere}
.mlw-bottom{border-top:1px solid var(--mpde-line);padding:10px 16px}
.mlw-bottom>.mlw-actions{justify-content:flex-end}
.mlw-detail:empty{display:none}
.mlw-detail{margin-top:2px}
.mps pre,.mlw-evidence{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:6px 8px;background:var(--mpde-wash);border-radius:6px}
.mlw-form{animation:mpde-fade 320ms var(--mpde-ease)}
.mps [data-step=failed] .mpde__detail{color:var(--mpde-red)}
.mps .mpde__name{color:var(--mpde-ink)}
.mps .mpde__detail{overflow-wrap:anywhere}
`;
