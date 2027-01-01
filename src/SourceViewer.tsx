import { useEffect, useRef, useState } from "react";
import { IconCheck, IconCopy, IconX } from "./components/icons";
import { CodeBlock } from "./components/CodeBlock";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";

type SourceFile = { path: string; content: string };
const sources = new Map<SectionId, Promise<SourceFile[]>>();

function loadSource(id: SectionId) {
  const cached = sources.get(id);
  if (cached) return cached;
  const pending = fetch(`./r/${id}.json`)
    .then(async response => {
      if (!response.ok) throw new Error(response.statusText);
      const item = await response.json();
      if (item.name !== id || !item.files?.length) throw new Error("Missing component");
      return item.files as SourceFile[];
    })
    .catch(error => {
      sources.delete(id);
      throw error;
    });
  sources.set(id, pending);
  return pending;
}

export function CopySource({ id, label, failed }: { id: SectionId; label: string; failed: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error">("idle");
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    if (state === "busy") return;
    clearTimeout(timer.current);
    setState("busy");
    try {
      const [file] = await loadSource(id);
      await navigator.clipboard.writeText(file.content);
      setState("ok");
    } catch {
      setState("error");
    }
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  }
  return <div className="lib-copy">
    <button type="button" aria-label={label} title={label} aria-busy={state === "busy"} onClick={copy}>
      {state === "ok" ? <IconCheck /> : state === "error" ? <IconX /> : <IconCopy />}
    </button>
    <span role="status">{state === "ok" ? t.sectionUi.copied : state === "error" ? failed : ""}</span>
  </div>;
}

export function SourceViewer({ id, ui }: {
  id: SectionId;
  ui: { files: string; error: string; loading: string; retry: string };
}) {
  const { t } = useI18n();
  const [files, setFiles] = useState<SourceFile[]>();
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadSource(id).then(
      data => { if (active) setFiles(data); },
      () => { if (active) setFiles([]); },
    );
    return () => { active = false; };
  }, [id, attempt]);
  if (!files) return <p role="status">{ui.loading}</p>;
  if (!files.length) return <p role="alert">{ui.error} <button type="button" className="ghost-btn"
    onClick={() => { setFiles(undefined); setAttempt(n => n + 1); }}>{ui.retry}</button></p>;
  const current = files[index];
  return <div className="source-viewer">
    <div role="group" aria-label={ui.files} className="lib-switch">
      {files.map(({ path }, i) => <button type="button" key={path}
        aria-pressed={index === i} onClick={() => setIndex(i)}>{path.split("/").pop()}</button>)}
    </div>
    <CodeBlock key={current.path} code={current.content} filename={current.path.split("/").pop()}
      language={current.path.split(".").pop()} maxHeight="65vh" labels={t.componentLabels.codeBlock} />
  </div>;
}
