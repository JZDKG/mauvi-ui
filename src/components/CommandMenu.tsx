import { CommandPanel } from "./command-panel.js";
// @dependency motion (motion/react)
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import {
  IconCheck,
  IconFile,
  IconPencil,
  IconRefresh,
  IconSearch,
  IconTerminal,
  IconWrench,
  IconX,
} from "./icons";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  logo?: boolean;
  disabled?: boolean;
  /** 快捷键文案，如「⌘ N」 */
  shortcut?: string;
  icon?: ReactNode;
  /** 额外模糊匹配关键词 */
  keywords?: string[];
}

export interface CommandMenuLabels {
  triggerPlaceholder?: string;
  executedPrefix?: (label: string) => string;
  dialogAria?: string;
  searchAria?: string;
  inputPlaceholder?: string;
  clearSearchAria?: string;
  closeMenuAria?: string;
  listAria?: string;
  empty?: string;
  hintNavigate?: string;
  hintRun?: string;
  hintClose?: string;
  filteredCount?: (matched: number, total: number) => string;
  totalCount?: (total: number) => string;
  foundAnnouncement?: (count: number) => string;
  totalAnnouncement?: (count: number) => string;
}

export interface CommandMenuProps {
  variant?: "dialog" | "panel";
  autoFocus?: boolean;
  onClose?: () => void;
  commands?: CommandItem[];
  onRun?: (id: string, query?: string) => void;
  /** 受控开关；不传则内部管理，⌘K / Ctrl+K 全局切换 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: CommandMenuLabels;
}

const DEFAULT_LABELS: Required<CommandMenuLabels> = {
  triggerPlaceholder: "Search commands…",
  executedPrefix: (label) => `Ran: ${label}`,
  dialogAria: "Command menu",
  searchAria: "Search commands",
  inputPlaceholder: "Type a command or search…",
  clearSearchAria: "Clear search",
  closeMenuAria: "Close command menu",
  listAria: "Command list",
  empty: "No matching commands",
  hintNavigate: "Navigate",
  hintRun: "Run",
  hintClose: "Close",
  filteredCount: (matched, total) => `${matched} / ${total}`,
  totalCount: (total) => `${total} ${total === 1 ? "item" : "items"}`,
  foundAnnouncement: (count) => `Found ${count} ${count === 1 ? "command" : "commands"}`,
  totalAnnouncement: (count) => `${count} ${count === 1 ? "command" : "commands"} available`,
};

const DEFAULT_COMMANDS: CommandItem[] = [
  { id: "new-task", label: "New task", group: "Tasks", shortcut: "⌘ N", icon: <IconPencil size={15} />, keywords: ["create", "new", "task", "agent"] },
  { id: "run-tests", label: "Run test suite", group: "Tasks", shortcut: "⌘ T", icon: <IconTerminal size={15} />, keywords: ["test", "vitest", "check"] },
  { id: "retry-task", label: "Retry previous run", group: "Tasks", shortcut: "⌘ R", icon: <IconRefresh size={15} />, keywords: ["retry", "rerun"] },
  { id: "search-files", label: "Search files", group: "Navigation", shortcut: "⌘ P", icon: <IconSearch size={15} />, keywords: ["file", "find", "open"] },
  { id: "open-workspace", label: "Open workspace", group: "Navigation", shortcut: "⌘ O", icon: <IconFile size={15} />, keywords: ["workspace", "folder", "project"] },
  { id: "goto-history", label: "View run history", group: "Navigation", shortcut: "⌘ H", icon: <IconRefresh size={15} />, keywords: ["history", "logs", "runs"] },
  { id: "switch-model", label: "Switch model", group: "Settings", shortcut: "⌘ M", icon: <IconWrench size={15} />, keywords: ["model", "llm", "provider"] },
  { id: "autonomy", label: "Configure autonomy tier", group: "Settings", shortcut: "⌘ ,", icon: <IconWrench size={15} />, keywords: ["autonomy", "permissions", "settings"] },
  { id: "open-settings", label: "Open settings", group: "Settings", shortcut: "⌘ ⇧ ,", icon: <IconWrench size={15} />, keywords: ["settings", "preferences"] },
];

/** 包含匹配高分，子序列匹配按紧凑程度给分；不匹配返回 -1 */
function fuzzyScore(query: string, cmd: CommandItem): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const haystacks = [cmd.label, cmd.group, ...(cmd.keywords ?? [])].map((s) =>
    s.toLowerCase(),
  );
  let best = -1;
  for (const h of haystacks) {
    const idx = h.indexOf(q);
    if (idx >= 0) {
      best = Math.max(best, 100 - idx);
      continue;
    }
    // 子序列匹配
    let qi = 0;
    let first = -1;
    let last = -1;
    for (let i = 0; i < h.length && qi < q.length; i++) {
      if (h[i] === q[qi]) {
        if (first < 0) first = i;
        last = i;
        qi++;
      }
    }
    if (qi === q.length) {
      const span = last - first + 1;
      best = Math.max(best, 50 - (span - q.length) * 2 - first);
    }
  }
  return best;
}

const cmdInstances: {
  id: symbol;
  isOpen: () => boolean;
  setOpen: (next: boolean) => void;
}[] = [];

const EASE_OUT = muiMotion.ease.out;
const HIGHLIGHT_SPRING = muiMotion.spring.snappy;

export function CommandMenu(props: CommandMenuProps) {
  return props.variant === "panel" ? <CommandPanel {...props} /> : <LegacyCommandMenu {...props} />;
}

function LegacyCommandMenu({
  commands = DEFAULT_COMMANDS,
  onRun,
  open: openProp,
  onOpenChange,
  labels,
}: CommandMenuProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = openProp ?? internalOpen;
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [executed, setExecuted] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const overlayPressedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const instanceIdRef = useRef<symbol>(Symbol("CommandMenu"));
  const listboxId = useId();
  const hlLayoutId = `${listboxId}-active-row`;

  const openRef = useRef(open);
  const openPropRef = useRef(openProp);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    openRef.current = open;
    openPropRef.current = openProp;
    onOpenChangeRef.current = onOpenChange;
  }, [open, openProp, onOpenChange]);

  const setOpen = (next: boolean) => {
    if (openPropRef.current === undefined) setInternalOpen(next);
    onOpenChangeRef.current?.(next);
  };
  const setOpenRef = useRef(setOpen);
  useEffect(() => {
    setOpenRef.current = setOpen;
  });

  // 注册实例并处理全局 ⌘K / Ctrl+K（多实例下仅单一实例响应）
  useEffect(() => {
    const id = instanceIdRef.current;
    const entry = {
      id,
      isOpen: () => openRef.current,
      setOpen: (next: boolean) => setOpenRef.current(next),
    };
    cmdInstances.push(entry);

    const onGlobalKey = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) return;
      const openInst = cmdInstances.find((inst) => inst.isOpen());
      if (openInst) {
        if (openInst.id === id) {
          e.preventDefault();
          openInst.setOpen(false);
        }
        return;
      }
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return;
      if (cmdInstances[0]?.id === id) {
        e.preventDefault();
        setOpenRef.current(true);
      }
    };
    document.addEventListener("keydown", onGlobalKey);
    return () => {
      document.removeEventListener("keydown", onGlobalKey);
      const idx = cmdInstances.indexOf(entry);
      if (idx >= 0) cmdInstances.splice(idx, 1);
    };
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  // 打开时保存触发焦点并聚焦搜索框，关闭时恢复焦点
  useEffect(() => {
    let raf = 0;
    if (open && !wasOpenRef.current) {
      prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery("");
      setHighlight(0);
      raf = requestAnimationFrame(() => {
        if (inputRef.current?.isConnected) inputRef.current.focus({ preventScroll: true });
      });
    } else if (!open && wasOpenRef.current) {
      const target = prevFocusRef.current;
      prevFocusRef.current = null;
      if (target && target.isConnected) target.focus({ preventScroll: true });
    }
    wasOpenRef.current = open;
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [open]);

  // 打开时按 Escape 始终关闭（即使焦点离开输入框）
  useEffect(() => {
    if (!open) return;
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenRef.current(false);
      }
    };
    document.addEventListener("keydown", onDocKey);
    return () => document.removeEventListener("keydown", onDocKey);
  }, [open]);

  useEffect(() => { setHighlight(0); }, [query]);

  // 按分组渲染：组内按模糊分数排序，组序保持首次出现顺序
  const groups = useMemo(() => {
    const scored = commands
      .map((cmd) => ({ cmd, score: fuzzyScore(query, cmd) }))
      .filter((s) => s.score >= 0);
    const order: string[] = [];
    const byGroup = new Map<string, typeof scored>();
    for (const s of scored) {
      if (!byGroup.has(s.cmd.group)) {
        byGroup.set(s.cmd.group, []);
        order.push(s.cmd.group);
      }
      byGroup.get(s.cmd.group)!.push(s);
    }
    return order.map((group) => ({
      group,
      items: byGroup.get(group)!.sort((a, b) => b.score - a.score).map((s) => s.cmd),
    }));
  }, [commands, query]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const activeIndex = flat.length === 0 ? -1 : Math.min(Math.max(highlight, 0), flat.length - 1);
  const activeOptId = activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined;
  const trimmedQuery = query.trim();
  const resultAnnouncement = open
    ? flat.length === 0
      ? L.empty
      : trimmedQuery
        ? L.foundAnnouncement(flat.length)
        : L.totalAnnouncement(flat.length)
    : "";

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-row="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const run = (cmd: CommandItem) => {
    onRun?.(cmd.id);
    setOpen(false);
    setExecuted(cmd.label);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setExecuted(null), 1600);
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Tab" && panelRef.current) {
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'input:not([disabled]),button:not([disabled]):not([tabindex="-1"]),a[href],[tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (focusables.length === 1) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flat.length === 0) return;
      setHighlight((h) => Math.min(flat.length - 1, Math.max(0, h) + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length === 0) return;
      setHighlight((h) => Math.max(0, Math.min(flat.length - 1, h) - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      if (flat.length > 0) setHighlight(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (flat.length > 0) setHighlight(flat.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = activeIndex >= 0 ? flat[activeIndex] : undefined;
      if (cmd) run(cmd);
    }
  };

  let rowIndex = -1;

  return (
    <div className="mui-anim mui-cm">
      <ComponentStyles name="CommandMenu" css={css} />
      <div className="mui-cm-bar" inert={open ? true : undefined}>
        <button
          type="button"
          className="mui-cm-trigger"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? `${listboxId}-dialog` : undefined}
          onClick={() => setOpen(true)}
        >
          <IconSearch size={14} className="mui-cm-trigger-icon" />
          <span className="mui-cm-trigger-label">{L.triggerPlaceholder}</span>
          <span className="mui-cm-kbds" aria-hidden="true">
            <kbd className="mui-cm-kbd">⌘</kbd>
            <kbd className="mui-cm-kbd">K</kbd>
          </span>
        </button>
        <AnimatePresence initial={false}>
          {executed && (
            <motion.span
              key={executed}
              className="mui-cm-executed"
              role="status"
              aria-live="polite"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
            >
              <IconCheck size={13} />
              {L.executedPrefix(executed)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="cm-overlay"
            className="mui-cm-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
            onMouseDown={(e) => {
              overlayPressedRef.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (overlayPressedRef.current && e.target === e.currentTarget) {
                setOpen(false);
              }
              overlayPressedRef.current = false;
            }}
          >
            <motion.div
              ref={panelRef}
              id={`${listboxId}-dialog`}
              className="mui-cm-panel"
              role="dialog"
              aria-modal="true"
              aria-label={L.dialogAria}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.985 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={onDialogKeyDown}
            >
              <div className="mui-cm-search">
                <IconSearch size={16} className="mui-cm-search-icon" />
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-label={L.searchAria}
                  aria-expanded={open}
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeOptId}
                  className="mui-cm-input"
                  value={query}
                  placeholder={L.inputPlaceholder}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onKey}
                />
                {query && (
                  <button
                    type="button"
                    className="mui-cm-clear"
                    aria-label={L.clearSearchAria}
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus({ preventScroll: true });
                    }}
                  >
                    <IconX size={13} />
                  </button>
                )}
                <button
                  type="button"
                  className="mui-cm-esc"
                  aria-label={L.closeMenuAria}
                  onClick={() => setOpen(false)}
                >
                  esc
                </button>
              </div>
              <div id={listboxId} className="mui-cm-list" ref={listRef} role="listbox" aria-label={L.listAria}>
                {flat.length === 0 && (
                  <div className="mui-cm-empty">
                    <IconSearch size={20} className="mui-cm-empty-icon" />
                    <span>{L.empty}</span>
                  </div>
                )}
                {groups.map(({ group, items }, gi) => {
                  const groupId = `${listboxId}-grp-${gi}`;
                  return (
                    <div key={group} role="group" aria-labelledby={groupId}>
                      <div id={groupId} className="mui-cm-group" role="presentation">{group}</div>
                      {items.map((cmd) => {
                        rowIndex++;
                        const i = rowIndex;
                        const isActive = i === activeIndex;
                        return (
                          <button
                            key={cmd.id}
                            id={`${listboxId}-opt-${i}`}
                            type="button"
                            tabIndex={-1}
                            role="option"
                            aria-selected={isActive}
                            data-row={i}
                            className={`mui-cm-row${isActive ? " highlight" : ""}`}
                            onMouseEnter={() => setHighlight(i)}
                            onClick={() => run(cmd)}
                          >
                            {isActive && !reduceMotion && (
                              <motion.span
                                layoutId={hlLayoutId}
                                className="mui-cm-row-hl"
                                transition={HIGHLIGHT_SPRING}
                                aria-hidden="true"
                              />
                            )}
                            <span className="mui-cm-row-content">
                              <span className="mui-cm-row-icon">{cmd.icon ?? <IconTerminal size={15} />}</span>
                              <span className="mui-cm-row-label">{cmd.label}</span>
                              {cmd.shortcut && (
                                <span className="mui-cm-kbds" aria-hidden="true">
                                  {cmd.shortcut.split(" ").map((k, ki) => (
                                    <kbd key={ki} className="mui-cm-kbd">{k}</kbd>
                                  ))}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
              <div className="mui-cm-footer" aria-hidden="true">
                <span className="mui-cm-hint">
                  <kbd className="mui-cm-kbd">↑↓</kbd>
                  <span>{L.hintNavigate}</span>
                </span>
                <span className="mui-cm-hint">
                  <kbd className="mui-cm-kbd">↵</kbd>
                  <span>{L.hintRun}</span>
                </span>
                <span className="mui-cm-hint">
                  <kbd className="mui-cm-kbd">esc</kbd>
                  <span>{L.hintClose}</span>
                </span>
                <span className="mui-cm-count">
                  {trimmedQuery ? L.filteredCount(flat.length, commands.length) : L.totalCount(flat.length)}
                </span>
              </div>
              <div className="mui-cm-sr" role="status" aria-live="polite" aria-atomic="true">
                {resultAnnouncement}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const css = `
.mui-cm{display:inline-flex;align-items:center;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
.mui-cm-bar{display:inline-flex;align-items:center;flex-wrap:wrap;gap:10px;animation:mui-cm-in var(--mui-dur-base) var(--mui-ease-out) both}
@keyframes mui-cm-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.mui-cm-trigger{display:inline-flex;align-items:center;gap:8px;min-width:220px;min-height:36px;padding:7px 11px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-trigger:hover{background:var(--mui-bg);border-color:var(--mui-border-strong);color:var(--mui-text)}
.mui-cm-trigger:active{transform:scale(.97)}
.mui-cm-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cm-trigger-icon{flex:none;color:var(--mui-muted)}
.mui-cm-trigger-label{flex:1;text-align:left}
.mui-cm-kbds{display:inline-flex;gap:3px;flex:none}
.mui-cm-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 4px;border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-bg);color:var(--mui-muted);font-family:var(--mui-font);font-size:11px;font-weight:500;line-height:1}
.mui-cm-executed{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:500;color:var(--mui-green-text)}
.mui-cm-overlay{position:fixed;inset:0;z-index:100;display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;background:rgba(0,0,0,.38);overscroll-behavior:contain}
[data-theme="dark"] .mui-cm-overlay{background:rgba(0,0,0,.58)}
.mui-cm-panel{width:min(520px,92vw);border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:0 18px 48px rgba(0,0,0,.16),var(--mui-shadow);overflow:hidden;overscroll-behavior:contain}
[data-theme="dark"] .mui-cm-panel{box-shadow:0 20px 52px rgba(0,0,0,.5),var(--mui-shadow)}
.mui-cm-search{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--mui-border);transition:box-shadow var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-search:focus-within{box-shadow:inset 0 -2px 0 var(--mui-blue)}
@media (forced-colors: active){.mui-cm-search:focus-within{outline:2px solid Highlight;outline-offset:-2px}}
.mui-cm-search-icon{color:var(--mui-muted);flex:none}
.mui-cm-input{flex:1;min-width:0;border:0;outline:none;background:none;color:var(--mui-text);font:inherit;font-size:14px}
.mui-cm-input::placeholder{color:var(--mui-faint)}
.mui-cm-clear{display:inline-flex;align-items:center;justify-content:center;min-width:24px;min-height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-muted);cursor:pointer;flex:none;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cm-clear:active{transform:scale(.97)}
.mui-cm-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-cm-esc{display:inline-flex;align-items:center;justify-content:center;min-width:30px;min-height:24px;padding:0 6px;border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:6px;background:var(--mui-surface);color:var(--mui-muted);font:inherit;font-size:11px;font-weight:500;line-height:1;cursor:pointer;flex:none;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-esc:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong);color:var(--mui-text)}
.mui-cm-esc:active{transform:scale(.97)}
.mui-cm-esc:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cm-list{position:relative;max-height:min(360px,56vh);overflow-y:auto;overscroll-behavior:contain;padding:6px;scrollbar-width:thin;scrollbar-color:var(--mui-border-strong) transparent}
.mui-cm-list::-webkit-scrollbar{width:6px}
.mui-cm-list::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-cm-group{padding:8px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--mui-muted)}
.mui-cm-row{position:relative;isolation:isolate;display:block;width:100%;padding:8px 9px;border:0;border-radius:9px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13.5px;text-align:left;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-row:active{transform:scale(.985)}
.mui-cm-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-cm-row-hl{position:absolute;inset:0;z-index:0;border-radius:9px;background:var(--mui-surface-2);pointer-events:none}
.mui-cm-row-content{position:relative;z-index:1;display:flex;align-items:center;gap:10px}
.mui-cm-row-icon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-icon);flex:none;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cm-row.highlight .mui-cm-row-icon{background:var(--mui-bg);border-color:var(--mui-border-strong);color:var(--mui-text)}
.mui-cm-row-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-cm-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:34px 8px;font-size:13px;color:var(--mui-muted)}
.mui-cm-empty-icon{color:var(--mui-faint)}
.mui-cm-footer{display:flex;align-items:center;gap:12px;padding:8px 14px;border-top:1px solid var(--mui-border);background:var(--mui-surface);font-size:11.5px;color:var(--mui-muted)}
.mui-cm-hint{display:inline-flex;align-items:center;gap:5px}
.mui-cm-count{margin-left:auto;font-family:var(--mui-mono);font-size:11px;font-variant-numeric:tabular-nums;color:var(--mui-muted)}
.mui-cm-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-cm-bar{animation:none}
  .mui-cm-row.highlight{background:var(--mui-surface-2)}
  .mui-cm-trigger,.mui-cm-clear,.mui-cm-esc,.mui-cm-row,.mui-cm-row-icon{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-cm-trigger:active,.mui-cm-clear:active,.mui-cm-esc:active,.mui-cm-row:active{transform:none}
}
`;

export { ComposerCommands, type ComposerCommandsProps, type ComposerFile, type ComposerSkill } from "./command-panel.js";
