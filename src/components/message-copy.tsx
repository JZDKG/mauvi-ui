import { useEffect, useRef, useState } from "react";
import { ComponentStyles } from "./shared";

export type CopyFormat = "code" | "markdown" | "csv";
export type CopyHandler = (text: string, format: CopyFormat) => void | Promise<void>;

export function CopyAction({
  value,
  format,
  caption,
  zh = false,
  onCopy,
}: {
  caption?: string;
  value: string;
  format: CopyFormat;
  zh?: boolean;
  onCopy?: CopyHandler;
}) {
  const [status, set] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const sequence = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    set("idle");
    return () => {
      ++sequence.current;
      clearTimeout(timer.current);
    };
  }, [value, format]);
  const copied = status === "copied",
    failed = status === "failed";
  const label = format === "code" ? "" : format === "markdown" ? "Markdown" : "CSV";
  const message = copied
    ? zh
      ? "已复制"
      : "Copied"
    : failed
      ? zh
        ? "复制失败，请手动选择"
        : "Copy failed. Select text manually."
      : "";
  const name =
    message || (label ? (zh ? "复制表格为 " : "Copy table as ") + label : zh ? "复制代码" : "Copy code");
  async function copy() {
    const current = ++sequence.current;
    clearTimeout(timer.current);
    set("copying");
    try {
      if (onCopy) await onCopy(value, format);
      else await navigator.clipboard.writeText(value);
      if (current !== sequence.current) return;
      set("copied");
    } catch (error) {
      if (current !== sequence.current) return;
      if (error instanceof Error && error.name === "AbortError") {
        set("idle");
        return;
      }
      set("failed");
    }
    timer.current = window.setTimeout(() => set("idle"), 1400);
  }
  const button = (
    <button
      type="button"
      className="mmc-copy"
      data-copied={copied || undefined}
      data-failed={failed || undefined}
      title={name}
      aria-label={name}
      aria-busy={status === "copying" || undefined}
      onClick={copy}
    >
      {copyIcons.copy}
      {copyIcons.done}
      {label && <span>{label}</span>}
    </button>
  );
  return (
    <>
      <ComponentStyles name="MessageCopy" css={css} />
      {format === "code" ? (
        <figcaption className="mmc-head">
          <span className="mmc-label" dir="auto" title={caption}>
            {caption}
          </span>
          {button}
        </figcaption>
      ) : (
        button
      )}
      <span role="status" className={failed ? "mmc-error" : "mmc-sr"}>
        {message}
      </span>
    </>
  );
}
const copyIcons = {
  copy: (
    <svg className="mmc-copy-icon" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8.5" height="8.5" rx="2"></rect>
      <path d="M10.5 3.75v-.25A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5h.25"></path>
    </svg>
  ),
  done: (
    <svg className="mmc-copy-done" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 8.4 6.6 11.3 12.5 4.9"></path>
    </svg>
  ),
};

const css = `.mmc { --mmc-bg: #fafafa;
 --mmc-line: rgba(0, 0, 0, 0.06);
 --mmc-ink: rgba(0, 0, 0, 0.88);
 --mmc-muted: rgba(0, 0, 0, 0.45);
 --mmc-faint: rgba(0, 0, 0, 0.27);
 --mmc-icon: rgba(0, 0, 0, 0.447);
 --mmc-wash: rgba(0, 0, 0, 0.04);
 --mmc-mark: rgba(0, 96, 226, 0.06);
 --mmc-mark-edge: rgba(0, 96, 226, 0.5);
 --mmc-focus: rgba(0, 96, 226, 0.7);
 --mmc-ease: cubic-bezier(0.22, 1, 0.36, 1);
 --mmc-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace;
 --mmc-com: rgba(0, 0, 0, 0.42);
 --mmc-str: #0b8576;
 --mmc-kw: #8a35d6;
 --mmc-num: #b25e00;
 --mmc-lit: #b25e00;
 --mmc-fn: #1f63c9;
 --mmc-key: rgba(0, 0, 0, 0.88);
 --mmc-var: #1f63c9; box-sizing: border-box; position: relative; display: flex; flex-direction: column; min-width: 0px; margin: 0px; overflow: hidden; border-radius: 10px; background: var(--mmc-bg); box-shadow: 0 0 0 0.5px var(--mmc-line); color: var(--mmc-ink); font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 20px; -webkit-font-smoothing: antialiased; }
.mmc *, .mmc ::before, .mmc ::after { box-sizing: border-box; }
.mmc-head { position: relative; display: flex; flex: 0 0 auto; align-items: center; gap: 8px; height: 36px; padding: 0px 6px 0px 14px; box-shadow: inset 0 -0.5px 0 var(--mmc-line); }
.mmc-label { flex: 1 1 0%; min-width: 0px; overflow: hidden; font-size: 12px; line-height: 16px; font-weight: 500; color: var(--mmc-muted); white-space: nowrap; text-overflow: ellipsis; }
.mmc-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mmc-copy { all:unset; position: relative; display: grid; flex: 0 0 auto; place-items: center; width: 24px; height: 24px; border-radius: calc(5px + 1px); color: var(--mmc-icon); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 140ms, color 140ms; }
.mmc-copy svg { position: absolute; width: 15px; height: 15px; fill: none; stroke: currentcolor; stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; transition: opacity 200ms ease, transform 320ms var(--mmc-ease), filter 200ms ease; }
.mmc-copy-icon rect { fill: currentcolor; stroke: none; }
.mmc-copy .mmc-copy-done { opacity: 0; transform: scale(0.6); filter: blur(2px); stroke-width: 1.7; }
.mmc-copy[data-copied] { color: var(--mmc-ink); }
.mmc-copy[data-copied] .mmc-copy-icon { opacity: 0; transform: scale(0.6); filter: blur(2px); }
.mmc-copy[data-copied] .mmc-copy-done { opacity: 1; transform: none; filter: none; }
.mmc-copy:focus-visible { outline: 2px solid var(--mmc-focus); outline-offset: 2px; }
@media (hover: hover) {
  .mmc-copy:hover { background: var(--mmc-wash); color: var(--mmc-ink); }
}
.mmc-scroll { position: relative; flex: 1 1 auto; min-width: 0px; min-height: 0px; overflow: auto; overscroll-behavior-x: contain; scrollbar-width: thin; scrollbar-color: rgba(0, 0, 0, 0.16) transparent; }
.mmc-scroll:focus-visible { outline: 2px solid var(--mmc-focus); outline-offset: -2px; }
.mmc-pre { margin: 0px; padding: 10px 0px; font-family: var(--mmc-mono); font-size: 12px; line-height: 20px; color: var(--mmc-ink); tab-size: 2; text-align: left; }
.mmc-code { display: block; width: max-content; min-width: 100%; font: inherit; }
.mmc[data-wrap] .mmc-code { width: auto; }
.mmc-line { display: flex; min-height: 20px; padding: 0px 14px; }
.mmc-text { flex: 1 0 auto; white-space: pre; }
.mmc[data-wrap] .mmc-text { flex: 1 1 auto; min-width: 0px; white-space: pre-wrap; overflow-wrap: anywhere; }
.mmc-line[data-marked] { background: var(--mmc-mark); box-shadow: inset 2px 0 0 var(--mmc-mark-edge); }
.mmc[data-numbers] .mmc-line { padding-left: 0px; }
.mmc-ln { position: sticky; left: 0px; z-index: 1; flex: 0 0 auto; min-width: calc(var(--mmc-digits, 2) * 1ch + 30px); padding: 0px 14px 0px 16px; background: var(--mmc-bg); color: var(--mmc-faint); text-align: right; font-variant-numeric: tabular-nums; user-select: none; }
.mmc-line[data-marked] .mmc-ln { background: linear-gradient(var(--mmc-mark), var(--mmc-mark)), var(--mmc-bg); box-shadow: inset 2px 0 0 var(--mmc-mark-edge); color: var(--mmc-muted); }
.mmc-t-com { color: var(--mmc-com); }
.mmc-t-str { color: var(--mmc-str); }
.mmc-t-kw { color: var(--mmc-kw); }
.mmc-t-num { color: var(--mmc-num); }
.mmc-t-lit { color: var(--mmc-lit); }
.mmc-t-fn { color: var(--mmc-fn); }
.mmc-t-key { color: var(--mmc-key); }
.mmc-t-var { color: var(--mmc-var); }
@media (pointer: coarse) {
  .mmc-copy::after { content: ""; position: absolute; inset: -6px; }
}
@media (prefers-reduced-motion: reduce) {
  .mmc-copy, .mmc-copy svg { transition: none; }
}
:where(.dark, [data-theme="dark"]) .mmc { --mmc-bg: #1c1c1e;
 --mmc-line: rgba(255, 255, 255, 0.08);
 --mmc-ink: rgba(255, 255, 255, 0.9);
 --mmc-muted: rgba(255, 255, 255, 0.46);
 --mmc-faint: rgba(255, 255, 255, 0.28);
 --mmc-icon: rgba(255, 255, 255, 0.5);
 --mmc-wash: rgba(255, 255, 255, 0.06);
 --mmc-mark: rgba(77, 141, 255, 0.1);
 --mmc-mark-edge: rgba(77, 141, 255, 0.6);
 --mmc-focus: rgba(77, 141, 255, 0.8);
 --mmc-com: rgba(255, 255, 255, 0.38);
 --mmc-str: #4fc3b4;
 --mmc-kw: #cfaef5;
 --mmc-num: #f2a15c;
 --mmc-lit: #f2a15c;
 --mmc-fn: #7cb4ff;
 --mmc-key: rgba(255, 255, 255, 0.9);
 --mmc-var: #7cb4ff; }
:where(.dark, [data-theme="dark"]) .mmc-scroll { scrollbar-color: rgba(255, 255, 255, 0.18) transparent; }
.mmc-error{color:#be3636;font-size:12px}
:where(.dark,[data-theme=dark]) .mmc-error{color:#ffa7a7}
@media(prefers-reduced-motion:reduce){.mtb .mmc-copy,.mtb .mmc-copy svg{transition:none}}
`;
