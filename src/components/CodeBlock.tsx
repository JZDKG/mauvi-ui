import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconCopy } from "./icons";

export interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  showLineNumbers?: boolean;
  /** 重点行（1 起始行号）浅蓝通栏高亮 */
  highlightLines?: number[];
  /** shell 裸形态：无头栏、无行号 */
  variant?: "card" | "shell";
}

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
  return tok.split(/([A-Za-z_$][\w$]*)(?=\s*\()/g).flatMap((part, i) => {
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
      {showNums && <span className="mui-cb-num" aria-hidden>{key + 1}</span>}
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

export function CodeBlock({ code, filename, language, showLineNumbers = true, highlightLines = EMPTY_HIGHLIGHT_LINES, variant = "card" }: CodeBlockProps) {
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

  const renderedLines = useMemo(() => {
    const normalized = code.replace(/\r\n?/g, "\n").replace(/\n$/, "");
    const lines = normalized.split("\n");
    const hlSet = new Set(highlightLines);
    return lines.map((line, i) => highlightLine(line, i, hlSet.has(i + 1), showNums, hashComments));
  }, [code, highlightLines, showNums, hashComments]);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(code);
      ok = true;
    } catch {
      ok = legacyCopy(code);
    }
    if (!mountedRef.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    setCopyState(ok ? "ok" : "fail");
    let msg = ok ? "已复制" : "复制失败";
    if (msg === lastCopyAnnouncement) msg += "\u00A0";
    lastCopyAnnouncement = msg;
    setStatusMsg("");
    rafRef.current = requestAnimationFrame(() => setStatusMsg(msg));
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMsg("");
    }, 1500);
  };

  const preLabel = filename ? `${filename} 代码` : language ? `${language} 代码` : "代码";
  const copyLabel = copyState === "ok"
    ? "已复制代码"
    : copyState === "fail"
      ? "复制失败，请重试"
      : filename
        ? `复制 ${filename} 的代码`
        : "复制代码";

  return (
    <div className={`mui-anim mui-cb ${shell ? "shell" : ""}`}>
      <style>{muiTokens + css}</style>
      {!shell && (
        <div className="mui-cb-head">
          <span className="mui-cb-file">{filename ?? language ?? "code"}</span>
          {language && filename && <span className="mui-cb-lang">{language}</span>}
          <span className="mui-cb-copy-wrap">
            <button
              type="button"
              className={`mui-cb-copy ${copyState === "ok" ? "ok" : copyState === "fail" ? "fail" : ""}`}
              onClick={() => void copy()}
              aria-label={copyLabel}
              title={copyState === "fail" ? "复制失败" : copyState === "ok" ? "已复制" : "复制代码"}
            >
              {copyState === "ok" ? <IconCheck size={14} /> : <IconCopy size={14} />}
            </button>
            <span className="mui-cb-sr" role="status">{statusMsg}</span>
          </span>
        </div>
      )}
      <pre className="mui-cb-code" tabIndex={0} aria-label={preLabel}>
        <code>{renderedLines}</code>
      </pre>
    </div>
  );
}

const css = `
.mui-cb{border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-cb.shell{box-shadow:none;background:var(--mui-surface)}
.mui-cb-head{display:flex;align-items:center;gap:9px;height:40px;padding:0 8px 0 14px;border-bottom:1px solid var(--mui-border)}
.mui-cb-file{font-family:var(--mui-mono);font-size:12px;color:var(--mui-muted)}
.mui-cb-lang{font-size:10.5px;color:var(--mui-faint);text-transform:uppercase;letter-spacing:.07em}
.mui-cb-copy-wrap{margin-left:auto;position:relative;display:inline-flex}
.mui-cb-copy{display:grid;place-items:center;min-width:28px;min-height:28px;border-radius:8px;border:0;background:none;color:var(--mui-icon);cursor:pointer;transition:color .15s,background .15s,transform .15s}
.mui-cb-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cb-copy:active{transform:scale(.97)}
.mui-cb-copy:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cb-copy.ok{color:var(--mui-green)}
.mui-cb-copy.fail{color:var(--mui-red)}
.mui-cb-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-cb-code{margin:0;padding:10px 0;font-family:var(--mui-mono);font-size:12.5px;line-height:21px;overflow-x:auto}
.mui-cb-code:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-cb-code>code{display:block;min-width:100%;width:max-content;font:inherit}
.mui-cb.shell .mui-cb-code{padding:12px 0}
.mui-cb-line{display:flex;white-space:pre;padding-right:16px}
.mui-cb-line.hl{background:var(--mui-blue-soft);box-shadow:inset 2px 0 0 var(--mui-blue)}
.mui-cb-num{flex:none;width:32px;padding-right:12px;text-align:right;color:var(--mui-faint);font-size:11px;line-height:21px;user-select:none}
.mui-cb-text{flex:1;padding-left:4px}
.mui-cb:not(.shell) .mui-cb-line:not(:has(.mui-cb-num)) .mui-cb-text{padding-left:16px}
.mui-cb.shell .mui-cb-text{padding-left:16px}
.mui-cb-kw{color:#7c3aed} [data-theme="dark"] .mui-cb-kw{color:#a78bfa}
.mui-cb-str{color:#0d9488} [data-theme="dark"] .mui-cb-str{color:#2dd4bf}
.mui-cb-fn{color:#2563eb} [data-theme="dark"] .mui-cb-fn{color:#60a5fa}
.mui-cb-lit{color:#ea580c} [data-theme="dark"] .mui-cb-lit{color:#fb923c}
.mui-cb-com{color:var(--mui-faint)}
`;
