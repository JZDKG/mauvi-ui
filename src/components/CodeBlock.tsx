import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ComponentStyles, resolveLabels } from "./shared";
import { IconCheck, IconCopy, IconX } from "./icons";

export interface CodeBlockLabels {
  copied?: string;
  copyFailed?: string;
  codeAria?: (target?: string) => string;
  copyAria?: (filename?: string, language?: string) => string;
}

export interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  showLineNumbers?: boolean;
  wrap?: boolean;
  maxHeight?: CSSProperties["maxHeight"];
  copyable?: boolean;
  onCopy?: (code: string) => void;
  /** 重点行（1 起始行号）浅蓝通栏高亮 */
  highlightLines?: number[];
  /** shell 裸形态：无头栏、无行号 */
  variant?: "card" | "shell";
  labels?: CodeBlockLabels;
}

const DEFAULT_LABELS: Required<CodeBlockLabels> = {
  copied: "Copied",
  copyFailed: "Copy failed",
  codeAria: (target) => (target ? `${target} code` : "Code"),
  copyAria: (filename, language) =>
    filename ? `Copy code from ${filename}` : language ? `Copy ${language} code` : "Copy code",
};

const KEYWORDS = /\b(const|let|var|function|return|import|from|export|default|if|else|for|while|new|await|async|class|extends|type|interface|def|None|True|False|in|of|typeof|true|false|null)\b/;
const BUILTINS = /\b(console|print|require|process|Promise|JSON|Math|Object|Array|String|Number)\b/;
const HASH_COMMENT_LANGS = /^(sh|bash|zsh|shell|py|python|rb|ruby|ya?ml|toml|perl|r|makefile)$/i;
const TOKEN_RE_HASH = /(\/\/.*$|#.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b)/g;
const TOKEN_RE_SLASH = /(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b)/g;

let lastCopyAnnouncement = "";
const EMPTY_HIGHLIGHT_LINES: number[] = [];

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function highlightSegment(tok: string, keyPrefix: string): ReactNode[] {
  // 只从标识符起点尝试匹配，避免长名称在没有左括号时被逐后缀扫描。
  return tok.split(/(?<![\w$])([A-Za-z_$][\w$]*)(?=\s*\()/g).flatMap((part, i) => {
    if (i % 2 === 1 && /^[A-Za-z_$][\w$]*$/.test(part) && !KEYWORDS.test(part)) {
      return [<span key={`${keyPrefix}-f${i}`} className="mui-cb-fn">{part}</span>];
    }
    return part.split(KEYWORDS).flatMap((p, j) => {
      if (j % 2 === 1 && KEYWORDS.test(p)) {
        return [<span key={`${keyPrefix}-${i}-${j}`} className="mui-cb-kw">{p}</span>];
      }
      return p.split(BUILTINS).map((q, k) =>
        k % 2 === 1 && BUILTINS.test(q)
          ? <span key={`${keyPrefix}-${i}-${j}-${k}`} className="mui-cb-fn">{q}</span>
          : q,
      );
    });
  });
}

function highlightLine(line: string, key: number, highlighted: boolean, showNums: boolean, hashComments: boolean): ReactNode {
  const tokens = line.split(hashComments ? TOKEN_RE_HASH : TOKEN_RE_SLASH);
  return (
    <div className={`mui-cb-line ${highlighted ? "hl" : ""}`} key={key}>
      {showNums && <span className="mui-cb-num" aria-hidden="true">{key + 1}</span>}
      <span className="mui-cb-text">
        {tokens.map((tok, i) => {
          if (!tok) return null;
          if (tok.startsWith("//") || (hashComments && tok.startsWith("#"))) {
            return <span key={i} className="mui-cb-com">{tok}</span>;
          }
          if (/^["'`]/.test(tok)) return <span key={i} className="mui-cb-str">{tok}</span>;
          if (/^\d/.test(tok)) return <span key={i} className="mui-cb-lit">{tok}</span>;
          return <span key={i}>{highlightSegment(tok, `${key}-${i}`)}</span>;
        })}
        {line === "" ? " " : null}
      </span>
    </div>
  );
}

export function CodeBlock({
  code,
  filename,
  language,
  showLineNumbers = true,
  wrap = false,
  maxHeight,
  copyable = true,
  onCopy,
  highlightLines = EMPTY_HIGHLIGHT_LINES,
  variant = "card",
  labels,
}: CodeBlockProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const shell = variant === "shell";
  const showNums = showLineNumbers && !shell;
  const hashComments = shell || !language || HASH_COMMENT_LANGS.test(language);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const { renderedLines, gutterCh } = useMemo(() => {
    const normalized = code.replace(/\r\n?/g, "\n").replace(/\n$/, "");
    const lines = normalized.split("\n");
    const hlSet = new Set(highlightLines);
    return {
      renderedLines: lines.map((line, i) => highlightLine(line, i, hlSet.has(i + 1), showNums, hashComments)),
      gutterCh: Math.max(2, String(lines.length).length),
    };
  }, [code, highlightLines, showNums, hashComments]);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      ok = legacyCopy(code);
    }
    if (ok) onCopy?.(code);
    if (!mountedRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    setCopyState(ok ? "ok" : "fail");
    let msg = ok ? L.copied : L.copyFailed;
    if (msg === lastCopyAnnouncement) msg += "\u00A0";
    lastCopyAnnouncement = msg;
    setStatusMsg("");
    rafRef.current = requestAnimationFrame(() => setStatusMsg(msg));
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMsg("");
    }, 1600);
  };

  const preLabel = L.codeAria(filename ?? language);
  const copyLabel = L.copyAria(filename, language);
  const rootStyle = showNums ? ({ "--mui-cb-gutter": `${gutterCh}ch` } as CSSProperties) : undefined;

  return (
    <div
      className={`mui-anim mui-cb ${shell ? "shell" : ""} ${showNums ? "has-nums" : "no-nums"}`}
      style={rootStyle}
    >
      <ComponentStyles name="CodeBlock" css={css} />
      {!shell && (
        <div className="mui-cb-head">
          <span className="mui-cb-file">{filename ?? language ?? "code"}</span>
          {language && filename && <span className="mui-cb-lang">{language}</span>}
          {copyable && <span className="mui-cb-copy-wrap">
            <span
              className={`mui-cb-tip ${copyState !== "idle" ? "show" : ""} ${copyState === "ok" ? "ok" : copyState === "fail" ? "fail" : ""}`}
              role="status"
              aria-live="polite"
            >
              {statusMsg}
            </span>
            <button
              type="button"
              className={`mui-cb-copy ${copyState === "ok" ? "ok" : copyState === "fail" ? "fail" : ""}`}
              onClick={() => void copy()}
              aria-label={copyLabel}
              data-state={copyState}
            >
              <span className="mui-cb-icon mui-cb-icon-copy" aria-hidden="true"><IconCopy size={14} /></span>
              <span className="mui-cb-icon mui-cb-icon-ok" aria-hidden="true"><IconCheck size={14} /></span>
              <span className="mui-cb-icon mui-cb-icon-fail" aria-hidden="true"><IconX size={14} /></span>
            </button>
          </span>}
        </div>
      )}
      <pre className={`mui-cb-code${wrap ? " wrap" : ""}`} style={{ maxHeight }} tabIndex={0} aria-label={preLabel}>
        <code>{renderedLines}</code>
      </pre>
    </div>
  );
}

const css = `
.mui-cb{
  --mui-cb-kw:#6d28d9;
  --mui-cb-str:#0f766e;
  --mui-cb-fn:#1d4ed8;
  --mui-cb-lit:#c2410c;
  --mui-cb-com:#6b7280;
  --mui-cb-hl-bg:var(--mui-blue-soft);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13px/1.5 var(--mui-font);
  color:var(--mui-text);
  animation:mui-cb-in var(--mui-dur-base) var(--mui-ease-out) both;
}
:is(.dark,[data-theme="dark"]) .mui-cb{
  --mui-cb-kw:#a78bfa;
  --mui-cb-str:#2dd4bf;
  --mui-cb-fn:#60a5fa;
  --mui-cb-lit:#fb923c;
  --mui-cb-com:#8e8e98;
  --mui-cb-hl-bg:rgba(47,124,246,.16);
}
@keyframes mui-cb-in{
  from{opacity:0;transform:translateY(4px)}
  to{opacity:1;transform:none}
}
.mui-cb.shell{
  border-radius:12px;
  box-shadow:none;
  background:var(--mui-surface);
}
.mui-cb-head{
  display:flex;
  align-items:center;
  gap:8px;
  height:40px;
  padding:0 8px 0 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-panel);
}
.mui-cb-file{
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-family:var(--mui-mono);
  font-size:12px;
  color:var(--mui-muted);
}
.mui-cb-lang{
  flex:none;
  font-size:10.5px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  text-transform:uppercase;
  letter-spacing:.06em;
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
}
.mui-cb-copy-wrap{
  margin-left:auto;
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-cb-tip{
  pointer-events:none;
  opacity:0;
  transform:translateX(4px);
  padding:2px 7px;
  border-radius:6px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  line-height:1.4;
  white-space:nowrap;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cb-tip.show{
  opacity:1;
  transform:none;
}
.mui-cb-tip.ok{
  color:var(--mui-green-text);
  border-color:color-mix(in srgb,var(--mui-green) 28%,var(--mui-border));
  background:var(--mui-green-soft);
}
.mui-cb-tip.fail{
  color:var(--mui-red);
  border-color:color-mix(in srgb,var(--mui-red) 28%,var(--mui-border));
  background:var(--mui-red-soft);
}
.mui-cb-copy{
  position:relative;
  display:grid;
  place-items:center;
  min-width:28px;
  min-height:28px;
  border-radius:8px;
  border:0;
  background:none;
  color:var(--mui-icon);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cb-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cb-copy:active{transform:scale(.97)}
.mui-cb-copy:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-cb-copy.ok{color:var(--mui-green)}
.mui-cb-copy.fail{color:var(--mui-red)}
.mui-cb-icon{
  grid-area:1/1;
  display:grid;
  place-items:center;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cb-copy[data-state="idle"] .mui-cb-icon-copy{opacity:1;transform:scale(1)}
.mui-cb-copy[data-state="idle"] .mui-cb-icon-ok,
.mui-cb-copy[data-state="idle"] .mui-cb-icon-fail{opacity:0;transform:scale(.6)}
.mui-cb-copy[data-state="ok"] .mui-cb-icon-ok{opacity:1;transform:scale(1)}
.mui-cb-copy[data-state="ok"] .mui-cb-icon-copy,
.mui-cb-copy[data-state="ok"] .mui-cb-icon-fail{opacity:0;transform:scale(.6)}
.mui-cb-copy[data-state="fail"] .mui-cb-icon-fail{opacity:1;transform:scale(1)}
.mui-cb-copy[data-state="fail"] .mui-cb-icon-copy,
.mui-cb-copy[data-state="fail"] .mui-cb-icon-ok{opacity:0;transform:scale(.6)}
.mui-cb-code{
  margin:0;
  padding:12px 0;
  font-family:var(--mui-mono);
  font-size:12.5px;
  line-height:21px;
  overflow-x:auto;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-cb-code::-webkit-scrollbar{height:6px}
.mui-cb-code::-webkit-scrollbar-track{background:transparent}
.mui-cb-code::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-cb-code:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-cb-code>code{display:block;min-width:100%;width:max-content;font:inherit}
.mui-cb-code.wrap>code{width:auto}
.mui-cb-code.wrap .mui-cb-line{white-space:pre-wrap;overflow-wrap:anywhere}
.mui-cb-code.wrap .mui-cb-text{min-width:0}
.mui-cb-line{display:flex;white-space:pre;padding-right:16px}
.mui-cb-line.hl{
  background:var(--mui-cb-hl-bg);
  box-shadow:inset 2px 0 0 var(--mui-blue);
}
.mui-cb-num{
  flex:none;
  width:calc(var(--mui-cb-gutter, 2ch) + 22px);
  padding-left:10px;
  padding-right:12px;
  text-align:right;
  color:var(--mui-faint);
  font-size:11px;
  line-height:21px;
  font-variant-numeric:tabular-nums;
  user-select:none;
}
.mui-cb-text{flex:1;padding-left:2px}
.mui-cb.no-nums .mui-cb-text,
.mui-cb.shell .mui-cb-text{padding-left:16px}
.mui-cb-kw{color:var(--mui-cb-kw)}
.mui-cb-str{color:var(--mui-cb-str)}
.mui-cb-fn{color:var(--mui-cb-fn)}
.mui-cb-lit{color:var(--mui-cb-lit)}
.mui-cb-com{color:var(--mui-cb-com)}
@media (prefers-reduced-motion: reduce){
  .mui-cb{animation:none}
  .mui-cb-tip,.mui-cb-icon{transform:none!important;transition:opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cb-copy{transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cb-copy:active{transform:none}
}
`;
