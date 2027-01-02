// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconArcSpinner, IconCheck, IconChevronDown, IconSearch, IconX } from "./icons";

export type SettingType = "switch" | "select" | "slider" | "text";
export type SettingValue = boolean | string | number;
export type DangerAction = "clear" | "delete";

export interface SettingItem {
  id: string;
  label: string;
  desc?: string;
  type: SettingType;
  value: SettingValue;
  /** select 的选项 */
  options?: string[];
  /** slider 范围与步进 */
  min?: number;
  max?: number;
  step?: number;
  /** slider 数值后缀 */
  unit?: string;
}

export interface SettingGroup { title: string; items: SettingItem[] }

export interface SettingsPanelLabels {
  title?: string;
  saving?: string;
  saved?: string;
  saveFailed?: string;
  pending?: string;
  dangerFailed?: string;
  searchPlaceholder?: string;
  searchAria?: string;
  clearSearchAria?: string;
  noResultTitle?: string;
  noResultDesc?: (query: string) => string;
  clearSearchBtn?: string;
  dangerZoneTitle?: string;
  executedPrefix?: (label: string) => string;
  dangerClearLabel?: string;
  dangerClearDesc?: string;
  dangerClearConfirm?: string;
  dangerDeleteLabel?: string;
  dangerDeleteDesc?: string;
  dangerDeleteConfirm?: string;
  confirmModalTitle?: (actionLabel: string) => string;
  confirmModalDesc?: (actionDesc: string) => string;
  cancel?: string;
}

export interface SettingsPanelProps {
  groups?: SettingGroup[];
  /** 返回 true 或成功的 Promise 确认保存，false 或抛错表示失败；无回执时仅更新本地值。 */
  onChange?: (id: string, value: SettingValue) => unknown;
  /** 仅提供此回调时显示危险区。确认方式同 onChange。 */
  onDanger?: (action: DangerAction) => unknown;
  labels?: SettingsPanelLabels;
}

const DEFAULT_LABELS: Required<SettingsPanelLabels> = {
  title: "Settings",
  saving: "Saving…",
  saved: "Saved",
  saveFailed: "Save failed",
  pending: "Working…",
  dangerFailed: "Action failed",
  searchPlaceholder: "Search settings…",
  searchAria: "Search settings",
  clearSearchAria: "Clear search",
  noResultTitle: "No matching settings",
  noResultDesc: (query) => `No setting matches "${query}". Try another keyword.`,
  clearSearchBtn: "Clear search",
  dangerZoneTitle: "Danger Zone",
  executedPrefix: (label) => `Completed: ${label}`,
  dangerClearLabel: "Clear data",
  dangerClearDesc: "Remove all run history and caches while keeping workspace settings.",
  dangerClearConfirm: "Confirm clear",
  dangerDeleteLabel: "Delete workspace",
  dangerDeleteDesc: "Permanently delete this workspace and all associated data.",
  dangerDeleteConfirm: "Confirm delete",
  confirmModalTitle: (actionLabel) => `${actionLabel}?`,
  confirmModalDesc: (actionDesc) => `${actionDesc} This action cannot be undone.`,
  cancel: "Cancel",
};

const DEFAULT_GROUPS: SettingGroup[] = [
  {
    title: "General",
    items: [
      { id: "workspace-name", label: "Workspace name", desc: "Shown in the Mauvi sidebar and notifications", type: "text", value: "Mauvi Core" },
      { id: "language", label: "Interface language", type: "select", value: "English", options: ["English", "简体中文", "日本語"] },
      { id: "launch-at-login", label: "Launch at login", desc: "Start Mauvi daemon in the background on sign-in", type: "switch", value: true },
    ],
  },
  {
    title: "Models & Execution",
    items: [
      { id: "default-model", label: "Default model", desc: "Used when a task does not specify an override", type: "select", value: "Claude Sonnet", options: ["Claude Sonnet", "Codex", "Gemini Flash", "Local Model"] },
      { id: "concurrency", label: "Max concurrent workers", desc: "Upper bound on parallel agent executors", type: "slider", value: 3, min: 1, max: 8, step: 1, unit: "" },
      { id: "temperature", label: "Sampling temperature", desc: "Higher values increase variety; lower values stay deterministic", type: "slider", value: 0.7, min: 0, max: 1, step: 0.1 },
      { id: "auto-approve", label: "Auto-approve read-only commands", desc: "Skip prompts for safe inspection; writes still require approval", type: "switch", value: false },
    ],
  },
  {
    title: "Notifications",
    items: [
      { id: "task-done-notify", label: "Run completion alerts", type: "switch", value: true },
      { id: "daily-digest", label: "Daily digest", desc: "Email summary of completed runs and token spend", type: "select", value: "Daily at 08:00", options: ["Off", "Daily at 08:00", "Daily at 21:00"] },
    ],
  },
];

interface DangerSpec {
  action: DangerAction;
  label: string;
  desc: string;
  confirm: string;
}

const EASE_OUT = muiMotion.ease.out;
const SWITCH_SPRING = muiMotion.spring.snappy;

type Receipt = "confirmed" | "failed" | "unknown";

async function requestReceipt(run: () => unknown): Promise<Receipt> {
  try {
    const result = run();
    if (typeof (result as PromiseLike<unknown> | undefined)?.then === "function") {
      return (await result) === false ? "failed" : "confirmed";
    }
    return result === true ? "confirmed" : result === false ? "failed" : "unknown";
  } catch {
    return "failed";
  }
}

function decimalPlaces(value: number) {
  const [digits, exponent] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent ?? 0));
}

function flattenValues(groups: SettingGroup[]): Record<string, SettingValue> {
  return Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.id, i.value])));
}

export function SettingsPanel({ groups = DEFAULT_GROUPS, onChange, onDanger, labels }: SettingsPanelProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const dangerItems = useMemo<DangerSpec[]>(
    () => [
      { action: "clear", label: L.dangerClearLabel, desc: L.dangerClearDesc, confirm: L.dangerClearConfirm },
      { action: "delete", label: L.dangerDeleteLabel, desc: L.dangerDeleteDesc, confirm: L.dangerDeleteConfirm },
    ],
    [L],
  );
  const reduceMotion = useHydratedReducedMotion();
  const baseId = useId();
  const modalTitleId = `${baseId}-danger-title`;
  const modalDescId = `${baseId}-danger-desc`;

  const [values, setValues] = useState<Record<string, SettingValue>>(() => flattenValues(groups));
  const prevPropValuesRef = useRef<Record<string, SettingValue>>(values);
  const [query, setQuery] = useState("");
  const [saves, setSaves] = useState(() => new Map<string, Receipt | "saving">());
  const saveRequests = useRef(new Map<string, symbol>());
  const statuses = groups.flatMap((group) => group.items.map((item) => saves.get(item.id)));
  const saveState = statuses.includes("failed") ? "failed"
    : statuses.includes("saving") ? "saving" : statuses.includes("unknown") ? "idle"
    : statuses.includes("confirmed") ? "saved" : "idle";
  const [confirming, setConfirming] = useState<DangerSpec | null>(null);
  const [dangerState, setDangerState] = useState<"pending" | "failed" | DangerAction | null>(null);
  const armedAction = useRef<DangerAction | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const dangerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasConfirmingRef = useRef(false);
  const overlayPressedRef = useRef(false);

  useEffect(() => {
    if (saveState !== "saved") return;
    const timer = setTimeout(() => setSaves(new Map()), 1700);
    return () => clearTimeout(timer);
  }, [saves, saveState]);

  useEffect(() => {
    if (!dangerState || dangerState === "pending") return;
    const timer = setTimeout(() => setDangerState(null), 2800);
    return () => clearTimeout(timer);
  }, [dangerState]);

  // 同步外部 props 更新（仅同步发生变化的项，避免内联数组重渲染覆盖本地编辑）
  useEffect(() => {
    const nextPropValues = flattenValues(groups);
    const prevPropValues = prevPropValuesRef.current;
    const patch: Record<string, SettingValue> = Object.create(null);
    let changed = false;
    for (const [id, val] of Object.entries(nextPropValues)) {
      if (!Object.hasOwn(prevPropValues, id) || !Object.is(prevPropValues[id], val)) {
        patch[id] = val;
        changed = true;
      }
    }
    prevPropValuesRef.current = nextPropValues;
    if (changed) {
      setValues((cur) => ({ ...cur, ...patch }));
    }
  }, [groups]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) => i.label.toLowerCase().includes(q) || (i.desc ?? "").toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  const update = async (id: string, value: SettingValue) => {
    setValues((v) => ({ ...v, [id]: value }));
    const request = Symbol();
    saveRequests.current.set(id, request);
    setSaves((prev) => {
      const next = new Map(prev);
      for (const [key, state] of next) {
        if (state === "confirmed" || state === "unknown") next.delete(key);
      }
      return next.set(id, "saving");
    });
    const result = await requestReceipt(() => onChange?.(id, value));
    if (saveRequests.current.get(id) !== request) return;
    saveRequests.current.delete(id);
    setSaves((prev) => new Map(prev).set(id, result));
  };

  const closeConfirmation = () => {
    armedAction.current = null;
    setConfirming(null);
  };

  const runDanger = async () => {
    if (!onDanger || !confirming || armedAction.current !== confirming.action) return;
    closeConfirmation();
    setDangerState("pending");
    const result = await requestReceipt(() => onDanger(confirming.action));
    setDangerState(result === "confirmed" ? confirming.action : result === "failed" ? "failed" : null);
  };

  useEffect(() => {
    if (confirming) {
      wasConfirmingRef.current = true;
      const raf = requestAnimationFrame(() => {
        cancelBtnRef.current?.focus({ preventScroll: true });
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          closeConfirmation();
          return;
        }
        if (e.key === "Tab" && modalRef.current) {
          const focusables = modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          if (e.shiftKey && (active === first || !modalRef.current.contains(active))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (active === last || !modalRef.current.contains(active))) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      window.addEventListener("keydown", onKey);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
      };
    }
    if (wasConfirmingRef.current) {
      wasConfirmingRef.current = false;
      if (dangerTriggerRef.current?.isConnected) dangerTriggerRef.current.focus({ preventScroll: true });
    }
  }, [confirming]);

  const renderControl = (item: SettingItem, controlId: string, labelId: string, descId?: string) => {
    const value = Object.hasOwn(values, item.id) ? values[item.id] : item.value;
    switch (item.type) {
      case "switch": {
        const on = value === true;
        return (
          <button
            id={controlId}
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby={labelId}
            aria-describedby={descId}
            className={`mui-sp-switch${on ? " on" : ""}`}
            onClick={() => update(item.id, !on)}
          >
            <motion.span
              className="mui-sp-knob"
              animate={{ x: on ? 16 : 0 }}
              transition={reduceMotion ? { duration: 0 } : SWITCH_SPRING}
              aria-hidden
            />
          </button>
        );
      }
      case "select":
        return (
          <span className="mui-sp-select-wrap">
            <select
              id={controlId}
              className="mui-sp-select"
              aria-labelledby={labelId}
              aria-describedby={descId}
              value={String(value)}
              onChange={(e) => update(item.id, e.target.value)}
            >
              {(item.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <IconChevronDown size={14} className="mui-sp-select-icon" />
          </span>
        );
      case "slider": {
        const min = Number.isFinite(item.min) ? item.min! : 0;
        const max = Math.max(min, Number.isFinite(item.max) ? item.max! : 100);
        const safeStep = item.step && Number.isFinite(item.step) && item.step > 0 ? item.step : 1;
        const rawNum = typeof value === "number" ? value : Number(value);
        const safeNum = Math.min(max, Math.max(min, Number.isFinite(rawNum) ? rawNum : min));
        const decimals = Math.max(decimalPlaces(min), decimalPlaces(safeStep));
        const formatted = decimals <= 100 ? safeNum.toFixed(decimals) : String(safeNum);
        const progressPct = max > min ? ((safeNum - min) / (max - min)) * 100 : 0;
        return (
          <span className="mui-sp-slider-wrap">
            <input
              id={controlId}
              type="range"
              className="mui-sp-slider"
              aria-labelledby={labelId}
              aria-describedby={descId}
              aria-valuetext={`${formatted}${item.unit ?? ""}`}
              min={min}
              max={max}
              step={safeStep}
              value={safeNum}
              style={{ "--sp-progress": `${progressPct}%` } as CSSProperties}
              onChange={(e) => update(item.id, Number(e.target.value))}
            />
            <span className="mui-sp-slider-value">
              {formatted}{item.unit ?? ""}
            </span>
          </span>
        );
      }
      case "text":
        return (
          <input
            id={controlId}
            type="text"
            className="mui-sp-text"
            aria-labelledby={labelId}
            aria-describedby={descId}
            value={String(value)}
            onChange={(e) => update(item.id, e.target.value)}
          />
        );
    }
  };

  return (
    <motion.div
      className="mui-anim mui-sp"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
    >
      <ComponentStyles name="SettingsPanel" css={css} />
      <div className="mui-sp-head">
        <span className="mui-sp-title">{L.title}</span>
        <span className="mui-sp-save-slot" role="status" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {saveState === "saving" && (
              <motion.span
                key="saving"
                className="mui-sp-save saving"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: reduceMotion ? 0 : 0.14, ease: EASE_OUT }}
              >
                <IconArcSpinner size={13} className="mui-sp-spin" />
                {L.saving}
              </motion.span>
            )}
            {saveState === "saved" && (
              <motion.span
                key="saved"
                className="mui-sp-save saved"
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
              >
                <span className="mui-sp-save-check" aria-hidden><IconCheck size={11} /></span>
                {L.saved}
              </motion.span>
            )}
            {saveState === "failed" && <span key="failed" className="mui-sp-failed">{L.saveFailed}</span>}
          </AnimatePresence>
        </span>
      </div>

      <div className="mui-sp-search">
        <IconSearch size={15} className="mui-sp-search-icon" />
        <input
          type="search"
          placeholder={L.searchPlaceholder}
          aria-label={L.searchAria}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button type="button" className="mui-sp-search-clear" aria-label={L.clearSearchAria} onClick={() => setQuery("")}>
            <IconX size={13} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mui-sp-noresult">
          <div className="mui-sp-noresult-title">{L.noResultTitle}</div>
          <div className="mui-sp-noresult-desc">{L.noResultDesc(query.trim())}</div>
          <button type="button" className="mui-sp-btn" onClick={() => setQuery("")}>{L.clearSearchBtn}</button>
        </div>
      ) : (
        filtered.map((group) => (
          <section key={group.title} className="mui-sp-group">
            <h3 className="mui-sp-group-title">{group.title}</h3>
            {group.items.map((item) => {
              const controlId = `${baseId}-${item.id}`;
              const labelId = `${controlId}-label`;
              const descId = item.desc ? `${controlId}-desc` : undefined;
              return (
                <div key={item.id} className="mui-sp-row">
                  <div className="mui-sp-row-text">
                    <label id={labelId} htmlFor={controlId} className="mui-sp-row-label">
                      {item.label}
                    </label>
                    {item.desc && <div id={descId} className="mui-sp-row-desc">{item.desc}</div>}
                  </div>
                  <div className="mui-sp-row-control">
                    {renderControl(item, controlId, labelId, descId)}
                  </div>
                </div>
              );
            })}
          </section>
        ))
      )}

      {onDanger && <section className="mui-sp-danger">
        <h3 className="mui-sp-danger-title">{L.dangerZoneTitle}</h3>
        <AnimatePresence initial={false}>
          {dangerState && (
            <motion.div
              key={dangerState}
              className={dangerState === "failed" ? "mui-sp-failed" : dangerState === "pending" ? "mui-sp-save" : "mui-sp-executed"}
              role="status"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
            >
              {dangerState === "failed" ? L.dangerFailed : dangerState === "pending" ? L.pending : (
                <>
                  <span className="mui-sp-save-check" aria-hidden><IconCheck size={11} /></span>
                  {L.executedPrefix(dangerState === "delete" ? L.dangerDeleteLabel : L.dangerClearLabel)}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {dangerItems.map((d) => (
          <div key={d.action} className="mui-sp-row">
            <div className="mui-sp-row-text">
              <div className="mui-sp-row-label">{d.label}</div>
              <div className="mui-sp-row-desc">{d.desc}</div>
            </div>
            <button
              type="button"
              className={`mui-sp-danger-btn${d.action === "delete" ? " solid" : ""}`}
              disabled={dangerState === "pending"}
              onClick={(e) => {
                dangerTriggerRef.current = e.currentTarget;
                armedAction.current = d.action;
                setDangerState(null);
                setConfirming(d);
              }}
            >
              {d.label}
            </button>
          </div>
        ))}
      </section>}

      <AnimatePresence>
        {confirming && (
          <motion.div
            key="sp-overlay"
            className="mui-sp-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
            onMouseDown={(e) => {
              overlayPressedRef.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (overlayPressedRef.current && e.target === e.currentTarget) {
                closeConfirmation();
              }
              overlayPressedRef.current = false;
            }}
          >
            <motion.div
              ref={modalRef}
              className="mui-sp-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby={modalTitleId}
              aria-describedby={modalDescId}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <h2 id={modalTitleId} className="mui-sp-modal-title">{L.confirmModalTitle(confirming.label)}</h2>
              <p id={modalDescId} className="mui-sp-modal-desc">{L.confirmModalDesc(confirming.desc)}</p>
              <div className="mui-sp-modal-actions">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  className="mui-sp-btn"
                  onClick={closeConfirmation}
                >
                  {L.cancel}
                </button>
                <button type="button" className="mui-sp-danger-btn solid" onClick={runDanger}>
                  {confirming.confirm}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const css = `
.mui-sp{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text)}
:is(.dark,[data-theme="dark"]) .mui-sp{color-scheme:dark}
.mui-sp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:24px}
.mui-sp-title{font-size:15px;font-weight:var(--mui-weight-strong);color:var(--mui-text)}
.mui-sp-save-slot{display:inline-flex;align-items:center;min-height:20px}
.mui-sp-save{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--mui-muted)}
.mui-sp-save.saved{color:var(--mui-green-text);font-weight:var(--mui-weight-medium)}
.mui-sp-save-check{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text);flex:none}
.mui-sp-spin{animation:mui-sp-rot .8s linear infinite}
@keyframes mui-sp-rot{to{transform:rotate(360deg)}}
.mui-sp-search{position:relative;display:flex;align-items:center;margin-top:12px}
.mui-sp-search-icon{position:absolute;left:10px;color:var(--mui-muted);pointer-events:none}
.mui-sp-search input{width:100%;box-sizing:border-box;min-height:36px;padding:7px 34px 7px 32px;border:1px solid var(--mui-border);border-radius:9px;background:var(--mui-surface);font:13px var(--mui-font);color:var(--mui-text);transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-search input:focus{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-sp-search input:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-sp-search input::placeholder{color:var(--mui-faint)}
.mui-sp-search input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}
.mui-sp-search-clear{position:absolute;right:5px;display:inline-flex;align-items:center;justify-content:center;min-width:24px;min-height:24px;padding:0;border:0;border-radius:6px;background:none;color:var(--mui-muted);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-search-clear:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-sp-search-clear:active{transform:scale(.97)}
.mui-sp-search-clear:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-sp-group{margin-top:18px}
.mui-sp-group-title{margin:0 0 4px;font-size:11px;font-weight:var(--mui-weight-medium);letter-spacing:.05em;color:var(--mui-muted)}
.mui-sp-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px 16px;padding:10px 0;border-bottom:1px solid var(--mui-border)}
.mui-sp-row:last-child{border-bottom:0}
.mui-sp-row-text{min-width:0;flex:1 1 180px}
.mui-sp-row-label{display:block;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
label.mui-sp-row-label{cursor:pointer}
.mui-sp-row-desc{margin-top:1px;font-size:12.5px;color:var(--mui-muted)}
.mui-sp-row-control{flex:0 0 auto;max-width:100%}
.mui-sp-switch{position:relative;width:40px;height:24px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px var(--mui-border-strong);cursor:pointer;transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-switch:active{transform:scale(.97)}
.mui-sp-switch:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-sp-switch.on{background:var(--mui-primary);box-shadow:inset 0 0 0 1px var(--mui-primary)}
.mui-sp-knob{position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:50%;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);display:block;transition:background-color var(--mui-dur-base) var(--mui-ease-out)}
.mui-sp-switch.on .mui-sp-knob{background:var(--mui-primary-text)}
.mui-sp-select-wrap{position:relative;display:inline-block}
.mui-sp-select{appearance:none;-webkit-appearance:none;min-height:32px;padding:5px 30px 5px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:13px var(--mui-font);color:var(--mui-text);cursor:pointer;transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-select:hover{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-select:focus{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-select:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-sp-select-icon{position:absolute;right:9px;top:50%;transform:translateY(-50%);color:var(--mui-muted);pointer-events:none}
.mui-sp-slider-wrap{display:inline-flex;align-items:center;gap:10px;max-width:100%}
.mui-sp-slider{--sp-track:4px;--sp-thumb:14px;--sp-progress:0%;appearance:none;-webkit-appearance:none;width:140px;max-width:100%;min-block-size:24px;margin:0;padding:0;border:0;background:transparent;cursor:pointer}
.mui-sp-slider:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px;border-radius:4px}
.mui-sp-slider::-webkit-slider-runnable-track{height:var(--sp-track);border-radius:99px;background:linear-gradient(to right,var(--mui-primary) var(--sp-progress),var(--mui-surface-2) var(--sp-progress));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-border-strong) 55%,transparent)}
.mui-sp-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:var(--sp-thumb);height:var(--sp-thumb);margin-top:calc((var(--sp-track) - var(--sp-thumb)) / 2);border-radius:50%;border:1.5px solid var(--mui-primary);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);transition:transform var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-slider::-webkit-slider-thumb:active{transform:scale(1.1)}
.mui-sp-slider::-moz-range-track{height:var(--sp-track);border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-border-strong) 55%,transparent)}
.mui-sp-slider::-moz-range-progress{height:var(--sp-track);border-radius:99px;background:var(--mui-primary)}
.mui-sp-slider::-moz-range-thumb{width:var(--sp-thumb);height:var(--sp-thumb);border-radius:50%;border:1.5px solid var(--mui-primary);background:var(--mui-bg);box-shadow:var(--mui-shadow-sm)}
.mui-sp-slider-value{min-width:34px;text-align:right;font-size:12.5px;font-weight:var(--mui-weight-medium);font-variant-numeric:tabular-nums;color:var(--mui-text)}
.mui-sp-text{width:180px;max-width:100%;box-sizing:border-box;min-height:32px;padding:5px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:13px var(--mui-font);color:var(--mui-text);transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-text:hover{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-text:focus{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-text:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-sp-noresult{margin-top:16px;padding:30px 16px;border:1px dashed var(--mui-border-strong);border-radius:12px;text-align:center}
.mui-sp-noresult-title{font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-sp-noresult-desc{margin:4px 0 12px;font-size:12.5px;color:var(--mui-muted)}
.mui-sp-btn{min-height:30px;padding:0 14px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:var(--mui-weight-medium);color:var(--mui-text);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-btn:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-sp-btn:active{transform:scale(.97)}
.mui-sp-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-sp-danger{margin-top:20px;padding:4px 14px 6px;border:1px solid color-mix(in srgb,var(--mui-red) 34%,transparent);border-radius:14px;background:var(--mui-red-soft)}
.mui-sp-danger-title{margin:10px 0 0;font-size:11px;font-weight:var(--mui-weight-strong);letter-spacing:.05em;color:var(--mui-red)}
.mui-sp-failed{color:var(--mui-red);font-size:12px;font-weight:var(--mui-weight-medium)}
.mui-sp-danger-btn:disabled{cursor:wait}
.mui-sp-danger .mui-sp-row{border-bottom-color:color-mix(in srgb,var(--mui-red) 16%,transparent)}
.mui-sp-executed{display:flex;align-items:center;gap:6px;margin-top:10px;padding:7px 11px;border-radius:8px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:12.5px;font-weight:var(--mui-weight-medium)}
.mui-sp-danger-btn{flex:none;min-height:30px;padding:0 14px;border:1px solid color-mix(in srgb,var(--mui-red) 42%,transparent);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:var(--mui-weight-medium);color:var(--mui-red);cursor:pointer;transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-sp-danger-btn:hover{background:color-mix(in srgb,var(--mui-red) 10%,var(--mui-bg));border-color:var(--mui-red)}
.mui-sp-danger-btn:active{transform:scale(.97)}
.mui-sp-danger-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-sp-danger-btn.solid{background:var(--mui-red);border-color:var(--mui-red);color:#fff}
:is(.dark,[data-theme="dark"]) .mui-sp-danger-btn.solid{background:#dc2626;border-color:#dc2626;color:#fff}
.mui-sp-danger-btn.solid:hover{background:color-mix(in srgb,var(--mui-red) 86%,#000);border-color:color-mix(in srgb,var(--mui-red) 86%,#000)}
:is(.dark,[data-theme="dark"]) .mui-sp-danger-btn.solid:hover{background:#b91c1c;border-color:#b91c1c}
.mui-sp-overlay{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:var(--mui-scrim);overscroll-behavior:contain}
.mui-sp-modal{width:100%;max-width:360px;box-sizing:border-box;padding:20px;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow-modal);overscroll-behavior:contain}
.mui-sp-modal-title{margin:0;font-size:15px;font-weight:var(--mui-weight-strong);color:var(--mui-text)}
.mui-sp-modal-desc{margin:8px 0 0;font-size:13px;line-height:1.6;color:var(--mui-muted)}
.mui-sp-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
@media (prefers-reduced-motion: reduce){
  .mui-sp-spin{animation:none!important}
  .mui-sp-search-clear,.mui-sp-switch,.mui-sp-btn,.mui-sp-danger-btn,.mui-sp-select,.mui-sp-text{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-sp-search-clear:active,.mui-sp-switch:active,.mui-sp-btn:active,.mui-sp-danger-btn:active{transform:none}
  .mui-sp-slider::-webkit-slider-thumb:active{transform:none}
}
`;
