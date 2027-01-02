import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ComponentStyles, useHydratedReducedMotion, usePendingAction } from "./shared";

export type CompactionKind = "system" | "tools" | "user" | "assistant" | "tool" | "file" | "summary";
export interface CompactionEntry {
  id: string;
  label: string;
  tokens: number;
  color?: string;
  kind?: CompactionKind;
  icon?: ReactNode;
  apps?: readonly { name: string; icon?: ReactNode; background?: string }[];
  /** Original entries replaced by a confirmed summary. */
  entries?: readonly CompactionEntry[];
}
export interface CompactionEvent {
  id: string;
  trigger: "manual" | "auto";
  beforeTokens: number;
  afterTokens?: number;
  summary?: string;
  status?: "compacted" | "pending" | "failed" | "noop";
}
export interface ContextCompactionProps {
  /** A read-only transcript event takes precedence over the live panel. */
  event?: CompactionEvent;
  renderSummary?: (text: string) => ReactNode;
  locale?: "en" | "zh";
  title?: string;
  model?: string;
  segments?: readonly CompactionEntry[];
  limit?: number;
  threshold?: number;
  rows?: number;
  status?: "idle" | "pending" | "failed" | "noop";
  compactingIds?: readonly string[];
  /** The host owns segments. Return false or reject to signal failure. */
  onCompact?: (segments: readonly CompactionEntry[]) => void | boolean | Promise<void | boolean>;
}

const names = {
  en: { system: "System prompt", tools: "Tool definitions", user: "You", assistant: "Agent", tool: "Tool result", file: "File", summary: "Summary" },
  zh: { system: "系统提示", tools: "工具定义", user: "你", assistant: "助手", tool: "工具结果", file: "文件", summary: "摘要" },
};
const legend = ["user", "assistant", "tool", "file", "summary"] as const;
const count = (n: number) => Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
const total = (items: readonly CompactionEntry[]) => items.reduce((v, item) => v + count(item.tokens), 0);
const short = (n: number) => n < 1000 ? String(n) : Number((n / 1000).toFixed(n < 100000 ? 1 : 0)) + "K";
const tint = (item: Pick<CompactionEntry, "kind" | "color">) => ({
  "--mcx-color": item.color ?? "var(--mcx-" + (item.kind ?? "tool") + ")",
} as CSSProperties);

function Mark({ solid, busy }: { solid?: boolean; busy?: boolean }) {
  return <span className="mcx-mark" data-busy={busy || undefined} aria-hidden="true">
    {Array.from({length: 9}, (_, i) => <i key={i} data-on={solid || [1,3,5,6,8].includes(i) || undefined}
      style={{animationDelay: (Math.floor(i / 3) + i % 3) * 120 + "ms"}} />)}
  </span>;
}
function Icon({ item }: {item: CompactionEntry}) {
  return <span className="mcx-icon" data-person={item.kind === "user" || undefined}>
    {item.icon ?? (item.kind === "user" || item.kind === "assistant" ? <Mark solid={item.kind === "user"} /> : <span className="mcx-swatch" />)}
  </span>;
}
function AppIcon({app}: {app: NonNullable<CompactionEntry["apps"]>[number]}) {
  return <span className="mcx-app" style={{background: app.background}}>{app.icon ?? app.name.slice(0,1)}</span>;
}

function Detail({ item, top, zh }: { item: CompactionEntry; top: number; zh: boolean }) {
  const rows = item.entries ?? [];
  return <div className="mcx-card" role="tooltip" style={{...tint(item), top}}>
    <span className="mcx-card-head">
      <span className="mcx-card-title" dir="auto">{rows.length ? (zh ? rows.length + " 条记录合并为摘要" : rows.length + " entries in one summary") : item.label}</span>
      <span className="mcx-card-meta">{rows.length ? <>{short(total(rows))} → {short(item.tokens)}</> : <>{short(item.tokens)} tokens</>}</span>
    </span>
    {rows.length ? <ul className="mcx-card-list">{rows.slice(0,8).map(row => <li key={row.id} style={tint(row)}>
      <Icon item={row}/><span className="mcx-card-name" dir="auto">{row.label}</span><span className="mcx-card-num">{short(count(row.tokens))}</span>
    </li>)}</ul> : <ul className="mcx-card-apps">{item.apps?.map(app => <li key={app.name}>
      <AppIcon app={app}/><span className="mcx-card-name" dir="auto">{app.name}</span>
    </li>)}</ul>}
    {rows.length > 8 && <span className="mcx-card-more">{zh ? "另有 " + (rows.length-8) + " 条" : <>and {rows.length-8} more</>}</span>}
  </div>;
}

function History({event, renderSummary, locale}: ContextCompactionProps & { event: CompactionEvent }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const zh = locale === "zh";
  const state = event.status ?? "compacted";
  const text = event.summary?.trim() ? event.summary : undefined;
  const before = count(event.beforeTokens).toLocaleString("en-US");
  const after = event.afterTokens == null ? "" : " → " + count(event.afterTokens).toLocaleString("en-US");
  const label = <>
    <span>{event.trigger === "manual" ? (zh ? "手动压缩" : "Manual compaction") : (zh ? "自动压缩" : "Auto compaction")}</span>
    <span className="mcx-count">{before}{state === "compacted" && after} tokens</span>
    {state !== "compacted" && <span>{state === "pending" ? (zh ? "压缩中" : "Compacting") : state === "failed" ? (zh ? "压缩失败" : "Failed") : (zh ? "无需压缩" : "No change")}</span>}
  </>;
  return <div className="mui-anim mcx mcx-history" lang={locale} onKeyDown={e=>{
    if (e.key === "Escape" && open) { setOpen(false); e.currentTarget.querySelector("button")?.focus(); }
  }}>
    <div className="mcx-divider">{text ?
      <button className="mcx-event" type="button" aria-controls={id} aria-expanded={open} onClick={()=>setOpen(!open)}>
        {label}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><path d="m5 3 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
      </button> : <span className="mcx-event">{label}</span>}</div>
    {text && <div id={id} className="mcx-details" data-open={open || undefined} aria-hidden={!open} inert={!open}>
      <div><div className="mcx-summary-body">{renderSummary ? renderSummary(text) : text}</div></div>
    </div>}
  </div>;
}

// Animate only a confirmed replacement. New messages can arrive during the fold.
function useFold(items: readonly CompactionEntry[], reduced: boolean) {
  const previous = useRef(items);
  const [fold, setFold] = useState<{id: string; remaining: number}>();
  const [receipt, setReceipt] = useState<CompactionEntry>();
  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = items;
    if (old === items) return;
    const added = items.find(s => s.entries?.length && !old.some(o=>o.id===s.id) && s.entries.some(r=>old.some(o=>o.id===r.id)));
    if (added) {
      setReceipt(added);
      if (!reduced) setFold({id:added.id, remaining:1});
    }
  }, [items, reduced]);
  const active = !reduced && items.some(s=>s.id===fold?.id) ? fold?.id : undefined;
  useLayoutEffect(() => {
    if (!active) { setFold(undefined); return; }
    const start = performance.now();
    let frame: number;
    function step(now: number) {
      const t = Math.max(0, (now - start) / 950);
      if (t >= 1) { setFold(undefined); return; }
      setFold({id:active!, remaining:(1 - t) ** 3});
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return { fold:active ? fold : undefined, receipt:!active && items.some(s=>s.id===receipt?.id) ? receipt : undefined };
}

function Panel({segments = [], title, model, locale = "en", limit = 200000, threshold, rows = 7,
  onCompact, status, compactingIds}: ContextCompactionProps) {
  const id = useId();
  const zh = locale === "zh";
  const reduced = useHydratedReducedMotion();
  const action = usePendingAction();
  const busy = action.busy || status === "pending";
  const failed = !busy && (status === "failed" || (status === undefined && action.failed));
  const capacity = count(limit) || 200000;
  const trigger = Math.min(capacity,count(threshold ?? capacity * .8));
  const { fold, receipt } = useFold(segments, reduced);
  const amounts = segments.map(s => {
    const n = count(s.tokens);
    return fold && fold.id === s.id ? n + (total(s.entries ?? []) - n) * fold.remaining : n;
  });
  const used = Math.round(amounts.reduce((a,b)=>a+b,0));
  const over = used >= trigger;
  const pending = segments.filter(s=>compactingIds ? compactingIds.includes(s.id) : s.kind !== "system" && s.kind !== "tools");
  const list = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [pin, setPin] = useState<string>();
  const [dismissed, dismiss] = useState<string>();
  const [top, setTop] = useState(0);
  useEffect(() => {
    if (pin && !segments.some(s => s.id === pin)) setPin(undefined);
  }, [pin, segments]);
  const active = segments.some(s=>s.id===hover) ? hover : segments.some(s=>s.id===focus) ? focus : undefined;
  const selected = segments.some(s=>s.id===focus) ? focus : segments.at(-1)?.id;
  const hasCard = (s: CompactionEntry) => !!(s.apps?.length || s.entries?.length) && s.id !== fold?.id;
  const card = segments.find(s=>s.id===(pin ?? active) && s.id!==dismissed && hasCard(s));
  const last = segments.at(-1)?.id;
  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    node.scrollTo({top: busy ? 0 : node.scrollHeight, behavior:reduced ? "instant" : "smooth"});
  }, [last,busy,reduced]);
  useLayoutEffect(()=>{
    const node = list.current;
    if (!node || !card) return;
    const anchor = node.children[segments.indexOf(card)] as HTMLElement;
    const position = () => setTop(node.offsetTop + anchor.offsetTop + anchor.offsetHeight - node.scrollTop + 2);
    position();
    node.addEventListener("scroll",position);
    return ()=>node.removeEventListener("scroll",position);
  }, [card,segments]);
  useEffect(()=>{
    if (!pin) return;
    const close = (e: Event) => {
      if (!(e.target instanceof Element) || !list.current?.contains(e.target.closest(".mcx-row[data-card]"))) setPin(undefined);
    };
    function escape(e: globalThis.KeyboardEvent) {
      if (e.key==="Escape") { dismiss(pin);setPin(undefined); }
    }
    document.addEventListener("pointerdown",close);
    document.addEventListener("keydown",escape);
    return ()=>{ document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape); };
  },[pin]);
  const toggle = (key:string) => {
    dismiss(pin===key ? key : undefined);
    setPin(pin===key ? undefined : key);
  };
  const heading = title ?? (zh ? "上下文用量" : "Context window");
  const previous = receipt?.entries ?? [];
  const result = receipt ? (zh ? "已将 " + previous.length + " 条记录压缩，" : "Compacted " + previous.length + " entries, ") +
    short(total(previous)) + (zh ? " → " : " to ") + short(receipt.tokens) + " tokens" : "";
  return <section className="mui-anim mcx" lang={locale} aria-labelledby={id} onKeyDown={e=>{
    if(e.key==="Escape"){ dismiss(card?.id);setPin(undefined); }
  }}>
    <header className="mcx-bar">
      <span className="mcx-title" id={id} dir="auto">{heading}</span>
      {model && <span className="mcx-model" dir="auto">{model}</span>}
      <span className="mcx-state">
        {busy ? <span key="busy" className="mcx-badge" data-tone="busy"><Mark busy/>{zh ? "压缩中 " : "Compacting "}{pending.length}</span> :
          (failed || over || status === "noop") && <span key="notice" className="mcx-badge" data-tone="warn">
            {failed ? (zh ? "压缩失败" : "Failed") : status==="noop" ? (zh ? "无需压缩" : "No change") : (zh ? "接近上限" : "Near the limit")}
          </span>}
        <span className="mcx-pct" data-over={over || undefined}>{Math.round(100 * used / capacity)}%</span>
      </span>
    </header>
    <div className="mcx-meter" role="meter" aria-label={zh ? "已用上下文" : "Context used"} aria-valuemin={0} aria-valuemax={capacity}
      aria-valuenow={Math.min(used,capacity)} aria-valuetext={short(used) + " of " + short(capacity) + " tokens"}>
      <div className="mcx-track">
        {segments.map((item,i)=><span className="mcx-slice" key={item.id} data-on={active===item.id || undefined}
          data-dim={active && active!==item.id || undefined} data-fold={fold?.id===item.id || undefined}
          data-going={busy && pending.includes(item) || undefined}
          onMouseEnter={()=>{setHover(item.id);dismiss(undefined);}} onMouseLeave={()=>setHover(undefined)}
          style={{...tint(item),width:amounts[i]/Math.max(used,capacity)*100+"%"}}/>)}
      </div>
      <span className="mcx-mark-line" aria-hidden="true" style={{left:trigger / capacity * 100+"%"}}/>
    </div>
    <div className="mcx-meta">
      <span><b>{short(used)}</b>{zh ? " / " : " of "}{short(capacity)}</span>
      <span className="mcx-meta-end">{short(Math.max(0,capacity-used)) + (zh ? " 可用 · 压缩阈值 " : " left · compacts at ") + short(trigger)}</span>
    </div>
    <ul className="mcx-list" ref={list} style={{height:32 * Math.max(1,count(rows))}} aria-label={zh ? "上下文条目" : "Entries in the context"}>
      {!segments.length && <li className="mcx-empty">{zh ? "暂无记录" : "No entries"}</li>}
      {segments.map((item,i)=>{
        const {kind="tool",entries=[],apps=[],label,id:key} = item;
        const going = busy && pending.includes(item);
        const folding = fold?.id===key;
        const interactive = hasCard(item);
        const old = short(total(entries));
        return <li className="mcx-row" key={key} data-kind={kind} data-on={active===key || undefined}
          data-going={going || undefined} data-fold={folding || undefined} data-card={interactive || undefined}
          aria-expanded={interactive ? card?.id===key : undefined} tabIndex={selected===key ? 0:-1}
          aria-label={names[locale][kind]+", "+label+", "+short(count(item.tokens))+" tokens"+(entries.length ? ", was "+old : "")+(going ? (zh ? "，压缩中" : ", being compacted") : "")}
          style={tint(item)}
          onMouseEnter={()=>{setHover(key);dismiss(undefined);}} onMouseLeave={()=>setHover(undefined)}
          onClick={()=>{if(interactive)toggle(key);}}
          onFocus={e=>{if(e.target.matches(":focus-visible")){setFocus(key);dismiss(undefined);}}} onBlur={()=>setFocus(undefined)}
          onKeyDown={e=>{
            const move: Record<string,number> = {Home:0,End:segments.length-1,ArrowUp:i-1,ArrowDown:i+1};
            if(Object.hasOwn(move,e.key)){
              e.preventDefault();setHover(undefined);
              (list.current?.children[Math.max(0,Math.min(segments.length-1,move[e.key]))] as HTMLElement)?.focus();
            } else if(interactive && (e.key==="Enter" || e.key===" ")){e.preventDefault();toggle(key);}
          }}>
          <span className="mcx-line">
            <Icon item={item}/>
            <span className="mcx-label" dir="auto" title={apps.length ? undefined : label}>{label}</span>
            {!!apps.length && <span className="mcx-apps" aria-hidden="true">
              {apps.slice(0,3).map(app=><AppIcon key={app.name} app={app}/>)}
              {apps.length>3 && <span className="mcx-app-more">+{apps.length-3}</span>}
            </span>}
            {!!entries.length && <span className="mcx-was">{entries.length}{zh ? " 条 · " : <>{" "}{entries.length===1 ? "entry" : "entries"} · </>}<s>{old}</s></span>}
            <span className="mcx-tokens">{short(Math.round(amounts[i]))}</span>
          </span>
          {folding && <span className="mcx-ghosts" aria-hidden="true" style={{height:entries.length*32*fold.remaining}}>
            {entries.map((r,j)=><span key={r.id} className="mcx-ghost" style={{...tint(r),opacity:Math.max(0,1.3*fold.remaining-.3),
              transform:"translateY("+(-32*(j+1)*(1-fold.remaining))+"px)"}}>
              <Icon item={r}/><span className="mcx-label" dir="auto">{r.label}</span><span className="mcx-tokens">{short(count(r.tokens))}</span>
            </span>)}
          </span>}
        </li>;
      })}
    </ul>
    <footer className="mcx-foot">
      <span className="mcx-legend" aria-hidden="true">{legend.map(kind=><span key={kind} className="mcx-key" style={tint({kind})}>
        <span className="mcx-swatch"/>{!zh && kind==="tool" ? "Tools" : !zh && kind==="file" ? "Files" : names[locale][kind]}
      </span>)}</span>
      {onCompact && <button type="button" className="mcx-btn" disabled={busy || !segments.length}
        onClick={()=>void action.run(()=>onCompact(segments))}>{failed ? (zh ? "重试" : "Retry") : (zh ? "立即压缩" : "Compact now")}</button>}
    </footer>
    {card && <Detail item={card} top={top} zh={zh}/>}
    <span className="mcx-sr" role="status" aria-live="polite">{failed ? (zh ? "压缩失败" : "Compaction failed") : result}</span>
  </section>;
}

export function ContextCompaction(props: ContextCompactionProps) {
  return <>
    <ComponentStyles name="context-compaction" css={css}/>
    {props.event ? <History key={props.event.id} {...props} event={props.event}/> : <Panel {...props}/>}
  </>;
}

const css = `
.mcx{
 --mcx-card:var(--mui-bg);--mcx-strong:var(--mui-text);--mcx-ink:var(--mui-text);--mcx-text:var(--mui-muted);--mcx-muted:var(--mui-faint);
 --mcx-track:var(--mui-surface-2);--mcx-edge:var(--mui-border);--mcx-hover:var(--mui-surface-2);--mcx-faint:var(--mui-border-strong);
 --mcx-blue:var(--mui-blue);--mcx-amber:var(--mui-amber);--mcx-focus:var(--mui-blue);--mcx-sheen:#ffffff80;--mcx-system:var(--mui-faint);
 --mcx-tools:#e8b000;--mcx-user:#ee3e9e;--mcx-assistant:#0190fe;--mcx-tool:#13b3a0;--mcx-file:#a651f0;--mcx-summary:#5fc88a;
 --mcx-paper:var(--mui-bg);--mcx-outline:var(--mui-border-strong);--mcx-flap:var(--mui-surface-2);--mcx-app-edge:var(--mui-border);
 --mcx-shadow:var(--mui-shadow-sm);--mcx-pop:var(--mui-shadow);--mcx-ease:cubic-bezier(.32,.72,.24,1);
 position:relative;display:grid;min-width:0;width:100%;max-width:460px;margin-inline:auto;padding:14px 16px 6px;
 border-radius:10px;box-shadow:var(--mcx-shadow);background:var(--mcx-card);container:mcx / inline-size;
 font:400 13px/20px var(--mui-font);text-align:left;color:var(--mcx-text);letter-spacing:normal;
}
[data-agent-tones=reference] .mcx{
 --mcx-card:#fff;--mcx-strong:#000;--mcx-ink:rgba(0,0,0,.88);--mcx-text:rgba(0,0,0,.61);--mcx-muted:rgba(0,0,0,.45);
 --mcx-faint:rgba(0,0,0,.27);--mcx-track:rgba(0,0,0,.04);--mcx-edge:rgba(0,0,0,.06);--mcx-hover:rgba(0,0,0,.03);
 --mcx-blue:rgba(0,96,226,.78);--mcx-amber:#e08a00;--mcx-focus:rgba(0,96,226,.7);--mcx-sheen:rgba(255,255,255,.7);
 --mcx-system:rgba(0,0,0,.3);--mcx-flap:#ececef;--mcx-outline:rgba(0,0,0,.2);--mcx-app-edge:rgba(0,0,0,.1);
 --mcx-shadow:0 0 0 .5px var(--mcx-edge),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --mcx-pop:0 0 0 .5px rgba(0,0,0,.08),0 8px 20px -8px rgba(0,0,0,.14),0 2px 6px -2px rgba(0,0,0,.06);
 font-family:Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased
}
[data-theme=dark] .mcx{
 --mcx-tools:#e6c24d;--mcx-user:#f06db5;--mcx-assistant:#4fb0fe;--mcx-tool:#4fc3b4;--mcx-file:#b98af0;--mcx-summary:#7dcf9f;
 --mcx-paper:#3a3a3e;--mcx-flap:#4a4a50;--mcx-outline:rgba(255,255,255,.16);--mcx-sheen:rgba(255,255,255,.14)
}
[data-theme=dark] [data-agent-tones=reference] .mcx,[data-theme=dark][data-agent-tones=reference] .mcx{
 --mcx-card:#1c1c1e;--mcx-strong:#fff;--mcx-ink:rgba(255,255,255,.9);--mcx-text:rgba(255,255,255,.62);--mcx-muted:rgba(255,255,255,.46);
 --mcx-faint:rgba(255,255,255,.3);--mcx-track:rgba(255,255,255,.06);--mcx-edge:rgba(255,255,255,.08);--mcx-hover:rgba(255,255,255,.05);
 --mcx-blue:rgba(77,141,255,.85);--mcx-amber:#ffb35c;--mcx-focus:rgba(77,141,255,.8);--mcx-system:rgba(255,255,255,.4);
 --mcx-flap:#4a4a50;--mcx-outline:rgba(255,255,255,.16);--mcx-app-edge:rgba(255,255,255,.14);--mcx-sheen:rgba(255,255,255,.14);
 --mcx-shadow:0 0 0 .5px var(--mcx-edge),0 1px 2px rgba(0,0,0,.4);
 --mcx-pop:0 0 0 .5px rgba(255,255,255,.1),0 8px 20px -8px rgba(0,0,0,.5),0 2px 6px -2px rgba(0,0,0,.3)
}
.mcx ul{margin:0;padding:0;list-style:none}
.mcx :is(.mcx-bar,.mcx-state,.mcx-line,.mcx-ghost,.mcx-foot,.mcx-event,.mcx-divider){display:flex;align-items:center;gap:8px;min-width:0}
.mcx :is(.mcx-model,.mcx-title,.mcx-meta-end,.mcx-label,.mcx-card-title,.mcx-card-name){min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-app-more,.mcx-card-num,.mcx-card-meta,.mcx-count){font-variant-numeric:tabular-nums}
.mcx :is(.mcx-meta,.mcx-pct,.mcx-was,.mcx-tokens,.mcx-card-meta,.mcx-legend,.mcx-card-more){font-size:12px;line-height:16px;color:var(--mcx-muted)}
.mcx-bar{min-height:20px;margin-bottom:12px}
.mcx-title{font-weight:500;color:var(--mcx-strong)}
.mcx-model,.mcx-badge{height:20px;border-radius:6px;font-size:12px;font-weight:500}
.mcx-model{max-width:40%;padding-inline:6px;background:var(--mcx-track)}
.mcx-state{flex:none;margin-left:auto}
.mcx-badge{display:inline-flex;align-items:center;gap:5px;padding:0 7px 0 5px;white-space:nowrap;background:color-mix(in srgb,var(--mcx-blue) 11%,transparent);color:color-mix(in srgb,var(--mcx-blue) 85%,var(--mcx-strong));animation:mcx-fade .24s ease both}
.mcx-badge[data-tone=warn]{padding-left:7px;background:color-mix(in srgb,var(--mcx-amber) 14%,transparent);color:var(--mcx-amber)}
.mcx .mcx-pct,.mcx-meta b{font-weight:500;color:var(--mcx-ink)}
.mcx-pct{min-width:34px;text-align:right;transition:color .2s}
.mcx .mcx-pct[data-over]{color:var(--mcx-amber)}
.mcx-mark{display:grid;flex:none;width:16px;height:16px;place-content:center;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;gap:1.5px}
.mcx-mark i{background:var(--mcx-color,var(--mcx-blue));border-radius:.75px;opacity:0}
.mcx-mark i[data-on]{opacity:1}
.mcx-mark[data-busy] i[data-on]{animation:mcx-pixel 1.2s ease-in-out infinite both}
.mcx-meter{position:relative;padding-block:4px}
.mcx-track{display:flex;gap:1px;height:8px;overflow:hidden;border-radius:3px;background:var(--mcx-track)}
.mcx-slice{position:relative;flex:none;min-width:0;overflow:hidden;background:var(--mcx-color);transition:opacity .2s,filter .2s;animation:mcx-grow .7s var(--mcx-ease) both}
.mcx-slice[data-on]{filter:saturate(1.15) brightness(.95)}
.mcx-slice[data-dim]{opacity:.35}
.mcx-mark-line{position:absolute;inset-block:0;width:0;margin-left:-.5px;border-left:1px dashed var(--mcx-amber);opacity:.8;pointer-events:none}
.mcx-meta{display:flex;justify-content:space-between;gap:12px;min-width:0;margin:4px 0 10px;white-space:nowrap}
.mcx .mcx-list{position:relative;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;margin-inline:-8px}
.mcx-empty{display:grid;height:100%;place-items:center;color:var(--mcx-muted)}
.mcx-row{position:relative;display:block;border-radius:6px;outline:none;cursor:default;transition:background-color .16s;animation:mcx-in .32s var(--mcx-ease) both}
.mcx-row[data-on],.mcx-event:is(button):hover{background:var(--mcx-hover)}
.mcx-row[data-card]{cursor:pointer}
.mcx-row:focus-visible,.mcx button:focus-visible{outline:2px solid var(--mcx-focus);outline-offset:-2px}
.mcx-line,.mcx-ghost{height:32px;padding-inline:8px}
.mcx-line{isolation:isolate}
.mcx-icon,.mcx-app{display:grid;flex:none;place-items:center;color:var(--mcx-color)}
.mcx-icon{width:16px;height:20px}
.mcx-icon[data-person]{--mcx-color:var(--mcx-ink)}
.mcx-glyph{display:block;width:16px;height:16px}
.mcx-doc{display:block;width:16px;height:20px;overflow:visible;filter:drop-shadow(0 .5px .5px rgba(0,0,0,.1))}
.mcx-doc-page,.mcx-doc-fold{stroke:var(--mcx-outline);stroke-width:.75;fill:var(--mcx-paper)}
.mcx-doc-fold{fill:var(--mcx-flap);stroke-linejoin:round}
.mcx-doc-ext{font-family:inherit;font-weight:700;letter-spacing:.02em;fill:#0070d6}
[data-theme=dark] .mcx-doc-ext{fill:#4fb0fe}
.mcx .mcx-label{min-width:min(64px,30%);color:var(--mcx-ink);transition:color .2s}
.mcx-row:is([data-kind=system],[data-kind=tools]) .mcx-label{color:var(--mcx-text)}
.mcx-row[data-kind=summary] .mcx-label{font-weight:500}
.mcx-apps{display:inline-flex;flex:none;align-items:center;margin-left:-5px}
.mcx-app{width:18px;height:18px;border-radius:5px;background:var(--mcx-card);margin-left:-4px;box-shadow:0 0 0 1.5px var(--mcx-card),inset 0 0 0 .5px var(--mcx-app-edge);color:var(--mcx-ink)}
.mcx-app:first-child{margin-left:0}
.mcx-app svg{width:11px;height:11px}
.mcx-app-more{flex:none;margin-left:4px;height:18px;font-size:12px;line-height:18px;font-weight:500;color:var(--mcx-muted)}
.mcx-was{flex:none;white-space:nowrap}
.mcx-was s{text-decoration-color:var(--mcx-faint)}
.mcx-tokens{flex:none;min-width:40px;margin-left:auto;text-align:right}
.mcx-row[data-going] .mcx-label,.mcx-ghost .mcx-label{color:var(--mcx-muted)}
.mcx [data-going]::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,transparent 20%,var(--mcx-sheen) 50%,transparent 80%) -150% 0/60% 100% no-repeat;animation:mcx-sheen 1.3s ease-in-out infinite}
.mcx-row[data-going]::after{border-radius:inherit;background-image:linear-gradient(100deg,transparent 25%,color-mix(in srgb,var(--mcx-blue) 9%,transparent) 50%,transparent 75%)}
.mcx [data-fold]{animation:none}
.mcx-ghosts{display:block;position:relative;z-index:0}
.mcx-ghost{position:relative;will-change:transform,opacity}
.mcx-row[data-fold] .mcx-line{position:relative;z-index:1;border-radius:inherit;background:var(--mcx-card)}
.mcx .mcx-foot{gap:12px;margin-top:6px;padding:8px 0 4px;border-top:.5px solid var(--mcx-edge)}
.mcx-legend{display:flex;flex:auto;flex-wrap:wrap;gap:4px 12px;min-width:0}
.mcx-key{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}
.mcx-swatch{flex:none;width:10px;height:10px;margin-inline:3px;border-radius:3px;background:var(--mcx-color)}
.mcx-key .mcx-swatch{width:8px;height:8px;border-radius:2px}
.mcx button{cursor:pointer;font:inherit;border:0}
.mcx button.mcx-btn{flex:none;height:28px;padding-inline:10px;border-radius:6px;background:var(--mcx-card);box-shadow:var(--mcx-shadow);font-weight:500;color:var(--mcx-strong);transition:background-color .16s,opacity .16s}
.mcx button.mcx-btn:hover{background:#fafafa}
[data-theme=dark] .mcx button.mcx-btn:hover{background:rgba(255,255,255,.06)}
.mcx button.mcx-btn:disabled{opacity:.45;cursor:default}
.mcx button.mcx-btn:focus-visible{outline-offset:2px}
.mcx-card{position:absolute;left:8px;z-index:5;display:grid;gap:6px;width:min(300px,100% - 16px);padding:10px 12px 11px;border-radius:10px;background:var(--mcx-card);box-shadow:var(--mcx-pop);pointer-events:none;animation:mcx-card .16s var(--mcx-ease) both}
.mcx-card-head{display:flex;align-items:baseline;gap:8px;min-width:0}
.mcx-card-title{flex:auto;font-weight:500;color:var(--mcx-ink)}
.mcx-card-meta,.mcx-card-num{flex:none;color:var(--mcx-muted)}
.mcx-card-list,.mcx-card-apps{display:grid;gap:2px}
.mcx-card-apps{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px}
.mcx-card li{display:flex;align-items:center;gap:7px;min-width:0;height:22px;font-size:12px;line-height:16px}
.mcx-card-apps .mcx-app{box-shadow:inset 0 0 0 .5px var(--mcx-app-edge)}
.mcx-card-name{flex:auto}
.mcx-app-icon{display:grid;place-items:center;width:12px;height:12px;color:var(--mcx-text)}
.mcx-app-icon svg{display:block;width:100%;height:100%}
.mcx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.mcx.mcx-history{padding:0;box-shadow:none;background:transparent}
.mcx-divider::before,.mcx-divider::after{content:"";height:1px;flex:1;background:var(--mcx-edge)}
.mcx .mcx-event{background:transparent;color:var(--mcx-text);border-radius:6px;flex-wrap:wrap;justify-content:center;padding:4px 6px;font-size:12px;gap:2px 6px}
.mcx-event svg{transition:transform .32s var(--mcx-ease)}
.mcx-event[aria-expanded=true] svg{transform:rotate(90deg)}
.mcx-details{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--mcx-ease)}
.mcx-details[data-open]{grid-template-rows:1fr}
.mcx-details>div{overflow:hidden}
.mcx-summary-body{margin:6px 12px 10px;padding-left:12px;border-left:2px solid var(--mcx-edge);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--mcx-ink)}
@container mcx (max-width:420px){
 .mcx-legend,.mcx-was{display:none}
 .mcx .mcx-foot{justify-content:flex-end}
}
@keyframes mcx-pixel{0%,100%{opacity:1}50%{opacity:.2}}
@keyframes mcx-sheen{from{background-position:-150% 0}to{background-position:250% 0}}
@keyframes mcx-in{from{opacity:0;transform:translateY(6px)}}
@keyframes mcx-grow{from{width:0}}
@keyframes mcx-fade{from{opacity:0}}
@keyframes mcx-card{from{opacity:0;transform:translateY(-3px) scale(.98)}}
`;
