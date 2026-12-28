import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";

/** 0 全自动 / 1 帮我批准 / 2 每步确认 */
export type AutonomyLevel = 0 | 1 | 2;
export interface AutonomyAction {
  id: string;
  label: string;
  /** 锁定：永远先问，不受档位影响 */
  locked?: boolean;
  /**
   * 最高允许自动档：当前档位 <= autoFrom 时自动运行。
   * 例：只读动作 autoFrom=2（每步确认下也可自动），
   * 有副作用的 autoFrom=0（仅全自动时自动）。
   */
  autoFrom: AutonomyLevel;
}
export interface AutonomyDialProps {
  value?: AutonomyLevel;
  onChange?: (level: AutonomyLevel) => void;
  actions?: AutonomyAction[];
  title?: string;
}

const LEVELS: { label: string; desc: string }[] = [
  { label: "全自动", desc: "Mauvi 直接执行大多数动作，只在付款、删除等不可逆操作前停下来问你。" },
  { label: "帮我批准", desc: "日常读写自动进行；执行 Shell、推送代码等有副作用的动作先经你批准。" },
  { label: "每步确认", desc: "除只读查看外，每一步都先问你，确认后才继续。" },
];

// 默认动作按 autoFrom 语义设计：档位 <= autoFrom 时自动
const DEFAULT_ACTIONS: AutonomyAction[] = [
  { id: "read", label: "读取文件", autoFrom: 2 },
  { id: "search", label: "搜索代码", autoFrom: 2 },
  { id: "edit", label: "编辑文件", autoFrom: 1 },
  { id: "test", label: "运行测试", autoFrom: 1 },
  { id: "shell", label: "执行 Shell", autoFrom: 0 },
  { id: "push", label: "git push", autoFrom: 0 },
  { id: "delete", label: "删除文件", autoFrom: 0, locked: true },
  { id: "pay", label: "付款", autoFrom: 0, locked: true },
];

const Lock = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

function normalizeLevel(v: number): AutonomyLevel {
  if (v === 0 || v === 1 || v === 2) return v;
  return 1;
}

export function AutonomyDial({ value, onChange, actions = DEFAULT_ACTIONS, title = "自主程度" }: AutonomyDialProps) {
  const [level, setLevel] = useState<AutonomyLevel>(() => normalizeLevel(value ?? 1));
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // 父级改 value 时同步；内部切换不被静态 prop 覆盖
  useEffect(() => { if (value !== undefined) setLevel(normalizeLevel(value)); }, [value]);

  const select = (l: AutonomyLevel) => {
    if (l === level) return;
    setLevel(l);
    onChange?.(l);
  };
  const onKey = (e: KeyboardEvent) => {
    let next: AutonomyLevel;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = ((level + 1) % 3) as AutonomyLevel;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = ((level + 2) % 3) as AutonomyLevel;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 2;
    else return;
    e.preventDefault();
    select(next);
    btnRefs.current[next]?.focus();
  };

  const isAuto = (a: AutonomyAction) => !a.locked && level <= a.autoFrom;
  const auto = actions.filter(isAuto);
  const ask = actions.filter((a) => !isAuto(a));

  const chip = (a: AutonomyAction) => (
    <span key={a.id} className={`mui-ad-chip ${a.locked ? "locked" : ""}`}>
      {a.locked && <Lock />}
      {a.label}
    </span>
  );

  return (
    <div className="mui-anim mui-ad">
      <style>{muiTokens + css}</style>
      <div className="mui-ad-head">
        <span className="mui-ad-title">{title}</span>
        <span className="mui-ad-current">{LEVELS[level].label}</span>
      </div>
      <div className="mui-ad-track" role="radiogroup" aria-label={title} onKeyDown={onKey}>
        <span
          className="mui-ad-thumb"
          style={{ transform: `translateX(${level * 100}%)` }}
          aria-hidden
        />
        {LEVELS.map((l, i) => (
          <button
            key={l.label}
            ref={(el) => { btnRefs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={level === i}
            tabIndex={level === i ? 0 : -1}
            className={`mui-ad-seg ${level === i ? "active" : ""}`}
            onClick={() => select(i as AutonomyLevel)}
          >
            <span className="mui-ad-tick" aria-hidden />
            {l.label}
          </button>
        ))}
      </div>
      <p key={level} className="mui-ad-desc">{LEVELS[level].desc}</p>
      <div className="mui-ad-cols">
        <div className="mui-ad-col">
          <div className="mui-ad-col-head"><span className="mui-ad-dot green" aria-hidden />自动运行<span className="mui-ad-col-count">{auto.length}</span></div>
          <div className="mui-ad-chips">
            {auto.length ? auto.map(chip) : <span className="mui-ad-empty">无</span>}
          </div>
        </div>
        <div className="mui-ad-col">
          <div className="mui-ad-col-head"><span className="mui-ad-dot amber" aria-hidden />先问我<span className="mui-ad-col-count">{ask.length}</span></div>
          <div className="mui-ad-chips">
            {ask.length ? ask.map(chip) : <span className="mui-ad-empty">无</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-ad{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ad-in .25s ease-out both}
@keyframes mui-ad-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ad-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.mui-ad-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.mui-ad-current{flex:none;white-space:nowrap;padding:1px 8px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:11.5px;font-weight:600}
.mui-ad-track{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:3px;border-radius:10px;background:var(--mui-surface-2)}
.mui-ad-thumb{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:8px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);transition:transform .25s ease-out;pointer-events:none}
.mui-ad-seg{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:0;height:32px;padding:0 6px;border:0;border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .15s ease-out,transform .15s ease-out}
.mui-ad-seg:hover{color:var(--mui-text)}
.mui-ad-seg:active{transform:scale(.97)}
.mui-ad-seg.active{color:var(--mui-text);font-weight:600}
.mui-ad-seg:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ad-tick{flex:none;width:5px;height:5px;border-radius:50%;background:var(--mui-border-strong);transition:background .15s ease-out}
.mui-ad-seg.active .mui-ad-tick{background:var(--mui-blue)}
.mui-ad-desc{margin:10px 2px 0;font-size:13px;color:var(--mui-muted);line-height:1.55;animation:mui-ad-in .22s ease-out both}
.mui-ad-cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
.mui-ad-col{min-width:0}
.mui-ad-col-head{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--mui-muted);margin-bottom:8px}
.mui-ad-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ad-dot.green{background:var(--mui-green)}
.mui-ad-dot.amber{background:var(--mui-amber)}
.mui-ad-col-count{font-family:var(--mui-mono);font-weight:500;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-ad-chips{display:flex;flex-direction:column;gap:6px;min-width:0}
.mui-ad-chip{display:inline-flex;align-items:center;gap:6px;min-width:0;padding:7px 10px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);font-size:12.5px;font-weight:500;overflow-wrap:anywhere;animation:mui-ad-chip-in .22s ease-out both;transition:border-color .15s ease-out}
.mui-ad-chip svg{flex:none}
.mui-ad-chip:hover{border-color:var(--mui-border-strong)}
.mui-ad-chip.locked{color:var(--mui-muted);background:var(--mui-surface-2)}
@keyframes mui-ad-chip-in{from{opacity:0;transform:translateY(5px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ad-empty{padding:7px 10px;border:1px dashed var(--mui-border);border-radius:8px;color:var(--mui-faint);font-size:12.5px;text-align:center}
`;
