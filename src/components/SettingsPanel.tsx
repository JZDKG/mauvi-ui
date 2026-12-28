import { useEffect, useId, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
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
  /** slider 数值后缀，如 "个" */
  unit?: string;
}

export interface SettingGroup { title: string; items: SettingItem[] }

export interface SettingsPanelProps {
  groups?: SettingGroup[];
  /** 任一设置改动时回调（面板内即时保存指示为模拟） */
  onChange?: (id: string, value: SettingValue) => void;
  /** 危险区确认执行后回调 */
  onDanger?: (action: DangerAction) => void;
}

const DEFAULT_GROUPS: SettingGroup[] = [
  {
    title: "通用",
    items: [
      { id: "workspace-name", label: "工作区名称", desc: "显示在 Mauvi 侧边栏与通知中", type: "text", value: "我的工作区" },
      { id: "language", label: "界面语言", type: "select", value: "简体中文", options: ["简体中文", "English", "日本語"] },
      { id: "launch-at-login", label: "开机自启", desc: "登录系统后自动在后台启动 Mauvi", type: "switch", value: true },
    ],
  },
  {
    title: "模型与执行",
    items: [
      { id: "default-model", label: "默认模型", desc: "新任务未指定模型时使用", type: "select", value: "Claude Sonnet", options: ["Claude Sonnet", "Codex", "Gemini Flash", "本地模型"] },
      { id: "concurrency", label: "并发任务数", desc: "同时运行的执行器上限", type: "slider", value: 3, min: 1, max: 8, step: 1, unit: "个" },
      { id: "temperature", label: "采样温度", desc: "越高回答越发散，越低越稳定", type: "slider", value: 0.7, min: 0, max: 1, step: 0.1 },
      { id: "auto-approve", label: "自动批准低风险命令", desc: "只读命令免确认，写操作仍需审批", type: "switch", value: false },
    ],
  },
  {
    title: "通知",
    items: [
      { id: "task-done-notify", label: "任务完成通知", type: "switch", value: true },
      { id: "daily-digest", label: "每日摘要", desc: "汇总当日任务与用量发送到邮箱", type: "select", value: "每天 08:00", options: ["关闭", "每天 08:00", "每天 21:00"] },
    ],
  },
];

const DANGER: { action: DangerAction; label: string; desc: string; confirm: string }[] = [
  { action: "clear", label: "清空数据", desc: "删除全部任务记录与缓存，工作区配置保留。", confirm: "确认清空" },
  { action: "delete", label: "删除工作区", desc: "永久删除此工作区及其全部数据，无法恢复。", confirm: "确认删除" },
];

type SaveState = "idle" | "saving" | "saved";

function flattenValues(groups: SettingGroup[]): Record<string, SettingValue> {
  return Object.fromEntries(groups.flatMap((g) => g.items.map((i) => [i.id, i.value])));
}

export function SettingsPanel({ groups = DEFAULT_GROUPS, onChange, onDanger }: SettingsPanelProps) {
  const baseId = useId();
  const modalTitleId = `${baseId}-danger-title`;
  const modalDescId = `${baseId}-danger-desc`;

  const [values, setValues] = useState<Record<string, SettingValue>>(() => flattenValues(groups));
  const prevPropValuesRef = useRef<Record<string, SettingValue>>(values);
  const [query, setQuery] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [confirming, setConfirming] = useState<(typeof DANGER)[number] | null>(null);
  const [executed, setExecuted] = useState<string | null>(null);
  const saveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const executedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const dangerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasConfirmingRef = useRef(false);
  const overlayPressedRef = useRef(false);

  useEffect(() => {
    return () => {
      saveTimers.current.forEach(clearTimeout);
      if (executedTimer.current) clearTimeout(executedTimer.current);
    };
  }, []);

  // 同步外部 props 更新（仅同步发生变化的项，避免内联数组重渲染覆盖本地编辑）
  useEffect(() => {
    const nextPropValues = flattenValues(groups);
    const prevPropValues = prevPropValuesRef.current;
    const patch: Record<string, SettingValue> = {};
    let changed = false;
    for (const [id, val] of Object.entries(nextPropValues)) {
      if (!(id in prevPropValues) || !Object.is(prevPropValues[id], val)) {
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

  const update = (id: string, value: SettingValue) => {
    setValues((v) => ({ ...v, [id]: value }));
    onChange?.(id, value);
    // 模拟即时保存：保存中 spinner → 已保存对勾 → 淡出
    saveTimers.current.forEach(clearTimeout);
    saveTimers.current = [];
    setSaveState("saving");
    saveTimers.current.push(setTimeout(() => setSaveState("saved"), 600));
    saveTimers.current.push(setTimeout(() => setSaveState("idle"), 2300));
  };

  const runDanger = () => {
    if (!confirming) return;
    onDanger?.(confirming.action);
    setExecuted(confirming.label);
    setConfirming(null);
    if (executedTimer.current) clearTimeout(executedTimer.current);
    executedTimer.current = setTimeout(() => {
      executedTimer.current = null;
      setExecuted(null);
    }, 2800);
  };

  useEffect(() => {
    if (confirming) {
      wasConfirmingRef.current = true;
      cancelBtnRef.current?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setConfirming(null);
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
      return () => window.removeEventListener("keydown", onKey);
    }
    if (wasConfirmingRef.current) {
      wasConfirmingRef.current = false;
      if (dangerTriggerRef.current?.isConnected) dangerTriggerRef.current.focus();
    }
  }, [confirming]);

  const renderControl = (item: SettingItem, controlId: string, labelId: string, descId?: string) => {
    const value = values[item.id] ?? item.value;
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
            <span className="mui-sp-knob" aria-hidden />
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
        const decimals = safeStep < 1 ? Math.max(1, (String(safeStep).split(".")[1] ?? "").length) : 0;
        return (
          <span className="mui-sp-slider-wrap">
            <input
              id={controlId}
              type="range"
              className="mui-sp-slider"
              aria-labelledby={labelId}
              aria-describedby={descId}
              min={min}
              max={max}
              step={safeStep}
              value={safeNum}
              onChange={(e) => update(item.id, Number(e.target.value))}
            />
            <span className="mui-sp-slider-value">
              {decimals > 0 ? safeNum.toFixed(decimals) : Math.round(safeNum)}{item.unit ?? ""}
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
    <div className="mui-anim mui-sp">
      <style>{muiTokens + css}</style>
      <div className="mui-sp-head">
        <span className="mui-sp-title">设置</span>
        <span className={`mui-sp-save ${saveState}`} role="status" aria-live="polite">
          {saveState === "saving" && <><IconArcSpinner size={13} className="mui-sp-spin" />保存中…</>}
          {saveState === "saved" && <><span className="mui-sp-save-check" aria-hidden><IconCheck size={11} /></span>已保存</>}
        </span>
      </div>

      <div className="mui-sp-search">
        <IconSearch size={15} className="mui-sp-search-icon" />
        <input
          type="search"
          placeholder="搜索设置…"
          aria-label="搜索设置"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button type="button" className="mui-sp-search-clear" aria-label="清空搜索" onClick={() => setQuery("")}>
            <IconX size={13} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mui-sp-noresult">
          <div className="mui-sp-noresult-title">未找到匹配的设置</div>
          <div className="mui-sp-noresult-desc">没有设置项包含「{query.trim()}」，换个关键词试试。</div>
          <button type="button" className="mui-sp-btn" onClick={() => setQuery("")}>清空搜索</button>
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

      <section className="mui-sp-danger">
        <h3 className="mui-sp-danger-title">危险区</h3>
        {executed && (
          <div className="mui-sp-executed" role="status">
            <span className="mui-sp-save-check" aria-hidden><IconCheck size={11} /></span>已执行：{executed}
          </div>
        )}
        {DANGER.map((d) => (
          <div key={d.action} className="mui-sp-row">
            <div className="mui-sp-row-text">
              <div className="mui-sp-row-label">{d.label}</div>
              <div className="mui-sp-row-desc">{d.desc}</div>
            </div>
            <button
              type="button"
              className={`mui-sp-danger-btn${d.action === "delete" ? " solid" : ""}`}
              onClick={(e) => {
                dangerTriggerRef.current = e.currentTarget;
                setConfirming(d);
              }}
            >
              {d.label}
            </button>
          </div>
        ))}
      </section>

      {confirming && (
        <div
          className="mui-sp-overlay"
          onMouseDown={(e) => {
            overlayPressedRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (overlayPressedRef.current && e.target === e.currentTarget) {
              setConfirming(null);
            }
            overlayPressedRef.current = false;
          }}
        >
          <div
            ref={modalRef}
            className="mui-sp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            aria-describedby={modalDescId}
          >
            <h2 id={modalTitleId} className="mui-sp-modal-title">{confirming.label}？</h2>
            <p id={modalDescId} className="mui-sp-modal-desc">{confirming.desc}此操作无法撤销，请确认。</p>
            <div className="mui-sp-modal-actions">
              <button
                ref={cancelBtnRef}
                type="button"
                className="mui-sp-btn"
                onClick={() => setConfirming(null)}
              >
                取消
              </button>
              <button type="button" className="mui-sp-danger-btn solid" onClick={runDanger}>
                {confirming.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const css = `
.mui-sp{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-sp-in .25s ease-out both}
[data-theme="dark"] .mui-sp{color-scheme:dark}
@keyframes mui-sp-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-sp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:22px}
.mui-sp-title{font-size:15px;font-weight:650}
.mui-sp-save{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--mui-muted);opacity:0;transition:opacity .25s ease-out}
.mui-sp-save.saving,.mui-sp-save.saved{opacity:1}
.mui-sp-save.saved{color:var(--mui-green-text);font-weight:600}
.mui-sp-save-check{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green-text);flex:none}
.mui-sp-spin{animation:mui-sp-rot .8s linear infinite}
@keyframes mui-sp-rot{to{transform:rotate(360deg)}}
.mui-sp-search{position:relative;display:flex;align-items:center;margin-top:12px}
.mui-sp-search-icon{position:absolute;left:10px;color:var(--mui-faint);pointer-events:none}
.mui-sp-search input{width:100%;box-sizing:border-box;padding:8px 32px 8px 32px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);font:13px var(--mui-font);color:var(--mui-text);transition:border-color .15s ease-out,background .15s ease-out}
.mui-sp-search input:focus{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-sp-search input:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-sp-search input::placeholder{color:var(--mui-faint)}
.mui-sp-search input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}
.mui-sp-search-clear{position:absolute;right:6px;display:grid;place-items:center;padding:4px;border:0;border-radius:6px;background:none;color:var(--mui-muted);cursor:pointer;transition:color .15s ease-out,transform .15s ease-out}
.mui-sp-search-clear:hover{color:var(--mui-text)}
.mui-sp-search-clear:active{transform:scale(.97)}
.mui-sp-search-clear:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-sp-group{margin-top:18px}
.mui-sp-group-title{margin:0 0 4px;font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint)}
.mui-sp-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0;border-bottom:1px solid var(--mui-border)}
.mui-sp-row:last-child{border-bottom:0}
.mui-sp-row-text{min-width:0}
.mui-sp-row-label{display:block;font-weight:500}
label.mui-sp-row-label{cursor:pointer}
.mui-sp-row-desc{margin-top:1px;font-size:12.5px;color:var(--mui-muted)}
.mui-sp-row-control{flex:none}
.mui-sp-switch{position:relative;width:38px;height:22px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px var(--mui-border-strong);cursor:pointer;transition:background .2s ease-out,box-shadow .2s ease-out,transform .15s ease-out}
.mui-sp-switch:active{transform:scale(.97)}
.mui-sp-switch:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-sp-switch.on{background:var(--mui-primary);box-shadow:inset 0 0 0 1px var(--mui-primary)}
.mui-sp-knob{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);transition:transform .2s ease-out,background .2s ease-out}
.mui-sp-switch.on .mui-sp-knob{transform:translateX(16px);background:var(--mui-primary-text)}
.mui-sp-select-wrap{position:relative;display:inline-block}
.mui-sp-select{appearance:none;-webkit-appearance:none;padding:6px 30px 6px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:13px var(--mui-font);color:var(--mui-text);cursor:pointer;transition:border-color .15s ease-out,background .15s ease-out}
.mui-sp-select:hover{border-color:var(--mui-border-strong)}
.mui-sp-select:focus{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-select:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-sp-select-icon{position:absolute;right:9px;top:50%;transform:translateY(-50%);color:var(--mui-muted);pointer-events:none}
.mui-sp-slider-wrap{display:inline-flex;align-items:center;gap:10px}
.mui-sp-slider{width:140px;accent-color:var(--mui-primary);cursor:pointer}
.mui-sp-slider:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;border-radius:4px}
.mui-sp-slider-value{min-width:34px;text-align:right;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums}
.mui-sp-text{width:180px;box-sizing:border-box;padding:6px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:13px var(--mui-font);color:var(--mui-text);transition:border-color .15s ease-out,background .15s ease-out}
.mui-sp-text:hover{border-color:var(--mui-border-strong)}
.mui-sp-text:focus{border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-sp-text:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-sp-noresult{margin-top:16px;padding:30px 16px;border:1px dashed var(--mui-border-strong);border-radius:12px;text-align:center;animation:mui-sp-in .25s ease-out both}
.mui-sp-noresult-title{font-weight:600}
.mui-sp-noresult-desc{margin:4px 0 12px;font-size:12.5px;color:var(--mui-muted)}
.mui-sp-btn{padding:5px 14px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:500;color:var(--mui-text);cursor:pointer;transition:background .15s ease-out,border-color .15s ease-out,transform .15s ease-out}
.mui-sp-btn:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-sp-btn:active{transform:scale(.97)}
.mui-sp-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-sp-danger{margin-top:20px;padding:4px 14px 6px;border:1px solid color-mix(in srgb,var(--mui-red) 38%,transparent);border-radius:14px;background:var(--mui-red-soft)}
.mui-sp-danger-title{margin:10px 0 0;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--mui-red)}
.mui-sp-danger .mui-sp-row{border-bottom-color:color-mix(in srgb,var(--mui-red) 18%,transparent)}
.mui-sp-executed{display:flex;align-items:center;gap:6px;margin-top:10px;padding:7px 11px;border-radius:8px;background:var(--mui-green-soft);color:var(--mui-green-text);font-size:12.5px;font-weight:600;animation:mui-sp-in .25s ease-out both}
.mui-sp-danger-btn{flex:none;padding:5px 14px;border:1px solid color-mix(in srgb,var(--mui-red) 45%,transparent);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:600;color:var(--mui-red);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-sp-danger-btn:hover{background:var(--mui-red-soft)}
.mui-sp-danger-btn:active{transform:scale(.97)}
.mui-sp-danger-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-sp-danger-btn.solid{background:var(--mui-red);border-color:var(--mui-red);color:#fff}
[data-theme="dark"] .mui-sp-danger-btn.solid{background:#dc2626;border-color:#dc2626;color:#fff}
.mui-sp-danger-btn.solid:hover{background:var(--mui-red);opacity:.88}
[data-theme="dark"] .mui-sp-danger-btn.solid:hover{background:#dc2626;opacity:.88}
.mui-sp-overlay{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.42);backdrop-filter:blur(2px);animation:mui-sp-fade .2s ease-out both}
[data-theme="dark"] .mui-sp-overlay{background:rgba(0,0,0,.6)}
@keyframes mui-sp-fade{from{opacity:0}to{opacity:1}}
.mui-sp-modal{width:100%;max-width:360px;box-sizing:border-box;padding:20px;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-sp-modal-in .22s ease-out both}
@keyframes mui-sp-modal-in{from{opacity:0;transform:translateY(6px) scale(.97);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-sp-modal-title{margin:0;font-size:15px;font-weight:650}
.mui-sp-modal-desc{margin:8px 0 0;font-size:13px;line-height:1.6;color:var(--mui-muted)}
.mui-sp-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
`;
