"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ComponentStyles, receipt as settled } from "./shared";
import { ResultSurface, ReviewHeading, ApproveAction, AcceptanceReceipt } from "./result-review.js";

export type TicketAcceptanceTarget = { verificationId: string | null; commit?: string };
export type TicketResultReport = {
  assignmentId: string;
  outcome: "ready" | "failed" | "cancelled" | "interrupted";
  resultKind: "final" | "partial" | "none";
  stepsUsed: number;
  activeMs: number;
  toolCalls: number;
};
export type TicketResultPanelProps = {
  ticket?: {
    id: string;
    title?: string;
    status: "open" | "ready" | "accepted" | "cancelled";
    lifecycle?: { endedOutcome?: string };
  };
  report?: TicketResultReport;
  /** Brief explanation of the result. The timeline owns the full report. */
  reason?: string;
  requiresAcceptance?: boolean;
  acceptanceTarget?: TicketAcceptanceTarget;
  /** Pass the exact accepted version when rehydrating a versioned result. */
  acceptedTarget?: TicketAcceptanceTarget;
  readyStatus?: { label: string };
  waitStatus?: { label: string };
  disabled?: boolean;
  locale?: "zh" | "en";
  /** Return true or a promise to confirm. Without an answer the panel waits for the ticket to change. */
  onAccept?: (ticketId: string, target: TicketAcceptanceTarget, signal: AbortSignal) => unknown;
  onChanged?: () => void;
};

function duration(ms: number, zh: boolean) {
  const sec = Number.isFinite(ms) ? Math.max(0, Math.round(ms / 1000)) : 0;
  const minutes = Math.floor(sec / 60);
  if (!minutes) return sec + (zh ? " 秒" : "s");
  const hours = Math.floor(minutes / 60);
  const rest = hours ? minutes % 60 : sec % 60;
  return (
    (hours ? hours + (zh ? " 小时" : "h") : minutes + (zh ? " 分" : "m")) +
    (rest ? " " + rest + (hours ? (zh ? " 分" : "m") : zh ? " 秒" : "s") : "")
  );
}

export function TicketResultPanel(props: TicketResultPanelProps) {
  const { ticket, report, acceptanceTarget: target, locale } = props;
  const zh = locale === "zh";
  // A ticket can be verified again without changing its id.
  const identity = JSON.stringify([
    ticket?.id,
    report?.assignmentId,
    target !== undefined,
    target?.verificationId,
    target?.commit,
  ]);
  return (
    <ResultSurface>
      <ComponentStyles name="ticket-result-facts" css={css} />
      {ticket ? (
        <Result key={identity} {...props} ticket={ticket} />
      ) : (
        <p className="mtr-empty" role="status">
          {zh ? "暂无可展示的成果。" : "No results yet."}
        </p>
      )}
    </ResultSurface>
  );
}

function Result({
  ticket,
  report,
  acceptanceTarget: target,
  acceptedTarget,
  requiresAcceptance,
  disabled,
  readyStatus,
  waitStatus,
  reason,
  locale,
  onAccept,
  onChanged,
}: TicketResultPanelProps & { ticket: NonNullable<TicketResultPanelProps["ticket"]> }) {
  const zh = locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const [state, setState] = useState<"idle" | "sending" | "waiting" | "confirmed" | "conflict" | "failed">("idle");
  const active = useRef<AbortController | null>(null);
  const receipt = useRef<HTMLDivElement>(null);
  const dropped = ticket.lifecycle?.endedOutcome === "dropped";
  const cancelled = dropped || ticket.status === "cancelled" || report?.outcome === "cancelled";
  const invalid = cancelled || report?.outcome === "failed" || report?.outcome === "interrupted";
  const version = target?.verificationId;
  const current = target && (version === null || (!!version?.trim() && version.length <= 200));
  const accepted =
    !invalid &&
    (state === "confirmed" ||
      (ticket.status === "accepted" &&
        (version == null ||
          (!!current &&
            acceptedTarget?.verificationId === version &&
            acceptedTarget?.commit === target?.commit))));
  const ready =
    !invalid && !accepted && !waitStatus && (ticket.status === "ready" || ticket.status === "accepted");
  const pending = state === "sending";
  const canAccept = requiresAcceptance && current && ready;
  useLayoutEffect(() => {
    if (!canAccept && active.current) {
      active.current.abort();
      active.current = null;
      setState("idle");
    }
  }, [canAccept]);
  useLayoutEffect(() => () => active.current?.abort(), []);
  useLayoutEffect(() => {
    if (state === "confirmed") receipt.current?.focus();
  }, [state]);

  async function accept() {
    if (!canAccept || !target || !onAccept || disabled || active.current || state === "waiting" || state === "conflict") return;
    const controller = new AbortController();
    active.current = controller;
    setState("sending");
    let outcome: "failed" | "waiting" | "confirmed" | "conflict";
    try {
      const answer = onAccept(
        ticket.id,
        version === null ? { verificationId: null } : { ...target },
        controller.signal,
      );
      outcome = (await settled(answer)) ? "confirmed" : "waiting";
    } catch (error) {
      outcome = (error as { status?: number } | null)?.status === 409 ? "conflict" : "failed";
    }
    if (controller.signal.aborted) return;
    active.current = null;
    setState(outcome);
    if (outcome === "confirmed" || outcome === "conflict") onChanged?.();
  }
  const status = dropped
    ? t("Dropped", "已丢弃")
    : cancelled
      ? t("Cancelled", "已取消")
      : report?.outcome === "failed"
        ? t("Failed", "执行失败")
        : report?.outcome === "interrupted"
          ? t("Interrupted", "已中断")
          : accepted
            ? t("Accepted", "已验收")
            : (waitStatus?.label ??
              (ready ? (readyStatus?.label ?? t("Ready", "已就绪")) : t("In progress", "执行中")));
  const kind =
    report &&
    {
      final: t("Final result", "最终成果"),
      partial: t("Partial result", "部分成果"),
      none: t("No output", "无产出"),
    }[report.resultKind];
  const notice = cancelled
    ? t(
        "Execution history is retained. This result can no longer be accepted.",
        "历史记录已保留，此成果不能再验收。",
      )
    : report?.outcome === "failed"
      ? t("Completed steps are saved. Add feedback before retrying.", "已保留完成的步骤，可补充反馈后重试。")
      : report?.outcome === "interrupted"
        ? t(
            "Check whether the interrupted tool ran before retrying.",
            "重试前请先核对中断时的工具是否已执行。",
          )
        : !report
          ? t(
              ready ? "The result is ready. Refresh to load the report." : "No report yet.",
              ready ? "成果已就绪，请刷新获取报告。" : "尚未生成报告。",
            )
          : !ready && !accepted
            ? t("Waiting for the ticket status to update.", "报告已就绪，等待任务状态更新。")
            : undefined;
  const label = version
    ? t("Verification ", "核验 ") +
      version.slice(-8) +
      (target?.commit ? " · " + target.commit.slice(0, 8) : "")
    : undefined;
  return (
    <>
      <div className="mtr-body">
        <div className="mtr-meta">
          <span>{kind ?? t("Result", "成果")}</span>
          <span data-error={report?.outcome === "failed" || undefined}>{status}</span>
        </div>
        <ReviewHeading
          title={ticket.title || t("Task result", "任务成果")}
          reason={reason}
          label={t("Why", "说明")}
        />
        {report && (
          <dl className="mtr-facts">
            <div>
              <dt>{t("Steps", "使用步数")}</dt>
              <dd>{report.stepsUsed}</dd>
            </div>
            <div>
              <dt>{t("Duration", "执行耗时")}</dt>
              <dd>{duration(report.activeMs, zh)}</dd>
            </div>
            <div>
              <dt>{t("Tool calls", "工具调用")}</dt>
              <dd>{report.toolCalls}</dd>
            </div>
          </dl>
        )}
        {notice && <p role="status">{notice}</p>}
        {ready && requiresAcceptance && !current && (
          <p role="status">
            {t("Refresh to identify the result to accept.", "请刷新后核对待验收的成果版本。")}
          </p>
        )}
        {ready && state === "conflict" && (
          <p role="alert">
            {t(
              "This result changed. Review the latest version before accepting.",
              "成果版本已变化，请刷新并核对最新版本。",
            )}
          </p>
        )}
        {ready && state === "failed" && (
          <p role="alert">{t("Acceptance failed. Try again.", "提交验收失败，请重试。")}</p>
        )}
      </div>
      {(canAccept || accepted || label) && (
        <div className="mtr-actions">
          {label && (
            <span className="mtr-version" title={version + " " + (target?.commit ?? "")}>
              {label}
            </span>
          )}
          {canAccept && (
            <ApproveAction
              onApprove={() => void accept()}
              busy={pending}
              disabled={disabled || !onAccept || state === "waiting" || state === "conflict"}
              label={pending ? t("Submitting…", "正在提交…") : state === "waiting" ? t("Awaiting confirmation…", "等待确认…") : t("Accept result", "验收成果")}
            />
          )}
          {accepted && (
            <div ref={receipt} tabIndex={-1} role="status">
              <AcceptanceReceipt label={t("Result accepted", "成果已接受")} />
            </div>
          )}
        </div>
      )}
    </>
  );
}

const css = `
.mtr-body{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:22px 24px 24px;overflow-wrap:anywhere}
.mtr-empty{padding:20px!important}
.mtr-meta,.mtr-actions{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}
.mtr-meta,.mtr-version,.mtr-facts dt{font-size:12px;line-height:16px}
.mtr-meta>span:last-child{color:var(--mui-text);font-weight:var(--mui-weight-medium)}
.mtr [role=alert],.mtr-meta>span[data-error]:last-child{color:var(--mui-red)}
.mtr-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mtr-facts dd{color:var(--mui-strong);font-variant-numeric:tabular-nums;font-size:15px;line-height:24px;font-weight:var(--mui-weight-medium);padding-top:4px}
.mtr-actions{padding:12px 16px;border-top:.5px solid var(--mui-line);min-height:52px}
.mtr-actions>[role=status]{margin-left:auto}
.mtr-version{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
@container mtr (max-width:639px){.mtr-body{gap:14px;padding:16px 14px 18px}.mtr-actions{padding:10px 12px 12px}}
@container mtr (max-width:420px){.mtr-actions .mtr__btns{flex-basis:100%}.mtr-facts{gap:8px}}
`;
