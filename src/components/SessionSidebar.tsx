// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, muiMotion, actionLabels, ActionNote, held, type ActionLabels, usePendingRows } from "./shared.js";
import { IconCheck, IconPencil, IconSearch, IconX } from "./icons";

export type SessionGroupBy = "project" | "time";

export interface SessionItem {
  id: string;
  title: string;
  project?: string;
  updatedAt?: string;
  unread?: boolean;
  attention?: boolean;
  executorOnline?: boolean;
  /** Optional searchable transcript or excerpt. */
  searchText?: string;
}

export interface SessionSidebarLabels extends ActionLabels {
  sidebarAria?: string;
  searchPlaceholder?: string;
  searchAria?: string;
  clearSearchAria?: string;
  clearSearch?: string;
  groupToday?: string;
  groupYesterday?: string;
  groupEarlier?: string;
  ungroupedProject?: string;
  unreadAria?: string;
  attentionBadge?: string;
  rename?: string;
  renameAria?: (title: string) => string;
  renameInputAria?: string;
  saveRename?: string;
  archive?: string;
  archiveAria?: (title: string) => string;
  delete?: string;
  deleteAria?: (title: string) => string;
  confirmDeletePrompt?: string;
  confirmDelete?: string;
  cancel?: string;
  emptySessions?: string;
  emptyFiltered?: string;
  executorOnline?: string;
  executorOffline?: string;
  executorCount?: (online: number, total: number) => string;
  announceSelected?: (title: string) => string;
  announceRenamed?: (title: string) => string;
  announceArchived?: (title: string) => string;
  announceDeleted?: (title: string) => string;
}

export interface SessionSearch {
  search: string;
  scope: "title" | "all";
  attention: boolean;
}
export interface SessionSidebarProps {
  /** Opt into attention and full-text filtering. */
  browse?: boolean;
  locale?: "en" | "zh";
  pageSize?: number;
  /** In remote mode the host supplies already filtered, cumulative sessions. */
  onSearch?: (query: SessionSearch, signal: AbortSignal) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  sessions: SessionItem[];
  groupBy?: SessionGroupBy;
  activeId?: string;
  query?: string;
  onQueryChange?: (query: string) => void;
  onSelect?: (id: string) => void;
  onRename?: (id: string, nextTitle: string) => unknown;
  onArchive?: (id: string) => unknown;
  onDelete?: (id: string) => unknown;
  labels?: SessionSidebarLabels;
}

const DEFAULT_LABELS: Required<SessionSidebarLabels> = {
  ...actionLabels,
  actionFailed: "Could not complete the request. Please try again.",
  sidebarAria: "Agent sessions",
  searchPlaceholder: "Filter sessions…",
  searchAria: "Filter sessions",
  clearSearchAria: "Clear search query",
  clearSearch: "Clear filter",
  groupToday: "Today",
  groupYesterday: "Yesterday",
  groupEarlier: "Earlier",
  ungroupedProject: "General",
  unreadAria: "Unread updates",
  attentionBadge: "Needs input",
  rename: "Rename",
  renameAria: (t) => `Rename ${t}`,
  renameInputAria: "Session title",
  saveRename: "Save title",
  archive: "Archive",
  archiveAria: (t) => `Archive ${t}`,
  delete: "Delete",
  deleteAria: (t) => `Delete ${t}`,
  confirmDeletePrompt: "Delete session?",
  confirmDelete: "Delete",
  cancel: "Cancel",
  emptySessions: "No active sessions yet.",
  emptyFiltered: "No sessions match this filter.",
  executorOnline: "Executor online",
  executorOffline: "Executor offline",
  executorCount: (online, total) => `${online} / ${total} online`,
  announceSelected: (t) => `Selected session: ${t}`,
  announceRenamed: (t) => `Renamed session to ${t}`,
  announceArchived: (t) => `Archived session: ${t}`,
  announceDeleted: (t) => `Deleted session: ${t}`,
};

const EASE_OUT = muiMotion.ease.out;
const ROW_SPRING = muiMotion.spring.snappy;
const ACTIVE_SPRING = muiMotion.spring.snappy;

type TimeBucket = "today" | "yesterday" | "earlier";

function classifyTimeBucket(updatedAt?: string): TimeBucket {
  if (!updatedAt) return "today";
  const raw = updatedAt.trim().toLowerCase();
  if (!raw) return "today";
  if (
    raw === "now" ||
    raw === "just now" ||
    raw.includes("today") ||
    /^\d+\s*(s|sec|secs|second|seconds|m|min|mins|minute|minutes|h|hr|hrs|hour|hours)\b/.test(raw) ||
    /刚刚|今天|秒|分钟|小时/.test(raw)
  ) {
    return "today";
  }
  if (
    raw.includes("yesterday") ||
    /^1\s*(d|day)\b/.test(raw) ||
    /昨天/.test(raw)
  ) {
    return "yesterday";
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const parsed = Date.parse(updatedAt);
    if (!Number.isNaN(parsed)) {
      const diffDays = (Date.now() - parsed) / 86_400_000;
      if (diffDays < 1) return "today";
      if (diffDays < 2) return "yesterday";
      return "earlier";
    }
  }
  return "earlier";
}

function ArchiveIcon() {
  return (
    <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6" />
    </svg>
  );
}

export function SessionSidebar({
  browse, locale, pageSize, onSearch, onLoadMore, hasMore, loading, error, onRetry,
  sessions,
  groupBy = "project",
  activeId: activeIdProp,
  query: queryProp,
  onQueryChange,
  onSelect,
  onRename,
  onArchive,
  onDelete,
  labels,
}: SessionSidebarProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  // Each session has its own request, so one slow archive does not lock the list.
  const requests = usePendingRows(sessions, (s) => s.title);
  const asked = useRef(new Map<string, { title: string; mode: "rename" | "archive" | "delete"; index: number }>()).current;
  const [localQuery, setLocalQuery] = useState("");
  const [localActiveId, setLocalActiveId] = useState<string | undefined>(() => activeIdProp ?? sessions[0]?.id);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);
  const selectBtnRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocusIdRef = useRef<string | null>(null);
  const pendingFocusSearchRef = useRef(false);

  const query = queryProp !== undefined ? queryProp : localQuery;
  const zh = locale === "zh";
  const [attention, setAttention] = useState(false);
  const [fullText, setFullText] = useState(false);
  const [batch, setBatch] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const remote = !!onSearch;
  const searchFn = useRef(onSearch);
  useEffect(() => { searchFn.current = onSearch; }, [onSearch]);
  const [debouncing, wait] = useState(false);
  useEffect(() => {
    setBatch(1);
    if (scroller.current) scroller.current.scrollTop = 0;
    if (!remote) { wait(false); return; }
    const controller = new AbortController();
    wait(true);
    const timer = setTimeout(() => {
      wait(false);
      searchFn.current?.({search:query.trim(), scope:fullText ? "all" : "title", attention}, controller.signal);
    }, query.trim() ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [remote, query, fullText, attention]);
  const resolvedActiveId = activeIdProp !== undefined ? activeIdProp : localActiveId;

  // Clean up local state when parent updates or removes sessions
  useEffect(() => {
    const present = new Set(sessions.map((s) => s.id));
    const unread = new Set(sessions.filter((s) => s.unread).map((s) => s.id));
    setReadIds((old) => {
      const next = new Set([...old].filter((id) => unread.has(id)));
      return next.size === old.size ? old : next;
    });
    if (activeIdProp === undefined && !remote) {
      setLocalActiveId((id) => id && present.has(id) ? id : sessions[0]?.id);
    }

    setEditingId((cur) => (cur && !present.has(cur) ? null : cur));
    setConfirmDeleteId((cur) => (cur && !present.has(cur) ? null : cur));
  }, [sessions, activeIdProp, remote]);

  useEffect(() => {
    if (editingId && renameInputRef.current) {
      const el = renameInputRef.current;
      el.focus({ preventScroll: true });
      el.select();
    }
  }, [editingId]);

  useEffect(() => {
    if (confirmDeleteId && confirmBtnRef.current) {
      confirmBtnRef.current.focus({ preventScroll: true });
    }
  }, [confirmDeleteId]);

  const liveSessions = useMemo(() => {
    return sessions.map((s) => ({ ...s, unread: readIds.has(s.id) ? false : s.unread }));
  }, [sessions, readIds]);

  const matched = useMemo(() => {
    if (remote) return liveSessions;
    const q = query.trim().toLowerCase();
    return liveSessions.filter(s => (!attention || s.attention) && (!q ||
      s.title.toLowerCase().includes(q) || s.project?.toLowerCase().includes(q) ||
      (fullText && s.searchText?.toLowerCase().includes(q))));
  }, [liveSessions, remote, query, attention, fullText]);
  const size = !remote && pageSize && pageSize >= 1 ? Math.floor(pageSize) : undefined;
  const filteredSessions = useMemo(() => size ? matched.slice(0,batch*size) : matched,[matched,batch,size]);
  const more = remote ? hasMore : filteredSessions.length < matched.length;
  const activeIndex = matched.findIndex(s=>s.id===resolvedActiveId);
  const [locating, locate] = useState(false);
  useEffect(()=>{
    if (!locating) return;
    scroller.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus();
    locate(false);
  },[locating,filteredSessions]);

  const groups = useMemo(() => {
    if (groupBy === "time") {
      const buckets: Record<TimeBucket, SessionItem[]> = {
        today: [],
        yesterday: [],
        earlier: [],
      };
      for (const s of filteredSessions) {
        buckets[classifyTimeBucket(s.updatedAt)].push(s);
      }
      const labelMap: Record<TimeBucket, string> = {
        today: L.groupToday,
        yesterday: L.groupYesterday,
        earlier: L.groupEarlier,
      };
      return (["today", "yesterday", "earlier"] as const)
        .filter((k) => buckets[k].length > 0)
        .map((k) => ({ key: `time-${k}`, label: labelMap[k], items: buckets[k] }));
    }

    const map = new Map<string, SessionItem[]>();
    for (const s of filteredSessions) {
      const proj = s.project?.trim() || L.ungroupedProject;
      const list = map.get(proj);
      if (list) list.push(s);
      else map.set(proj, [s]);
    }
    return Array.from(map.entries()).map(([label, items]) => ({
      key: `proj-${label}`,
      label,
      items,
    }));
  }, [filteredSessions, groupBy, L]);

  const flatFiltered = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    if (pendingFocusIdRef.current) {
      const nextId = pendingFocusIdRef.current;
      pendingFocusIdRef.current = null;
      selectBtnRefs.current.get(nextId)?.focus({ preventScroll: true });
    } else if (pendingFocusSearchRef.current) {
      pendingFocusSearchRef.current = false;
      searchInputRef.current?.focus({ preventScroll: true });
    }
  }, [flatFiltered]);

  const setSearchQuery = (next: string) => {
    if (queryProp === undefined) setLocalQuery(next);
    onQueryChange?.(next);
  };

  const selectSession = (session: SessionItem) => {
    if (activeIdProp === undefined) setLocalActiveId(session.id);
    if (session.unread && activeIdProp === undefined) {
      setReadIds((prev) => new Set(prev).add(session.id));
    }
    setConfirmDeleteId(null);
    setAnnounce(L.announceSelected(session.title));
    onSelect?.(session.id);
  };

  const startRename = (session: SessionItem) => {
    if (held(requests.of(session))) return;
    setConfirmDeleteId(null);
    setEditingId(session.id);
    setDraft(session.title);
  };

  const cancelRename = (restoreFocusId?: string) => {
    const id = restoreFocusId ?? editingId;
    setEditingId(null);
    setDraft("");
    if (id) {
      window.requestAnimationFrame(() => {
        selectBtnRefs.current.get(id)?.focus({ preventScroll: true });
      });
    }
  };

  const commitRename = (session: SessionItem) => {
    const nextTitle = draft.trim();
    if (!nextTitle || nextTitle === session.title) {
      cancelRename(session.id);
      return;
    }
    request(session, "rename", nextTitle, () => onRename?.(session.id, nextTitle));
  };

  const request = (session: SessionItem, mode: "rename" | "archive" | "delete", title: string, task: () => unknown) => {
    if (held(requests.of(session))) return;
    asked.set(session.id, { title, mode, index: flatFiltered.findIndex((s) => s.id === session.id) });
    requests.run(session, task, () => confirmed(session.id), () => asked.delete(session.id));
  };

  const confirmed = (id: string) => {
    const done = asked.get(id);
    if (!done) return;
    asked.delete(id);
    if (done.mode === "rename") {
      setAnnounce(L.announceRenamed(done.title));
      if (editingId === id) cancelRename(id);
      return;
    }
    setEditingId((cur) => (cur === id ? null : cur));
    setConfirmDeleteId((cur) => (cur === id ? null : cur));
    queueFocusAfterRemoval(id, done.index);
    setAnnounce(done.mode === "archive" ? L.announceArchived(done.title) : L.announceDeleted(done.title));
  };

  // A host without receipts confirms a request by showing it in `sessions`.
  useLayoutEffect(() => {
    for (const [id, { mode, title }] of asked) {
      const session = sessions.find((s) => s.id === id);
      if (mode === "rename" ? session?.title === title : !session) confirmed(id);
      else if (!session) asked.delete(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions]);

  const onRenameKeyDown = (e: KeyboardEvent<HTMLInputElement>, session: SessionItem) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cancelRename(session.id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      commitRename(session);
    }
  };

  const queueFocusAfterRemoval = (removedId: string, idx: number) => {
    // Leave focus alone if the user has moved on to something else.
    const focused = document.activeElement;
    if (focused && focused !== document.body && !focused.closest("[data-session]")?.matches(`[data-session="${CSS.escape(removedId)}"]`)) return;
    const remaining = flatFiltered.filter((s) => s.id !== removedId);
    if (remaining.length > 0) {
      pendingFocusIdRef.current = remaining[Math.min(Math.max(0, idx), remaining.length - 1)].id;
    } else {
      pendingFocusSearchRef.current = true;
    }
    if (activeIdProp === undefined && resolvedActiveId === removedId) {
      setLocalActiveId(remaining[0]?.id ?? liveSessions.find((s) => s.id !== removedId)?.id);
    }
  };

  const remove = (session: SessionItem, mode: "archive" | "delete") => {
    const handler = mode === "archive" ? onArchive : onDelete;
    request(session, mode, session.title, () => handler?.(session.id));
  };

  const startConfirmDelete = (id: string) => {
    if (asked.has(id)) return;
    setEditingId(null);
    setConfirmDeleteId(id);
  };

  const cancelConfirmDelete = (id: string) => {
    setConfirmDeleteId(null);
    window.requestAnimationFrame(() => {
      selectBtnRefs.current.get(id)?.focus({ preventScroll: true });
    });
  };

  const executorSummary = useMemo(() => {
    const flagged = liveSessions.filter((s) => typeof s.executorOnline === "boolean");
    const activeSession = liveSessions.find((s) => s.id === resolvedActiveId);
    if (flagged.length === 0) {
      return null;
    }
    const onlineCount = flagged.filter((s) => s.executorOnline === true).length;
    const isOnline =
      typeof activeSession?.executorOnline === "boolean"
        ? activeSession.executorOnline
        : onlineCount > 0;
    return {
      online: isOnline,
      countText: L.executorCount(onlineCount, flagged.length),
    };
  }, [liveSessions, resolvedActiveId, L]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.aside
          className="mui-anim mui-ss"
          aria-label={L.sidebarAria}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="SessionSidebar" css={css} />
          <span className="mui-ss-sr" role="status" aria-live="polite" aria-atomic="true">
            {announce}
          </span>

          {/* Search header */}
          <div className="mui-ss-top" role="search">
            <div className="mui-ss-search">
              <IconSearch size={13.5} className="mui-ss-search-icon" />
              <input
                ref={searchInputRef}
                id={`${uid}-search`}
                name="session-search"
                type="text"
                value={query}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={L.searchPlaceholder}
                                aria-label={L.searchAria}
                className="mui-ss-search-input"
              />
              {query && (
                <button
                  type="button"
                  className="mui-ss-search-clear"
                  aria-label={L.clearSearchAria}
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                >
                  <IconX size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Grouped scrollable list with sticky headers */}
          {browse && <div className="mui-ss-tools">
            <button type="button" aria-pressed={!attention} onClick={()=>setAttention(false)}>{zh?"全部":"All"}</button>
            <button type="button" aria-pressed={attention} onClick={()=>setAttention(true)}>{zh?"需要处理":"Needs input"}</button>
            <button type="button" aria-pressed={fullText} onClick={()=>setFullText(!fullText)}>{zh?"全文":"Full text"}</button>
          </div>}
          {error && <div className="mui-ss-tools" role="alert">{error}
            {onRetry && <button type="button" disabled={loading || debouncing} onClick={onRetry}>{zh?"重试":"Retry"}</button>}
          </div>}
          <div className="mui-ss-scroll" ref={scroller} aria-busy={loading || debouncing}>
            {(loading || debouncing || error) && !liveSessions.length ? null : liveSessions.length === 0 && !attention && !query ? (
              <div className="mui-ss-empty">
                <span>{L.emptySessions}</span>
              </div>
            ) : groups.length === 0 ? (
              <div className="mui-ss-empty">
                <span>{L.emptyFiltered}</span>
                {query && (
                  <button
                    type="button"
                    className="mui-ss-reset-btn"
                    onClick={() => {
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                  >
                    {L.clearSearch}
                  </button>
                )}
              </div>
            ) : (
              groups.map((group) => (
                <div key={group.key} className="mui-ss-group">
                  <div className="mui-ss-group-head">
                    <span className="mui-ss-group-label">{group.label}</span>
                    <span className="mui-ss-group-count">{group.items.length}</span>
                  </div>

                  <ul className="mui-ss-list" role="list" aria-label={group.label}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      {group.items.map((session) => {
                        const isActive = session.id === resolvedActiveId;
                        const isEditing = editingId === session.id;
                        const isConfirming = confirmDeleteId === session.id;
                        const state = requests.of(session);

                        return (
                          <motion.li
                            key={session.id}
                            data-session={session.id}
                            layout={reduceMotion ? false : "position"}
                            className={`mui-ss-item ${isActive ? "is-active" : ""} ${isEditing ? "is-editing" : ""} ${isConfirming ? "is-confirming" : ""}`}
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={
                              reduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, x: -16, scale: 0.97 }
                            }
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : {
                                    layout: ROW_SPRING,
                                    opacity: { duration: 0.17, ease: EASE_OUT },
                                    x: { duration: 0.18, ease: EASE_OUT },
                                    y: { duration: 0.18, ease: EASE_OUT },
                                    scale: { duration: 0.17, ease: EASE_OUT },
                                  }
                            }
                          >
                            {isActive && !isEditing && !isConfirming && (
                              <motion.span
                                layoutId={`${uid}-active-rail`}
                                className="mui-ss-active-rail"
                                aria-hidden="true"
                                transition={reduceMotion ? { duration: 0 } : ACTIVE_SPRING}
                              />
                            )}

                            {isEditing ? (
                              <div className="mui-ss-inline-edit">
                                <input
                                  ref={renameInputRef}
                                  id={`${uid}-rename-${session.id}`}
                                  name="session-title"
                                  type="text"
                                  value={draft}
                                  aria-label={L.renameInputAria}
                                  readOnly={state === "busy"}
                                  className="mui-ss-rename-input"
                                  onChange={(e) => setDraft(e.target.value)}
                                  onKeyDown={(e) => onRenameKeyDown(e, session)}
                                />
                                <button
                                  type="button"
                                  className="mui-ss-mini-btn primary"
                                  aria-label={L.saveRename}
                                  {...held(state)}
                                  onClick={() => commitRename(session)}
                                >
                                  <IconCheck size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="mui-ss-mini-btn"
                                  aria-label={L.cancel}
                                  onClick={() => cancelRename(session.id)}
                                >
                                  <IconX size={12} />
                                </button>
                              </div>
                            ) : isConfirming ? (
                              <div
                                className="mui-ss-confirm"
                                onKeyDown={(e) => {
                                  if (e.key === "Escape") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    cancelConfirmDelete(session.id);
                                  }
                                }}
                              >
                                <span className="mui-ss-confirm-text">{L.confirmDeletePrompt}</span>
                                <div className="mui-ss-confirm-btns">
                                  <button
                                    ref={confirmBtnRef}
                                    type="button"
                                    className="mui-ss-confirm-btn danger"
                                    {...held(state)}
                                    onClick={() => remove(session, "delete")}
                                  >
                                    {L.confirmDelete}
                                  </button>
                                  <button
                                    type="button"
                                    className="mui-ss-confirm-btn"
                                    onClick={() => cancelConfirmDelete(session.id)}
                                  >
                                    {L.cancel}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="mui-ss-row">
                                <button
                                  ref={(el) => {
                                    if (el) selectBtnRefs.current.set(session.id, el);
                                    else selectBtnRefs.current.delete(session.id);
                                  }}
                                  type="button"
                                  className="mui-ss-select"
                                  aria-current={isActive ? "true" : undefined}
                                  onClick={() => selectSession(session)}
                                >
                                  <span className="mui-ss-lead">
                                    {session.unread ? (
                                      <i
                                        className="mui-ss-unread"
                                        role="img"
                                        aria-label={L.unreadAria}
                                      />
                                    ) : (
                                      <i className="mui-ss-lead-placeholder" aria-hidden="true" />
                                    )}
                                  </span>

                                  <span className="mui-ss-main">
                                    <span className="mui-ss-title-row">
                                      <span className="mui-ss-title">{session.title}</span>
                                    </span>
                                    {(groupBy === "time" && session.project) || session.attention || session.updatedAt ? (
                                      <span className="mui-ss-meta">
                                        {groupBy === "time" && session.project && (
                                          <span className="mui-ss-proj">{session.project}</span>
                                        )}
                                        {session.attention && (
                                          <span className="mui-ss-attn">{L.attentionBadge}</span>
                                        )}
                                        {session.updatedAt && (
                                          <span className="mui-ss-time">{session.updatedAt}</span>
                                        )}
                                      </span>
                                    ) : null}
                                  </span>
                                </button>

                                <div className="mui-ss-actions">
                                  <button
                                    type="button"
                                    className="mui-ss-act"
                                    aria-label={L.renameAria(session.title)}
                                    title={L.rename}
                                    disabled={!onRename}
                                    {...held(state)}
                                    onClick={() => startRename(session)}
                                  >
                                    <IconPencil size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    className="mui-ss-act"
                                    aria-label={L.archiveAria(session.title)}
                                    title={L.archive}
                                    disabled={!onArchive}
                                    {...held(state)}
                                    onClick={() => remove(session, "archive")}
                                  >
                                    <ArchiveIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="mui-ss-act danger"
                                    aria-label={L.deleteAria(session.title)}
                                    title={L.delete}
                                    disabled={!onDelete}
                                    {...held(state)}
                                    onClick={() => startConfirmDelete(session.id)}
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              </div>
                            )}
                            <ActionNote state={state} labels={L} />
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                </div>
              ))
            )}
          </div>

          {(more || loading || debouncing || (size && activeIndex >= filteredSessions.length)) && (
            <div className="mui-ss-tools">
              {size && activeIndex >= filteredSessions.length && <button type="button" onClick={()=>{
                setBatch(Math.floor(activeIndex / size)+1); locate(true);
              }}>{zh?"定位当前会话":"Locate session"}</button>}
              {loading || debouncing ? <span role="status">{zh?"加载中…":"Loading…"}</span> :
                more && <button type="button" disabled={remote && !onLoadMore}
                  onClick={()=>remote ? onLoadMore?.() : setBatch(n=>n+1)}>{zh?"加载更多":"Load more"}</button>}
            </div>
          )}
          {/* Executor status footer */}
          {executorSummary && (
            <div className="mui-ss-foot">
              <span className="mui-ss-exec">
                <i
                  className={`mui-ss-exec-dot ${executorSummary.online ? "online" : "offline"}`}
                  aria-hidden="true"
                />
                <span className="mui-ss-exec-label">
                  {executorSummary.online ? L.executorOnline : L.executorOffline}
                </span>
              </span>
              <span className="mui-ss-exec-count">{executorSummary.countText}</span>
            </div>
          )}
        </motion.aside>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-anim.mui-ss .mui-action-error{margin:0 10px 8px;font-size:12.5px}
.mui-ss-tools{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:7px 10px;color:var(--mui-muted);font-size:12px;overflow-wrap:anywhere;border-bottom:1px solid var(--mui-line)}
.mui-ss-tools button{appearance:none;border:0;padding:4px 7px;border-radius:6px;font:inherit;color:inherit;background:none;cursor:pointer;transition:background 140ms ease}
.mui-ss-tools button:last-child{margin-left:auto}
.mui-ss-tools button:hover,.mui-ss-tools button[aria-pressed=true]{background:var(--mui-fill);color:var(--mui-text)}
.mui-ss-tools button:focus-visible{outline:2px solid var(--mui-focus)}

.mui-ss,.mui-ss *{box-sizing:border-box}
.mui-ss{
  container:mui-ss / inline-size;
  
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13px/1.45 var(--mui-font);
  color:var(--mui-text);
}
.mui-ss-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-ss-top{
  padding:10px 10px 9px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-panel);
  flex:none;
}
.mui-ss-search{
  position:relative;
  display:flex;
  align-items:center;
}
.mui-ss-search-icon{
  position:absolute;
  left:9.5px;
  color:var(--mui-faint);
  pointer-events:none;
}
.mui-ss-search-input{
  min-width:0;
  width:100%;
  height:32px;
  padding:0 28px 0 29px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),box-shadow var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-search-input::placeholder{color:var(--mui-faint)}
.mui-ss-search-input:focus-visible{
  outline:none;
  background:var(--mui-bg);
  border-color:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-ss-search-clear{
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
.mui-ss-search-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ss-search-clear:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

.mui-ss-scroll{
  position:relative;
  flex:1 1 auto;
  min-height:0;
  max-height:360px;
  overflow-y:auto;
  scrollbar-width:thin;
  padding-bottom:6px;
}
.mui-ss-empty{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:28px 14px;
  text-align:center;
  color:var(--mui-muted);
  font-size:12.5px;
}
.mui-ss-reset-btn{
  height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-reset-btn:hover{background:var(--mui-surface-2)}
.mui-ss-reset-btn:active{transform:scale(.97)}
.mui-ss-reset-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}

.mui-ss-group + .mui-ss-group{margin-top:4px}
.mui-ss-group-head{
  position:sticky;
  top:0;
  z-index:3;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:7px 12px 5px;
  background:color-mix(in srgb,var(--mui-panel) 92%,transparent);
  backdrop-filter:blur(8px);
  font:var(--mui-weight-strong) 10.5px/1.2 var(--mui-font);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-faint);
}
.mui-ss-group-label{
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-group-count{
  flex:none;
  font-variant-numeric:tabular-nums;
  color:var(--mui-faint);
}

.mui-ss-list{
  position:relative;
  list-style:none;
  margin:0;
  padding:0 6px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-ss-item{
  --mui-ss-row-bg:var(--mui-panel);
  position:relative;
  border-radius:9px;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-item:hover{
  --mui-ss-row-bg:var(--mui-surface);
  background:var(--mui-surface);
}
.mui-ss-item.is-active{
  --mui-ss-row-bg:var(--mui-surface-2);
  background:var(--mui-surface-2);
}
.mui-ss-item.is-editing{
  background:var(--mui-surface);
}
.mui-ss-item.is-confirming{
  background:var(--mui-red-soft);
}
.mui-ss-active-rail{
  position:absolute;
  left:2px;
  top:7px;
  bottom:7px;
  width:3px;
  border-radius:99px;
  background:var(--mui-blue);
  z-index:2;
}

.mui-ss-row{
  position:relative;
  display:flex;
  align-items:center;
  min-width:0;
}
.mui-ss-select{
  display:flex;
  align-items:flex-start;
  gap:7px;
  width:100%;
  min-width:0;
  padding:7.5px 10px 7.5px 9px;
  border:0;
  border-radius:9px;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
  cursor:pointer;
}
.mui-ss-select:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:-2px;
}

.mui-ss-lead{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:10px;
  height:18px;
  flex:none;
}
.mui-ss-unread{
  width:7px;
  height:7px;
  border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2px var(--mui-blue-soft);
}
.mui-ss-lead-placeholder{
  width:6px;
  height:6px;
}

.mui-ss-main{
  display:flex;
  flex-direction:column;
  gap:2.5px;
  flex:1;
  min-width:0;
}
.mui-ss-title-row{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
}
.mui-ss-title{
  flex:1;
  min-width:0;
  font-size:13px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-item.is-active .mui-ss-title{font-weight:var(--mui-weight-strong)}

.mui-ss-meta{
  display:flex;
  align-items:center;
  gap:5px;
  flex-wrap:wrap;
  min-width:0;
}
.mui-ss-proj{
  padding:0 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 10.5px/16px var(--mui-font);
  max-width:110px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-item.is-active .mui-ss-proj{background:var(--mui-panel)}
.mui-ss-attn{
  display:inline-flex;
  align-items:center;
  padding:0 6.5px;
  border-radius:999px;
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
  font:var(--mui-weight-medium) 10.5px/16px var(--mui-font);
  white-space:nowrap;
}
.mui-ss-time{
  font-size:11px;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}

.mui-ss-actions{
  position:absolute;
  right:5px;
  top:50%;
  transform:translateY(-50%);
  display:inline-flex;
  align-items:center;
  gap:1px;
  padding:2px 2px 2px 12px;
  border-radius:7px;
  background:linear-gradient(90deg,transparent,var(--mui-ss-row-bg) 24%);
  opacity:0;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-item:hover .mui-ss-actions,
.mui-ss-item:focus-within .mui-ss-actions{
  opacity:1;
}
@media (hover: none) and (pointer: coarse){
  .mui-ss-select{padding-right:84px}
  .mui-ss-actions{opacity:1;background:none;padding-left:2px}
}

.mui-ss-act{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-ss-act:hover{
  background:var(--mui-panel);
  color:var(--mui-text);
  box-shadow:var(--mui-shadow-sm);
}
.mui-ss-act.danger:hover{
  background:var(--mui-red-soft);
  color:var(--mui-red);
  box-shadow:none;
}
.mui-ss-act:active{transform:scale(.93)}
.mui-ss-act:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:1px;
}

.mui-ss-inline-edit{
  display:flex;
  align-items:center;
  gap:4px;
  padding:5px 6px;
}
.mui-ss-rename-input{
  flex:1;
  min-width:0;
  height:26px;
  padding:0 8px;
  border:1px solid var(--mui-blue);
  border-radius:6px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
}
.mui-ss-rename-input:focus-visible{
  outline:2px solid var(--mui-blue-soft);
  outline-offset:0;
}
.mui-ss-mini-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  padding:0;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-bg);
  color:var(--mui-text);
  cursor:pointer;
  flex:none;
}
.mui-ss-mini-btn:hover{background:var(--mui-surface-2)}
.mui-ss-mini-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-ss-mini-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

.mui-ss-confirm{
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  padding:6.5px 8px 6.5px 10px;
}
.mui-ss-confirm-text{
  min-width:0;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-red);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-confirm-btns{
  display:inline-flex;
  align-items:center;
  gap:4px;
  flex:none;
}
.mui-ss-confirm-btn{
  height:24px;
  padding:0 8.5px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ss-confirm-btn:hover{background:var(--mui-surface-2)}
.mui-ss-confirm-btn.danger{
  background:var(--mui-red);
  border-color:var(--mui-red);
  color:#ffffff;
}
.mui-ss-confirm-btn.danger:hover{opacity:.9;background:var(--mui-red)}
.mui-ss-confirm-btn:active{transform:scale(.96)}
.mui-ss-confirm-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}

.mui-ss-foot{
  flex-wrap:wrap;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:9px 12px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  font-size:12px;
  flex:none;
}
.mui-ss-exec{
  display:inline-flex;
  align-items:center;
  gap:7px;
  min-width:0;
}
.mui-ss-exec-dot{
  width:7.5px;
  height:7.5px;
  border-radius:50%;
  flex:none;
}
.mui-ss-exec-dot.online{
  background:var(--mui-green);
  box-shadow:0 0 0 3px var(--mui-green-soft);
  animation:mui-ss-pulse 2.2s ease-in-out infinite;
}
.mui-ss-exec-dot.offline{
  background:var(--mui-faint);
}
@keyframes mui-ss-pulse{
  0%,100%{opacity:1}
  50%{opacity:.5}
}
.mui-ss-exec-label{
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-ss-exec-count{
  flex:none;
  font:var(--mui-weight-medium) 11px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}

@media (prefers-reduced-motion: reduce){
  .mui-ss-exec-dot.online{animation:none}
  .mui-ss-search-input,
  .mui-ss-reset-btn,
  .mui-ss-item,
  .mui-ss-actions,
  .mui-ss-act,
  .mui-ss-confirm-btn{transition:none}
}
`;
