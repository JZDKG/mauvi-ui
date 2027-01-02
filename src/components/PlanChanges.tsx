import { useLayoutEffect, useRef, useState } from "react";
import { ComponentStyles, receipt } from "./shared";
import { ActualChart, type ActualProps } from "./plan-actual.js";
export type { ActualProps, ActualStep } from "./plan-actual.js";

export interface ChangeSnapshot {
  title?: string;
  prompt?: string;
  deliverables?: string;
  acceptance?: string;
  executorId?: string;
  executorModel?: string;
  reviewExecutorId?: string;
  dependsOn?: readonly string[];
  scopeFiles?: readonly string[];
  verifyCommand?: string | null;
  /** JSON object, including commands, scenarios, viewport and assertions. Null removes the configuration. */
  browserVerify?: object | null;
}

export interface PlanChangeRecord {
  id: string;
  updatedAt: string;
  title: string;
  status: "pending_confirmation" | "confirmed" | "deferred" | "cancelled" | "dispatched";
  changeKind: "supplement" | "independent" | "defer" | "reorder";
  targetItemId?: string;
  materializedItemId?: string;
  affectedItemIds?: readonly string[];
  demandKey?: string;
  summary?: string;
  proposedItem?: ChangeSnapshot;
  dependsOn?: readonly string[];
  scopeFiles?: readonly string[];
  basePlanVersion?: string;
  sourceReceiptId?: string;
  sourceMessageId?: string;
  confirmedAt?: string;
  dispatchedAt?: string;
  milestoneImpact?: string;
  startCondition?: string;
  tradeoffOptions?: readonly { label: string; impact: string; recommended?: boolean }[];
  history?: readonly {
    at: string;
    status: PlanChangeRecord["status"];
    summary: string;
    changeKind?: PlanChangeRecord["changeKind"];
    sourceMessageId?: string;
    priorSnapshot?: ChangeSnapshot;
    supplementRollback?: { before: ChangeSnapshot };
  }[];
}

export interface PlanHandoffRecord {
  id: string;
  planItemId: string;
  status: "pending_confirmation" | "completed" | "cancelled";
  fromExecutorId: string;
  toExecutorId: string;
  toModel?: string;
  reviewId?: string;
  sourceContentId?: string;
  reReviewExecutorId?: string;
  confirmedAt?: string;
  findings?: readonly string[];
  actions?: readonly { kind: string; label: string; status: "pending" | "completed" | "cancelled" }[];
}

export type PlanDecision =
  | {
      kind: "change";
      planId: string;
      changeId: string;
      expectedUpdatedAt: string;
      action: "confirm" | "defer" | "cancel";
    }
  | { kind: "handoff"; planId: string; planItemId: string; handoffId: string; action: "confirm" | "cancel" };

export interface ChangeReviewProps {
  mode?: "review";
  plan: {
    id: string;
    items?: readonly (ChangeSnapshot & { id: string; ticketId?: string })[];
    changes?: readonly PlanChangeRecord[];
    handoffs?: readonly PlanHandoffRecord[];
  };
  locale?: "zh" | "en";
  className?: string;
  busy?: boolean;
  executorLabel?: (id: string) => string;
  onAction?: (request: PlanDecision, signal: AbortSignal) => unknown;
}

export type PlanChangesProps = ChangeReviewProps | ActualProps;

export function PlanChanges(props: PlanChangesProps) {
  if (props.mode === "actual") return <ActualChart {...props} />;
  return <Review {...props} key={props.plan.id} />;
}

function stringify(value: unknown) {
  if (value == null) return "";
  if (typeof value !== "object") return String(value);
  return JSON.stringify(
    value,
    (_, v) =>
      v && typeof v === "object" && !Array.isArray(v)
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, v[k]]),
          )
        : v,
    2,
  );
}

function changesFor(
  change: PlanChangeRecord,
  items: NonNullable<ChangeReviewProps["plan"]["items"]>,
  zh: boolean,
  executor: (id: string) => string,
) {
  const independent = change.changeKind === "independent";
  const target = independent
    ? change.materializedItemId
    : (change.targetItemId ?? change.materializedItemId ?? change.affectedItemIds?.[0]);
  const current = items.find((i) => i.id === target);
  const history = [...(change.history ?? [])].reverse();
  const prior =
    change.status === "pending_confirmation"
      ? current
      : (history.find((h) => h.priorSnapshot)?.priorSnapshot ??
        (["deferred", "cancelled"].includes(change.status) ? current : undefined));
  const before =
    change.status !== "pending_confirmation" && change.changeKind === "supplement"
      ? (history.find((h) => h.supplementRollback)?.supplementRollback?.before ?? prior)
      : prior;
  const next = change.proposedItem;
  const rows: { label: string; old: string; value: string }[] = [];
  function add(en: string, cn: string, old: unknown, value: unknown) {
    if (value === undefined) return;
    const a = stringify(old),
      b = stringify(value);
    if (a !== b) rows.push({ label: zh ? cn : en, old: a, value: b });
  }
  const display = (id?: string) => (id ? executor(id) : undefined);
  add("Task", "任务", prior?.title, next?.title);
  add("Executor", "执行器", display(before?.executorId), display(next?.executorId));
  add("Model", "模型", before?.executorModel, next?.executorModel);
  add("Reviewer", "审阅者", display(before?.reviewExecutorId), display(next?.reviewExecutorId));
  const names = (ids: readonly string[]) =>
    ids.map((id) => items.find((i) => i.id === id)?.title ?? id).join(zh ? "、" : ", ");
  const deps = [
    ...new Set([
      ...(independent ? [] : (before?.dependsOn ?? [])),
      ...(change.dependsOn ?? []),
      ...(next?.dependsOn ?? []),
    ]),
  ];
  if (change.dependsOn || next?.dependsOn)
    add("Depends on", "前置任务", names(before?.dependsOn ?? []), names(deps));
  add("Requirements", "要求", prior?.prompt, next?.prompt);
  add("Deliverables", "交付物", prior?.deliverables, next?.deliverables);
  add("Acceptance", "验收标准", prior?.acceptance, next?.acceptance);
  add("Files", "文件", prior?.scopeFiles?.join("\n"), (next?.scopeFiles ?? change.scopeFiles)?.join("\n"));
  add("Verify", "验证命令", prior?.verifyCommand, next?.verifyCommand);
  if (next?.browserVerify !== undefined) {
    const old = prior?.browserVerify ?? {},
      updated = next.browserVerify ?? {};
    const labels: Record<string, string> = {
      startCommand: "启动命令",
      testCommand: "测试命令",
      scenarios: "验收场景",
      viewport: "视口",
      readyPath: "就绪地址",
      readyUrl: "就绪地址",
      timeoutMs: "总时限",
      mobile: "移动端",
      requiredCases: "必过用例",
      hostOnly: "仅宿主运行",
    };
    for (const field of new Set([...Object.keys(old), ...Object.keys(updated)])) {
      add(
        "Browser · " + field,
        "浏览器 · " + (labels[field] ?? field),
        Object.hasOwn(old, field) ? Reflect.get(old, field) : null,
        Object.hasOwn(updated, field) ? Reflect.get(updated, field) : null,
      );
    }
  }
  return rows;
}

function Review({ plan, busy, onAction, locale, className, executorLabel = String }: ChangeReviewProps) {
  const { changes = [], handoffs = [], items = [] } = plan;
  const zh = locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const status = {
    pending_confirmation: t("Needs review", "待确认"),
    confirmed: t("Confirmed", "已确认"),
    dispatched: t("Dispatched", "已派发"),
    deferred: t("Next release", "排入下版"),
    cancelled: t("Cancelled", "已取消"),
    completed: t("Completed", "已完成"),
    pending: t("Pending", "待执行"),
  };
  const kinds = {
    supplement: t("Supplement", "任务补充"),
    independent: t("New task", "独立交付"),
    reorder: t("Reorder", "调整顺序"),
    defer: t("Defer", "推迟下版"),
  };
  const pending = [...changes, ...handoffs].filter((x) => x.status === "pending_confirmation").length;
  const initiallyOpen = useRef(pending > 0);
  const panel = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    if (pending && panel.current) panel.current.open = true;
  }, [pending]);
  const [active, setActive] = useState<string>(),
    [error, setError] = useState<string>();
  const lock = useRef<AbortController | null>(null);
  const version = JSON.stringify([
    changes.map((c) => [c.id, c.status, c.updatedAt]),
    handoffs,
    items.map((i) => [i.id, i.ticketId]),
  ]);
  useLayoutEffect(() => {
    setActive(undefined);
    setError(undefined);
    return () => {
      lock.current?.abort();
      lock.current = null;
    };
  }, [version]);
  async function decide(key: string, request: PlanDecision) {
    if (!onAction || lock.current || busy) return;
    const controller = new AbortController();
    lock.current = controller;
    setActive(key);
    setError(undefined);
    try {
      await receipt(onAction(request, controller.signal));
    } catch {
      if (!controller.signal.aborted) setError(key);
    } finally {
      if (lock.current === controller) {
        lock.current = null;
        setActive(undefined);
      }
    }
  }
  function controls(key: string, title: string, actions: [string, PlanDecision][]) {
    if (!onAction || !actions.length) return null;
    return (
      <>
        <div className="mpcr-buttons" aria-busy={active === key}>
          {actions.map(([label, request]) => (
            <button
              key={request.action}
              type="button"
              aria-label={label + " " + title}
              data-action={request.action}
              disabled={busy || !!active}
              onClick={() => void decide(key, request)}
            >
              {label}
            </button>
          ))}
          {active === key && <span role="status">{t("Submitting…", "提交中…")}</span>}
        </div>
        {error === key && <span role="alert">{t("Could not submit. Try again.", "提交失败，请重试。")}</span>}
      </>
    );
  }
  function trace(fields: (string | undefined)[]) {
    return fields.some(Boolean) && <small>{fields.filter(Boolean).join(" · ")}</small>;
  }
  if (!changes.length && !handoffs.length) return null;
  return (
    <>
      <ComponentStyles name="plan-changes" css={reviewCss} />
      <details
        className={["mpcr mui-anim", className].filter(Boolean).join(" ")}
        ref={panel}
        open={initiallyOpen.current}
      >
        <summary>
          {t("Changes and handoffs", "计划变更与交接")}{" "}
          <span>{pending ? pending + t(" pending", " 项待确认") : changes.length + handoffs.length}</span>
        </summary>
        {handoffs.map((h) => {
          const key = "handoff:" + h.id;
          const title = items.find((i) => i.id === h.planItemId)?.title ?? h.planItemId;
          const req = {
            kind: "handoff",
            handoffId: h.id,
            planId: plan.id,
            planItemId: h.planItemId,
          } as const;
          return (
            <article key={key} data-handoff-id={h.id}>
              <header>
                <strong>{title}</strong>
                <span data-state={h.status}>
                  {h.status === "completed" ? t("Handed off", "已交接") : status[h.status]}
                </span>
              </header>
              <div>
                {executorLabel(h.fromExecutorId)} → {executorLabel(h.toExecutorId)}
                {h.toModel && " · " + h.toModel}
              </div>
              {trace([
                h.reviewId && t("Review ", "审阅 ") + h.reviewId,
                h.sourceContentId && t("Revision ", "版本 ") + h.sourceContentId,
                h.reReviewExecutorId && t("Re-review ", "再次审阅 ") + executorLabel(h.reReviewExecutorId),
                h.confirmedAt,
              ])}
              {!!h.findings?.length && (
                <ol>
                  {h.findings.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ol>
              )}
              {h.actions?.map((a) => (
                <div className="mpcr-receipt" key={a.kind}>
                  {a.label}
                  <span>{status[a.status]}</span>
                </div>
              ))}
              {h.status === "pending_confirmation" &&
                controls(key, title, [
                  [t("Reassign and hand off", "确认改派并交接"), { ...req, action: "confirm" }],
                  [t("Cancel handoff", "取消交接"), { ...req, action: "cancel" }],
                ])}
            </article>
          );
        })}
        {changes.map((c) => {
          const key = "change:" + c.id;
          const req = {
            kind: "change",
            changeId: c.id,
            planId: plan.id,
            expectedUpdatedAt: c.updatedAt,
          } as const;
          const actions: [string, PlanDecision][] = [];
          const open = c.status === "pending_confirmation";
          const unlocked =
            c.status === "confirmed" &&
            !items.some((i) => i.id === c.materializedItemId && i.ticketId !== undefined);
          if (open) actions.push([t("Confirm change", "确认变更"), { ...req, action: "confirm" }]);
          if (open || unlocked) actions.push([t("Next release", "排入下版"), { ...req, action: "defer" }]);
          if (open || unlocked || c.status === "deferred")
            actions.push([t("Cancel change", "取消变更"), { ...req, action: "cancel" }]);
          const diffs = changesFor(c, items, zh, executorLabel);
          return (
            <article key={key} data-change-id={c.id}>
              <header>
                <strong>{c.title}</strong>
                <span data-state={c.status}>{status[c.status]}</span>
              </header>
              {trace([
                kinds[c.changeKind],
                c.demandKey,
                c.basePlanVersion && t("Baseline ", "基线 ") + c.basePlanVersion,
                c.sourceMessageId,
                c.sourceReceiptId,
                c.confirmedAt,
                c.dispatchedAt,
              ])}
              {c.summary && <div>{c.summary}</div>}
              {diffs.length > 0 && (
                <dl>
                  {diffs.map(({ label, old, value }) => {
                    const pair = (
                      <>
                        {old && <del>{old}</del>}
                        <ins>{value || t("Removed", "已移除")}</ins>
                      </>
                    );
                    return (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>
                          {old.length + value.length > 180 ? (
                            <details>
                              <summary>{t("View full change", "查看完整变更")}</summary>
                              {pair}
                            </details>
                          ) : (
                            pair
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
              {c.milestoneImpact && (
                <div>
                  {t("Milestone", "里程碑")} · {c.milestoneImpact}
                </div>
              )}
              {c.tradeoffOptions?.map((o, i) => (
                <div key={i}>
                  {o.label}
                  {o.recommended && t(" (recommended)", "（推荐）")} · {o.impact}
                </div>
              ))}
              {c.startCondition && (
                <div>
                  {t("Start when", "开工条件")} · {c.startCondition}
                </div>
              )}
              {controls(key, c.title, actions)}
              {!!c.history?.length && (
                <details>
                  <summary>
                    {t("History", "变更历史")} ({c.history.length})
                  </summary>
                  <ol>
                    {c.history.map((h, i) => (
                      <li key={i}>
                        {[
                          h.at,
                          h.changeKind && kinds[h.changeKind],
                          status[h.status],
                          h.summary,
                          h.sourceMessageId,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </article>
          );
        })}
      </details>
    </>
  );
}

const reviewCss = `
.mpcr{width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere;text-align:start;color:var(--mui-text);background:var(--mui-panel);box-shadow:var(--mui-shadow-card);border-radius:12px;font:var(--mui-weight-regular) 13px/20px var(--mui-font);container-type:inline-size}
.mpcr *{box-sizing:border-box}
.mpcr summary{cursor:pointer;color:var(--mui-muted);font-size:12px}
.mpcr>summary{padding:12px 16px;font-size:13px;font-weight:var(--mui-weight-medium);color:var(--mui-strong)}
.mpcr>summary span{float:right;color:var(--mui-muted);font-size:12px}
.mpcr article{display:grid;gap:7px;padding:12px 16px;border-top:1px solid var(--mui-line);grid-template-columns:minmax(0,1fr);animation:mpcr-in 220ms var(--mui-ease-glide)}
.mpcr header,.mpcr-receipt,.mpcr-buttons{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
.mpcr strong,.mpcr button{font-weight:var(--mui-weight-medium)}
.mpcr [data-state]{padding:1px 7px;color:var(--mui-muted);background:var(--mui-wash);border-radius:6px;font-size:12px}
.mpcr [data-state=pending_confirmation]{color:var(--mui-amber);background:var(--mui-amber-soft)}
.mpcr :is([data-state=completed],[data-state=confirmed],[data-state=dispatched]){color:var(--mui-green-text);background:var(--mui-green-soft)}
.mpcr small,.mpcr dt,.mpcr-receipt span{color:var(--mui-muted);font-size:12px}
.mpcr ol{padding-inline-start:18px;margin:0}
.mpcr dl,.mpcr dd{margin:0;min-width:0}
.mpcr dl>div{display:grid;grid-template-columns:104px minmax(0,1fr);gap:6px;padding:5px 0;border-top:1px solid var(--mui-line)}
.mpcr del,.mpcr ins{display:block;white-space:pre-wrap}
.mpcr del{color:var(--mui-muted)}
.mpcr ins{text-decoration:none;color:var(--mui-green-text)}
.mpcr .mpcr-buttons{justify-content:flex-start;margin-top:4px}
.mpcr button{font-family:inherit;font-size:12px;line-height:18px;border:none;padding:6px 10px;cursor:pointer;border-radius:7px;color:var(--mui-text);background:var(--mui-fill);transition:background var(--mui-dur-fast),transform var(--mui-dur-instant)}
.mpcr button:hover{background:var(--mui-line-strong)}
.mpcr button[data-action=confirm]{color:var(--mui-primary-text);background:var(--mui-primary)}
.mpcr button[data-action=confirm]:hover{opacity:.86}
.mpcr button:disabled{cursor:default;opacity:.6}
.mpcr button:active:not(:disabled){transform:scale(var(--mui-press))}
.mpcr :focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mpcr [role=alert]{color:var(--mui-red)}
@keyframes mpcr-in{from{opacity:0;transform:translateY(4px)}}
@container (max-width:440px){.mpcr dl>div{grid-template-columns:minmax(0,1fr);gap:0}}
@media(prefers-reduced-motion:reduce){.mpcr article,.mpcr button{animation:none;transition:none}}
`;
