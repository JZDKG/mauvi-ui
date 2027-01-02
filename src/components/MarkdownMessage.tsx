import {
  Children,
  createContext,
  useRef,
  useLayoutEffect,
  isValidElement,
  memo,
  useContext,
  type ReactNode,
  type CSSProperties,
} from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ComponentStyles } from "./shared";
import { TableBlock, type MarkdownTable } from "./TableBlock.js";
import { CopyAction, type CopyHandler } from "./message-copy.js";

export interface MessageTaskReference {
  rowId: string;
  recordId?: string;
  threadId?: string;
}
export interface MarkdownMessageProps {
  text: string;
  variant?: "message" | "inline" | "document";
  streaming?: boolean;
  highlightLines?: readonly number[];
  wrapCode?: boolean;
  showLineNumbers?: boolean;
  maxCodeHeight?: number | string;
  locale?: "en" | "zh";
  onCopy?: CopyHandler;
  onOpenTaskReference?: (ref: MessageTaskReference) => void;
  defaultRecordId?: string;
  resolveTaskRecordId?: (rowId: string) => string | undefined;
  /** Return a handler only for targets the host recognizes. */
  resolvePreview?: (target: string) => (() => void) | undefined;
  className?: string;
}
const Options = createContext<MarkdownMessageProps>({ text: "" });
function task(raw: string, link = false): MessageTaskReference | undefined {
  let token = raw.trim();
  if (link && !/^#?task:/.test(token)) return;
  const parts = link ? token.replace(/^#?task:/, "").split("?") : [token];
  if (parts.length > 2) return;
  try {
    token = link ? decodeURIComponent(parts[0]) : parts[0];
  } catch {
    return;
  }
  if (/^pli_[\w-]{4,200}$/.test(token)) token = "plan-item:" + token;
  if (!/^(?:plan-item:(?:change:)?[\w-]{3,200}|ticket:[\w-]{4,200})$/.test(token)) return;
  const ref: MessageTaskReference = { rowId: token };
  for (const [key, value] of new URLSearchParams(parts[1])) {
    if ((key !== "recordId" && key !== "threadId") || ref[key] !== undefined) return;
    if (!(key === "recordId" ? /^[\w:.-]{3,240}$/ : /^[\w:.-]{2,200}$/).test(value)) return;
    ref[key] = value;
  }
  return ref;
}
function safe(raw: string) {
  if (/^#\/threads\/[\w:%.-]{2,200}$/.test(raw) || task(raw, true)) return raw;
  try {
    const u = new URL(raw);
    return /^https?:$/.test(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}
function Reference({ children, href }: { children?: ReactNode; href?: string }) {
  const {
    onOpenTaskReference: open,
    resolvePreview,
    defaultRecordId,
    resolveTaskRecordId,
    variant,
  } = useContext(Options);
  const inline = href === undefined;
  const text = href ?? String(children ?? "");
  const ref = task(text, !inline);
  const label = inline ? <code className="mmm-inline">{children}</code> : children;
  if (ref && open)
    return (
      <button
        type="button"
        className="mmm-link"
        onClick={() =>
          open({ ...ref, recordId: ref.recordId ?? resolveTaskRecordId?.(ref.rowId) ?? defaultRecordId })
        }
      >
        {label}
      </button>
    );
  const preview = text && !ref ? resolvePreview?.(text) : undefined;
  if (preview)
    return (
      <button type="button" className="mmm-link" onClick={preview}>
        {label}
      </button>
    );
  if (inline || variant === "inline" || !href || ref) return label;
  return (
    <a className="mmm-link" href={href} target={href.startsWith("#") ? undefined : "_blank"} rel="noreferrer">
      {children}
    </a>
  );
}

// GFM splits pipes before parsing inline code. Leave fenced examples untouched.
function protectPipes(text: string) {
  if (!text.includes("|") || !text.includes("`")) return text;
  let fence = "",
    table = false;
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line, i, lines) => {
      const mark = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
      if (fence) {
        if (mark?.startsWith(fence) && line.trim() === mark) fence = "";
        return line;
      }
      if (mark) {
        fence = mark;
        table = false;
        return line;
      }
      if (!line.includes("|")) table = false;
      else if (!table) table = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$/.test(lines[i + 1] ?? "");
      return table ? line.replace(/(`+)[^`]*\1/g, (code) => code.replace(/(?<!\\)\|/g, "\\|")) : line;
    })
    .join("\n");
}
type Tree = { type: string; value?: string; children?: Tree[] };
function cjkEmphasis() {
  function visit(node: Tree) {
    if (!node.children) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== "text") {
        visit(child);
        return [child];
      }
      const s = child.value ?? "",
        out: Tree[] = [];
      let i = 0;
      for (const m of s.matchAll(/\*\*([^*\n]+)\*\*/g)) {
        if (!/^[「『“‘（《【〈〔〖]|[」』”’）》】〉〕〗]$/u.test(m[1])) continue;
        if (m.index! > i) out.push({ type: "text", value: s.slice(i, m.index) });
        out.push({ type: "strong", children: [{ type: "text", value: m[1] }] });
        i = m.index! + m[0].length;
      }
      if (!i) return [child];
      if (i < s.length) out.push({ type: "text", value: s.slice(i) });
      return out;
    });
  }
  return visit;
}

type ElementNode = NonNullable<ExtraProps["node"]>;
function elements(node: ElementNode) {
  return node.children.filter((x) => x.type === "element");
}
function rawCell(cell: ElementNode, source: string) {
  return cell.children
    .map((n) => {
      if (n.type === "text") return n.value;
      const start = n.position?.start.offset,
        end = n.position?.end.offset;
      return start !== undefined && end !== undefined ? source.slice(start, end).replaceAll("\\|", "|") : "";
    })
    .join("");
}
function childrenOf(nodes: ReactNode) {
  return Children.toArray(nodes).flatMap((x) =>
    isValidElement<{ children: ReactNode }>(x) ? [x.props.children] : [],
  );
}
function MessageTable({ node, children }: ExtraProps & { children?: ReactNode }) {
  const { text, locale, onCopy } = useContext(Options);
  if (!node) return null;
  const matrix = elements(node).flatMap(elements).map(elements);
  const [header, ...rows] = matrix.map((row) => row.map((cell) => rawCell(cell, text)));
  const align: MarkdownTable["align"] = matrix[0].map(({ properties: { align } }) =>
    align === "left" || align === "right" || align === "center" ? align : null,
  );
  const cells = childrenOf(children).flatMap(childrenOf).map(childrenOf);
  // Keep links and task buttons out of nested interactive column headers.
  cells[0] = cells[0].map((cell, i) => (/[`\[]/.test(header[i]) ? header[i] : cell));
  return (
    <TableBlock
      key={JSON.stringify(header)}
      table={{ header, rows, align }}
      cells={cells}
      locale={locale}
      onCopy={onCopy}
    />
  );
}

function highlight(line: string, lang: string) {
  if (line.length > 10000 || !/^(?:[jt]sx?|javascript|typescript|json|py|python|bash|sh)$/i.test(lang))
    return line;
  const token =
    /\/\/.*|#.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|const|export|let|var|def|function|class|if|else|return|for|while|in|async|await|new|type|interface|as)\b|\b(?:true|false|null|undefined|None|True|False)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_$][\w$]*(?=\()/g;
  const parts: ReactNode[] = [];
  let end = 0;
  for (const m of line.matchAll(token)) {
    const s = m[0],
      i = m.index!;
    if (i > end) parts.push(line.slice(end, i));
    end = i + s.length;
    const type = /^[#/]/.test(s)
      ? "com"
      : /^["'`]/.test(s)
        ? "str"
        : /^\d/.test(s)
          ? "num"
          : /^(true|false|null|undefined|None|True|False)$/.test(s)
            ? "lit"
            : line[end] === "("
              ? "fn"
              : "kw";
    parts.push(
      <span key={i} className={"mmc-t-" + type}>
        {s}
      </span>,
    );
  }
  return [...parts, line.slice(end)];
}
function Fence({ node }: ExtraProps) {
  const { locale, onCopy, highlightLines, wrapCode, showLineNumbers, maxCodeHeight } = useContext(Options);
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const measure = () => {
      if (box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight) {
        box.tabIndex = 0;
        box.setAttribute("role", "region");
        box.setAttribute("aria-label", locale === "zh" ? "代码" : "Code");
      } else {
        for (const key of ["tabindex", "role", "aria-label"]) box.removeAttribute(key);
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(box.querySelector("code")!);
    measure();
    return () => observer.disconnect();
  }, [locale]);
  if (!node) return null;
  const code = elements(node)[0],
    first = code?.children[0];
  const text = first?.type === "text" ? first.value.replace(/\n$/, "") : "",
    lines = text.split("\n");
  const lang = String(code?.properties.className ?? "").replace(/^language-/, "");
  const numbers = showLineNumbers ?? lines.length > 1;
  const caption = String(code?.data?.meta || lang || "text");
  return (
    <figure
      className="mmc"
      data-wrap={wrapCode || undefined}
      data-numbers={numbers || undefined}
      style={{ "--mmc-digits": String(lines.length).length } as CSSProperties}
    >
      <CopyAction value={text} format="code" zh={locale === "zh"} caption={caption} onCopy={onCopy} />
      <div className="mmc-scroll" ref={scroller} style={{ maxHeight: maxCodeHeight }}>
        <pre className="mmc-pre" dir="ltr">
          <code className="mmc-code">
            {lines.map((line, i) => (
              <span key={i} className="mmc-line" data-marked={highlightLines?.includes(i + 1) || undefined}>
                {numbers && (
                  <span aria-hidden className="mmc-ln">
                    {i + 1}
                  </span>
                )}
                <span className="mmc-text">{highlight(line, lang)}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </figure>
  );
}

function Paragraph({ children }: { children?: ReactNode }) {
  const { streaming } = useContext(Options);
  if (!streaming) return <p dir="auto">{children}</p>;
  const spans: ReactNode[] = [];
  let pending: { word: string; bold: boolean } | undefined;
  function emit() {
    if (pending) {
      spans.push(
        <span key={spans.length} className="mmm-word" data-bold={pending.bold || undefined}>
          {pending.word}
        </span>,
      );
      pending = undefined;
    }
  }
  Children.forEach(children, (child) => {
    const bold = isValidElement<{ children: ReactNode }>(child) && child.type === "strong";
    const text = bold ? child.props.children : child;
    if (typeof text !== "string") {
      emit();
      spans.push(child);
      return;
    }
    for (const word of text.match(/\S+\s*|\s+/g) ?? []) {
      if (pending && !word.trim()) {
        pending.word += word;
        continue;
      }
      emit();
      pending = { word, bold };
    }
  });
  emit();
  return <p dir="auto">{spans}</p>;
}
const components: Components = {
  pre: Fence,
  table: MessageTable,
  p: Paragraph,
  code: Reference,
  a: ({ href, children }) => <Reference href={href ?? ""}>{children}</Reference>,
  img: ({ src, alt }) => <Reference href={typeof src === "string" ? src : ""}>{alt || "Image"}</Reference>,
};
export const MarkdownMessage = memo(function MarkdownMessage(props: MarkdownMessageProps) {
  const text = protectPipes(props.text),
    inline = props.variant === "inline",
    Tag = inline ? "span" : "div";
  return (
    <Options.Provider value={{ ...props, text }}>
      <ComponentStyles name="MarkdownMessage" css={css} />
      <Tag
        className={["mmm", props.className].filter(Boolean).join(" ")}
        data-variant={props.variant ?? "message"}
      >
        <ReactMarkdown
          skipHtml
          remarkPlugins={[remarkGfm, cjkEmphasis]}
          urlTransform={safe}
          components={components}
          allowedElements={inline ? ["strong", "em", "del", "code", "a", "br"] : undefined}
          unwrapDisallowed
        >
          {text}
        </ReactMarkdown>
      </Tag>
    </Options.Provider>
  );
});
const css = `
.mmm{--mmm-strong:#000;--mmm-faint:rgba(0,0,0,.27);min-width:0;width:100%;font:400 13px/20px Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:rgba(0,0,0,.88);overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
:where(.dark,[data-theme=dark]) .mmm{--mmm-strong:white;--mmm-faint:rgba(255,255,255,.3);color:rgba(255,255,255,.9)}
.mmm[data-variant=document]{font-size:15px;line-height:24px}
.mmm p:not(.mtb-empty){margin:0 0 8px}
.mmm :is(ul,ol){margin:0 0 8px;padding:0 0 0 18px}
.mmm li{margin:0 0 4px;padding-left:2px}
.mmm li::marker{color:var(--mmm-faint)}
.mmm :is(.mmm-word[data-bold],strong){color:var(--mmm-strong);font-weight:500}
.mmm :is(h1,h2,h3,h4,h5,h6):not(.mtb-title){font-size:1.14em;font-weight:500;line-height:1.5;margin:16px 0 8px}
.mmm blockquote{margin:8px 0;padding-left:12px;border-inline-start:2px solid var(--mmm-faint)}
.mmm hr{border:0;border-top:1px solid var(--mmm-faint);margin:16px 0}
.mmm :is(.mtb,.mmc){margin-block:12px}
.mmm>:first-child{margin-top:0!important}
.mmm>:last-child{margin-bottom:0!important}
.mmm-inline{padding:1px 4px;border-radius:4px;background:color-mix(in srgb,currentColor 6%,transparent);font: .93em/1.45 ui-monospace,monospace}
.mmm-link{border:none;background:none;cursor:pointer;padding:0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--mmm-faint)}
.mmm-link:hover{text-decoration-color:currentColor}
.mmm-word{animation:mmm-word 420ms cubic-bezier(.22,1,.36,1) both}
@keyframes mmm-word{0%{opacity:0;filter:blur(3px)}100%{opacity:1;filter:none}}
@media(prefers-reduced-motion:reduce){.mmm-word{animation:none}}
`;
