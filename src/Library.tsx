import {
  createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type ReactNode,
} from "react";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";
import { registry } from "./Installation";
import { IconChevronDown, IconChevronRight, IconX } from "./components/icons";
import { CopySource } from "./SourceViewer";
import "./library.css";
import "../examples/chat-composer-reference.css";
import "../examples/agent-reference.css";

const messages = {
  en: {
    library: "Library", docs: "Documentation", saved: "Saved", all: "All components", save: "Save",
    remove: "Remove from saved", empty: "No saved components here.", clear: "Show all components",
    menu: "Toggle sidebar", preview: "Preview", code: "Code", style: "Style", clean: "Clean", classic: "Classic",
    filter: "Category", recent: "New", back: "Back to library", copy: "Copy source", retry: "Retry",
    loading: "Loading source…", error: "Could not load the source files.", failed: "Copy failed. Open Code to copy manually.",
    wide: "Desktop preview", narrow: "Mobile preview", files: "Source files",
  },
  zh: {
    library: "组件库", docs: "使用文档", saved: "我的收藏", all: "全部组件", save: "收藏",
    remove: "取消收藏", empty: "这里还没有收藏的组件。", clear: "查看全部组件",
    menu: "切换侧栏", preview: "预览", code: "代码", style: "风格", clean: "简洁", classic: "经典",
    filter: "分类", recent: "新增", back: "返回组件库", copy: "复制源码", retry: "重试",
    loading: "正在加载源码…", error: "无法加载源码文件。", failed: "复制失败，请打开代码手动复制。",
    wide: "桌面预览", narrow: "手机预览", files: "源码文件",
  },
};

const latest = new Set<SectionId>(["evidence-feedback", "rework-comparison", "artifact-card", "delivery-pdf-preview", "ticket-result-panel", "retry-task-form", "research-task-settings", "plan-changes", "plan-dock-tray", "plan-draft-editor", "plan-input-context", "plan-exploration", "thread-transcript", "empty-state", "notification-stack", "model-picker", "command-menu", "attachment-tray", "workspace-picker", "markdown-message", "table-block", "interrupted-panel", "session-grants", "approval-card", "question-wizard", "tool-call-card", "context-compaction", "reasoning-summary", "agent-steering", "agent-metro-map", "web-search-trail", "effort-slider"]);
const savedKey = "mauvi-ui-saved";
function readSaved(): SectionId[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(savedKey) || "[]");
    if (Array.isArray(list)) return [...new Set(list.filter(id => registry.has(id)))];
  } catch { /* Storage is optional in private browsing. */ }
  return [];
}

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const id = hash.slice("#components/".length);
  const selected = hash.startsWith("#components/") && registry.has(id) ? id as SectionId : undefined;
  return {
    docs: hash === "#docs" || hash === "#top" || registry.has(hash.slice(1)),
    selected,
  };
}

type LibraryState = {
  selected?: SectionId;
  visible: Set<SectionId>;
  saved: SectionId[];
  toggle: (id: SectionId) => void;
  classic: boolean;
  setClassic: (classic: boolean) => void;
  narrow: boolean;
  setNarrow: (narrow: boolean) => void;
  reset: () => void;
};
export const LibraryContext = createContext<LibraryState | null>(null);
export function useLibraryText() {
  return messages[useI18n().locale];
}

const paths = {
  bookmark: "M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z",
  library: "M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z",
  docs: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sidebar: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM9 4v16",
  desktop: "M4 4h16q2 0 2 2v10H2V6q0-2 2-2ZM12 16v4M8 20h8",
  mobile: "M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 18h2",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  eye: "M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  spark: "M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10Z",
};
export function Glyph({ name, filled }: { name: keyof typeof paths; filled?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}

export function PreviewSettings({ reference, onReference }: {
  reference?: boolean;
  onReference?: (enabled: boolean) => void;
}) {
  const ui = useLibraryText();
  const { classic, setClassic, narrow, setNarrow } = useContext(LibraryContext)!;
  return <>
    <div className="lib-switch">
      {[false, true].map(small => (
        <button key={String(small)} type="button" aria-pressed={small === narrow}
          title={small ? ui.narrow : ui.wide} aria-label={small ? ui.narrow : ui.wide}
          onClick={() => setNarrow(small)}>
          <Glyph name={small ? "mobile" : "desktop"} />
        </button>
      ))}
    </div>
    <label className="lib-select">
      <select aria-label={ui.style} value={reference ? "reference" : classic ? "classic" : "clean"} onChange={e => {
        onReference?.(e.target.value === "reference");
        setClassic(e.target.value === "classic");
      }}>
        <option value="clean">{ui.clean}</option>
        <option value="classic">{ui.classic}</option>
        {onReference && <option value="reference">Affect UI</option>}
      </select>
      <IconChevronDown size={14} />
    </label>
  </>;
}

export function SaveButton({ id, showText }: { id: SectionId; showText?: boolean }) {
  const { saved, toggle } = useContext(LibraryContext)!;
  const ui = useLibraryText();
  const active = saved.includes(id);
  const label = (active ? ui.remove : ui.save) + " " + registry.get(id)!.title;
  return <button className="lib-save" type="button" aria-pressed={active} aria-label={label}
    title={label} onClick={() => toggle(id)}>
    <Glyph name="bookmark" filled={active} />
    {showText && (active ? ui.saved : ui.save)}
  </button>;
}

export function Library({ selected, directory, actions, children }: {
  selected?: SectionId; directory: ReactNode; actions: ReactNode; children: ReactNode;
}) {
  const { t, locale } = useI18n();
  const ui = useLibraryText();
  const [saved, setSaved] = useState(readSaved);
  const [filter, setFilter] = useState("all");
  const [group, setGroup] = useState("");
  const [classic, setClassic] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [revision, setRevision] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const scroll = useRef(0);
  const ids = t.navGroups.flatMap(g => g.items.map(i => i.id));
  const category = t.navGroups.find(g => g.id === group);
  const visible = new Set((category?.items.map(i => i.id) ?? ids).filter(id =>
    filter === "saved" ? saved.includes(id) : filter === "new" ? latest.has(id) : true,
  ));
  const toggle = (id: SectionId) => {
    const next = saved.includes(id) ? saved.filter(i => i !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(savedKey, JSON.stringify(next)); } catch { /* Use in-memory bookmarks. */ }
  };
  useLayoutEffect(() => {
    const prevY = scroll.current;
    drawer.current?.close();
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, selected ? 0 : prevY);
    if (selected) {
      document.querySelector('.lib-sidebar [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
      return;
    }
    // The shorter detail view can already have clamped scrollY by the time the grid unmounts.
    const remember = () => { scroll.current = window.scrollY; };
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [selected]);

  function browse(next: string) {
    setFilter(next);
    setGroup("");
    scroll.current = 0;
    location.hash = "library";
    window.scrollTo(0, 0);
    drawer.current?.close();
  }
  const menu = <>
    <div className="lib-nav-links">
      <button type="button" aria-pressed={!selected && filter !== "saved"} onClick={() => browse("all")}>
        <Glyph name="library" />{ui.library}<span>{ids.length}</span>
      </button>
      <button type="button" aria-pressed={!selected && filter === "saved"} onClick={() => browse("saved")}>
        <Glyph name="bookmark" />{ui.saved}<span>{saved.length}</span>
      </button>
      <a href="#docs"><Glyph name="docs" />{ui.docs}</a>
    </div>
    <nav className="lib-nav" aria-label={t.topbar.navAriaLabel} onClick={event => {
      if ((event.target as Element).closest("a")) drawer.current?.close();
    }}>
      {t.navGroups.map(g => <details open key={g.id}>
        <summary><IconChevronRight size={13} />{g.label}<span>{g.items.length}</span></summary>
        {g.items.map(({ id, label }) => (
          <a key={id} href={"#components/" + id} aria-current={selected === id ? "page" : undefined}>
            {locale === "zh" ? label : registry.get(id)!.title}
            {saved.includes(id) && <Glyph name="bookmark" filled />}
          </a>
        ))}
      </details>)}
    </nav>
  </>;
  return (
    <LibraryContext.Provider value={{ selected, visible, saved, toggle, classic, setClassic, narrow, setNarrow, reset: () => setRevision(n => n + 1) }}>
      <div className="library" data-collapsed={collapsed} data-style={classic ? "classic" : "clean"}>
        <aside className="lib-sidebar">
          <div className="lib-brand">
            <a className="brand" href="#library"><span className="brand-mark">M</span>Mauvi UI</a>
            <button type="button" aria-label={ui.menu} onClick={() => setCollapsed(true)}><Glyph name="sidebar" /></button>
          </div>
          {menu}
        </aside>
        <dialog ref={drawer} className="lib-drawer" aria-label={ui.library}
          onClick={e => { if (e.target === e.currentTarget) drawer.current?.close(); }}>
          <div>
            <div className="lib-brand">Mauvi UI
              <button type="button" aria-label={t.topbar.close} onClick={() => drawer.current?.close()}><IconX /></button>
            </div>
            {menu}
          </div>
        </dialog>
        <div className="lib-sheet">
          <header className="lib-header">
            <button className="lib-expand" type="button" aria-label={ui.menu} onClick={() => {
              if (window.matchMedia("(max-width: 900px)").matches) drawer.current?.showModal();
              else setCollapsed(false);
            }}><Glyph name="sidebar" /></button>
            <a className="brand" href="#library">Mauvi UI</a>
            {directory}
            {actions}
          </header>
          <main ref={main} tabIndex={-1} className={selected ? "lib-detail" : "lib-catalog"}>
            {selected ? (
              <div className="lib-crumb">
                <a href="#library" aria-label={ui.back}>{ui.library}</a><IconChevronRight size={13} />
                {t.navGroups.find(g => g.items.some(i => i.id === selected))?.label}
                <IconChevronRight size={13} /><span>{registry.get(selected)!.title}</span>
              </div>
            ) : <>
              <h1>{filter === "saved" ? ui.saved : t.hero.title}</h1>
              <div className="lib-controls">
                <label className="lib-select">
                  <select aria-label={ui.filter} value={group} onChange={e => setGroup(e.target.value)}>
                    <option value="">{ui.all} · {ids.length}</option>
                    {t.navGroups.map(g => <option key={g.id} value={g.id}>{g.label} · {g.items.length}</option>)}
                  </select>
                  <IconChevronDown size={14} />
                </label>
                <button className="lib-new" type="button" aria-pressed={filter === "new"}
                  onClick={() => setFilter(filter === "new" ? "all" : "new")}>
                  <Glyph name="spark" />{ui.recent} {latest.size}
                </button>
                <button className="lib-saved-filter" type="button" aria-pressed={filter === "saved"}
                  onClick={() => setFilter(filter === "saved" ? "all" : "saved")}>
                  <Glyph name="bookmark" />{ui.saved} {saved.length}
                </button>
                <div className="lib-options"><PreviewSettings /></div>
              </div>
              {!visible.size && <div className="lib-empty">
                <p role="status">{filter === "saved" ? ui.empty : t.topbar.noResults}</p>
                <button type="button" className="ghost-btn" onClick={() => browse("all")}>{ui.clear}</button>
              </div>}
            </>}
            <div key={revision} className={selected ? "lib-single" : "lib-grid"}>{children}</div>
          </main>
        </div>
      </div>
    </LibraryContext.Provider>
  );
}

// Render the demos themselves. Off-screen thumbnails release timers, listeners and animation frames.
export function LibraryCard({ id, name, width, children }: {
  id: SectionId; name: string; width: number; children: ReactNode;
}) {
  const { t } = useI18n();
  const ui = useLibraryText();
  const { narrow } = useContext(LibraryContext)!;
  const [mounted, setMounted] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.IntersectionObserver) return setMounted(true);
    const observer = new IntersectionObserver(([entry]) => setMounted(entry.isIntersecting), { rootMargin: "280px" });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const box = frame.current!, demo = content.current!;
    const fit = () => {
      const scale = Math.min(1, (box.clientWidth - 28) / demo.offsetWidth, (box.clientHeight - 44) / Math.max(1, demo.offsetHeight));
      demo.style.transform = 'scale(' + scale + ')';
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(demo);
    return () => observer.disconnect();
  }, []);
  return (
    <article className="lib-card">
      <div className="lib-frame" ref={frame} inert aria-hidden="true">
        <div ref={content} className="lib-thumb" style={{ width: narrow ? Math.min(width, 340) : width }}>
          {mounted && children}
        </div>
      </div>
      <SaveButton id={id} />
      {latest.has(id) && <span className="lib-badge">{ui.recent}</span>}
      <div className="lib-card-info">
        <div>
          <h2><a href={"#components/" + id}>{name}</a></h2>
          <p title={t.sections[id].desc}>{t.sections[id].desc}</p>
        </div>
        <CopySource id={id} label={ui.copy + " " + name} failed={ui.failed} />
      </div>
    </article>
  );
}
