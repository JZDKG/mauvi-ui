"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ComponentStyles, receipt } from "./shared";
import { Select, type SelectOption } from "./research-select.js";
import { Switch } from "./research-switch.js";
import { Field } from "./research-field.js";
import { StandaloneEffort } from "./effort-control.js";

const fields = [
  ["scope", "Scope", "负责范围"],
  ["inputs", "Inputs", "上游输入"],
  ["deliverables", "Deliverables", "预期交付物"],
  ["acceptance", "Acceptance examples", "验收样例"],
] as const;
type Brief = Partial<Record<(typeof fields)[number][0], string>>;
const efforts = {
  none: "无",
  minimal: "最低",
  low: "低",
  medium: "中",
  high: "高",
  xhigh: "特高",
  max: "最大",
  ultra: "极高",
};
type Effort = keyof typeof efforts;

export interface ResearchDraft {
  text: string;
  enabled: boolean;
  verifyCommand?: string;
  brief?: Brief;
  executorId?: string;
  reviewExecutorId?: string;
  maxAutoReviewFixes?: number;
  model?: string;
  reasoningEffort?: Effort;
  /** Keep partial / invalid input editable until submission. */
  maxSteps?: string;
}
export interface ResearchRequest {
  mode: "new_ticket";
  text: string;
  idempotencyKey: string;
  model?: string;
  reasoningEffort?: Effort;
  maxSteps?: number;
  researchTask?: {
    verifyCommand: string;
    brief?: Brief;
    executorId?: string;
    reviewExecutorId?: string;
    maxAutoReviewFixes?: number;
  };
}
export interface ResearchTaskSettingsProps {
  value?: ResearchDraft;
  defaultValue?: ResearchDraft;
  onChange?: (draft: ResearchDraft) => void;
  workspace?: string;
  onChooseWorkspace?: () => void;
  executors?: readonly {
    id: string;
    label: string;
    enabled?: boolean;
    available?: boolean;
    description?: string;
  }[];
  models?: readonly { id: string; label: string; disabled?: boolean; efforts?: readonly Effort[] }[];
  /** Supported levels for the host's default model. */
  defaultEfforts?: readonly Effort[];
  /** Return true or a promise to confirm. Without an answer the draft stays and nothing is reported as submitted. */
  onSubmit?: (request: ResearchRequest, signal: AbortSignal) => unknown;
  busy?: boolean;
  locale?: "en" | "zh";
}
const empty: ResearchDraft = { text: "", enabled: true };
function payload(d: ResearchDraft, external: boolean): Omit<ResearchRequest, "idempotencyKey"> {
  const request: Omit<ResearchRequest, "idempotencyKey"> = { mode: "new_ticket", text: d.text.trim() };
  if (!external) {
    if (d.model) request.model = d.model;
    if (d.reasoningEffort) request.reasoningEffort = d.reasoningEffort;
    if (d.maxSteps?.trim()) request.maxSteps = Number(d.maxSteps);
  }
  if (d.enabled) {
    const brief: Brief = {};
    for (const [key] of fields) {
      const v = d.brief?.[key]?.trim();
      if (v) brief[key] = v;
    }
    request.researchTask = {
      verifyCommand: d.verifyCommand?.trim() ?? "",
      ...(Object.keys(brief).length ? { brief } : {}),
      ...(d.executorId ? { executorId: d.executorId } : {}),
      ...(d.reviewExecutorId ? { reviewExecutorId: d.reviewExecutorId } : {}),
      ...(d.maxAutoReviewFixes !== undefined ? { maxAutoReviewFixes: d.maxAutoReviewFixes } : {}),
    };
  }
  return request;
}
export function ResearchTaskSettings({
  value,
  defaultValue = empty,
  onChange,
  workspace = "",
  onChooseWorkspace,
  executors = [],
  models = [],
  defaultEfforts = [],
  onSubmit,
  busy = false,
  locale = "en",
}: ResearchTaskSettingsProps) {
  const zh = locale === "zh";
  const [own, setOwn] = useState(defaultValue),
    d = value ?? own;
  const [expanded, expand] = useState(false);
  const [attempted, attempt] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "waiting" | "failed" | "sent">("idle");
  const form = useRef<HTMLFormElement>(null),
    detailsId = useId();
  const pending = useRef<AbortController | null>(null);
  const retry = useRef<{ signature: string; key: string } | null>(null);
  const [invalidSubmission, focusError] = useState(0);
  const disabled = busy || status === "sending";
  const external = !!(d.enabled && d.executorId && d.executorId !== "builtin");
  const hostDefault = zh ? "跟随默认设置" : "Use default";
  const unavailable = zh ? "当前选项不可用，请重新选择。" : "This option is unavailable. Choose another.";
  const executorOptions = executors.map(({ id, label, enabled, available, description }) => ({
    value: id,
    label,
    description,
    disabled: enabled === false || available === false,
  }));
  const model = models.find((m) => m.id === d.model);
  const levels = (d.model ? model?.efforts : defaultEfforts) ?? [];
  const validExecutor = (id?: string) => !id || executorOptions.some((o) => o.value === id && !o.disabled);
  const fixes = d.maxAutoReviewFixes;
  const steps = d.maxSteps?.trim();
  const errors = {
    text: !d.text.trim() ? (zh ? "请输入任务目标。" : "Enter a task goal.") : undefined,
    workspace:
      d.enabled && !workspace.trim() ? (zh ? "请先选择项目目录。" : "Choose a workspace first.") : undefined,
    verify:
      d.enabled && !d.verifyCommand?.trim()
        ? zh
          ? "请输入验证命令。"
          : "Enter a verification command."
        : undefined,
    developer: d.enabled && !validExecutor(d.executorId) ? unavailable : undefined,
    reviewer: d.enabled && !validExecutor(d.reviewExecutorId) ? unavailable : undefined,
    model: !external && d.model && (!model || model.disabled) ? unavailable : undefined,
    effort: !external && d.reasoningEffort && !levels.includes(d.reasoningEffort) ? unavailable : undefined,
    steps:
      !external && steps && (!Number.isInteger(Number(steps)) || Number(steps) < 1 || Number(steps) > 200)
        ? zh
          ? "请输入 1 到 200 的整数。"
          : "Enter a whole number from 1 to 200."
        : undefined,
    fixes:
      d.enabled && fixes !== undefined && (!Number.isInteger(fixes) || fixes < 0 || fixes > 5)
        ? unavailable
        : undefined,
  };
  useLayoutEffect(() => {
    setStatus("idle");
    attempt(false);
    retry.current = null;
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [workspace]);
  useLayoutEffect(() => {
    if (invalidSubmission) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [invalidSubmission]);
  function update(part: Partial<ResearchDraft>) {
    if (disabled) return;
    const next = { ...d, ...part };
    if (value === undefined) setOwn(next);
    setStatus("idle");
    onChange?.(next);
  }
  async function submit() {
    if (pending.current || disabled || !onSubmit) return;
    if (Object.values(errors).some(Boolean)) {
      attempt(true);
      if (errors.steps || errors.fixes) expand(true);
      focusError((i) => i + 1);
      return;
    }
    const body = payload(d, external);
    const signature = JSON.stringify(body);
    const key = retry.current?.signature === signature ? retry.current.key : crypto.randomUUID();
    retry.current = { signature, key };
    const task = new AbortController();
    pending.current = task;
    setStatus("sending");
    try {
      const confirmed = await receipt(onSubmit({ ...body, idempotencyKey: key }, task.signal));
      if (task.signal.aborted) return;
      if (!confirmed) {
        // Sending again is safe: the draft keeps its idempotency key.
        setStatus("waiting");
        return;
      }
      retry.current = null;
      setStatus("sent");
      attempt(false);
      if (value === undefined) setOwn(empty);
    } catch {
      if (!task.signal.aborted) setStatus("failed");
    } finally {
      if (pending.current === task) pending.current = null;
    }
  }
  const fieldProps = { disabled, clearLabel: zh ? "清空" : "Clear" };
  function picker(
    label: string,
    current: string | undefined,
    options: SelectOption[],
    change: (id: string) => void,
    error?: string,
    fallback = hostDefault,
  ) {
    return (
      <Select
        label={label}
        value={current ?? ""}
        disabled={disabled}
        placeholder={current || fallback}
        options={[{ value: "", label: fallback }, ...options]}
        onChange={change}
        error={error}
      />
    );
  }
  const effortTitle = zh ? "推理强度" : "Reasoning effort";
  const levelOptions = levels.map((id) => ({
    value: id,
    label: zh ? efforts[id] : id[0].toUpperCase() + id.slice(1),
  }));
  const projectError = attempted ? errors.workspace : undefined;
  return (
    <form
      ref={form}
      className="mrs mui-anim"
      noValidate
      aria-busy={disabled}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <ComponentStyles name="ResearchTaskSettings" css={css} />
      <Switch
        placement="end"
        label={zh ? "按研发任务派发" : "Dispatch as research task"}
        description={zh ? "指定开发、验证和评审方式" : "Set how the task is built, verified and reviewed"}
        checked={d.enabled}
        disabled={disabled}
        onChange={(e) => update({ enabled: e.target.checked })}
      />
      <Field
        {...fieldProps}
        required
        multiline
        label={zh ? "任务目标" : "Task goal"}
        value={d.text}
        onChange={(text) => update({ text })}
        error={attempted ? errors.text : undefined}
      />
      {d.enabled && (
        <>
          <div>
            <button
              type="button"
              className="mrs-project"
              aria-invalid={!!projectError || undefined}
              aria-describedby={projectError ? detailsId + "-error" : undefined}
              aria-disabled={disabled || !onChooseWorkspace}
              onClick={() => {
                if (!disabled) onChooseWorkspace?.();
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                <path d="M3 11h18" />
              </svg>
              <span title={workspace}>{workspace.trim() || (zh ? "选择项目目录" : "Choose workspace")}</span>
            </button>
            {projectError && (
              <div role="alert" id={detailsId + "-error"}>
                {projectError}
              </div>
            )}
          </div>
          <Field
            {...fieldProps}
            required
            label={zh ? "验证命令" : "Verification command"}
            placeholder="npm test"
            value={d.verifyCommand ?? ""}
            onChange={(verifyCommand) => update({ verifyCommand })}
            error={attempted ? errors.verify : undefined}
          />
          <div className="mrs-grid">
            {picker(
              zh ? "开发执行器" : "Developer",
              d.executorId,
              executorOptions,
              (executorId) => update({ executorId }),
              errors.developer,
              zh ? "默认内置执行器" : "Built-in developer",
            )}
            {picker(
              zh ? "评审执行器" : "Reviewer",
              d.reviewExecutorId,
              executorOptions,
              (reviewExecutorId) => update({ reviewExecutorId }),
              errors.reviewer,
            )}
          </div>
        </>
      )}
      {external ? (
        <div className="mrs-note">
          {zh
            ? "模型、推理强度和步数由外部开发执行器管理。"
            : "The external developer manages model, effort and step limit."}
        </div>
      ) : (
        <>
          {picker(
            zh ? "模型" : "Model",
            d.model,
            models.map((m) => ({ ...m, value: m.id })),
            (model) => update({ model, reasoningEffort: undefined }),
            errors.model,
          )}
          {(levels.length > 0 || d.reasoningEffort) &&
            (levels.length > 3 || errors.effort ? (
              picker(
                effortTitle,
                d.reasoningEffort,
                levelOptions,
                (reasoningEffort) =>
                  update({ reasoningEffort: (reasoningEffort || undefined) as Effort | undefined }),
                errors.effort,
              )
            ) : (
              <StandaloneEffort
                labels={{ title: effortTitle }}
                disabled={disabled}
                levels={[
                  { id: "", label: zh ? "默认" : "Default" },
                  ...levelOptions.map((o) => ({ id: o.value, label: o.label })),
                ]}
                value={d.reasoningEffort ?? ""}
                onChange={(id) => update({ reasoningEffort: (id || undefined) as Effort | undefined })}
              />
            ))}
        </>
      )}
      <button
        className="mrs-more"
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => expand(!expanded)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m7.5 5 5 5-5 5" />
        </svg>
        {zh ? "更多参数" : "More options"}
      </button>
      <div id={detailsId} hidden={!expanded}>
        <div className="mrs-grid">
          {!external && (
            <Field
              {...fieldProps}
              numeric
              label={zh ? "步数上限" : "Step limit"}
              placeholder={hostDefault}
              value={d.maxSteps ?? ""}
              onChange={(maxSteps) => update({ maxSteps })}
              error={attempted ? errors.steps : undefined}
            />
          )}
          {d.enabled && (
            <>
              {picker(
                zh ? "自动返工上限" : "Auto-fix limit",
                fixes?.toString(),
                Array.from({ length: 6 }, (_, i) => ({ value: String(i), label: String(i) })),
                (v) => update({ maxAutoReviewFixes: v === "" ? undefined : Number(v) }),
                errors.fixes,
              )}
              {fields.map(([key, en, cn]) => (
                <Field
                  {...fieldProps}
                  key={key}
                  multiline
                  label={zh ? cn : en}
                  value={d.brief?.[key] ?? ""}
                  onChange={(v) => update({ brief: { ...d.brief, [key]: v } })}
                />
              ))}
            </>
          )}
        </div>
      </div>
      <div className="mrs-footer">
        <span role="status">
          {status === "failed"
            ? zh
              ? "派发失败，草稿已保留。"
              : "Dispatch failed. Draft saved."
            : status === "sent"
              ? zh
                ? "已提交"
                : "Submitted"
              : status === "waiting"
                ? zh
                  ? "等待确认…"
                  : "Awaiting confirmation…"
                : null}
        </span>
        <button className="mrs-submit" disabled={disabled || !onSubmit} type="submit">
          {status === "sending"
            ? zh
              ? "派发中…"
              : "Dispatching…"
            : status === "failed"
              ? zh
                ? "重试"
                : "Retry"
              : zh
                ? "派发任务"
                : "Dispatch task"}
        </button>
      </div>
    </form>
  );
}
const css = `
.mrs{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;width:100%;margin:auto;max-width:510px;padding:18px;container-type:inline-size;box-sizing:border-box;background:var(--mui-panel);color:var(--mui-text);font:13px/20px var(--mui-font);box-shadow:var(--mui-shadow-card);border-radius:var(--mui-radius);text-align:left;-webkit-font-smoothing:antialiased}
.mrs *{box-sizing:border-box}
.mrs .mmp-standalone{padding:0;box-shadow:none;background:transparent}
.mrs .mmp-standalone .mmp__effort{padding:0}
.mrs-grid{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}
.mrs-note,.mrs-footer{font-size:12px;line-height:16px;color:var(--mui-muted)}
.mrs [role=alert]{color:var(--mui-red);font-size:12px}
.mrs .mrs-project,.mrs .mrs-more,.mrs .mrs-submit{display:flex;gap:6px;align-items:center;max-width:100%;background:none;border:none;cursor:pointer;font:inherit;font-weight:var(--mui-weight-medium);color:var(--mui-muted);padding:0;transition:color 140ms ease,opacity 140ms ease}
.mrs .mrs-project{margin-top:-8px;font-size:12px}
.mrs-project svg{flex:none}
.mrs-project span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mrs .mrs-more{justify-self:start}
.mrs-more svg{transition:transform 200ms var(--mui-ease-out)}
.mrs-more[aria-expanded=true] svg{transform:rotate(90deg)}
.mrs-more+div:not([hidden]){animation:mrs-in 200ms var(--mui-ease-out)}
.mrs .mrs-more:hover,.mrs .mrs-project:hover{color:var(--mui-text)}
.mrs-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--mui-line);padding-top:14px}
.mrs .mrs-submit{font-size:13px;line-height:20px;background:var(--mui-primary);color:var(--mui-primary-text);padding:6px 13px;border-radius:8px;flex:none}
.mrs .mrs-submit:hover{opacity:.85}
.mrs .mrs-project[aria-disabled=true],.mrs .mrs-submit:disabled{cursor:default}
.mrs .mrs-submit:disabled{opacity:.5}
.mrs :is(.mrs-project,.mrs-more,.mrs-submit):focus-visible{outline:2px solid var(--mui-focus);outline-offset:3px}
@keyframes mrs-in{from{opacity:0;transform:translateY(-4px)}}
@container(max-width:360px){.mrs-grid{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.mrs .mrs-more svg,.mrs .mrs-more+div,.mrs .mrs-more,.mrs .mrs-project,.mrs .mrs-submit{animation:none;transition:none}}
`;
