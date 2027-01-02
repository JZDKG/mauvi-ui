"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ComponentStyles, receipt } from "./shared";
import {
  choices,
  formatFeedback,
  feedbackRoute,
  feedbackTarget,
  hasLocation,
  routeKey,
  severityNames,
  snapshotKey,
  targetKey,
  type EvidenceSnapshot,
  type EvidenceRequest,
  type EvidenceFinding,
} from "./evidence-model.js";
import { Proposal, ReviewActions, type ReviewDecision } from "./evidence-review.js";
import { evidenceStyle } from "./evidence-style";

export type {
  EvidenceSnapshot,
  EvidenceFile,
  EvidenceOption,
  EvidenceRequest,
  EvidenceFinding,
} from "./evidence-model.js";
export type { ReviewDecision } from "./evidence-review.js";

export interface EvidenceFeedbackProps {
  title: string;
  description?: string;
  snapshot: EvidenceSnapshot;
  locale?: "zh" | "en";
  onSubmit?: (request: EvidenceRequest, signal: AbortSignal) => boolean | void | Promise<boolean | void>;
  /** Optional proposal actions. A decision never sends a rework request. */
  onDecision?: (decision: ReviewDecision, signal: AbortSignal) => boolean | void | Promise<boolean | void>;
  /** Called on a conflict. Publish refreshed receipts via snapshot. */
  onRefresh?: () => void;
}

export function EvidenceFeedback(props: EvidenceFeedbackProps) {
  return <Session key={routeKey(props.snapshot.route)} {...props} />;
}

type Draft = { source: EvidenceSnapshot; target: string; executor: string; notes: EvidenceFinding[] };
function Session({
  title,
  description,
  snapshot,
  locale,
  onSubmit,
  onDecision,
  onRefresh,
}: EvidenceFeedbackProps) {
  const zh = locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const [draft, setDraft] = useState<Draft>();
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState<EvidenceSnapshot>();
  const [waiting, setWaiting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(false);
  const [sent, setSent] = useState<string>();
  const previous = useRef<{ signature: string; request: EvidenceRequest } | undefined>(undefined);
  const active = useRef<AbortController | undefined>(undefined);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const nextFocus = useRef<string | undefined>(undefined);
  const lastEditor = useRef<string | undefined>(undefined);
  const ranges = useRef(new Map<string, [number, number]>());
  useLayoutEffect(() => () => active.current?.abort(), []);
  useLayoutEffect(() => {
    if (sent) root.current?.querySelector<HTMLElement>("[role=status]")?.focus();
    if (!nextFocus.current) return;
    const area = Array.from(root.current?.querySelectorAll("textarea") ?? []).find(
      (el) => el.dataset.note === nextFocus.current,
    );
    if (area) {
      area.focus({ preventScroll: true });
      const range = ranges.current.get(nextFocus.current);
      if (range) area.setSelectionRange(...range);
      area.scrollIntoView({ block: "nearest" });
    }
    nextFocus.current = undefined;
  }, [draft, checking, sent]);
  const source = draft?.source ?? snapshot;
  const current = choices(snapshot);
  const available = choices(source);
  const matching = current.find((o) => targetKey(o.target) === draft?.target);
  const stale =
    !!draft &&
    (!!conflict ||
      snapshotKey(source) !== snapshotKey(snapshot) ||
      !matching ||
      draft.notes.some((n) => !hasLocation(snapshot, n)));
  const reviewing = checking || stale;
  const displayed = checking ? snapshot : source;
  const options = checking ? current : available;
  const selected = options.find((o) => targetKey(o.target) === draft?.target);
  const notes = draft?.notes ?? [];
  const plain = notes.length === 1 && !notes[0].file;
  const text = notes.length ? formatFeedback(notes, plain) : "";
  const validExecutor = snapshot.executors.some((e) => e.id === draft?.executor && e.enabled && e.available);
  const versionKey = snapshotKey(snapshot);
  const blocked = !!draft && (!matching || !validExecutor || notes.some((n) => !hasLocation(snapshot, n)));
  // Late receipts must never acknowledge the next revision or erase its draft.
  useLayoutEffect(() => {
    if (active.current) {
      active.current.abort();
      active.current = undefined;
      setBusy(false);
    }
    previous.current = undefined;
    setWaiting(false);
    setError(false);
  }, [versionKey, blocked]);
  const canSend =
    !!onSubmit &&
    !!draft &&
    !busy &&
    !reviewing &&
    validExecutor &&
    !!matching &&
    text.length <= 2000 &&
    notes.length > 0 &&
    notes.every(
      (n) =>
        n.body.trim() &&
        n.body.length <= 2000 &&
        !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(n.body),
    );
  function update(change: Partial<Draft>) {
    if (active.current || !draft) return;
    setDraft({ ...draft, ...change });
    setWaiting(false);
    setError(false);
  }
  function add(file?: string, line?: number) {
    if (
      active.current ||
      reviewing ||
      !current.length ||
      notes.length >= 50 ||
      !hasLocation(snapshot, { file, line })
    )
      return;
    const id = crypto.randomUUID();
    const note: EvidenceFinding = {
      id,
      ...(file ? { file } : {}),
      ...(line ? { line } : {}),
      severity: "suggestion",
      body: "",
      author: { kind: "human", id: "local" },
      versionContentId: snapshot.version.contentId,
    };
    nextFocus.current = id;
    setWaiting(false);
    setError(false);
    setDraft({
      ...(draft ?? { source: snapshot, target: targetKey(current[0].target), executor: snapshot.executorId }),
      notes: [...notes, note],
    });
  }
  function close() {
    if (active.current) return;
    setDraft(undefined);
    setWaiting(false);
    setChecking(false);
    setConflict(undefined);
    setError(false);
    previous.current = undefined;
    ranges.current.clear();
    requestAnimationFrame(() => {
      const node = trigger.current;
      if (node && !node.disabled) node.focus();
      else root.current?.focus();
    });
  }
  function beginCheck() {
    if (!draft || snapshot === conflict) return;
    setChecking(true);
    setError(false);
    update({ target: matching ? draft.target : current.length ? targetKey(current[0].target) : "" });
  }
  function confirm() {
    if (!draft || !matching || !checking || !notes.every((n) => hasLocation(snapshot, n))) return;
    previous.current = undefined;
    nextFocus.current = notes.find((n) => n.id === lastEditor.current)?.id ?? notes.at(-1)?.id;
    update({
      source: snapshot,
      notes: notes.map((n) => ({ ...n, versionContentId: snapshot.version.contentId })),
    });
    setChecking(false);
    setConflict(undefined);
  }
  async function send(decision?: ReviewDecision) {
    if (active.current || sent || (decision && !onDecision) || (!decision && !canSend)) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError(false);
    const key = versionKey;
    try {
      let confirmed = false;
      setWaiting(false);
      if (decision) confirmed = await receipt(onDecision!(decision, controller.signal));
      else if (draft && matching && onSubmit) {
        const payload = {
          route: feedbackRoute(snapshot.route),
          body: {
            executorId: draft.executor,
            ...(draft.executor === snapshot.executorId && snapshot.model ? { model: snapshot.model } : {}),
            feedback: text,
            feedbackTarget: feedbackTarget(matching.target),
            ...(plain ? {} : { findings: notes, versionContentId: snapshot.version.contentId }),
          },
        };
        const signature = JSON.stringify(payload);
        if (previous.current?.signature !== signature)
          previous.current = {
            signature,
            request: structuredClone({ ...payload, body: { ...payload.body, requestId: crypto.randomUUID() } }),
          };
        confirmed = await receipt(onSubmit(structuredClone(previous.current.request), controller.signal));
      }
      if (controller.signal.aborted) return;
      if (!confirmed) {
        setWaiting(true);
        return;
      }
      setSent(key);
      setDraft(undefined);
      previous.current = undefined;
      ranges.current.clear();
    } catch (e) {
      if (controller.signal.aborted) return;
      if (!decision && (e as { status?: number } | null)?.status === 409) {
        previous.current = undefined;
        setConflict(snapshot);
        try {
          await onRefresh?.();
        } catch {
          if (!controller.signal.aborted) setError(true);
        }
      } else setError(true);
    } finally {
      if (!controller.signal.aborted) {
        active.current = undefined;
        setBusy(false);
      }
    }
  }
  const canAdd = onSubmit && current.length > 0 && !reviewing && !busy && !sent && notes.length < 50;
  const sameReceipt = sent === versionKey;
  useLayoutEffect(() => {
    if (sent && !sameReceipt) setSent(undefined);
  }, [sent, sameReceipt]);
  const problem = notes.some((n) => !hasLocation(snapshot, n));
  return (
    <section ref={root} className="mef mui-anim" aria-busy={busy} aria-label={title} tabIndex={-1}>
      <ComponentStyles name="EvidenceFeedback" css={evidenceStyle} />
      <div className="mef-detail">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
        {!!displayed.files?.length && (
          <Proposal files={displayed.files} zh={zh} add={canAdd ? add : undefined} />
        )}
      </div>
      {sameReceipt ? (
        <p role="status" tabIndex={-1}>
          {t("Submitted", "已提交")}
        </p>
      ) : draft ? (
        <div
          className="mef-form"
          aria-busy={busy}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void send();
            }
          }}
        >
          <div className="mef-tools">
            <span>
              {displayed.version.label} · {selected?.subject ?? t("No matching evidence", "无匹配证据")}
            </span>
            {canAdd && (
              <button className="mef-btn" type="button" onClick={() => add()}>
                {t("Add note", "添加批注")}
              </button>
            )}
          </div>
          {reviewing && (
            <div className="mef-notice" role="status">
              <span>
                {checking
                  ? t("Check the latest target, files and lines.", "请核对最新证据、文件和行号。")
                  : t("Evidence changed. Your notes are saved.", "证据已变化，修改意见已保留。")}
              </span>
              {!current.length ? (
                <span>{t("No eligible evidence", "暂无可用证据")}</span>
              ) : checking ? (
                <button
                  type="button"
                  className="mef-btn"
                  disabled={busy || problem || !matching}
                  onClick={confirm}
                >
                  {t("Confirm target", "已核对，沿用批注")}
                </button>
              ) : (
                <button
                  type="button"
                  className="mef-btn"
                  disabled={busy || snapshot === conflict}
                  onClick={beginCheck}
                >
                  {t("Review latest", "重新核对")}
                </button>
              )}
            </div>
          )}
          <div className="mef-fields">
            <label>
              {t("Evidence", "关联证据")}
              <select
                value={selected ? draft.target : ""}
                disabled={busy || (stale && !checking)}
                onChange={(e) => update({ target: e.target.value })}
              >
                {!selected && <option value="">{t("Choose evidence", "选择证据")}</option>}
                {options.map((o) => (
                  <option key={targetKey(o.target)} value={targetKey(o.target)}>
                    {o.subject}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Executor", "执行器")}
              <select
                value={draft.executor}
                disabled={busy}
                onChange={(e) => update({ executor: e.target.value })}
              >
                {!snapshot.executors.some((e) => e.id === draft.executor) && (
                  <option value={draft.executor} disabled>
                    {draft.executor || "—"}
                  </option>
                )}
                {snapshot.executors.map((e) => (
                  <option value={e.id} key={e.id} disabled={!e.enabled || !e.available}>
                    {e.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {selected?.note && <p>{selected.note}</p>}
          {notes.map((note, i) => {
            const scope = (note.file ?? t("General feedback", "整体意见")) + (note.line ? ":" + note.line : "");
            const edit = (patch: Partial<EvidenceFinding>) =>
              update({ notes: notes.map((n) => (n === note ? { ...note, ...patch } : n)) });
            return (
              <div key={note.id} className="mef-note">
                <div className="mef-tools">
                  <span>
                    {i + 1}. {scope}
                  </span>
                  {!plain && (
                    <select
                      aria-label={t("Severity ", "批注类型 ") + (i + 1)}
                      value={note.severity}
                      disabled={busy}
                      onChange={(e) => edit({ severity: e.target.value as EvidenceFinding["severity"] })}
                    >
                      {Object.entries(severityNames).map(([k, name]) => (
                        <option key={k} value={k}>
                          {zh ? name : { blocking: "Fix", suggestion: "Suggestion", question: "Question" }[k]}
                        </option>
                      ))}
                    </select>
                  )}
                  {notes.length > 1 && (
                    <button
                      type="button"
                      className="mef-cancel"
                      disabled={busy}
                      aria-label={t("Remove note ", "移除批注 ") + (i + 1)}
                      onClick={() => update({ notes: notes.filter((n) => n !== note) })}
                    >
                      {t("Remove", "移除")}
                    </button>
                  )}
                </div>
                {checking && note.file && (
                  <div className="mef-tools">
                    {!hasLocation(snapshot, note) && (
                      <span role="alert">{t("Location no longer exists.", "原位置已失效。")}</span>
                    )}
                    <select
                      aria-label={t("Location ", "位置 ") + (i + 1)}
                      value={hasLocation(snapshot, note) ? JSON.stringify([note.file, note.line]) : ""}
                      onChange={(e) => {
                        const [file, line] = JSON.parse(e.target.value);
                        edit({ file, line: line ?? undefined });
                      }}
                    >
                      <option value="" disabled>
                        {t("Choose a location", "重新选择位置")}
                      </option>
                      {snapshot.files?.map((f) => (
                        <optgroup key={f.path} label={f.path}>
                          <option value={JSON.stringify([f.path, null])}>{f.path}</option>
                          {f.lines
                            .filter((l) => l.type !== "del" && l.newNo)
                            .map((l) => (
                              <option key={l.newNo} value={JSON.stringify([f.path, l.newNo])}>
                                {f.path}:{l.newNo}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                )}
                <textarea
                  data-note={note.id}
                  rows={2}
                  aria-label={t("Note ", "批注 ") + (i + 1) + " · " + scope}
                  placeholder={t("Describe the change…", "说明需要修改的内容…")}
                  readOnly={busy}
                  value={note.body}
                  onFocus={() => { lastEditor.current = note.id; }}
                  onSelect={(e) => {
                    const el = e.currentTarget;
                    ranges.current.set(note.id, [el.selectionStart, el.selectionEnd]);
                  }}
                  onChange={(e) => edit({ body: e.target.value })}
                />
              </div>
            );
          })}
          {!validExecutor && <p role="alert">{t("Select an available executor.", "请选择可用执行器。")}</p>}
          {notes.length >= 50 && <p role="status">{t("Limit of 50 notes reached.", "单次最多 50 条批注。")}</p>}
          <div className="mef-tools">
            <span role={text.length > 2000 ? "alert" : undefined}>{text.length} / 2000</span>
            <button type="button" className="mef-cancel" disabled={busy} onClick={close}>
              {t("Discard", "放弃批注")}
            </button>
            <button
              type="button"
              className="mef-btn"
              data-primary=""
              disabled={!canSend}
              onClick={() => void send()}
            >
              {busy ? t("Sending…", "提交中…") : t("Request rework", "确认返工")}
            </button>
          </div>
        </div>
      ) : (
        <>
          {onDecision && <ReviewActions decide={(d) => void send(d)} zh={zh} busy={busy} />}
          {onSubmit && (
            <div className="mef-actions">
              <span>{snapshot.version.label}</span>
              <button
                ref={trigger}
                type="button"
                className="mef-btn"
                data-primary=""
                onClick={() => add()}
                disabled={!canAdd}
              >
                {t("Give feedback", "提修改")}
              </button>
              {!current.length && <span>{t("Read only", "仅可查看")}</span>}
            </div>
          )}
        </>
      )}
      {waiting && <p role="status">{t("Waiting for confirmation", "等待确认")}</p>}
      {error && (
        <p role="alert">
          {t("Submission failed. Retry without changing your notes.", "提交失败，意见已保留，可重试。")}
        </p>
      )}
    </section>
  );
}
