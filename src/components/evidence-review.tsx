import { useId, useRef, useState, useLayoutEffect, type CSSProperties, type KeyboardEvent } from "react";
import { Approve, Edit, Reject, Skip, Warning } from "./evidence-icons";
import type { EvidenceFile } from "./evidence-model.js";
export type ReviewDecision = "approve" | "incorrect" | "risky" | "disallowed" | "other" | "skip";
const reasons = ["incorrect", "risky", "disallowed", "other"] as const;
const icons = [Approve, Edit, Reject, Skip];
export function ReviewActions({
  decide,
  zh,
  busy,
}: {
  decide: (reason: ReviewDecision) => void;
  zh: boolean;
  busy: boolean;
}) {
  const [reject, setReject] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  useLayoutEffect(() => {
    if (restore.current)
      root.current
        ?.querySelector<HTMLButtonElement>(reject ? ".mef-reason" : "[data-danger]")
        ?.focus({ preventScroll: true });
  }, [reject]);
  function toggle(next: boolean) {
    restore.current = true;
    setReject(next);
  }
  function key(event: KeyboardEvent) {
    if (busy || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const k = event.key.toLowerCase();
    if (reject) {
      if (k === "escape") toggle(false);
      else if (/^[1-4]$/.test(k)) decide(reasons[Number(k) - 1]);
      else return;
    } else if (k === "r") toggle(true);
    else if (k === "a" || k === "s") decide(k === "a" ? "approve" : "skip");
    else return;
    event.stopPropagation();
    event.preventDefault();
  }
  return (
    <div ref={root} className="mef-actions" data-mode={reject ? "reject" : "view"} onKeyDown={key}>
      {reject ? (
        <div key="reject" className="mef-btns" role="group" aria-label={zh ? "退回原因" : "Why reject it?"}>
          <span className="mef-why-label">{zh ? "原因" : "Why?"}</span>
          {reasons.map((r, i) => (
            <button
              key={r}
              type="button"
              disabled={busy}
              className="mef-reason"
              aria-keyshortcuts={String(i + 1)}
              onClick={() => decide(r)}
            >
              <kbd className="mef-kbd">{i + 1}</kbd>
              {
                (zh
                  ? ["不正确", "风险过高", "不允许", "其他"]
                  : ["Incorrect", "Too risky", "Not allowed", "Other"])[i]
              }
            </button>
          ))}
          <button
            type="button"
            className="mef-cancel"
            aria-label={zh ? "取消" : "Cancel"}
            disabled={busy}
            onClick={() => toggle(false)}
          >
            Esc
          </button>
        </div>
      ) : (
        <div key="view" className="mef-btns">
          {icons.map((Icon, i) => (
            <button
              key={i}
              type="button"
              className="mef-btn"
              data-primary={i === 0 ? "" : undefined}
              data-danger={i === 2 ? "" : undefined}
              data-tone={i === 0 ? "approved" : i === 2 ? "rejected" : undefined}
              disabled={busy || i === 1}
              aria-keyshortcuts={"AERS"[i]}
              onClick={() => (i === 2 ? toggle(true) : decide(i === 0 ? "approve" : "skip"))}
            >
              <Icon />
              <span>{(zh ? ["批准", "编辑", "退回", "跳过"] : ["Approve", "Edit", "Reject", "Skip"])[i]}</span>
              <kbd className="mef-kbd">{"AERS"[i]}</kbd>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Tokens({ text }: { text: string }) {
  return (
    <span>
      {text
        .split(/(\/\/.*|\b(?:const|await|return|if|let|for|JSON|async|function)\b|[\w$]+(?=\())/g)
        .map((v, i) =>
          i % 2 ? (
            <span
              key={i}
              data-tok={
                v.startsWith("//")
                  ? "com"
                  : /^(const|await|return|if|let|for|JSON|async|function)$/.test(v)
                    ? "kw"
                    : "fn"
              }
            >
              {v}
            </span>
          ) : (
            v
          ),
        )}
    </span>
  );
}

type Add = (file: string, line?: number) => void;
export function Proposal({ files, zh, add }: { files: readonly EvidenceFile[]; zh: boolean; add?: Add }) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>();
  const [pos, place] = useState<CSSProperties>({});
  const flag = files
    .flatMap((f, i) => f.lines.map((l, j) => ({ key: i + "-" + j, flag: l.flag })))
    .find((x) => x.key === active)?.flag;
  useLayoutEffect(() => {
    const box = root.current!;
    const mark = box.querySelector<HTMLElement>("mark[data-on]");
    if (!mark) return;
    function position() {
      const r = mark!.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      const center = r.left - b.left + r.width / 2;
      const width = Math.min(300, b.width - 20);
      const left = Math.min(b.width - width - 10, Math.max(10, center - width / 2));
      place({ left, top: r.bottom - b.top + 8, "--x": center - left + "px" } as CSSProperties);
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(box);
    box.addEventListener("scroll", position, true);
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", position, true);
    };
  }, [active, flag]);
  return (
    <div
      ref={root}
      className="mef-proposal"
      onKeyDown={(e) => {
        if (e.key === "Escape" && active) {
          setActive(undefined);
          e.stopPropagation();
        }
        if (e.key.toLowerCase() === "f" && !e.ctrlKey && !e.altKey && !e.metaKey) {
          const marks = Array.from(e.currentTarget.querySelectorAll("mark"));
          marks[(marks.indexOf(document.activeElement as HTMLElement) + 1) % marks.length]?.focus();
          e.preventDefault();
        }
      }}
    >
      <div className="mef-code">
        {files.map(({ path, lines, added, removed }, i) => {
          const cut = path.lastIndexOf("/") + 1;
          return (
            <div className="mef-file" key={path}>
              <div className="mef-file-head">
                <span className="mef-path" title={path}>
                  <span className="mef-dir">{path.slice(0, cut)}</span>
                  {path.slice(cut)}
                </span>
                <span className="mef-count-add">
                  {"+" + (added ?? lines.filter((l) => l.type === "add").length)}
                </span>
                <span className="mef-count-del">
                  {"−" + (removed ?? lines.filter((l) => l.type === "del").length)}
                </span>
                {add && (
                  <button
                    className="mef-plus"
                    type="button"
                    aria-label={(zh ? "批注文件 " : "Annotate file ") + path}
                    onClick={() => add(path)}
                  >
                    +
                  </button>
                )}
              </div>
              {!!lines.length && (
                <div className="mef-diff" tabIndex={0} role="region" aria-label={path}>
                  {lines.map((l, j) => {
                    const key = i + "-" + j,
                      token = l.flag?.text;
                    const at = token ? l.text.indexOf(token) : -1;
                    const num = l.type === "del" ? l.oldNo : l.newNo;
                    const label = (
                      <>
                        {l.type !== "ctx" && <span className="mef-sign">{l.type === "add" ? "+" : "−"}</span>}
                        {num}
                      </>
                    );
                    return (
                      <span className="mef-line" key={key} data-diff={l.type}>
                        {add && l.type !== "del" && num ? (
                          <button
                            type="button"
                            className="mef-ln"
                            aria-label={(zh ? "批注行 " : "Annotate line ") + num + " · " + path}
                            onClick={() => add(path, num)}
                          >
                            {label}
                          </button>
                        ) : (
                          <span className="mef-ln">{label}</span>
                        )}
                        <span className="mef-src">
                          {token && at >= 0 ? (
                            <>
                              {at > 0 && <Tokens text={l.text.slice(0, at)} />}
                              <mark
                                className="mef-flag"
                                tabIndex={0}
                                data-on={active === key ? "" : undefined}
                                aria-label={token + (zh ? " · 智能体存疑" : " – the agent is unsure")}
                                aria-describedby={active === key ? uid : undefined}
                                onFocus={() => setActive(key)}
                                onPointerEnter={() => setActive(key)}
                                onClick={() => setActive(key)}
                                onBlur={() => setActive(undefined)}
                                onPointerLeave={(e) => {
                                  if (e.pointerType === "mouse" && document.activeElement !== e.currentTarget)
                                    setActive(undefined);
                                }}
                              >
                                {token}
                              </mark>
                              {at + token.length < l.text.length && (
                                <Tokens text={l.text.slice(at + token.length)} />
                              )}
                            </>
                          ) : (
                            <Tokens text={l.text} />
                          )}
                        </span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {flag && (
        <div id={uid} key={active} role="tooltip" className="mef-tip" data-side="below" style={pos}>
          <span className="mef-tip-head">
            <Warning />
            {zh ? "智能体备注" : "Agent's note"}
          </span>
          <p>{flag.note}</p>
          {flag.source && <span className="mef-tip-source">{flag.source}</span>}
        </div>
      )}
    </div>
  );
}
