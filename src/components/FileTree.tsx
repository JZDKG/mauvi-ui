import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ComponentStyles, resolveLabels } from "./shared";
import { IconChevronRight, IconSearch, IconX } from "./icons";

export type GitStatus = "M" | "A" | "D";

export interface FileNode {
  name: string;
  children?: FileNode[];
  git?: GitStatus;
}

export interface FileTreeLabels {
  searchPlaceholder?: string;
  searchAria?: string;
  clearSearchAria?: string;
  treeAria?: (title: string) => string;
  empty?: string;
  noMatch?: (query: string) => string;
}

export interface FileTreeProps {
  nodes?: FileNode[];
  title?: string;
  searchable?: boolean;
  onSelect?: (path: string, node: FileNode) => void;
  labels?: FileTreeLabels;
}

const DEFAULT_LABELS: Required<FileTreeLabels> = {
  searchPlaceholder: "Search files…",
  searchAria: "Search files",
  clearSearchAria: "Clear search",
  treeAria: (title) => `${title} file tree`,
  empty: "No files",
  noMatch: (query) => `No files matching "${query}"`,
};

const DEFAULT_NODES: FileNode[] = [
  {
    name: "src",
    children: [
      {
        name: "components",
        children: [
          { name: "AgentInbox.tsx", git: "M" },
          { name: "AgentQueue.tsx", git: "A" },
          { name: "CostCard.tsx" },
          { name: "TerminalView.tsx", git: "A" },
          { name: "shared.ts", git: "M" },
          { name: "icons.tsx" },
        ],
      },
      { name: "App.tsx", git: "M" },
      { name: "main.tsx" },
      { name: "index.css" },
      { name: "legacy.css", git: "D" },
    ],
  },
  { name: "package.json", git: "M" },
  { name: "tsconfig.json" },
  { name: "README.md", git: "M" },
  { name: ".gitignore" },
];

interface FlatRow {
  node: FileNode;
  path: string;
  depth: number;
  isFolder: boolean;
}

function extOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

const EXT_BADGE: Record<string, { label: string; cls: string }> = {
  ts: { label: "TS", cls: "ts" },
  tsx: { label: "TX", cls: "tsx" },
  js: { label: "JS", cls: "js" },
  jsx: { label: "JX", cls: "jsx" },
  css: { label: "#", cls: "css" },
  json: { label: "{}", cls: "json" },
  md: { label: "M↓", cls: "md" },
  html: { label: "<>", cls: "html" },
  png: { label: "▦", cls: "img" },
  jpg: { label: "▦", cls: "img" },
  svg: { label: "▦", cls: "img" },
};

function getMatchRanges(text: string, query: string): [number, number][] {
  if (!query) return [];
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const ranges: [number, number][] = [];
  let pos = 0;
  while (pos < lowerText.length) {
    const idx = lowerText.indexOf(lowerQuery, pos);
    if (idx < 0) break;
    ranges.push([idx, idx + lowerQuery.length]);
    pos = idx + Math.max(1, lowerQuery.length);
  }
  return ranges;
}

function renderHighlightedSlice(
  text: string,
  startOffset: number,
  ranges: [number, number][],
): React.ReactNode {
  if (ranges.length === 0 || !text) return text;
  const endOffset = startOffset + text.length;
  const parts: React.ReactNode[] = [];
  let cursor = startOffset;
  for (let i = 0; i < ranges.length; i++) {
    const [rStart, rEnd] = ranges[i];
    if (rEnd <= cursor) continue;
    if (rStart >= endOffset) break;
    const s = Math.max(rStart, cursor);
    const e = Math.min(rEnd, endOffset);
    if (s > cursor) parts.push(text.slice(cursor - startOffset, s - startOffset));
    parts.push(
      <mark key={`${i}-${s}`} className="mui-ft-mark">
        {text.slice(s - startOffset, e - startOffset)}
      </mark>,
    );
    cursor = e;
  }
  if (cursor < endOffset) parts.push(text.slice(cursor - startOffset));
  return parts;
}

function FolderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

/** Keep descendants only for the duration of the close transition. */
function FolderContents({ open, id, depth, children }: {
  open: boolean;
  id: string;
  depth: number;
  children: () => React.ReactNode;
}) {
  const [retained, setRetained] = useState(open);
  useEffect(() => {
    if (open) {
      setRetained(true);
      return;
    }
    if (!retained) return;
    // A transition might not run, e.g. under reduced motion or inside a hidden panel.
    const timer = setTimeout(() => setRetained(false), 260);
    return () => clearTimeout(timer);
  }, [open, retained]);

  return (
    <div
      className={`mui-ft-fold ${open ? "open" : ""}`}
      inert={!open}
      onTransitionEnd={(e) => {
        if (!open && e.target === e.currentTarget && e.propertyName === "grid-template-rows") {
          setRetained(false);
        }
      }}
    >
      <div
        id={id}
        role="group"
        className="mui-ft-fold-inner"
        style={{ ["--mui-ft-guide-x" as string]: `${14 + depth * 16}px` }}
      >
        {(open || retained) && children()}
      </div>
    </div>
  );
}

export function FileTree({
  nodes = DEFAULT_NODES,
  title = "mauvi-ui",
  searchable = true,
  onSelect,
  labels,
}: FileTreeProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const uid = useId();
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["src", "src/components"]),
  );
  const [selected, setSelected] = useState<string | null>("src/components/AgentQueue.tsx");
  const [query, setQuery] = useState("");
  const [focusIdx, setFocusIdx] = useState(0);
  const rowRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchable) {
      setQuery("");
      setFocusIdx(0);
    }
  }, [searchable]);

  const trimmedQuery = searchable ? query.trim() : "";
  const searching = trimmedQuery.length > 0;

  // 搜索时扁平列出匹配路径；否则按展开状态展开可见行
  const rows = useMemo<FlatRow[]>(() => {
    const out: FlatRow[] = [];
    if (searching) {
      const q = trimmedQuery.toLowerCase();
      const walk = (list: FileNode[], prefix: string) => {
        for (const node of list) {
          const path = prefix ? `${prefix}/${node.name}` : node.name;
          if (path.toLowerCase().includes(q) && !node.children) {
            out.push({ node, path, depth: 0, isFolder: false });
          }
          if (node.children) walk(node.children, path);
        }
      };
      walk(nodes, "");
      return out;
    }
    const walk = (list: FileNode[], prefix: string, depth: number) => {
      for (const node of list) {
        const path = prefix ? `${prefix}/${node.name}` : node.name;
        const isFolder = !!node.children;
        out.push({ node, path, depth, isFolder });
        if (isFolder && expanded.has(path)) walk(node.children!, path, depth + 1);
      }
    };
    walk(nodes, "", 0);
    return out;
  }, [nodes, expanded, trimmedQuery, searching]);

  const rowIndexMap = useMemo(
    () => new Map(rows.map((r, i) => [r.path, i])),
    [rows],
  );

  const safeFocusIdx = rows.length === 0 ? -1 : Math.min(Math.max(0, focusIdx), rows.length - 1);

  const toggle = (path: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  const activate = (row: FlatRow) => {
    if (row.isFolder) {
      toggle(row.path);
    } else {
      setSelected(row.path);
      onSelect?.(row.path, row.node);
    }
  };

  const focusRow = (idx: number) => {
    if (rows.length === 0) return;
    const clamped = Math.max(0, Math.min(rows.length - 1, idx));
    setFocusIdx(clamped);
    rowRefs.current.get(rows[clamped].path)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, row: FlatRow, idx: number) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusRow(idx + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusRow(idx - 1);
        break;
      case "Home":
        e.preventDefault();
        focusRow(0);
        break;
      case "End":
        e.preventDefault();
        focusRow(rows.length - 1);
        break;
      case "ArrowRight":
        if (row.isFolder && !expanded.has(row.path)) {
          e.preventDefault();
          toggle(row.path);
        } else if (row.isFolder && row.node.children && row.node.children.length > 0) {
          e.preventDefault();
          focusRow(idx + 1);
        }
        break;
      case "ArrowLeft":
        if (row.isFolder && expanded.has(row.path)) {
          e.preventDefault();
          toggle(row.path);
        } else if (!searching && row.depth > 0) {
          const slash = row.path.lastIndexOf("/");
          if (slash > 0) {
            const parentIdx = rowIndexMap.get(row.path.slice(0, slash));
            if (parentIdx != null) {
              e.preventDefault();
              focusRow(parentIdx);
            }
          }
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        activate(row);
        break;
    }
  };

  const renderRow = (row: FlatRow, idx: number, groupId?: string) => {
    const { node, path, depth, isFolder } = row;
    const badge = EXT_BADGE[extOf(node.name)];
    const isOpen = expanded.has(path);
    const dirLen = path.length - node.name.length;
    const ranges = searching ? getMatchRanges(path, trimmedQuery) : [];
    return (
      <div
        key={path}
        ref={(el) => {
          if (el) rowRefs.current.set(path, el);
          else rowRefs.current.delete(path);
        }}
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={isFolder ? isOpen : undefined}
        aria-owns={!searching && isFolder && isOpen ? groupId : undefined}
        aria-selected={selected === path}
        tabIndex={idx >= 0 && idx === safeFocusIdx ? 0 : -1}
        className={`mui-ft-row ${selected === path ? "is-selected" : ""} ${
          node.git === "D" ? "is-deleted" : ""
        }`}
        style={{ paddingLeft: 8 + depth * 16 }}
        onClick={() => {
          if (idx >= 0) setFocusIdx(idx);
          activate(row);
        }}
        onFocus={() => {
          if (idx >= 0) setFocusIdx(idx);
        }}
        onKeyDown={(e) => {
          if (idx >= 0) onKeyDown(e, row, idx);
        }}
      >
        {isFolder ? (
          <IconChevronRight size={13} className={`mui-ft-chevron ${isOpen ? "open" : ""}`} />
        ) : (
          <span className="mui-ft-chevron-spacer" />
        )}
        {isFolder ? (
          <span className="mui-ft-folder">
            <FolderIcon />
          </span>
        ) : (
          <span className={`mui-ft-badge ${badge?.cls ?? "other"}`}>
            {badge?.label ?? "·"}
          </span>
        )}
        <span className="mui-ft-name">
          {searching ? (
            <>
              <span className="mui-ft-path-dir">
                {renderHighlightedSlice(path.slice(0, dirLen), 0, ranges)}
              </span>
              {renderHighlightedSlice(node.name, dirLen, ranges)}
            </>
          ) : (
            node.name
          )}
        </span>
        {node.git && (
          <span className={`mui-ft-git ${node.git}`} title={`Git: ${node.git}`}>
            {node.git}
          </span>
        )}
      </div>
    );
  };

  // 树形模式下每个文件夹子树仅绘制自己那一条连续 1px 竖向引导线，严格对齐其 chevron 中心 (8 + depth*16 + 6.5 = 14.5 + depth*16)
  const renderTree = (list: FileNode[], prefix: string, depth: number): React.ReactNode =>
    list.map((node, ni) => {
      const path = prefix ? `${prefix}/${node.name}` : node.name;
      const idx = rowIndexMap.get(path) ?? -1;
      const isFolder = !!node.children;
      const isOpen = expanded.has(path);
      const groupId = isFolder ? `${uid}-g-${depth}-${ni}-${encodeURIComponent(path).replace(/%/g, "_")}` : undefined;
      return (
        <div key={path} role="none" className="mui-ft-branch">
          {renderRow(
            idx >= 0 ? rows[idx] : { node, path, depth, isFolder },
            idx,
            groupId,
          )}
          {groupId && (
            <FolderContents open={isOpen} id={groupId} depth={depth}>
              {() => renderTree(node.children!, path, depth + 1)}
            </FolderContents>
          )}
        </div>
      );
    });

  return (
    <div className="mui-anim mui-ft">
      <ComponentStyles name="FileTree" css={css} />
      <div className="mui-ft-head">
        <span className="mui-ft-title">{title}</span>
        {searchable && (
          <span className="mui-ft-search">
            <IconSearch size={13} className="mui-ft-search-icon" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                  setFocusIdx(0);
                }
              }}
              placeholder={L.searchPlaceholder}
              aria-label={L.searchAria}
            />
            {query && (
              <button
                type="button"
                className="mui-ft-clear"
                aria-label={L.clearSearchAria}
                onClick={() => {
                  setQuery("");
                  setFocusIdx(0);
                  searchInputRef.current?.focus();
                }}
              >
                <IconX size={12} />
              </button>
            )}
          </span>
        )}
      </div>
      <div className="mui-ft-body" role="tree" aria-label={L.treeAria(title)}>
        {nodes.length === 0 ? (
          <div className="mui-ft-empty">{L.empty}</div>
        ) : searching ? (
          rows.length === 0 ? (
            <div className="mui-ft-empty">{L.noMatch(trimmedQuery)}</div>
          ) : (
            rows.map((row, i) => renderRow(row, i))
          )
        ) : (
          renderTree(nodes, "", 0)
        )}
      </div>
    </div>
  );
}

const css = `
.mui-ft,.mui-ft *{box-sizing:border-box}
.mui-ft{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ft-in var(--mui-dur-slow) var(--mui-ease-out) both}
@keyframes mui-ft-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.mui-ft-head{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px 0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ft-title{font-weight:var(--mui-weight-medium);white-space:nowrap}
.mui-ft-search{position:relative;display:flex;align-items:center;flex:1;min-width:0;max-width:220px;margin-left:auto}
.mui-ft-search-icon{position:absolute;left:8px;color:var(--mui-faint);pointer-events:none}
.mui-ft-search input{width:100%;height:28px;padding:0 26px 0 27px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-text);font:inherit;font-size:13px;transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background var(--mui-dur-fast)}
.mui-ft-search input:focus{border-color:var(--mui-blue);background:var(--mui-bg)}
.mui-ft-search input:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-ft-search input::placeholder{color:var(--mui-faint)}
.mui-ft-clear{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;min-width:20px;min-height:20px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background var(--mui-dur-fast),color var(--mui-dur-fast),transform var(--mui-dur-fast)}
.mui-ft-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ft-clear:active{transform:scale(.97)}
.mui-ft-clear:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-ft-body{padding:8px;max-height:360px;overflow-y:auto}
.mui-ft-empty{padding:20px 10px;text-align:center;color:var(--mui-muted);font-size:13px;animation:mui-ft-in .25s var(--mui-ease-out) both}
.mui-ft-branch{position:relative}
.mui-ft-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows var(--mui-dur-slow) var(--mui-ease-out),opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-ft-fold.open{grid-template-rows:1fr;opacity:1}
/* 每个展开的文件夹子树绘一条连续 1px 竖向引导线，严格对齐该文件夹 chevron 中心 (14.5 + depth*16px)，跨行与任意缩放零断缝 */
.mui-ft-fold-inner{position:relative;overflow:hidden;min-height:0}
.mui-ft-fold-inner::before{content:"";position:absolute;left:var(--mui-ft-guide-x,14px);top:0;bottom:0;width:1px;background:var(--mui-border);pointer-events:none;z-index:0}
.mui-ft-row{position:relative;z-index:1;display:flex;align-items:center;gap:6px;height:30px;padding-right:8px;border-radius:8px;cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out);user-select:none}
.mui-ft-row:hover{background:var(--mui-surface)}
.mui-ft-row:active{background:var(--mui-surface-2)}
.mui-ft-row:focus{outline:none}
.mui-ft-row:focus-visible{outline:2px solid var(--mui-focus);outline-offset:-2px}
.mui-ft-row.is-selected{background:var(--mui-blue-soft)}
.mui-ft-row.is-selected .mui-ft-name{color:var(--mui-blue);font-weight:var(--mui-weight-medium)}
.mui-ft-row.is-deleted .mui-ft-name{color:var(--mui-faint);text-decoration:line-through}
.mui-ft-chevron{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-ft-chevron.open{transform:rotate(90deg)}
.mui-ft-chevron-spacer{flex:none;width:13px}
.mui-ft-folder{flex:none;display:inline-grid;place-items:center;width:18px;height:18px;color:var(--mui-blue)}
.mui-ft-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;font:var(--mui-weight-strong) 11px var(--mui-mono);letter-spacing:-.02em}
.mui-ft-badge.ts{background:rgba(47,124,246,.14);color:var(--mui-blue)}
.mui-ft-badge.tsx{background:rgba(20,184,166,.14);color:#09665f}
.mui-ft-badge.js{background:rgba(245,158,11,.16);color:var(--mui-amber)}
.mui-ft-badge.jsx{background:rgba(20,184,166,.14);color:#09665f}
:is(.dark,[data-theme="dark"]) .mui-ft-badge.tsx,[data-theme="dark"] .mui-ft-badge.jsx{color:#2dd4bf}
:is(.dark,[data-theme="dark"]) .mui-ft-badge.js{color:#fbbf24}
.mui-ft-badge.css{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-ft-badge.json{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ft-badge.md{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-ft-badge.html{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ft-badge.img{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ft-badge.other{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-ft-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
.mui-ft-path-dir{color:var(--mui-faint)}
.mui-ft-mark{background:rgba(245,158,11,.35);color:inherit;border-radius:2px;padding:0 1px}
.mui-ft-git{flex:none;font:var(--mui-weight-strong) 11px var(--mui-mono)}
.mui-ft-git.M{color:var(--mui-amber)}
.mui-ft-git.A{color:var(--mui-green-text)}
.mui-ft-git.D{color:var(--mui-red)}
@media (prefers-reduced-motion: reduce){
  .mui-ft,.mui-ft-empty{animation:none!important}
  .mui-ft-fold,.mui-ft-chevron{transition:none!important}
}
`;
