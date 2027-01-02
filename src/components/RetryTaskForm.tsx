"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, receipt as settled } from "./shared";
import { Select } from "./research-select.js";
import { Button } from "./retry-button.js";
import { TextArea } from "./retry-area.js";

export type RetryRoute = { threadId: string; ticketId: string } & (
  { kind: "plan_item"; planId: string; itemId: string } | { kind: "independent_ticket"; assignmentId: string }
);
export type RetryTarget = { sourceAssignmentId: string; contentId?: string } & (
  | { kind: "artifact"; recordId: string; artifactId: string }
  | { kind: "command"; verificationId: string }
  | { kind: "browser_case"; verificationId: string; caseId: string; viewport?: string }
);
export type RetryRequest = {
  route: RetryRoute;
  body: {
    executorId: string;
    feedback?: string;
    model?: string;
    feedbackTarget?: RetryTarget;
    requestId?: string;
  };
};
export type RetryExecutor = {
  id: string;
  label: string;
  enabled: boolean;
  available: boolean;
  reason?: string;
};
export type RetryTaskFormProps = {
  route: RetryRoute;
  title: string;
  detail?: ReactNode;
  initialExecutorId: string;
  initialFeedback?: string;
  executors: readonly RetryExecutor[];
  /** Supply a versioned target to require evidence feedback. */
  evidence?: { target: RetryTarget; summary: ReactNode; model?: string };
  feedbackLabel?: string;
  feedbackRequired?: boolean;
  feedbackRows?: number;
  feedbackLimit?: number;
  executorLabel?: string;
  triggerLabel?: string;
  submitLabel?: string;
  submitAriaLabel?: string;
  id?: string;
  ariaLabelledBy?: string;
  disabled?: boolean;
  locale?: "en" | "zh";
  onDraftChange?: (executorId: string, feedback: string) => void;
  onCancel?: () => void;
  onRefresh?: () => void;
  /** Return true or a promise to confirm. Without an answer the form stays open. */
  onSubmit: (request: RetryRequest, signal: AbortSignal) => unknown;
};

function identity(record: RetryRoute | RetryTarget) {
  return JSON.stringify(record, Object.keys(record).sort());
}

export function RetryTaskForm(props: RetryTaskFormProps) {
  // Route changes invalidate both a pending request and its local draft.
  return <RetryRow key={identity(props.route)} {...props} />;
}

function RetryRow({
  route,
  title,
  detail,
  initialExecutorId,
  initialFeedback = "",
  executors,
  evidence,
  feedbackLabel,
  feedbackRows,
  feedbackLimit,
  feedbackRequired,
  executorLabel,
  triggerLabel,
  submitLabel,
  submitAriaLabel,
  id,
  ariaLabelledBy,
  disabled = false,
  locale,
  onDraftChange,
  onCancel,
  onRefresh,
  onSubmit,
}: RetryTaskFormProps) {
  const zh = locale === "zh";
  const independent = route.kind === "independent_ticket";
  const uid = useId(),
    formId = id ?? uid;
  const receipt = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [executor, setExecutor] = useState(initialExecutorId);
  const [feedback, setFeedback] = useState(initialFeedback);
  const snapshot = () => ({ evidence, source: initialExecutorId });
  const [bound, setBound] = useState(snapshot);
  const previous = useRef<RetryRequest | null>(null);
  const active = useRef<AbortController | null>(null);
  const locked = busy || disabled;
  const text = feedback.trim();
  const required = !!bound.evidence || feedbackRequired;
  const limit = bound.evidence ? Math.min(feedbackLimit ?? 2000, 2000) : feedbackLimit;
  const over = limit != null && text.length > limit;
  const target = bound.evidence?.target;
  const changed =
    !!target !== !!evidence ||
    (target &&
      evidence &&
      (identity(target) !== identity(evidence.target) ||
        bound.source !== initialExecutorId ||
        bound.evidence?.model !== evidence.model));
  const replay = !!previous.current && !conflict;
  const stale = !!changed || conflict;
  const names: Record<string, string> = {
    builtin: zh ? "内置模型" : "Built-in model",
    codex: "Codex CLI",
    "claude-code": "Claude Code",
    agy: "AGY CLI",
  };
  const options = executors.map(({ id, label, enabled, available, reason }) => ({
    value: id,
    label: label || names[id] || id,
    disabled: !enabled || !available,
    description: !enabled
      ? zh
        ? "已停用"
        : "Disabled"
      : !available
        ? reason || (zh ? "未安装" : "Not installed")
        : undefined,
  }));
  if (executor && !options.some((o) => o.value === executor)) {
    options.unshift({
      value: executor,
      label: names[executor] || executor,
      disabled: true,
      description: zh ? "当前执行器不可用" : "Executor unavailable",
    });
  }
  const selected = options.find((o) => o.value === executor);
  const valid =
    !!onSubmit &&
    !locked &&
    !!executor.trim() &&
    !!selected &&
    !selected.disabled &&
    !over &&
    (!required || !!text) &&
    (!stale || replay);

  useLayoutEffect(() => () => active.current?.abort(), []);
  useLayoutEffect(() => {
    if (sent) receipt.current?.focus();
    else if (open && !locked) input.current?.focus();
  }, [open, locked, sent]);

  function edit(id: string, value: string) {
    if (id !== executor || value.trim() !== text) previous.current = null;
    setExecutor(id);
    setFeedback(value);
    setWaiting(false);
    setError("");
    onDraftChange?.(id, value);
  }
  function bind() {
    setBound(snapshot());
    setConflict(false);
    setError("");
    previous.current = null;
  }
  function close() {
    if (active.current) return;
    setOpen(false);
    trigger.current?.focus();
    onCancel?.();
  }
  function toggle() {
    if (open) {
      close();
      return;
    }
    if (!previous.current && !conflict && !feedback.trim()) bind();
    setOpen(true);
  }
  async function send() {
    if (!valid || !open || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setWaiting(false);
    setError("");
    try {
      // A lost response can be retried verbatim even after the host refreshes.
      const model = executor === bound.source ? bound.evidence?.model : undefined;
      const request = previous.current ?? {
        route: { ...route },
        body: {
          executorId: executor,
          ...(text ? { feedback: text } : {}),
          ...(target
            ? {
                feedbackTarget: { ...target },
                requestId: crypto.randomUUID(),
                ...(model !== undefined ? { model } : {}),
              }
            : {}),
        },
      };
      if (target) previous.current = request;
      const confirmed = await settled(onSubmit(request, controller.signal));
      if (controller.signal.aborted) return;
      setWaiting(!confirmed);
      if (!confirmed) return;
      previous.current = null;
      setSent(true);
      setOpen(false);
    } catch (reason) {
      if (controller.signal.aborted) return;
      // A synchronous rejection can skip the busy render entirely.
      input.current?.focus();
      if (target && (reason as { status?: number } | null)?.status === 409) {
        previous.current = null;
        setConflict(true);
      } else
        setError(
          (reason instanceof Error && reason.message) ||
            (zh ? "提交失败，已保留输入。" : "Submission failed. Your draft is saved."),
        );
    } finally {
      if (!controller.signal.aborted) {
        active.current = null;
        setBusy(false);
      }
    }
  }
  const confirm =
    submitLabel ?? (target ? (zh ? "提交修改意见" : "Request changes") : zh ? "确认重试" : "Confirm retry");
  return (
    <div className="mrt mui-anim">
      <ComponentStyles name="RetryTaskForm" css={css} />
      <div className="mrt-row">
        <div>
          <div className="mrt-title" id={uid + "-title"}>
            {title}
          </div>
          {!sent && detail && <div className="mrt-detail">{detail}</div>}
        </div>
        <span role="status" ref={receipt} tabIndex={sent ? -1 : undefined}>
          {sent && (zh ? "已提交" : "Submitted")}
        </span>
        {!sent && (
          <Button
            ref={trigger}
            variant="secondary"
            disabled={busy || (!open && disabled)}
            aria-controls={formId}
            aria-expanded={open}
            onClick={toggle}
          >
            {triggerLabel ?? (evidence ? (zh ? "提出修改" : "Give feedback") : zh ? "重试" : "Retry")}
          </Button>
        )}
      </div>
      <div className="mrt-slide" data-open={open} inert={!open} aria-hidden={!open}>
        <div className="mrt-clip">
          <form
            id={formId}
            aria-labelledby={ariaLabelledBy ?? uid + "-title"}
            aria-busy={busy}
            noValidate
            onKeyDown={(e) => {
              if (
                e.key === "Escape" &&
                !e.defaultPrevented &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                e.preventDefault();
                e.stopPropagation();
                close();
              }
            }}
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            {bound.evidence && <div className="mrt-target">{bound.evidence.summary}</div>}
            <Select
              label={
                executorLabel ??
                (independent ? (zh ? "研发执行器" : "Developer") : zh ? "执行器" : "Executor")
              }
              options={options}
              value={executor}
              placeholder={zh ? "选择执行器" : "Choose executor"}
              disabled={locked || !options.length}
              error={
                selected?.description ??
                (!options.length ? (zh ? "暂无可用执行器" : "No executors available") : undefined)
              }
              onChange={(v) => edit(v, feedback)}
            />
            <TextArea
              ref={input}
              zh={zh}
              label={
                feedbackLabel ?? (target ? (zh ? "修改意见" : "Requested changes") : zh ? "反馈" : "Feedback")
              }
              optional={!required}
              required={required}
              softLimit={limit}
              counter
              expandable
              expandedRows={12}
              minRows={feedbackRows ?? (independent ? 2 : 3)}
              error={
                over
                  ? zh
                    ? "超出字数限制，请缩短内容。"
                    : "Shorten your feedback to fit the limit."
                  : undefined
              }
              placeholder={zh ? "下一次尝试需要调整什么？" : "What should change on the next attempt?"}
              onSubmitShortcut={() => void send()}
              value={feedback}
              onChange={(e) => edit(executor, e.currentTarget.value)}
              disabled={locked}
            />
            {error && <div role="alert">{error}</div>}
            {waiting && !error && <div role="status">{zh ? "等待确认…" : "Awaiting confirmation…"}</div>}
            {stale && (
              <div className="mrt-notice" role="alert">
                <span>
                  {replay
                    ? zh
                      ? "证据已更新。可重发原请求，或核对最新版本。"
                      : "Evidence changed. Resend the original request or review the new version."
                    : zh
                      ? "证据已变化，请重新核对后提交。"
                      : "Evidence changed. Review the latest version before submitting."}
                </span>
                {changed && evidence ? (
                  <>
                    <div>{evidence.summary}</div>
                    <Button
                      disabled={locked}
                      variant="secondary"
                      onClick={() => {
                        bind();
                        input.current?.focus();
                      }}
                    >
                      {zh ? "使用最新版本" : "Use latest"}
                    </Button>
                  </>
                ) : (
                  onRefresh && (
                    <Button disabled={locked} variant="secondary" onClick={() => onRefresh()}>
                      {zh ? "刷新证据" : "Refresh evidence"}
                    </Button>
                  )
                )}
              </div>
            )}
            <div className="mrt-footer">
              <Button variant="ghost" disabled={busy} onClick={close}>
                {zh ? "取消" : "Cancel"}
              </Button>
              <Button type="submit" aria-label={submitAriaLabel} loading={busy} disabled={!valid && !busy}>
                {replay && stale ? (zh ? "重发原请求" : "Resend original") : confirm}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const css = `
.mrt{width:100%;font:13px/20px var(--mui-font);color:var(--mui-text);overflow-wrap:anywhere}
.mrt-row,.mrt-footer{display:flex;align-items:center;gap:8px}
.mrt-row>div{min-width:0;flex:1}
.mrt-title{font-weight:var(--mui-weight-medium)}
.mrt-detail,.mrt-target,.mrt [role=status]{color:var(--mui-muted);font-size:12px}
.mrt [role=alert]{color:var(--mui-red);font-size:12px}
.mrt-row>button{flex-shrink:0;max-width:55%}
.mrt-slide{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 300ms var(--mui-ease-out),opacity 160ms var(--mui-ease-out)}
.mrt-slide[data-open=true]{grid-template-rows:1fr;opacity:1}
.mrt-clip{min-width:0;min-height:0;overflow:clip;overflow-clip-margin:5px}
.mrt form{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin:14px 0 0;padding:14px 0 0;border-top:1px solid var(--mui-line)}
.mrt-notice{display:grid;justify-items:start;gap:6px}
.mrt-footer{justify-content:flex-end;flex-wrap:wrap}
@media(prefers-reduced-motion:reduce){.mrt-slide{transition:none}}
`;
