"use client";
import { useState } from "react";
import { ComponentStyles } from "./shared";
import { toolbarBase } from "./collection-styles.js";

export function InboxHeader({
  title,
  board,
  labels,
  zh,
  change,
}: {
  title: string;
  board: boolean;
  labels: { list: string; board: string };
  zh: boolean;
  change: (view: "list" | "board") => void;
}) {
  const [focused, focus] = useState<string>();
  return (
    <div className="mih">
      <ComponentStyles name="InboxHeader" css={toolbarBase + css} />
      <div className="mih__bar">
        <span className="mih-heading">
          <span>{zh ? "智能体" : "Agents"}</span>
          <span aria-hidden="true">/</span>
          <span title={title}>{title}</span>
        </span>
        <div className="mih-views" role="radiogroup" aria-label={zh ? "布局" : "Layout"}>
          {(["board", "list"] as const).map((mode) => (
            <button
              type="button"
              role="radio"
              aria-label={labels[mode]}
              aria-checked={board === (mode === "board")}
              key={mode}
              onFocus={() => focus(mode)}
              onBlur={() => focus(undefined)}
              tabIndex={focused ? (focused === mode ? -1 : 0) : undefined}
              onClick={() => change(mode)}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const next = e.key === "Home" ? 0 : e.key === "End" ? 1 : mode === "board" ? 1 : 0;
                const target = e.currentTarget.parentElement!.querySelectorAll("button")[next];
                target.focus();
                target.click();
              }}
            >
              {mode === "board" ? (
                <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
                  <rect
                    x="1.8"
                    y="2.2"
                    width="3.2"
                    height="9.6"
                    rx="1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></rect>
                  <rect
                    x="8.9"
                    y="2.2"
                    width="3.2"
                    height="6.4"
                    rx="1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></rect>
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
                  <path
                    d="M2.2 3.6h9.6M2.2 7h9.6M2.2 10.4h9.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>
                </svg>
              )}
              {labels[mode]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
const css = `
.mih{--ih-ink:#1c1c1f;--ih-lane:#f4f4f5;--ih-card:#fff;--ih-muted:var(--mui-muted);--ih-slash:#b4b4bb;color:#55555c}
[data-agent-tones=reference] .mih{--ih-muted:#8e8e96}
:is(.dark,[data-theme=dark]) .mih{--ih-ink:#ededed;--ih-lane:#161618;--ih-card:#1e1e21;--ih-slash:#5c5c63;color:#b6b6bd}
:is(.dark,[data-theme=dark]) [data-agent-tones=reference] .mih{--ih-muted:#85858d}
.mih__bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;padding:0 2px}
.mih-heading{display:flex;align-items:center;gap:10px;min-width:0;font-size:14px;font-weight:var(--mui-weight-medium);color:var(--ih-ink);white-space:nowrap}
.mih-heading>span:first-child{flex:none;color:var(--ih-muted);font-weight:var(--mui-weight-regular)}
.mih-heading>span:nth-child(2){flex:none;color:var(--ih-slash)}
.mih-heading>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.mih-views{display:flex;flex:none;gap:2px;padding:3px;border-radius:10px;background:var(--ih-lane)}
.mih-views button{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:7px;font-size:12.5px;font-weight:var(--mui-weight-medium);color:var(--ih-muted);transition:background-color 180ms,color 180ms,box-shadow 180ms}
.mih-views button:hover{color:var(--ih-ink)}
.mih-views [aria-checked=true]{background:var(--ih-card);color:var(--ih-ink);box-shadow:0 1px 2px color-mix(in srgb,#a651f0 8%,transparent),0 0 0 1px color-mix(in srgb,#a651f0 4%,transparent)}
@container(max-width:520px){
 .mih-views button{justify-content:center;width:32px;height:32px;padding:0;gap:0;font-size:0}
 .mih-heading{gap:6px}
}
@container(max-width:260px){.mih-heading>span:not(:last-child){display:none}}
@media(pointer:coarse){.mih-views button{height:32px}}
`;
