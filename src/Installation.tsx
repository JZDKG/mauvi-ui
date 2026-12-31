import { useEffect, useRef, useState } from "react";
import { homepage, items } from "../registry.json";
import { useI18n } from "./i18n";
import type { SectionId } from "./i18n/messages";

export const sourceUrl = "https://github.com/JZDKG/mauvi-ui/blob/main/src/components/";
export const registry = new Map(items.map((item) => [item.name, item]));

export function Installation({ id, onClose }: { id: SectionId; onClose: () => void }) {
  const { t } = useI18n();
  const ui = t.sectionUi;
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "failed">("idle");
  const item = registry.get(id)!;
  const command = `npx shadcn@latest add ${homepage}r/${item.name}.json`;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  async function copyCommand() {
    if (status === "pending") return;
    setStatus("pending");
    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <dialog
      ref={dialog}
      className="installation"
      aria-labelledby={id + "-install-title"}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="installation-body">
        <div className="installation-head">
          <h3 id={id + "-install-title"}>{ui.installTitle(item.title)}</h3>
          <button type="button" className="ghost-btn" onClick={() => dialog.current?.close()}>
            {t.topbar.close}
          </button>
        </div>
        <p>{ui.installHint}</p>
        <code className="install-command">{command}</code>
        <div className="install-feedback">
          <button
            type="button"
            className="hero-cta primary"
            aria-disabled={status === "pending"}
            onClick={copyCommand}
          >
            {ui.copy}
          </button>
          <span role="status">
            {status === "copied" && ui.copied}
            {status === "failed" && ui.copyFailed}
          </span>
        </div>
        <p>{ui.manual}</p>
        <ul>
          {item.files.map(({ path }) => {
            const file = path.split("/").pop();
            return (
              <li key={path}>
                <a href={sourceUrl + file} target="_blank" rel="noreferrer">
                  {file}
                </a>
              </li>
            );
          })}
        </ul>
        {item.dependencies?.includes("motion") && <p>{ui.motion}</p>}
      </div>
    </dialog>
  );
}
