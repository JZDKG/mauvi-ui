import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EmptyState, LoadingState, Skeleton } from "./components/EmptyState";
import {
  NotificationStack,
  ErrorNotice,
  InlineNotice,
  type NotificationItem,
} from "./components/NotificationStack";
import { ComponentStyles } from "./components/shared";

// Clean examples adapted from Affect UI (MIT, see public/affectui-LICENSE.txt).
// Schedule, add and chart glyphs from Hugeicons Free (MIT).
const notices: NotificationItem[] = [
  {
    id: "dark-mode",
    title: "Dark mode is here",
    badge: "New",
    detail: "Every screen now follows your system theme – or pick one yourself in settings.",
    actionLabel: "Try it",
    pattern: "orbit",
  },
  {
    id: "maintenance",
    title: "Scheduled maintenance",
    badge: "Notice",
    detail: "We'll be offline on Sunday from 02:00 to 03:00 UTC. Your data stays safe.",
    actionLabel: "View status",
    pattern: "grid",
    href: "#",
    external: true,
  },
  {
    id: "invite",
    title: "Mara invited you to Design Ops",
    badge: "Invite",
    detail: "Join the workspace to see shared projects, files and comments.",
    actionLabel: "Accept invite",
    pattern: "rays",
  },
];
const rows = [
  {
    title: "Summarize competitor pricing pages",
    meta: "Research agent · 14 sources",
    time: "2m",
    color: "rgba(0, 96, 226, 0.78)",
    dots: "111010101",
    titleWidth: 212,
    metaWidth: 136,
  },
  {
    title: "Triage new support tickets",
    meta: "Support agent · 23 tickets",
    time: "8m",
    color: "rgba(166, 81, 240, 0.85)",
    dots: "000101111",
    titleWidth: 164,
    metaWidth: 124,
  },
  {
    title: "Review pull request #482",
    meta: "Code agent · 6 files",
    time: "21m",
    color: "rgba(19, 179, 160, 0.9)",
    dots: "010111101",
    titleWidth: 176,
    metaWidth: 104,
  },
  {
    title: "Draft the weekly product digest",
    meta: "Writer agent · 1 draft",
    time: "1h",
    color: "rgba(242, 138, 46, 0.9)",
    dots: "010101111",
    titleWidth: 196,
    metaWidth: 112,
  },
  {
    title: "Sync CRM contacts",
    meta: "Ops agent · 312 records",
    time: "3h",
    color: "rgba(95, 200, 138, 0.95)",
    dots: "111010101",
    titleWidth: 128,
    metaWidth: 128,
  },
];
function EmptyDemo({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="est-demo">
      <div className="est-democ">
        <section className="est-democ__page" aria-label="Schedules">
          <h3 className="est-democ__label">
            Schedules <span className="est-democ__count">0</span>
          </h3>
          <EmptyState
            variant="panel"
            title="No schedules yet"
            detail="Runs you ask an agent to repeat show up here, with their next time."
            icon={
              <svg fill="none" focusable="false" viewBox="0 0 24 24">
                <path
                  d="M16 2V6M8 2V6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.9"
                ></path>
                <path
                  d="M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.9"
                ></path>
                <path
                  d="M3 10H21"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.9"
                ></path>
                <path
                  d="M12.1258 14H12.0008M12.1258 18H12.0008M7.625 14H7.5M7.625 18H7.5M16.625 14H16.5M12.2508 14C12.2508 14.1381 12.1389 14.25 12.0008 14.25C11.8628 14.25 11.7508 14.1381 11.7508 14C11.7508 13.8619 11.8628 13.75 12.0008 13.75C12.1389 13.75 12.2508 13.8619 12.2508 14ZM12.2508 18C12.2508 18.1381 12.1389 18.25 12.0008 18.25C11.8628 18.25 11.7508 18.1381 11.7508 18C11.7508 17.8619 11.8628 17.75 12.0008 17.75C12.1389 17.75 12.2508 17.8619 12.2508 18ZM7.75 14C7.75 14.1381 7.63807 14.25 7.5 14.25C7.36193 14.25 7.25 14.1381 7.25 14C7.25 13.8619 7.36193 13.75 7.5 13.75C7.63807 13.75 7.75 13.8619 7.75 14ZM7.75 18C7.75 18.1381 7.63807 18.25 7.5 18.25C7.36193 18.25 7.25 18.1381 7.25 18C7.25 17.8619 7.36193 17.75 7.5 17.75C7.63807 17.75 7.75 17.8619 7.75 18ZM16.75 14C16.75 14.1381 16.6381 14.25 16.5 14.25C16.3619 14.25 16.25 14.1381 16.25 14C16.25 13.8619 16.3619 13.75 16.5 13.75C16.6381 13.75 16.75 13.8619 16.75 14Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.9"
                ></path>
              </svg>
            }
            action={
              <button
                onClick={onCreate}
                onPointerEnter={(event) => {
                  const label = event.currentTarget.querySelector("span[dir]");
                  if (label) label.setAttribute("title", "");
                }}
                className="mui-buttonc"
                data-icon-left="true"
                data-ready="true"
                data-size="sm"
                data-variant="secondary"
                type="button"
              >
                <span aria-hidden="true" className="mui-buttonc__icon">
                  <svg
                    className=""
                    color="currentColor"
                    fill="none"
                    height="15"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    viewBox="0 0 24 24"
                    width="15"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 4V20M20 12H4"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.9"
                    ></path>
                  </svg>
                </span>
                <span className="mui-buttonc__label" data-text="New schedule" dir="auto">
                  New schedule
                </span>
              </button>
            }
          />
        </section>
        <aside className="est-democ__panel" aria-label="Run details">
          <div className="est-democ__panel-head">Run details</div>
          <div className="est-democ__panel-body">
            <EmptyState
              variant="panel"
              bare
              tall
              title="Nothing open"
              detail="Pick a run to see its steps, tokens and cost."
              icon={
                <svg fill="none" focusable="false" viewBox="0 0 24 24">
                  <path
                    d="M4.31802 19.682C3 18.364 3 16.2426 3 12C3 7.75736 3 5.63604 4.31802 4.31802C5.63604 3 7.75736 3 12 3C16.2426 3 18.364 3 19.682 4.31802C21 5.63604 21 7.75736 21 12C21 16.2426 21 18.364 19.682 19.682C18.364 21 16.2426 21 12 21C7.75736 21 5.63604 21 4.31802 19.682Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.9"
                  ></path>
                  <path
                    d="M7 14L9.79289 11.2071C10.1834 10.8166 10.8166 10.8166 11.2071 11.2071L12.7929 12.7929C13.1834 13.1834 13.8166 13.1834 14.2071 12.7929L17 10"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.9"
                  ></path>
                </svg>
              }
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function CardsDemo() {
  const [cycle, replay] = useState(0);
  const dismissed = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="notice-demo">
      <NotificationStack
        key={cycle}
        variant="cards"
        items={notices}
        onDismiss={() => {
          if (++dismissed.current === notices.length)
            timer.current = window.setTimeout(() => {
              dismissed.current = 0;
              replay((n) => n + 1);
            }, 1200);
        }}
      />
    </div>
  );
}

const briefingRows = [
  ["汇总竞品定价", "调研助手 · 14 个来源", "2 分钟前"],
  ["整理新工单", "支持助手 · 23 条工单", "8 分钟前"],
  ["审查合并请求 #482", "代码助手 · 6 个文件", "21 分钟前"],
  ["起草每周产品简报", "写作助手 · 1 份草稿", "1 小时前"],
  ["同步客户联系人", "运营助手 · 312 条记录", "3 小时前"],
];

function RunRows({
  loading = false,
  zh = false,
  updated = false,
}: {
  loading?: boolean;
  zh?: boolean;
  updated?: boolean;
}) {
  const list = rows.map((r, index) => (
    <div className="skd-row" key={r.title}>
      {loading ? (
        <Skeleton className="skd-row__mark" width={16} height={16} radius={4} />
      ) : (
        <span className="skd-row__mark">
          <span className="skd-mark" aria-hidden="true" style={{ "--skd-mark": r.color } as CSSProperties}>
            {[...r.dots].map((n, i) => (
              <i key={i} data-on={n === "1" ? "" : undefined} />
            ))}
          </span>
        </span>
      )}
      <span className="skd-row__text">
        <span className="skd-row__title">
          {loading ? (
            <Skeleton line width={r.titleWidth} height={10} />
          ) : zh ? (
            briefingRows[index][0]
          ) : (
            r.title
          )}
        </span>
        <span className="skd-row__meta">
          {loading ? <Skeleton line width={r.metaWidth} height={8} /> : zh ? briefingRows[index][1] : r.meta}
        </span>
      </span>
      <span className="skd-row__time">
        {loading ? (
          <Skeleton line width={20} height={8} />
        ) : updated && index === 0 ? (
          zh ? (
            "刚刚"
          ) : (
            "Now"
          )
        ) : zh ? (
          briefingRows[index][2]
        ) : (
          r.time
        )}
      </span>
    </div>
  ));
  return loading ? (
    <LoadingState className="skd-list" label="Loading runs">
      {list}
    </LoadingState>
  ) : (
    <div className="skd-list">{list}</div>
  );
}

function RunsDemo() {
  const [loading, set] = useState(true);
  return (
    <div className="skd-demo">
      <section className="skd-democ" aria-label="Recent runs">
        <header className="skd-democ__head">
          <h3>Recent runs</h3>
          <div className="skd-toggle" role="group" aria-label="Preview state">
            {["Data", "Loading"].map((t, i) => (
              <button
                type="button"
                key={t}
                className="skd-toggle__opt"
                aria-pressed={loading === !!i}
                onClick={() => set(!!i)}
              >
                {t}
              </button>
            ))}
          </div>
        </header>
        <RunRows loading={loading} />
      </section>
    </div>
  );
}

export function Reference({ kind }: { kind: string }) {
  return (
    <>
      <ComponentStyles name="FeedbackDemo" css={css} />
      {kind === "E" ? <EmptyDemo /> : kind === "N" ? <CardsDemo /> : <RunsDemo />}
    </>
  );
}
const css = `
.mui-feedback-stage{display:grid;grid-template-columns:minmax(0,1fr);width:100%;min-width:0;font:13px/1.42854 Inter,ui-sans-serif,system-ui,-apple-system,sans-serif;color:#0a0a0a}
:where(.dark,[data-theme="dark"]) .mui-feedback-stage{color:#ededed}
.mui-feedback-stage:has(>.notice-demo){min-height:240px;align-items:center}
@media(max-width:560px){
  .mui-feedback-stage>.notice-demo{max-width:calc(100vw - 64px);justify-self:center}
  .mui-feedback-stage>:is(.est-demo,.skd-demo){max-width:calc(100vw - 56px);justify-self:center}
}
.skd-demo { --skd-ink: #000000e0; --skd-muted: #00000073; --skd-faint: #00000059; --skd-line: #0000000f; --skd-focus: #0060e2b3; -webkit-font-smoothing: antialiased; grid-template-columns: minmax(0px, 420px); place-content: center; width: 100%; font-family: Inter, InterVariable, ui-sans-serif, system-ui, sans-serif; display: grid; }
:where(.dark, [data-theme="dark"]) .skd-demo { --skd-ink: #ffffffe6; --skd-muted: #ffffff75; --skd-faint: #ffffff57; --skd-line: #ffffff14; --skd-focus: #4d8dffcc; }
.skd-democ { box-sizing: border-box; background: rgb(255, 255, 255); border-radius: 10px; min-width: 0px; display: grid; box-shadow: rgba(0, 0, 0, 0.06) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.1) 0px 1px 1px -1px, rgba(0, 0, 0, 0.05) 0px 1px 2px; }
:where(.dark, [data-theme="dark"]) .skd-democ { background: rgb(20, 20, 22); box-shadow: rgba(255, 255, 255, 0.1) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.4) 0px 1px 2px; }
.skd-democ__head { height: 48px; box-shadow: inset 0 -.5px 0 var(--skd-line); justify-content: space-between; align-items: center; gap: 12px; padding: 0px 10px 0px 16px; display: flex; }
.skd-democ__head h3 { color: var(--skd-ink); margin: 0px; font-size: 13px; font-weight: 500; line-height: 20px; }
.skd-toggle { background: rgba(0, 0, 0, 0.04); border-radius: 8px; gap: 2px; padding: 2px; display: flex; }
.skd-toggle__opt { height: 24px; font-style: inherit; font-variant: inherit; font-stretch: inherit; font-family: inherit; font-optical-sizing: inherit; font-size-adjust: inherit; font-kerning: inherit; font-feature-settings: inherit; font-variation-settings: inherit; font-language-override: inherit; color: var(--skd-muted); cursor: pointer; -webkit-tap-highlight-color: transparent; background: 0px 0px; border: 0px; border-radius: 6px; padding: 0px 10px; font-size: 12px; font-weight: 500; line-height: 16px; }
.skd-toggle__opt:hover { color: var(--skd-ink); }
.skd-toggle__opt[aria-pressed="true"] { color: var(--skd-ink); background: rgb(255, 255, 255); box-shadow: rgba(0, 0, 0, 0.06) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.08) 0px 1px 2px; }
.skd-toggle__opt:focus-visible { outline: 2px solid var(--skd-focus); outline-offset: 2px; }
:where(.dark, [data-theme="dark"]) .skd-toggle { background: rgba(255, 255, 255, 0.06); }
:where(.dark, [data-theme="dark"]) .skd-toggle__opt[aria-pressed="true"] { box-shadow: none; background: rgba(255, 255, 255, 0.12); }
.skd-list { padding: 4px 0px; display: grid; }
.skd-row { box-sizing: border-box; grid-template-columns: 16px minmax(0px, 1fr) auto; column-gap: 12px; height: 56px; padding: 10px 16px; display: grid; }
.skd-row + .skd-row { box-shadow: inset 0 .5px 0 var(--skd-line); }
.skd-row__mark { place-items: center; width: 16px; height: 16px; margin-top: 2px; display: grid; }
.skd-row__text { min-width: 0px; display: grid; }
.skd-row__title { color: var(--skd-ink); text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 20px; overflow: hidden; }
.skd-row__meta { color: var(--skd-muted); text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 16px; overflow: hidden; }
.skd-row__time { min-width: 24px; color: var(--skd-faint); font-variant-numeric: tabular-nums; justify-content: flex-end; padding-top: 2px; font-size: 12px; line-height: 16px; display: flex; }
.skd-mark { grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; place-content: center; gap: 1.5px; width: 16px; height: 16px; display: grid; }
.skd-mark i { background: var(--skd-mark); opacity: 0; border-radius: 0.75px; }
.skd-mark i[data-on] { opacity: 1; }
@media (pointer: coarse) {
  .skd-toggle__opt { height: 32px; padding: 0px 14px; }
}
.notice-demo { grid-template-columns: minmax(0px, 380px); place-content: center; width: 100%; display: grid; }
.mui-buttonc { --ui-btnc-title: var(--aui-ink, #000); --ui-btnc-ink: var(--aui-ink, rgba(0, 0, 0, 0.88)); --ui-btnc-muted: var(--aui-muted, rgba(0, 0, 0, 0.61)); --ui-btnc-icon: var(--aui-muted, rgba(0, 0, 0, 0.447)); --ui-btnc-solid: var(--aui-primary, rgba(0, 0, 0, 0.88)); --ui-btnc-solid-hover: rgba(0, 0, 0, 0.8); --ui-btnc-on-solid: var(--aui-on-primary, #fcfcfc); --ui-btnc-surface: var(--aui-surface, #ffffff); --ui-btnc-shadow: 0 0 0 0.5px var(--aui-border, rgba(0, 0, 0, 0.06)), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05); --ui-btnc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(0, 0, 0, 0.1)), 0 1px 1px -1px rgba(0, 0, 0, 0.12), 0 1px 3px 0 rgba(0, 0, 0, 0.07); --ui-btnc-wash: rgba(0, 0, 0, 0.03); --ui-btnc-danger: var(--aui-danger, #c4320a); --ui-btnc-danger-bg: color-mix(in srgb, var(--aui-red, #f04438) 8%, transparent); --ui-btnc-danger-bg-hover: color-mix(in srgb, var(--aui-red, #f04438) 12%, transparent); --ui-btnc-shine: rgba(255, 255, 255, 0.82); --ui-btnc-shine-on-solid: #ffffff; --ui-btnc-focus: var(--aui-focus, rgba(0, 96, 226, 0.7)); --ui-btnc-ease: cubic-bezier(0.22, 1, 0.36, 1); --ui-btnc-load: 650ms; --h: 28px; --px: 10px; --gap: 6px; --fs: 13px; --lh: 20px; --icon: 16px; --radius: var(--aui-radius, 6px); position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--gap); box-sizing: border-box; height: var(--h); padding: 0 var(--px); margin: 0px; border: 0px; border-radius: var(--radius); font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: var(--fs); font-weight: 500; line-height: var(--lh); letter-spacing: 0px; max-width: 100%; min-width: 0px; white-space: nowrap; text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; -webkit-font-smoothing: antialiased; transition: background-color 140ms ease,
    color 140ms ease,
    box-shadow 140ms ease,
    transform 160ms var(--ui-btnc-ease),
    opacity 140ms ease; }
.mui-buttonc[data-size="sm"] { --h: 24px; --px: 8px; --gap: 4px; --fs: 12px; --lh: 16px; --icon: 14px; --radius: var(--aui-radius, 6px); }
.mui-buttonc[data-icon-left] { padding-left: calc(var(--px) - 2px); }
.mui-buttonc[data-variant="secondary"] { background: var(--ui-btnc-surface); color: var(--ui-btnc-title); box-shadow: var(--ui-btnc-shadow); }
.mui-buttonc[data-variant="secondary"] .mui-buttonc__icon { color: var(--ui-btnc-icon); }
.mui-buttonc[data-variant="secondary"]:hover:not(:disabled) { box-shadow: var(--ui-btnc-shadow-hover); }
.mui-buttonc .mui-buttonc__icon { transition: color 140ms; }
.mui-buttonc:active:not(:disabled):not([data-loading]) { transform: scale(0.97); }
.mui-buttonc:focus-visible { outline: 2px solid var(--ui-btnc-focus); outline-offset: 2px; }
.mui-buttonc:disabled { opacity: 0.4; cursor: default; }
.mui-buttonc[data-loading] { cursor: default; }
.mui-buttonc__icon { display: grid; place-items: center; flex: 0 0 auto; width: var(--icon); height: var(--icon); }
.mui-buttonc__icon { overflow: hidden; }
.mui-buttonc__icon > svg, .mui-buttonc__icon > img { display: block; width: 100%; height: 100%; }
.mui-buttonc__icon > img { object-fit: contain; }
.mui-buttonc { overflow: clip; }
.mui-buttonc[data-ready] .mui-buttonc__label { animation: 480ms cubic-bezier(0.25, 1, 0.5, 1) 0s 1 normal both running mui-buttonc-label-in; }
.mui-buttonc[data-ready] .mui-buttonc__icon { animation: 520ms cubic-bezier(0.25, 1, 0.5, 1) 0s 1 normal both running mui-buttonc-icon-in; }
.mui-buttonc__label { position: relative; min-width: 0px; overflow: hidden; text-overflow: ellipsis; }
.mui-buttonc__label::after { content: attr(data-text) / ""; position: absolute; inset: 0px; white-space: nowrap; color: transparent; background: linear-gradient(90deg, transparent 38%, var(--ui-btnc-shine) 50%, transparent 62%) 100% 0 / 300% 100% no-repeat; background-clip: text; opacity: 0; pointer-events: none; }
@keyframes mui-buttonc-label-in {
  0% { opacity: 0; filter: blur(3px); transform: translateY(25%); }
}
@keyframes mui-buttonc-icon-in {
  0% { opacity: 0; filter: blur(2px); transform: scale(0.7); }
}
:where(.dark, [data-theme="dark"]) .mui-buttonc { --ui-btnc-solid: var(--aui-primary, rgba(255, 255, 255, 0.9)); --ui-btnc-solid-hover: rgba(255, 255, 255, 0.82); --ui-btnc-on-solid: var(--aui-on-primary, #161618); --ui-btnc-shine-on-solid: #ffffff; --ui-btnc-title: var(--aui-ink, rgba(255, 255, 255, 0.9)); --ui-btnc-ink: var(--aui-ink, rgba(255, 255, 255, 0.9)); --ui-btnc-muted: var(--aui-muted, rgba(255, 255, 255, 0.62)); --ui-btnc-icon: var(--aui-muted, rgba(255, 255, 255, 0.5)); --ui-btnc-surface: var(--aui-surface, #1c1c1e); --ui-btnc-shadow: 0 0 0 0.5px var(--aui-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --ui-btnc-shadow-hover: 0 0 0 0.5px var(--aui-border-strong, rgba(255, 255, 255, 0.16)), 0 1px 2px 0 rgba(0, 0, 0, 0.4); --ui-btnc-wash: rgba(255, 255, 255, 0.06); --ui-btnc-danger: var(--aui-danger, #ff8a7a); --ui-btnc-danger-bg: color-mix(in srgb, var(--aui-red, #ff6b5f) 14%, transparent); --ui-btnc-danger-bg-hover: color-mix(in srgb, var(--aui-red, #ff6b5f) 20%, transparent); --ui-btnc-shine: #ffffff; --ui-btnc-focus: var(--aui-focus, rgba(77, 141, 255, 0.8)); }
.est-demo { grid-template-columns: minmax(0px, 440px); place-content: center; width: 100%; display: grid; }
.est-democ { -webkit-font-smoothing: antialiased; gap: 12px; min-width: 0px; font-family: Inter, ui-sans-serif, system-ui, sans-serif; display: grid; }
.est-democ__label { letter-spacing: 0.5px; text-transform: uppercase; color: rgba(0, 0, 0, 0.61); align-items: center; gap: 6px; margin: 0px 0px 10px 2px; font-size: 10px; font-weight: 500; line-height: 16px; display: flex; }
.est-democ__count { color: rgba(0, 0, 0, 0.27); }
.est-democ__panel { background: rgb(255, 255, 255); border-radius: 10px; grid-template-rows: 40px 132px; display: grid; box-shadow: rgba(0, 0, 0, 0.06) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.1) 0px 1px 1px -1px, rgba(0, 0, 0, 0.05) 0px 1px 2px; }
.est-democ__panel-head { color: rgba(0, 0, 0, 0.88); align-items: center; padding: 0px 14px; font-size: 13px; font-weight: 500; display: flex; box-shadow: rgba(0, 0, 0, 0.06) 0px -0.5px inset; }
.est-democ__panel-body { min-height: 0px; padding: 0px 16px; }
:where(.dark, [data-theme="dark"]) .est-democ__label { color: rgba(255, 255, 255, 0.62); }
:where(.dark, [data-theme="dark"]) .est-democ__count { color: rgba(255, 255, 255, 0.28); }
:where(.dark, [data-theme="dark"]) .est-democ__panel { background: rgb(20, 20, 22); box-shadow: rgba(255, 255, 255, 0.1) 0px 0px 0px 0.5px, rgba(0, 0, 0, 0.4) 0px 1px 2px; }
:where(.dark, [data-theme="dark"]) .est-democ__panel-head { color: rgba(255, 255, 255, 0.9); box-shadow: rgba(255, 255, 255, 0.08) 0px -0.5px inset; }`;

function ResourceDemo({ zh, stale }: { zh: boolean; stale: boolean }) {
  const [ready, complete] = useState(false);
  const tries = useRef(0);
  const title = zh ? "今日简报" : "Today’s briefing";
  return (
    <div className="skd-demo">
      <section className="skd-democ" aria-label={title}>
        <header className="skd-democ__head">
          <h3>{title}</h3>
        </header>
        {(stale || ready) && <RunRows zh={zh} updated={ready} />}
        <div style={{ padding: 10, minHeight: stale && !ready ? (zh ? 124 : 144) : undefined }}>
          {ready ? (
            <InlineNotice tone="success" title={zh ? "简报已更新" : "Briefing updated"} />
          ) : (
            <ErrorNotice
              locale={zh ? "zh" : "en"}
              stale={stale}
              message={zh ? "暂时无法连接到工作区。" : "Could not connect to the workspace."}
              onRetry={async () => {
                await new Promise((resolve) => setTimeout(resolve, 750));
                if (stale && tries.current++ === 0) throw new Error("offline");
                complete(true);
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function TaskDemo({ zh }: { zh: boolean }) {
  const [added, add] = useState(false);
  return added ? (
    <InlineNotice tone="success" title={zh ? "已添加每日简报" : "Daily briefing added"}>
      {zh ? "每天 09:00 运行" : "Runs daily at 09:00"}
    </InlineNotice>
  ) : (
    <EmptyState
      variant="panel"
      title={zh ? "还没有简报" : "No briefings yet"}
      detail={
        zh ? "设置定时任务后，每日简报会显示在这里。" : "Schedule a daily briefing to see the results here."
      }
      action={
        <button
          type="button"
          className="mui-buttonc"
          data-variant="secondary"
          data-size="sm"
          onClick={() => add(true)}
        >
          {zh ? "添加每日简报" : "Add daily briefing"}
        </button>
      }
    />
  );
}

export default function FeedbackDemo({
  notifications = false,
  zh = false,
  detail = false,
}: {
  notifications?: boolean;
  zh?: boolean;
  detail?: boolean;
}) {
  const [scene, choose] = useState(notifications ? "N" : "E");
  const [version, reset] = useState(0);
  const options = [
    ["E", "Empty states", "空状态"],
    ["N", "Notification cards", "通知卡片"],
    ["S", "Loading and data", "加载与数据"],
    ["task", "Mauvi · First briefing", "Mauvi · 首次添加"],
    ["stale", "Mauvi · Refresh failed", "Mauvi · 刷新失败"],
    ["failed", "Mauvi · Load failed", "Mauvi · 加载失败"],
    [
      "legacy",
      notifications ? "Expandable stack" : "Illustrations",
      notifications ? "可展开通知" : "插画空态",
    ],
  ];
  return (
    <div className="mui-anim b5-wrap" style={{ width: "100%", minWidth: 0 }}>
      <ComponentStyles name="FeedbackDemo" css={css} />
      <div key={scene + version} className="mui-feedback-stage">
        {scene === "stale" || scene === "failed" ? (
          <ResourceDemo zh={zh} stale={scene === "stale"} />
        ) : scene === "task" ? (
          <TaskDemo zh={zh} />
        ) : scene === "legacy" ? (
          notifications ? (
            <NotificationStack items={notices} />
          ) : (
            <EmptyState showSwitcher />
          )
        ) : (
          <Reference kind={scene} />
        )}
      </div>
      {detail && (
        <div className="b5-controls">
          <label>
            {zh ? "演示场景" : "Demo scenario"}{" "}
            <select value={scene} onChange={(e) => choose(e.target.value)}>
              {options.map(([id, en, cn]) => (
                <option key={id} value={id}>
                  {zh ? cn : en}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => reset((n) => n + 1)}>
            {zh ? "重播" : "Replay"}
          </button>
        </div>
      )}
    </div>
  );
}
