// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens } from "./shared";
import { IconCheck, IconChevronDown } from "./icons";

export interface ComposerModel { id: string; name: string; tag?: string }
export interface ChatComposerProps {
  models?: ComposerModel[];
  /** 初始输入内容（内部 state 管理，发送后清空） */
  value?: string;
  onSend?: (text: string, modelId: string) => void;
  generating?: boolean;
  onStop?: () => void;
  onAttach?: () => void;
  /** 上下文用量 0–1 */
  contextUsed?: number;
  placeholder?: string;
}

const DEFAULT_MODELS: ComposerModel[] = [
  { id: "mauvi-pro", name: "Mauvi Pro", tag: "快速" },
  { id: "mauvi-max", name: "Mauvi Max", tag: "深度" },
  { id: "mauvi-lite", name: "Mauvi Lite", tag: "轻量" },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const Paperclip = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);
const ArrowUp = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export function ChatComposer({
  models = DEFAULT_MODELS,
  value,
  onSend,
  generating,
  onStop,
  onAttach,
  contextUsed = 0,
  placeholder = "给 Mauvi 发消息…（Enter 发送，Shift+Enter 换行）",
}: ChatComposerProps) {
  const reduceMotion = useReducedMotion();
  const [text, setText] = useState(value ?? "");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [ringTipOpen, setRingTipOpen] = useState(false);

  const areaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listboxId = useId();
  const ringTipId = useId();

  const model = models.find((m) => m.id === modelId) ?? models[0];
  const safeContextUsed = Number.isFinite(contextUsed) ? contextUsed : 0;
  const used = Math.min(1, Math.max(0, safeContextUsed));
  const pct = Math.round(used * 100);
  const ringState = used >= 0.95 ? "critical" : used >= 0.8 ? "warning" : "normal";
  const ringColor = ringState === "critical" ? "var(--mui-red)" : ringState === "warning" ? "var(--mui-amber)" : "var(--mui-blue)";
  const ringHint = ringState === "critical" ? "即将满载" : ringState === "warning" ? "接近上限" : "充足";
  const circ = 2 * Math.PI * 8;

  // textarea 自适应高度（1–6 行，超出后内部滚动）
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  const activeIdxRef = useRef(0);
  activeIdxRef.current = Math.max(0, models.findIndex((m) => m.id === model?.id));

  // 点击外部 / Esc 关闭模型菜单，并在打开时聚焦当前选项
  useEffect(() => {
    if (!menuOpen) return;
    const raf = requestAnimationFrame(() => {
      optionRefs.current[activeIdxRef.current]?.focus();
    });
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !menuRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // WCAG 1.4.13：允许按 Esc 关闭上下文用量 tooltip
  useEffect(() => {
    if (!ringTipOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setRingTipOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [ringTipOpen]);

  const send = () => {
    const t = text.trim();
    if (!t || generating) return;
    onSend?.(t, model?.id ?? "");
    setText("");
  };

  // Enter 发送（含 IME isComposing 与 Safari keyCode 229 防护），Shift+Enter 换行，⌘/Ctrl+Enter 亦可发送
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.metaKey || e.ctrlKey || !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (models.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setMenuOpen(true);
    }
  };

  const onOptionKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (models.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      optionRefs.current[(idx + 1) % models.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      optionRefs.current[(idx - 1 + models.length) % models.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      optionRefs.current[models.length - 1]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const picked = models[idx];
      if (picked) {
        setModelId(picked.id);
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
  };

  const enterTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: EASE_OUT };

  const canSend = text.trim().length > 0;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-cc ${focused ? "focused" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <style>{muiTokens + css}</style>
        <textarea
          ref={areaRef}
          className="mui-cc-area"
          value={text}
          rows={1}
          placeholder={placeholder}
          aria-label="输入消息"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <div className="mui-cc-row">
          <button
            type="button"
            className="mui-cc-icon"
            aria-label="添加附件"
            title="添加附件"
            onClick={onAttach}
          >
            <Paperclip />
          </button>

          <div
            className="mui-cc-model-wrap"
            ref={menuRef}
            onBlur={(e) => {
              if (menuOpen && e.relatedTarget instanceof Node && !menuRef.current?.contains(e.relatedTarget)) {
                setMenuOpen(false);
              }
            }}
          >
            <button
              ref={triggerRef}
              type="button"
              className="mui-cc-model"
              disabled={models.length === 0}
              aria-haspopup="listbox"
              aria-expanded={menuOpen && models.length > 0}
              aria-controls={menuOpen && models.length > 0 ? listboxId : undefined}
              onClick={() => { if (models.length > 0) setMenuOpen((o) => !o); }}
              onKeyDown={onTriggerKeyDown}
            >
              <span className="mui-cc-model-name">{model?.name ?? "模型"}</span>
              {model?.tag && <span className="mui-cc-tag">{model.tag}</span>}
              <IconChevronDown size={13} className={`mui-cc-chev ${menuOpen && models.length > 0 ? "open" : ""}`} />
            </button>

            <AnimatePresence>
              {menuOpen && models.length > 0 && (
                <motion.div
                  key="model-menu"
                  id={listboxId}
                  className="mui-cc-menu"
                  role="listbox"
                  aria-label="选择模型"
                  initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                  style={{ transformOrigin: "bottom left" }}
                >
                  {models.map((m, idx) => (
                    <button
                      key={m.id}
                      ref={(el) => { optionRefs.current[idx] = el; }}
                      type="button"
                      role="option"
                      aria-selected={m.id === model?.id}
                      className={`mui-cc-opt ${m.id === model?.id ? "on" : ""}`}
                      onKeyDown={(e) => onOptionKeyDown(e, idx)}
                      onClick={() => {
                        setModelId(m.id);
                        setMenuOpen(false);
                        triggerRef.current?.focus();
                      }}
                    >
                      <span className="mui-cc-opt-name">{m.name}</span>
                      {m.tag && <span className="mui-cc-tag">{m.tag}</span>}
                      <span className="mui-cc-opt-check">{m.id === model?.id && <IconCheck size={14} />}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <span className="mui-cc-spacer" />

          {text.length > 0 && <span className="mui-cc-count">{text.length}</span>}

          <span
            className={`mui-cc-ring is-${ringState}`}
            tabIndex={0}
            role="img"
            aria-label={`上下文已用 ${pct}%（${ringHint}）`}
            aria-describedby={ringTipOpen ? ringTipId : undefined}
            onMouseEnter={() => setRingTipOpen(true)}
            onMouseLeave={() => setRingTipOpen(false)}
            onFocus={() => setRingTipOpen(true)}
            onBlur={() => setRingTipOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8" fill="none" stroke="var(--mui-border)" strokeWidth="2.4" />
              <motion.circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke={ringColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={false}
                animate={{ strokeDashoffset: circ * (1 - used) }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: EASE_OUT }}
                transform="rotate(-90 10 10)"
                className="mui-cc-ring-arc"
              />
            </svg>
            <span className="mui-cc-pct">{pct}%</span>

            <AnimatePresence>
              {ringTipOpen && (
                <motion.span
                  key="ring-tip"
                  id={ringTipId}
                  role="tooltip"
                  className="mui-cc-ring-tip"
                  initial={reduceMotion ? false : { opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                >
                  上下文已用 {pct}%
                  <span className={`mui-cc-ring-tip-state is-${ringState}`}>{ringHint}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          <button
            type="button"
            className={`mui-cc-send ${generating ? "stop" : ""}`}
            aria-label={generating ? "停止生成" : "发送"}
            title={generating ? "停止生成" : "发送（Enter）"}
            disabled={!generating && !canSend}
            onClick={generating ? onStop : send}
          >
            <AnimatePresence mode="wait" initial={false}>
              {generating ? (
                <motion.span
                  key="stop"
                  className="mui-cc-send-icon"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.65 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                >
                  <span className="mui-cc-square" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  className="mui-cc-send-icon"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.65, y: 2 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, y: -2 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                >
                  <ArrowUp />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-cc,.mui-cc *{box-sizing:border-box}
.mui-cc{--mui-cc-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:12px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);transition:border-color .18s ease-out,box-shadow .18s ease-out}
[data-theme="dark"] .mui-cc{--mui-cc-amber-text:var(--mui-amber)}
.mui-cc.focused{border-color:var(--mui-blue);box-shadow:0 0 0 3px var(--mui-blue-soft),0 2px 6px rgba(0,0,0,.05)}
@media (forced-colors: active){.mui-cc.focused{outline:2px solid Highlight;outline-offset:2px}}
.mui-cc-area{display:block;width:100%;max-height:140px;padding:2px 4px;border:0;outline:none;resize:none;background:none;color:var(--mui-text);font:inherit;line-height:1.55;overflow-y:auto}
.mui-cc-area::placeholder{color:var(--mui-faint)}
.mui-cc-row{display:flex;align-items:center;gap:6px;margin-top:8px}
.mui-cc-spacer{flex:1}
.mui-cc-icon{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:none;color:var(--mui-icon);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,transform .14s ease-out}
.mui-cc-icon:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cc-icon:active{transform:scale(.97)}
.mui-cc-icon:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-model-wrap{position:relative;min-width:0}
.mui-cc-model{display:inline-flex;align-items:center;gap:6px;max-width:100%;height:30px;padding:0 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,transform .14s ease-out}
.mui-cc-model-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cc-model:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-cc-model:active:not(:disabled){transform:scale(.97)}
.mui-cc-model:disabled{opacity:.5;cursor:default}
.mui-cc-model:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-tag{flex:none;padding:1px 6px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:11px;font-weight:600;line-height:1.5;white-space:nowrap}
.mui-cc-chev{flex:none;color:var(--mui-faint);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.mui-cc-chev.open{transform:rotate(180deg)}
.mui-cc-menu{position:absolute;bottom:calc(100% + 8px);left:0;z-index:20;min-width:200px;padding:5px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-panel);box-shadow:var(--mui-shadow)}
.mui-cc-opt{display:flex;align-items:center;gap:7px;width:100%;padding:7px 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;text-align:left;transition:background .14s ease-out}
.mui-cc-opt:hover{background:var(--mui-surface-2)}
.mui-cc-opt.on{background:var(--mui-surface)}
.mui-cc-opt:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px;background:var(--mui-surface-2)}
.mui-cc-opt-name{flex:1;font-weight:500}
.mui-cc-opt-check{display:grid;place-items:center;width:16px;color:var(--mui-blue)}
.mui-cc-count{flex:none;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-cc-ring{position:relative;flex:none;display:inline-flex;align-items:center;gap:5px;padding:3px 6px;margin:0 1px;border-radius:8px;cursor:default;transition:background .14s ease-out}
.mui-cc-ring:hover{background:var(--mui-surface)}
.mui-cc-ring:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-cc-ring-arc{transition:stroke .2s ease-out}
.mui-cc-pct{font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-ring.is-warning .mui-cc-pct{color:var(--mui-cc-amber-text);font-weight:600}
.mui-cc-ring.is-critical .mui-cc-pct{color:var(--mui-red);font-weight:600}
.mui-cc-ring-tip{position:absolute;bottom:calc(100% + 7px);right:0;z-index:20;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:11.5px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
[data-theme="dark"] .mui-cc-ring-tip{background:#262626;color:#f5f5f5;border-color:#404040}
.mui-cc-ring-tip-state{padding:0 5px;border-radius:4px;font-size:10.5px;font-weight:600;line-height:16px}
.mui-cc-ring-tip-state.is-normal{background:rgba(47,124,246,.22);color:#93c5fd}
.mui-cc-ring-tip-state.is-warning{background:rgba(245,158,11,.22);color:#fcd34d}
.mui-cc-ring-tip-state.is-critical{background:rgba(220,38,38,.25);color:#fca5a5}
.mui-cc-send{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,opacity .15s ease-out,transform .14s ease-out}
.mui-cc-send:hover:not(:disabled){opacity:.88}
.mui-cc-send:active:not(:disabled){transform:scale(.97)}
.mui-cc-send:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-send:disabled{background:var(--mui-surface-2);color:var(--mui-faint);cursor:default}
.mui-cc-send.stop{background:var(--mui-primary)}
.mui-cc-send.stop:hover{background:var(--mui-red);color:#fff;opacity:1}
[data-theme="dark"] .mui-cc-send.stop:hover{background:#dc2626;color:#fff}
.mui-cc-send-icon{display:grid;place-items:center;width:16px;height:16px}
.mui-cc-square{width:10px;height:10px;border-radius:2.5px;background:currentColor}
@media (prefers-reduced-motion: reduce){
  .mui-cc,.mui-cc-icon,.mui-cc-model,.mui-cc-chev,.mui-cc-opt,.mui-cc-ring,.mui-cc-ring-arc,.mui-cc-send{transition:none}
}
`;
