import { useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconChevronRight, IconSearch, IconX } from "./icons";

export type GitStatus = "M" | "A" | "D";

export interface FileNode {
  name: string;
  children?: FileNode[];
  git?: GitStatus;
}

export interface FileTreeProps {
  nodes?: FileNode[];
  title?: string;
  searchable?: boolean;
  onSelect?: (path: string, node: FileNode) => void;
}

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

function highlight(text: string, query: string) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="mui-ft-mark">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function FolderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

export function FileTree({
  nodes = DEFAULT_NODES,
  title = "mauvi-ui",
  searchable = true,
  onSelect,
}: FileTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(["src", "src/components"]),
  );
  const [selected, setSelected] = useState<string | null>("src/components/AgentQueue.tsx");
  const [query, setQuery] = useState("");
  const [focusIdx, setFocusIdx] = useState(0);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const searching = query.trim().length > 0;

  // 搜索时扁平列出匹配路径；否则按展开状态展开可见行
  const rows = useMemo<FlatRow[]>(() => {
    const out: FlatRow[] = [];
    if (searching) {
      const q = query.trim().toLowerCase();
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
  }, [nodes, expanded, query, searching]);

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
    const clamped = Math.max(0, Math.min(rows.length - 1, idx));
    setFocusIdx(clamped);
    rowRefs.current[clamped]?.focus();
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
      case "ArrowRight":
        if (row.isFolder && !expanded.has(row.path)) {
          e.preventDefault();
          toggle(row.path);
        } else if (row.isFolder) {
          e.preventDefault();
          focusRow(idx + 1);
        }
        break;
      case "ArrowLeft":
        if (row.isFolder && expanded.has(row.path)) {
          e.preventDefault();
          toggle(row.path);
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        activate(row);
        break;
    }
  };

  const renderRow = (row: FlatRow, idx: number) => {
    const { node, path, depth, isFolder } = row;
    const badge = EXT_BADGE[extOf(node.name)];
    const isOpen = expanded.has(path);
    return (
      <div
        key={path}
        ref={(el) => {
          if (idx >= 0) rowRefs.current[idx] = el;
        }}
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={isFolder ? isOpen : undefined}
        aria-selected={selected === path}
        tabIndex={idx >= 0 && idx === Math.min(focusIdx, rows.length - 1) ? 0 : -1}
        className={`mui-ft-row ${selected === path ? "is-selected" : ""} ${
          node.git === "D" ? "is-deleted" : ""
        }`}
        style={{ paddingLeft: 8 + depth * 16 }}
        onClick={() => {
          setFocusIdx(idx);
          activate(row);
        }}
        onFocus={() => setFocusIdx(idx)}
        onKeyDown={(e) => onKeyDown(e, row, idx)}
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
                {highlight(path.slice(0, path.length - node.name.length), query.trim())}
              </span>
              {highlight(node.name, query.trim())}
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

  // 树形模式下用嵌套 grid-rows 做展开动画；搜索模式直接扁平渲染
  const renderTree = (list: FileNode[], prefix: string, depth: number): React.ReactNode =>
    list.map((node) => {
      const path = prefix ? `${prefix}/${node.name}` : node.name;
      const idx = rows.findIndex((r) => r.path === path);
      const isFolder = !!node.children;
      const isOpen = expanded.has(path);
      return (
        <div key={path}>
          {renderRow(
            idx >= 0 ? rows[idx] : { node, path, depth, isFolder },
            idx,
          )}
          {isFolder && (
            <div className={`mui-ft-fold ${isOpen ? "open" : ""}`}>
              <div className="mui-ft-fold-inner">
                {renderTree(node.children!, path, depth + 1)}
              </div>
            </div>
          )}
        </div>
      );
    });

  return (
    <div className="mui-anim mui-ft">
      <style>{muiTokens + css}</style>
      <div className="mui-ft-head">
        <span className="mui-ft-title">{title}</span>
        {searchable && (
          <span className="mui-ft-search">
            <IconSearch size={13} className="mui-ft-search-icon" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusIdx(0);
              }}
              placeholder="搜索文件…"
              aria-label="搜索文件"
            />
            {query && (
              <button
                type="button"
                className="mui-ft-clear"
                aria-label="清空搜索"
                onClick={() => setQuery("")}
              >
                <IconX size={12} />
              </button>
            )}
          </span>
        )}
      </div>
      <div className="mui-ft-body" role="tree" aria-label={`${title} 文件树`}>
        {searching ? (
          rows.length === 0 ? (
            <div className="mui-ft-empty">未找到匹配「{query.trim()}」的文件</div>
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
.mui-ft{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ft-in .3s ease-out both}
@keyframes mui-ft-in{from{opacity:0;transform:translateY(6px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.mui-ft-head{display:flex;align-items:center;gap:10px;height:44px;padding:0 12px 0 16px;border-bottom:1px solid var(--mui-border)}
.mui-ft-title{font-weight:600;white-space:nowrap}
.mui-ft-search{position:relative;display:flex;align-items:center;flex:1;min-width:0;max-width:220px;margin-left:auto}
.mui-ft-search-icon{position:absolute;left:8px;color:var(--mui-faint);pointer-events:none}
.mui-ft-search input{width:100%;height:28px;padding:0 26px 0 27px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);color:var(--mui-text);font:inherit;font-size:13px;outline:none;transition:border-color .15s ease-out,background .15s}
.mui-ft-search input:focus{border-color:var(--mui-blue);background:var(--mui-bg)}
.mui-ft-search input::placeholder{color:var(--mui-faint)}
.mui-ft-clear{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--mui-muted);cursor:pointer;transition:background .15s,color .15s,transform .15s}
.mui-ft-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-ft-clear:active{transform:scale(.97)}
.mui-ft-body{padding:8px;max-height:360px;overflow-y:auto}
.mui-ft-empty{padding:20px 10px;text-align:center;color:var(--mui-muted);font-size:13px;animation:mui-ft-in .25s ease-out both}
.mui-ft-fold{display:grid;grid-template-rows:0fr;transition:grid-template-rows .26s ease-out}
.mui-ft-fold.open{grid-template-rows:1fr}
.mui-ft-fold-inner{overflow:hidden;min-height:0}
.mui-ft-row{display:flex;align-items:center;gap:6px;height:30px;padding-right:8px;border-radius:8px;cursor:pointer;outline:none;transition:background .15s ease-out;user-select:none}
.mui-ft-row:hover{background:var(--mui-surface)}
.mui-ft-row:focus-visible{box-shadow:inset 0 0 0 1.5px var(--mui-blue)}
.mui-ft-row.is-selected{background:var(--mui-blue-soft)}
.mui-ft-row.is-selected .mui-ft-name{color:var(--mui-blue);font-weight:600}
.mui-ft-row.is-deleted .mui-ft-name{color:var(--mui-faint);text-decoration:line-through}
.mui-ft-chevron{flex:none;color:var(--mui-faint);transition:transform .2s ease-out}
.mui-ft-chevron.open{transform:rotate(90deg)}
.mui-ft-chevron-spacer{flex:none;width:13px}
.mui-ft-folder{flex:none;display:inline-flex;color:var(--mui-blue)}
.mui-ft-badge{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;font:700 8.5px var(--mui-mono);letter-spacing:-.02em}
.mui-ft-badge.ts{background:rgba(47,124,246,.14);color:var(--mui-blue)}
.mui-ft-badge.tsx{background:rgba(20,184,166,.14);color:#0d9488}
.mui-ft-badge.js{background:rgba(245,158,11,.16);color:#d97706}
.mui-ft-badge.jsx{background:rgba(20,184,166,.14);color:#0d9488}
.mui-ft-badge.css{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-ft-badge.json{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-ft-badge.md{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-ft-badge.html{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-ft-badge.img{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-ft-badge.other{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-ft-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
.mui-ft-path-dir{color:var(--mui-faint)}
.mui-ft-mark{background:rgba(245,158,11,.35);color:inherit;border-radius:2px;padding:0 1px}
.mui-ft-git{flex:none;font:700 11px var(--mui-mono)}
.mui-ft-git.M{color:var(--mui-amber)}
.mui-ft-git.A{color:var(--mui-green-text)}
.mui-ft-git.D{color:var(--mui-red)}
`;
