// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconChevronDown } from "./icons";

export interface PromptVariable {
  name: string;
  value: string;
}

export interface PromptVersion {
  version: string;
  label?: string;
  content: string;
}

export interface PromptEditorLabels {
  title?: string;
  templateHeading?: string;
  editorAria?: string;
  variablesHeading?: (count: number) => string;
  noVariables?: string;
  variableInputAria?: (name: string) => string;
  variablePlaceholder?: (name: string) => string;
  previewHeading?: string;
  compareDiff?: string;
  hideDiff?: string;
  diffHeading?: (fromVer: string, toVer: string) => string;
  diffIdentical?: string;
  varsStat?: (count: number) => string;
  charsStat?: (chars: number) => string;
  tokensStat?: (tokens: number) => string;
}

export interface PromptEditorProps {
  title?: string;
  /** Controlled prompt template value */
  value?: string;
  /** Initial prompt template value when uncontrolled */
  defaultValue?: string;
  /** Variable sample values shown in the sidebar */
  variables?: PromptVariable[];
  /** Current version tag, e.g. "v2.4" */
  version?: string;
  /** Version history used for inline diff comparison */
  versions?: PromptVersion[];
  /** Whether the version diff drawer starts open */
  defaultDiffOpen?: boolean;
  onChange?: (value: string) => void;
  onVariablesChange?: (variables: PromptVariable[]) => void;
  labels?: PromptEditorLabels;
}

const DEFAULT_LABELS: Required<PromptEditorLabels> = {
  title: "System Prompt",
  templateHeading: "Template",
  editorAria: "Prompt template editor",
  variablesHeading: (count) => `Variables (${count})`,
  noVariables: "Type {{name}} in the prompt to add a dynamic variable.",
  variableInputAria: (name) => `Sample value for ${name}`,
  variablePlaceholder: (name) => `Enter ${name}…`,
  previewHeading: "Resolved Preview",
  compareDiff: "Compare diff",
  hideDiff: "Hide diff",
  diffHeading: (fromVer, toVer) => `Changes from ${fromVer} → ${toVer}`,
  diffIdentical: "No line differences against previous revision.",
  varsStat: (count) => `${count} ${count === 1 ? "variable" : "variables"}`,
  charsStat: (chars) => `${chars} chars`,
  tokensStat: (tokens) => `~${tokens} tokens`,
};

const DEFAULT_PROMPT = [
  "You are a {{role}} working inside repository {{repo_name}}.",
  "Keep diffs minimal, verify every edge case, and format your final report as {{output_format}}.",
].join("\n");

const DEFAULT_VARIABLES: PromptVariable[] = [
  { name: "role", value: "Staff TypeScript Reviewer" },
  { name: "repo_name", value: "mauvi-ui" },
  { name: "output_format", value: "concise Markdown bullets" },
];

const DEFAULT_VERSIONS: PromptVersion[] = [
  {
    version: "v2.3",
    label: "Previous",
    content: [
      "You are a {{role}} reviewing changes in {{repo_name}}.",
      "Summarize any findings as plain text.",
    ].join("\n"),
  },
  {
    version: "v2.4",
    label: "Current",
    content: DEFAULT_PROMPT,
  },
];

const VAR_RE = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
const TONES = ["blue", "purple", "green", "amber"] as const;
const EASE_OUT = muiMotion.ease.out;

function extractVariableNames(template: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  VAR_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = VAR_RE.exec(template)) !== null) {
    const name = m[1];
    if (!seen.has(name)) {
      seen.add(name);
      ordered.push(name);
    }
  }
  return ordered;
}

function estimateTokens(text: string): number {
  if (!text) return 0;
  let cjk = 0;
  let rest = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x4e00 && code <= 0x9fff) cjk += 1;
    else rest += 1;
  }
  return Math.max(1, Math.round(cjk * 1.4 + rest / 3.8));
}

interface DiffRow {
  type: "ctx" | "add" | "del";
  text: string;
}

function computeLineDiff(before: string, after: string): DiffRow[] {
  const a = before.split("\n");
  const b = after.split("\n");
  const m = a.length;
  const n = b.length;

  // LCS matrix for clean line-level diff
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rows.push({ type: "ctx", text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "del", text: a[i] });
      i++;
    } else {
      rows.push({ type: "add", text: b[j] });
      j++;
    }
  }
  while (i < m) rows.push({ type: "del", text: a[i++] });
  while (j < n) rows.push({ type: "add", text: b[j++] });
  return rows;
}

export function PromptEditor({
  title,
  value: valueProp,
  defaultValue = DEFAULT_PROMPT,
  variables: variablesProp = DEFAULT_VARIABLES,
  version: versionProp,
  versions: versionsProp = DEFAULT_VERSIONS,
  defaultDiffOpen = false,
  onChange,
  onVariablesChange,
  labels,
}: PromptEditorProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();
  const uid = useId();

  const [text, setText] = useState<string>(valueProp ?? defaultValue);
  const [varValues, setVarValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    variablesProp.forEach((v) => {
      map[v.name] = v.value;
    });
    return map;
  });
  const [diffOpen, setDiffOpen] = useState<boolean>(defaultDiffOpen);
  const [focusedVar, setFocusedVar] = useState<string | null>(null);

  useEffect(() => {
    if (valueProp !== undefined) setText(valueProp);
  }, [valueProp]);

  useEffect(() => {
    const map: Record<string, string> = {};
    variablesProp.forEach((v) => {
      map[v.name] = v.value;
    });
    setVarValues((prev) => ({ ...prev, ...map }));
  }, [variablesProp]);

  const detectedVars = useMemo(() => extractVariableNames(text), [text]);

  const toneMap = useMemo(() => {
    const map = new Map<string, (typeof TONES)[number]>();
    detectedVars.forEach((v, i) => {
      map.set(v, TONES[i % TONES.length]);
    });
    return map;
  }, [detectedVars]);

  const handleTextChange = (next: string) => {
    if (valueProp === undefined) setText(next);
    onChange?.(next);
  };

  const handleVarEdit = (name: string, nextVal: string) => {
    const nextMap = { ...varValues, [name]: nextVal };
    setVarValues(nextMap);
    onVariablesChange?.(
      detectedVars.map((n) => ({ name: n, value: nextMap[n] ?? "" })),
    );
  };

  // Tokenize template for backdrop highlight (exact 1:1 glyph metrics with textarea)
  const highlightedTemplate = useMemo<ReactNode[]>(() => {
    const out: ReactNode[] = [];
    let last = 0;
    let k = 0;
    VAR_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = VAR_RE.exec(text)) !== null) {
      if (m.index > last) {
        out.push(text.slice(last, m.index));
      }
      const rawToken = m[0];
      const varName = m[1];
      const tone = toneMap.get(varName) ?? "blue";
      const isFocused = focusedVar === varName;
      out.push(
        <mark
          key={k++}
          className={`mui-pe-tok tone-${tone} ${isFocused ? "is-focus" : ""}`}
        >
          {rawToken}
        </mark>,
      );
      last = m.index + rawToken.length;
    }
    if (last < text.length) {
      out.push(text.slice(last));
    }
    // Preserve trailing newline height parity with textarea
    if (text.endsWith("\n") || text.length === 0) {
      out.push("\n");
    }
    return out;
  }, [text, toneMap, focusedVar]);

  // Real-time resolved preview nodes
  const resolvedPreview = useMemo<{ nodes: ReactNode[]; plain: string }>(() => {
    const nodes: ReactNode[] = [];
    const plainParts: string[] = [];
    let last = 0;
    let k = 0;
    VAR_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = VAR_RE.exec(text)) !== null) {
      if (m.index > last) {
        const chunk = text.slice(last, m.index);
        nodes.push(chunk);
        plainParts.push(chunk);
      }
      const varName = m[1];
      const tone = toneMap.get(varName) ?? "blue";
      const sample = varValues[varName]?.trim() ? varValues[varName] : `{{${varName}}}`;
      const isFocused = focusedVar === varName;
      nodes.push(
        <span
          key={k++}
          className={`mui-pe-pill tone-${tone} ${isFocused ? "is-focus" : ""}`}
        >
          {sample}
        </span>,
      );
      plainParts.push(sample);
      last = m.index + m[0].length;
    }
    if (last < text.length) {
      const tail = text.slice(last);
      nodes.push(tail);
      plainParts.push(tail);
    }
    return { nodes, plain: plainParts.join("") };
  }, [text, toneMap, varValues, focusedVar]);

  const currentVersionTag =
    versionProp ?? versionsProp[versionsProp.length - 1]?.version ?? "v1.0";
  const prevVersionObj =
    versionsProp.length >= 2
      ? versionsProp[versionsProp.length - 2]
      : versionsProp[0];
  const diffRows = useMemo(
    () => (prevVersionObj ? computeLineDiff(prevVersionObj.content, text) : []),
    [prevVersionObj, text],
  );
  const hasDiffChanges = diffRows.some((r) => r.type !== "ctx");

  const charCount = resolvedPreview.plain.length;
  const tokenEst = estimateTokens(resolvedPreview.plain);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-pe"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <style>{muiTokens + css}</style>

        {/* Header: title, version badge, and diff comparison toggle */}
        <div className="mui-pe-head">
          <span className="mui-pe-title">{title ?? L.title}</span>
          <span className="mui-pe-ver">{currentVersionTag}</span>
          <span className="mui-pe-spacer" />
          {prevVersionObj && (
            <button
              type="button"
              className={`mui-pe-diff-btn ${diffOpen ? "active" : ""}`}
              aria-expanded={diffOpen}
              onClick={() => setDiffOpen((o) => !o)}
            >
              <span>{diffOpen ? L.hideDiff : L.compareDiff}</span>
              <IconChevronDown
                size={13}
                className={`mui-pe-chev ${diffOpen ? "open" : ""}`}
              />
            </button>
          )}
        </div>

        {/* Collapsible version diff drawer */}
        <AnimatePresence initial={false}>
          {diffOpen && prevVersionObj && (
            <motion.div
              key="pe-diff"
              initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
              style={{ overflow: "hidden" }}
            >
              <div className="mui-pe-diff">
                <div className="mui-pe-diff-title">
                  {L.diffHeading(prevVersionObj.version, currentVersionTag)}
                </div>
                {!hasDiffChanges ? (
                  <div className="mui-pe-diff-empty">{L.diffIdentical}</div>
                ) : (
                  <div className="mui-pe-diff-lines">
                    {diffRows.map((row, idx) => (
                      <div key={idx} className={`mui-pe-diff-row ${row.type}`}>
                        <span className="mui-pe-diff-sign" aria-hidden="true">
                          {row.type === "add" ? "+" : row.type === "del" ? "−" : " "}
                        </span>
                        <span className="mui-pe-diff-text">{row.text || "\u00a0"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main body: template editor + live resolved preview on left, variable inputs sidebar on right */}
        <div className="mui-pe-grid">
          <div className="mui-pe-main">
            <div className="mui-pe-subhead">
              <label htmlFor={`${uid}-editor`} className="mui-pe-micro">
                {L.templateHeading}
              </label>
            </div>

            <div className="mui-pe-editor-scroll">
              <div className="mui-pe-overlay-stack">
                <div className="mui-pe-backdrop" aria-hidden="true">
                  {highlightedTemplate}
                </div>
                <textarea
                  id={`${uid}-editor`}
                  name="prompt-template"
                  value={text}
                  aria-label={L.editorAria}
                  spellCheck={false}
                  className="mui-pe-textarea"
                  onChange={(e) => handleTextChange(e.target.value)}
                />
              </div>
            </div>

            <div className="mui-pe-preview-wrap">
              <div className="mui-pe-micro">{L.previewHeading}</div>
              <div className="mui-pe-preview">{resolvedPreview.nodes}</div>
            </div>
          </div>

          {/* Variables sidebar */}
          <aside className="mui-pe-vars" aria-label={L.variablesHeading(detectedVars.length)}>
            <div className="mui-pe-micro">{L.variablesHeading(detectedVars.length)}</div>
            {detectedVars.length === 0 ? (
              <p className="mui-pe-vars-empty">{L.noVariables}</p>
            ) : (
              <div className="mui-pe-var-list">
                {detectedVars.map((varName) => {
                  const tone = toneMap.get(varName) ?? "blue";
                  const inputId = `${uid}-var-${varName}`;
                  return (
                    <div key={varName} className="mui-pe-var-item">
                      <label htmlFor={inputId} className={`mui-pe-var-tag tone-${tone}`}>
                        {`{{${varName}}}`}
                      </label>
                      <input
                        id={inputId}
                        name={`var-${varName}`}
                        type="text"
                        value={varValues[varName] ?? ""}
                        placeholder={L.variablePlaceholder(varName)}
                        aria-label={L.variableInputAria(varName)}
                        className="mui-pe-var-input"
                        onFocus={() => setFocusedVar(varName)}
                        onBlur={() => setFocusedVar((cur) => (cur === varName ? null : cur))}
                        onChange={(e) => handleVarEdit(varName, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>

        {/* Footer: variable count, character count, and estimated tokens */}
        <div className="mui-pe-foot">
          <span>{L.varsStat(detectedVars.length)}</span>
          <span className="mui-pe-dot" aria-hidden="true">·</span>
          <span>{L.charsStat(charCount)}</span>
          <span className="mui-pe-dot" aria-hidden="true">·</span>
          <span className="mui-pe-tokens">{L.tokensStat(tokenEst)}</span>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-pe,.mui-pe *{box-sizing:border-box}
.mui-pe{
  --mui-pe-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-pe{--mui-pe-amber-text:var(--mui-amber)}

.mui-pe-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:44px;
  padding:6px 14px;
  border-bottom:1px solid var(--mui-border);
}
.mui-pe-title{font-size:13.5px;font-weight:600;color:var(--mui-text)}
.mui-pe-ver{
  padding:1.5px 7px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-text);
  font:600 11px/1.35 var(--mui-mono);
}
.mui-pe-spacer{flex:1}

.mui-pe-diff-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-muted);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-pe-diff-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-pe-diff-btn.active{
  background:var(--mui-blue-soft);
  border-color:color-mix(in srgb,var(--mui-blue) 35%,var(--mui-border));
  color:var(--mui-blue);
}
.mui-pe-chev{transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-pe-chev.open{transform:rotate(180deg)}

/* Inline version diff */
.mui-pe-diff{
  padding:10px 14px 12px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-pe-diff-title{
  font-size:11px;
  font-weight:600;
  letter-spacing:.04em;
  text-transform:uppercase;
  color:var(--mui-muted);
  margin-bottom:7px;
}
.mui-pe-diff-empty{font-size:12.5px;color:var(--mui-muted)}
.mui-pe-diff-lines{
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-bg);
  overflow:hidden;
  font:12px/1.6 var(--mui-mono);
}
.mui-pe-diff-row{
  display:flex;
  padding:2px 10px;
}
.mui-pe-diff-row.add{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-pe-diff-row.del{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-pe-diff-row.ctx{color:var(--mui-muted)}
.mui-pe-diff-sign{
  flex:none;
  width:16px;
  user-select:none;
  font-weight:700;
}
.mui-pe-diff-text{
  flex:1;
  min-width:0;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}

.mui-pe-grid{
  display:grid;
  grid-template-columns:minmax(0,1.45fr) minmax(185px,1fr);
}
.mui-pe-main{
  display:flex;
  flex-direction:column;
  min-width:0;
  border-right:1px solid var(--mui-border);
}
.mui-pe-subhead{padding:10px 14px 4px}
.mui-pe-micro{
  display:block;
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

/* Synchronized grid overlay editor: zero horizontal glyph drift */
.mui-pe-editor-scroll{
  margin:2px 14px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-bg);
  max-height:156px;
  overflow-y:auto;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-pe-editor-scroll:focus-within{
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-pe-overlay-stack{
  display:grid;
  min-height:94px;
}
.mui-pe-backdrop,
.mui-pe-textarea{
  grid-area:1 / 1;
  width:100%;
  min-height:94px;
  margin:0;
  padding:10px 12px;
  border:0;
  font:12.5px/1.68 var(--mui-mono);
  letter-spacing:0;
  word-spacing:0;
  tab-size:2;
  white-space:pre-wrap;
  overflow-wrap:break-word;
  word-break:break-word;
}
.mui-pe-backdrop{
  color:var(--mui-text);
  pointer-events:none;
}
.mui-pe-textarea{
  background:transparent;
  color:transparent;
  caret-color:var(--mui-text);
  resize:none;
  overflow:hidden;
  field-sizing:content;
}
.mui-pe-textarea:focus{outline:none}
.mui-pe-textarea::selection{
  background:rgba(47,124,246,.22);
  color:transparent;
}

/* Zero-horizontal-padding inline capsule so character offsets stay 1:1 with caret */
.mui-pe-tok{
  padding:1.5px 0;
  border-radius:4px;
  font:inherit;
}
.mui-pe-tok.tone-blue{
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 32%,transparent);
}
.mui-pe-tok.tone-purple{
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-purple) 32%,transparent);
}
.mui-pe-tok.tone-green{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-green) 32%,transparent);
}
.mui-pe-tok.tone-amber{
  background:var(--mui-amber-soft);
  color:var(--mui-pe-amber-text);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-amber) 38%,transparent);
}
.mui-pe-tok.is-focus{
  box-shadow:inset 0 0 0 1.5px currentColor;
}

/* Live resolved preview */
.mui-pe-preview-wrap{
  padding:10px 14px 12px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  flex:1;
}
.mui-pe-preview{
  margin-top:6px;
  font-size:13px;
  line-height:1.65;
  color:var(--mui-text);
  white-space:pre-wrap;
  overflow-wrap:anywhere;
}
.mui-pe-pill{
  display:inline;
  padding:1px 6px;
  border-radius:5px;
  font-size:12.5px;
  font-weight:550;
  transition:box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-pe-pill.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pe-pill.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pe-pill.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pe-pill.tone-amber{background:var(--mui-amber-soft);color:var(--mui-pe-amber-text)}
.mui-pe-pill.is-focus{box-shadow:0 0 0 1.5px currentColor}

/* Variables sidebar */
.mui-pe-vars{
  padding:10px 13px 12px;
  background:var(--mui-surface);
  display:flex;
  flex-direction:column;
  gap:8px;
}
.mui-pe-vars-empty{
  margin:4px 0 0;
  font-size:12px;
  line-height:1.5;
  color:var(--mui-muted);
}
.mui-pe-var-list{
  display:flex;
  flex-direction:column;
  gap:9px;
}
.mui-pe-var-item{
  display:flex;
  flex-direction:column;
  gap:4px;
}
.mui-pe-var-tag{
  align-self:flex-start;
  padding:1.5px 7px;
  border-radius:99px;
  font:600 11px/1.35 var(--mui-mono);
  cursor:pointer;
}
.mui-pe-var-tag.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-pe-var-tag.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-pe-var-tag.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-pe-var-tag.tone-amber{background:var(--mui-amber-soft);color:var(--mui-pe-amber-text)}

.mui-pe-var-input{
  width:100%;
  height:29px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-pe-var-input::placeholder{color:var(--mui-faint)}
.mui-pe-var-input:focus-visible{
  outline:none;
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}

.mui-pe-foot{
  display:flex;
  align-items:center;
  gap:7px;
  padding:8px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-panel);
  font:11.5px/1.3 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-pe-dot{color:var(--mui-faint)}
.mui-pe-tokens{margin-left:auto;font-weight:600;color:var(--mui-text)}

.mui-pe-diff-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@media (max-width:560px){
  .mui-pe-grid{grid-template-columns:1fr}
  .mui-pe-main{border-right:0;border-bottom:1px solid var(--mui-border)}
}
@media (prefers-reduced-motion: reduce){
  .mui-pe-chev{transition:none}
}
`;
