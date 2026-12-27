import { useState, type ReactNode } from "react";
import { muiTokens } from "./shared";

export interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  showLineNumbers?: boolean;
}

const KEYWORDS = /\b(const|let|var|function|return|import|from|export|default|if|else|for|while|new|await|async|class|extends|type|interface|def|print|None|True|False|in|of|typeof)\b/;

function highlightLine(line: string, key: number): ReactNode {
  const tokens = line.split(/(\/\/.*$|#.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b)/g);
  return (
    <div className="mui-cb-line" key={key}>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (/^(\/\/|#)/.test(tok)) return <span key={i} className="mui-cb-com">{tok}</span>;
        if (/^["'`]/.test(tok)) return <span key={i} className="mui-cb-str">{tok}</span>;
        if (/^\d/.test(tok)) return <span key={i} className="mui-cb-num">{tok}</span>;
        const kw = tok.split(KEYWORDS);
        return kw.map((part, j) =>
          KEYWORDS.test(part) && part.trim() && /^\w+$/.test(part)
            ? <span key={`${i}-${j}`} className="mui-cb-kw">{part}</span>
            : <span key={`${i}-${j}`}>{part}</span>,
        );
      })}
      {line === "" ? " " : null}
    </div>
  );
}

export function CodeBlock({ code, filename, language, showLineNumbers = true }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* 静默 */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="mui-anim mui-cb">
      <style>{muiTokens + css}</style>
      <div className="mui-cb-head">
        <span className="mui-cb-file">{filename ?? language ?? "code"}</span>
        {language && filename && <span className="mui-cb-lang">{language}</span>}
        <button type="button" className={`mui-cb-copy ${copied ? "ok" : ""}`} onClick={copy}>
          {copied ? "✓ 已复制" : "⧉ 复制"}
        </button>
      </div>
      <div className="mui-cb-body">
        {showLineNumbers && (
          <div className="mui-cb-nums" aria-hidden>
            {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
          </div>
        )}
        <pre className="mui-cb-code">{lines.map(highlightLine)}</pre>
      </div>
    </div>
  );
}

const css = `
.mui-cb{border:1px solid var(--mui-border);border-radius:var(--mui-radius);background:var(--mui-surface);box-shadow:var(--mui-shadow);overflow:hidden;font:13px/1.6 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-text)}
.mui-cb-head{display:flex;align-items:center;gap:9px;padding:8px 12px;border-bottom:1px solid var(--mui-border);background:var(--mui-bg)}
.mui-cb-file{font-family:var(--mui-mono);font-size:12.5px;font-weight:600}
.mui-cb-lang{font-size:11px;color:var(--mui-faint);text-transform:uppercase;letter-spacing:.05em}
.mui-cb-copy{margin-left:auto;padding:4px 11px;border-radius:8px;border:1px solid var(--mui-border);background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;transition:all .15s}
.mui-cb-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cb-copy:active{transform:scale(.95)}
.mui-cb-copy.ok{color:var(--mui-green);border-color:var(--mui-green-soft);background:var(--mui-green-soft)}
.mui-cb-body{display:flex;overflow-x:auto}
.mui-cb-nums{flex:none;padding:12px 0;text-align:right;color:var(--mui-faint);font-family:var(--mui-mono);font-size:12.5px;line-height:1.65;user-select:none;border-right:1px solid var(--mui-border)}
.mui-cb-nums div{padding:0 10px 0 14px}
.mui-cb-code{margin:0;padding:12px 16px;font-family:var(--mui-mono);font-size:12.5px;line-height:1.65;flex:1}
.mui-cb-line{white-space:pre}
.mui-cb-kw{color:var(--mui-accent);font-weight:600}
.mui-cb-str{color:var(--mui-green)}
.mui-cb-num{color:var(--mui-amber)}
.mui-cb-com{color:var(--mui-faint);font-style:italic}
`;
