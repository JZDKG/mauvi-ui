import { useState, useLayoutEffect, useEffect, useId, useRef, type KeyboardEvent } from "react";
import { ComponentStyles } from "./shared";
import { ModelStyles } from "./effort-control.js";

export interface CatalogModel {
  id: string;
  name?: string;
  group?: string;
  reasoningEfforts?: readonly string[];
  disabled?: boolean;
}
export interface ModelCatalog {
  models: readonly CatalogModel[];
  defaultModel?: string;
}
export interface ModelCatalogPickerProps {
  model: string;
  defaultModel?: string;
  reasoningEffort: string;
  maxStepsInput: string;
  onModelChange: (id: string, effort: string) => void;
  onEffortChange: (value: string) => void;
  onMaxStepsChange: (value: string) => void;
  catalog?: ModelCatalog;
  loadCatalog?: (signal: AbortSignal) => Promise<ModelCatalog>;
  /** Change after connection settings are saved. */
  revision?: string | number;
  setupWaiting?: boolean;
  catalogReady?: boolean;
  disabled?: boolean;
  onSetup?: () => void;
  locale?: "en" | "zh";
  side?: "top" | "bottom";
  align?: "start" | "end";
}
const standard = ["low", "medium", "high", "xhigh"];
export function modelEfforts(model?: CatalogModel): readonly string[] {
  return model?.reasoningEfforts?.length ? model.reasoningEfforts : standard;
}
const names: Record<string, [string, string]> = {
  "": ["Default", "默认"],
  none: ["None", "无"],
  minimal: ["Minimal", "极低"],
  low: ["Low", "低"],
  medium: ["Medium", "中"],
  high: ["High", "高"],
  xhigh: ["Max", "Max"],
  max: ["Maximum", "最大"],
  ultra: ["Ultra", "极限"],
};
function modelLabel(m: CatalogModel) {
  return m.name?.trim() || m.id;
}
type View = "root" | "models" | "efforts";
export function ModelCatalogPicker({
  model,
  defaultModel,
  reasoningEffort,
  maxStepsInput,
  onModelChange,
  onEffortChange,
  onMaxStepsChange,
  catalog,
  loadCatalog,
  setupWaiting,
  catalogReady = true,
  disabled,
  onSetup,
  revision,
  locale = "en",
  side = "bottom",
  align = "start",
}: ModelCatalogPickerProps) {
  const zh = locale === "zh";
  const text = (en: string, cn: string) => (zh ? cn : en);
  const label = (id: string) => (Object.hasOwn(names, id) ? names[id][zh ? 1 : 0] : id);
  const [expanded, toggle] = useState(false),
    [view, setView] = useState<View>("root"),
    [search, filter] = useState(""),
    [index, move] = useState(0);
  const open = expanded && !disabled;
  const id = useId(),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null),
    previous = useRef<View>("models");
  const [cache, store] = useState<{ data?: ModelCatalog; failed?: boolean; revision?: string | number }>();
  const [retry, refresh] = useState(0);
  const enabled = catalogReady && !setupWaiting;
  const cached = cache?.revision === revision ? cache : undefined;
  const failed = !!cached?.failed && !catalog;
  const data = enabled ? (catalog ?? cached?.data) : undefined;
  const loading = !setupWaiting && (!catalogReady || (!data && !!loadCatalog && !failed));
  const fetcher = useRef(loadCatalog);
  useLayoutEffect(() => {
    fetcher.current = loadCatalog;
  }, [loadCatalog]);
  useEffect(() => {
    if (!enabled) store(undefined);
    if (!enabled || !loading || !open || !fetcher.current) return;
    const request = new AbortController(),
      { signal } = request;
    async function load() {
      try {
        const data = await fetcher.current!(signal);
        if (!signal.aborted) store({ data, revision });
      } catch {
        if (!signal.aborted) store({ failed: true, revision });
      }
    }
    void load();
    return () => request.abort();
  }, [enabled, loading, open, retry, revision]);
  const options = data?.models ?? [];
  const fallback = defaultModel?.trim() || data?.defaultModel || "";
  const resolved = model || fallback;
  const current = options.find((x) => x.id === resolved);
  const modelName = current ? modelLabel(current) : resolved || text("Default model", "默认模型");
  const efforts = modelEfforts(current);
  const effective = efforts.includes(reasoningEffort) ? reasoningEffort : "";
  const groups = new Map<string, CatalogModel[]>();
  const query = search.trim().toLowerCase();
  for (const row of options) {
    if (![row.id, row.name, row.group].some((s) => s?.toLowerCase().includes(query))) continue;
    const group = row.group?.trim() || text("Other models", "其他模型");
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(row);
  }
  const grouped = options.some((x) => !!x.group);
  const choices: CatalogModel[] =
    view === "models"
      ? [
          ...(!query && data ? [{ id: "", name: text("Use system default", "跟随系统默认") }] : []),
          ...Array.from(groups.values()).flat(),
        ]
      : Array.from(new Set(["", ...efforts, ...standard]), (v) => ({
          id: v,
          name: label(v),
          disabled: !!v && !efforts.includes(v),
        }));
  const selected = view === "models" ? model : effective;
  const cursor = choices[index] && !choices[index].disabled ? index : choices.findIndex((x) => !x.disabled);
  function close(focus = true) {
    toggle(false);
    filter("");
    setView("root");
    previous.current = "models";
    if (focus) trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  useEffect(() => {
    if (disabled) close(false);
  }, [disabled]);
  useLayoutEffect(() => {
    if (!open) return;
    const selector =
      view === "root"
        ? '[data-view="' + previous.current + '"]'
        : view === "models"
          ? "input"
          : "[role=listbox]";
    panel.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [open, view]);
  useLayoutEffect(() => {
    if (open && view !== "root" && cursor >= 0)
      document.getElementById(id + "-opt-" + cursor)?.scrollIntoView({ block: "nearest" });
  }, [open, view, cursor]);
  function enter(page: View) {
    previous.current = page;
    filter("");
    setView(page);
    move(
      Math.max(
        0,
        (page === "models"
          ? [{ id: "" }, ...Array.from(groups.values()).flat()]
          : [{ id: "" }, ...efforts.map((id) => ({ id }))]
        ).findIndex((x) => x.id === (page === "models" ? model : effective)),
      ),
    );
  }
  function pick(choice: CatalogModel) {
    if (choice.disabled || disabled) return;
    if (view === "models") {
      const target = options.find((x) => x.id === (choice.id || fallback));
      onModelChange(choice.id, modelEfforts(target).includes(effective) ? effective : "");
    } else onEffortChange(choice.id);
    close();
  }
  function keys(e: KeyboardEvent) {
    if (!open || e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (view === "root") close();
      else {
        filter("");
        setView("root");
      }
      return;
    }
    if (view === "root" || cursor < 0 || !(e.target as Element).matches("input,[role=listbox]")) return;
    if (e.key === "Enter" || (e.key === " " && view === "efforts")) {
      e.preventDefault();
      pick(choices[cursor]);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const step = ["ArrowDown", "Home"].includes(e.key) ? 1 : -1;
    let next = e.key === "Home" ? -1 : e.key === "End" ? choices.length : cursor;
    do {
      next = (next + step + choices.length) % choices.length;
    } while (choices[next].disabled);
    move(next);
  }
  const modelsLabel = text("Model", "模型"),
    effortsLabel = text("Reasoning effort", "推理等级");
  const activeId = cursor < 0 ? undefined : id + "-opt-" + cursor;
  const title = view === "models" ? modelsLabel : effortsLabel;
  function option(m: CatalogModel, i: number) {
    const desc = m.id === "" ? fallback : m.name && m.name !== m.id ? m.id : "";
    return (
      <div
        key={m.id}
        className="mmp__option"
        role="option"
        id={id + "-opt-" + i}
        aria-selected={selected === m.id}
        aria-disabled={m.disabled || undefined}
        data-active={cursor === i ? "" : undefined}
        onPointerMove={() => {
          if (!m.disabled) move(i);
        }}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => pick(m)}
      >
        {view === "models" && (
          <span className="mmp__glyph" aria-hidden>
            {modelLabel(m).slice(0, 1)}
          </span>
        )}
        <span className="mmp__text">
          <span className="mmp__title-name" title={modelLabel(m)}>
            {modelLabel(m)}
          </span>
          {view === "models" && desc && (
            <span className="mmp__desc" title={desc}>
              {desc}
            </span>
          )}
        </span>
        {selected === m.id && (
          <span aria-hidden className="mc-selected">
            ✓
          </span>
        )}
      </div>
    );
  }
  return (
    <>
      <ModelStyles />
      <ComponentStyles name="ModelCatalog" css={style} />
      <div
        className="mmp mc"
        ref={root}
        data-open={open ? "" : undefined}
        data-side={side}
        data-align={align}
        onKeyDown={keys}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(false);
        }}
      >
        <button
          type="button"
          ref={trigger}
          className="mmp__trigger"
          disabled={disabled}
          title={resolved || modelName}
          aria-haspopup="dialog"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => (open ? close() : toggle(true))}
        >
          <span className="mmp__title-name">{modelName}</span>
          {effective && <span>{label(effective)}</span>}
          {maxStepsInput && (
            <span>
              {maxStepsInput}
              {text(" steps", " 步")}
            </span>
          )}
          {down}
        </button>
        <div
          ref={panel}
          className="mmp__pop"
          role="dialog"
          aria-label={text("Run settings", "运行设置")}
          inert={!open}
          id={id}
        >
          {view === "root" ? (
            <div className="mmp__card">
              <button
                type="button"
                className="mmp__toggle"
                data-view="models"
                onClick={() => enter("models")}
              >
                {modelsLabel}
                <span className="mmp__title-name">{modelName}</span>
                {right}
              </button>
              <button
                type="button"
                className="mmp__toggle"
                data-view="efforts"
                onClick={() => enter("efforts")}
                disabled={loading || setupWaiting || failed}
              >
                {effortsLabel}
                <span>{label(effective)}</span>
                {right}
              </button>
              <label className="mmp__toggle">
                {text("Step limit", "步数上限")}
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={maxStepsInput}
                  placeholder={label("")}
                  onChange={(e) => onMaxStepsChange(e.currentTarget.value)}
                />
              </label>
            </div>
          ) : (
            <div className="mmp__card">
              <button
                type="button"
                className="mmp__toggle"
                aria-label={text("Back", "返回")}
                onClick={() => {
                  filter("");
                  setView("root");
                }}
              >
                {back}
                {title}
              </button>
              {view === "models" && (
                <input
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={id + "-list"}
                  aria-activedescendant={activeId}
                  value={search}
                  aria-label={text("Search models", "搜索模型")}
                  placeholder={text("Search models…", "搜索模型…")}
                  onChange={(e) => {
                    filter(e.target.value);
                    move(0);
                  }}
                />
              )}
              <div
                role="listbox"
                id={id + "-list"}
                tabIndex={view === "models" ? -1 : 0}
                aria-label={title}
                className="mmp__list"
                aria-activedescendant={activeId}
              >
                {view === "models" && grouped ? (
                  <>
                    {choices[0]?.id === "" && option(choices[0], 0)}
                    {Array.from(groups, ([group, items]) => (
                      <div key={group} role="group" aria-label={group}>
                        <div className="mmp__head">{group}</div>
                        {items.map((m) => option(m, choices.indexOf(m)))}
                      </div>
                    ))}
                  </>
                ) : (
                  choices.map(option)
                )}
              </div>
              {view === "models" && (
                <div role="status" className="mc-state">
                  {setupWaiting ? (
                    <>
                      {text("Connect a model first", "请先配置模型连接")}
                      {onSetup && (
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            onSetup();
                          }}
                        >
                          {text("Settings", "连接设置")}
                        </button>
                      )}
                    </>
                  ) : failed ? (
                    <button
                      type="button"
                      onClick={() => {
                        panel.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
                        store(undefined);
                        refresh((n) => n + 1);
                      }}
                    >
                      {text("Load failed. Retry", "加载失败，重试")}
                    </button>
                  ) : loading ? (
                    text("Loading…", "加载中…")
                  ) : !groups.size ? (
                    text("No matching models", "没有匹配的模型")
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
const right = (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
    <path
      d="m5 3 4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);
const down = <span style={{ transform: "rotate(90deg)" }}>{right}</span>;
const back = <span style={{ transform: "rotate(180deg)" }}>{right}</span>;
const style = `
.mc .mmp__pop{max-width:calc(100vw - 48px)}
.mc .mmp__toggle{height:38px;white-space:nowrap}
.mc .mmp__toggle[data-view]>span,.mc input[type=number]{margin-left:auto;color:var(--mmp-text)}
.mc input{font:inherit;color:var(--mmp-ink);border:0;outline-color:var(--mmp-accent);background:var(--mmp-wash);padding:6px 10px;border-radius:6px}
.mc input[type=number]{width:92px}
.mc input[role=combobox]{width:calc(100% - 12px);margin:2px 6px 6px}
.mc .mmp__option[data-active]{background:var(--mmp-fill)}
.mc .mmp__list{max-height:265px}
.mc .mc-selected,.mc-state button{color:var(--mmp-accent)}
.mc-state:not(:empty){padding:12px;font-size:12px;color:var(--mmp-text)}
.mc-state button{margin-inline-start:8px}
.mc .mmp__trigger>span:not(.mmp__title-name){flex:none}
`;
