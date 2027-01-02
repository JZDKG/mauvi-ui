"use client";
import { useState, useEffect, useRef } from "react";
import { ComponentStyles } from "./shared";
import { Pagination } from "./collection-pages.js";
import { Select } from "./research-select.js";

const states = {
  waiting_user: ["Needs input", "等待处理"],
  interrupted: ["Interrupted", "已中断"],
  failed: ["Failed", "失败"],
  queued: ["Queued", "排队中"],
  running: ["Running", "运行中"],
  completed: ["Completed", "已完成"],
  cancelled: ["Cancelled", "已取消"],
} as const;
export type QueueState = keyof typeof states;
export interface QueueEntry {
  id: string;
  title: string;
  state: QueueState;
  executorId?: string;
  provider?: string;
  model?: string;
  workspace?: string;
  updatedAt?: string;
  timeLabel?: string;
  hasPendingApproval?: boolean;
  detail?: string;
}
type Filter = QueueState | "";
interface Position {
  state: Filter;
  pages: string[];
  page: number;
  size: number;
}
export interface QueueHistoryProps {
  mode: "history";
  items?: readonly QueueEntry[];
  /** When supplied, filtering and pagination take place on the server. */
  loadPage?: (
    query: { state?: QueueState; cursor?: string; limit: number },
    signal: AbortSignal,
  ) => Promise<{ items: readonly QueueEntry[]; nextCursor?: string }>;
  pageSize?: number;
  pageSizes?: number[];
  activeId?: string | null;
  defaultActiveId?: string;
  onSelect?: (entry: QueueEntry | null) => void;
  locale?: "en" | "zh";
  title?: string;
}
function runner(t: QueueEntry, zh: boolean) {
  const id = t.executorId;
  const external = id && id !== "builtin";
  const label = external
    ? id === "codex"
      ? "Codex CLI"
      : id === "claude-code"
        ? "Claude Code"
        : id === "agy"
          ? "AGY CLI"
          : id
    : t.provider;
  return [label, t.model].filter(Boolean).join(external ? " · " : " / ") || (zh ? "内置模型" : "Built-in");
}
export function TaskHistory({
  items = [],
  loadPage,
  pageSize = 20,
  pageSizes,
  activeId,
  defaultActiveId,
  onSelect,
  locale,
  title,
}: QueueHistoryProps) {
  const zh = locale === "zh";
  const [pos, setPos] = useState<Position>({
    state: "",
    pages: [],
    page: 1,
    size: Math.max(1, Math.floor(pageSize) || 20),
  });
  const [localId, select] = useState<string | null>(defaultActiveId ?? null);
  const id = activeId === undefined ? localId : activeId;
  const [anchor, setAnchor] = useState<{ id: string; pos: Position; title: string } | null>(null);
  const [retry, reload] = useState(0);
  const [response, receive] = useState<{
    pos: Position;
    items: readonly QueueEntry[];
    nextCursor?: string;
    failed?: boolean;
  }>();
  const [fetching, fetch] = useState(false);
  const root = useRef<HTMLElement>(null);
  const restore = useRef(false);
  useEffect(() => {
    if (!loadPage) return;
    const task = new AbortController();
    fetch(true);
    const cursor = pos.pages.at(-1);
    const query = {
      ...(pos.state ? { state: pos.state } : {}),
      ...(cursor ? { cursor } : {}),
      limit: pos.size,
    };
    async function run() {
      try {
        const result = await loadPage!(query, task.signal);
        if (!task.signal.aborted) receive({ ...result, pos });
      } catch {
        if (!task.signal.aborted)
          receive((old) => (old?.pos === pos ? { ...old, failed: true } : { pos, items: [], failed: true }));
      } finally {
        if (!task.signal.aborted) fetch(false);
      }
    }
    void run();
    return () => task.abort();
  }, [pos, retry, loadPage]);
  const result = response?.pos === pos ? response : undefined;
  const loading = !!loadPage && (!result || fetching);
  const all = loadPage ? (result?.items ?? []) : items.filter((t) => !pos.state || t.state === pos.state);
  const pages = Math.max(1, Math.ceil(all.length / pos.size));
  const page = loadPage ? pos.pages.length + 1 : Math.min(pos.page, pages);
  const start = (page - 1) * pos.size;
  const rows = loadPage ? all : all.slice(start, start + pos.size);
  const current = rows.find((t) => t.id === id);
  const next = result?.nextCursor;
  const hasNext = !!next && !pos.pages.includes(next);
  const saved = loadPage ? (anchor?.id === id ? anchor : undefined) : items.find((t) => t.id === id);
  useEffect(() => {
    if (current && loadPage)
      setAnchor((old) =>
        old?.id === current.id && old.pos === pos && old.title === current.title
          ? old
          : { id: current.id, pos, title: current.title },
      );
    if (!loading && restore.current) {
      restore.current = false;
      root.current?.querySelector<HTMLButtonElement>("[aria-current=true]")?.focus();
    }
  }, [pos, current, loading, loadPage]);
  function locate() {
    restore.current = true;
    if (loadPage && anchor) setPos(anchor.pos);
    else setPos({ ...pos, state: "", page: 1 + Math.floor(items.findIndex((t) => t.id === id) / pos.size) });
  }
  function go(to: number) {
    if (loading) return;
    if (!loadPage) setPos((old) => ({ ...old, page: to }));
    else if (to < page) setPos({ ...pos, pages: pos.pages.slice(0, -1) });
    else if (hasNext) setPos({ ...pos, pages: [...pos.pages, next] });
  }
  function choose(t: QueueEntry) {
    const entry = t.id === id ? null : t;
    if (activeId === undefined) select(entry?.id ?? null);
    onSelect?.(entry);
  }
  const caption = title ?? (zh ? "任务" : "Tasks");
  const label = (state: QueueState) => states[state][zh ? 1 : 0];
  return (
    <section ref={root} className="mui-anim mth" aria-label={caption}>
      <ComponentStyles name="TaskHistory" css={css} />
      <header>
        <strong>{caption}</strong>
        <span>{all.length}</span>
        <Select
          size="sm"
          aria-label={zh ? "状态筛选" : "Filter by status"}
          value={pos.state}
          options={[
            { value: "", label: zh ? "全部状态" : "All states" },
            ...Object.keys(states).map((value) => ({ value, label: label(value as QueueState) })),
          ]}
          onChange={(state) => setPos({ ...pos, state: state as Filter, pages: [], page: 1 })}
        />
      </header>
      {saved && !current && !loading && (
        <button type="button" className="mth-back" onClick={locate}>
          {zh ? "定位当前任务" : "Locate task"} · {saved.title || saved.id}
        </button>
      )}
      <div className="mth-body" aria-busy={loading}>
        {loading && <div role="status">{zh ? "正在加载任务…" : "Loading tasks…"}</div>}
        {loadPage && result?.failed && !loading && (
          <div role="alert">
            {zh ? "任务加载失败。" : "Could not load tasks."}{" "}
            <button type="button" onClick={() => reload((n) => n + 1)}>
              {zh ? "重试" : "Retry"}
            </button>
          </div>
        )}
        {!loading && !rows.length && !result?.failed && (
          <div role="status">
            {pos.state
              ? zh
                ? `没有状态为「${label(pos.state)}」的任务`
                : `No tasks marked “${label(pos.state)}”`
              : zh
                ? "暂无任务"
                : "No tasks yet"}
          </div>
        )}
        <ul>
          {rows.map((t) => {
            const selected = t.id === id;
            const project = t.workspace?.split(/[\\/]/).filter(Boolean).at(-1);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  className="mth-row"
                  aria-current={selected || undefined}
                  aria-expanded={selected}
                  onClick={() => choose(t)}
                >
                  <span className="mth-title">{t.title.trim() || (zh ? "无标题任务" : "Untitled task")}</span>
                  <span className="mth-state" data-state={t.state}>
                    {label(t.state)}
                  </span>
                  <span className="mth-meta">
                    {t.hasPendingApproval && <em>{zh ? "待审批" : "Approval pending"}</em>}
                    <span>{runner(t, zh)}</span>
                    {project && <span title={t.workspace}>{project}</span>}
                    <time dateTime={t.updatedAt}>{t.timeLabel ?? t.updatedAt}</time>
                  </span>
                </button>
                {selected && <div className="mth-detail">{t.detail || t.workspace || t.id}</div>}
              </li>
            );
          })}
        </ul>
      </div>
      {(loadPage ? page > 1 || hasNext : pages > 1 || !!pageSizes?.length) && (
        <footer>
          <Pagination
            zh={zh}
            page={page}
            pageSize={pos.size}
            disabled={loading}
            onPageChange={go}
            {...(loadPage
              ? { cursor: true, compact: true, pageCount: page + Number(hasNext) }
              : {
                  total: all.length,
                  pageSizes,
                  onPageSizeChange: (size: number) =>
                    setPos({ ...pos, size, page: 1 + Math.floor(start / size) }),
                })}
          />
        </footer>
      )}
    </section>
  );
}
const css = `
.mth{width:100%;container-type:inline-size;display:flex;flex-direction:column;text-align:left;font:13px/20px var(--mui-font);color:var(--mui-text);background:var(--mui-panel);box-shadow:var(--mui-shadow-card);border-radius:12px;min-height:320px;-webkit-font-smoothing:antialiased}
.mth>header,.mth>footer{padding:12px 16px;display:flex;align-items:center;gap:8px}
.mth>header{border-bottom:1px solid var(--mui-line)}
.mth>header>span,.mth-meta,.mth-detail,.mth-body>div{font-size:12px;color:var(--mui-muted)}
.mth>header strong,.mth-title{font-weight:var(--mui-weight-medium)}
.mth>header .mrs-select{margin-left:auto;width:154px;max-width:65%}
.mth-body{flex:1}
.mth-body>div,.mth-detail{padding:12px 16px;overflow-wrap:anywhere}
.mth-body>ul{list-style:none;margin:0;padding:0}
.mth-body>ul>li+li,.mth>footer{border-top:1px solid var(--mui-line)}
.mth>footer nav{width:100%}
.mth .mth-row,.mth .mth-back,.mth [role=alert] button{font:inherit;border:0;cursor:pointer;text-align:left;color:var(--mui-blue);background:none}
.mth .mth-back{padding:8px 16px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mth .mth-row{display:grid;width:100%;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;align-items:center;padding:11px 16px;color:inherit;transition:background-color 140ms ease}
.mth .mth-row:hover,.mth .mth-row[aria-current],.mth-detail{background:var(--mui-wash)}
.mth-detail{padding-top:0;white-space:pre-wrap;animation:mth-enter 180ms var(--mui-ease-out)}
@keyframes mth-enter{from{opacity:0;transform:translateY(-3px)}}
.mth :is(.mth-row,.mth-back,[role=alert] button):focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mth-title,.mth-meta>*{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mth-meta{grid-column:1/-1;display:flex;gap:12px;line-height:16px}
.mth-meta time{margin-left:auto;font-variant-numeric:tabular-nums}
.mth-meta em{font-style:normal;color:var(--mui-amber);flex:none}
.mth-state{font-size:12px;border-radius:5px;padding:0 7px;color:var(--mui-muted);background:var(--mui-line)}
.mth-state[data-state=running]{color:var(--mui-blue);background:var(--mui-blue-soft)}
.mth-state[data-state=completed]{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mth-state[data-state=failed]{color:var(--mui-red);background:var(--mui-red-soft)}
.mth-state:is([data-state=interrupted],[data-state=waiting_user]){color:var(--mui-amber);background:var(--mui-amber-soft)}
@container(max-width:420px){.mth-meta{flex-wrap:wrap;gap:4px 8px}.mth-meta>*{max-width:100%}.mth>footer{padding:10px}}
@media(prefers-reduced-motion:reduce){.mth .mth-row,.mth-detail{transition:none;animation:none}}
`;
