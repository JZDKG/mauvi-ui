import { type ReactNode } from "react";
import { ComponentStyles } from "./shared";
import { Marker, type DraftStep } from "./plan-steps.js";
import { draftCss } from "./plan-draft-style.js";

export type SnapshotStep = Pick<DraftStep, "id" | "detail" | "tool"> & {
  status: NonNullable<DraftStep["status"]>;
  title: ReactNode;
  content?: ReactNode;
  selected?: boolean;
};
type SnapshotProps = {
  steps: readonly SnapshotStep[];
  title: string;
  locale?: "zh" | "en";
  className?: string;
  meta?: ReactNode;
  before?: ReactNode;
  footer?: ReactNode;
  expanded?: boolean;
  live?: boolean;
  rowRef?: (id: string, row: HTMLLIElement | null) => void;
};
export function PlanSnapshot({
  steps,
  title,
  locale,
  className,
  meta,
  before,
  footer,
  expanded = true,
  live,
  rowRef,
}: SnapshotProps) {
  const zh = locale === "zh";
  const words = zh
    ? { pending: "待处理", active: "进行中", done: "已完成", failed: "失败", skipped: "已跳过" }
    : { pending: "Pending", active: "In progress", done: "Completed", failed: "Failed", skipped: "Skipped" };
  const done = steps.filter((s) => s.status === "done").length;
  const progress = zh ? `已完成 ${done} / ${steps.length} 项` : `${done} of ${steps.length} completed`;
  return (
    <>
      <ComponentStyles name="plan-draft-editor" css={draftCss} />
      <ComponentStyles name="plan-snapshot" css={styles} />
      <section
        className={["mpde mui-anim mps", className].filter(Boolean).join(" ")}
        aria-label={title}
        data-status="snapshot"
        data-live={live || undefined}
      >
        <div className="mpde__card">
          <div className="mpde__head">
            <div className="mpde__meta">
              <span className="mpde__state">
                <span className="mpde__state-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M6.5 4.5h7M6.5 8h7M6.5 11.5h7" />
                    {[4.5, 8, 11.5].map((y) => (
                      <circle key={y} cx="3.25" cy={y} r=".6" />
                    ))}
                  </svg>
                </span>
                <span className="mpde__state-label" role="status" aria-label={progress}>
                  {done} / {steps.length} {zh ? "已完成" : "completed"}
                </span>
              </span>
              {meta}
            </div>
            <h3 className="mpde__title" dir="auto">
              {title}
            </h3>
          </div>
          <div className="mps-body" inert={!expanded} aria-hidden={expanded ? undefined : true} data-expanded={expanded}>
            <div className="mps-inner">
              {before}
              {steps.length === 0 && <p className="mps-empty">{zh ? "暂无步骤" : "No steps yet"}</p>}
              <ol className="mpde__list" aria-label={title}>
                {steps.map((s, i) => (
                  <li
                    className="mpde__step"
                    key={s.id}
                    data-step={s.status}
                    data-selected={s.selected || undefined}
                    aria-current={s.status === "active" ? "step" : undefined}
                    ref={rowRef ? (el) => rowRef(s.id, el) : undefined}
                    tabIndex={rowRef ? -1 : undefined}
                  >
                    <span className="mpde__marker" aria-hidden="true">
                      <Marker key={s.status} state={s.status} n={i + 1} />
                    </span>
                    <div className="mpde__main">
                      <span className="mpde__name" dir="auto">
                        {s.title}
                      </span>
                      {(s.detail || s.tool) && (
                        <span className="mpde__sub">
                          {s.detail && (
                            <span className="mpde__detail" dir="auto">
                              {s.detail}
                            </span>
                          )}
                          {s.tool && (
                            <code className="mpde__tool" title={s.tool}>
                              {s.tool}
                            </code>
                          )}
                        </span>
                      )}
                      {!live && <span className="mpde__sr">{words[s.status]}</span>}
                      {s.content}
                    </div>
                    {i + 1 < steps.length && <span className="mpde__rail" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          {footer}
        </div>
      </section>
    </>
  );
}
const styles = `
/* Composite state changes independently of the variable-height task content. */
.mps .mpde__step:not([data-step=pending]) .mpde__marker{will-change:transform}
.mps .mpde__main{grid-column:2/-1}
.mps .mpde__step[data-selected]{background:var(--mpde-wash)}
.mps .mpde__state{min-width:0;flex-shrink:1}
.mps-body{display:grid;grid-template-rows:1fr;transition:grid-template-rows 420ms var(--mpde-ease),opacity 260ms}
.mps-body[data-expanded=false]{grid-template-rows:0fr;opacity:0}
.mps-inner{min-height:0;overflow:hidden}
.mps-empty{margin:0;padding:6px 16px 12px;color:var(--mpde-text)}
.mps:not([data-live]) [data-step=done] .mpde__name{color:var(--mpde-text);text-decoration:line-through}
.mps [data-step=failed] .mpde__name{color:var(--mpde-red)}
`;
