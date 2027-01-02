// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion, ActionNote, actionLabels, held, usePendingAction, usePendingRows, type ActionLabels } from "./shared.js";
import { IconCheck, IconPencil, IconSearch, IconX } from "./icons";

export type MemoryCategory = "preference" | "fact" | "project" | "workflow";

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  content: string;
  /** Confidence score as 0–1 ratio or 0–100 percentage */
  confidence: number;
  /** Origin conversation, PR, or file */
  source?: string;
  /** Relative or formatted timestamp */
  updatedAt?: string;
}

export interface AgentMemoryLabels extends ActionLabels {
  title?: string;
  countBadge?: (shown: number, total: number) => string;
  searchPlaceholder?: string;
  searchAria?: string;
  clearSearchAria?: string;
  filterAria?: string;
  filterAll?: string;
  categoryPreference?: string;
  categoryFact?: string;
  categoryProject?: string;
  categoryWorkflow?: string;
  confidenceAria?: (pct: number) => string;
  edit?: string;
  editAria?: (content: string) => string;
  forget?: string;
  forgetAria?: (content: string) => string;
  save?: string;
  cancel?: string;
  editInputAria?: string;
  emptyStore?: string;
  emptyFiltered?: string;
  clearFilters?: string;
  editedAnnouncement?: string;
  forgottenAnnouncement?: (content: string) => string;
}

export interface AgentMemoryProps {
  title?: string;
  items?: MemoryItem[];
  defaultQuery?: string;
  defaultCategory?: MemoryCategory | "all";
  /** The entry goes away only after a receipt: return true or a promise, or update `items`. */
  onForget?: (id: string, item: MemoryItem) => unknown;
  /** The editor stays open until a receipt: return true or a promise, or update `items`. */
  onEdit?: (id: string, nextContent: string, item: MemoryItem) => unknown;
  labels?: AgentMemoryLabels;
}

const DEFAULT_LABELS: Required<AgentMemoryLabels> = {
  ...actionLabels,
  title: "Agent Memory",
  countBadge: (shown, total) => (shown === total ? `${total}` : `${shown} / ${total}`),
  searchPlaceholder: "Search memories or sources…",
  searchAria: "Search stored memories",
  clearSearchAria: "Clear search query",
  filterAria: "Filter memories by category",
  filterAll: "All",
  categoryPreference: "Preference",
  categoryFact: "Fact",
  categoryProject: "Project",
  categoryWorkflow: "Workflow",
  confidenceAria: (pct) => `Confidence ${pct}%`,
  edit: "Edit",
  editAria: (content) => `Edit memory: ${content}`,
  forget: "Forget",
  forgetAria: (content) => `Forget memory: ${content}`,
  save: "Save",
  cancel: "Cancel",
  editInputAria: "Memory content",
  emptyStore: "No memories stored yet — learned facts and preferences will appear here.",
  emptyFiltered: "No memories match the active filter.",
  clearFilters: "Reset filters",
  editedAnnouncement: "Memory entry updated",
  forgottenAnnouncement: (content) => `Forgot memory: ${content}`,
};

const DEFAULT_ITEMS: MemoryItem[] = [];
const CATEGORIES: MemoryCategory[] = ["preference", "fact", "project", "workflow"];
const EASE_OUT = muiMotion.ease.out;
const ROW_SPRING = muiMotion.spring.snappy;

const MemorySparkIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0-6 6c0 2.2 1.2 4.1 3 5.2V17a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.8c1.8-1.1 3-3 3-5.2a6 6 0 0 0-6-6Z" />
    <path d="M9.5 22h5" />
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6" />
  </svg>
);

function normalizePct(raw: number): number {
  if (!Number.isFinite(raw) || raw < 0) return 0;
  const scaled = raw <= 1 ? raw * 100 : raw;
  return Math.min(100, Math.max(0, Math.round(scaled)));
}

function itemsSignature(list: MemoryItem[]): string {
  return JSON.stringify(list.map((m) => [m.id, m.category, m.content, m.confidence, m.source, m.updatedAt]));
}

export function AgentMemory({
  title,
  items: itemsProp = DEFAULT_ITEMS,
  defaultQuery = "",
  defaultCategory = "all",
  onForget,
  onEdit,
  labels,
}: AgentMemoryProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  const [items, setItems] = useState<MemoryItem[]>(itemsProp);
  const [query, setQuery] = useState<string>(defaultQuery);
  const [category, setCategory] = useState<MemoryCategory | "all">(defaultCategory);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>("");
  const forgetting = usePendingRows(itemsProp, (item) => item.content);
  const editedContent = itemsProp.find((item) => item.id === editingId)?.content;
  const saving = usePendingAction({ until: editedContent, of: editingId });
  const submittedRef = useRef<string | null>(null);
  const [announce, setAnnounce] = useState<string>("");

  const signature = useMemo(() => itemsSignature(itemsProp), [itemsProp]);
  const prevSigRef = useRef(signature);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const editInputRef = useRef<HTMLTextAreaElement | null>(null);
  const editBtnRefs = useRef(new Map<string, HTMLButtonElement>());
  const restoreEditRef = useRef<string | null>(null);
  const forgetBtnRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const pendingFocusIdRef = useRef<string | null>(null);
  const pendingFocusSearchRef = useRef<boolean>(false);

  useEffect(() => {
    if (signature === prevSigRef.current) return;
    prevSigRef.current = signature;
    setItems(itemsProp);
    // Refreshes of other memories must not discard an in-progress edit.
    if (editingId !== null && !itemsProp.some((item) => item.id === editingId)) {
      setEditingId(null);
      setDraft("");
    }
  }, [signature, itemsProp, editingId]);

  const closeEditor = () => {
    submittedRef.current = null;
    restoreEditRef.current = editingId;
    setEditingId(null);
    setDraft("");
  };

  // A host without a receipt confirms an edit by showing it in `items`.
  useEffect(() => {
    if (submittedRef.current === null || submittedRef.current !== editedContent) return;
    setAnnounce(L.editedAnnouncement);
    closeEditor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedContent]);

  useEffect(() => {
    if (editingId !== null && editInputRef.current) {
      const el = editInputRef.current;
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editingId]);

  const catLabels = useMemo<Record<MemoryCategory, string>>(() => ({
    preference: L.categoryPreference,
    fact: L.categoryFact,
    project: L.categoryProject,
    workflow: L.categoryWorkflow,
  }), [L]);

  const availableCategories = useMemo(() => {
    const present = new Set(items.map((m) => m.category));
    // Always keep at least the core 3 categories visible if they ever existed or by default
    const base = CATEGORIES.filter(
      (c) => present.has(c) || c === "preference" || c === "fact" || c === "project",
    );
    return base;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (!q) return true;
      return (
        m.content.toLowerCase().includes(q) ||
        (m.source && m.source.toLowerCase().includes(q)) ||
        catLabels[m.category].toLowerCase().includes(q)
      );
    });
  }, [items, query, category, catLabels]);

  useEffect(() => {
    if (restoreEditRef.current !== null && editingId === null) {
      const target = editBtnRefs.current.get(restoreEditRef.current) ?? searchInputRef.current;
      restoreEditRef.current = null;
      if (document.activeElement === document.body) target?.focus({ preventScroll: true });
    }
    if (pendingFocusIdRef.current !== null) {
      const targetId = pendingFocusIdRef.current;
      pendingFocusIdRef.current = null;
      forgetBtnRefs.current.get(targetId)?.focus({ preventScroll: true });
    } else if (pendingFocusSearchRef.current) {
      pendingFocusSearchRef.current = false;
      searchInputRef.current?.focus({ preventScroll: true });
    }
  }, [filtered, editingId]);

  const startEdit = (item: MemoryItem) => {
    setEditingId(item.id);
    setDraft(item.content);
  };

  const cancelEdit = () => {
    if (!saving.busy) closeEditor();
  };

  const commitEdit = (item: MemoryItem) => {
    const nextText = draft.trim();
    if (held(saving.state)) return;
    if (!nextText || nextText === item.content) {
      closeEditor();
      return;
    }
    const updated: MemoryItem = { ...item, content: nextText };
    submittedRef.current = nextText;
    saving.run(
      () => onEdit?.(item.id, nextText, updated),
      () => {
        setItems((prev) => prev.map((m) => (m.id === item.id ? updated : m)));
        setAnnounce(L.editedAnnouncement);
        closeEditor();
      },
      () => { submittedRef.current = null; },
    );
  };

  const onEditKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>, item: MemoryItem) => {
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      commitEdit(item);
    }
  };

  const handleForget = (item: MemoryItem) =>
    forgetting.run(item, () => onForget?.(item.id, item), (here) => { if (here) removeItem(item); });

  const removeItem = (item: MemoryItem) => {
    const idxInFiltered = filtered.findIndex((m) => m.id === item.id);
    const hadFocus = forgetBtnRefs.current.get(item.id) === document.activeElement;
    if (hadFocus) {
      const remaining = filtered.filter((m) => m.id !== item.id);
      if (remaining.length > 0) {
        pendingFocusIdRef.current = remaining[Math.min(idxInFiltered, remaining.length - 1)].id;
      } else {
        pendingFocusSearchRef.current = true;
      }
    }
    if (editingId === item.id) closeEditor();
    setItems((prev) => prev.filter((m) => m.id !== item.id));
    setAnnounce(L.forgottenAnnouncement(item.content));
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    searchInputRef.current?.focus({ preventScroll: true });
  };

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.div
          className="mui-anim mui-mem"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="AgentMemory" css={css} />
          <span className="mui-mem-sr" role="status" aria-live="polite">
            {announce}
          </span>

          {/* Header */}
          <div className="mui-mem-head">
            <span className="mui-mem-head-icon">
              <MemorySparkIcon />
            </span>
            <span className="mui-mem-title">{title ?? L.title}</span>
            <span className="mui-mem-count">{L.countBadge(filtered.length, items.length)}</span>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="mui-mem-toolbar">
            <div className="mui-mem-search">
              <IconSearch size={13} className="mui-mem-search-icon" />
              <input
                id={`${uid}-search`}
                name="memory-search"
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={L.searchPlaceholder}
                aria-label={L.searchAria}
                className="mui-mem-search-input"
              />
              {query && (
                <button
                  type="button"
                  className="mui-mem-search-clear"
                  aria-label={L.clearSearchAria}
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                >
                  <IconX size={12} />
                </button>
              )}
            </div>

            <div className="mui-mem-filters" role="group" aria-label={L.filterAria}>
              <button
                type="button"
                className={`mui-mem-chip ${category === "all" ? "active" : ""}`}
                aria-pressed={category === "all"}
                onClick={() => setCategory("all")}
              >
                {L.filterAll}
              </button>
              {availableCategories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`mui-mem-chip ${active ? "active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setCategory(active ? "all" : cat)}
                  >
                    <i className={`mui-mem-cat-dot ${cat}`} aria-hidden="true" />
                    <span>{catLabels[cat]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Memory Items List */}
          <div className="mui-mem-list">
            <AnimatePresence mode="popLayout" initial={false}>
              {filtered.length === 0 ? (
                <motion.div
                  key="mem-empty"
                  className="mui-mem-empty"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                >
                  <span>{items.length === 0 ? L.emptyStore : L.emptyFiltered}</span>
                  {items.length > 0 && (query || category !== "all") && (
                    <button type="button" className="mui-mem-reset-btn" onClick={resetFilters}>
                      {L.clearFilters}
                    </button>
                  )}
                </motion.div>
              ) : (
                filtered.map((item) => {
                  const pct = normalizePct(item.confidence);
                  const confTier = pct >= 85 ? "high" : pct >= 65 ? "mid" : "low";
                  const isEditing = editingId === item.id;

                  return (
                    <motion.div
                      key={item.id}
                      layout={reduceMotion ? false : "position"}
                      className={`mui-mem-item ${isEditing ? "is-editing" : ""}`}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -22, scale: 0.97 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              layout: ROW_SPRING,
                              opacity: { duration: 0.18, ease: EASE_OUT },
                              x: { duration: 0.2, ease: EASE_OUT },
                              y: { duration: 0.2, ease: EASE_OUT },
                              scale: { duration: 0.18, ease: EASE_OUT },
                            }
                      }
                    >
                      <div className="mui-mem-item-top">
                        <span className={`mui-mem-badge ${item.category}`}>
                          <i className={`mui-mem-cat-dot ${item.category}`} aria-hidden="true" />
                          {catLabels[item.category]}
                        </span>

                        {(item.source || item.updatedAt) && (
                          <span className="mui-mem-meta">
                            {item.source}
                            {item.source && item.updatedAt ? " · " : ""}
                            {item.updatedAt}
                          </span>
                        )}

                        <span className="mui-mem-spacer" />

                        <span className="mui-mem-conf" role="img" aria-label={L.confidenceAria(pct)}>
                          <span className="mui-mem-conf-track" aria-hidden="true">
                            <span
                              className={`mui-mem-conf-fill ${confTier}`}
                              style={{ width: `${pct}%` }}
                            />
                          </span>
                          <span className="mui-mem-conf-pct">{pct}%</span>
                        </span>
                      </div>

                      {isEditing ? (
                        <div className="mui-mem-edit-box">
                          <textarea
                            id={`${uid}-edit`}
                            name="memory-edit"
                            ref={editInputRef}
                            rows={2}
                            value={draft}
                            aria-label={L.editInputAria}
                            className="mui-mem-edit-input"
                            readOnly={saving.busy}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => onEditKeyDown(e, item)}
                          />
                          <div className="mui-mem-edit-actions">
                            <button
                              type="button"
                              className="mui-mem-btn primary"
                              {...held(saving.state)}
                              onClick={() => commitEdit(item)}
                            >
                              <IconCheck size={12} />
                              <span>{L.save}</span>
                            </button>
                            <button type="button" className="mui-mem-btn" disabled={saving.busy} onClick={cancelEdit}>
                              {L.cancel}
                            </button>
                          </div>
                          <ActionNote flush state={saving.state} labels={L} />
                        </div>
                      ) : (
                        <div className="mui-mem-item-body">
                          <p className="mui-mem-content">{item.content}</p>
                          <div className="mui-mem-actions">
                            <button
                              type="button"
                              className="mui-mem-act"
                              ref={(el) => {
                                if (el) editBtnRefs.current.set(item.id, el);
                                else editBtnRefs.current.delete(item.id);
                              }}
                              aria-label={L.editAria(item.content)}
                              title={L.edit}
                              disabled={!onEdit}
                              {...held(forgetting.of(item))}
                              onClick={() => startEdit(item)}
                            >
                              <IconPencil size={12.5} />
                            </button>
                            <button
                              ref={(el) => {
                                if (el) forgetBtnRefs.current.set(item.id, el);
                                else forgetBtnRefs.current.delete(item.id);
                              }}
                              type="button"
                              className="mui-mem-act danger"
                              aria-label={L.forgetAria(item.content)}
                              title={L.forget}
                              disabled={!onForget}
                              {...held(forgetting.of(item))}
                              onClick={() => handleForget(item)}
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </div>
                      )}
                      {!isEditing && <ActionNote flush state={forgetting.of(item)} labels={L} />}
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-mem,.mui-mem *{box-sizing:border-box}
.mui-mem{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-mem-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-mem-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:46px;
  padding:8px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mem-head-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
  flex:none;
}
.mui-mem-title{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-mem-count{
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1.5 var(--mui-mono);
  font-variant-numeric:tabular-nums;
}

.mui-mem-toolbar{
  display:flex;
  flex-direction:column;
  gap:8px;
  padding:10px 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-mem-search{
  position:relative;
  display:flex;
  align-items:center;
}
.mui-mem-search-icon{
  position:absolute;
  left:10px;
  color:var(--mui-faint);
  pointer-events:none;
}
.mui-mem-search-input{
  width:100%;
  height:32px;
  padding:0 30px 0 30px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:13px/1 var(--mui-font);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-search-input::placeholder{color:var(--mui-faint)}
.mui-mem-search-input:focus-visible{
  outline:none;
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-mem-search-clear{
  position:absolute;
  right:5px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
}
.mui-mem-search-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-mem-filters{
  display:flex;
  align-items:center;
  gap:5px;
  flex-wrap:wrap;
}
.mui-mem-chip{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:24px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:99px;
  background:var(--mui-bg);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-chip:hover{color:var(--mui-text);border-color:var(--mui-border-strong)}
.mui-mem-chip:active{transform:scale(.97)}
.mui-mem-chip.active{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}

.mui-mem-cat-dot{width:6px;height:6px;border-radius:50%;display:inline-block;flex:none}
.mui-mem-cat-dot.preference{background:var(--mui-purple)}
.mui-mem-cat-dot.fact{background:var(--mui-blue)}
.mui-mem-cat-dot.project{background:var(--mui-green)}
.mui-mem-cat-dot.workflow{background:var(--mui-amber)}
.mui-mem-chip.active .mui-mem-cat-dot{box-shadow:0 0 0 1.5px rgba(255,255,255,.45)}

.mui-mem-list{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:10px 12px 12px;
}
.mui-mem-item{
  padding:10px 12px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-bg);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-item:hover{border-color:var(--mui-border-strong)}
.mui-mem-item.is-editing{border-color:var(--mui-blue);background:var(--mui-panel)}

.mui-mem-item-top{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.mui-mem-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:20px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  white-space:nowrap;
}
.mui-mem-badge.preference{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-mem-badge.fact{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mem-badge.project{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mem-badge.workflow{background:var(--mui-amber-soft);color:var(--mui-amber)}

.mui-mem-meta{
  font-size:11.5px;
  color:var(--mui-muted);
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-mem-spacer{flex:1}

.mui-mem-conf{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-mem-conf-track{
  width:34px;
  height:4.5px;
  border-radius:99px;
  background:var(--mui-surface-2);
  overflow:hidden;
}
.mui-mem-conf-fill{display:block;height:100%;border-radius:99px}
.mui-mem-conf-fill.high{background:var(--mui-green)}
.mui-mem-conf-fill.mid{background:var(--mui-blue)}
.mui-mem-conf-fill.low{background:var(--mui-amber)}
.mui-mem-conf-pct{
  font:var(--mui-weight-medium) 11px/1 var(--mui-mono);
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-mem-item-body{
  margin-top:7px;
  display:flex;
  align-items:flex-start;
  gap:8px;
}
.mui-mem-content{
  margin:0;
  flex:1;
  min-width:0;
  font-size:13.5px;
  line-height:1.52;
  color:var(--mui-text);
  overflow-wrap:anywhere;
}
.mui-mem-actions{
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-mem-act{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:26px;
  height:26px;
  padding:0;
  border:0;
  border-radius:7px;
  background:transparent;
  color:var(--mui-faint);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-item:hover .mui-mem-act,
.mui-mem-item:focus-within .mui-mem-act{color:var(--mui-muted)}
.mui-mem-act:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-mem-act.danger:hover{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-mem-act:active{transform:scale(.94)}

.mui-mem-edit-box{margin-top:8px;display:flex;flex-direction:column;gap:8px}
.mui-mem-edit-input{
  width:100%;
  padding:7px 9px;
  border:1px solid var(--mui-border-strong);
  border-radius:8px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:13px/1.5 var(--mui-font);
  resize:vertical;
}
.mui-mem-edit-input:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:1px;
}
.mui-mem-edit-actions{display:flex;align-items:center;gap:6px}
.mui-mem-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:26px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mem-btn:hover{background:var(--mui-surface-2)}
.mui-mem-btn:active{transform:scale(.97)}
.mui-mem-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-mem-btn.primary:hover{opacity:.9;background:var(--mui-primary)}

.mui-mem-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  padding:24px 14px;
  text-align:center;
  font-size:13px;
  color:var(--mui-muted);
}
.mui-mem-reset-btn{
  min-height:26px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
}
.mui-mem-reset-btn:hover{background:var(--mui-surface-2)}

.mui-mem-search-clear:focus-visible,
.mui-mem-chip:focus-visible,
.mui-mem-act:focus-visible,
.mui-mem-btn:focus-visible,
.mui-mem-reset-btn:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}

@media (prefers-reduced-motion: reduce){
  .mui-mem-chip:active,.mui-mem-act:active,.mui-mem-btn:active{transform:none}
}
`;
