import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, useHydratedReducedMotion } from "./shared";

export interface PlanInputData {
  goal: string;
  threadContext?: readonly { role: "user" | "assistant"; text: string; seq?: number }[];
  threadContextTruncated?: boolean;
  attachments?: readonly {
    name: string;
    summary?: string;
    truncated?: boolean;
    kind?: string;
    content?: string;
  }[];
  refinements?: readonly string[];
}

export interface PlanInputPart {
  id: string;
  label: string;
  tokens?: number;
  items?: readonly { id: string; label: string; tokens: number }[];
}
type Common = { locale?: "en" | "zh"; className?: string; contextId?: string };
export type PlanInputContextProps = Common &
  (
    | {
        context?: PlanInputData;
        title?: string;
        open?: boolean;
        defaultOpen?: boolean;
        onOpenChange?: (open: boolean) => void;
        onOpenAttachment?: (
          attachment: NonNullable<PlanInputData["attachments"]>[number],
          index: number,
        ) => void;
      }
    | {
        parts: readonly PlanInputPart[];
        onRemoveItem?: (partId: string, itemId: string) => void;
      }
  );

function Glyph({ remove = false }: { remove?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={remove ? "m5 5 6 6m0-6-6 6" : "m5 6.75 3 3 3-3"}
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Fold({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div
      id={id}
      className="mpic-fold"
      data-open={open ? "" : undefined}
      inert={!open}
      aria-hidden={!open || undefined}
    >
      <div className="mpic-clip">{children}</div>
    </div>
  );
}
function Group({
  label,
  value,
  hint,
  shade,
  children,
  initial = false,
}: {
  label: string;
  value?: ReactNode;
  hint?: string;
  shade: number;
  children?: ReactNode;
  initial?: boolean;
}) {
  const id = useId();
  const [open, set] = useState(initial);
  const content = (
    <>
      <span className="mpic-swatch" style={{ background: "var(--pi-" + shade + ")" }} />
      <span className="mpic-label" title={label}>
        <span dir="auto">{label}</span>
        {children && (
          <span className="mpic-arrow" data-open={open ? "" : undefined}>
            <Glyph />
          </span>
        )}
      </span>
      {value && (
        <span className="mpic-value" title={hint}>
          {value}
        </span>
      )}
    </>
  );
  return (
    <>
      <div className="mpic-row">
        {children ? (
          <button
            type="button"
            className="mpic-main"
            aria-controls={id}
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {content}
          </button>
        ) : (
          <div className="mpic-main">{content}</div>
        )}
      </div>
      {children && (
        <Fold id={id} open={open}>
          {children}
        </Fold>
      )}
    </>
  );
}
const short = (value: number) =>
  value >= 1000 ? Number((value / 1000).toFixed(1)) + "K" : String(Math.round(value));
const tokens = (value: number, zh: boolean) => value.toLocaleString("en-US") + (zh ? " 个词元" : " tokens");
function Total({ value }: { value: number }) {
  const current = useRef(value);
  const [shown, set] = useState(value);
  const reduced = useHydratedReducedMotion();
  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    if (reduced) {
      current.current = value;
      set(value);
      return;
    }
    let handle: number;
    const start = performance.now();
    function frame(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 520));
      current.current = value + (from - value) * (1 - t) ** 3;
      set(current.current);
      if (t < 1) handle = requestAnimationFrame(frame);
    }
    handle = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(handle);
  }, [value, reduced]);
  return <>{short(shown)}</>;
}
type Item = NonNullable<PlanInputPart["items"]>[number];
function FileRow({ item, zh, remove }: { item: Item; zh: boolean; remove?: () => void }) {
  const [leaving, set] = useState(false);
  const latest = useRef(remove);
  latest.current = remove;
  const reduced = useHydratedReducedMotion();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <li className="mpic-fold mpic-file" data-open={leaving ? undefined : ""}>
      <div className="mpic-clip">
        <div className="mpic-item">
          <span className="mpic-name" title={item.label} dir="auto">
            {item.label}
          </span>
          <span className="mpic-amount" title={tokens(item.tokens, zh)}>
            {short(item.tokens)}
          </span>
          {remove && (
            <button
              type="button"
              className="mpic-remove"
              aria-label={(zh ? "移除 " : "Remove ") + item.label}
              onClick={() => {
                if (leaving) return;
                set(true);
                timer.current = window.setTimeout(
                  () => {
                    set(false);
                    latest.current?.();
                  },
                  reduced ? 0 : 240,
                );
              }}
            >
              <Glyph remove />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
type Section = { id: string; body: ReactNode };
function Groups({ sections }: { sections: Section[] }) {
  const [active, set] = useState<string>();
  const hot = sections.some((s) => s.id === active) ? active : undefined;
  return (
    <ul className="mpic-list">
      {sections.map(({ id, body }) => (
        <li
          key={id}
          className="mpic-part"
          data-hot={hot === id ? "" : undefined}
          data-dim={hot !== undefined && hot !== id ? "" : undefined}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") set(id);
          }}
          onPointerLeave={() => set(undefined)}
          onFocus={(e) => {
            if (e.target.matches(".mpic-main")) set(id);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.matches(":hover")) set(undefined);
          }}
        >
          {body}
        </li>
      ))}
    </ul>
  );
}
function SourceList({ parts, onRemoveItem, locale }: Extract<PlanInputContextProps, { parts: unknown }>) {
  const zh = locale === "zh";
  return (
    <Groups
      sections={parts.map(({ id, label, items, tokens: count }, i) => {
        const sum = items ? items.reduce((acc, item) => acc + item.tokens, 0) : (count ?? 0);
        return {
          id,
          body: (
            <Group label={label} shade={1 + (i % 4)} value={<Total value={sum} />} hint={tokens(sum, zh)}>
              {items && (
                <ul className="mpic-items">
                  {items.map((item) => (
                    <FileRow
                      key={item.id}
                      item={item}
                      zh={zh}
                      remove={onRemoveItem ? () => onRemoveItem(id, item.id) : undefined}
                    />
                  ))}
                  {!items.length && <li className="mpic-empty">{zh ? "暂无文件" : "No files"}</li>}
                </ul>
              )}
            </Group>
          ),
        };
      })}
    />
  );
}
function Turn({ text, zh }: { text: string; zh: boolean }) {
  const [full, set] = useState(false);
  const line = text.replace(/\s+/g, " ").trim();
  const chars = Array.from(line);
  if (chars.length <= 120) return <span dir="auto">{line}</span>;
  return (
    <span dir="auto">
      {full ? text : chars.slice(0, 119).join("") + "…"}{" "}
      <button className="mpic-link" type="button" aria-expanded={full} onClick={() => set(!full)}>
        {zh ? (full ? "收起" : "全文") : full ? "Less" : "Show more"}
      </button>
    </span>
  );
}
function History(props: Exclude<PlanInputContextProps, { parts: unknown }>) {
  const { context, locale, title, onOpenAttachment } = props;
  const [choice, set] = useState(props.defaultOpen ?? false);
  const id = useId();
  if (!context) return null;
  const open = props.open ?? choice;
  const zh = locale === "zh";
  const cut = zh ? "已截断" : "Truncated";
  const { goal, threadContext: turns = [], attachments = [], refinements = [] } = context;
  const sections: Section[] = [];
  if (goal.trim())
    sections.push({
      id: "goal",
      body: (
        <Group shade={1} label={zh ? "原始目标" : "Original goal"} initial>
          <p className="mpic-detail" dir="auto">
            {goal}
          </p>
        </Group>
      ),
    });
  if (turns.length)
    sections.push({
      id: "turns",
      body: (
        <Group
          shade={2}
          label={zh ? "纳入的对话轮次" : "Conversation"}
          value={String(turns.length) + (context.threadContextTruncated ? " · " + cut : "")}
          initial
        >
          <ul className="mpic-detail">
            {turns.map((turn, i) => (
              <li key={turn.seq ?? i}>
                <b>{turn.role === "user" ? (zh ? "用户" : "User") : zh ? "助手" : "Assistant"}</b>
                <Turn key={turn.text} text={turn.text} zh={zh} />
              </li>
            ))}
          </ul>
        </Group>
      ),
    });
  if (attachments.length)
    sections.push({
      id: "attachments",
      body: (
        <Group shade={3} label={zh ? "附件" : "Attachments"} value={String(attachments.length)} initial>
          <ul className="mpic-detail">
            {attachments.map((file, i) => {
              const meta = [file.summary?.trim(), file.truncated ? cut : null].filter(Boolean).join(" · ");
              return (
                <li key={i} className="mpic-attachment">
                  {onOpenAttachment ? (
                    <button
                      type="button"
                      className="mpic-link"
                      dir="auto"
                      onClick={() => onOpenAttachment(file, i)}
                    >
                      {file.name}
                    </button>
                  ) : (
                    <strong dir="auto">{file.name}</strong>
                  )}
                  {meta && <span dir="auto">{meta}</span>}
                </li>
              );
            })}
          </ul>
        </Group>
      ),
    });
  if (refinements.length)
    sections.push({
      id: "edits",
      body: (
        <Group shade={4} label={zh ? "精修记录" : "Refinements"} value={String(refinements.length)} initial>
          <ol className="mpic-detail">
            {refinements.map((text, i) => (
              <li dir="auto" key={i}>
                {text}
              </li>
            ))}
          </ol>
        </Group>
      ),
    });
  if (!sections.length) return null;
  return (
    <>
      <button
        type="button"
        className="mpic-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          if (props.open === undefined) set(!open);
          props.onOpenChange?.(!open);
        }}
      >
        {title ?? (zh ? "规划依据" : "Plan inputs")}
        <span className="mpic-arrow" data-open={open ? "" : undefined}>
          <Glyph />
        </span>
      </button>
      <Fold open={open} id={id}>
        <Groups sections={sections} />
      </Fold>
    </>
  );
}
export function PlanInputContext(props: PlanInputContextProps) {
  const list = "parts" in props;
  const context = !list && props.context;
  if (
    list
      ? !props.parts.length
      : !context ||
        !(
          context.goal.trim() ||
          context.threadContext?.length ||
          context.attachments?.length ||
          context.refinements?.length
        )
  )
    return null;
  return (
    <div
      key={props.contextId}
      className={"mpic mui-anim " + (props.className ?? "")}
      role="group"
      aria-label={props.locale === "zh" ? "规划依据" : "Plan inputs"}
    >
      <ComponentStyles name="plan-input-context" css={css} />
      <div className={list ? "mpic-card" : "mpic-history"}>
        {list ? <SourceList {...props} /> : <History {...props} />}
      </div>
    </div>
  );
}
const css = `
.mpic{
 --pi-1:rgba(0,96,226,.765);--pi-2:rgba(0,96,226,.5);--pi-3:rgba(0,96,226,.26);--pi-4:rgba(166,81,240,.8);
 --pi-card:#fff;--pi-ink:rgba(0,0,0,.88);--pi-text:rgba(0,0,0,.61);--pi-icon:rgba(0,0,0,.447);--pi-muted:var(--mui-muted);
 --pi-wash:rgba(0,0,0,.03);--pi-focus:rgba(0,96,226,.7);--pi-red:#f04438;--pi-alert:color-mix(in srgb,#f04438 8%,transparent);
 --pi-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --pi-ease:cubic-bezier(.22,1,.36,1);
 container-type:inline-size;width:100%;max-width:360px;min-width:0;border-radius:10px;background:var(--pi-card);box-shadow:var(--pi-shadow);
 font:400 13px/20px Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
 color:var(--pi-ink);text-align:left;letter-spacing:normal;-webkit-font-smoothing:antialiased
}
:where(.dark,[data-theme=dark]) .mpic{
 --pi-1:#4fb0fe;--pi-2:rgba(77,141,255,.7);--pi-3:rgba(77,141,255,.46);--pi-4:#b98af0;
 --pi-card:#1c1c1e;--pi-ink:rgba(255,255,255,.9);--pi-text:rgba(255,255,255,.62);--pi-icon:rgba(255,255,255,.5);
 --pi-wash:rgba(255,255,255,.04);--pi-focus:rgba(77,141,255,.8);--pi-red:#ff8a7a;--pi-alert:color-mix(in srgb,#ff6b5f 14%,transparent);
 --pi-shadow:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4)
}
[data-agent-tones=reference] .mpic,.mpic[data-agent-tones=reference]{--pi-muted:rgba(0,0,0,.45)}
:where(.dark,[data-theme=dark]) :is([data-agent-tones=reference] .mpic,.mpic[data-agent-tones=reference]){--pi-muted:rgba(255,255,255,.46)}
:where(.mpic) button{border:0;padding:0;margin:0;background:none;color:inherit;text-align:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mpic button:focus-visible{outline:2px solid var(--pi-focus);outline-offset:2px}
.mpic svg{display:block;flex:none}
.mpic ul{margin:0;padding:0;list-style:none}
.mpic-card{position:relative;padding:14px 16px 8px}
.mpic .mpic-list{margin-top:10px}
.mpic-part{margin:0 -8px;padding:0 8px;border-radius:6px;transition:background-color 120ms ease-out,opacity 220ms}
.mpic-part[data-hot]{background:var(--pi-wash)}
.mpic-part[data-dim]{opacity:.5}
.mpic-row{display:flex;align-items:center;gap:8px;min-height:32px}
.mpic-main{display:flex;align-items:center;gap:10px;flex:1;min-width:0;height:32px;border-radius:6px}
.mpic-swatch{flex:none;width:8px;height:8px;border-radius:2px}
.mpic-label{display:flex;align-items:center;gap:2px;flex:1;color:var(--pi-ink);white-space:nowrap}
.mpic-label,.mpic-label>span:first-child,.mpic-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
.mpic-value,.mpic-amount{flex:none;font-variant-numeric:tabular-nums}
.mpic-value{min-width:52px;text-align:right;color:var(--pi-text);transition:color 160ms}
.mpic-part[data-hot] .mpic-value{color:var(--pi-ink)}
.mpic-arrow,.mpic-remove{display:grid;flex:none;place-items:center;width:16px;height:16px;color:var(--pi-icon)}
.mpic-arrow svg{transition:transform 300ms var(--pi-ease)}
.mpic-arrow[data-open] svg{transform:rotate(180deg)}
.mpic-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 420ms var(--pi-ease),opacity 240ms}
.mpic-fold[data-open]{grid-template-rows:1fr;opacity:1;transition: grid-template-rows 420ms var(--pi-ease),opacity 320ms ease 80ms}
.mpic-file{transition-duration:240ms,180ms}
.mpic-clip{overflow:hidden;min-height:0}
.mpic .mpic-items{padding:0 0 6px 18px}
.mpic-item{display:flex;align-items:center;gap:8px;height:28px;margin-right:-4px;font-size:12px;line-height:16px}
.mpic-name{flex:1;white-space:nowrap;color:var(--pi-text)}
.mpic-amount,.mpic-empty{color:var(--pi-muted)}
.mpic-empty{font-size:12px;line-height:28px}
.mpic-remove{width:24px;height:24px;border-radius:6px;transition:background-color 160ms,color 160ms}
.mpic-remove:hover{background:var(--pi-alert);color:var(--pi-red)}
.mpic-history{padding:6px 16px}
.mpic-history .mpic-list{margin:2px 0 4px;padding:0 8px}
.mpic-history .mpic-toggle{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:32px;gap:8px;font-weight:500;overflow-wrap:anywhere;border-radius:6px}
.mpic-toggle:hover{color:var(--pi-text)}
.mpic-history .mpic-detail{margin:0;padding:2px 5px 10px 18px;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--pi-text);font-size:12px;line-height:18px;list-style-position:inside}
.mpic-detail li+li{margin-top:6px}
.mpic-detail b,.mpic-detail strong{color:var(--pi-ink);font-weight:500;margin-inline-end:6px}
.mpic-detail .mpic-link{color:var(--mui-blue);overflow-wrap:anywhere;max-width:100%;border-radius:2px}
.mpic-link:hover{text-decoration:underline}
.mpic-attachment>*{display:block}
.mpic-attachment>span{margin-top:1px}
@container(max-width:310px){.mpic-card{padding:12px 14px 6px}}
@media(pointer:coarse){.mpic-row{min-height:38px}.mpic-main,.mpic-toggle{height:38px}.mpic-item{height:34px}.mpic-remove{width:30px;height:30px}}
@media(prefers-reduced-motion:reduce){.mpic *{transition:none!important}}
`;
