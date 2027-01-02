import {
  Component,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { IconArrowUpRight, IconRefresh } from "./components/icons";
import { CodeBlock } from "./components/CodeBlock";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";
import { Installation, registry, sourceUrl } from "./Installation";

import { Glyph, LibraryCard, LibraryContext, PreviewSettings, SaveButton, useLibraryText } from "./Library";
import { CopySource, SourceViewer } from "./SourceViewer";

export function ComponentDirectory({ ref, library }: { ref: Ref<{ open: () => void }>; library?: boolean }) {
  const { t, locale } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState<string>();
  const [query, setQuery] = useState("");
  const needle = query.toLowerCase().replace(/[\s-]/g, "");
  const groups = t.navGroups.map(({ items, ...group }) => ({
    ...group,
    items: items.filter(({ id, label }) =>
      [id, label, t.sections[id].subtitle, group.label, t.sections[id].desc, t.sections[id].keywords ?? ""].some(
        (text) => text.toLowerCase().replace(/[\s-]/g, "").includes(needle),
      ),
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
        !(
          (event.key === "/" && !event.ctrlKey && !event.metaKey) ||
          (library &&
            location.hash !== "#components/command-menu" &&
            event.key.toLowerCase() === "k" &&
            (event.ctrlKey || event.metaKey))
        ) ||
        event.defaultPrevented ||
        event.isComposing ||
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
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, library]);
  useEffect(() => {
    if (dialog.current?.open && !query) {
      dialog.current.querySelector('[aria-current="location"]')?.scrollIntoView({ block: "nearest" });
    }
  }, [current, query]);
  const href = (id: SectionId) => (library ? "#components/" + id : "#" + id);
  const select = (id: SectionId) => {
    dialog.current?.close();
    if (library) {
      if (location.hash === href(id)) window.scrollTo(0, 0);
      else location.hash = href(id);
      return;
    }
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
                        href={href(id)}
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

export function Section(props: SectionProps) {
  const library = useContext(LibraryContext);
  const { id, name, width, children } = props;
  const { locale, t } = useI18n();
  if (!library) return <Documentation {...props} />;
  if (library.selected) return library.selected === id ? <Documentation {...props} /> : null;
  if (!library.visible.has(id)) return null;
  return (
    <LibraryCard id={id} name={name} width={width}>
      <DemoBoundary key={locale} retry={t.sectionUi.resetDemo}>
        <Suspense fallback={<div className="demo-placeholder" aria-busy="true" />}>{children}</Suspense>
      </DemoBoundary>
    </LibraryCard>
  );
}

type SectionProps = {
  id: SectionId;
  name: string;
  width: number;
  onReset?: () => void;
  children: ReactNode;
};

function Documentation({ id, name, width, onReset, children }: SectionProps) {
  const library = useContext(LibraryContext);
  const labels = useLibraryText();
  const [code, setCode] = useState(false);
  const [reference, setReference] = useState(!!library && (id === "agent-inbox" || id === "evidence-feedback" || id === "rework-comparison" || id === "artifact-card" || id === "delivery-pdf-preview" || id === "ticket-result-panel" || id === "retry-task-form" || id === "research-task-settings" || id === "plan-changes" || id === "plan-dock-tray" || id === "agent-plan" || id === "plan-workbench" || id === "plan-draft-editor" || id === "plan-input-context" || id === "plan-exploration" || id === "thread-transcript" || id === "empty-state" || id === "notification-stack" || id === "model-picker" || id === "effort-slider" || id === "command-menu" || id === "attachment-tray" || id === "workspace-picker" || id === "markdown-message" || id === "table-block" || id === "autonomy-dial" || id === "interrupted-panel" || id === "session-grants" || id === "approval-card" || id === "question-wizard" || id === "tool-call-card" || id === "agent-steering" || id === "reasoning-summary" || id === "context-compaction"));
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
    () => !!library || id === "tool-call-card" || id === "command-menu" || location.hash === "#" + id,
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
        {library && <SaveButton id={id} showText />}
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
      {library && (
        <div className="lib-tools">
          <div className="lib-switch">
            <button type="button" aria-pressed={!code} onClick={() => setCode(false)}>
              <Glyph name="eye" />
              {labels.preview}
            </button>
            <button type="button" aria-pressed={code} onClick={() => setCode(true)}>
              <Glyph name="code" />
              {labels.code}
            </button>
          </div>
          {!code && (
            <div className="lib-options">
              <PreviewSettings
                reference={reference}
                onReference={
                  ["agent-inbox", "evidence-feedback", "rework-comparison", "artifact-card", "delivery-pdf-preview", "ticket-result-panel", "retry-task-form", "research-task-settings", "plan-changes", "plan-dock-tray", "agent-plan", "plan-workbench", "plan-draft-editor", "plan-input-context", "plan-exploration", "thread-transcript", "empty-state", "notification-stack", "model-picker", "effort-slider", "command-menu", "attachment-tray", "workspace-picker", "markdown-message", "table-block", "autonomy-dial", "chat-composer", "interrupted-panel", "session-grants", "approval-card", "question-wizard", "tool-call-card", "context-compaction", "reasoning-summary", "agent-steering", "agent-queue", "agent-tree", "agent-metro-map", "trace-waterfall"].includes(id)
                    ? setReference
                    : undefined
                }
              />
              <button
                type="button"
                className="lib-reset"
                title={ui.resetDemo}
                aria-label={ui.resetDemo}
                onClick={library.reset}
              >
                <IconRefresh />
              </button>
              <CopySource id={id} label={labels.copy + " " + name} failed={labels.failed} />
            </div>
          )}
        </div>
      )}
      {code && <SourceViewer id={id} ui={labels} />}
      <div
        className="panel"
        ref={panel}
        hidden={code}
        data-composer-frame={library && id === "chat-composer" ? "" : undefined}
        data-agent-tones={reference ? "reference" : undefined}
      >
        <div className="panel-inner" style={{ maxWidth: library?.narrow ? Math.min(width, 340) : width }}>
          {ready && (
            <DemoBoundary key={locale} retry={t.sectionUi.resetDemo}>
              <Suspense fallback={<div className="demo-placeholder" aria-busy="true" />}>{children}</Suspense>
            </DemoBoundary>
          )}
        </div>
        {!library && id === "tool-call-card" && <span className="demo-caption">{ui.demo}</span>}
        {!library && onReset && ready && (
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
