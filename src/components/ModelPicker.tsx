import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconChevronDown, IconSearch } from "./icons";

export interface ModelOption {
  id: string;
  name: string;
  desc?: string;
  /** 速度标签，如「快速」「均衡」「最强」 */
  speed?: string;
  /** 价格文案，如「$3 / 1M」 */
  price?: string;
  recommended?: boolean;
}

export interface ModelPickerProps {
  models?: ModelOption[];
  /** 受控选中模型 id */
  value?: string;
  onChange?: (id: string) => void;
}

const DEFAULT_MODELS: ModelOption[] = [
  { id: "claude-sonnet", name: "Claude Sonnet", desc: "编码与日常任务的主力，速度与质量均衡", speed: "均衡", price: "$3 / 1M", recommended: true },
  { id: "claude-opus", name: "Claude Opus", desc: "复杂推理与大型重构，质量上限最高", speed: "最强", price: "$15 / 1M", recommended: true },
  { id: "gpt-5", name: "GPT-5", desc: "通用能力强，工具调用稳定", speed: "均衡", price: "$1.25 / 1M" },
  { id: "gemini-flash", name: "Gemini Flash", desc: "响应极快，适合批量与轻量任务", speed: "快速", price: "$0.30 / 1M" },
  { id: "deepseek", name: "DeepSeek", desc: "性价比高，中文理解出色", speed: "快速", price: "$0.27 / 1M" },
  { id: "qwen-local", name: "Qwen 本地", desc: "本地运行，数据不出机器，零边际成本", speed: "快速", price: "免费" },
];

function speedClass(speed?: string): string {
  if (speed === "快速") return "fast";
  if (speed === "最强") return "strong";
  if (speed === "均衡") return "balanced";
  return "plain";
}

interface Row {
  model: ModelOption;
  group: string;
}

export function ModelPicker({ models = DEFAULT_MODELS, value, onChange }: ModelPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [selected, setSelected] = useState<string>(
    value ?? models.find((m) => m.recommended)?.id ?? models[0]?.id ?? "",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // 受控 value 同步
  useEffect(() => { if (value !== undefined) setSelected(value); }, [value]);

  const current = models.find((m) => m.id === selected) ?? models[0];

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (m: ModelOption) =>
      !q || m.name.toLowerCase().includes(q) || (m.desc ?? "").toLowerCase().includes(q);
    const filtered = models.filter(match);
    if (q) return filtered.map((model) => ({ model, group: "全部模型" }));
    return [
      ...filtered.filter((m) => m.recommended).map((model) => ({ model, group: "推荐" })),
      ...filtered.map((model) => ({ model, group: "全部模型" })),
    ];
  }, [models, query]);

  // 打开时聚焦搜索框，并把高亮定位到当前选中行
  useEffect(() => {
    if (!open) return;
    setQuery("");
    const idx = rows.findIndex((r) => r.model.id === selected);
    setHighlight(idx >= 0 ? idx : 0);
    searchRef.current?.focus();
    // 仅在打开瞬间执行
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // 高亮行滚动进可视区
  useEffect(() => {
    if (!open) return;
    panelRef.current
      ?.querySelector(`[data-row="${highlight}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  // 外部点击关闭
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (id: string) => {
    setSelected(id);
    onChange?.(id);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(rows.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = rows[highlight];
      if (row) pick(row.model.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  let lastGroup = "";

  return (
    <div className="mui-anim mui-mp" ref={rootRef}>
      <style>{muiTokens + css}</style>
      <button
        type="button"
        className="mui-mp-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="mui-mp-current">{current?.name ?? "选择模型"}</span>
        {current?.speed && (
          <span className={`mui-mp-speed ${speedClass(current.speed)}`}>{current.speed}</span>
        )}
        {current?.price && <span className="mui-mp-trigger-price">{current.price}</span>}
        <IconChevronDown size={15} className={`mui-mp-chevron ${open ? "open" : ""}`} />
      </button>

      {open && (
        <div className="mui-mp-panel" ref={panelRef} role="listbox" aria-label="选择模型">
          <div className="mui-mp-search">
            <IconSearch size={14} className="mui-mp-search-icon" />
            <input
              ref={searchRef}
              className="mui-mp-input"
              value={query}
              placeholder="搜索模型…"
              onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
              onKeyDown={onKey}
            />
          </div>
          <div className="mui-mp-list">
            {rows.length === 0 && <div className="mui-mp-empty">无匹配模型</div>}
            {rows.map((row, i) => {
              const showGroup = row.group !== lastGroup;
              lastGroup = row.group;
              const isSelected = row.model.id === selected;
              return (
                <div key={`${row.group}-${row.model.id}`}>
                  {showGroup && <div className="mui-mp-group">{row.group}</div>}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-row={i}
                    className={`mui-mp-row ${isSelected ? "selected" : ""} ${i === highlight ? "highlight" : ""}`}
                    onMouseEnter={() => setHighlight(i)}
                    onClick={() => pick(row.model.id)}
                  >
                    <span className="mui-mp-row-main">
                      <span className="mui-mp-row-name">{row.model.name}</span>
                      {row.model.desc && <span className="mui-mp-row-desc">{row.model.desc}</span>}
                    </span>
                    {row.model.speed && (
                      <span className={`mui-mp-speed ${speedClass(row.model.speed)}`}>{row.model.speed}</span>
                    )}
                    {row.model.price && <span className="mui-mp-row-price">{row.model.price}</span>}
                    <span className="mui-mp-row-check">{isSelected && <IconCheck size={15} />}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const css = `
.mui-mp{position:relative;display:inline-block;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-mp-in .25s ease-out both}
@keyframes mui-mp-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-mp-trigger{display:inline-flex;align-items:center;gap:8px;padding:7px 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);color:var(--mui-text);cursor:pointer;font:inherit;transition:background .15s ease-out,border-color .15s ease-out,transform .15s ease-out}
.mui-mp-trigger:hover{background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-mp-trigger:active{transform:scale(.97)}
.mui-mp-trigger:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-mp-current{font-weight:600}
.mui-mp-trigger-price{font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-mp-chevron{color:var(--mui-muted);transition:transform .2s ease-out}
.mui-mp-chevron.open{transform:rotate(180deg)}
.mui-mp-speed{flex:none;padding:0 6px;border-radius:99px;font-size:11px;font-weight:600;line-height:18px}
.mui-mp-speed.fast{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mp-speed.balanced{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mp-speed.strong{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-mp-speed.plain{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-mp-panel{position:absolute;top:calc(100% + 6px);left:0;z-index:50;width:min(360px,92vw);border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);box-shadow:0 8px 32px rgba(0,0,0,.12),var(--mui-shadow);overflow:hidden;animation:mui-mp-panel-in .2s ease-out both}
@keyframes mui-mp-panel-in{from{opacity:0;transform:translateY(-4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-mp-search{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--mui-border)}
.mui-mp-search-icon{color:var(--mui-faint);flex:none}
.mui-mp-input{flex:1;min-width:0;border:0;outline:none;background:none;color:var(--mui-text);font:inherit;font-size:13.5px}
.mui-mp-input::placeholder{color:var(--mui-faint)}
.mui-mp-list{max-height:320px;overflow-y:auto;padding:6px}
.mui-mp-group{padding:8px 8px 4px;font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--mui-faint)}
.mui-mp-row{display:flex;align-items:center;gap:8px;width:100%;padding:8px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;text-align:left;transition:background .15s ease-out,transform .15s ease-out}
.mui-mp-row:active{transform:scale(.99)}
.mui-mp-row:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-mp-row.highlight{background:var(--mui-surface-2)}
.mui-mp-row.selected{background:var(--mui-blue-soft)}
.mui-mp-row.selected.highlight{background:var(--mui-blue-soft);box-shadow:inset 0 0 0 1px var(--mui-blue)}
.mui-mp-row-main{flex:1;min-width:0;display:flex;flex-direction:column}
.mui-mp-row-name{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-desc{font-size:12px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-mp-row-price{flex:none;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-mp-row-check{flex:none;width:16px;display:inline-flex;justify-content:center;color:var(--mui-blue)}
.mui-mp-empty{padding:22px 8px;text-align:center;font-size:13px;color:var(--mui-faint)}
`;
