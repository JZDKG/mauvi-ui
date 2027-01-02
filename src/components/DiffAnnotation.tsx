// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, usePendingAction, muiMotion, ActionNote, held, actionLabels, type ActionLabels, type PendingState } from "./shared.js";
import { IconChevronDown, IconFile } from "./icons";

export type AnnotationKind = "fix" | "question" | "nit";

export interface DiffAnnotationLine {
  type: "add" | "del" | "ctx";
  text: string;
  oldNo?: number;
  newNo?: number;
}

export interface DiffAnnotationFile {
  path: string;
  lines: DiffAnnotationLine[];
}

export interface DiffAnnotationNote {
  id: string;
  /** File path this note belongs to */
  file: string;
  /** Index into that file's `lines` array */
  lineIndex: number;
  kind: AnnotationKind;
  text: string;
}

export interface DiffAnnotationLabels extends ActionLabels {
  kindFix?: string;
  kindQuestion?: string;
  kindNit?: string;
  annotate?: (lineNo: number | string) => string;
  kindPickerAria?: string;
  placeholder?: string;
  add?: string;
  cancel?: string;
  composerHint?: string;
  fileToggleAria?: (path: string, expanded: boolean) => string;
  fileStats?: (add: number, del: number) => string;
  lineAdded?: string;
  lineRemoved?: string;
  threadAria?: (count: number) => string;
  summaryEmpty?: string;
  summary?: (total: number, fix: number, question: number, nit: number) => string;
  submit?: string;
  submitted?: string;
  announceAdded?: (kind: string) => string;
  announceSubmitted?: (count: number) => string;
  empty?: string;
}

export interface DiffAnnotationProps {
  files: DiffAnnotationFile[];
  /** Controlled annotations. Omit to let the component keep its own list. */
  annotations?: DiffAnnotationNote[];
  onAddAnnotation?: (file: string, lineIndex: number, kind: AnnotationKind, text: string) => unknown;
  onSubmitRework?: () => unknown;
  labels?: DiffAnnotationLabels;
}

const DEFAULT_LABELS: Required<DiffAnnotationLabels> = {
  ...actionLabels,
  actionFailed: "Could not complete the request. Please try again.",
  kindFix: "Fix",
  kindQuestion: "Question",
  kindNit: "Nit",
  annotate: (n) => `Annotate line ${n}`,
  kindPickerAria: "Annotation type",
  placeholder: "Describe what should change…",
  add: "Add annotation",
  cancel: "Cancel",
  composerHint: "⌘/Ctrl + Enter to add · Esc to cancel",
  fileToggleAria: (path, expanded) => `${expanded ? "Collapse" : "Expand"} ${path}`,
  fileStats: (a, d) => `+${a} −${d}`,
  lineAdded: "Added",
  lineRemoved: "Removed",
  threadAria: (c) => `${c} annotation${c === 1 ? "" : "s"} on this line`,
  summaryEmpty: "No annotations yet. Hover a line and press + to start.",
  summary: (t, f, q, n) => `${t} annotation${t === 1 ? "" : "s"} · ${f} fix · ${q} question${q === 1 ? "" : "s"} · ${n} nit${n === 1 ? "" : "s"}`,
  submit: "Submit rework",
  submitted: "Rework requested",
  announceAdded: (k) => `${k} annotation added`,
  announceSubmitted: (c) => `Rework request submitted with ${c} annotation${c === 1 ? "" : "s"}`,
  empty: "No changed files.",
};

const KINDS: AnnotationKind[] = ["fix", "question", "nit"];
const EASE_OUT = muiMotion.ease.out;

function PlusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

interface ComposerProps {
  state?: PendingState;
  L: Required<DiffAnnotationLabels>;
  kindLabel: (k: AnnotationKind) => string;
  onAdd: (kind: AnnotationKind, text: string) => unknown;
  onCancel: () => void;
}

function Composer({ L, kindLabel, onAdd, onCancel, state }: ComposerProps) {
  const [kind, setKind] = useState<AnnotationKind>("fix");
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const groupId = useId();

  useEffect(() => {
    ref.current?.focus();
  }, []);

  const submit = () => {
    if (held(state)) return;
    const trimmed = text.trim();
    if (trimmed) onAdd(kind, trimmed);
  };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onCancel();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submit();
    }
  };

  const onRadioKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = KINDS[(KINDS.indexOf(kind) + dir + KINDS.length) % KINDS.length];
    setKind(next);
    const group = e.currentTarget.parentElement;
    window.requestAnimationFrame(() => {
      group?.querySelector<HTMLButtonElement>(`[data-kind="${next}"]`)?.focus();
    });
  };

  return (
    <div className="mui-da-composer" onKeyDown={onKey}>
      <div className="mui-da-kinds" role="radiogroup" aria-label={L.kindPickerAria}>
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            data-kind={k}
            aria-checked={kind === k}
            tabIndex={kind === k ? 0 : -1}
            className={`mui-da-kind ${k} ${kind === k ? "on" : ""}`}
            onClick={() => setKind(k)}
            onKeyDown={onRadioKey}
          >
            {kindLabel(k)}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        id={`${groupId}-t`}
        className="mui-da-input"
        readOnly={state === "busy"}
        rows={2}
        value={text}
        placeholder={L.placeholder}
        aria-label={L.placeholder}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mui-da-composer-foot">
        <span className="mui-da-hint">{L.composerHint}</span>
        <button type="button" className="mui-da-btn" onClick={onCancel}>
          {L.cancel}
        </button>
        <button type="button" className="mui-da-btn primary" disabled={!text.trim()} {...held(state)}
 onClick={submit}>
          {L.add}
        </button>
      </div>
    </div>
  );
}

export function DiffAnnotation(props: DiffAnnotationProps) {
  // Line indexes only identify a note within one version of the diff.
  return <Review key={JSON.stringify(props.files)} {...props} />;
}

function Review({ files, annotations, onAddAnnotation, onSubmitRework, labels }: DiffAnnotationProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [composer, setComposer] = useState<string | null>(null);
  const [localNotes, setLocalNotes] = useState<DiffAnnotationNote[]>([]);
  const [submittedNotes, setSubmittedNotes] = useState<string>();
  const action = usePendingAction({ until: JSON.stringify(annotations ?? localNotes) });
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [announce, setAnnounce] = useState("");
  const seq = useRef(0);

  const notes = useMemo(() => {
    const sizes = new Map(files.map((file) => [file.path, file.lines.length]));
    return (annotations ?? localNotes).filter((n) =>
      Number.isInteger(n.lineIndex) && n.lineIndex >= 0 && n.lineIndex < (sizes.get(n.file) ?? 0));
  }, [annotations, localNotes, files]);
  const revision = JSON.stringify(notes);
  const submitted = submittedNotes === revision;
  // A submission covers one set of notes. Changing them makes its answer out of date.
  const submission = usePendingAction({ until: revision, of: revision });
  const kindLabel = (k: AnnotationKind) => (k === "fix" ? L.kindFix : k === "question" ? L.kindQuestion : L.kindNit);

  const byLine = useMemo(() => {
    const map = new Map<string, DiffAnnotationNote[]>();
    for (const n of notes) {
      const key = `${n.file}\u0000${n.lineIndex}`;
      const list = map.get(key);
      if (list) list.push(n);
      else map.set(key, [n]);
    }
    return map;
  }, [notes]);

  const counts = useMemo(() => {
    let fix = 0;
    let question = 0;
    let nit = 0;
    for (const n of notes) {
      if (n.kind === "fix") fix += 1;
      else if (n.kind === "question") question += 1;
      else nit += 1;
    }
    return { fix, question, nit, total: notes.length };
  }, [notes]);

  const closeComposer = () => {
    setComposer(null);
    trigger.current?.focus({ preventScroll: true });
  };

  const toggleFile = (path: string) => {
    if (composer?.startsWith(path + "\u0000")) setComposer(null);
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const addNote = (file: string, lineIndex: number, kind: AnnotationKind, text: string) => {
    action.run(() => onAddAnnotation ? onAddAnnotation(file, lineIndex, kind, text) : true, () => {
      if (annotations === undefined) {
        const id = `local-${++seq.current}`;
        setLocalNotes((prev) => [...prev, { id, file, lineIndex, kind, text }]);
      }
      closeComposer();
      setAnnounce(L.announceAdded(kindLabel(kind)));
    });
  };

  const handleSubmit = () => {
    if (!onSubmitRework || !notes.length || submitted || composer) return;
    submission.run(onSubmitRework, () => {
      setSubmittedNotes(revision);
      setAnnounce(L.announceSubmitted(counts.total));
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        className="mui-anim mui-da"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="DiffAnnotation" css={css} />
        <span className="mui-da-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {files.length === 0 && <p className="mui-da-empty">{L.empty}</p>}

        {files.map((file) => {
          const isCollapsed = collapsed.has(file.path);
          let add = 0;
          let del = 0;
          for (const l of file.lines) {
            if (l.type === "add") add += 1;
            else if (l.type === "del") del += 1;
          }
          return (
            <div className="mui-da-file" key={file.path}>
              <button
                type="button"
                className="mui-da-file-head"
                aria-expanded={!isCollapsed}
                disabled={action.busy}
                title={L.fileToggleAria(file.path, !isCollapsed)}
                onClick={() => toggleFile(file.path)}
              >
                <span className={`mui-da-chev ${isCollapsed ? "" : "open"}`}>
                  <IconChevronDown size={14} />
                </span>
                <IconFile size={14} />
                <span className="mui-da-path">{file.path}</span>
                <span className="mui-da-stats">
                  <span className="add">+{add}</span> <span className="del">−{del}</span>
                </span>
              </button>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    key="body"
                    className="mui-da-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
                  >
                    <div className="mui-da-scroll">
                      {file.lines.map((line, i) => {
                        const key = `${file.path}\u0000${i}`;
                        const thread = byLine.get(key) ?? [];
                        const composerKey = `${file.path}\u0000${i}`;
                        const composing = composer === composerKey;
                        const lineNo = line.newNo ?? line.oldNo ?? i + 1;
                        return (
                          <div className="mui-da-block" key={i}>
                            <div className={`mui-da-line ${line.type} ${thread.length ? "has-notes" : ""}`}>
                              <button
                                type="button"
                                className="mui-da-plus"
                                aria-label={L.annotate(lineNo)}
                                aria-expanded={composing}
                                disabled={action.busy || (annotations !== undefined && !onAddAnnotation)}
                                onClick={(event) => {
                                  trigger.current = event.currentTarget;
                                  setComposer(composing ? null : composerKey);
                                }}
                              >
                                <PlusIcon />
                              </button>
                              <span className="mui-da-no" aria-hidden="true">{line.oldNo ?? ""}</span>
                              <span className="mui-da-no" aria-hidden="true">{line.newNo ?? ""}</span>
                              <span className="mui-da-sign" aria-label={line.type === "add" ? L.lineAdded : line.type === "del" ? L.lineRemoved : undefined}>
                                {line.type === "add" ? "+" : line.type === "del" ? "−" : ""}
                              </span>
                              <code className="mui-da-text">{line.text || " "}</code>
                            </div>

                            {thread.length > 0 && (
                              <ul className="mui-da-thread" aria-label={L.threadAria(thread.length)}>
                                <AnimatePresence initial={false}>
                                  {thread.map((n) => (
                                    <motion.li
                                      key={n.id}
                                      className={`mui-da-note ${n.kind}`}
                                      initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                                      animate={{ opacity: 1, height: "auto" }}
                                      exit={{ opacity: 0, height: 0 }}
                                      transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                                    >
                                      <div className="mui-da-note-in">
                                        <span className={`mui-da-tag ${n.kind}`}>{kindLabel(n.kind)}</span>
                                        <span className="mui-da-note-text">{n.text}</span>
                                      </div>
                                    </motion.li>
                                  ))}
                                </AnimatePresence>
                              </ul>
                            )}

                            <AnimatePresence initial={false}>
                              {composing && (
                                <motion.div
                                  key="composer"
                                  className="mui-da-composer-wrap"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                                >
                                  <Composer
                                    L={L}
                                    kindLabel={kindLabel}
                                    onAdd={(k, t) => addNote(file.path, i, k, t)}
                                    onCancel={closeComposer}
                                    state={action.state}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        <ActionNote state={submission.state ?? action.state} labels={L} />
        <div className="mui-da-foot">
          <span className="mui-da-summary">
            {counts.total === 0 ? L.summaryEmpty : L.summary(counts.total, counts.fix, counts.question, counts.nit)}
          </span>
          <button
            type="button"
            className="mui-da-btn primary"
            disabled={!onSubmitRework || counts.total === 0 || submitted || !!composer || action.busy}
            {...held(submission.state)}
            onClick={handleSubmit}
          >
            {submitted ? L.submitted : L.submit}
          </button>
        </div>
      </motion.section>
    </MotionConfig>
  );
}

const css = `
.mui-da{
  container:mui-da / inline-size;
  --mui-da-add-bg:rgba(22,163,74,.09);
  --mui-da-del-bg:rgba(220,38,38,.08);
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
:is(.dark,[data-theme="dark"]) .mui-da{--mui-da-add-bg:rgba(34,197,94,.12);--mui-da-del-bg:rgba(248,113,113,.12);}
.mui-da-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-da-empty{margin:0;padding:28px 16px;text-align:center;color:var(--mui-muted)}
.mui-da-file + .mui-da-file{border-top:1px solid var(--mui-border)}
.mui-da-file-head{
  display:flex;align-items:center;gap:8px;width:100%;padding:9px 14px;
  border:0;background:var(--mui-surface);color:var(--mui-icon);font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-file-head:hover{background:var(--mui-surface-2)}
.mui-da-file-head:focus-visible,.mui-da-plus:focus-visible,.mui-da-kind:focus-visible,.mui-da-btn:focus-visible,.mui-da-input:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-da-chev{display:inline-flex;transition:transform var(--mui-dur-base) var(--mui-ease-out);transform:rotate(-90deg);color:var(--mui-faint)}
.mui-da-chev.open{transform:none}
.mui-da-path{flex:1;min-width:0;font:var(--mui-weight-medium) 12.5px/1.4 var(--mui-mono);color:var(--mui-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-da-stats{font:var(--mui-weight-medium) 12px/1 var(--mui-mono);white-space:nowrap}
.mui-da-stats .add{color:var(--mui-green-text)}
.mui-da-stats .del{color:var(--mui-red)}
.mui-da-body{overflow:hidden}
.mui-da-scroll{overflow-x:auto;border-top:1px solid var(--mui-border)}
.mui-da-block{min-width:max-content}
.mui-da-thread,.mui-da-composer-wrap{position:sticky;left:0;width:100cqi;max-width:100%}
@container mui-da (max-width:480px){
  .mui-da-thread .mui-da-note-in,.mui-da-composer-wrap .mui-da-composer{margin-inline:8px}
  .mui-da-note-in{flex-wrap:wrap}
  .mui-da-kinds{flex-wrap:wrap}
  .mui-da-composer{grid-template-columns:minmax(0,1fr)}
}
.mui-da-line{
  display:grid;grid-template-columns:30px 38px 38px 18px 1fr;align-items:stretch;
  font:12px/26px var(--mui-mono);
}
.mui-da-line.add{background:var(--mui-da-add-bg)}
.mui-da-line.del{background:var(--mui-da-del-bg)}
.mui-da-line:hover{background:var(--mui-surface-2)}
.mui-da-line.add:hover{background:color-mix(in srgb,var(--mui-green) 16%,var(--mui-panel))}
.mui-da-line.del:hover{background:color-mix(in srgb,var(--mui-red) 14%,var(--mui-panel))}
.mui-da-no{padding-right:8px;text-align:right;color:var(--mui-faint);user-select:none;font-variant-numeric:tabular-nums}
.mui-da-sign{text-align:center;user-select:none;color:var(--mui-muted)}
.mui-da-line.add .mui-da-sign{color:var(--mui-green-text)}
.mui-da-line.del .mui-da-sign{color:var(--mui-red)}
.mui-da-text{font:inherit;white-space:pre;padding-right:16px}
.mui-da-plus{
  display:inline-flex;align-items:center;justify-content:center;align-self:center;
  width:26px;height:26px;margin-left:2px;padding:0;border:4px solid transparent;border-radius:9px;
  background:var(--mui-blue) padding-box;color:var(--mui-primary-text);cursor:pointer;opacity:0;
  transition:opacity var(--mui-dur-instant) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-da-line:hover .mui-da-plus,.mui-da-plus:focus-visible,.mui-da-plus[aria-expanded="true"],.mui-da-line.has-notes .mui-da-plus{opacity:1}
@media (hover:hover){.mui-da-line.has-notes:not(:hover) .mui-da-plus:not(:focus-visible):not([aria-expanded="true"]){opacity:.65}}
.mui-da-plus:active{transform:scale(.9)}
@media (hover:none){
  .mui-da-line .mui-da-plus{opacity:1}
  .mui-da-line .mui-da-plus:not(:focus-visible):not([aria-expanded="true"]){
    background:var(--mui-blue-soft) padding-box;color:var(--mui-blue);opacity:1;
  }
}

.mui-da-thread{list-style:none;margin:0;padding:0}
.mui-da-note{overflow:hidden}
.mui-da-note-in{
  display:flex;align-items:flex-start;gap:8px;margin:4px 12px 4px 64px;padding:7px 10px;
  border:1px solid var(--mui-border);border-left-width:3px;border-radius:8px;background:var(--mui-panel);
  font:13px/1.5 var(--mui-font);white-space:normal;max-width:560px;
}
.mui-da-note.fix .mui-da-note-in{border-left-color:var(--mui-red)}
.mui-da-note.question .mui-da-note-in{border-left-color:var(--mui-blue)}
.mui-da-note.nit .mui-da-note-in{border-left-color:var(--mui-amber)}
.mui-da-note-text{flex:1;min-width:0;word-break:break-word}
.mui-da-tag{flex:none;padding:0 8px;border-radius:999px;font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-da-tag.fix{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-da-tag.question{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-da-tag.nit{background:var(--mui-amber-soft);color:var(--mui-amber)}

.mui-da-composer-wrap{overflow:hidden}
.mui-da-composer{
  display:grid;gap:8px;margin:6px 12px 8px 64px;padding:10px;max-width:560px;
  border:1px solid var(--mui-border-strong);border-radius:10px;background:var(--mui-panel);box-shadow:var(--mui-shadow-sm);
  font:13px/1.5 var(--mui-font);white-space:normal;
}
.mui-da-kinds{display:inline-flex;gap:4px}
.mui-da-kind{
  padding:2px 11px;border:1px solid var(--mui-border);border-radius:999px;background:var(--mui-bg);color:var(--mui-muted);
  font:var(--mui-weight-medium) 12px/20px var(--mui-font);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-kind:hover{background:var(--mui-surface-2)}
.mui-da-kind.on.fix{background:var(--mui-red-soft);color:var(--mui-red);border-color:color-mix(in srgb,var(--mui-red) 35%,var(--mui-border))}
.mui-da-kind.on.question{background:var(--mui-blue-soft);color:var(--mui-blue);border-color:color-mix(in srgb,var(--mui-blue) 35%,var(--mui-border))}
.mui-da-kind.on.nit{background:var(--mui-amber-soft);color:var(--mui-amber);border-color:color-mix(in srgb,var(--mui-amber) 40%,var(--mui-border))}
.mui-da-input{
  width:100%;resize:vertical;min-height:48px;padding:8px 10px;border:1px solid var(--mui-border);border-radius:8px;
  background:var(--mui-bg);color:var(--mui-text);font:13px/1.5 var(--mui-font);
}
.mui-da-input:focus-visible{outline-offset:0;border-color:var(--mui-blue)}
.mui-da-composer-foot{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.mui-da-hint{flex:1;min-width:120px;font-size:11px;color:var(--mui-faint)}

.mui-da-foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--mui-border);background:var(--mui-surface)}
.mui-da-summary{flex:1;min-width:160px;font-size:12.5px;color:var(--mui-muted)}
.mui-da-btn{
  display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 12px;
  border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-da-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-da-btn:active:not(:disabled){transform:scale(.97)}
.mui-da-btn:disabled{opacity:.5;cursor:not-allowed}
.mui-da-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-da-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.88}
`;
