import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ComponentStyles } from "./shared";

export interface ReasoningStep {
  id: string;
  label: string;
  kind: string;
  durationMs: number;
  modelId?: string;
  icon?: ReactNode;
  color?: string;
}
export interface ReasoningModel {
  id: string;
  name: string;
  role: string;
  logo?: ReactNode;
  effort?: "low" | "medium" | "high" | "max";
  provider?: string;
  tokens?: string;
  cost?: string;
  note?: string;
}
export interface ReasoningSource {
  id: string;
  name: string;
  detail?: string;
  icon?: ReactNode;
}
export interface ReasoningSummaryProps {
  /** A displayable summary provided by the host. */
  text?: string;
  streaming?: boolean;
  compact?: boolean;
  evidence?: string;
  footer?: ReactNode;
  renderBody?: (text: string) => ReactNode;
  steps?: readonly ReasoningStep[];
  models?: readonly ReasoningModel[];
  sources?: readonly ReasoningSource[];
  sourceCount?: number;
  /** Total time budget including overhead. Step durations are elapsed values. */
  totalMs?: number;
  locale?: "en" | "zh";
  onInteract?: () => void;
}

function preview(text: string, live?: boolean) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  if (!live) return lines.find(line => line.trim())?.trim();
  for (let i = lines.length - 2; i >= 0; i--) {
    if (lines[i].trim() && !lines[i - 1]?.trim()) return lines[i].trim();
  }
  return text.trim();
}

function Panel({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return <div className="mrs-more" id={id} data-open={open || undefined} aria-hidden={!open} inert={!open}>
    <div className="mrs-more-in">{children}</div>
  </div>;
}

function Mark({ busy }: { busy?: boolean }) {
  return <span className="mrs-mark" data-busy={busy || undefined} aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => <i key={i} data-on={[1,3,5,6,8].includes(i) || undefined}
      style={{ animationDelay: (Math.floor(i / 3) + i % 3) * 120 + "ms" }} />)}
  </span>;
}

function Live({ active, children }: { active?: boolean; children: ReactNode }) {
  return <span className={active ? "mrs-live" : undefined}>{children}</span>;
}

function Disclosure({ text = "", streaming, compact, locale, evidence, footer, renderBody, onInteract }: ReasoningSummaryProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const line = useRef<HTMLSpanElement>(null);
  const id = useId();
  const title = preview(text, streaming);
  useEffect(() => {
    if (line.current) line.current.scrollLeft = compact && streaming ? line.current.scrollWidth : 0;
  }, [title, streaming, compact]);
  if (!text.trim()) return null;
  return <div className="mui-anim mrs mrs-single" lang={locale} onKeyDown={e => {
    if (e.key === "Escape" && open) {
      e.currentTarget.querySelector("button")?.focus();
      setOpen(false);
    }
  }}>
    <button className="mrs-summary" type="button" aria-expanded={open} aria-controls={id}
      onClick={() => { setMounted(true); setOpen(!open); onInteract?.(); }}>
      <Mark busy={streaming} />
      <Live active={streaming}>{locale === "zh" ? "思考" : "Reasoning"}{compact && " ·"}</Live>
      <span className="mrs-preview" data-tail={compact && streaming || undefined} ref={line}>{title}</span>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    <Panel open={open} id={id}>{mounted && <div className="mrs-body">
      {renderBody && !compact ? renderBody(text) : <div style={{ whiteSpace: "pre-wrap" }}>{text}</div>}
      {footer}
      {evidence && <blockquote>{evidence}</blockquote>}
    </div>}</Panel>
  </div>;
}

const seconds = (n: number) => (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "s";
const sum = (rows: readonly ReasoningStep[]) => rows.reduce((n, step) => n + step.durationMs, 0);
const tint = (color = "var(--mrs-blue)") => ({ "--mrs-k": color } as CSSProperties);
const levels = ["low", "medium", "high", "max"];

function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number, columns: number) {
  const buttons = event.currentTarget.closest("ul")!.querySelectorAll("button");
  const moves: Record<string, number> = { ArrowDown: index + columns, ArrowUp: index - columns,
    Home: 0, End: buttons.length - 1, ...(columns > 1 ? { ArrowLeft: index - 1, ArrowRight: index + 1 } : {}) };
  if (Object.hasOwn(moves, event.key)) {
    event.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, moves[event.key]))].focus();
  }
}

function Breakdown({ steps = [], models = [], sources = [], sourceCount, locale = "en", streaming, totalMs, onInteract }: ReasoningSummaryProps) {
  const id = useId();
  const zh = locale === "zh";
  const [expanded, expand] = useState<string>();
  const [panel, show] = useState<"steps" | "sources">();
  const [hotKind, highlight] = useState<string>();
  const [hotModel, emphasize] = useState<string>();
  const [kindTab, setKindTab] = useState(0);
  const [modelTab, setModelTab] = useState(0);
  const kinds = [...new Set(steps.map(s => s.kind))].map(kind => {
    const rows = steps.filter(s => s.kind === kind);
    return { kind, duration: seconds(sum(rows)), icon: rows[0].icon, color: rows[0].color };
  });
  const elapsed = sum(steps);
  const total = Math.max(elapsed, totalMs ?? elapsed);
  const duration = streaming ? seconds(elapsed) : Math.round(total / 1000) + "s";
  const title = streaming ? (zh ? "思考中" : "Reasoning") : (zh ? "思考用时" : "Reasoned for");
  const count = Math.max(sources.length, sourceCount ?? 0);
  const stepCount = (n: number) => zh ? n + " 步" : n + (n === 1 ? " step" : " steps");
  const stepsLabel = zh ? "步骤" : "Steps";
  const initial = useRef(new Set(steps.map(s => s.id)));
  const active = streaming ? steps.at(-1) : undefined;
  const model = hotModel ?? expanded;
  const match = (s: ReasoningStep) => hotKind ? s.kind === hotKind : !model || s.modelId === model;
  const grouped = models.map(m => steps.filter(s => s.modelId === m.id));
  const groupHeight = Math.ceil(kinds.length / 2) * 28 + 12;
  return <section className="mui-anim mrs" aria-label={zh ? "思考摘要" : "Reasoning summary"} lang={locale}
    onClick={onInteract} onKeyDown={e => {
      if (e.key === "Escape") { expand(undefined); show(undefined); }
    }}>
    <div className="mrs-block">
      <div className="mrs-head">
        <p className="mrs-title"><Mark busy={streaming} /><span className="mrs-label">{streaming ? <Live active>{title}</Live> : title}</span></p>
        <p className="mrs-total"><b>{duration}</b></p>
      </div>
      <div className="mrs-bar" role="img" aria-label={kinds.map(k => k.kind + " " + k.duration).join(", ")}>
        {steps.map(s => <span key={s.id} className="mrs-seg"
          data-fresh={s === active && !initial.current.has(s.id) && s.durationMs < 700 || undefined} data-running={s === active || undefined} data-dim={!match(s) || undefined}
          title={s.label + " · " + seconds(s.durationMs)} style={{ ...tint(s.color), flexGrow: s.durationMs }} />)}
        {total > elapsed && <span className="mrs-rest" aria-hidden="true" style={{ flexGrow: total - elapsed }} />}
      </div>
      <div className="mrs-grow" style={{ height: groupHeight }}><div>
        <ul className="mrs-kinds" aria-label={zh ? "分类用时" : "Time per kind"}>
          {kinds.map((k, i) => <li key={k.kind}><button type="button" className="mrs-kind" style={tint(k.color)}
            aria-pressed={hotKind === k.kind} data-dim={!steps.some(s => s.kind === k.kind && match(s)) || undefined}
            tabIndex={i === Math.min(kindTab, kinds.length - 1) ? 0 : -1}
            onKeyDown={e => navigate(e, i, 2)}
            onMouseEnter={() => highlight(k.kind)} onMouseLeave={() => highlight(undefined)}
            onFocus={e => { if (e.target.matches(":focus-visible")) { setKindTab(i); highlight(k.kind); } }}
            onBlur={() => highlight(undefined)}>
            <span className="mrs-icon" aria-hidden="true">{k.icon ?? k.kind.slice(0,1)}</span>
            <span className="mrs-kind-name">{k.kind}</span><span className="mrs-kind-time">{k.duration}</span>
          </button></li>)}
        </ul>
      </div></div>
    </div>
    {!!models.length && <ul className="mrs-block mrs-models" aria-label={zh ? "模型" : "Models"}>
      {models.map((m, i) => {
        const rows = grouped[i];
        const time = seconds(sum(rows));
        const open = expanded === m.id;
        const running = m.id === active?.modelId;
        const lit = open || (hotKind ? rows.some(match) : model === m.id);
        const facts = [m.provider, stepCount(rows.length), m.tokens && m.tokens + " tokens", m.cost].filter(Boolean);
        return <li key={m.id} className="mrs-model" data-dim={!!(hotKind || model) && !lit || undefined}
          style={tint(rows.reduce<ReasoningStep | undefined>((best, row) => !best || row.durationMs > best.durationMs ? row : best, undefined)?.color)}>
          <button type="button" className="mrs-model-btn" tabIndex={i === Math.min(modelTab, models.length - 1) ? 0 : -1}
            onKeyDown={e => navigate(e, i, 1)} aria-expanded={open} aria-controls={id + "-model-" + i}
            aria-description={m.effort && m.effort + (zh ? " 强度" : " effort")}
            onMouseEnter={() => emphasize(m.id)} onMouseLeave={() => emphasize(undefined)}
            onFocus={e => { if (e.target.matches(":focus-visible")) { setModelTab(i); emphasize(m.id); } }}
            onBlur={() => emphasize(undefined)} onClick={() => expand(open ? undefined : m.id)}>
            <span className="mrs-logo" aria-hidden="true">{m.logo ?? m.name.slice(0,1)}</span>
            <span className="mrs-model-name" dir="auto" title={m.name}>{m.name}</span>
            {m.effort && <span className="mrs-effort" aria-hidden="true">{levels.map((level, j) =>
              <i key={level} data-on={j <= levels.indexOf(m.effort!) || undefined} style={{ height: 4.5 + j * 1.5 }} />)}</span>}
            <span className="mrs-role" dir="auto" title={m.role}><Live active={running}>{m.role}</Live></span>
            <b className="mrs-mtime">{time}</b>
          </button>
          <Panel open={open} id={id + "-model-" + i}>
            {open && <div className="mrs-md">
              <div className="mrs-md-bar" aria-hidden="true">{rows.map(s => <i key={s.id} style={{ ...tint(s.color), flexGrow: s.durationMs }} />)}</div>
              <p className="mrs-md-facts">{facts.map((fact, j) => <span key={j}>{fact}</span>)}</p>
              {m.note && <p className="mrs-md-note" dir="auto">{m.note}</p>}
            </div>}
          </Panel>
        </li>;
      })}
    </ul>}
    <div className="mrs-block mrs-foot">
      {count > 0 && <button type="button" className="mrs-sources" aria-expanded={panel === "sources"} aria-controls={id + "-sources"}
        onClick={() => show(panel === "sources" ? undefined : "sources")}>
        <span className="mrs-stack" aria-hidden="true">{sources.slice(0,4).map(s => <span key={s.id} className="mrs-src" title={s.name}>{s.icon ?? s.name.slice(0,1)}</span>)}</span>
        <span>{zh ? <>已搜索 {count} 个来源</> : <>Searched {count}{" "}{count === 1 ? "source" : "sources"}</>}</span>
      </button>}
      <button type="button" className="mrs-toggle" aria-label={stepsLabel} title={stepsLabel} aria-expanded={panel === "steps"}
        aria-controls={id + "-steps"} onClick={() => show(panel === "steps" ? undefined : "steps")}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>
      </button>
    </div>
    <Panel id={id + "-steps"} open={panel === "steps"}>
      <ol className="mrs-steps" aria-label={stepsLabel}>{steps.map(s => {
        const m = models.find(item => item.id === s.modelId);
        return <li className="mrs-step" data-running={s === active || undefined} key={s.id} style={tint(s.color)}>
          <span className="mrs-icon" aria-hidden="true">{s.icon ?? s.kind.slice(0,1)}</span>
          <span className="mrs-step-label" dir="auto" title={s.label}><Live active={s === active}>{s.label}</Live></span>
          {m && <span className="mrs-step-model" title={m.name}>{m.logo ?? m.name.slice(0,1)}</span>}
          <span className="mrs-step-time">{seconds(s.durationMs)}</span>
        </li>;
      })}</ol>
    </Panel>
    {count > 0 && <Panel id={id + "-sources"} open={panel === "sources"}>
      <ul className="mrs-steps" aria-label={zh ? "来源" : "Sources"}>
        {sources.map(s => <li className="mrs-step" key={s.id}>
          <span className="mrs-src" aria-hidden="true">{s.icon ?? s.name.slice(0,1)}</span>
          <span className="mrs-step-label" dir="auto" title={s.name}>{s.name}</span>
          {s.detail && <span className="mrs-src-detail" dir="auto" title={s.detail}>{s.detail}</span>}
        </li>)}
        {count > sources.length && <li className="mrs-step mrs-src-more">+{count - sources.length}{zh ? " 个来源" : " more"}</li>}
      </ul>
    </Panel>}
    <span className="mrs-sr" aria-live="polite">{!streaming && title + " " + duration + ", " + stepCount(steps.length)}</span>
  </section>;
}

export function ReasoningSummary(props: ReasoningSummaryProps) {
  return <>
    <ComponentStyles name="reasoning-summary" css={css} />
    {props.steps?.length ? <Breakdown {...props} /> : <Disclosure {...props} />}
  </>;
}

const css = `
.mrs{
 --mrs-ink:var(--mui-text);--mrs-mid:var(--mui-muted);--mrs-sub:var(--mui-faint);--mrs-strong:var(--mui-text);
 --mrs-card:var(--mui-bg);--mrs-hair:var(--mui-border);--mrs-hover:var(--mui-surface-2);--mrs-rest:var(--mui-border);
 --mrs-blue:var(--mui-blue);--mrs-focus:var(--mui-blue);--mrs-shadow:0 0 0 .5px var(--mrs-hair),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --mrs-ease:cubic-bezier(.32,.72,.24,1);
 container:mrs / inline-size;display:grid;grid-template-columns:minmax(0,1fr);position:relative;width:100%;max-width:420px;margin-inline:auto;
 background:var(--mrs-card);border-radius:12px;box-shadow:var(--mrs-shadow);color:var(--mrs-mid);
 font:400 13px/20px var(--mui-font);letter-spacing:normal;font-variant-numeric:tabular-nums;text-align:left;
}
[data-agent-tones=reference] .mrs{
 --mrs-ink:#000;--mrs-mid:rgba(0,0,0,.61);--mrs-sub:rgba(0,0,0,.45);--mrs-strong:rgba(0,0,0,.88);
 --mrs-card:#fff;--mrs-hair:rgba(0,0,0,.06);--mrs-hover:rgba(0,0,0,.04);--mrs-rest:rgba(0,0,0,.043);
 --mrs-blue:rgba(0,96,226,.78);--mrs-focus:rgba(0,96,226,.7);
 font-family:Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;text-size-adjust:100%;
}
[data-theme=dark] [data-agent-tones=reference] .mrs,[data-theme=dark][data-agent-tones=reference] .mrs{
 --mrs-ink:#fff;--mrs-mid:rgba(255,255,255,.62);--mrs-sub:rgba(255,255,255,.46);--mrs-strong:rgba(255,255,255,.9);
 --mrs-card:#1c1c1e;--mrs-hair:rgba(255,255,255,.08);--mrs-hover:rgba(255,255,255,.06);--mrs-rest:rgba(255,255,255,.06);
 --mrs-blue:rgba(77,141,255,.85);--mrs-focus:#4fb0fe;--mrs-shadow:0 0 0 .5px var(--mrs-hair),0 1px 2px rgba(0,0,0,.4);
}
.mrs :is(p,ul,ol){margin:0;padding:0;list-style:none}
.mrs button{border:0;background:transparent;color:inherit;padding:0;cursor:pointer;font:inherit;letter-spacing:inherit;border-radius:6px;-webkit-tap-highlight-color:transparent}
.mrs button:focus-visible{outline:2px solid var(--mrs-focus);outline-offset:-2px}
.mrs svg{display:block;flex:none}
.mrs :is(.mrs-block,.mrs-md,.mrs-steps){display:grid;grid-template-columns:minmax(0,1fr)}
.mrs .mrs-block{gap:12px;padding:14px 16px}
.mrs-head,.mrs-title,.mrs .mrs-foot,.mrs button:not(.mrs-toggle),.mrs-step{display:flex;align-items:center;gap:8px}
.mrs-head,.mrs .mrs-foot{justify-content:space-between;gap:12px}
.mrs .mrs-title{gap:6px;min-width:0}
.mrs :is(.mrs-label,.mrs-kind-name,.mrs-role,.mrs-model-name,.mrs-step-label,.mrs-src-detail,.mrs-preview){white-space:nowrap;text-overflow:ellipsis;overflow:hidden;min-width:0}
.mrs .mrs-total,.mrs-mtime,.mrs-kind-time{flex:none}
.mrs b,.mrs-model-name{font-weight:500;color:var(--mrs-ink)}
.mrs-mark{width:16px;height:16px;display:grid;flex:none;place-content:center;grid-template-columns:repeat(3,3px);gap:1.5px}
.mrs-mark i{height:3px;border-radius:.75px;background:var(--mrs-blue);opacity:0;transition:opacity .24s}
.mrs-mark i[data-on]{opacity:1}
.mrs-mark[data-busy] i{animation:mrs-pixel 1.2s ease-in-out infinite both}
.mrs-live{background:linear-gradient(90deg,var(--mrs-mid) 0,var(--mrs-mid) 35%,var(--mrs-ink) 50%,var(--mrs-mid) 65%,var(--mrs-mid) 100%) 100% 0/260% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:mrs-shine 2s linear infinite}
.mrs-bar,.mrs-md-bar{display:flex;gap:2px;height:7px}
.mrs-seg,.mrs-rest,.mrs-md-bar i{flex-basis:0;border-radius:2px;background:var(--mrs-k)}
.mrs-seg{position:relative;min-width:4px;overflow:hidden;transition:opacity .2s}
.mrs-rest{background:var(--mrs-rest)}
.mrs-seg[data-dim]{opacity:.25}
.mrs-seg[data-running]::before,.mrs-seg[data-running]::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent) -48px 0/48px 100% no-repeat;animation:mrs-sweep 2.4s linear infinite}
.mrs-seg[data-running]::after{left:auto;width:12px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4));animation:mrs-glow 1.6s ease-in-out alternate infinite}
.mrs-grow{margin:-12px -8px 0;overflow:hidden;transition:height .36s var(--mrs-ease)}
.mrs-grow>div{display:flow-root;padding-top:12px}
.mrs-kinds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.mrs-kinds li{animation:mrs-in .36s var(--mrs-ease) both}
.mrs button.mrs-kind{cursor:default;width:100%;padding:4px 8px;text-align:left;transition:opacity .2s}
.mrs .mrs-kind[aria-pressed=true],.mrs .mrs-toggle:hover,.mrs .mrs-summary:hover{background:var(--mrs-hover)}
.mrs-kind[data-dim]{opacity:.45}
.mrs-kind-name,.mrs-step-label{flex:1}
.mrs-kind-time,.mrs-step-label{color:var(--mrs-strong)}
.mrs-icon,.mrs-logo,.mrs-src,.mrs-step-model,.mrs-toggle{display:grid;place-items:center;flex:none}
.mrs-icon{width:20px;height:20px;border-radius:5px;color:var(--mrs-k);background:color-mix(in srgb,var(--mrs-k) 12%,transparent)}
.mrs-icon svg,.mrs-logo svg{width:13px;height:13px}
.mrs .mrs-models,.mrs .mrs-foot,.mrs .mrs-steps{border-top:1px solid var(--mrs-hair)}
.mrs .mrs-models{padding-block:8px;gap:0}
.mrs-model{transition:opacity .24s}
.mrs-model[data-dim]{opacity:.4}
.mrs button.mrs-model-btn{width:calc(100% + 16px);margin-inline:-8px;padding:5px 8px;text-align:left}
.mrs-logo,.mrs-src{width:22px;height:22px;border-radius:6px;background:var(--mrs-card);box-shadow:var(--mrs-shadow)}
.mrs-model-name{max-width:62%}
.mrs-effort{display:flex;align-items:flex-end;gap:1.5px;padding-inline:2px;flex:none}
.mrs-effort i{width:2.5px;border-radius:.75px;background:color-mix(in srgb,var(--mrs-ink) 14%,transparent)}
.mrs-effort i[data-on]{background:var(--mrs-k)}
.mrs-role{margin-left:auto;flex-shrink:3}
.mrs-mtime{margin-left:-2px}
.mrs-more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--mrs-ease)}
.mrs-more[data-open]{grid-template-rows:1fr}
.mrs-more-in{overflow:hidden;min-height:0}
.mrs .mrs-md{gap:6px;padding:2px 0 8px 30px}
.mrs-md-bar{height:4px}
.mrs-md-facts{display:flex;flex-wrap:wrap;gap:0 6px;font-size:12px;line-height:18px}
.mrs-md-facts span+span:before{content:"·";color:var(--mrs-sub);margin-right:6px}
.mrs-md-note{font-size:12px;line-height:17px;color:var(--mrs-sub)}
.mrs .mrs-foot{padding-block:10px}
.mrs button.mrs-sources{white-space:nowrap;min-width:0;height:30px;margin-left:-6px;padding:0 8px 0 6px}
.mrs :is(.mrs-sources,.mrs-toggle):is(:hover,[aria-expanded=true]){color:var(--mrs-strong)}
.mrs-stack{display:flex}
.mrs-src{overflow:hidden}
.mrs-stack .mrs-src+.mrs-src{margin-left:-4px}
.mrs-src svg,.mrs-step-model svg{width:12px;height:12px}
.mrs button.mrs-toggle{width:28px;height:28px;margin:0 -6px 0 auto}
.mrs .mrs-steps{padding:4px 12px 12px;gap:2px}
.mrs-step{min-height:30px;padding:0 4px;font-size:12px}
.mrs-step-model{width:14px;height:14px;opacity:.8}
.mrs-step-time,.mrs-src-detail,.mrs-src-more{color:var(--mrs-sub)}
.mrs-step[data-running] .mrs-step-time{color:var(--mrs-strong)}
.mrs-step-time{min-width:36px;text-align:right;flex:none}
.mrs-src-detail{max-width:45%;flex:none}
.mrs-sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
.mrs button.mrs-summary{padding:10px 12px;text-align:left;white-space:nowrap}
.mrs-preview{flex:1;color:var(--mrs-sub)}
.mrs .mrs-preview[data-tail]{text-overflow:clip}
.mrs-summary svg{transition:transform .32s var(--mrs-ease)}
.mrs-summary[aria-expanded=true] svg{transform:rotate(90deg)}
.mrs-body{padding:0 16px 12px 36px;overflow-wrap:anywhere;color:var(--mrs-strong)}
.mrs-body blockquote{margin:8px 0 0;padding-left:10px;border-left:2px solid var(--mrs-hair);color:var(--mrs-mid);white-space:pre-wrap}
@container mrs (max-width:340px){
 .mrs .mrs-block{padding-inline:14px}
 .mrs-role{display:none}
 .mrs-mtime{margin-left:auto}
}
.mrs-seg[data-fresh]{animation:mrs-reveal .7s var(--mrs-ease) both}
@keyframes mrs-reveal{from{clip-path:inset(0 100% 0 0 round 2px)}to{clip-path:inset(0 round 2px)}}
@keyframes mrs-in{from{opacity:0;transform:translateY(4px)}}
@keyframes mrs-shine{from{background-position:100% 0}to{background-position:0 0}}
@keyframes mrs-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mrs-glow{from{opacity:.45}to{opacity:1}}
@keyframes mrs-sweep{to{background-position:calc(100% + 48px) 0}}
@media(prefers-reduced-motion:reduce){.mrs .mrs-live{background:none;-webkit-text-fill-color:currentColor}.mrs-seg[data-running]:before,.mrs-seg[data-running]:after{display:none}}
`;
