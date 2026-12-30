// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconChevronLeft, IconChevronRight, IconX } from "./icons";

export type QuestionWizardVariant = "question" | "plan" | "decision";

export interface WizardOption {
  id: string;
  label: string;
  description?: string;
}

export interface WizardQuestion {
  id: string;
  title: string;
  description?: string;
  options?: WizardOption[];
  /** Show the "in my own words" row. Defaults to true when there are no options. */
  allowFreeText?: boolean;
  required?: boolean;
}

export interface WizardAnswer {
  questionId: string;
  /** Selected option id (mutually exclusive with `text`) */
  optionId?: string;
  /** Free-text answer */
  text?: string;
  skipped?: boolean;
}

export interface QuestionWizardLabels {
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
  variant?: QuestionWizardVariant;
  /** Heading shown beside the variant badge */
  title?: string;
  onSubmit: (answers: WizardAnswer[]) => void;
  onSkip?: (id: string) => void;
  onCancel?: () => void;
  submitting?: boolean;
  labels?: QuestionWizardLabels;
}

const DEFAULT_LABELS: Required<QuestionWizardLabels> = {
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

type Draft = { optionId?: string; text?: string };

function isAnswered(d: Draft | undefined): boolean {
  return !!d && (!!d.optionId || !!d.text?.trim());
}

export function QuestionWizard({
  questions,
  variant = "question",
  title,
  onSubmit,
  onSkip,
  onCancel,
  submitting = false,
  labels,
}: QuestionWizardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();
  const uid = useId();
  const total = questions.length;
  const reviewIndex = total; // final step

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [maxStep, setMaxStep] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const [announce, setAnnounce] = useState("");
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const firstRender = useRef(true);

  const q = step < total ? questions[step] : undefined;
  const draft = q ? drafts[q.id] : undefined;
  const answeredCount = questions.filter((x) => isAnswered(drafts[x.id])).length;

  // Move focus to the step heading & announce when the step changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (done) return;
    headingRef.current?.focus({ preventScroll: true });
    if (step < total) setAnnounce(L.announceStep(step + 1, total, questions[step].title));
    else setAnnounce(L.reviewTitle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, done]);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(reviewIndex, next));
    if (clamped === step) return;
    setDir(clamped > step ? 1 : -1);
    setStep(clamped);
    setMaxStep((m) => Math.max(m, clamped));
  };

  const selectOption = (qid: string, optionId: string) => {
    setSkipped((s) => ({ ...s, [qid]: false }));
    setDrafts((d) => ({ ...d, [qid]: { optionId } }));
  };
  const setText = (qid: string, text: string) => {
    setSkipped((s) => ({ ...s, [qid]: false }));
    setDrafts((d) => ({ ...d, [qid]: text ? { text } : {} }));
  };

  const canAdvance = !q || !q.required || isAnswered(draft);

  const handleSkip = () => {
    if (!q || q.required) return;
    setSkipped((s) => ({ ...s, [q.id]: true }));
    setDrafts((d) => ({ ...d, [q.id]: {} }));
    onSkip?.(q.id);
    goTo(step + 1);
  };

  const handleSubmit = () => {
    if (submitting) return;
    const answers: WizardAnswer[] = questions.map((x) => {
      const d = drafts[x.id];
      if (d?.optionId) return { questionId: x.id, optionId: d.optionId };
      if (d?.text?.trim()) return { questionId: x.id, text: d.text.trim() };
      return { questionId: x.id, skipped: true };
    });
    onSubmit(answers);
    setDone(true);
    setAnnounce(L.announceSubmitted);
  };

  const answerText = (x: WizardQuestion): { text: string; muted: boolean } => {
    const d = drafts[x.id];
    if (d?.optionId) {
      const o = x.options?.find((opt) => opt.id === d.optionId);
      return { text: o?.label ?? d.optionId, muted: false };
    }
    if (d?.text?.trim()) return { text: d.text.trim(), muted: false };
    return { text: skipped[x.id] ? L.skippedValue : L.unansweredValue, muted: true };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (done) return;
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
        selectOption(q.id, opt.id);
      }
    }
  };

  const variantLabel =
    variant === "plan" ? L.variantPlan : variant === "decision" ? L.variantDecision : L.variantQuestion;

  const slide = reduceMotion ? 0 : 28;

  const renderQuestion = (x: WizardQuestion) => {
    const d = drafts[x.id];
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
                  onClick={() => selectOption(x.id, o.id)}
                >
                  <span className="mui-qw-num" aria-hidden="true">
                    {on ? <IconCheck size={12} /> : i + 1}
                  </span>
                  <span className="mui-qw-opt-body">
                    <span className="mui-qw-opt-label">{o.label}</span>
                    {o.description && <span className="mui-qw-opt-desc">{o.description}</span>}
                  </span>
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
              onChange={(e) => setText(x.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && isAnswered(drafts[x.id])) {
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
              <span className="mui-qw-num small" aria-hidden="true">{i + 1}</span>
              <span className="mui-qw-sum-body">
                <span className="mui-qw-sum-q">{x.title}</span>
                <span className={`mui-qw-sum-a${a.muted ? " muted" : ""}`}>{a.text}</span>
              </span>
              <button type="button" className="mui-qw-link" onClick={() => goTo(i)} aria-label={`${L.edit}: ${x.title}`}>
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
        <style>{muiTokens + css}</style>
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
                <button type="button" className="mui-qw-link" onClick={() => { setDone(false); goTo(reviewIndex); }}>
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
                  <button type="button" className="mui-qw-x" onClick={onCancel} aria-label={L.cancel}>
                    <IconX size={14} />
                  </button>
                )}
              </div>

              <ol className="mui-qw-dots">
                {Array.from({ length: total + 1 }, (_, i) => {
                  const state: "done" | "current" | "todo" = i === step ? "current" : i < step ? "done" : "todo";
                  const label = i < total ? questions[i].title : L.reviewTitle;
                  const reachable = i <= maxStep;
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

              <div className="mui-qw-stage">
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

              <div className="mui-qw-foot">
                <button type="button" className="mui-qw-btn ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || submitting}>
                  <IconChevronLeft size={13} />
                  <span>{L.back}</span>
                </button>
                <span className="mui-qw-spacer" />
                {q && !q.required && (
                  <button type="button" className="mui-qw-btn ghost" onClick={handleSkip}>
                    {L.skip}
                  </button>
                )}
                {q ? (
                  <button type="button" className="mui-qw-btn primary" disabled={!canAdvance} onClick={() => goTo(step + 1)}>
                    <span>{step === total - 1 ? L.review : L.next}</span>
                    <IconChevronRight size={13} />
                  </button>
                ) : (
                  <button type="button" className="mui-qw-btn primary" disabled={submitting} onClick={handleSubmit}>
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
  --mui-qw-accent:var(--mui-blue);
  --mui-qw-accent-soft:var(--mui-blue-soft);
  --mui-qw-accent-fg:#ffffff;
  --mui-qw-badge-fg:var(--mui-blue);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-qw{--mui-qw-accent-fg:#111111}
.mui-qw.v-plan{--mui-qw-accent:var(--mui-purple);--mui-qw-accent-soft:var(--mui-purple-soft);--mui-qw-badge-fg:var(--mui-purple)}
.mui-qw.v-decision{--mui-qw-accent:#b45309;--mui-qw-accent-soft:var(--mui-amber-soft);--mui-qw-badge-fg:#b45309}
[data-theme="dark"] .mui-qw.v-decision{--mui-qw-accent:var(--mui-amber);--mui-qw-badge-fg:var(--mui-amber)}
.mui-qw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-qw-head{display:flex;align-items:center;gap:8px;padding:12px 15px 0}
.mui-qw-badge{
  display:inline-flex;align-items:center;height:21px;padding:0 8px;border-radius:99px;
  background:var(--mui-qw-accent-soft);color:var(--mui-qw-badge-fg);font-size:11px;font-weight:600;
  border:1px solid color-mix(in srgb,var(--mui-qw-accent) 28%,transparent);
}
.mui-qw-title{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-qw-progress-text{margin-left:auto;font:600 11.5px/1 var(--mui-mono);color:var(--mui-muted);font-variant-numeric:tabular-nums}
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
.mui-qw-dot::after{content:"";position:absolute;inset:-8px 0}
.mui-qw-dot.done{background:color-mix(in srgb,var(--mui-qw-accent) 45%,var(--mui-surface-2))}
.mui-qw-dot.current{background:var(--mui-qw-accent)}
.mui-qw-dot:disabled{cursor:default}

.mui-qw-stage{padding:14px 15px 4px;overflow:hidden}
.mui-qw-q{margin:0;font:600 15px/1.4 var(--mui-font);color:var(--mui-text);outline:none}
.mui-qw-req{margin-left:8px;padding:1px 6px;border-radius:5px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:10.5px;font-weight:600;vertical-align:middle}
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
.mui-qw-opt.on .mui-qw-num{background:var(--mui-qw-accent);color:var(--mui-qw-accent-fg)}
.mui-qw-opt-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mui-qw-opt-label{font-weight:600}
.mui-qw-opt-desc{color:var(--mui-muted);font-size:12.5px}
.mui-qw-kbd{
  flex:none;align-self:center;min-width:20px;height:20px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-surface);
  color:var(--mui-muted);font:600 10.5px/1 var(--mui-mono);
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

.mui-qw-foot{display:flex;align-items:center;gap:8px;padding:12px 15px 14px}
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
@media (max-width:480px){
  .mui-qw-kbd{display:none}
  .mui-qw-hint{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-qw-btn:active:not(:disabled){transform:none}
}
`;
