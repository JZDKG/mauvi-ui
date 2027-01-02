// @dependency motion (motion/react)
import { ModelStyles } from "./effort-control.js";
import { ModelMenu } from "./model-menu.js";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconChevronDown, IconSearch, IconX } from "./icons";

export interface ModelOption {
  id: string;
  name: string;
  desc?: string;
  /** 速度标签，如「Fast」「Balanced」「Frontier」 */
  speed?: string;
  /** 价格文案，如「$3 / 1M」 */
  price?: string;
  recommended?: boolean;
  icon?: React.ReactNode;
  latencyMs?: number;
  pricePerM?: number;
  ratings?: { speed: number; quality: number; cost: number };
  disabled?: boolean;
}

export interface ModelPickerLabels {
  thinking?: string;
  webSearch?: string;
  effort?: string;
  low?: string;
  medium?: string;
  high?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  searchAria?: string;
  clearSearchAria?: string;
  listboxAria?: string;
  groupSearchResults?: string;
  groupRecommended?: string;
  groupAll?: string;
  emptyModels?: string;
  noMatch?: string;
  clearFilter?: string;
  foundAnnouncement?: (count: number) => string;
}

export interface ModelPickerProps {
  variant?: "search" | "metrics";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "end";
  side?: "top" | "bottom";
  defaultThinking?: boolean;
  defaultWebSearch?: boolean;
  defaultEffort?: "low" | "medium" | "high";
  disabled?: boolean;
  models?: ModelOption[];
  /** 受控选中模型 id */
  value?: string;
  defaultValue?: string;
  thinking?: boolean;
  onThinkingChange?: (enabled: boolean) => void;
  webSearch?: boolean;
  onWebSearchChange?: (enabled: boolean) => void;
  effort?: "low" | "medium" | "high";
  onEffortChange?: (effort: "low" | "medium" | "high") => void;
  onChange?: (id: string) => void;
  labels?: ModelPickerLabels;
}

const DEFAULT_LABELS: Required<ModelPickerLabels> = {
  thinking: "Extended thinking",
  webSearch: "Web search",
  effort: "Effort",
  low: "Low",
  medium: "Medium",
  high: "High",
  placeholder: "Select model",
  searchPlaceholder: "Search models…",
  searchAria: "Search models",
  clearSearchAria: "Clear search",
  listboxAria: "Select model",
  groupSearchResults: "Search results",
  groupRecommended: "Recommended",
  groupAll: "All models",
  emptyModels: "No models available",
  noMatch: "No matching models",
  clearFilter: "Clear filter",
  foundAnnouncement: (count) => `Found ${count} matching ${count === 1 ? "model" : "models"}`,
};

const DEFAULT_MODELS: ModelOption[] = [
  { id: "claude-sonnet", name: "Claude Sonnet", desc: "Balanced speed and code quality for everyday engineering", speed: "Balanced", price: "$3 / 1M", recommended: true },
  { id: "claude-opus", name: "Claude Opus", desc: "Frontier reasoning for complex architecture and large refactors", speed: "Frontier", price: "$15 / 1M", recommended: true },
  { id: "gpt-5", name: "GPT-5", desc: "Strong general reasoning with reliable tool calling", speed: "Balanced", price: "$1.25 / 1M" },
  { id: "gemini-flash", name: "Gemini Flash", desc: "Ultra-low latency for high-volume and lightweight tasks", speed: "Fast", price: "$0.30 / 1M" },
  { id: "deepseek", name: "DeepSeek", desc: "Cost-efficient coding and bilingual comprehension", speed: "Fast", price: "$0.27 / 1M" },
  { id: "qwen-local", name: "Qwen Local", desc: "Runs on-device — data stays local with zero marginal cost", speed: "Fast", price: "Free" },
];

const EASE_OUT = muiMotion.ease.out;

function speedClass(speed?: string): string {
  if (!speed) return "plain";
  const s = speed.trim().toLowerCase();
  if (speed === "快速" || s === "fast" || s === "instant" || s === "turbo") return "fast";
  if (speed === "最强" || s === "frontier" || s === "strong" || s === "best" || s === "max") return "strong";
  if (speed === "均衡" || s === "balanced" || s === "standard") return "balanced";
  return "plain";
}

interface Row {
  model: ModelOption;
  group: string;
}

export function ModelPicker(props: ModelPickerProps) {
  if (props.variant !== "metrics") return <LegacyModelPicker {...props} />;
  return (
    <>
      <ModelStyles />
      <ModelMenu {...props} />
    </>
  );
}

function LegacyModelPicker({
  models = DEFAULT_MODELS, value, defaultValue, onChange, labels,
  thinking, onThinkingChange, effort, onEffortChange, webSearch, onWebSearchChange,
}: ModelPickerProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const labelsRef = useRef(L);
  labelsRef.current = L;
  const reduceMotion = useHydratedReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [innerSelected, setInnerSelected] = useState<string>(
    value ?? defaultValue ?? models.find((m) => m.recommended)?.id ?? models[0]?.id ?? "",
  );
  const selected = value ?? innerSelected;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const [statusMsg, setStatusMsg] = useState("");
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = models.find((m) => m.id === selected)
    ?? (value === undefined ? models.find((m) => m.recommended) ?? models[0] : undefined);
  const initialRows = useMemo<Row[]>(() => [
    ...models.filter((m) => m.recommended).map((model) => ({ model, group: L.groupRecommended })),
    ...models.filter((m) => !m.recommended).map((model) => ({ model, group: L.groupAll })),
  ], [models, L]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialRows;
    return models
      .filter((m) => m.name.toLowerCase().includes(q) || (m.desc ?? "").toLowerCase().includes(q))
      .map((model) => ({ model, group: L.groupSearchResults }));
  }, [models, query, initialRows, L]);

  const activeIndex = rows.length === 0 ? -1 : Math.min(Math.max(highlight, 0), rows.length - 1);

  const openPanel = (initialOffset?: "start" | "end") => {
    setQuery("");
    if (initialOffset === "end" && initialRows.length > 0) {
      setHighlight(initialRows.length - 1);
    } else if (initialOffset === "start") {
      setHighlight(0);
    } else {
      const idx = initialRows.findIndex((r) => r.model.id === current?.id);
      setHighlight(idx >= 0 ? idx : 0);
    }
    setOpen(true);
  };

  // 打开时聚焦搜索框
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // 搜索结果数量播报（轻度防抖避免输入时刷屏）
  useEffect(() => {
    if (!open) {
      setStatusMsg("");
      return;
    }
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => {
      if (models.length === 0) setStatusMsg(labelsRef.current.emptyModels);
      else if (query.trim()) setStatusMsg(labelsRef.current.foundAnnouncement(rows.length));
      else setStatusMsg("");
    }, 180);
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, [open, query, rows.length, models.length]);

  // 高亮行滚动进可视区
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    panelRef.current
      ?.querySelector(`[data-row="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  // 外部点击 / 全局 Escape 关闭
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onDocKey);
    };
  }, [open]);

  const closePanel = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const pick = (id: string) => {
    if (value === undefined) setInnerSelected(id);
    onChange?.(id);
    closePanel();
  };

  const clearSearch = () => {
    setQuery("");
    setHighlight(0);
    searchRef.current?.focus();
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openPanel();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openPanel("end");
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (rows.length === 0) return;
      setHighlight((h) => Math.min(rows.length - 1, Math.max(0, h) + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (rows.length === 0) return;
      setHighlight((h) => Math.max(0, Math.min(rows.length - 1, h) - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      if (rows.length > 0) setHighlight(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (rows.length > 0) setHighlight(rows.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = activeIndex >= 0 ? rows[activeIndex] : undefined;
      if (row) pick(row.model.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.nativeEvent.stopPropagation();
      if (query) {
        clearSearch();
      } else {
        closePanel();
      }
    }
  };

  const groupedRows = useMemo(() => {
    const out: { group: string; id: string; items: { row: Row; index: number }[] }[] = [];
    rows.forEach((row, index) => {
      const last = out[out.length - 1];
      if (!last || last.group !== row.group) {
        out.push({ group: row.group, id: `${listboxId}-grp-${out.length}`, items: [{ row, index }] });
      } else {
        last.items.push({ row, index });
      }
    });
    return out;
  }, [rows, listboxId]);

  const activeOptId = activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined;

  return (
    <motion.div
      className="mui-anim mui-mp"
      ref={rootRef}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      onBlur={(e) => {
        if (open && e.relatedTarget instanceof Node && !rootRef.current?.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <ComponentStyles name="ModelPicker" css={css} />
      <span className="mui-mp-sr" role="status" aria-live="polite">{statusMsg}</span>
      <button
        ref={triggerRef}
        type="button"
        className={`mui-mp-trigger ${open ? "open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => (open ? setOpen(false) : openPanel())}
        onKeyDown={onTriggerKey}
      >
        <span className="mui-mp-current">{current?.name ?? L.placeholder}</span>
        {current?.speed && (
          <span className={`mui-mp-speed ${speedClass(current.speed)}`}>{current.speed}</span>
        )}
        {current?.price && <span className="mui-mp-trigger-price">{current.price}</span>}
        <IconChevronDown size={15} className={`mui-mp-chevron ${open ? "open" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            className="mui-mp-panel"
            ref={panelRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
            transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.17, ease: EASE_OUT }}
            style={{ transformOrigin: "top left" }}
          >
            <div className="mui-mp-search">
              <IconSearch size={14} className="mui-mp-search-icon" />
              <input
                ref={searchRef}
                role="combobox"
                aria-label={L.searchAria}
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={activeOptId}
                className="mui-mp-input"
                value={query}
                placeholder={L.searchPlaceholder}
                onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
                onKeyDown={onKey}
              />
              <AnimatePresence initial={false}>
                {query.length > 0 && (
                  <motion.button
                    key="clear"
                    type="button"
                    className="mui-mp-clear"
                    aria-label={L.clearSearchAria}
                    onClick={clearSearch}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                    transition={reduceMotion ? { duration: 0.08 } : { duration: 0.14, ease: EASE_OUT }}
                  >
                    <IconX size={13} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <motion.div
              id={listboxId}
              className="mui-mp-list"
              role="listbox"
              aria-label={L.listboxAria}
              layoutScroll
            >
              <AnimatePresence mode="wait" initial={false}>
                {rows.length === 0 ? (
                  <motion.div
                    key="empty"
                    className="mui-mp-empty"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={reduceMotion ? { duration: 0.08 } : { duration: 0.15, ease: EASE_OUT }}
                  >
                    <span>{models.length === 0 ? L.emptyModels : L.noMatch}</span>
                    {query.trim() && (
                      <button type="button" className="mui-mp-empty-reset" onClick={clearSearch}>
                        {L.clearFilter}
                      </button>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key={query.trim() ? "filtered" : "grouped"}
                    initial={reduceMotion ? false : { opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0.7 }}
                    transition={reduceMotion ? { duration: 0.08 } : { duration: 0.14, ease: EASE_OUT }}
                  >
                    {groupedRows.map((g) => (
                      <div key={g.group} role="group" aria-labelledby={g.id}>
                        <div id={g.id} className="mui-mp-group" role="presentation">{g.group}</div>
                        {g.items.map(({ row, index: i }) => {
                          const isSelected = row.model.id === current?.id;
                          const isActive = i === activeIndex;
                          return (
                            <button
                              key={`${row.group}-${row.model.id}`}
                              id={`${listboxId}-opt-${i}`}
                              type="button"
                              tabIndex={-1}
                              role="option"
                              aria-selected={isSelected}
                              data-row={i}
                              className={`mui-mp-row ${isSelected ? "selected" : ""} ${isActive ? "highlight" : ""}`}
                              onMouseEnter={() => setHighlight(i)}
                              onClick={() => pick(row.model.id)}
                            >
                              {isActive && !reduceMotion && (
                                <motion.span
                                  className={`mui-mp-row-hl ${isSelected ? "selected" : ""}`}
                                  layoutId={`${listboxId}-hl`}
                                  aria-hidden="true"
                                  transition={muiMotion.spring.snappy}
                                />
                              )}
                              <span className="mui-mp-row-content">
                                <span className="mui-mp-row-main">
                                  <span className="mui-mp-row-name">{row.model.name}</span>
                                  {row.model.desc && <span className="mui-mp-row-desc">{row.model.desc}</span>}
                                </span>
                                {row.model.speed && (
                                  <span className={`mui-mp-speed ${speedClass(row.model.speed)}`}>{row.model.speed}</span>
                                )}
                                {row.model.price && <span className="mui-mp-row-price">{row.model.price}</span>}
                                <span className="mui-mp-row-check" aria-hidden="true">
                                  {isSelected && (
                                    <motion.span
                                      className="mui-mp-check-icon"
                                      initial={reduceMotion ? false : { scale: 0.72, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={reduceMotion ? { duration: 0 } : muiMotion.spring.snappy}
                                    >
                                      <IconCheck size={15} />
                                    </motion.span>
                                  )}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            {(onThinkingChange || onWebSearchChange) && <div className="mui-mp-settings">
              {onThinkingChange && (
                <button type="button" role="switch" aria-checked={!!thinking} onClick={() => onThinkingChange(!thinking)}>
                  {L.thinking}<span aria-hidden="true" />
                </button>
              )}
              {thinking && onEffortChange && (
                <motion.div role="group" aria-label={L.effort} className="mui-mp-effort"
                  initial={reduceMotion ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: reduceMotion ? 0 : muiMotion.duration.base, ease: EASE_OUT }}>
                  <span>{L.effort}</span>
                  {(["low", "medium", "high"] as const).map(level => (
                    <button type="button" key={level} aria-pressed={(effort ?? "medium") === level}
                      onClick={() => onEffortChange(level)}>{L[level]}</button>
                  ))}
                </motion.div>
              )}
              {onWebSearchChange && (
                <button type="button" role="switch" aria-checked={!!webSearch} onClick={() => onWebSearchChange(!webSearch)}>
                  {L.webSearch}<span aria-hidden="true" />
                </button>
              )}
            </div>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const css = `
.mui-mp,.mui-mp *{box-sizing:border-box}
.mui-mp{position:relative;display:inline-block;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-mp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-mp-trigger{
  display:inline-flex;
  align-items:center;
  gap:8px;
  min-height:36px;
  padding:6px 11px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-trigger:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-mp-trigger.open{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-mp-trigger:active{transform:scale(.97)}
.mui-mp-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-mp-current{font-weight:600}
.mui-mp-trigger-price{font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-mp-chevron{color:var(--mui-muted);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-mp-chevron.open{transform:rotate(180deg)}
.mui-mp-speed{flex:none;padding:0 6px;border-radius:99px;font-size:11px;font-weight:600;line-height:18px;white-space:nowrap}
.mui-mp-speed.fast{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mp-speed.balanced{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mp-speed.strong{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-mp-speed.plain{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-mp-panel{
  position:absolute;
  top:calc(100% + 6px);
  left:0;
  z-index:50;
  width:min(368px,92vw);
  border:1px solid var(--mui-border);
  border-radius:14px;
  background:var(--mui-panel);
  box-shadow:0 12px 32px rgba(0,0,0,.1),var(--mui-shadow);
  overflow:hidden;
}
[data-theme="dark"] .mui-mp-panel{box-shadow:0 14px 36px rgba(0,0,0,.45),var(--mui-shadow)}
.mui-mp-search{
  display:flex;
  align-items:center;
  gap:8px;
  padding:9px 10px 9px 12px;
  border-bottom:1px solid var(--mui-border);
  transition:box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-search:focus-within{box-shadow:inset 0 -2px 0 var(--mui-blue)}
@media (forced-colors: active){.mui-mp-search:focus-within{outline:2px solid Highlight;outline-offset:-2px}}
.mui-mp-search-icon{color:var(--mui-faint);flex:none}
.mui-mp-input{flex:1;min-width:0;border:0;outline:none;background:none;color:var(--mui-text);font:inherit;font-size:13.5px}
.mui-mp-input::placeholder{color:var(--mui-faint)}
.mui-mp-clear{
  flex:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:24px;
  min-height:24px;
  padding:0;
  border:0;
  border-radius:6px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-mp-clear:active{transform:scale(.97)}
.mui-mp-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-mp-settings{padding:6px 10px;border-top:1px solid var(--mui-border)}
.mui-mp-settings button{border:none;border-radius:7px;background:transparent;cursor:pointer;color:inherit;font:inherit;min-height:32px}
.mui-mp-settings button:focus-visible{outline:2px solid var(--mui-blue)}
.mui-mp-settings [role=switch]{display:flex;justify-content:space-between;align-items:center;width:100%}
.mui-mp-settings [role=switch] span{display:block;width:28px;height:16px;border-radius:99px;padding:2px;background:var(--mui-faint)}
.mui-mp-settings [role=switch] span::before{content:"";display:block;width:12px;height:12px;border-radius:50%;background:var(--mui-panel);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-mp-settings [aria-checked=true] span{background:var(--mui-blue)}
.mui-mp-settings [aria-checked=true] span::before{transform:translateX(12px)}
.mui-mp-effort{display:flex;align-items:center;flex-wrap:wrap;gap:2px;padding-inline:6px;overflow:hidden;font-size:12px;color:var(--mui-muted)}
.mui-mp-effort span{margin-right:auto}
.mui-mp-effort button[aria-pressed=true]{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mp-list{
  position:relative;
  max-height:320px;
  overflow-y:auto;
  padding:6px;
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-mp-list::-webkit-scrollbar{width:6px}
.mui-mp-list::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-mp-group{
  padding:7px 8px 4px;
  font-size:11px;
  font-weight:600;
  letter-spacing:.05em;
  color:var(--mui-muted);
}
.mui-mp-row{
  position:relative;
  isolation:isolate;
  display:block;
  width:100%;
  padding:8px;
  border:0;
  border-radius:8px;
  background:none;
  color:var(--mui-text);
  cursor:pointer;
  font:inherit;
  text-align:left;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-row:active{transform:scale(.985)}
.mui-mp-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-mp-row.selected{background:var(--mui-blue-soft)}
.mui-mp-row-hl{
  position:absolute;
  inset:0;
  z-index:0;
  border-radius:8px;
  background:var(--mui-surface-2);
  pointer-events:none;
}
.mui-mp-row-hl.selected{
  background:var(--mui-blue-soft);
  box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent);
}
.mui-mp-row-content{
  position:relative;
  z-index:1;
  display:flex;
  align-items:center;
  gap:8px;
}
.mui-mp-row-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-mp-row-name{font-weight:550;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-desc{font-size:12px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-price{flex:none;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-mp-row-check{flex:none;width:16px;display:inline-flex;justify-content:center;color:var(--mui-blue)}
.mui-mp-check-icon{display:inline-flex}
.mui-mp-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  padding:22px 12px;
  text-align:center;
  font-size:13px;
  color:var(--mui-muted);
}
.mui-mp-empty-reset{
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  font-size:12px;
  font-weight:500;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mp-empty-reset:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-mp-empty-reset:active{transform:scale(.97)}
.mui-mp-empty-reset:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
@media (prefers-reduced-motion: reduce){
  .mui-mp-row.highlight{background:var(--mui-surface-2)}
  .mui-mp-row.selected.highlight{background:var(--mui-blue-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  .mui-mp-trigger,.mui-mp-clear,.mui-mp-row,.mui-mp-empty-reset,.mui-mp-chevron{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-mp-trigger:active,.mui-mp-clear:active,.mui-mp-row:active,.mui-mp-empty-reset:active{transform:none}
}
`;

export { ModelCatalogPicker, modelEfforts, type CatalogModel, type ModelCatalog, type ModelCatalogPickerProps } from "./model-catalog.js";
