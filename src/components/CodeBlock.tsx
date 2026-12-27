import { useState, type ReactNode } from "react";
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

function highlightSegment(tok: string, keyPrefix: string): ReactNode[] {
  return tok.split(/([A-Za-z_$][\w$]*)(?=\s*\()/g).flatMap((part, i) => {
    if (/^[A-Za-z_$][\w$]*$/.test(part) && i % 2 === 1) {
      return [<span key={`${keyPrefix}-f${i}`} className="mui-cb-fn">{part}</span>];
    }
    return part.split(KEYWORDS).flatMap((p, j) => {
      if (KEYWORDS.test(p) && /^\w+$/.test(p)) return [<span key={`${keyPrefix}-${i}-${j}`} className="mui-cb-kw">{p}</span>];
      return p.split(BUILTINS).map((q, k) =>
        BUILTINS.test(q) && /^\w+$/.test(q)
          ? <span key={`${keyPrefix}-${i}-${j}-${k}`} className="mui-cb-fn">{q}</span>
          : <span key={`${keyPrefix}-${i}-${j}-${k}`}>{q}</span>,
      );
    });
  });
}

function highlightLine(line: string, key: number, highlighted: boolean, showNums: boolean): ReactNode {
  const tokens = line.split(/(\/\/.*$|#.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b)/g);
  return (
    <div className={`mui-cb-line ${highlighted ? "hl" : ""}`} key={key}>
      {showNums && <span className="mui-cb-num" aria-hidden>{key + 1}</span>}
      <span className="mui-cb-text">
        {tokens.map((tok, i) => {
          if (!tok) return null;
          if (/^(\/\/|#)/.test(tok)) return <span key={i} className="mui-cb-com">{tok}</span>;
          if (/^["'`]/.test(tok)) return <span key={i} className="mui-cb-str">{tok}</span>;
          if (/^\d/.test(tok)) return <span key={i} className="mui-cb-lit">{tok}</span>;
          return <span key={i}>{highlightSegment(tok, `${key}-${i}`)}</span>;
        })}
        {line === "" ? " " : null}
      </span>
    </div>
  );
}

export function CodeBlock({ code, filename, language, showLineNumbers = true, highlightLines = [], variant = "card" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const shell = variant === "shell";
  const showNums = showLineNumbers && !shell;
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* 静默 */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className={`mui-anim mui-cb ${shell ? "shell" : ""}`}>
      <style>{muiTokens + css}</style>
      {!shell && (
        <div className="mui-cb-head">
          <span className="mui-cb-file">{filename ?? language ?? "code"}</span>
          {language && filename && <span className="mui-cb-lang">{language}</span>}
          <button type="button" className={`mui-cb-copy ${copied ? "ok" : ""}`} onClick={copy} aria-label="复制代码">
            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          </button>
        </div>
      )}
      <pre className="mui-cb-code">
        {lines.map((line, i) => highlightLine(line, i, highlightLines.includes(i + 1), showNums))}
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
.mui-cb-copy{margin-left:auto;display:grid;place-items:center;width:28px;height:28px;border-radius:8px;border:0;background:none;color:var(--mui-icon);cursor:pointer;transition:color .15s,background .15s,transform .15s}
.mui-cb-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cb-copy:active{transform:scale(.97)}
.mui-cb-copy.ok{color:var(--mui-green)}
.mui-cb-code{margin:0;padding:10px 0;font-family:var(--mui-mono);font-size:12.5px;line-height:21px;overflow-x:auto}
.mui-cb.shell .mui-cb-code{padding:12px 0}
.mui-cb-line{display:flex;white-space:pre;padding-right:16px}
.mui-cb-line.hl{background:var(--mui-blue-soft);box-shadow:inset 2px 0 0 var(--mui-blue)}
.mui-cb-num{flex:none;width:32px;padding-right:12px;text-align:right;color:#a3a3a3;font-size:11px;line-height:21px;user-select:none}
.mui-cb-text{flex:1;padding-left:4px}
.mui-cb:not(.shell) .mui-cb-line:not(:has(.mui-cb-num)) .mui-cb-text{padding-left:16px}
.mui-cb.shell .mui-cb-text{padding-left:16px}
.mui-cb-kw{color:#7c3aed} [data-theme="dark"] .mui-cb-kw{color:#a78bfa}
.mui-cb-str{color:#0d9488} [data-theme="dark"] .mui-cb-str{color:#2dd4bf}
.mui-cb-fn{color:#2563eb} [data-theme="dark"] .mui-cb-fn{color:#60a5fa}
.mui-cb-lit{color:#ea580c} [data-theme="dark"] .mui-cb-lit{color:#fb923c}
.mui-cb-com{color:var(--mui-faint)}
`;
