"use client";
import { useEffect, useRef, useState, useId, useMemo } from "react";
import { ComponentStyles } from "./shared";
import { WorkspaceTree, type WorkspaceNode, type WorkspaceTreeProps } from "./workspace-tree.js";
export type { WorkspaceNode, WorkspaceTreeProps } from "./workspace-tree.js";

interface TreeMode extends WorkspaceTreeProps {
  mode: "tree";
  title?: string;
  project?: string;
  locale?: "en" | "zh";
  placeholder?: string;
}
export interface WorkspaceDirectory {
  current: string;
  parent: string | null;
  directories: readonly { name: string; path: string; disabled?: boolean }[];
}
export interface WorkspaceBrowserProps {
  mode?: "picker";
  locale?: "en" | "zh";
  /** An empty value means a conversation without a workspace. */
  value?: string;
  defaultValue?: string;
  recent?: readonly string[];
  projects?: readonly string[];
  loadProjects?: (signal: AbortSignal) => Promise<readonly string[]>;
  browse?: (path: string | undefined, signal: AbortSignal) => Promise<WorkspaceDirectory>;
  /** null means cancel. undefined requests the built-in browser. */
  pickDirectory?: (signal: AbortSignal) => Promise<string | null | undefined>;
  /** Return false or reject to keep the picker open. */
  onChange?: (path: string, signal: AbortSignal) => void | boolean | Promise<void | boolean>;
  onCancel?: () => void;
  allowNone?: boolean;
  disabled?: boolean;
  inline?: boolean;
  className?: string;
}
export type WorkspacePickerProps = TreeMode | WorkspaceBrowserProps;

export function WorkspacePicker(props: WorkspacePickerProps) {
  return (
    <>
      <ComponentStyles name="WorkspacePicker" css={css} />
      {props.mode === "tree" ? <TreeCard {...props} /> : <Browser {...props} />}
    </>
  );
}
function TreeCard({
  mode,
  title,
  project,
  locale,
  placeholder,
  className,
  items,
  selected,
  defaultSelected,
  onSelect,
  ...rest
}: TreeMode) {
  const zh = locale === "zh",
    id = useId();
  const [local, set] = useState(defaultSelected);
  const active = selected === undefined ? local : selected;
  const { tree, paths } = useMemo(() => {
    const paths = new Map<string, string>();
    function visit(rows: WorkspaceNode[], parent = ""): WorkspaceNode[] {
      return rows.flatMap((node) => {
        if (!node || paths.has(node.id)) return [];
        const path = parent ? parent + " / " + node.label : node.label;
        paths.set(node.id, path);
        const children = node.children ? visit(node.children, path) : undefined;
        return [
          {
            ...node,
            children,
            icon: node.icon ?? (children ? folder : undefined),
            openIcon: node.openIcon ?? (children && !node.icon ? opened : undefined),
          },
        ];
      });
    }
    return { tree: visit(items), paths };
  }, [items]);
  const path = active ? paths.get(active) : undefined;
  return (
    <div className={["mwp-tree", className].filter(Boolean).join(" ")}>
      <div className="mwp-card">
        <div className="mwp-head">
          <span className="mwp-title" id={id}>
            {title ?? (zh ? "工作目录" : "Workspace")}
          </span>
          {project && <span className="mwp-sub">{project}</span>}
        </div>
        <div className="mwp-scroll">
          <WorkspaceTree
            aria-labelledby={rest["aria-label"] ? undefined : id}
            emptyText={zh ? "空目录" : "Empty"}
            {...rest}
            items={tree}
            selected={active ?? null}
            onSelect={(id, node) => {
              if (selected === undefined) set(id);
              onSelect?.(id, node);
            }}
          />
        </div>
        <div className="mwp-foot" title={path}>
          {path ?? placeholder ?? (zh ? "选择文件" : "Pick a file")}
        </div>
      </div>
    </div>
  );
}

const folder = (
  <svg
    color="currentColor"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeWidth="1.6"
    viewBox="0 0 24 24"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 7H16.75C18.8567 7 19.91 7 20.6667 7.50559C20.9943 7.72447 21.2755 8.00572 21.4944 8.33329C22 9.08996 22 10.1433 22 12.25C22 15.7612 22 17.5167 21.1573 18.7779C20.7926 19.3238 20.3238 19.7926 19.7779 20.1573C18.5167 21 16.7612 21 13.25 21H12C7.28595 21 4.92893 21 3.46447 19.5355C2 18.0711 2 15.714 2 11V7.94427C2 6.1278 2 5.21956 2.38032 4.53806C2.65142 4.05227 3.05227 3.65142 3.53806 3.38032C4.21956 3 5.1278 3 6.94427 3C8.10802 3 8.6899 3 9.19926 3.19101C10.3622 3.62712 10.8418 4.68358 11.3666 5.73313L12 7"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.6"
    ></path>
  </svg>
);
const opened = (
  <svg
    color="currentColor"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeWidth="1.6"
    viewBox="0 0 24 24"
    width="16"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2.5 20V8.87695C2.5 7.58945 2.5 6.9457 2.78533 6.47048C2.9541 6.18939 3.18939 5.9541 3.47048 5.78533C3.9457 5.5 4.59449 5.5 5.89206 5.5C6.52339 5.5 6.83906 5.5 7.12612 5.58819C7.31759 5.64702 7.49914 5.73428 7.66469 5.84705C7.91289 6.01611 8.10859 6.26074 8.5 6.75C8.89141 7.23926 9.08711 7.48389 9.33531 7.65295C9.50086 7.76572 9.68241 7.85298 9.87388 7.91181C10.1609 8 10.4742 8 11.1008 8H15C16.4045 8 17.1067 8 17.6111 8.33706C17.8295 8.48298 18.017 8.67048 18.1629 8.88886C18.5 9.39331 18.5 10.0955 18.5 11.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
    ></path>
    <path
      d="M4.42028 14.0144L3.63368 16.0144C2.65618 18.4998 2.16743 19.7425 2.7524 20.6213C3.33737 21.5 4.65337 21.5 7.28537 21.5H15.1903C16.4249 21.5 17.0422 21.5 17.5295 21.1795C18.0169 20.859 18.2702 20.2865 18.7769 19.1415L19.6618 17.1415C20.7866 14.5992 21.349 13.3281 20.7679 12.4141C20.1868 11.5 18.8163 11.5 16.0752 11.5H8.07196C6.78232 11.5 6.1375 11.5 5.63811 11.8439C5.13872 12.1877 4.89924 12.7966 4.42028 14.0144Z"
      stroke="currentColor"
      strokeWidth="1.6"
    ></path>
    <path
      d="M11.5 4.51456C12.4151 3.28409 13.6662 2.55594 15.5125 2.50161C16.1155 2.48386 16.7152 2.61395 17.2682 2.85544C18.5748 3.42601 19.4185 4.15644 20 5.5L21.5 3"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
    ></path>
  </svg>
);

function keyFor(path: string) {
  const trimmed = path.trim();
  if (!trimmed) return "";
  return trimmed.replace(/[\\/]+$/, "") || "/";
}
function basename(path: string) {
  return path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;
}
function pathIsAbsolute(path: string) {
  return !/[\0\r\n]/.test(path) && (/^(?:\/|[a-z]:[\\/])/i.test(path) || /^\\\\[^\\]+\\[^\\]+/.test(path));
}

export interface WorkspaceOption {
  path: string;
  name: string;
  hint?: string;
}
/** Preserve the spelling the host supplied, including drive and share roots. */
export function workspaceOptions(
  current: string,
  recent: readonly string[],
  projects: readonly string[],
  query = "",
): WorkspaceOption[] {
  const unique = new Map<string, string>();
  for (const raw of [...recent, ...projects]) {
    const key = keyFor(raw);
    if (key && !unique.has(key)) unique.set(key, raw.trim());
  }
  const paths = Array.from(unique.values());
  if (current.trim() && !unique.has(keyFor(current))) paths.unshift(current.trim());
  const names = new Map<string, string[]>();
  for (const path of paths) {
    const name = basename(path);
    const group = names.get(name) ?? [];
    group.push(path);
    names.set(name, group);
  }
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const suffix = (s: string, n: number) =>
    s
      .split(/[\\/]+/)
      .filter(Boolean)
      .slice(0, -1)
      .slice(-n)
      .join("/");
  const matches: WorkspaceOption[] = [];
  for (const path of paths) {
    if (!terms.every((t) => path.toLowerCase().includes(t))) continue;
    const name = basename(path),
      group = names.get(name)!;
    if (group.length === 1) {
      matches.push({ path, name });
      continue;
    }
    let hint = path;
    for (let n = 1; n < path.split(/[\\/]+/).length; n++) {
      const candidate = suffix(path, n);
      if (candidate && group.every((p) => p === path || suffix(p, n) !== candidate)) {
        hint = candidate;
        break;
      }
    }
    matches.push({ path, name, hint });
  }
  const rank = (item: WorkspaceOption) => {
    const name = item.name.toLowerCase();
    return name.startsWith(terms[0]) ? 0 : name.includes(terms[0]) ? 1 : 2;
  };
  return terms.length ? matches.sort((a, b) => rank(a) - rank(b)) : matches;
}

const symbols = {
  folder,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  find: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  go: <path d="m9 6 6 6-6 6" />,
  check: <path d="m5 12 4 4L19 6" />,
  add: <path d="M5 12h14M12 5v14" />,
};
function Icon({ name }: { name: keyof typeof symbols }) {
  if (name === "folder")
    return (
      <span className="mwp-icon" aria-hidden>
        {folder}
      </span>
    );
  return (
    <svg
      aria-hidden
      className="mwp-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbols[name]}
    </svg>
  );
}

function Browser(props: WorkspaceBrowserProps) {
  const { value, defaultValue = "", inline, disabled, locale, className } = props;
  const [local, setLocal] = useState(defaultValue);
  const [visible, setVisible] = useState(false);
  const current = value ?? local,
    zh = locale === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const open = visible && !disabled;
  useEffect(() => {
    const el = dialog.current;
    if (open && el) {
      el.showModal();
      // The search field cannot receive focus until the modal opens.
      if (matchMedia("(pointer:fine)").matches) el.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
      return () => el.close();
    }
  }, [open]);
  useEffect(() => {
    if (disabled) setVisible(false);
  }, [disabled]);
  function close(cancel: boolean) {
    if (!inline) {
      dialog.current?.close();
      setVisible(false);
      trigger.current?.focus();
    }
    if (cancel) props.onCancel?.();
  }
  const panel = (
    <WorkspacePanel
      {...props}
      current={current}
      cancel={() => close(true)}
      accepted={(path) => {
        if (value === undefined) setLocal(path);
        close(false);
      }}
    />
  );
  if (inline) return <div className={className}>{panel}</div>;
  const title = zh ? "选择工作目录" : "Choose workspace";
  return (
    <div className={["mwp-host", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={current ? title + " · " + current : title}
        title={current || title}
        disabled={disabled}
        onClick={() => setVisible(true)}
        className="mwp-trigger"
      >
        <Icon name="folder" />
        <span>{current ? basename(current) : title}</span>
        <Icon name="go" />
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="mwp-dialog"
        onCancel={(e) => {
          e.preventDefault();
          close(true);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(true);
        }}
      >
        {open && panel}
      </dialog>
    </div>
  );
}

type Page = "recent" | "browse" | "manual";
type PanelProps = WorkspaceBrowserProps & {
  current: string;
  cancel: () => void;
  accepted: (path: string) => void;
};
function WorkspacePanel({
  locale,
  current,
  recent = [],
  projects = [],
  loadProjects,
  browse,
  pickDirectory,
  allowNone = true,
  onChange,
  disabled,
  cancel,
  accepted,
  inline,
}: PanelProps) {
  const t = (en: string, zh: string) => (locale === "zh" ? zh : en);
  const [remote, setRemote] = useState<readonly string[]>([]);
  const [page, setPage] = useState<Page>("recent");
  const [query, search] = useState("");
  const [manual, setPath] = useState(current);
  const [dir, setDir] = useState<WorkspaceDirectory>();
  const [status, setStatus] = useState<"loading" | "saving" | "native" | "idle">("idle");
  const [problem, setProblem] = useState("");
  const [failedRead, setFailedRead] = useState(false);
  const attempted = useRef<string | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const busy = status === "saving" || status === "native";
  const blocked = disabled || busy;
  const options = useMemo(
    () => workspaceOptions(current, recent, [...projects, ...remote], query),
    [current, recent, projects, remote, query],
  );
  const title = t("Choose workspace", "选择工作目录");
  useEffect(() => {
    if (!loadProjects || disabled) return;
    const controller = new AbortController();
    Promise.resolve()
      .then(() => loadProjects(controller.signal))
      .then(
        (paths) => {
          if (!controller.signal.aborted) setRemote(paths);
        },
        () => {
          if (!controller.signal.aborted) setRemote([]);
        },
      );
    return () => controller.abort();
  }, [loadProjects, disabled]);
  useEffect(() => {
    if (disabled) reset();
    return () => request.current?.abort();
  }, [disabled]);
  useEffect(() => {
    if (!inline && page !== "browse" && matchMedia("(pointer:fine)").matches) input.current?.focus();
  }, [page, inline]);
  function prepare(next: typeof status) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus(next);
    setFailedRead(false);
    setProblem("");
    return controller.signal;
  }
  function reset() {
    request.current?.abort();
    setStatus("idle");
    setFailedRead(false);
    setProblem("");
    setPage("recent");
    search("");
    setDir(undefined);
    setPath(current);
  }
  function dismiss() {
    reset();
    cancel();
  }
  function errorText(e: unknown) {
    return e instanceof Error && e.message ? e.message : t("Could not open workspace", "无法打开工作目录");
  }
  async function read(path?: string, fallback = false) {
    if (!browse || blocked) return;
    const signal = prepare("loading");
    setPage("browse");
    attempted.current = path;
    try {
      let result;
      try {
        result = await browse(path, signal);
      } catch (e) {
        if (!path || !fallback || signal.aborted || (e instanceof Error && e.name === "AbortError")) throw e;
        attempted.current = undefined;
        result = await browse(undefined, signal);
      }
      if (!signal.aborted) {
        setDir(result);
        setPath(result.current);
        panel.current?.querySelector(".mwp-list")?.scrollTo(0, 0);
      }
    } catch (e) {
      if (!signal.aborted && !(e instanceof Error && e.name === "AbortError")) {
        setProblem(errorText(e));
        setFailedRead(true);
      }
    } finally {
      if (!signal.aborted) setStatus("idle");
    }
  }
  function switchTo(next: Page) {
    if (blocked) return;
    if (next === "browse") {
      void read(dir?.current || current || undefined, !dir);
      return;
    }
    request.current?.abort();
    setStatus("idle");
    setFailedRead(false);
    setProblem("");
    setPage(next);
  }
  async function choose(path: string) {
    if (blocked) return;
    const signal = prepare("saving");
    try {
      const ok = await onChange?.(path, signal);
      if (signal.aborted) return;
      if (ok === false) {
        setProblem(t("Workspace was not changed", "未能切换工作目录"));
        return;
      }
      request.current = null;
      reset();
      setPath(path);
      accepted(path);
    } catch (e) {
      if (!signal.aborted && !(e instanceof Error && e.name === "AbortError")) setProblem(errorText(e));
    } finally {
      if (!signal.aborted) setStatus("idle");
    }
  }
  async function native() {
    if (!pickDirectory || blocked) return;
    const signal = prepare("native");
    try {
      const path = await pickDirectory(signal);
      if (signal.aborted) return;
      if (path === undefined) switchTo(browse ? "browse" : "manual");
      else if (path?.trim()) await choose(path.trim());
    } catch (e) {
      if (!signal.aborted && !(e instanceof Error && e.name === "AbortError")) setProblem(errorText(e));
    } finally {
      if (!signal.aborted) setStatus("idle");
    }
  }
  function confirm() {
    const path = manual.trim();
    if (!pathIsAbsolute(path)) {
      setProblem(t("Enter an absolute folder path", "请输入目录的绝对路径"));
      input.current?.focus();
      return;
    }
    void choose(path);
  }
  const pages: Page[] = browse ? ["recent", "browse", "manual"] : ["recent", "manual"];
  const labels = { recent: t("Recent", "最近"), browse: t("Browse", "浏览"), manual: t("Path", "输入路径") };
  return (
    <div
      className="mwp"
      ref={panel}
      role="group"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          dismiss();
          return;
        }
        const node = e.target as HTMLElement;
        if ((node !== input.current && !node.matches(".mwp-row")) || page === "manual") return;
        const rows = Array.from(panel.current!.querySelectorAll<HTMLButtonElement>(".mwp-row:enabled"));
        if (!rows.length) return;
        const i = rows.indexOf(node as HTMLButtonElement);
        if (e.key === "Enter" && i < 0) {
          e.preventDefault();
          rows[0].click();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (i === 0 && e.key === "ArrowUp" && input.current) input.current.focus();
          else
            rows[
              i === -1
                ? e.key === "ArrowUp"
                  ? rows.length - 1
                  : 0
                : (i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length
            ].focus();
        }
      }}
    >
      <div className="mwp-head">
        <span className="mwp-title">{title}</span>
        <button type="button" className="mwp-close" aria-label={t("Cancel", "取消")} onClick={dismiss}>
          <Icon name="close" />
        </button>
      </div>
      <div className="mwp-tabs">
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            disabled={blocked}
            aria-pressed={page === p}
            onClick={() => switchTo(p)}
          >
            {labels[p]}
          </button>
        ))}
      </div>
      <div className="mwp-content" key={page} aria-busy={status !== "idle"}>
        {page === "recent" ? (
          <>
            <label className="mwp-field">
              <Icon name="find" />
              <input
                type="search"
                autoFocus={false}
                aria-label={t("Search projects", "搜索项目")}
                placeholder={t("Search projects", "搜索项目")}
                ref={input}
                value={query}
                disabled={blocked}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <div className="mwp-list">
              {options.map(({ path, name, hint }) => {
                const checked = keyFor(current) === keyFor(path);
                return (
                  <button
                    type="button"
                    className="mwp-row"
                    key={path}
                    disabled={blocked}
                    aria-current={checked ? "true" : undefined}
                    title={path}
                    onClick={() => choose(path)}
                  >
                    <Icon name="folder" />
                    <span className="mwp-name" dir="auto">
                      {name}
                    </span>
                    {hint && (
                      <span className="mwp-hint" dir="auto">
                        {hint}
                      </span>
                    )}
                    {checked && <Icon name="check" />}
                  </button>
                );
              })}
              {!options.length && (
                <p role="status">
                  {query
                    ? t("No matching projects", "没有匹配的项目")
                    : t("No recent projects", "暂无最近项目")}
                </p>
              )}
            </div>
          </>
        ) : page === "browse" ? (
          <>
            <div className="mwp-path">
              <button
                type="button"
                aria-label={t("Go up", "返回上级")}
                disabled={blocked || !dir?.parent || status === "loading"}
                onClick={() => read(dir?.parent ?? undefined)}
              >
                <Icon name="up" />
              </button>
              <span title={dir?.current} dir="ltr">
                {dir?.current || t("Home", "主目录")}
              </span>
            </div>
            <div className="mwp-list">
              {status === "loading" ? (
                <p role="status">{t("Reading directory…", "正在读取目录…")}</p>
              ) : (
                dir && (
                  <>
                    {dir.directories.map((entry) => (
                      <div key={entry.path} className="mwp-entry">
                        <button
                          type="button"
                          className="mwp-row"
                          title={entry.path}
                          disabled={blocked || entry.disabled}
                          onClick={() => read(entry.path)}
                        >
                          <Icon name="folder" />
                          <span className="mwp-name" dir="auto">
                            {entry.name}
                          </span>
                          <Icon name="go" />
                        </button>
                        <button
                          type="button"
                          className="mwp-pick"
                          disabled={blocked || entry.disabled}
                          aria-label={t("Select ", "选定目录 ") + entry.path}
                          onClick={() => choose(entry.path)}
                        >
                          {t("Select", "选定")}
                        </button>
                      </div>
                    ))}
                    {!dir.directories.length && (
                      <p role="status">
                        {t("Empty folder. You can select it below.", "没有子目录，可直接选择当前目录")}
                      </p>
                    )}
                  </>
                )
              )}
            </div>
          </>
        ) : (
          <label className="mwp-manual">
            {t("Absolute folder path", "目录绝对路径")}
            <span className="mwp-field">
              <Icon name="folder" />
              <input
                dir="ltr"
                value={manual}
                disabled={blocked}
                ref={input}
                placeholder="/Users/me/project"
                onChange={(e) => {
                  setPath(e.target.value);
                  setProblem("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    confirm();
                  }
                }}
              />
            </span>
          </label>
        )}
      </div>
      {problem && (
        <div className="mwp-problem" role="alert">
          <span>{problem}</span>
          {failedRead && (
            <button type="button" onClick={() => read(attempted.current)}>
              {t("Retry", "重试")}
            </button>
          )}
        </div>
      )}
      <div className="mwp-actions">
        {allowNone && (
          <button type="button" disabled={blocked} onClick={() => choose("")}>
            {t("No workspace", "无工作区")}
          </button>
        )}
        {busy ? (
          <span role="status">
            {status === "native" ? t("Waiting…", "等待选择…") : t("Switching…", "正在切换…")}
          </span>
        ) : page === "recent" ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => (pickDirectory ? native() : switchTo(browse ? "browse" : "manual"))}
          >
            <Icon name="add" />
            {t("Choose folder", "选择新目录")}
          </button>
        ) : (
          <button
            className="mwp-primary"
            type="button"
            disabled={disabled || (page === "browse" && (status === "loading" || !dir || failedRead))}
            onClick={() => (page === "manual" ? confirm() : dir && choose(dir.current))}
          >
            {page === "manual" ? t("Confirm", "确定") : t("Select this folder", "选择当前目录")}
          </button>
        )}
      </div>
    </div>
  );
}

const css = `.mwp-tree {display:grid;grid-template-columns:minmax(0,360px);place-content:center;width:100%}
.mwp-tree,.mwp-tree *,.mwp,.mwp *{box-sizing:border-box}
.mwp-card,.mwp{
 --wp-bg:#fff;--wp-title:#000;--wp-text:rgba(0,0,0,.88);--wp-muted:rgba(0,0,0,.45);--wp-line:rgba(0,0,0,.06);--wp-hover:rgba(0,0,0,.03);--wp-fill:rgba(0,0,0,.06);--wp-focus:rgba(0,96,226,.7);
 --wp-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 font:400 13px/1.42854 Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;
 min-width:0;border-radius:10px;background:var(--wp-bg);box-shadow:var(--wp-shadow)
}
:where(.dark,[data-theme=dark]) :is(.mwp-card,.mwp){
 --wp-bg:rgb(28,28,30);--wp-title:rgba(255,255,255,.92);--wp-text:rgba(255,255,255,.9);--wp-muted:rgba(255,255,255,.46);--wp-line:rgba(255,255,255,.08);--wp-hover:rgba(255,255,255,.04);--wp-fill:rgba(255,255,255,.08);--wp-focus:rgba(77,141,255,.8);
 --wp-shadow:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4)
}
.mwp-card{display:grid;grid-template-rows:auto 300px auto;overflow:hidden}
.mwp-head{display:flex;align-items:baseline;gap:8px;min-width:0;height:44px;padding:12px 14px 0}
.mwp-title{flex:0 0 auto;font-size:13px;font-weight:500;line-height:20px;color:var(--wp-title)}
.mwp-sub{flex:1 1 auto;min-width:0;font-size:12px;line-height:16px}
.mwp-scroll{overscroll-behavior:contain;scrollbar-width:thin;min-height:0;padding:2px 6px 6px;overflow-y:auto}
.mwp-sub,.mwp-foot{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:var(--wp-muted)}
.mwp-foot{border-top:.5px solid var(--wp-line);height:36px;padding:0 14px;font-size:12px;line-height:35.5px}

.mwp{width:100%;max-width:360px;margin:auto;color:var(--wp-text);line-height:20px;overflow:hidden;--wp-secondary:color-mix(in srgb,var(--wp-text) 73%,transparent);--wp-ease:cubic-bezier(.25,.9,.3,1)}
.mwp-host{display:inline-flex;min-width:0;max-width:100%}
.mwp-dialog{padding:0;border:0;background:transparent;border-radius:10px;width:min(360px,calc(100vw - 28px));max-height:calc(100dvh - 32px);overflow:auto;box-shadow:0 12px 42px -8px #0003;margin:auto}
.mwp-dialog::backdrop{background:#0003}
.mwp-dialog[open],.mwp-content{animation:mwp-enter 180ms cubic-bezier(.25,.9,.3,1) both}
@keyframes mwp-enter{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}
.mwp button,.mwp-trigger{margin:0;border:0;padding:0 7px;display:inline-flex;align-items:center;gap:6px;min-width:0;min-height:28px;background:none;font:inherit;color:inherit;cursor:pointer;border-radius:6px;transition:background-color 90ms ease,color 90ms ease;user-select:none}
.mwp-trigger{font:500 13px/20px Inter,system-ui,sans-serif;max-width:100%;background:color-mix(in srgb,currentColor 5%,transparent)}
.mwp-trigger:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
.mwp-trigger>svg{transform:rotate(90deg)}
.mwp-trigger span,.mwp-path span,.mwp-name,.mwp-hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mwp-icon{display:grid;width:16px;height:16px;place-items:center;flex:none}
.mwp .mwp-icon{color:var(--wp-muted)}
.mwp button:disabled,.mwp-trigger:disabled{opacity:.4;cursor:not-allowed}
.mwp button:focus-visible,.mwp-trigger:focus-visible,.mwp-field:focus-within{outline:2px solid var(--wp-focus,#2879dd);outline-offset:-2px}
.mwp button:hover:enabled{background:var(--wp-hover)}
.mwp button:is(:focus-visible,:hover) .mwp-icon,.mwp-row[aria-current] .mwp-icon{color:var(--wp-text)}
.mwp .mwp-head{padding:0 8px 0 14px;align-items:center;justify-content:space-between}
.mwp .mwp-close{padding:6px}
.mwp-tabs,.mwp-actions,.mwp-entry,.mwp-path,.mwp-field{display:flex;align-items:center;min-width:0}
.mwp-tabs{padding:0 8px;gap:2px;font-size:12px}
.mwp-tabs button{color:var(--wp-secondary);padding-inline:9px}
.mwp-tabs button[aria-pressed=true],.mwp-tabs button[aria-pressed=true]:hover,.mwp .mwp-row[aria-current],.mwp .mwp-row[aria-current]:hover{background:var(--wp-fill);color:var(--wp-title)}
.mwp-content{padding:10px 6px 6px;min-height:194px}
.mwp-field,.mwp-path{margin:0 4px 8px;height:32px;gap:6px;border-radius:6px}
.mwp-path{font-size:12px;color:var(--wp-secondary)}
.mwp-field{background:var(--wp-hover);box-shadow:inset 0 0 0 1px var(--wp-line);padding:0 8px}
.mwp-field input{font:inherit;background:transparent;padding:0;border:0;outline:0;width:100%;min-width:0;color:var(--wp-text)}
.mwp-field input::placeholder{color:var(--wp-secondary)}
.mwp-list{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;max-height:clamp(112px,30dvh,224px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.mwp button.mwp-row{display:flex;width:100%;text-align:start;gap:8px;padding-inline:8px}
.mwp-name{flex:1}
.mwp-hint,.mwp .mwp-pick,.mwp-list p,.mwp-manual{font-size:12px;color:var(--wp-secondary)}
.mwp-hint{max-width:45%}
.mwp-entry .mwp-row{flex:1}
.mwp-entry .mwp-pick{margin-left:2px}
.mwp-list p{margin:24px 8px;text-align:center}
.mwp-manual{display:grid;gap:6px;padding:6px 5px}
.mwp-manual .mwp-field{margin:0;font-size:13px}
.mwp-problem{display:flex;align-items:center;justify-content:space-between;gap:6px;overflow-wrap:anywhere;padding:6px 14px;font-size:12px;color:#ba342e}
.mwp-problem button{flex:none}
:where(.dark,[data-theme=dark]) .mwp-problem{color:#ff9791}
.mwp-actions{border-top:.5px solid var(--wp-line);padding:6px 8px;gap:4px;flex-wrap:wrap;color:var(--wp-secondary);font-size:12px}
.mwp-actions>:last-child{margin-inline-start:auto;color:var(--wp-title);font-weight:500}
.mwp-actions button.mwp-primary{color:var(--wp-bg);background:var(--wp-title);padding-inline:10px}
.mwp-actions button.mwp-primary:hover:enabled{background:var(--wp-text)}
.mwp-actions button.mwp-primary:focus-visible{outline-color:var(--wp-bg);outline-offset:-3px}
.mwp-tree:not([data-agent-tones=reference] *) :is(.mwp-sub,.mwp-foot,.mwp-node__meta,.mwp-node__empty){color:color-mix(in srgb,var(--wp-text) 73%,transparent)}
@media(pointer:coarse){.mwp button,.mwp-trigger{min-height:36px}.mwp-field{height:36px}.mwp-field input{font-size:16px}}
@media(prefers-reduced-motion:reduce){.mwp-dialog[open],.mwp-content{animation:none}.mwp button,.mwp-trigger{transition:none}}

`;
