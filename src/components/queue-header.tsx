"use client";
import type { ReactNode } from "react";
import { ComponentStyles, held, type PendingState } from "./shared.js";
import { toolbarBase } from "./collection-styles.js";

export function QueueHeader({
  title,
  name,
  workers,
  paused = false,
  limited,
  zh,
  min = 1,
  max = 8,
  onPause,
  onWorkers,
  state,
  run,
}: {
  title: string;
  name?: string;
  workers: number;
  paused?: boolean;
  limited?: ReactNode;
  zh: boolean;
  min?: number;
  max?: number;
  onPause?: (paused: boolean) => unknown;
  onWorkers?: (count: number) => unknown;
  state?: PendingState;
  run: (task: () => unknown) => void;
}) {
  const text = paused ? (zh ? "继续" : "Resume") : zh ? "暂停" : "Pause";
  return (
    <div className="mqh">
      <ComponentStyles name="QueueHeader" css={toolbarBase + css} />
      <header className="mqh__head">
        <span className="mqh-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M18 18H6C5.05719 18 4.58579 18 4.29289 17.7071C4 17.4142 4 16.9428 4 16C4 15.0572 4 14.5858 4.29289 14.2929C4.58579 14 5.05719 14 6 14H18C18.9428 14 19.4142 14 19.7071 14.2929C20 14.5858 20 15.0572 20 16C20 16.9428 20 17.4142 19.7071 17.7071C19.4142 18 18.9428 18 18 18Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            ></path>
            <path
              d="M4 10H20"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            ></path>
            <path
              d="M4 6H20"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            ></path>
          </svg>
        </span>
        <span className="mqh-title" title={title}>
          {title}
        </span>
        {name && <span className="mqh-name">{name}</span>}
        <span className="mqh-state" data-status={limited ? "limited" : paused ? "paused" : "live"}>
          {!paused && <span className="mqh-dot" aria-hidden="true" />}
          {limited || (paused ? (zh ? "已暂停" : "Paused") : zh ? "实时" : "Live")}
        </span>
        <span className="mqh-tools">
          {onPause && (
            <button
              type="button"
              className="mqh-toggle"
              aria-pressed={paused}
              aria-label={zh ? text + "队列" : text + " the queue"}
              {...held(state)}
              onClick={() => run(() => onPause(!paused))}
            >
              {paused ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"
                    stroke="currentColor"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  ></path>
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  ></path>
                  <path
                    d="M14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  ></path>
                </svg>
              )}
              <span>{text}</span>
            </button>
          )}
          {onWorkers && (
            <span className="mqh-step" role="group" aria-label={zh ? "执行器" : "Workers"}>
              <button
                type="button"
                aria-label={zh ? "减少并发" : "One worker less"}
                disabled={workers <= min}
                {...held(state)}
                onClick={() => run(() => onWorkers(workers - 1))}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M20 12L4 12"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  ></path>
                </svg>
              </button>
              <output
                aria-live="polite"
                aria-label={zh ? `${workers} 个执行器` : `${workers} worker${workers === 1 ? "" : "s"}`}
              >
                {workers}
              </output>
              <button
                type="button"
                aria-label={zh ? "增加并发" : "One worker more"}
                disabled={workers >= max}
                {...held(state)}
                onClick={() => run(() => onWorkers(workers + 1))}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 4V20M20 12H4"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  ></path>
                </svg>
              </button>
            </span>
          )}
        </span>
      </header>
    </div>
  );
}
const css = `
.mqh{--qh-surface:#fff;--qh-muted:var(--mui-muted);--qh-fg:var(--mui-blue);--qh-bg:#008ff519;--qh-hover:rgba(0,0,0,.02)}
[data-agent-tones=reference] .mqh{--qh-muted:var(--mui-faint);--qh-fg:#006dcbf2}
:is(.dark,[data-theme=dark]) .mqh{--qh-surface:#1c1c1f;--qh-bg:#0077ff3a;--qh-fg:#70b8ff;--qh-hover:rgba(255,255,255,.03)}
:is(.dark,[data-theme=dark]) [data-agent-tones=reference] .mqh{--qh-muted:rgba(255,255,255,.45)}
.mqh__head{display:flex;align-items:center;gap:8px;min-width:0;min-height:52px;padding:12px 12px 12px 16px;border-bottom:.5px solid var(--mui-line)}
.mqh-icon{display:grid;place-items:center;flex:none;width:16px;color:var(--mui-accent)}
.mqh-title,.mqh-name{overflow:hidden;min-width:0;white-space:nowrap;text-overflow:ellipsis}
.mqh-title,.mqh-step output,.mqh .mqh-toggle{font-weight:var(--mui-weight-medium);color:var(--mui-strong)}
.mqh-name{color:var(--qh-muted);flex-shrink:1000}
.mqh-state{display:inline-flex;align-items:center;flex:none;gap:5px;height:20px;padding:0 7px;border-radius:5px;background:var(--mui-line);font:var(--mui-weight-medium) 12px/16px var(--mui-reference-font);white-space:nowrap}
.mqh-state[data-status=live]{background:var(--qh-bg);color:var(--qh-fg)}
.mqh-state[data-status=limited]{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mqh-dot{width:6px;height:6px;border-radius:50%;background:currentColor;animation:mqh-pulse 1400ms ease-in-out infinite}
@keyframes mqh-pulse{50%{opacity:.35}}
.mqh-tools{display:flex;align-items:center;margin-left:auto;gap:8px;flex:none}
.mqh .mqh-toggle,.mqh-step{display:inline-flex;align-items:center;height:28px;border-radius:6px;background:var(--qh-surface);box-shadow:var(--mui-shadow-card)}
.mqh .mqh-toggle{padding:0 10px 0 6px;gap:6px;white-space:nowrap;transition:background-color 140ms}
.mqh .mqh-toggle:hover{background:var(--qh-hover)}
.mqh-toggle svg{width:16px;height:16px}
.mqh-step{padding:0 2px 0 10px}
.mqh .mqh-step button{display:grid;background:none;gap:normal;justify-content:normal;place-items:center;width:24px;height:24px;border-radius:4px;transition:background-color 140ms,color 140ms}
.mqh-step button,.mqh-toggle svg{color:var(--mui-icon)}
:is(.dark,[data-theme=dark]) .mqh :is(.mqh-step button,.mqh-step button svg,.mqh-toggle.mqh-toggle svg){color:rgba(255,255,255,.55)}
.mqh .mqh-toggle[aria-pressed=true],.mqh .mqh-toggle[aria-pressed=true] svg{color:var(--qh-fg)}
.mqh .mqh-step button:hover:not(:disabled){background:var(--mui-line);color:var(--mui-text)}
.mqh-step button:disabled{opacity:.35;cursor:default}
.mqh-step output{min-width:18px;text-align:center;font-variant-numeric:tabular-nums}
@container(max-width:480px){.mqh__head{flex-wrap:wrap;row-gap:10px;padding:10px 12px}.mqh-name{display:none}.mqh-tools{flex-basis:100%;justify-content:space-between;margin-left:0}}
`;
