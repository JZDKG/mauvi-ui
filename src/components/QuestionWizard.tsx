// @dependency motion (motion/react)
import {
  useEffect,
  useLayoutEffect,
  type CSSProperties,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ComponentStyles,
  resolveLabels,
  useHydratedReducedMotion,
  usePendingAction,
  muiMotion,
} from "./shared";
import { IconCheck, IconChevronLeft, IconChevronRight, IconX } from "./icons";

export type QuestionWizardVariant = "question" | "plan" | "decision";

export interface WizardOption {
  id: string;
  label: string;
  aside?: string;
  badge?: string;
  description?: string;
}

export interface WizardQuestion {
  id: string;
  title: string;
  kind?: "single" | "multi" | "text";
  stepLabel?: string;
  description?: string;
  options?: WizardOption[];
  /** Show the "in my own words" row. Defaults to true when there are no options. */
  allowFreeText?: boolean;
  required?: boolean;
}

export interface WizardAnswer {
  questionId: string;
  /** Multi-select only. Single-select keeps its original optionId. */
  values?: string[];
  /** Selected option id (mutually exclusive with `text`) */
  optionId?: string;
  /** Free-text answer */
  text?: string;
  skipped?: boolean;
}

export interface QuestionWizardLabels {
  actionFailed?: string;
  variantQuestion?: string;
  variantPlan?: string;
  variantDecision?: string;
  progress?: (current: number, total: number) => string;
  reviewTitle?: string;
  reviewHint?: string;
  stepAria?: (n: number, title: string, state: "done" | "current" | "todo") => string;
  optionsAria?: (title: string) => string;
  optionShortcutHint?: string;
  freeTextPlaceholder?: string;
  freeTextAria?: string;
  back?: string;
  skip?: string;
  next?: string;
  review?: string;
  submit?: string;
  submitting?: string;
  cancel?: string;
  edit?: string;
  skippedValue?: string;
  unansweredValue?: string;
  required?: string;
  doneTitle?: (answered: number, total: number) => string;
  reopen?: string;
  announceStep?: (current: number, total: number, title: string) => string;
  announceSubmitted?: string;
}

export interface QuestionWizardProps {
  questions: WizardQuestion[];
  layout?: "default" | "stepper";
  /** Change for a different request using the same schema. */
  requestId?: string;
  /** A final stepper receipt replaces the edit action after a successful submission. */
  receipt?: ReactNode;
  locale?: "en" | "zh";
  variant?: QuestionWizardVariant;
  /** Heading shown beside the variant badge */
  title?: string;
  onSubmit: (answers: WizardAnswer[]) => unknown;
  onSkip?: (id: string) => void;
  onCancel?: () => void;
  submitting?: boolean;
  labels?: QuestionWizardLabels;
}

const DEFAULT_LABELS: Required<QuestionWizardLabels> = {
  actionFailed: "Could not complete the request. Please try again.",
  variantQuestion: "Question",
  variantPlan: "Plan review",
  variantDecision: "Decision",
  progress: (c, t) => `${c} of ${t}`,
  reviewTitle: "Review your answers",
  reviewHint: "Check everything, then submit. You can jump back to change any answer.",
  stepAria: (n, title, state) =>
    `Step ${n}: ${title}${state === "done" ? " (answered)" : state === "current" ? " (current)" : ""}`,
  optionsAria: (title) => `Options for ${title}`,
  optionShortcutHint: "Press 1–9 to choose",
  freeTextPlaceholder: "Or answer in your own words…",
  freeTextAria: "Answer in your own words",
  back: "Back",
  skip: "Skip",
  next: "Next",
  review: "Review",
  submit: "Submit answers",
  submitting: "Submitting…",
  cancel: "Cancel",
  edit: "Edit",
  skippedValue: "Skipped",
  unansweredValue: "No answer",
  required: "Required",
  doneTitle: (a, t) => `Answered ${a} of ${t} questions`,
  reopen: "Edit answers",
  announceStep: (c, t, title) => `Question ${c} of ${t}: ${title}`,
  announceSubmitted: "Answers submitted",
};

const EASE_OUT = muiMotion.ease.out;

type Draft = { values?: string[]; optionId?: string; text?: string };

function isAnswered(d: Draft | undefined): boolean {
  return !!d && (!!d.values?.length || !!d.optionId || !!d.text?.trim());
}

export function QuestionWizard(props: QuestionWizardProps) {
  // Discard answers and pending submissions when a different form replaces this one.
  const schema = props.questions.map((q) => [
    q.id,
    q.kind,
    q.required,
    q.allowFreeText,
    q.options?.map((o) => o.id),
  ]);
  return <Wizard key={JSON.stringify([props.requestId, props.layout, schema])} {...props} />;
}

function Wizard({
  questions,
  layout,
  receipt,
  locale,
  variant = "question",
  title,
  onSubmit,
  onSkip,
  onCancel,
  submitting: externalBusy = false,
  labels,
}: QuestionWizardProps) {
  const zh = locale === "zh";
  const stepper = layout === "stepper" || questions.some((q) => q.kind === "multi" || q.kind === "text");
  const L = useMemo(
    () => resolveLabels(DEFAULT_LABELS, zh ? { ...wizardZh, ...labels } : labels),
    [labels, zh],
  );
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();
  const total = questions.length;
  const submission = usePendingAction();
  const submitting = externalBusy || submission.busy;
  const reviewIndex = total; // final step

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [maxStep, setMaxStep] = useState(0);
  const [drafts, setDrafts] = useState(() => new Map<string, Draft>());
  const [skipped, setSkipped] = useState(() => new Set<string>());
  const [done, setDone] = useState(false);
  const [announce, setAnnounce] = useState("");
  const focusNext = useRef(false);
  const headingRef = (node: HTMLHeadingElement | null) => {
    if (!node || !focusNext.current) return;
    focusNext.current = false;
    node.focus({ preventScroll: true });
  };

  const q = questions[step];
  const draft = q && drafts.get(q.id);
  const answeredCount = questions.filter((x) => isAnswered(drafts.get(x.id))).length;
  const missing = questions.findIndex(
    (x) => (x.required || (stepper && !skipped.has(x.id))) && !isAnswered(drafts.get(x.id)),
  );
  const canReach = (index: number) => missing === -1 || index <= missing;

  const goTo = (next: number, skipping = false) => {
    const clamped = Math.max(0, Math.min(reviewIndex, next));
    if (submitting || clamped === step || (!skipping && !canReach(clamped))) return;
    focusNext.current = true;
    setAnnounce(
      clamped < total ? L.announceStep(clamped + 1, total, questions[clamped].title) : L.reviewTitle,
    );
    setDir(clamped > step ? 1 : -1);
    setStep(clamped);
    setMaxStep((m) => Math.max(m, clamped));
  };

  const changeDraft = (id: string, value: Draft) => {
    setSkipped((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setDrafts((prev) => new Map(prev).set(id, value));
  };

  const canAdvance = !q || !q.required || isAnswered(draft);

  const handleSkip = () => {
    if (!q || q.required) return;
    setSkipped((prev) => new Set(prev).add(q.id));
    setDrafts((prev) => new Map(prev).set(q.id, {}));
    onSkip?.(q.id);
    goTo(stepper && editing ? reviewIndex : step + 1, true);
  };

  const handleSubmit = () => {
    if (submitting || missing !== -1 || !total) return;
    const answers: WizardAnswer[] = questions.map((x) => {
      const d = drafts.get(x.id);
      if (d?.values?.length) return { questionId: x.id, values: [...d.values] };
      if (d?.optionId) return { questionId: x.id, optionId: d.optionId };
      if (d?.text?.trim()) return { questionId: x.id, text: d.text.trim() };
      return { questionId: x.id, skipped: true };
    });
    void submission.run(
      () => onSubmit(answers),
      () => {
        setDone(true);
        setAnnounce(L.announceSubmitted);
      },
    );
  };

  const answerText = (x: WizardQuestion): { text: string; muted: boolean } => {
    const d = drafts.get(x.id);
    if (d?.values?.length)
      return {
        text: d.values.map((id) => x.options?.find((o) => o.id === id)?.label ?? id).join(zh ? "、" : ", "),
        muted: false,
      };
    if (d?.optionId) {
      const o = x.options?.find((opt) => opt.id === d.optionId);
      return { text: o?.label ?? d.optionId, muted: false };
    }
    if (d?.text?.trim()) return { text: d.text.trim(), muted: false };
    return { text: skipped.has(x.id) ? L.skippedValue : L.unansweredValue, muted: true };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (done || submitting || e.nativeEvent.isComposing) return;
    if (e.key === "Escape" && onCancel) {
      e.stopPropagation();
      onCancel();
      return;
    }
    const target = e.target as HTMLElement;
    const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
    if (q && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && /^[1-9]$/.test(e.key)) {
      const opt = q.options?.[Number(e.key) - 1];
      if (opt) {
        e.preventDefault();
        changeDraft(q.id, { optionId: opt.id });
        e.currentTarget.querySelectorAll<HTMLButtonElement>(".mui-qw-opt")[Number(e.key) - 1]?.focus();
      } else if (Number(e.key) === (q.options?.length ?? 0) + 1) {
        e.currentTarget.querySelector<HTMLInputElement>(".mui-qw-input")?.focus();
      }
    }
  };

  const variantLabel =
    variant === "plan" ? L.variantPlan : variant === "decision" ? L.variantDecision : L.variantQuestion;

  const [invalidStep, setInvalidStep] = useState<number>();
  const [attempt, setAttempt] = useState(0);
  const [folded, setFolded] = useState(false);
  const [editing, setEditing] = useState(false);
  if (stepper) {
    if (!total) return null;
    const index = done ? reviewIndex : step;
    const review = !q || done;
    const invalid = !review && !isAnswered(draft) && !skipped.has(q.id);
    const error =
      invalid && invalidStep === step
        ? q.required
          ? L.required
          : zh
            ? "请回答或跳过本题"
            : "Answer or skip this question"
        : undefined;
    const select = (id: string) => {
      if (submitting || !q) return;
      if (q.kind === "multi") {
        const values = draft?.values ?? [];
        changeDraft(q.id, { values: values.includes(id) ? values.filter((v) => v !== id) : [...values, id] });
      } else changeDraft(q.id, { optionId: id });
    };
    const move = (target: number) => {
      setInvalidStep(undefined);
      setEditing(false);
      goTo(target);
    };
    const advance = () => {
      if (submitting || done) return;
      if (invalid) {
        setInvalidStep(step);
        setAttempt((t) => t + 1);
        return;
      }
      if (review) {
        if (missing >= 0) move(missing);
        else handleSubmit();
      } else move(editing ? reviewIndex : step + 1);
    };
    const prompt = done ? L.doneTitle(answeredCount, total) : review ? L.reviewTitle : q.title;
    const opts = q?.kind === "text" ? [] : (q?.options ?? []);
    const enabledText = !!q && (!opts.length || !!q.allowFreeText);
    return (
      <div
        className="mq-agent"
        aria-label={title ?? variantLabel}
        role="group"
        onKeyDown={(e) => {
          if (done || submitting || e.nativeEvent.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
          if (e.key === "Escape" && onCancel) {
            e.stopPropagation();
            onCancel();
            return;
          }
          if (
            !review &&
            !folded &&
            /^[1-9]$/.test(e.key) &&
            !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
          ) {
            const i = Number(e.key) - 1;
            if (opts[i]) {
              e.preventDefault();
              select(opts[i].id);
              e.currentTarget
                .querySelectorAll<HTMLButtonElement>("[data-pane=current] .mq-choice")
                [i]?.focus();
            } else if (enabledText && i === opts.length)
              e.currentTarget.querySelector<HTMLInputElement>("[data-pane=current] input")?.focus();
          }
        }}
      >
        {(title || onCancel) && (
          <div className="mq-toggle">
            <button
              type="button"
              aria-controls={uid}
              aria-expanded={!folded}
              onClick={() => setFolded((v) => !v)}
            >
              <IconChevronRight size={14} />
              {title ?? variantLabel}
            </button>
            {onCancel && !done && !folded && (
              <button type="button" disabled={submitting} onClick={onCancel}>
                {L.cancel}
              </button>
            )}
          </div>
        )}
        <div hidden={folded} id={uid}>
          <QuestionStepper
            steps={[
              ...questions.map((x, i) => x.stepLabel || (zh ? `问题 ${i + 1}` : `Question ${i + 1}`)),
              zh ? "复核" : "Review",
            ]}
            index={index}
            zh={zh}
            heading={prompt}
            description={done ? receipt : review ? L.reviewHint : q.description}
            primary={
              submitting
                ? L.submitting
                : review
                  ? L.submit
                  : editing || step === total - 1
                    ? L.review
                    : L.next
            }
            back={L.back}
            complete={done}
            busy={submitting}
            invalid={invalid}
            onMove={move}
            onAdvance={advance}
            notice={error}
            error={review && !done && submission.failed ? L.actionFailed : undefined}
            extra={
              !review && !q.required ? (
                <button
                  type="button"
                  className="mq-edit"
                  disabled={submitting}
                  onClick={() => {
                    setInvalidStep(undefined);
                    setEditing(false);
                    handleSkip();
                  }}
                >
                  {L.skip}
                </button>
              ) : undefined
            }
          >
            {done ? (
              receipt == null && (
                <button type="button" className="mq-btn mq-btn-secondary" onClick={() => setDone(false)}>
                  {L.reopen}
                </button>
              )
            ) : review ? (
              <WizardReview
                edit={L.edit}
                busy={submitting}
                onEdit={(i) => {
                  move(i);
                  setEditing(true);
                }}
                rows={questions.map((x) => ({ label: x.stepLabel || x.title, answer: answerText(x).text }))}
              />
            ) : (
              <>
                {!!opts.length && (
                  <WizardOptions
                    label={L.optionsAria(q.title)}
                    options={opts}
                    multiple={q.kind === "multi"}
                    selected={draft?.values ?? (draft?.optionId ? [draft.optionId] : [])}
                    onSelect={select}
                    disabled={submitting}
                  />
                )}
                {enabledText ? (
                  <WizardField label={L.freeTextAria} error={error} attempt={attempt}>
                    {(attrs) => (
                      <div className="mq-input" data-invalid={!!error || undefined}>
                        <input
                          {...attrs}
                          disabled={submitting}
                          maxLength={1000}
                          autoComplete="off"
                          placeholder={L.freeTextPlaceholder}
                          value={draft?.text ?? ""}
                          onChange={(e) => changeDraft(q.id, { text: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault();
                          }}
                        />
                      </div>
                    )}
                  </WizardField>
                ) : (
                  error && (
                    <p className="mq-msg" role="alert">
                      {error}
                    </p>
                  )
                )}
                {skipped.has(q.id) && <p className="mq-hint">{L.skippedValue}</p>}
              </>
            )}
          </QuestionStepper>
        </div>
      </div>
    );
  }

  const slide = reduceMotion ? 0 : 28;

  const renderQuestion = (x: WizardQuestion) => {
    const d = drafts.get(x.id);
    const opts = x.options ?? [];
    const freeText = x.allowFreeText ?? opts.length === 0;
    const freeNumber = opts.length + 1;
    const textId = `${uid}-free-${x.id}`;
    return (
      <>
        <h3 className="mui-qw-q" ref={headingRef} tabIndex={-1} id={`${uid}-q-${x.id}`}>
          {x.title}
          {x.required && <span className="mui-qw-req">{L.required}</span>}
        </h3>
        {x.description && <p className="mui-qw-desc">{x.description}</p>}
        {opts.length > 0 && (
          <div className="mui-qw-opts" role="radiogroup" aria-label={L.optionsAria(x.title)}>
            {opts.map((o, i) => {
              const on = d?.optionId === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`mui-qw-opt${on ? " on" : ""}`}
                  tabIndex={on || (!d?.optionId && i === 0) ? 0 : -1}
                  onClick={() => changeDraft(x.id, { optionId: o.id })}
                  onKeyDown={(e) => {
                    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                    e.preventDefault();
                    const delta = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
                    const next = (i + delta + opts.length) % opts.length;
                    changeDraft(x.id, { optionId: opts[next].id });
                    e.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
                  }}
                >
                  <span className="mui-qw-num" aria-hidden="true">
                    {on ? <IconCheck size={12} /> : i + 1}
                  </span>
                  <span className="mui-qw-opt-body">
                    <span className="mui-qw-opt-label">{o.label}</span>
                    {o.description && <span className="mui-qw-opt-desc">{o.description}</span>}
                  </span>
                  {i < 9 && (
                    <kbd className="mui-qw-kbd" aria-hidden="true">
                      {i + 1}
                    </kbd>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {freeText && (
          <div className={`mui-qw-free${d?.text ? " on" : ""}`}>
            {opts.length > 0 && (
              <span className="mui-qw-num" aria-hidden="true">
                {freeNumber <= 9 ? freeNumber : "…"}
              </span>
            )}
            <label className="mui-qw-sr" htmlFor={textId}>
              {L.freeTextAria}
            </label>
            <input
              id={textId}
              className="mui-qw-input"
              type="text"
              autoComplete="off"
              value={d?.text ?? ""}
              placeholder={L.freeTextPlaceholder}
              onChange={(e) => changeDraft(x.id, { text: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && isAnswered(drafts.get(x.id))) {
                  e.preventDefault();
                  goTo(step + 1);
                }
              }}
            />
          </div>
        )}
        {opts.length > 0 && <p className="mui-qw-hint">{L.optionShortcutHint}</p>}
      </>
    );
  };

  const renderReview = () => (
    <>
      <h3 className="mui-qw-q" ref={headingRef} tabIndex={-1}>
        {L.reviewTitle}
      </h3>
      <p className="mui-qw-desc">{L.reviewHint}</p>
      <ul className="mui-qw-sum">
        {questions.map((x, i) => {
          const a = answerText(x);
          return (
            <li key={x.id} className="mui-qw-sum-row">
              <span className="mui-qw-num small" aria-hidden="true">
                {i + 1}
              </span>
              <span className="mui-qw-sum-body">
                <span className="mui-qw-sum-q">{x.title}</span>
                <span className={`mui-qw-sum-a${a.muted ? " muted" : ""}`}>{a.text}</span>
              </span>
              <button
                type="button"
                className="mui-qw-link"
                onClick={() => goTo(i)}
                aria-label={`${L.edit}: ${x.title}`}
              >
                {L.edit}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`mui-anim mui-qw v-${variant}`}
        role="group"
        aria-label={title ?? variantLabel}
        onKeyDown={onKeyDown}
      >
        <ComponentStyles name="QuestionWizard" css={css} />
        <span className="mui-qw-sr" role="status" aria-live="polite">
          {announce}
        </span>

        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div
              key="done"
              className="mui-qw-done"
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
            >
              <div className="mui-qw-done-head">
                <span className="mui-qw-done-icon" aria-hidden="true">
                  <IconCheck size={13} />
                </span>
                <span className="mui-qw-done-title">{L.doneTitle(answeredCount, total)}</span>
                <button
                  type="button"
                  className="mui-qw-link"
                  onClick={() => {
                    focusNext.current = true;
                    setDone(false);
                    goTo(reviewIndex);
                  }}
                >
                  {L.reopen}
                </button>
              </div>
              <ul className="mui-qw-done-list">
                {questions.map((x) => {
                  const a = answerText(x);
                  return (
                    <li key={x.id}>
                      <span className="mui-qw-sum-q">{x.title}</span>
                      <span className={`mui-qw-sum-a${a.muted ? " muted" : ""}`}>{a.text}</span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          ) : (
            <motion.div
              key="wizard"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
            >
              <div className="mui-qw-head">
                <span className="mui-qw-badge">{variantLabel}</span>
                {title && <span className="mui-qw-title">{title}</span>}
                <span className="mui-qw-progress-text">
                  {L.progress(Math.min(step + 1, total + 1), total + 1)}
                </span>
                {onCancel && (
                  <button
                    type="button"
                    className="mui-qw-x"
                    disabled={submitting}
                    onClick={onCancel}
                    aria-label={L.cancel}
                  >
                    <IconX size={14} />
                  </button>
                )}
              </div>

              <ol className="mui-qw-dots">
                {Array.from({ length: total + 1 }, (_, i) => {
                  const state: "done" | "current" | "todo" =
                    i === step ? "current" : i < step ? "done" : "todo";
                  const label = i < total ? questions[i].title : L.reviewTitle;
                  const reachable = !submitting && i <= maxStep && canReach(i);
                  return (
                    <li key={i} className="mui-qw-dot-li">
                      <button
                        type="button"
                        className={`mui-qw-dot ${state}`}
                        aria-label={L.stepAria(i + 1, label, state)}
                        aria-current={state === "current" ? "step" : undefined}
                        disabled={!reachable}
                        onClick={() => goTo(i)}
                      />
                    </li>
                  );
                })}
              </ol>

              <div className="mui-qw-stage" inert={submitting}>
                <AnimatePresence mode="wait" initial={false} custom={dir}>
                  <motion.div
                    key={step}
                    custom={dir}
                    className="mui-qw-body"
                    variants={{
                      enter: (d: number) => ({ opacity: 0, x: d * slide }),
                      center: { opacity: 1, x: 0 },
                      exit: (d: number) => ({ opacity: 0, x: d * -slide }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                  >
                    {q ? renderQuestion(q) : renderReview()}
                  </motion.div>
                </AnimatePresence>
              </div>

              {submission.failed && (
                <p className="mui-action-error" role="alert">
                  {L.actionFailed}
                </p>
              )}
              <div className="mui-qw-foot">
                <button
                  type="button"
                  className="mui-qw-btn ghost"
                  onClick={() => goTo(step - 1)}
                  disabled={step === 0 || submitting}
                >
                  <IconChevronLeft size={13} />
                  <span>{L.back}</span>
                </button>
                <span className="mui-qw-spacer" />
                {q && !q.required && (
                  <button
                    type="button"
                    className="mui-qw-btn ghost"
                    disabled={submitting}
                    onClick={handleSkip}
                  >
                    {L.skip}
                  </button>
                )}
                {q ? (
                  <button
                    type="button"
                    className="mui-qw-btn primary"
                    disabled={submitting || !canAdvance}
                    onClick={() => goTo(step + 1)}
                  >
                    <span>{step === total - 1 ? L.review : L.next}</span>
                    <IconChevronRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="mui-qw-btn primary"
                    disabled={submitting || missing !== -1 || !total}
                    onClick={handleSubmit}
                  >
                    <span>{submitting ? L.submitting : L.submit}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

const css = `
.mui-qw,.mui-qw *{box-sizing:border-box}
.mui-qw{
  container:mui-qw / inline-size;
  --mui-qw-accent:var(--mui-blue);
  --mui-qw-accent-soft:var(--mui-blue-soft);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-qw.v-plan{--mui-qw-accent:var(--mui-purple);--mui-qw-accent-soft:var(--mui-purple-soft)}
.mui-qw.v-decision{--mui-qw-accent:var(--mui-amber);--mui-qw-accent-soft:var(--mui-amber-soft)}
.mui-qw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-qw-head{display:flex;align-items:center;gap:8px;padding:12px 15px 0}
.mui-qw-badge{
  display:inline-flex;align-items:center;height:21px;padding:0 8px;border-radius:99px;
  background:var(--mui-qw-accent-soft);color:var(--mui-text);font-size:11px;font-weight:600;
  border:1px solid color-mix(in srgb,var(--mui-qw-accent) 35%,transparent);
}
.mui-qw-title{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-qw-progress-text{flex:none;white-space:nowrap;margin-left:auto;font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-qw-x{
  display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;
  border:0;background:transparent;color:var(--mui-muted);cursor:pointer;
}
.mui-qw-x:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-qw-dots{display:flex;gap:6px;list-style:none;margin:12px 15px 0;padding:0}
.mui-qw-dot-li{flex:1;display:flex}
.mui-qw-dot{
  flex:1;height:6px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);cursor:pointer;
  position:relative;transition:background var(--mui-dur-base);
}
.mui-qw-dot::after{content:"";position:absolute;inset:-10px 0}
.mui-qw-dot.done{background:color-mix(in srgb,var(--mui-qw-accent) 45%,var(--mui-surface-2))}
.mui-qw-dot.current{background:var(--mui-qw-accent)}
.mui-qw-dot:disabled{cursor:default}

.mui-qw-stage{padding:14px 15px 4px;overflow:hidden}
.mui-qw-q{margin:0;font:600 15px/1.4 var(--mui-font);color:var(--mui-text);outline:none}
.mui-qw-req{margin-left:8px;padding:1px 6px;border-radius:5px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11.5px;font-weight:600;vertical-align:middle}
.mui-qw-desc{margin:4px 0 0;color:var(--mui-muted);font-size:13px}

.mui-qw-opts{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.mui-qw-opt{
  display:flex;align-items:flex-start;gap:10px;width:100%;padding:10px 11px;text-align:left;
  border:1px solid var(--mui-border);border-radius:11px;background:var(--mui-panel);color:inherit;
  font:inherit;cursor:pointer;transition:border-color var(--mui-dur-fast),background var(--mui-dur-fast);
}
.mui-qw-opt:hover{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-qw-opt.on{border-color:var(--mui-qw-accent);background:var(--mui-qw-accent-soft)}
.mui-qw-num{
  flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;
  background:var(--mui-surface-2);color:var(--mui-icon);font:600 11.5px/1 var(--mui-mono);
}
.mui-qw-num.small{width:20px;height:20px;font-size:11px}
.mui-qw-opt.on .mui-qw-num{background:var(--mui-qw-accent);color:#fff}
.mui-qw-opt-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mui-qw-opt-label{font-weight:600}
.mui-qw-opt-desc{color:var(--mui-muted);font-size:12.5px}
.mui-qw-kbd{
  flex:none;align-self:center;min-width:20px;height:20px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-surface);
  color:var(--mui-muted);font:600 11.5px/1 var(--mui-mono);
}

.mui-qw-free{
  display:flex;align-items:center;gap:10px;margin-top:7px;padding:5px 11px;
  border:1px dashed var(--mui-border-strong);border-radius:11px;background:var(--mui-surface);
  transition:border-color var(--mui-dur-fast),background var(--mui-dur-fast);
}
.mui-qw-free:focus-within,.mui-qw-free.on{border-style:solid;border-color:var(--mui-qw-accent);background:var(--mui-panel)}
.mui-qw-free:first-child{margin-top:12px}
.mui-qw-input{
  flex:1;min-width:0;height:30px;border:0;outline:0;background:transparent;color:var(--mui-text);font:inherit;
}
.mui-qw-input::placeholder{color:var(--mui-faint)}
.mui-qw-hint{margin:8px 0 0;font-size:11.5px;color:var(--mui-faint)}

.mui-qw-sum{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-qw-sum-row{display:flex;align-items:flex-start;gap:9px;padding:8px 10px;border-radius:10px;background:var(--mui-surface)}
.mui-qw-sum-body{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-qw-sum-q{font-size:12px;color:var(--mui-muted)}
.mui-qw-sum-a{font-weight:600;overflow-wrap:anywhere}
.mui-qw-sum-a.muted{color:var(--mui-faint);font-weight:500}
.mui-qw-link{
  border:0;background:transparent;padding:2px 6px;border-radius:6px;color:var(--mui-blue);font:600 12px/1.4 var(--mui-font);cursor:pointer;
}
.mui-qw-link:hover{background:var(--mui-blue-soft)}

.mui-qw-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 15px 14px}
.mui-qw-spacer{flex:1}
.mui-qw-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;height:32px;padding:0 13px;border-radius:9px;
  border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-text);font:600 12.5px/1 var(--mui-font);cursor:pointer;
  transition:opacity var(--mui-dur-fast),background var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-qw-btn:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-qw-btn:active:not(:disabled){transform:scale(.97)}
.mui-qw-btn:disabled{opacity:.45;cursor:not-allowed}
.mui-qw-btn.ghost{border-color:transparent;background:transparent;color:var(--mui-muted)}
.mui-qw-btn.ghost:hover:not(:disabled){background:var(--mui-surface-2);color:var(--mui-text)}
.mui-qw-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-qw-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.9}

.mui-qw-done{padding:12px 15px 14px}
.mui-qw-done-head{display:flex;align-items:center;gap:8px}
.mui-qw-done-icon{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-qw-done-title{flex:1;font-weight:600}
.mui-qw-done-list{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-qw-done-list li{display:flex;flex-direction:column;padding:6px 10px;border-radius:9px;background:var(--mui-surface)}

.mui-qw-opt:focus-visible,.mui-qw-btn:focus-visible,.mui-qw-link:focus-visible,.mui-qw-x:focus-visible,.mui-qw-dot:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
}
.mui-qw-free:has(.mui-qw-input:focus-visible){outline:2px solid var(--mui-blue);outline-offset:2px}
@container mui-qw (max-width:380px){
  .mui-qw-head{flex-wrap:wrap}
  .mui-qw-title{order:1;width:100%;white-space:normal;overflow-wrap:anywhere}
}
@container mui-qw (max-width:480px){
  .mui-qw-kbd{display:none}
  .mui-qw-hint{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-qw-btn:active:not(:disabled){transform:none}
}
`;

const wizardZh: QuestionWizardLabels = {
  variantQuestion: "提问",
  variantDecision: "决策",
  variantPlan: "计划复核",
  actionFailed: "提交失败，答案已保留，请重试。",
  reviewTitle: "复核回答",
  reviewHint: "确认后提交，也可以返回修改。",
  optionsAria: (t) => t,
  freeTextPlaceholder: "输入你的回答…",
  freeTextAria: "自填回答",
  back: "上一步",
  skip: "跳过",
  next: "继续",
  review: "复核",
  submit: "提交回答",
  submitting: "提交中…",
  cancel: "取消",
  edit: "编辑",
  skippedValue: "已跳过",
  unansweredValue: "未回答",
  required: "请先回答本题",
  doneTitle: (a, t) => `已回答 ${a} / ${t} 题`,
  reopen: "修改回答",
  announceSubmitted: "已提交回答",
};
/** Controlled presentation for forms with a custom set of fields per step. */
export interface QuestionStepperProps {
  steps: string[];
  index: number;
  heading: string;
  description?: ReactNode;
  children?: ReactNode;
  onMove: (target: number) => void;
  onAdvance: () => void;
  primary: string;
  back?: string;
  busy?: boolean;
  invalid?: boolean;
  error?: string;
  notice?: string;
  extra?: ReactNode;
  complete?: boolean;
  resetSummary?: { heading: string; description: ReactNode };
  zh?: boolean;
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" className="mq-draw" aria-hidden="true">
      <path d="M5.5 12.5l4 4L18.5 8" pathLength="1" />
    </svg>
  );
}

function useMeasure<T extends HTMLElement>(axis: "width" | "height", key: string | number) {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<number>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize(axis === "width" ? el.offsetWidth : el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [axis, key]);
  return [ref, size] as const;
}

export function QuestionStepper({
  steps,
  index,
  heading,
  description,
  children,
  onMove,
  onAdvance,
  primary,
  back = "Back",
  busy,
  invalid,
  error,
  notice,
  extra,
  complete,
  zh,
  resetSummary,
}: QuestionStepperProps) {
  const uid = useId();
  const n = steps.length;
  const current = complete ? n : index;
  const reduce = useHydratedReducedMotion();
  const [pane, height] = useMeasure<HTMLDivElement>("height", current);
  const [button, width] = useMeasure<HTMLSpanElement>("width", primary);
  const [transition, setTransition] = useState<{
    index: number;
    dir: number;
    first?: boolean;
    old?: { index: number; body: ReactNode };
  }>({ index: current, dir: 1, first: true });
  const previous = useRef<ReactNode>(null);
  const success = (title: string, desc: ReactNode, actions: ReactNode) => (
    <div className="mq-success">
      <span className="mq-success-check">
        <Tick />
      </span>
      <h2 className="mq-heading" tabIndex={-1}>
        {title}
      </h2>
      {desc && <p className="mq-desc">{desc}</p>}
      {actions && <div className="mq-success-actions">{actions}</div>}
    </div>
  );
  const body = complete ? (
    success(heading, description, children)
  ) : (
    <>
      <h2 className="mq-heading" id={uid + "-h" + index} tabIndex={-1} dir="auto">
        {heading}
      </h2>
      {description && (
        <p className="mq-desc" dir="auto">
          {description}
        </p>
      )}
      <div className="mq-body">{children}</div>
    </>
  );
  if (transition.index !== current) {
    setTransition({
      index: current,
      dir: current > transition.index ? 1 : -1,
      old: reduce ? undefined : { index: transition.index, body: previous.current },
    });
  }
  useLayoutEffect(() => {
    previous.current =
      complete && resetSummary ? success(resetSummary.heading, resetSummary.description, children) : body;
  });
  useLayoutEffect(() => {
    if (transition.first || transition.index !== current) return;
    pane.current
      ?.querySelector<HTMLElement>("input:not(:disabled), textarea:not(:disabled)")
      ?.focus({ preventScroll: true });
    if (!pane.current?.contains(document.activeElement))
      pane.current?.querySelector("h2")?.focus({ preventScroll: true });
  }, [transition.index]);
  useEffect(() => {
    if (!transition.old) return;
    const timer = setTimeout(() => setTransition((t) => ({ ...t, old: undefined })), 420);
    return () => clearTimeout(timer);
  }, [transition.old]);
  const [reached, setReached] = useState(index);
  useLayoutEffect(() => {
    setReached((t) =>
      complete || (index === 0 && transition.old?.index === n) ? index : Math.max(t, index),
    );
  }, [index, complete]);
  const stepText = zh ? `第 ${index + 1} 步，共 ${n} 步` : `Step ${index + 1} of ${n}`;
  const status = complete
    ? zh
      ? "全部完成"
      : "All done"
    : transition.first
      ? ""
      : stepText + (zh ? "，" : ": ") + steps[index];
  const { old, dir } = transition;
  return (
    <div className="mui-anim mq" style={{ "--mq-n": n } as CSSProperties}>
      <ComponentStyles name="QuestionStepper" css={stepCSS} />
      <div className="mq-head">
        <div className="mq-steps">
          <ol className="mq-list" aria-label={zh ? "进度" : "Progress"}>
            {steps.map((title, i) => {
              const done = i < current,
                active = i === current;
              const content = (
                <>
                  <span className="mq-bar" aria-hidden="true" />
                  <span className="mq-mark">{done ? <Tick /> : <span>{i + 1}</span>}</span>
                  <span className="mq-step-label" dir="auto">
                    {title}
                  </span>
                  <span className="mq-sr">
                    {done ? (zh ? "（已完成）" : " (done)") : active ? (zh ? "（当前）" : " (current)") : ""}
                  </span>
                </>
              );
              return (
                <li
                  key={i}
                  className="mq-step"
                  data-state={done ? "done" : active ? "current" : "upcoming"}
                  aria-current={active ? "step" : undefined}
                >
                  {(done || (!active && i <= reached && old?.index !== n)) && !busy && !complete ? (
                    <button type="button" className="mq-step-btn" title={title} onClick={() => onMove(i)}>
                      {content}
                    </button>
                  ) : (
                    <span className="mq-step-btn" title={title}>
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mq-compact" aria-hidden="true">
          <span key={current} className="mq-compact-text">
            {complete ? (
              zh ? (
                `已完成全部 ${n} 步`
              ) : (
                <>All {n} steps done</>
              )
            ) : (
              <>
                {zh ? (
                  stepText
                ) : (
                  <>
                    Step {index + 1} of {n}
                  </>
                )}
                <span className="mq-compact-dot">·</span>
                <span className="mq-compact-title" dir="auto">
                  {steps[index]}
                </span>
              </>
            )}
          </span>
        </div>
      </div>
      <form
        className="mq-card"
        noValidate
        aria-labelledby={complete ? undefined : uid + "-h" + index}
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy && !complete) onAdvance();
        }}
      >
        <div className="mq-viewport" data-ready={height != null ? "1" : undefined} style={{ height }}>
          {old && old.index !== current && (
            <div
              key={old.index}
              className="mq-pane"
              data-pane="leaving"
              data-dir={dir}
              inert
              aria-hidden="true"
            >
              {old.body}
            </div>
          )}
          <div
            key={current}
            className="mq-pane"
            ref={pane}
            data-pane="current"
            data-dir={dir}
            data-first={transition.first || undefined}
          >
            {body}
          </div>
        </div>
        <div className="mq-foot-fold" data-hidden={complete || undefined}>
          <div className="mq-foot" inert={complete || undefined}>
            <button
              className="mq-btn mq-btn-ghost"
              type="button"
              data-hidden={!index || undefined}
              disabled={!index || busy}
              onClick={() => onMove(index - 1)}
            >
              <svg viewBox="0 0 24 24" className="mq-glyph" aria-hidden="true">
                <path d="M14.5 6l-6 6 6 6" />
              </svg>
              {back}
            </button>
            {extra}
            {error && (
              <span className="mq-submit-error" role="alert">
                {error}
              </span>
            )}
            <button
              type="submit"
              className="mq-btn mq-btn-primary"
              aria-disabled={busy || invalid || undefined}
              data-busy={busy || undefined}
              style={{ width }}
            >
              <span className="mq-btn-inner" ref={button}>
                {busy && <span className="mq-spinner" aria-hidden="true" />}
                <span key={primary} className="mq-btn-label" title={primary}>
                  {primary}
                </span>
              </span>
            </button>
          </div>
        </div>
      </form>
      <span className="mq-sr" aria-live="polite">
        {notice || status}
      </span>
    </div>
  );
}

export function WizardField({
  label,
  hint,
  optional,
  error,
  attempt,
  children,
}: {
  label: string;
  hint?: string;
  optional?: string;
  error?: string;
  attempt?: number;
  children: (attributes: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const control = useRef<HTMLDivElement>(null);
  const reduced = useHydratedReducedMotion();
  const [last, setLast] = useState(error);
  useEffect(() => {
    if (error) setLast(error);
  }, [error]);
  useLayoutEffect(() => {
    if (!error || !attempt || reduced) return;
    const shake = control.current?.animate?.(
      { transform: ["none", "translateX(-4px)", "translateX(4px)", "translateX(-2px)", "none"] },
      { duration: 340, easing: "ease-out" },
    );
    return () => shake?.cancel();
  }, [attempt, reduced]);
  return (
    <div className="mq-field" data-invalid={!!error || undefined}>
      <label className="mq-label" htmlFor={id} dir="auto">
        <span className="mq-label-text">{label}</span>
        {optional && <span className="mq-optional">{optional}</span>}
      </label>
      <div className="mq-control" ref={control}>
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? id + "-msg" : hint ? id + "-hint" : undefined,
        })}
      </div>
      <div className="mq-fold" data-open={!!error || undefined}>
        <div>
          <p key={error || last} className="mq-msg" dir="auto" id={id + "-msg"}>
            {error || last}
          </p>
        </div>
      </div>
      {hint && (
        <div className="mq-fold" data-open={!error || undefined}>
          <div>
            <p className="mq-hint" dir="auto" id={id + "-hint"}>
              {hint}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function WizardOptions({
  options,
  label,
  selected,
  onSelect,
  multiple,
  disabled,
}: {
  options: WizardOption[];
  label: string;
  selected: string[];
  onSelect: (id: string) => void;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const list = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const active = multiple ? undefined : selected[0];
  useLayoutEffect(() => {
    const box = ring.current;
    const target = list.current?.querySelector<HTMLElement>("[aria-checked=true]");
    if (!box) return;
    if (!target) {
      box.style.opacity = "0";
      return;
    }
    const update = () => {
      if (!box.dataset.ready) box.style.transition = "none";
      box.style.width = target.offsetWidth + "px";
      box.style.height = target.offsetHeight + "px";
      box.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
      box.style.opacity = "1";
      if (!box.dataset.ready) {
        box.dataset.ready = "1";
        void box.offsetWidth;
        box.style.transition = "";
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(target);
    observer.observe(list.current!);
    return () => observer.disconnect();
  }, [active, options]);
  return (
    <div
      className="mq-choices"
      ref={list}
      role={multiple ? "group" : "radiogroup"}
      aria-label={label}
      data-multi={multiple || undefined}
      data-list={options.length > 3 || undefined}
    >
      {!multiple && <span className="mq-ring" ref={ring} aria-hidden="true" />}
      {options.map((o, i) => {
        const checked = selected.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={checked}
            disabled={disabled}
            data-value={o.id}
            data-index={i}
            tabIndex={multiple || checked || (!selected.length && i === 0) ? 0 : -1}
            className="mq-choice"
            onClick={() => onSelect(o.id)}
            onKeyDown={(e) => {
              const delta = ["ArrowLeft", "ArrowUp"].includes(e.key)
                ? -1
                : ["ArrowRight", "ArrowDown"].includes(e.key)
                  ? 1
                  : 0;
              if (!delta && !["Home", "End"].includes(e.key)) return;
              e.preventDefault();
              const next = delta
                ? (i + delta + options.length) % options.length
                : e.key === "Home"
                  ? 0
                  : options.length - 1;
              if (!multiple) onSelect(options[next].id);
              list.current?.querySelectorAll("button")[next]?.focus();
            }}
          >
            <span className="mq-choice-top">
              <span className="mq-choice-title" dir="auto" title={o.label}>
                {o.label}
              </span>
              {o.badge && (
                <span className="mq-badge" title={o.badge}>
                  {o.badge}
                </span>
              )}
              <span className={multiple ? "mq-check" : "mq-radio"} aria-hidden="true">
                {multiple && checked && <Tick />}
              </span>
            </span>
            {o.aside && <span className="mq-choice-aside">{o.aside}</span>}
            {o.description && <span className="mq-choice-desc">{o.description}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function WizardReview({
  rows,
  edit,
  onEdit,
  busy,
}: {
  rows: { label: string; answer: ReactNode }[];
  edit: string;
  onEdit: (i: number) => void;
  busy?: boolean;
}) {
  return (
    <dl className="mq-review">
      {rows.map(({ label, answer }, i) => (
        <div className="mq-review-row" key={i}>
          <dt dir="auto">{label}</dt>
          <dd dir="auto">{answer}</dd>
          <button
            type="button"
            className="mq-edit"
            aria-label={edit + " " + label.toLowerCase()}
            aria-disabled={busy || undefined}
            onClick={() => {
              if (!busy) onEdit(i);
            }}
          >
            {edit}
          </button>
        </div>
      ))}
    </dl>
  );
}

const stepCSS = `
.mq { --mq-card: var(--mq-theme-surface, #ffffff); --mq-ink: var(--mq-theme-ink, rgba(0, 0, 0, 0.88)); --mq-strong: var(--mq-theme-ink, #000000); --mq-text: var(--mq-theme-muted, rgba(0, 0, 0, 0.61)); --mq-muted: var(--mq-theme-muted, rgba(0, 0, 0, 0.45)); --mq-faint: var(--mq-theme-placeholder, rgba(0, 0, 0, 0.27)); --mq-icon: var(--mq-theme-muted, rgba(0, 0, 0, 0.447)); --mq-line: rgba(0, 0, 0, 0.06); --mq-fill: rgba(0, 0, 0, 0.06); --mq-fill-strong: rgba(0, 0, 0, 0.1); --mq-wash: var(--mq-theme-subtle, rgba(0, 0, 0, 0.03)); --mq-wash-soft: rgba(0, 0, 0, 0.015); --mq-accent: rgba(0, 96, 226, 0.765); --mq-accent-soft: rgba(0, 96, 226, 0.08); --mq-accent-fill: rgba(0, 96, 226, 0.05); --mq-accent-line: rgba(0, 96, 226, 0.35); --mq-ok: var(--mq-theme-success, #1e8a4f); --mq-ok-soft: color-mix(in srgb, var(--mq-theme-green, #5fc88a) 10%, transparent); --mq-danger: var(--mq-theme-red, #f04438); --mq-danger-soft: color-mix(in srgb, var(--mq-theme-red, #f04438) 55%, transparent); --mq-chip: var(--mq-theme-primary, rgba(0, 0, 0, 0.88)); --mq-chip-hover: rgba(0, 0, 0, 0.8); --mq-on-chip: var(--mq-theme-on-primary, #fcfcfc); --mq-white-hover: #fafafa; --mq-focus: var(--mq-theme-focus, rgba(0, 96, 226, 0.7)); --mq-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mq-shadow-hover: 0 0 0 0.5px rgba(0, 0, 0, 0.12), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --mq-ease: var(--mq-theme-ease, cubic-bezier(0.22, 1, 0.36, 1)); position: relative; box-sizing: border-box; container-type: inline-size; display: grid; grid-template-columns: minmax(0px, 1fr); width: 100%; max-width: 520px; border-radius: var(--mq-theme-radius-lg, 10px); background: var(--mq-card); box-shadow: var(--mq-theme-shadow-card, var(--mq-shadow)); font-family: var(--mq-theme-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mq-ink); -webkit-font-smoothing: antialiased; }
.mq *, .mq ::before, .mq ::after { box-sizing: border-box; }
:where(.mq) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mq) svg { display: block; flex: 0 0 auto; }
:where(.mq) :is(h2, p, dl, dd, ul, ol) { margin: 0px; }
.mq button:focus-visible { outline: 2px solid var(--mq-focus); outline-offset: 2px; }
.mq-glyph { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.mq-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mq-draw { width: 14px; height: 14px; fill: none; stroke: currentcolor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.mq-draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mq-draw 360ms var(--mq-ease) 80ms forwards; }
.mq-head { padding: 16px 20px 0px; }
.mq-steps { position: relative; }
.mq-list { display: grid; grid-template-columns: repeat(var(--mq-n), minmax(0, 1fr)); gap: 8px; padding: 0px; list-style: none; }
.mq-step { position: relative; display: grid; min-width: 0px; }
.mq-step-btn { display: grid; grid-template-columns: auto minmax(0px, 1fr); align-items: center; gap: 6px; min-width: 0px; margin: -4px; padding: 4px 4px 2px; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); text-align: left; cursor: default; transition: background-color 100ms; }
button.mq-step-btn { cursor: pointer; }
button.mq-step-btn:hover { background: var(--mq-wash); }
.mq-bar { position: relative; grid-column: 1 / -1; height: 2px; overflow: hidden; border-radius: 1px; background: var(--mq-line); }
.mq-bar::after { content: ""; position: absolute; inset: 0px; border-radius: inherit; background: var(--mq-accent); transform: scaleX(0); transform-origin: left center; transition: transform 360ms var(--mq-ease); }
.mq-step:not([data-state="upcoming"]) .mq-bar::after { transform: none; }
.mq-mark { display: inline-flex; flex: 0 0 auto; align-items: center; justify-content: flex-start; min-width: 12px; height: 16px; font-size: 10px; font-weight: 500; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--mq-faint); transition: color 200ms; }
.mq-mark > span { animation: mq-in 260ms var(--mq-ease) both; }
.mq-mark .mq-draw { width: 12px; height: 12px; stroke-width: 2.4; }
.mq-step[data-state="current"] .mq-mark { color: var(--mq-accent); }
.mq-step[data-state="done"] .mq-mark { color: var(--mq-accent); }
.mq-step-label { overflow: hidden; min-width: 0px; font-size: 10px; font-weight: 500; line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; white-space: nowrap; text-overflow: ellipsis; color: var(--mq-muted); transition: color 200ms; }
.mq-step[data-state="done"] .mq-step-label { color: var(--mq-text); }
.mq-step[data-state="current"] .mq-step-label { color: var(--mq-strong); }
button.mq-step-btn:hover .mq-step-label { color: var(--mq-ink); }
.mq-compact { display: none; }
.mq-compact-text { display: flex; min-width: 0px; font-size: 10px; font-weight: 500; line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; font-variant-numeric: tabular-nums; color: var(--mq-muted); white-space: nowrap; animation: mq-in 280ms var(--mq-ease) both; }
.mq-compact-dot { margin: 0px 6px; color: var(--mq-faint); }
.mq-compact-title { overflow: hidden; text-overflow: ellipsis; color: var(--mq-strong); }
.mq-card { display: grid; min-width: 0px; }
.mq-viewport { position: relative; overflow: hidden; transition: height 360ms var(--mq-ease); }
.mq-pane { padding: 20px; animation: mq-enter 360ms var(--mq-ease) both; }
.mq-pane[data-dir="-1"] { animation-name: mq-enter-back; }
.mq-pane[data-first] { animation: auto ease 0s 1 normal none running none; }
.mq-pane[data-pane="leaving"] { position: absolute; top: 0px; left: 0px; right: 0px; pointer-events: none; animation: mq-leave 280ms var(--mq-ease) both; }
.mq-pane[data-pane="leaving"][data-dir="-1"] { animation-name: mq-leave-back; }
.mq-heading { font-size: 15px; font-weight: 500; line-height: 24px; color: var(--mq-strong); outline: none; overflow-wrap: anywhere; }
.mq-desc { color: var(--mq-text); text-wrap: pretty; white-space-collapse: preserve-breaks; overflow-wrap: anywhere; }
.mq-body { display: grid; gap: 16px; margin-top: 16px; }
.mq-field { display: grid; min-width: 0px; }
.mq-label { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0px 0px 6px 2px; font-size: 12px; font-weight: 500; line-height: 16px; color: var(--mq-text); }
.mq-label-text { min-width: 0px; overflow-wrap: anywhere; }
.mq-optional { flex: 0 0 auto; font-weight: 400; color: var(--mq-muted); }
.mq-control { min-width: 0px; }
.mq-input, .mq-tags { display: flex; align-items: center; min-width: 0px; height: 32px; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); background: var(--mq-card); box-shadow: var(--mq-shadow); transition: box-shadow 120ms; cursor: text; }
.mq-input:hover, .mq-tags:hover { box-shadow: var(--mq-shadow-hover); }
.mq-input:focus-within, .mq-tags:focus-within { outline: none; box-shadow: var(--mq-shadow-hover); }
.mq-input[data-invalid], .mq-tags[data-invalid] { box-shadow: 0 0 0 0.5px var(--mq-danger), 0 1px 2px 0 color-mix(in srgb, var(--mq-theme-red, #f04438) 8%, transparent); }
.mq-input[data-invalid]:focus-within, .mq-tags[data-invalid]:focus-within { box-shadow: 0 0 0 1px var(--mq-danger), 0 1px 2px 0 color-mix(in srgb, var(--mq-theme-red, #f04438) 8%, transparent); }
.mq-input input, .mq-tags-input { flex: 1 1 0%; min-width: 0px; height: 32px; margin: 0px; padding: 0px 10px; border: 0px; outline: none; background: none; font: inherit; color: var(--mq-ink); }
.mq-input input::placeholder, .mq-tags-input::placeholder { color: var(--mq-faint); }
.mq-prefix { flex: 0 1 auto; min-width: 0px; max-width: 60%; overflow: hidden; padding-left: 10px; color: var(--mq-muted); white-space: nowrap; text-overflow: ellipsis; user-select: none; }
.mq-prefix + input { padding-left: 0px; }
.mq-fold { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 260ms var(--mq-ease), opacity 200ms ease; }
.mq-fold[data-open] { grid-template-rows: 1fr; opacity: 1; }
.mq-fold > div { min-height: 0px; overflow: hidden; }
.mq-msg, .mq-hint { padding: 6px 0px 0px 2px; font-size: 12px; line-height: 16px; text-wrap: pretty; overflow-wrap: anywhere; }
.mq-msg { color: var(--mq-danger); animation: mq-in 240ms var(--mq-ease) both; }
.mq-hint { color: var(--mq-muted); }
.mq-tags { gap: 4px; padding: 0px 4px; overflow: auto hidden; scrollbar-width: none; overscroll-behavior-x: contain; }
.mq-tags::-webkit-scrollbar { display: none; }
.mq-chips { display: contents; padding: 0px; list-style: none; }
.mq-chip { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 2px; max-width: 220px; height: 24px; padding: 0px 3px 0px 8px; overflow: hidden; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); background: var(--mq-theme-subtle, var(--mq-fill)); font-size: 12px; font-weight: 500; line-height: 16px; color: var(--mq-ink); white-space: nowrap; animation: mq-chip 260ms var(--mq-ease) both; }
.mq-chip[data-leaving] { pointer-events: none; }
.mq-chip-text { overflow: hidden; text-overflow: ellipsis; }
.mq-chip-x { display: grid; place-items: center; flex: 0 0 auto; width: 18px; height: 18px; border-radius: calc(var(--mq-theme-radius-sm, 5px) - 1px); color: var(--mq-icon); transition: background-color 100ms, color 100ms; }
.mq-chip-x .mq-glyph { width: 12px; height: 12px; stroke-width: 1.9; }
.mq-chip-x:hover { background: var(--mq-fill); color: var(--mq-ink); }
.mq-chip[data-leaving] .mq-chip-x { background: none; }
.mq-tags-input { flex: 1 0 140px; height: 24px; padding: 0px 6px; }
.mq-tags-input:first-child { padding-left: 6px; }
.mq-choices { position: relative; display: grid; grid-auto-columns: minmax(0px, 1fr); grid-auto-flow: column; gap: 8px; }
.mq-ring { position: absolute; top: 0px; left: 0px; z-index: 2; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); box-shadow: 0 0 0 0.5px var(--mq-accent-line); opacity: 0; pointer-events: none; transition: transform 260ms var(--mq-ease), width 260ms var(--mq-ease), height 260ms var(--mq-ease), opacity 160ms ease; }
.mq-choice { position: relative; display: grid; align-content: start; gap: 2px; min-width: 0px; padding: 10px 12px 12px; border-radius: calc(var(--mq-theme-radius, 7px) + 1px); background: var(--mq-card); box-shadow: var(--mq-shadow); text-align: left; transition: background-color 100ms; }
.mq-choice:hover { background: var(--mq-wash-soft); }
.mq-choice[aria-checked="true"] { background: var(--mq-accent-fill); }
.mq-choice:focus-visible { outline-offset: 2px; }
.mq-choice-top { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; min-width: 0px; }
.mq-choice-title { min-width: min(100%, 72px); overflow: hidden; font-weight: 500; color: var(--mq-strong); white-space: nowrap; text-overflow: ellipsis; }
.mq-badge { flex: 0 1 auto; min-width: 0px; max-width: 50%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding: 0px 5px; border-radius: var(--mq-theme-radius-sm, 5px); background: var(--mq-accent-soft); font-size: 11px; font-weight: 500; line-height: 16px; color: var(--mq-accent); }
.mq-radio { position: relative; flex: 0 0 auto; width: 14px; height: 14px; margin-left: auto; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--mq-theme-border-strong, var(--mq-fill-strong)); transition: box-shadow 200ms; }
.mq-radio::after { content: ""; position: absolute; inset: 3.5px; border-radius: 50%; background: var(--mq-accent); transform: scale(0); transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.mq-choice[aria-checked="true"] .mq-radio { box-shadow: inset 0 0 0 1px var(--mq-accent); }
.mq-choice[aria-checked="true"] .mq-radio::after { transform: scale(1); }
.mq-choice-aside { font-variant-numeric: tabular-nums; color: var(--mq-ink); }
.mq-choice-desc { margin-top: 2px; font-size: 12px; line-height: 16px; color: var(--mq-text); text-wrap: pretty; overflow-wrap: anywhere; }
.mq-review { display: grid; border-radius: calc(var(--mq-theme-radius-lg, 10px) - 2px); box-shadow: var(--mq-shadow); }
.mq-review-row { display: grid; grid-template-columns: 96px minmax(0px, 1fr) auto; align-items: baseline; gap: 12px; padding: 10px 8px 10px 12px; }
.mq-review-row + .mq-review-row { border-top: 0.5px solid var(--mq-theme-border, var(--mq-line)); }
.mq-review dt { min-width: 0px; font-size: 12px; line-height: 20px; color: var(--mq-muted); overflow-wrap: anywhere; }
.mq-review dd { min-width: 0px; color: var(--mq-ink); overflow-wrap: anywhere; }
.mq-edit { height: 24px; margin: -2px 0px; padding: 0px 8px; border-radius: calc(var(--mq-theme-radius-sm, 5px) + 1px); font-size: 12px; font-weight: 500; line-height: 16px; color: var(--mq-text); transition: background-color 100ms, color 100ms; }
.mq-edit:hover { background: var(--mq-wash); color: var(--mq-ink); }
.mq-success { display: grid; justify-items: center; padding: 16px 0px 8px; text-align: center; }
.mq-success-check { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 12px; border-radius: 50%; background: var(--mq-ok-soft); color: var(--mq-ok); animation: 520ms cubic-bezier(0.34, 1.56, 0.64, 1) 120ms 1 normal both running mq-pop; }
.mq-success-check .mq-draw { width: 18px; height: 18px; stroke-width: 2; }
.mq-success-check .mq-draw path { animation-delay: 320ms; }
.mq-success .mq-heading { animation: mq-in 340ms var(--mq-ease) 220ms both; }
.mq-success .mq-desc { max-width: 40ch; text-wrap: balance; animation: mq-in 340ms var(--mq-ease) 290ms both; }
.mq-success-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; animation: mq-in 340ms var(--mq-ease) 360ms both; }
.mq-foot-fold { position: sticky; bottom: 0px; z-index: 3; display: grid; grid-template-rows: 1fr; border-radius: 0 0 var(--mq-theme-radius-lg, 10px) var(--mq-theme-radius-lg, 10px); background: var(--mq-card); transition: grid-template-rows 340ms var(--mq-ease), opacity 200ms ease; }
.mq-foot-fold[data-hidden] { grid-template-rows: 0fr; opacity: 0; }
.mq-foot { display: flex; align-items: center; gap: 12px; min-height: 0px; overflow: hidden; padding: 0px 12px; border-top: 0.5px solid var(--mq-theme-border, var(--mq-line)); }
.mq-foot::before { content: ""; flex: 0 0 auto; width: 0px; height: 48px; margin-right: -12px; }
.mq-btn { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; height: 28px; border-radius: calc(var(--mq-theme-radius, 7px) - 1px); font-size: 13px; font-weight: 500; line-height: 20px; white-space: nowrap; transition: background-color 100ms ease, opacity 200ms ease, transform 120ms ease, width 300ms var(--mq-ease), visibility 200ms; }
.mq-btn-ghost, .mq-btn-secondary { gap: 6px; padding: 0px 10px 0px 8px; background: var(--mq-card); box-shadow: var(--mq-shadow); color: var(--mq-strong); }
.mq-btn-secondary { padding: 0px 10px; }
.mq-btn-ghost .mq-glyph { color: var(--mq-icon); }
.mq-btn-ghost:hover, .mq-btn-secondary:hover { background: var(--mq-white-hover); }
.mq-btn-ghost[data-hidden] { opacity: 0; visibility: hidden; }
.mq-btn-primary { margin-left: auto; overflow: hidden; background: var(--mq-chip); color: var(--mq-on-chip); }
.mq-btn-primary:hover { background: var(--mq-chip-hover); }
.mq-btn:active { transform: scale(0.97); }
.mq-btn-primary[aria-disabled="true"] { opacity: 0.35; }
.mq-btn-primary[data-busy] { opacity: 0.7; cursor: progress; }
.mq-btn-inner { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 6px; max-width: calc(100cqw - 112px); padding: 0px 10px; }
.mq-btn-label { min-width: 0px; overflow: hidden; text-overflow: ellipsis; animation: mq-in 240ms var(--mq-ease) both; }
.mq-spinner { width: 12px; height: 12px; border-radius: 50%; border-width: 1.5px; border-style: solid; border-color: currentcolor transparent currentcolor currentcolor; border-image: none; animation: 700ms linear 0s infinite normal none running mq-spin; }
.mq-submit-error { flex: 1 1 auto; min-width: 0px; overflow-wrap: anywhere; font-size: 12px; line-height: 16px; color: var(--mq-danger); animation: mq-in 240ms var(--mq-ease) both; }
@keyframes mq-in {
  0% { opacity: 0; transform: translateY(3px); filter: blur(2px); }
  100% { opacity: 1; transform: none; filter: none; }
}
@keyframes mq-enter {
  0% { opacity: 0; transform: translateX(24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-enter-back {
  0% { opacity: 0; transform: translateX(-24px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-leave {
  100% { opacity: 0; transform: translateX(-24px); }
}
@keyframes mq-leave-back {
  100% { opacity: 0; transform: translateX(24px); }
}
@keyframes mq-draw {
  100% { stroke-dashoffset: 0; }
}
@keyframes mq-pop {
  0% { opacity: 0; transform: scale(0.4); }
  60% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes mq-chip {
  0% { opacity: 0; transform: scale(0.85); }
  100% { opacity: 1; transform: none; }
}
@keyframes mq-spin {
  100% { transform: rotate(360deg); }
}
@container (max-width: 420px) {
  .mq-head { padding: 14px 16px 0px; }
  .mq-compact { display: flex; margin-bottom: 8px; }
  .mq-list { gap: min(8px, calc((100cqw - 32px) / (var(--mq-n) * 4))); }
  .mq-step-btn { row-gap: 0px; padding-bottom: 4px; }
  .mq-mark, .mq-step-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .mq-pane { padding: 16px; }
  .mq-foot { padding: 0px 12px; }
  .mq-choices { grid-template-columns: minmax(0px, 1fr); grid-auto-flow: row; }
  .mq-choice { grid-template-columns: minmax(0px, 1fr) auto; column-gap: 10px; padding: 10px 12px; }
  .mq-choice-top { grid-column: 1; }
  .mq-choice-aside { grid-area: 1 / 2; align-self: center; }
  .mq-choice-desc { grid-column: 1 / -1; margin-top: 0px; }
  .mq-radio { order: -1; margin-left: 0px; margin-right: 2px; }
  .mq-review-row { grid-template-columns: minmax(0px, 1fr) auto; row-gap: 0px; }
  .mq-review dt { grid-column: 1; }
  .mq-review dd { grid-area: 2 / 1; }
  .mq-edit { grid-area: 1 / 2 / span 2; align-self: center; margin: 0px; }
}
@media (hover: none) and (pointer: coarse) {
  .mq-input input, .mq-tags-input, .mq-prefix { font-size: 16px; }
  .mq-input, .mq-tags, .mq-input input { height: 40px; }
  .mq-chip { height: 30px; }
  .mq-chip-x { width: 26px; height: 26px; }
  .mq-tags-input { height: 30px; }
  .mq-btn { height: 36px; }
  .mq-foot::before { height: 56px; }
  .mq-edit { height: 34px; padding: 0px 12px; }
  .mq-step-btn { padding-top: 10px; padding-bottom: 8px; margin: -10px -4px -8px; }
}
@media (prefers-reduced-motion: reduce) {
  .mq *, .mq ::before, .mq ::after { animation-duration: 1ms !important; animation-delay: 0ms !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mq { --mq-card: var(--mq-theme-surface, #1c1c1e); --mq-ink: var(--mq-theme-ink, rgba(255, 255, 255, 0.9)); --mq-strong: var(--mq-theme-ink, #ffffff); --mq-text: var(--mq-theme-muted, rgba(255, 255, 255, 0.62)); --mq-muted: var(--mq-theme-muted, rgba(255, 255, 255, 0.46)); --mq-faint: var(--mq-theme-placeholder, rgba(255, 255, 255, 0.3)); --mq-icon: var(--mq-theme-muted, rgba(255, 255, 255, 0.5)); --mq-line: rgba(255, 255, 255, 0.08); --mq-fill: rgba(255, 255, 255, 0.08); --mq-fill-strong: rgba(255, 255, 255, 0.16); --mq-wash: var(--mq-theme-subtle, rgba(255, 255, 255, 0.04)); --mq-wash-soft: rgba(255, 255, 255, 0.025); --mq-accent: var(--mq-theme-blue, #4fb0fe); --mq-accent-soft: rgba(77, 141, 255, 0.14); --mq-accent-fill: rgba(77, 141, 255, 0.09); --mq-accent-line: rgba(77, 141, 255, 0.5); --mq-ok: var(--mq-theme-green, #5fc88a); --mq-ok-soft: color-mix(in srgb, var(--mq-theme-green, #7dcf9f) 14%, transparent); --mq-danger: var(--mq-theme-red, #ff6b5f); --mq-chip: var(--mq-theme-primary, rgba(255, 255, 255, 0.9)); --mq-chip-hover: rgba(255, 255, 255, 0.8); --mq-on-chip: var(--mq-theme-on-primary, #111113); --mq-white-hover: #232326; --mq-focus: var(--mq-theme-focus, rgba(77, 141, 255, 0.8)); --mq-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --mq-shadow-hover: 0 0 0 0.5px rgba(255, 255, 255, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.4); }
.mq:not([data-agent-tones=reference] *) {
 --mq-card:var(--mui-bg);--mq-strong:var(--mui-text);--mq-ink:var(--mui-text);--mq-text:var(--mui-muted);--mq-muted:var(--mui-muted);--mq-accent:var(--mui-blue);--mq-danger:var(--mui-red);--mq-shadow:var(--mui-shadow)
}
.mq-agent{width:100%;max-width:520px;min-width:0}
.mq-agent .mq-submit-error{overflow-wrap:anywhere}
.mq-toggle{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px}
.mq-toggle button{font:500 12px/18px var(--mui-font);border:0;display:flex;align-items:center;gap:6px;color:var(--mui-muted);background:transparent;cursor:pointer;padding:4px;overflow-wrap:anywhere}
.mq-toggle button:hover{color:var(--mui-text)}
.mq-toggle svg{transition:transform 180ms ease}
.mq-toggle [aria-expanded=true] svg{transform:rotate(90deg)}
.mq-choices[data-list],.mq-agent .mq-choices{grid-template-columns:minmax(0,1fr);grid-auto-flow:row}
.mq-agent .mq-choice-title{white-space:normal;overflow-wrap:anywhere}
.mq-agent .mq-choice-top{display:grid;grid-template-columns:minmax(0,1fr) auto auto}
.mq-agent .mq-review-row{align-items:start}
.mq-agent .mq-radio,.mq-agent .mq-check{grid-column:3}
.mq-check{display:grid;place-items:center;width:14px;height:14px;border-radius:4px;margin-left:auto;box-shadow:inset 0 0 0 1px var(--mq-fill-strong)}
.mq-check .mq-draw{color:var(--mq-accent);width:12px;height:12px}
.mq-choices[data-multi] [aria-checked=true]{box-shadow:0 0 0 .5px var(--mq-accent-line)}
[aria-checked=true] .mq-check{box-shadow:inset 0 0 0 1px var(--mq-accent)}
@container(max-width:360px){
 .mq-agent .mq-foot{gap:6px;flex-wrap:wrap;padding-block:6px}
 .mq-agent .mq-foot::before{display:none}
 .mq-agent .mq-submit-error{order:3;flex:1 0 100%}
 .mq-agent .mq-btn-ghost{padding-inline:6px}
 .mq-agent .mq-btn-ghost .mq-glyph{display:none}
 .mq-agent .mq-edit{padding-inline:4px}
}
@media(prefers-reduced-motion:reduce){.mq-toggle svg{transition:none}}
.mq-heading:focus-visible{border-radius:6px}
.mq-agent .mq-choice-top{grid-template-columns:minmax(0,1fr) auto 14px}
.mq-agent .mq-badge{max-width:none;max-inline-size:110px}
.mq-agent .mq-radio,.mq-agent .mq-check{order:0;grid-row:1}
.mq-agent .mq-btn[aria-disabled=true]{cursor:not-allowed}
.mq-agent .mq-btn[data-busy]{cursor:progress}
`;
