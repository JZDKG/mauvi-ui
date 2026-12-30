// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";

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

export interface AutonomyDialLabels {
  title?: string;
  levelFullLabel?: string;
  levelFullDesc?: string;
  levelApproveLabel?: string;
  levelApproveDesc?: string;
  levelStepLabel?: string;
  levelStepDesc?: string;
  autoColumnHeading?: string;
  askColumnHeading?: string;
  emptyColumn?: string;
  alwaysAskTag?: string;
  lockedActionAria?: (actionLabel: string) => string;
  levelChangedAnnouncement?: (dialTitle: string, levelLabel: string) => string;
  lockedNudgeAnnouncement?: (actionLabel: string) => string;
}

export interface AutonomyDialProps {
  value?: AutonomyLevel;
  onChange?: (level: AutonomyLevel) => void;
  actions?: AutonomyAction[];
  title?: string;
  labels?: AutonomyDialLabels;
}

const DEFAULT_LABELS: Required<AutonomyDialLabels> = {
  title: "Autonomy Level",
  levelFullLabel: "Full auto",
  levelFullDesc:
    "Mauvi runs most actions directly, stopping only before irreversible steps like payments or deletions.",
  levelApproveLabel: "Ask on impact",
  levelApproveDesc:
    "Routine reads and edits proceed automatically; side-effect actions like shell commands or git push require your approval.",
  levelStepLabel: "Confirm every step",
  levelStepDesc:
    "Except for read-only inspection, every action pauses for your confirmation before continuing.",
  autoColumnHeading: "Runs automatically",
  askColumnHeading: "Asks first",
  emptyColumn: "None",
  alwaysAskTag: "Always ask",
  lockedActionAria: (actionLabel) => `${actionLabel} Always ask, locked`,
  levelChangedAnnouncement: (dialTitle, levelLabel) => `${dialTitle} switched to ${levelLabel}`,
  lockedNudgeAnnouncement: (actionLabel) =>
    `"${actionLabel}" is locked and always asks for confirmation regardless of autonomy level`,
};

// 默认动作按 autoFrom 语义设计：档位 <= autoFrom 时自动
const DEFAULT_ACTIONS: AutonomyAction[] = [
  { id: "read", label: "Read files", autoFrom: 2 },
  { id: "search", label: "Search code", autoFrom: 2 },
  { id: "edit", label: "Edit files", autoFrom: 1 },
  { id: "test", label: "Run tests", autoFrom: 1 },
  { id: "shell", label: "Run shell", autoFrom: 0 },
  { id: "push", label: "git push", autoFrom: 0 },
  { id: "delete", label: "Delete files", autoFrom: 0, locked: true },
  { id: "pay", label: "Payments", autoFrom: 0, locked: true },
];

const EASE_OUT = muiMotion.ease.out;
const SPRING_SNAPPY = muiMotion.spring.gentle;
const SPRING_CHIP = muiMotion.spring.gentle;

const Lock = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

function normalizeLevel(v: number): AutonomyLevel {
  if (v === 0 || v === 1 || v === 2) return v;
  return 1;
}

export function AutonomyDial({ value, onChange, actions = DEFAULT_ACTIONS, title: titleProp, labels }: AutonomyDialProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const title = titleProp ?? L.title;
  const levels: { label: string; desc: string }[] = [
    { label: L.levelFullLabel, desc: L.levelFullDesc },
    { label: L.levelApproveLabel, desc: L.levelApproveDesc },
    { label: L.levelStepLabel, desc: L.levelStepDesc },
  ];
  const reduceMotion = useHydratedReducedMotion();
  const groupId = useId();
  const [level, setLevel] = useState<AutonomyLevel>(() => normalizeLevel(value ?? 1));
  const [nudgedId, setNudgedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nudgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 父级改 value 时同步；内部切换不被静态 prop 覆盖
  useEffect(() => {
    if (value !== undefined) setLevel(normalizeLevel(value));
  }, [value]);

  useEffect(() => {
    return () => {
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  const select = (l: AutonomyLevel) => {
    if (l === level) return;
    setLevel(l);
    setStatusMsg(L.levelChangedAnnouncement(title, levels[l].label));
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

  const onLockedClick = (a: AutonomyAction) => {
    setNudgedId(a.id);
    setStatusMsg(L.lockedNudgeAnnouncement(a.label));
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    nudgeTimerRef.current = setTimeout(() => {
      nudgeTimerRef.current = null;
      setNudgedId(null);
    }, 1800);
  };

  const isAutoAt = (a: AutonomyAction, lvl: AutonomyLevel) => !a.locked && lvl <= a.autoFrom;
  const auto = actions.filter((a) => isAutoAt(a, level));
  const ask = actions.filter((a) => !isAutoAt(a, level));

  // 预计算三档下两列的最大行数，防止切换档位时卡片高度跳动
  const minColHeight = useMemo(() => {
    let maxRows = 1;
    for (const lvl of [0, 1, 2] as AutonomyLevel[]) {
      const aCount = actions.filter((a) => !a.locked && lvl <= a.autoFrom).length;
      const bCount = actions.length - aCount;
      maxRows = Math.max(maxRows, aCount, bCount);
    }
    return maxRows * 35 + Math.max(0, maxRows - 1) * 6;
  }, [actions]);

  const renderChip = (a: AutonomyAction) => {
    const isNudged = nudgedId === a.id;
    const transition = reduceMotion ? { duration: 0 } : SPRING_CHIP;

    if (a.locked) {
      return (
        <motion.button
          key={a.id}
          type="button"
          layout="position"
          layoutId={`${groupId}-chip-${a.id}`}
          transition={transition}
          animate={
            isNudged && !reduceMotion
              ? { x: [0, -3, 3, -2, 1, 0] }
              : { x: 0 }
          }
          className={`mui-ad-chip locked${isNudged ? " nudged" : ""}`}
          aria-label={L.lockedActionAria(a.label)}
          onClick={() => onLockedClick(a)}
        >
          <span className="mui-ad-chip-lock" aria-hidden="true">
            <Lock />
          </span>
          <span className="mui-ad-chip-label">{a.label}</span>
          {" "}<span className="mui-ad-lock-tag">{L.alwaysAskTag}</span>
        </motion.button>
      );
    }

    return (
      <motion.div
        key={a.id}
        layout="position"
        layoutId={`${groupId}-chip-${a.id}`}
        transition={transition}
        className="mui-ad-chip"
      >
        <span className="mui-ad-chip-label">{a.label}</span>
      </motion.div>
    );
  };

  return (
    <motion.div
      className="mui-anim mui-ad"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
    >
      <ComponentStyles name="AutonomyDial" css={css} />
      <span className="mui-ad-sr" role="status" aria-live="polite">{statusMsg}</span>

      <div className="mui-ad-head">
        <span className="mui-ad-title">{title}</span>
        <span className="mui-ad-current">{levels[level].label}</span>
      </div>

      <LayoutGroup id={groupId}>
        <div className="mui-ad-track" role="radiogroup" aria-label={title} onKeyDown={onKey}>
          {levels.map((l, i) => {
            const active = level === i;
            return (
              <button
                key={i}
                ref={(el) => { btnRefs.current[i] = el; }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                className={`mui-ad-seg${active ? " active" : ""}`}
                onClick={() => select(i as AutonomyLevel)}
              >
                {active && (
                  <motion.span
                    layoutId={`${groupId}-thumb`}
                    className="mui-ad-thumb"
                    aria-hidden="true"
                    transition={reduceMotion ? { duration: 0 } : SPRING_SNAPPY}
                  />
                )}
                <span className="mui-ad-seg-inner">
                  <span className="mui-ad-tick" aria-hidden="true" />
                  <span className="mui-ad-seg-text">{l.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mui-ad-desc-wrap">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={level}
              className="mui-ad-desc"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.16, ease: EASE_OUT }}
            >
              {levels[level].desc}
            </motion.p>
          </AnimatePresence>
        </div>

        <div
          className="mui-ad-cols"
          style={{ "--mui-ad-reserved": `${minColHeight}px` } as React.CSSProperties}
        >
          <div className="mui-ad-col">
            <div className="mui-ad-col-head">
              <span className="mui-ad-dot green" aria-hidden="true" />
              <span>{L.autoColumnHeading}</span>
              <span className="mui-ad-col-count">{auto.length}</span>
            </div>
            <div className="mui-ad-chips">
              {auto.length > 0 ? (
                auto.map(renderChip)
              ) : (
                <motion.span
                  key="auto-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="mui-ad-empty"
                >
                  {L.emptyColumn}
                </motion.span>
              )}
            </div>
          </div>

          <div className="mui-ad-col">
            <div className="mui-ad-col-head">
              <span className="mui-ad-dot amber" aria-hidden="true" />
              <span>{L.askColumnHeading}</span>
              <span className="mui-ad-col-count">{ask.length}</span>
            </div>
            <div className="mui-ad-chips">
              {ask.length > 0 ? (
                ask.map(renderChip)
              ) : (
                <motion.span
                  key="ask-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16 }}
                  className="mui-ad-empty"
                >
                  {L.emptyColumn}
                </motion.span>
              )}
            </div>
          </div>
        </div>
      </LayoutGroup>
    </motion.div>
  );
}

const css = `
.mui-ad{
  container:mui-ad / inline-size;
  --mui-ad-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-ad{--mui-ad-amber-text:var(--mui-amber)}
.mui-ad-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ad-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.mui-ad-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}
.mui-ad-current{
  flex:none;
  white-space:nowrap;
  padding:2px 9px;
  border-radius:99px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-size:11.5px;
  font-weight:600;
}
.mui-ad-track{
  position:relative;
  display:grid;
  grid-template-columns:repeat(3,1fr);
  padding:3px;
  border-radius:11px;
  background:var(--mui-surface-2);
  border:1px solid transparent;
}
.mui-ad-seg{
  position:relative;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:0;
  height:32px;
  padding:0 6px;
  border:0;
  border-radius:8px;
  background:none;
  color:var(--mui-muted);
  cursor:pointer;
  font:inherit;
  font-size:13px;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ad-seg:hover{color:var(--mui-text)}
.mui-ad-seg.active{color:var(--mui-text);font-weight:600}
.mui-ad-seg:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px;z-index:2}
.mui-ad-thumb{
  position:absolute;
  inset:0;
  border-radius:8px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);
  pointer-events:none;
  z-index:0;
}
.mui-ad-seg-inner{
  position:relative;
  z-index:1;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-width:0;
  transition:transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ad-seg:active .mui-ad-seg-inner{transform:scale(.97)}
.mui-ad-seg-text{
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ad-tick{
  flex:none;
  width:5px;
  height:5px;
  border-radius:50%;
  background:var(--mui-border-strong);
  transition:background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-ad-seg.active .mui-ad-tick{background:var(--mui-blue)}
.mui-ad-desc-wrap{min-height:42px;margin:10px 2px 0;display:flex;align-items:flex-start}
.mui-ad-desc{margin:0;font-size:12.5px;color:var(--mui-muted);line-height:1.55}
.mui-ad-cols{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:12px;
  margin-top:12px;
  padding-top:14px;
  border-top:1px solid var(--mui-border);
}
.mui-ad-col{min-width:0}
.mui-ad-col-head{
  display:flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:600;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-ad-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ad-dot.green{background:var(--mui-green)}
.mui-ad-dot.amber{background:var(--mui-amber)}
.mui-ad-col-count{
  margin-left:auto;
  font-family:var(--mui-mono);
  font-size:11.5px;
  font-weight:500;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ad-chips{min-height:var(--mui-ad-reserved);display:flex;flex-direction:column;gap:6px;min-width:0}
.mui-ad-chip{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  min-height:35px;
  padding:7px 10px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  font-size:12.5px;
  font-weight:500;
  text-align:left;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ad-chip:hover{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-ad-chip-label{flex:1;min-width:0;overflow-wrap:anywhere}
.mui-ad-chip.locked{
  color:var(--mui-muted);
  background:var(--mui-surface-2);
  border-style:dashed;
  cursor:pointer;
}
.mui-ad-chip.locked:hover{
  color:var(--mui-text);
  border-color:var(--mui-border-strong);
  background:var(--mui-surface-2);
}
.mui-ad-chip.locked.nudged{
  border-color:var(--mui-amber);
  background:var(--mui-amber-soft);
  color:var(--mui-ad-amber-text);
}
.mui-ad-chip.locked:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ad-chip.locked:active .mui-ad-chip-label{transform:scale(.98)}
.mui-ad-chip-lock{display:inline-flex;flex:none;color:var(--mui-faint)}
.mui-ad-chip.locked.nudged .mui-ad-chip-lock{color:var(--mui-ad-amber-text)}
.mui-ad-lock-tag{
  flex:none;
  line-height:15px;
  padding:1px 6px;
  border-radius:99px;
  background:var(--mui-panel);
  border:1px solid var(--mui-border);
  font-size:10.5px;
  font-weight:600;
  color:var(--mui-muted);
  white-space:nowrap;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ad-chip.locked.nudged .mui-ad-lock-tag{
  border-color:var(--mui-amber);
  color:var(--mui-ad-amber-text);
}
.mui-ad-empty{
  padding:8px 10px;
  border:1px dashed var(--mui-border);
  border-radius:9px;
  color:var(--mui-faint);
  font-size:12.5px;
  text-align:center;
}
@container mui-ad (max-width:390px){
  .mui-ad-cols{grid-template-columns:1fr}
  .mui-ad-chips{min-height:0}
}
@container mui-ad (max-width:310px){
  .mui-ad-track{align-items:stretch}
  .mui-ad-seg{height:auto;min-height:32px;padding:5px 3px}
  .mui-ad-seg-text{white-space:normal;overflow-wrap:anywhere;line-height:1.25}
  .mui-ad-tick{display:none}
}
@media (prefers-reduced-motion: reduce){
  .mui-ad-seg:active .mui-ad-seg-inner,.mui-ad-chip.locked:active .mui-ad-chip-label{transform:none}
  .mui-ad-seg,.mui-ad-chip,.mui-ad-tick,.mui-ad-lock-tag{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
}
`;
