import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { muiTokens } from "./shared";
import {
  IconCheck,
  IconFile,
  IconPencil,
  IconRefresh,
  IconSearch,
  IconTerminal,
  IconWrench,
} from "./icons";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  /** 快捷键文案，如「⌘ N」 */
  shortcut?: string;
  icon?: ReactNode;
  /** 额外模糊匹配关键词 */
  keywords?: string[];
}

export interface CommandMenuProps {
  commands?: CommandItem[];
  onRun?: (id: string) => void;
  /** 受控开关；不传则内部管理，⌘K / Ctrl+K 全局切换 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const DEFAULT_COMMANDS: CommandItem[] = [
  { id: "new-task", label: "新建任务", group: "任务", shortcut: "⌘ N", icon: <IconPencil size={15} />, keywords: ["create", "xinjian", "renwu"] },
  { id: "run-tests", label: "运行测试", group: "任务", shortcut: "⌘ T", icon: <IconTerminal size={15} />, keywords: ["test", "ceshi"] },
  { id: "retry-task", label: "重试上一个任务", group: "任务", shortcut: "⌘ R", icon: <IconRefresh size={15} />, keywords: ["retry", "chongshi"] },
  { id: "search-files", label: "搜索文件", group: "导航", shortcut: "⌘ P", icon: <IconSearch size={15} />, keywords: ["file", "sousuo", "wenjian"] },
  { id: "open-workspace", label: "打开工作区", group: "导航", shortcut: "⌘ O", icon: <IconFile size={15} />, keywords: ["workspace", "gongzuoqu"] },
  { id: "goto-history", label: "查看任务历史", group: "导航", shortcut: "⌘ H", icon: <IconRefresh size={15} />, keywords: ["history", "lishi"] },
  { id: "switch-model", label: "切换模型", group: "设置", shortcut: "⌘ M", icon: <IconWrench size={15} />, keywords: ["model", "moxing"] },
  { id: "autonomy", label: "调整自主程度", group: "设置", shortcut: "⌘ ,", icon: <IconWrench size={15} />, keywords: ["autonomy", "zizhu", "shezhi"] },
  { id: "open-settings", label: "打开设置", group: "设置", shortcut: "⌘ ⇧ ,", icon: <IconWrench size={15} />, keywords: ["settings", "shezhi"] },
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

export function CommandMenu({
  commands = DEFAULT_COMMANDS,
  onRun,
  open: openProp,
  onOpenChange,
}: CommandMenuProps) {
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const instanceIdRef = useRef<symbol>(Symbol("CommandMenu"));
  const listboxId = useId();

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
    if (open && !wasOpenRef.current) {
      prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery("");
      setHighlight(0);
      inputRef.current?.focus();
    } else if (!open && wasOpenRef.current) {
      const target = prevFocusRef.current;
      prevFocusRef.current = null;
      if (target && target.isConnected) target.focus();
    }
    wasOpenRef.current = open;
  }, [open]);

  // 打开时按 Escape 始终关闭（即使焦点离开输入框）
  useEffect(() => {
    if (!open) return;
    const onDocKey = (e: globalThis.KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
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
    if (e.key === "Escape" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      setOpen(false);
      return;
    }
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
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  let rowIndex = -1;

  return (
    <div className="mui-anim mui-cm">
      <style>{muiTokens + css}</style>
      <button type="button" className="mui-cm-trigger" onClick={() => setOpen(true)}>
        <IconSearch size={14} className="mui-cm-trigger-icon" />
        <span className="mui-cm-trigger-label">搜索命令…</span>
        <span className="mui-cm-kbds">
          <kbd className="mui-cm-kbd">⌘</kbd>
          <kbd className="mui-cm-kbd">K</kbd>
        </span>
      </button>
      {executed && (
        <span className="mui-cm-executed" role="status">
          <IconCheck size={13} />
          已执行：{executed}
        </span>
      )}

      {open && (
        <div className="mui-cm-overlay" onMouseDown={() => setOpen(false)}>
          <div
            ref={panelRef}
            className="mui-cm-panel"
            role="dialog"
            aria-modal="true"
            aria-label="命令菜单"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onDialogKeyDown}
          >
            <div className="mui-cm-search">
              <IconSearch size={16} className="mui-cm-search-icon" />
              <input
                ref={inputRef}
                role="combobox"
                aria-label="搜索命令"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={activeOptId}
                className="mui-cm-input"
                value={query}
                placeholder="输入命令或搜索…"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKey}
              />
              <kbd className="mui-cm-kbd">esc</kbd>
            </div>
            <div id={listboxId} className="mui-cm-list" ref={listRef} role="listbox" aria-label="命令列表">
              {flat.length === 0 && (
                <div className="mui-cm-empty">
                  <IconSearch size={22} className="mui-cm-empty-icon" />
                  <span>无匹配命令</span>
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
                      return (
                        <button
                          key={cmd.id}
                          id={`${listboxId}-opt-${i}`}
                          type="button"
                          tabIndex={-1}
                          role="option"
                          aria-selected={i === activeIndex}
                          data-row={i}
                          className={`mui-cm-row ${i === activeIndex ? "highlight" : ""}`}
                          onMouseEnter={() => setHighlight(i)}
                          onClick={() => run(cmd)}
                        >
                          <span className="mui-cm-row-icon">{cmd.icon ?? <IconTerminal size={15} />}</span>
                          <span className="mui-cm-row-label">{cmd.label}</span>
                          {cmd.shortcut && (
                            <span className="mui-cm-kbds">
                              {cmd.shortcut.split(" ").map((k, ki) => (
                                <kbd key={ki} className="mui-cm-kbd">{k}</kbd>
                              ))}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const css = `
.mui-cm{display:inline-flex;align-items:center;gap:10px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-cm-in .25s ease-out both}
@keyframes mui-cm-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cm-trigger{display:inline-flex;align-items:center;gap:8px;min-width:220px;padding:7px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-faint);cursor:pointer;font:inherit;font-size:13px;transition:background .15s ease-out,border-color .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-cm-trigger:hover{background:var(--mui-bg);border-color:var(--mui-border-strong);color:var(--mui-muted)}
.mui-cm-trigger:active{transform:scale(.97)}
.mui-cm-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cm-trigger-icon{flex:none}
.mui-cm-trigger-label{flex:1;text-align:left}
.mui-cm-kbds{display:inline-flex;gap:3px;flex:none}
.mui-cm-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;padding:0 4px;border:1px solid var(--mui-border);border-bottom-width:2px;border-radius:5px;background:var(--mui-bg);color:var(--mui-muted);font-family:var(--mui-font);font-size:11px;line-height:1}
.mui-cm-executed{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:500;color:var(--mui-green-text);animation:mui-cm-in .2s ease-out both}
.mui-cm-overlay{position:fixed;inset:0;z-index:100;display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;background:rgba(0,0,0,.4);overscroll-behavior:contain;animation:mui-cm-overlay-in .18s ease-out both}
[data-theme="dark"] .mui-cm-overlay{background:rgba(0,0,0,.55)}
@keyframes mui-cm-overlay-in{from{opacity:0}to{opacity:1}}
.mui-cm-panel{width:min(520px,92vw);border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:0 16px 48px rgba(0,0,0,.18),var(--mui-shadow);overflow:hidden;animation:mui-cm-panel-in .22s ease-out both}
@keyframes mui-cm-panel-in{from{opacity:0;transform:translateY(6px) scale(.98);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cm-search{display:flex;align-items:center;gap:9px;padding:13px 14px;border-bottom:1px solid var(--mui-border);transition:box-shadow .15s ease-out}
.mui-cm-search:focus-within{box-shadow:inset 0 -2px 0 var(--mui-blue)}
@media (forced-colors: active){.mui-cm-search:focus-within{outline:2px solid Highlight;outline-offset:-2px}}
.mui-cm-search-icon{color:var(--mui-faint);flex:none}
.mui-cm-input{flex:1;min-width:0;border:0;outline:none;background:none;color:var(--mui-text);font:inherit;font-size:14.5px}
.mui-cm-input::placeholder{color:var(--mui-faint)}
.mui-cm-list{max-height:min(380px,60vh);overflow-y:auto;overscroll-behavior:contain;padding:6px}
.mui-cm-group{padding:9px 9px 4px;font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint)}
.mui-cm-row{display:flex;align-items:center;gap:10px;width:100%;padding:8px 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13.5px;text-align:left;transition:background .15s ease-out,transform .15s ease-out}
.mui-cm-row:active{transform:scale(.99)}
.mui-cm-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-cm-row.highlight{background:var(--mui-surface-2)}
.mui-cm-row-icon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-icon);flex:none}
.mui-cm-row.highlight .mui-cm-row-icon{background:var(--mui-bg)}
.mui-cm-row-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-cm-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:34px 8px;font-size:13px;color:var(--mui-faint)}
.mui-cm-empty-icon{color:var(--mui-border-strong)}
`;
