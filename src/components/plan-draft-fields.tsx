import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PlanInputContext, type PlanInputData } from "./PlanInputContext.js";
import type { EditorCardProps } from "./plan-steps.js";
import { receipt } from "./shared.js";

export interface PlanDraftItem {
  keyId: string;
  title: string;
  prompt: string;
  executorId: string;
  dependsOn: readonly string[];
  scopeFiles?: readonly string[];
  executorModel?: string;
  verifyCommand?: string;
  reviewExecutorId?: string;
  reviewModel?: string;
  maxAutoReviewFixes?: number;
  browserVerify?: {
    startCommand: string;
    testCommand?: string;
    browserExecutable?: string;
    viewport?: { width: number; height: number };
    mobile?: boolean;
    reworkTargetItemId?: string;
    scenarios?: readonly { targetItemId?: string; id?: string; name?: string }[];
    requiredCases?: readonly unknown[];
  };
}
export interface PlanDraft {
  planId: string;
  baseUpdatedAt: string;
  title: string;
  items: readonly PlanDraftItem[];
  isolation?: "worktree" | "shared";
  concurrency?: number;
  reviewMode?: "manual" | "same" | "cross";
  maxAutoReviewFixes?: number;
  requiresAcceptance?: boolean;
}
export type PlanSuggestion = {
  itemId: string;
  field:
    | "title"
    | "prompt"
    | "executorId"
    | "executorModel"
    | "verifyCommand"
    | "reviewExecutorId"
    | "reviewModel"
    | "dependsOn"
    | "maxAutoReviewFixes"
    | "remove";
  proposedValue: string;
};
type Request = { expectedUpdatedAt: string; signal: AbortSignal };
export interface DraftHostProps {
  /** Latest server snapshot. Keep unsaved changes separate from this prop. */
  draft: PlanDraft;
  context?: PlanInputData;
  executors?: readonly { id: string; name: string; available?: boolean; enabled?: boolean }[];
  allowWorktree?: boolean;
  requireSaved?: boolean;
  onDraftChange?: (next: PlanDraft) => void;
  onSave?: (next: PlanDraft, request: Request) => Promise<PlanDraft>;
  onConfirm?: (next: PlanDraft, request: Request) => unknown;
  onRefine?: (text: string, next: PlanDraft, request: Request) => Promise<readonly PlanSuggestion[]>;
  onCancel?: () => void;
  locale?: "zh" | "en";
  className?: string;
}
function graph(items: PlanDraft["items"]) {
  const map = new Map(items.map((s) => [s.keyId, s]));
  const reach = new Map<string, Set<string>>();
  for (const row of items) {
    const seen = new Set<string>(),
      queue = row.dependsOn.slice();
    while (queue.length) {
      const key = queue.pop()!;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(...(map.get(key)?.dependsOn ?? []));
    }
    reach.set(row.keyId, seen);
  }
  return { map, has: (from: string, to: string) => reach.get(from)?.has(to) ?? false };
}
const limits = [0, 1, 2, 3, 4, 5];
const active = (x: { available?: boolean; enabled?: boolean }) =>
  x.enabled !== false && x.available !== false;
// A deleted task can also be referenced by a verification scenario.
function prune(row: PlanDraftItem, removed: ReadonlySet<string>): PlanDraftItem {
  if (!removed.size) return row;
  const next = { ...row, dependsOn: row.dependsOn.filter((id) => !removed.has(id)) };
  if (row.browserVerify) {
    const spec = { ...row.browserVerify };
    if (spec.reworkTargetItemId && removed.has(spec.reworkTargetItemId)) delete spec.reworkTargetItemId;
    if (spec.scenarios)
      spec.scenarios = spec.scenarios.map((s) => {
        if (!s.targetItemId || !removed.has(s.targetItemId)) return s;
        const clean = { ...s };
        delete clean.targetItemId;
        return clean;
      });
    next.browserVerify = spec;
  }
  return next;
}
function apply(items: PlanDraft["items"], changes: readonly PlanSuggestion[]) {
  const remove = new Set(changes.filter((c) => c.field === "remove").map((c) => c.itemId));
  return items
    .filter((s) => !remove.has(s.keyId))
    .map((s) => {
      const row = { ...s };
      for (const c of changes) {
        if (c.itemId !== s.keyId) continue;
        const v = c.proposedValue.trim();
        switch (c.field) {
          case "remove":
            break;
          case "dependsOn":
            row.dependsOn = v
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean);
            break;
          case "maxAutoReviewFixes":
            row.maxAutoReviewFixes = v && limits.includes(Number(v)) ? Number(v) : undefined;
            break;
          case "title":
          case "prompt":
          case "executorId":
            if (v) row[c.field] = v;
            break;
          case "reviewExecutorId":
            row.reviewExecutorId = v || undefined;
            break;
          case "executorModel":
          case "reviewModel":
          case "verifyCommand":
            row[c.field] = v;
        }
      }
      return prune(row, remove);
    });
}
export function DraftFields({
  draft: remote,
  context,
  executors = [],
  allowWorktree = true,
  requireSaved,
  onDraftChange,
  onSave,
  onConfirm,
  onRefine,
  onCancel,
  locale,
  className,
  children,
}: DraftHostProps & { children: (props: EditorCardProps) => ReactNode }) {
  const zh = locale === "zh";
  const t = (a: string, b: string) => (zh ? b : a);
  const [draft, setDraft] = useState(remote);
  const [seen, setSeen] = useState(remote.baseUpdatedAt);
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [pending, suggest] = useState<readonly PlanSuggestion[]>([]);
  const [busy, setBusy] = useState("");
  const [error, fail] = useState("");
  const [stale, setStale] = useState<string>();
  const request = useRef<AbortController | null>(null);
  const [generation, reset] = useState(0);
  const conflict = seen !== remote.baseUpdatedAt;
  function abort() {
    request.current?.abort();
    request.current = null;
    setBusy("");
  }
  useLayoutEffect(() => () => request.current?.abort(), []);
  function load() {
    abort();
    setSeen(remote.baseUpdatedAt);
    setDraft(remote);
    setDirty(false);
    setEditing(false);
    setStale(undefined);
    suggest([]);
    setText("");
    fail("");
    reset((n) => n + 1);
  }
  useLayoutEffect(() => {
    if (!conflict) return;
    if (remote.baseUpdatedAt === draft.baseUpdatedAt) {
      setSeen(remote.baseUpdatedAt);
      return;
    }
    if (stale && stale !== remote.baseUpdatedAt) {
      setStale(undefined);
      fail("");
    }
    if (dirty || editing || text || pending.length || request.current || stale) {
      abort();
      return;
    }
    load();
  }, [remote.baseUpdatedAt]);
  function patch(changes: Partial<PlanDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    setDirty(true);
    fail("");
    suggest([]);
    onDraftChange?.(next);
  }
  const items = draft.items;
  const { map, has } = graph(items);
  const automatic = draft.reviewMode && draft.reviewMode !== "manual";
  const unavailable = (id?: string) =>
    !!id && !!executors.length && !executors.some((e) => e.id === id && active(e));
  function problems(s: PlanDraftItem) {
    const errors = [];
    if (has(s.keyId, s.keyId)) errors.push(t("Circular dependency", "循环依赖"));
    if (s.dependsOn.some((id) => !map.has(id))) errors.push(t("Missing dependency", "依赖已失效"));
    if (!s.title.trim()) errors.push(t("Name this step", "请填写任务标题"));
    if (!s.executorId || unavailable(s.executorId)) errors.push(t("Executor unavailable", "执行器不可用"));
    if (automatic && unavailable(s.reviewExecutorId)) errors.push(t("Reviewer unavailable", "审阅者不可用"));
    return errors;
  }
  const invalid =
    !draft.title.trim() ||
    !items.length ||
    map.size !== items.length ||
    items.some((s) => problems(s).length);
  const blocked = !!(invalid || conflict || stale || busy || editing || pending.length);
  async function submit(action: "save" | "overwrite" | "confirm" | "refine") {
    if (
      request.current ||
      invalid ||
      editing ||
      stale ||
      pending.length ||
      conflict !== (action === "overwrite")
    )
      return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(action);
    fail("");
    const { signal } = controller;
    let next = draft;
    try {
      if (onSave && (dirty || action === "overwrite" || action === "save")) {
        const saved = await onSave(draft, {
          signal,
          expectedUpdatedAt: action === "overwrite" ? remote.baseUpdatedAt : draft.baseUpdatedAt,
        });
        if (signal.aborted) return;
        if (!saved?.baseUpdatedAt || saved.planId !== draft.planId)
          throw new Error(t("Invalid saved version", "保存回执版本不匹配"));
        next = saved;
        setDraft(saved);
        setDirty(false);
        setSeen(remote.baseUpdatedAt);
      }
      const options = { signal, expectedUpdatedAt: next.baseUpdatedAt };
      if (action === "confirm") await receipt(onConfirm?.(next, options));
      if (action === "refine" && onRefine) {
        const changes = await onRefine(text.trim(), next, options);
        if (signal.aborted) return;
        if (changes.some((c) => !next.items.some((s) => s.keyId === c.itemId)))
          throw new Error(t("Unknown step in suggestion", "建议涉及未知任务"));
        suggest(changes);
        setText("");
      }
    } catch (err) {
      if (signal.aborted) return;
      if ((err as { status?: number })?.status === 409) setStale(remote.baseUpdatedAt);
      fail((err instanceof Error && err.message) || t("Request failed. Try again.", "操作失败，请重试。"));
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy("");
      }
    }
  }
  const fields = {
    title: t("Title", "标题"),
    prompt: t("Prompt", "提示词"),
    verifyCommand: t("Verification command", "验证命令"),
    executorId: t("Executor", "执行器"),
    reviewExecutorId: t("Reviewer", "审阅执行器"),
    executorModel: t("Model", "指定模型"),
    reviewModel: t("Review model", "审阅模型"),
    dependsOn: t("Depends on", "依赖于"),
    maxAutoReviewFixes: t("Automatic fixes", "自动返工上限"),
    remove: t("Remove step", "删除任务"),
  };
  const locked = !!busy;
  const options = (value?: string) => (
    <>
      {unavailable(value) && (
        <option value={value} disabled>
          {value}
        </option>
      )}
      {executors.map((x) => (
        <option value={x.id} key={x.id} disabled={!active(x)}>
          {x.name}
        </option>
      ))}
    </>
  );
  const defaults = t("Use plan default", "跟随计划默认");
  function row(s: PlanDraftItem, i: number) {
    const id = s.keyId;
    const update = (part: Partial<PlanDraftItem>) =>
      patch({ items: items.map((x) => (x === s ? { ...x, ...part } : x)) });
    const links = s.dependsOn;
    const others = items.filter((x) => x !== s);
    const overlaps = items
      .slice(0, i)
      .filter(
        (x) => !has(id, x.keyId) && !has(x.keyId, id) && x.scopeFiles?.some((f) => s.scopeFiles?.includes(f)),
      );
    const files = s.scopeFiles?.filter((f) => overlaps.some((x) => x.scopeFiles?.includes(f)));
    const errors = problems(s);
    const browser = s.browserVerify;
    const ref = (x: PlanDraftItem) => "#" + (items.indexOf(x) + 1);
    const editor = (key: "executorId" | "reviewExecutorId") => (
      <label>
        {fields[key]}
        {executors.length ? (
          <select value={s[key] ?? ""} onChange={(e) => update({ [key]: e.target.value || undefined })}>
            {key === "reviewExecutorId" && <option value="">{defaults}</option>}
            {options(s[key])}
          </select>
        ) : (
          <input value={s[key] ?? ""} onChange={(e) => update({ [key]: e.target.value })} />
        )}
      </label>
    );
    return (
      <div className="mpde-tools">
        {!!errors.length && (
          <span className="mpde-alert" role="alert">
            {errors.join(" · ")}
          </span>
        )}
        {!!overlaps.length && (
          <div className="mpde-note">
            {t("Also edited by ", "与 ")}
            {overlaps.map(ref).join(", ")}
            {t(" · ", " 同改 ")}
            {files?.join(", ")}{" "}
            <button
              type="button"
              disabled={locked}
              onClick={() => update({ dependsOn: links.concat(overlaps.map((x) => x.keyId)) })}
            >
              {t("Add dependencies", "添加依赖")}
            </button>
          </div>
        )}
        <details>
          <summary>
            {t("Edit details", "编辑详情")}
            {links.length > 0 &&
              " · " + links.map((key) => (map.has(key) ? ref(map.get(key)!) : "?")).join(", ")}
            {s.verifyCommand?.trim() && t(" · Verification", " · 已配验证")}
            {browser && t(" · Browser", " · 浏览器验收")}
          </summary>
          <fieldset disabled={locked}>
            <label>
              {fields.prompt}
              <textarea value={s.prompt} onChange={(e) => update({ prompt: e.target.value })} />
            </label>
            {editor("executorId")}
            {(["executorModel", "verifyCommand"] as const).map((key) => (
              <label key={key}>
                {fields[key]}
                <input value={s[key] ?? ""} onChange={(e) => update({ [key]: e.target.value })} />
              </label>
            ))}
            {browser && (
              <div className="mpde-note">
                {t("Browser verification", "浏览器验收")}
                <br />
                {[
                  browser.startCommand,
                  browser.testCommand,
                  browser.browserExecutable,
                  browser.viewport
                    ? browser.viewport.width + "×" + browser.viewport.height
                    : browser.mobile && "1280×800",
                  browser.mobile && "390×844",
                  browser.scenarios?.length && browser.scenarios.length + t(" scenarios", " 个场景"),
                  browser.requiredCases?.length && browser.requiredCases.length + t(" required", " 项必验"),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
            {automatic && (
              <>
                {editor("reviewExecutorId")}
                <label>
                  {fields.reviewModel}
                  <input
                    value={s.reviewModel ?? ""}
                    onChange={(e) => update({ reviewModel: e.target.value })}
                  />
                </label>
                <label>
                  {fields.maxAutoReviewFixes}
                  <select
                    value={s.maxAutoReviewFixes ?? ""}
                    onChange={(e) =>
                      update({ maxAutoReviewFixes: e.target.value ? Number(e.target.value) : undefined })
                    }
                  >
                    <option value="">{defaults}</option>
                    {limits.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {(others.length > 0 || links.length > 0) && (
              <div role="group" aria-label={fields.dependsOn}>
                {fields.dependsOn}
                {items
                  .filter((x) => x !== s || links.includes(id))
                  .map((x) => (
                    <label key={x.keyId}>
                      <input
                        type="checkbox"
                        checked={links.includes(x.keyId)}
                        disabled={!links.includes(x.keyId) && has(x.keyId, id)}
                        onChange={(e) =>
                          update({
                            dependsOn: e.target.checked
                              ? [...links, x.keyId]
                              : links.filter((k) => k !== x.keyId),
                          })
                        }
                      />
                      {ref(x)} {x.title}
                    </label>
                  ))}
                {links
                  .filter((k) => !map.has(k))
                  .map((k) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => update({ dependsOn: links.filter((x) => x !== k) })}
                    >
                      {t("Remove ", "移除 ")}
                      {k}
                    </button>
                  ))}
              </div>
            )}
          </fieldset>
        </details>
      </div>
    );
  }
  const tools = (
    <div className="mpde-tools mpde-settings" aria-busy={locked}>
      {context && <PlanInputContext context={context} contextId={draft.planId} locale={locale} />}
      <details>
        <summary>{t("Plan settings", "计划设置")}</summary>
        <fieldset disabled={locked}>
          <label>
            {t("Concurrency", "并发数")}
            <select
              value={draft.concurrency ?? 1}
              onChange={(e) => patch({ concurrency: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Isolation", "隔离模式")}
            <select
              value={draft.isolation ?? "shared"}
              onChange={(e) => patch({ isolation: e.target.value === "shared" ? "shared" : "worktree" })}
            >
              <option value="shared">{t("Shared workspace", "共享工作区")}</option>
              <option disabled={!allowWorktree} value="worktree">
                {t("Separate worktree", "独立 worktree 隔离")}
              </option>
            </select>
          </label>
          <label>
            {t("Review", "审阅方式")}
            <select
              value={draft.reviewMode ?? "manual"}
              onChange={(e) => {
                const reviewMode = e.target.value as PlanDraft["reviewMode"];
                const manual = reviewMode === "manual";
                patch({
                  reviewMode,
                  maxAutoReviewFixes: manual ? 0 : draft.maxAutoReviewFixes || 1,
                  items: items.map((s) =>
                    manual
                      ? { ...s, reviewExecutorId: undefined, reviewModel: "", maxAutoReviewFixes: undefined }
                      : {
                          ...s,
                          reviewExecutorId:
                            (reviewMode === "cross" &&
                              executors.find((x) => active(x) && x.id !== s.executorId)?.id) ||
                            s.executorId,
                        },
                  ),
                });
              }}
            >
              <option value="manual">{t("Manual", "仅手动审阅")}</option>
              <option value="same">{t("Same executor", "同执行器审阅")}</option>
              <option value="cross">{t("Cross review", "跨执行器审阅")}</option>
            </select>
          </label>
          {automatic && (
            <label>
              {fields.maxAutoReviewFixes}
              <select
                value={draft.maxAutoReviewFixes ?? 1}
                onChange={(e) => patch({ maxAutoReviewFixes: Number(e.target.value) })}
              >
                {limits.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={!!draft.requiresAcceptance}
              onChange={(e) => patch({ requiresAcceptance: e.target.checked })}
            />
            {t("Require manual acceptance", "需要逐项人工验收")}
          </label>
        </fieldset>
      </details>
      {(conflict || stale) && (
        <div role="alert" className="mpde-note">
          {t("Draft kept. Review the latest version.", "已保留本地修改，请核对新版。")}
          {conflict && (
            <>
              <p>
                {remote.title} · {remote.baseUpdatedAt}
              </p>
              <button type="button" onClick={load}>
                {t("Discard edits and reload", "放弃修改并加载新版")}
              </button>{" "}
              {onSave && dirty && (
                <button
                  type="button"
                  disabled={!!(invalid || editing || stale || locked || pending.length)}
                  onClick={() => void submit("overwrite")}
                >
                  {t("Overwrite this version", "覆盖此版本")}
                </button>
              )}
            </>
          )}
        </div>
      )}
      {error && (
        <div className="mpde-alert" role="alert">
          {error}
        </div>
      )}
      {pending.length > 0 && (
        <div className="mpde-note">
          {pending.map((c, i) => {
            const item = map.get(c.itemId);
            return (
              <p key={i}>
                {item?.title} · {fields[c.field]}
                {c.field !== "remove" && " · " + (item?.[c.field] ?? "—") + " → " + (c.proposedValue || "—")}
              </p>
            );
          })}
          <button type="button" onClick={() => suggest([])}>
            {t("Keep original", "保留原值")}
          </button>{" "}
          <button
            type="button"
            disabled={conflict || !!stale || editing || !apply(items, pending).length}
            onClick={() => patch({ items: apply(items, pending) })}
          >
            {t("Apply suggestions", "应用建议修改")}
          </button>
        </div>
      )}
      {onRefine && !pending.length && (
        <div className="mpde-line">
          <input
            aria-label={t("Refinement", "调整计划指令")}
            placeholder={t("Describe a change…", "补充调整要求…")}
            disabled={locked}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="button" disabled={blocked || !text.trim()} onClick={() => void submit("refine")}>
            {t("Refine", "调整计划")}
          </button>
        </div>
      )}
      {onSave && dirty && !conflict && (
        <button type="button" disabled={blocked} onClick={() => void submit("save")}>
          {t("Save draft", "保存草稿")}
        </button>
      )}
      {busy && (
        <span role="status">
          {t("Working…", "处理中…")}{" "}
          <button type="button" onClick={abort}>
            {t("Stop", "停止")}
          </button>
        </span>
      )}
    </div>
  );
  return (
    <section key={generation} className="mpde-host">
      {children({
        locale,
        className,
        title: draft.title,
        locked,
        blocked: blocked || !!(requireSaved && dirty),
        tools,
        onEditing: setEditing,
        heading: (
          <input
            className="mpde__title"
            aria-label={t("Plan title", "计划标题")}
            disabled={locked}
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        ),
        fields: (_, i) => row(items[i], i),
        steps: items.map((s) => ({
          id: s.keyId,
          title: s.title,
          tool: executors.find((x) => x.id === s.executorId)?.name ?? s.executorId,
        })),
        onChange: (steps) => {
          const ids = new Set(steps.map((s) => s.id));
          const removed = new Set([...map.keys()].filter((id) => !ids.has(id)));
          patch({
            items: steps.map((s) => {
              const old = map.get(s.id);
              return old
                ? prune({ ...old, title: s.title }, removed)
                : {
                    keyId: s.id,
                    title: s.title,
                    prompt: "",
                    executorId: executors.find(active)?.id ?? "builtin",
                    dependsOn: [],
                  };
            }),
          });
        },
        onRun: onConfirm ? () => void submit("confirm") : undefined,
        onCancel: locked ? undefined : onCancel,
      })}
    </section>
  );
}
