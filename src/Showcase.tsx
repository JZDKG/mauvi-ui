import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { IconArrowUpRight } from "./components/icons";
import { CodeBlock } from "./components/CodeBlock";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";
import { Installation, registry, sourceUrl } from "./Installation";

export function ComponentDirectory({ ref }: { ref: Ref<{ open: () => void }> }) {
  const { t, locale } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<string>();
  const [query, setQuery] = useState("");
  const needle = query.toLowerCase().replace(/[\s-]/g, "");
  const groups = t.navGroups.map(({ items, ...group }) => ({
    ...group,
    items: items.filter(({ id, label }) =>
      [
        id,
        label,
        t.sections[id].subtitle,
        group.label,
        t.sections[id].desc,
        t.sections[id].keywords ?? "",
      ].some((text) => text.toLowerCase().replace(/[\s-]/g, "").includes(needle)),
    ),
  }));
  const first = groups.find((group) => group.items.length)?.items[0];
  const open = useCallback(() => {
    // Use the visible section even after scrolling away from a deep link.
    const anchor = window.innerHeight / 3;
    const current = Array.from(document.querySelectorAll("section.sec")).find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= anchor && rect.bottom > anchor;
    });
    setCurrent(current?.id);
    dialog.current?.showModal();
    input.current?.focus();
  }, []);
  useImperativeHandle(ref, () => ({ open }), [open]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        document.querySelector("dialog[open], [aria-modal=true]")
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest("input,textarea,select,[role=textbox]"))
      )
        return;
      event.preventDefault();
      open();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (dialog.current?.open && !query) {
      dialog.current.querySelector('[aria-current="location"]')?.scrollIntoView({ block: "nearest" });
    }
  }, [current, query]);
  const select = (id: SectionId) => {
    dialog.current?.close();
    const target = document.getElementById(id);
    if (location.hash !== "#" + id) location.hash = id;
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  };
  return (
    <>
      <button
        type="button"
        className="directory-trigger"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={t.topbar.search}
      >
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
        <span>{t.topbar.search}</span>
        <kbd>/</kbd>
      </button>
      <dialog
        ref={dialog}
        className="directory"
        aria-label={t.topbar.navAriaLabel}
        onClose={() => {
          setQuery("");
          setCurrent(undefined);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="directory-body">
          <div className="directory-head">
            <input
              ref={input}
              type="search"
              placeholder={t.topbar.search}
              aria-label={t.topbar.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === "Enter" && first) select(first.id);
                if (e.key === "ArrowDown") dialog.current?.querySelector("a")?.focus();
              }}
            />
            <button type="button" className="ghost-btn" onClick={() => dialog.current?.close()}>
              {t.topbar.close}
            </button>
          </div>
          <nav
            aria-label={t.topbar.navAriaLabel}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const links = Array.from(e.currentTarget.querySelectorAll("a"));
              const index = links.findIndex((link) => link === e.target) + (e.key === "ArrowDown" ? 1 : -1);
              (links[index] ?? input.current)?.focus();
            }}
          >
            {groups.map(
              (group) =>
                group.items.length > 0 && (
                  <div key={group.id}>
                    <h2>{group.label}</h2>
                    {group.items.map(({ id, label }) => (
                      <a
                        href={`#${id}`}
                        key={id}
                        aria-current={current === id ? "location" : undefined}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          select(id);
                        }}
                      >
                        {label}
                        <span>{locale === "zh" ? registry.get(id)?.title : t.sections[id].subtitle}</span>
                      </a>
                    ))}
                  </div>
                ),
            )}
            {!first && <p role="status">{t.topbar.noResults}</p>}
          </nav>
        </div>
      </dialog>
    </>
  );
}

class DemoBoundary extends Component<{ children: ReactNode; retry: string }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <button type="button" className="ghost-btn" onClick={() => this.setState({ failed: false })}>
        {this.props.retry}
      </button>
    ) : (
      this.props.children
    );
  }
}

export function Section({
  id,
  name,
  width,
  onReset,
  children,
}: {
  id: SectionId;
  name: string;
  width: number;
  onReset?: () => void;
  children: ReactNode;
}) {
  const { t, locale } = useI18n();
  const copy = t.sections[id];
  const ui = t.sectionUi;
  const [installing, setInstalling] = useState(false);
  const [docs, setDocs] = useState<"usage" | "props">("usage");
  const imports = id === "tool-call-card" ? "ToolCallCard, ToolCallGroup" : name;
  const usage = `import { ${imports} } from "@/components/mauvi-ui/${name}";\n\n${copy.code}`;
  const panel = useRef<HTMLDivElement>(null);
  // The command palette registers its global shortcut on mount.
  const [ready, setReady] = useState(
    () => id === "tool-call-card" || id === "command-menu" || location.hash === "#" + id,
  );
  useEffect(() => {
    if (ready || !panel.current) return;
    if (!("IntersectionObserver" in window)) {
      setReady(true);
      return;
    }
    // Preload below the viewport only. Mounting a previous demo above a deep
    // link can push the requested section away after the browser scrolls.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setReady(true);
      },
      { rootMargin: "0px 0px 450px" },
    );
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, [ready]);
  return (
    <section id={id} className="sec" tabIndex={-1} aria-labelledby={id + "-title"}>
      <div className="section-heading">
        <h2 id={id + "-title"}>{name}</h2>
        <span className="section-subtitle">{copy.subtitle}</span>
        <button
          type="button"
          className="install-trigger"
          aria-label={ui.installTitle(name)}
          aria-haspopup="dialog"
          onClick={() => setInstalling(true)}
        >
          {ui.install}
        </button>
        <a
          className="view-source"
          href={`${sourceUrl}${name}.tsx`}
          aria-label={`${ui.source} · ${name}`}
          target="_blank"
          rel="noreferrer"
        >
          {t.sectionUi.source} <IconArrowUpRight size={15} />
        </a>
      </div>
      {installing && <Installation id={id} onClose={() => setInstalling(false)} />}
      <p className="sec-desc">{copy.desc}</p>
      <div className="panel" ref={panel}>
        <div className="panel-inner" style={{ maxWidth: width }}>
          {ready && (
            <DemoBoundary key={locale} retry={t.sectionUi.resetDemo}>
              <Suspense fallback={<div className="demo-placeholder" aria-busy="true" />}>{children}</Suspense>
            </DemoBoundary>
          )}
        </div>
        {id === "tool-call-card" && <span className="demo-caption">{ui.demo}</span>}
        {onReset && ready && (
          <button type="button" className="reset-btn" onClick={onReset}>
            {t.sectionUi.resetDemo}
          </button>
        )}
      </div>
      <div className="doc-switch" role="group" aria-label={name}>
        {(["usage", "props"] as const).map((key) => (
          <button type="button" key={key} aria-pressed={docs === key} onClick={() => setDocs(key)}>
            {ui[key]}
          </button>
        ))}
      </div>
      <div className="sec-grid" data-doc={docs}>
        <div className="props-wrap">
          <table className="props" aria-label={name + " props"}>
            <thead>
              <tr>
                <th scope="col">{t.sectionUi.propCol}</th>
                <th scope="col">{t.sectionUi.typeCol}</th>
                <th scope="col">{t.sectionUi.descCol}</th>
              </tr>
            </thead>
            <tbody>
              {copy.props.map(([propName, propType, propDesc]) => (
                <tr key={propName}>
                  <td>
                    <code>{propName}</code>
                  </td>
                  <td>
                    <code>{propType}</code>
                  </td>
                  <td>{propDesc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {ready && (
          <div className="usage-wrap">
            <CodeBlock
              code={usage}
              filename={t.sectionUi.usageFilename(name)}
              language="tsx"
              showLineNumbers={false}
              labels={t.componentLabels.codeBlock}
            />
            <p>{ui.exampleHint}</p>
          </div>
        )}
      </div>
    </section>
  );
}
