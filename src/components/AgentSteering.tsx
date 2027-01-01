import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, useHydratedReducedMotion } from "./shared";

export interface SteeringNote {
  /** Keep the same ID when a queued note is picked up by a step. */
  id: string;
  text: string;
  mode?: "next" | "now";
}
export interface SteeringStep {
  id: string;
  title: string;
  status: "done" | "active" | "pending";
  elapsedMs?: number;
  notes?: readonly SteeringNote[];
}
export interface SteeringRequest {
  /** Opaque, immutable execution identity, including the assignment. */
  readonly targetId: string;
  readonly text: string;
  readonly mode: "next" | "now";
  readonly idempotencyKey: string;
}
export type SteeringReceipt = "accepted" | "rejected" | "unknown";
type Submit = (request: SteeringRequest) => SteeringReceipt | Promise<SteeringReceipt>;
type Action = () => void | Promise<void>;

export interface AgentSteeringProps {
  /** Set to null when the run loses eligibility. Keep the component mounted to retain its draft. */
  targetId: string | null;
  title: string;
  model: string;
  status: "running" | "paused" | "done" | "stopped";
  elapsedMs: number;
  steps: readonly SteeringStep[];
  queue?: readonly SteeringNote[];
  onQueue: Submit;
  /** Only pass this if the host supports interrupting immediately. */
  onInterrupt?: Submit;
  /** Reconnect, verify the exact original receipt and only replay a confirmed missing request. */
  onRecover?: Submit;
  /** Show acknowledgement in the hint area while waiting for separate pickup evidence. */
  showReceipt?: boolean;
  onApplyNow?: (id: string) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
  onPause?: Action;
  onResume?: Action;
  onStop?: Action;
  locale?: "en" | "zh";
  /** A scripted suggestion, never submitted as a user's draft. */
  suggestion?: string;
  onInteract?: () => void;
  /** Optional host controls, e.g. permission and model selectors. */
  controls?: ReactNode;
  topTray?: ReactNode;
  /** Hide without unmounting the bound draft while the host displays a different composer. */
  hidden?: boolean;
  onPresenceChange?: (holdsInput: boolean) => void;
  className?: string;
}

const ease = "cubic-bezier(.32,.72,.24,1)";
type Pos = { x: number; y: number; queued: boolean };
const layoutSelector = "[data-st-id]";
function usePlanMotion(layout: string) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef<{ height: number; items: Map<string, Pos> } | null>(null);
  const reduced = useHydratedReducedMotion();
  useLayoutEffect(() => {
    const card = ref.current;
    if (!card || !card.offsetWidth) return;
    const animations = new Set<Animation>();
    const rows = Array.from(card.querySelectorAll<HTMLElement>(layoutSelector));
    // Positions relative to the card exclude scrolling and centering of the preview.
    const old = previous.current;
    const bounds = card.getBoundingClientRect();
    const items = new Map<string, Pos>();
    const height = card.offsetHeight;
    const tween = (el: HTMLElement, frames: Keyframe[], duration: number) => {
      if (!el.animate) return;
      const a = el.animate(frames, { duration, easing: ease });
      animations.add(a);
      a.onfinish = a.oncancel = () => animations.delete(a);
    };
    // Read all positions before animating the queue. Its transform would also shift each child.
    for (const row of rows) {
      const id = row.dataset.stId!;
      const rect = row.getBoundingClientRect();
      const pos = { x: rect.left - bounds.left, y: rect.top - bounds.top, queued: !!row.dataset.queued };
      items.set(id, pos);
    }
    if (old && !reduced) for (const row of rows) {
      const id = row.dataset.stId!;
      const pos = items.get(id)!;
      const from = old.items.get(id);
      if (!from) {
        tween(row, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], 360);
      } else {
        if (from.queued && !pos.queued) row.dataset.landed = "true";
        const dx = from.x - pos.x, dy = from.y - pos.y;
        if (dx || dy) tween(row, [
          { transform: `translate(${dx}px, ${dy}px)`, zIndex: 2 },
          { transform: "none", zIndex: 2 },
        ], from.queued && !pos.queued ? 620 : 480);
      }
    }
    if (old && !reduced && old.height !== height) tween(card, [{ height: old.height + "px" }, { height: height + "px" }], 480);
    previous.current = { height, items };
    const resize = new ResizeObserver(() => {
      if (!previous.current || !card.offsetWidth || animations.size) return;
      const box = card.getBoundingClientRect();
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        items.set(row.dataset.stId!, { x: rect.left - box.left, y: rect.top - box.top, queued: !!row.dataset.queued });
      }
      previous.current.height = card.offsetHeight;
    });
    resize.observe(card);
    return () => {
      resize.disconnect();
      animations.forEach(a => a.cancel());
      animations.clear();
    };
  }, [layout, reduced]);
  return ref;
}

function Mark({ status }: { status: SteeringStep["status"] }) {
  return <svg width="16" height="16" viewBox="0 0 16 16">
    {status === "done" ? <>
      <circle cx="8" cy="8" r="6.5" fill="currentColor" />
      <path d="m5.4 8.2 1.8 1.8 3.4-3.7" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </> : status === "active" ? <>
      <circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.6" />
      <path d="M8 2.2a5.8 5.8 0 0 1 5.8 5.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </> : <circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.2" />}
  </svg>;
}

function NoteRow({ note, zh }: { note: SteeringNote; zh: boolean }) {
  return <div className="mst-note" data-st-id={"n:" + note.id}>
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 2.4v3.4c0 .9.7 1.6 1.6 1.6h4.6M7.6 5.6l1.8 1.8-1.8 1.8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className="mst-note-text" dir="auto">{note.text}</span>
    <span className="mst-note-tag">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="m2.8 6.2 2 2 4.4-4.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {note.mode === "now" ? (zh ? "已打断" : "Interrupted") : (zh ? "已读取" : "Picked up")}
    </span>
  </div>;
}

function clock(ms: number, zh: boolean) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const seconds = String(s % 60).padStart(s >= 60 ? 2 : 1, "0");
  return (s >= 60 ? Math.floor(s / 60) + (zh ? "分 " : "m ") : "") + seconds + (zh ? "秒" : "s");
}

export function AgentSteering(p: AgentSteeringProps) {
  const { status, steps, queue = [], targetId, model } = p;
  const zh = p.locale === "zh";
  const stopped = status === "stopped";
  const done = status === "done" || stopped, paused = status === "paused";
  const [draft, setDraft] = useState<{ target: string; text: string }>();
  const [frozen, setFrozen] = useState<SteeringRequest>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"rejected" | "unknown" | "action">();
  const [receipt, setReceipt] = useState<SteeringRequest>();
  const [message, setMessage] = useState("");
  const [mac, setMac] = useState(false);
  const [editing, setEditing] = useState(false);
  const lock = useRef(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  // Time ticks and typing do not change the plan. Measure only when a row moves.
  const layout = JSON.stringify([steps.map(s => [s.id, s.notes?.map(n => n.id)]), queue.map(n => n.id)]);
  const card = usePlanMotion(layout);
  const unavailable = done || !targetId;
  const stale = !!draft && (unavailable || draft.target !== targetId);
  const blocked = unavailable || stale || busy || !!frozen;
  const text = draft?.text ?? (editing || done ? "" : p.suggestion ?? "");
  const holdsInput = !unavailable || !!draft || !!frozen;
  const { onPresenceChange } = p;
  useEffect(() => { onPresenceChange?.(holdsInput); }, [holdsInput, onPresenceChange]);
  const modifier = mac ? "⌘" : "Ctrl";
  const current = steps.findIndex(s => s.status === "active");
  const index = current >= 0 ? current : Math.min(steps.length - 1, steps.filter(s => s.status === "done").length);
  const control = paused ? p.onResume : p.onPause;
  const time = clock(p.elapsedMs, zh);
  const previousQueue = useRef(new Set<string>());
  const lastNotes = useRef(new Set(steps.flatMap(s => s.notes?.map(n => n.id) ?? [])));

  useEffect(() => { setMac(/Mac|iPad|iPhone/.test(navigator.platform)); }, []);
  useLayoutEffect(() => {
    const input = field.current!;
    input.style.height = "0px";
    input.style.height = Math.min(60, Math.max(20, input.scrollHeight)) + "px";
  }, [text, p.hidden]);

  useEffect(() => {
    const notes = steps.flatMap(s => s.notes ?? []);
    const picked = notes.filter(n => !lastNotes.current.has(n.id));
    const added = queue.find(n => !previousQueue.current.has(n.id));
    if (picked.length) {
      setReceipt(undefined);
      setMessage(model + (zh ? " 已读取：" : " picked up: ") + picked.map(n => n.text).join(", "));
    } else if (added) setMessage((zh ? "已排到下一步：" : "Queued for the next step: ") + added.text);
    lastNotes.current = new Set(notes.map(n => n.id));
    previousQueue.current = new Set(queue.map(n => n.id));
  }, [steps, queue, zh, model]);

  const submit = async (mode: "next" | "now", retry = false) => {
    if (lock.current || (retry ? !frozen : blocked || !draft?.text.trim())) return;
    const handler = retry ? p.onRecover : mode === "now" ? p.onInterrupt : p.onQueue;
    if (!handler) return;
    const request = frozen ?? Object.freeze({
      targetId: draft!.target, text: draft!.text.trim(), mode, idempotencyKey: crypto.randomUUID(),
    });
    lock.current = true;
    setFrozen(request);
    setBusy(true);
    setFailure(undefined);
    let result: SteeringReceipt = "unknown";
    try { result = await handler(request); } catch { /* never infer delivery from a network error */ }
    if (result === "accepted") {
      setDraft(undefined);
      setFrozen(undefined);
      if (p.showReceipt) setReceipt(request);
    } else if (result === "rejected" && !retry) {
      setFailure("rejected");
      setFrozen(undefined);
    } else setFailure("unknown");
    lock.current = false;
    setBusy(false);
  };

  const act = async (fn: Action) => {
    if (lock.current || frozen) return;
    p.onInteract?.();
    lock.current = true;
    setBusy(true);
    setFailure(undefined);
    try { await fn(); } catch { setFailure("action"); }
    finally { setBusy(false); lock.current = false; }
  };
  const unavailableText = done ? (zh ? "任务已结束" : "The run has finished") : (zh ? "当前无法追加指令" : "Unavailable");
  const label = zh ? "追加指令" : "Steer the agent";
  const hint = failure === "unknown" ? (p.onRecover
    ? (zh ? "提交结果未确认，请核对原请求。" : "Delivery unconfirmed. Check the original request.")
    : (zh ? "提交结果未确认，放弃不会撤回请求。" : "Delivery unconfirmed. Discarding does not cancel delivery."))
    : busy && frozen ? (zh ? "正在确认追加指令…" : "Confirming instruction…")
    : stale ? (zh ? "执行目标已变化，草稿已保留。" : "Run changed. Your draft has been kept.")
    : failure === "rejected" ? (zh ? "请求被拒绝，可修改后再提交。" : "Request rejected. Edit and try again.")
    : failure === "action" ? (zh ? "操作失败，请重试。" : "Action failed. Try again.")
    : receipt && receipt.targetId === targetId && !done ? (zh ? "已受理，等待读取" : "Accepted, awaiting pickup") : "";
  const check = failure === "unknown" && !!p.onRecover;
  const checkLabel = zh ? "核对原请求" : "Check receipt";
  const clear = () => {
    if (lock.current) return;
    setFrozen(undefined);
    setDraft(undefined);
    setFailure(undefined);
    setReceipt(undefined);
    field.current?.focus();
  };

  return <div hidden={p.hidden} lang={p.locale ?? "en"} className={`mui-anim mui-st ${p.className ?? ""}`} data-status={status}>
    <ComponentStyles name="AgentSteering" css={css} />
    <div className="mst-card" ref={card}>
      <header className="mst-head">
        <span className="mst-spark"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M7 1.2c.4 2.9 1.9 4.4 4.8 4.8-2.9.4-4.4 1.9-4.8 4.8C6.6 7.9 5.1 6.4 2.2 6 5.1 5.6 6.6 4.1 7 1.2Z" fill="currentColor" />
          <circle cx="11.6" cy="11.4" r="1.1" fill="currentColor" opacity="0.55" />
        </svg></span>
        <div className="mst-heading">
          <span className="mst-title" dir="auto" title={p.title}>{p.title}</span>
          <span className="mst-sub"><span className="mst-agent" title={model}>{model}</span>
            <span className="mst-dot" aria-hidden="true">·</span>
            <span className="mst-count">{done || !steps.length ? (zh ? `${steps.length} 步` : `${steps.length} steps`)
              : zh ? `第 ${index + 1} / ${steps.length} 步` : `Step ${index + 1} of ${steps.length}`}</span>
          </span>
        </div>
        <span className="mst-state" data-status={status}><span className="mst-pulse" aria-hidden="true" />
          {stopped ? (zh ? "已停止" : "Stopped") : paused ? (zh ? "已暂停" : "Paused") : done ? (zh ? "完成于 " : "Done in ") : (zh ? "运行中 · " : "Running · ")}{!paused && !stopped && time}
        </span>
        {!done && control && <button key={status} type="button" className="mst-icon-btn" onClick={() => act(control)} disabled={busy || !!frozen}
          title={paused ? (zh ? "继续" : "Resume") : (zh ? "暂停" : "Pause")}
          aria-label={paused ? (zh ? "继续运行" : "Resume the run") : (zh ? "暂停运行" : "Pause the run")}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {paused ? <path d="M5 3.6v8.8c0 .6.6.9 1.1.6l6.6-4.4a.7.7 0 0 0 0-1.2L6.1 3c-.5-.3-1.1 0-1.1.6Z" fill="currentColor" /> :
              <><rect x="4.2" y="3.4" width="2.6" height="9.2" rx="0.9" fill="currentColor" /><rect x="9.2" y="3.4" width="2.6" height="9.2" rx="0.9" fill="currentColor" /></>}
          </svg>
        </button>}
      </header>
      <ol className="mst-plan" aria-label={zh ? "计划" : "Plan"}>
        {steps.map(step => {
          const state = step.status;
          return <li className="mst-step" key={step.id} data-st-id={"s:" + step.id} data-status={state} aria-current={state === "active" ? "step" : undefined}>
            <div className="mst-step-row">
              <span className="mst-step-icon" data-status={state} aria-hidden="true"><Mark status={state} /></span>
              <span className="mst-step-title" dir="auto" title={step.title}>{step.title}</span>
              <span className="mst-step-time">{state !== "pending" && !(paused && state === "active") && step.elapsedMs != null ? (step.elapsedMs / 1000).toFixed(1) + "s" : ""}</span>
            </div>
            {step.notes?.map(note => <NoteRow key={note.id} note={note} zh={zh} />)}
          </li>;
        })}
      </ol>
      {!!queue.length && <div className="mst-queue" data-st-id="queue">
        <div className="mst-label">{zh ? "已排到下一步" : "Queued for the next step"} <span>{queue.length}</span></div>
        <ul className="mst-queued">
          {queue.map(n => <li key={n.id} className="mst-chip" data-st-id={"n:" + n.id} data-queued="true">
            <span className="mst-chip-text" dir="auto">{n.text}</span>
            {!done && p.onApplyNow && <button type="button" className="mst-chip-btn" disabled={busy || !!frozen}
              title={zh ? `立即应用 (${modifier}↵)` : `Apply now (${modifier}↵)`} onClick={() => act(() => p.onApplyNow!(n.id))}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6.9 1 2.6 6.6h3l-.5 4.4 4.3-5.6h-3L6.9 1Z" fill="currentColor" /></svg>{zh ? "立即" : "Now"}
            </button>}
            {p.onRemove && <button type="button" className="mst-chip-x" disabled={busy || !!frozen} aria-label={zh ? `移除“${n.text}”` : `Remove “${n.text}”`} onClick={() => act(() => p.onRemove!(n.id))}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m3.4 3.4 5.2 5.2M8.6 3.4 3.4 8.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>}
          </li>)}
        </ul>
      </div>}
      <div className="mst-compose" data-st-id="compose">
        {p.topTray}
        <div className="mst-field" data-disabled={(unavailable && !frozen) || undefined}
          onClick={e => {
            if (e.target === e.currentTarget) field.current?.focus();
          }}>
          <textarea ref={field} rows={1} placeholder={unavailable ? unavailableText : label + "…"} aria-label={label} dir="auto"
            disabled={unavailable && !draft} readOnly={blocked} value={text} aria-describedby={id}
            onFocus={() => { setEditing(true); p.onInteract?.(); }}
            onChange={e => {
              if (blocked || !targetId) return;
              setReceipt(undefined);
              setDraft(e.target.value ? { text: e.target.value, target: targetId } : undefined);
              setFailure(undefined);
            }}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing || e.keyCode === 229 || e.defaultPrevented || blocked) return;
              if (e.key === "Escape") { e.preventDefault(); clear(); }
              if (e.key !== "Enter" || e.shiftKey) return;
              e.preventDefault();
              if (!e.repeat) void submit(e.ctrlKey || e.metaKey ? "now" : "next");
            }}
          />
          {p.onStop && !done && <button type="button" className="mst-icon-btn" disabled={busy || !!frozen}
            aria-label={zh ? "停止运行" : "Stop run"} onClick={() => act(p.onStop!)}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5" fill="currentColor" /></svg>
          </button>}
          {(!p.onStop || done || !!text.trim() || !!frozen) && <button type="button" className="mst-send"
            aria-label={check ? checkLabel : zh ? "排到下一步" : "Queue for the next step"}
            aria-busy={busy && !!frozen} title={check ? checkLabel : undefined}
            disabled={busy || (!check && (blocked || !text.trim()))} onClick={() => {
              if (check && frozen) { void submit(frozen.mode, true); return; }
              if (!draft) { field.current?.focus(); return; }
              void submit("next");
            }}>
            {busy && frozen ? <span className="mst-wait" aria-hidden="true"><Mark status="active" /></span> :
            check ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 7a5.1 5.1 0 1 0-.6 3.5M13 3.5V7H9.5" />
            </svg> :
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12.6V3.6M4.2 7.2 8 3.4l3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </button>}
        </div>
        {p.controls}
        <div className="mst-hint" id={id}>
          {hint ? <>
            <span role="status" className="mst-feedback">{hint}</span>
            {failure === "unknown" && <button type="button" onClick={clear}>
              {zh ? "放弃核对" : "Discard request"}
            </button>}
            {((stale && !frozen) || failure === "rejected") && <button type="button" onClick={clear}>{zh ? "放弃草稿" : "Discard draft"}</button>}
          </> : done ? <span>{zh ? "队列中未读取的指令未生效" : "Notes still in the queue were not used"}</span>
          : !targetId ? <span>{unavailableText}</span> : <>
            <span><kbd>↵</kbd> {zh ? "下一步" : "next step"}</span>
            {p.onInterrupt && <span><kbd>{modifier}</kbd><kbd>↵</kbd> {zh ? "立即打断" : "interrupt now"}</span>}
          </>}
        </div>
      </div>
    </div>
    <span className="mst-sr" aria-live="polite">{message}</span>
  </div>;
}

const css = `
.mui-st{
 --st-pause:#e8b000;--st-done:#1e8a4f;--st-ink:var(--mui-text);--st-strong:var(--mui-text);--st-mid:var(--mui-muted);--st-sub:var(--mui-faint);
 --st-dim:var(--mui-faint);--st-icon:var(--mui-icon);--st-card:var(--mui-bg);--st-soft:var(--mui-surface-2);
 --st-hair:var(--mui-border);--st-line:var(--mui-border-strong);--st-blue:var(--mui-blue);--st-tint:var(--mui-blue-soft);
 --st-hot:var(--mui-blue);--st-send:var(--mui-primary);--st-on:var(--mui-primary-text);
 --st-focus:var(--st-blue);--st-shadow:0 0 0 .5px var(--st-hair),0 1px 1px -1px rgba(0,0,0,0.1),0 1px 2px rgba(0,0,0,0.05);
 --st-inset:inset 0 0 0 .5px var(--st-hair);
 position:relative;container:steering/inline-size;width:100%;max-width:460px;margin-inline:auto;
 color:var(--st-mid);text-align:left;font:400 13px/20px var(--mui-font);letter-spacing:normal;
}
[data-agent-tones=reference] .mui-st{
 --st-ink:#000;--st-strong:rgba(0,0,0,0.88);--st-mid:rgba(0,0,0,0.61);--st-sub:rgba(0,0,0,0.45);
 --st-dim:rgba(0,0,0,0.27);--st-icon:rgba(0,0,0,0.447);--st-card:#fff;--st-soft:rgba(0,0,0,0.03);
 --st-hair:rgba(0,0,0,0.06);--st-line:#d9d9d9;--st-blue:rgba(0,96,226,0.765);--st-focus:rgba(0,96,226,0.7);--st-tint:rgba(0,96,226,0.06);
 --st-hot:rgba(0,96,226,0.35);--st-send:rgba(0,0,0,0.88);--st-on:#fcfcfc;
 font-family:Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
 color-scheme:light;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;text-size-adjust:100%;
}
[data-agent-tones=reference] .mui-st button{-webkit-tap-highlight-color:transparent}
[data-theme=dark] [data-agent-tones=reference] .mui-st,[data-agent-tones=reference][data-theme=dark] .mui-st{
 color-scheme:dark;
 --st-ink:white;--st-strong:rgba(255,255,255,0.9);--st-mid:rgba(255,255,255,0.62);--st-sub:rgba(255,255,255,0.45);
 --st-dim:rgba(255,255,255,0.28);--st-icon:rgba(255,255,255,0.5);--st-card:#1c1c1f;--st-soft:rgba(255,255,255,0.04);
 --st-hair:rgba(255,255,255,0.08);--st-line:#404043;--st-pause:#e6c24d;--st-done:#5fc88a;--st-blue:#4fb0fe;--st-focus:var(--st-blue);--st-tint:color-mix(in srgb,var(--st-blue) 12%,transparent);
 --st-hot:color-mix(in srgb,var(--st-blue) 45%,transparent);--st-send:rgba(255,255,255,0.92);--st-on:#141416;
 --st-shadow:0 0 0 .5px rgba(255,255,255,0.1),0 1px 2px rgba(0,0,0,0.4)
}
@media(min-width:761px){.mui-st{zoom:1.1}}
.mui-st svg{display:block;flex:none}
.mui-st button{box-sizing:border-box;display:grid;place-items:center;flex:none;border:0;margin:0;padding:0;background:none;
 color:inherit;cursor:pointer;font:inherit;text-align:left;border-radius:6px;transition:color .16s,background-color .16s}
.mui-st button:focus-visible{outline:2px solid var(--st-focus);outline-offset:2px}
.mui-st button:disabled{opacity:.45;cursor:default}
.mst-card{background:var(--st-card);border-radius:10px;box-shadow:var(--st-shadow);overflow:hidden}
.mst-head{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px}
.mst-spark,.mst-step-icon{display:grid;place-items:center;flex:none;width:16px;color:var(--st-blue)}
.mst-heading{display:grid;min-width:0;flex:1}
.mst-title,.mst-sub,.mst-agent,.mst-step-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mst-sub,.mst-agent,.mst-step-title{min-width:0}
.mst-title,.mst-step-title,.mst-chip-text,.mst-note-text{text-align:start}
.mst-title{color:var(--st-ink);font-weight:500}
.mst-sub,.mst-state{display:flex;font-size:12px;line-height:16px;color:var(--st-sub)}
.mst-state,.mst-count,.mst-step-time{font-variant-numeric:tabular-nums;flex:none}
.mst-state{gap:7px;align-items:center;white-space:nowrap;color:var(--st-mid)}
.mst-dot{margin-inline:6px;flex:none;color:var(--st-dim)}
.mst-pulse{width:6px;height:6px;border-radius:50%;position:relative;background:var(--st-blue)}
.mst-pulse:after{position:absolute;content:"";inset:-3px;background:var(--st-blue);border-radius:inherit;opacity:0;animation:mst-pulse 1.6s ease-out infinite}
.mst-state:not([data-status=running]) .mst-pulse:after{display:none}
.mst-state[data-status=stopped] .mst-pulse{background:var(--st-sub)}
.mst-state[data-status=paused] .mst-pulse{background:var(--st-pause)}
.mst-state[data-status=done] .mst-pulse{background:var(--st-done)}
.mui-st[data-status=paused] .mst-spark{color:var(--st-pause)}
.mui-st[data-status=done] .mst-spark{color:var(--st-done)}
.mui-st[data-status=paused] .mst-step[data-status=active] .mst-step-title{color:var(--st-strong);background:none;animation:none}
.mst-step-icon[data-status=done] path{stroke:var(--st-card)}
.mui-st .mst-icon-btn{width:28px;height:28px;box-shadow:var(--st-shadow);color:var(--st-icon);background:var(--st-card)}
.mui-st .mst-icon-btn:enabled:hover,.mui-st .mst-chip-x:enabled:hover{background:var(--st-soft);color:var(--st-strong)}
.mst-plan,.mst-queued{display:grid;list-style:none;padding:0;margin:0}
.mst-plan{border-top:1px solid var(--st-hair);padding:10px 14px 12px;grid-template-columns:minmax(0,1fr)}
.mst-step{position:relative;padding:5px 0;transition:opacity .24s}
.mst-step:not(:last-child):after{position:absolute;content:"";top:25px;left:7.5px;bottom:-3px;width:.5px;background:var(--st-line)}
.mst-step-row{display:flex;gap:10px;align-items:center}
.mst-step-icon[data-status=done]{animation:mst-pop .36s cubic-bezier(.32,.72,.24,1) both}
.mst-wait svg,.mst-step-icon[data-status=active] svg{animation:mst-spin .9s linear infinite}
.mst-step-icon[data-status=pending]{color:var(--st-dim)}
.mst-step-title{flex:1;transition:color .24s}
.mst-step[data-status=pending] .mst-step-title{color:var(--st-sub)}
.mst-step[data-status=active] .mst-step-title{font-weight:500;color:transparent;background-image:linear-gradient(90deg,var(--st-strong) 0%,var(--st-strong) 40%,var(--st-dim) 50%,var(--st-strong) 60%,var(--st-strong) 100%);background-size:300% 100%;background-clip:text;animation:mst-shimmer 2.2s linear infinite}
.mst-step-time{font-size:12px;color:var(--st-dim)}
.mst-note{display:flex;align-items:flex-start;gap:6px;padding:4px 8px 4px 6px;margin:4px 0 2px 26px;background:var(--st-soft);box-shadow:var(--st-inset);border-radius:6px;color:var(--st-strong);font-size:12px;line-height:16px}
.mst-note[data-landed]{animation:mst-land 1.4s ease both}
.mst-note>svg{margin-top:2px;color:var(--st-sub)}
.mst-note-text,.mst-chip-text{flex:1;min-width:0;overflow-wrap:anywhere}
.mst-note-tag{display:flex;align-items:center;gap:3px;flex:none;white-space:nowrap;font-weight:500;color:var(--st-blue)}
.mst-queue{border-top:1px solid var(--st-hair);padding:10px 12px 2px 14px}
.mst-label{display:flex;align-items:center;gap:6px;margin-bottom:6px;font-size:10px;line-height:16px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;color:var(--st-sub)}
.mst-label span{letter-spacing:normal;display:grid;place-items:center;min-width:16px;padding:0 4px;border-radius:4px;background:var(--st-hair);color:var(--st-mid);font-variant-numeric:tabular-nums}
.mst-queued{gap:6px}
.mst-chip{position:relative;min-height:32px;display:flex;align-items:center;gap:6px;padding:4px 4px 4px 10px;border-radius:8px;box-shadow:var(--st-shadow);background:var(--st-card);color:var(--st-strong)}
.mst-chip:before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:2px;border-radius:0 2px 2px 0;background:var(--st-blue)}
.mui-st .mst-chip button{transition:background-color .16s,color .16s}
.mst-note-text,.mst-chip-text{white-space:pre-line}
.mst-chip-text{font-size:12.5px;line-height:18px}
.mui-st .mst-chip-btn{height:24px;font-size:12px;font-weight:500;color:var(--st-mid);display:flex;justify-items:normal;gap:4px;padding:0 8px 0 6px}
.mui-st .mst-chip-btn:enabled:hover{color:var(--st-blue);background:var(--st-tint)}
.mui-st .mst-chip-x{width:24px;height:24px;color:var(--st-dim)}
.mst-compose{padding:10px 12px 10px 14px;border-top:1px solid var(--st-hair)}
.mst-field{display:flex;align-items:flex-end;gap:8px;min-height:36px;padding:4px 4px 4px 10px;background:var(--st-soft);box-shadow:var(--st-inset);border-radius:8px;transition:box-shadow .16s,background-color .16s}
.mst-field:not([data-disabled]){cursor:text}
.mst-field:focus-within{box-shadow:inset 0 0 0 .5px var(--st-line);background:var(--st-card)}
.mst-field[data-disabled]{opacity:.6}
.mst-field textarea{flex:1;min-width:0;padding:0;margin:4px 0;height:20px;border:0;outline:none;background:none;resize:none;font:inherit;color:var(--st-ink);overflow-y:auto}
.mst-field textarea::placeholder{color:var(--st-sub);opacity:1}
.mui-st .mst-send{width:28px;height:28px;background:var(--st-send);color:var(--st-on);transition:opacity .16s,transform .16s}
.mui-st .mst-send:disabled{opacity:.18}
.mui-st .mst-send:disabled:has(.mst-wait){opacity:.7}
.mui-st .mst-send:enabled:active{transform:scale(.94)}
.mst-hint{margin-top:8px;display:flex;gap:4px 14px;align-items:center;flex-wrap:wrap;font-size:12px;line-height:16px;color:var(--st-sub)}
.mst-hint>span{display:flex;gap:3px;align-items:center;white-space:nowrap}
.mst-hint .mst-feedback,.mui-st[data-status=done] .mst-hint span{white-space:normal;overflow-wrap:anywhere}
.mst-hint kbd{display:grid;place-items:center;min-width:16px;height:16px;padding:0 3px;border:0;box-shadow:var(--st-shadow);border-radius:4px;background:var(--st-card);font:inherit;font-size:10px;color:var(--st-mid)}
.mst-hint button{font-weight:500;color:var(--st-blue);min-height:24px}
.mst-sr{position:absolute;overflow:hidden;clip-path:inset(50%);width:1px;height:1px;white-space:nowrap}
@container steering (max-width:380px){
 .mst-head{display:grid;grid-template-columns:16px minmax(0,1fr) auto;row-gap:8px;padding:12px}
 .mst-spark{grid-row:1;align-self:center}.mst-heading{grid-row:1;grid-column:2}.mst-state{grid-row:2;grid-column:2;justify-self:start}
 .mst-head .mst-icon-btn{grid-row:1;grid-column:3}.mst-compose,.mst-queue{padding-left:12px}
}
@media(prefers-reduced-motion:reduce){
 .mui-st .mst-step[data-status=active] .mst-step-title{color:var(--st-strong);background:none}
 .mst-state .mst-pulse:after{display:none}
}
@keyframes mst-spin{to{transform:rotate(360deg)}}
@keyframes mst-shimmer{from{background-position:100% 0}to{background-position:0 0}}
@keyframes mst-pop{from{opacity:0;transform:scale(.6)}}
@keyframes mst-pulse{from{opacity:.45;transform:scale(.6)}to{opacity:0;transform:scale(1.8)}}
@keyframes mst-land{
 0%,30%{background-color:var(--st-tint);box-shadow:inset 0 0 0 .5px var(--st-hot)}
}
`;
