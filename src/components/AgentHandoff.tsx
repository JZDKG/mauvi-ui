// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconAlert, IconArcSpinner, IconCheck, IconFile } from "./icons";

export interface HandoffAgent {
  name: string;
  role?: string;
  /** 头像色块颜色，CSS 颜色值 */
  color?: string;
}

export type HandoffStatus = "pending" | "accepted";

export interface AgentHandoffLabels {
  groupAria?: (from: string, to: string) => string;
  arrowAcceptedAria?: string;
  arrowPendingAria?: string;
  goalHeading?: string;
  contextHeading?: string;
  filesHeading?: string;
  missingHeading?: string;
  waitingStatus?: string;
  acceptedStatus?: string;
  simulateAccept?: string;
}

export interface AgentHandoffProps {
  from?: HandoffAgent;
  to?: HandoffAgent;
  goal?: string;
  contextItems?: string[];
  files?: string[];
  /** 未能传递的上下文项，琥珀色提示 */
  missing?: string[];
  status?: HandoffStatus;
  onAccept?: () => void;
  labels?: AgentHandoffLabels;
}

const DEFAULT_LABELS: Required<AgentHandoffLabels> = {
  groupAria: (from, to) => `Handoff from ${from} to ${to}`,
  arrowAcceptedAria: "Handed off to",
  arrowPendingAria: "Handing off to",
  goalHeading: "Handoff goal",
  contextHeading: "Transferred context",
  filesHeading: "Files",
  missingHeading: "Not included in handoff",
  waitingStatus: "Awaiting acceptance…",
  acceptedStatus: "Accepted — starting execution",
  simulateAccept: "Simulate accept",
};

const DEFAULT_FROM: HandoffAgent = { name: "Researcher", role: "Discovery & spec", color: "var(--mui-purple)" };
const DEFAULT_TO: HandoffAgent = { name: "Coder", role: "Implementation & tests", color: "var(--mui-blue)" };
const DEFAULT_GOAL = "Implement the four workflow components per architecture notes and verify clean TypeScript compilation.";
const DEFAULT_CONTEXT = [
  "Visual language: crisp 1px hairline cards with token-based status accents",
  "Scope: write modules in src/components/ without altering public exports",
  "Include reduced-motion fallbacks and keyboard navigation",
];
const DEFAULT_FILES = ["ContextUsage.tsx", "AgentBoard.tsx", "AgentCheckpoints.tsx", "AgentHandoff.tsx"];
const DEFAULT_MISSING = ["Raw exploratory chat transcript", "Verbal palette notes from kickoff call"];
const EASE_OUT = muiMotion.ease.out;

function AgentSide({ agent, fallbackColor }: { agent: HandoffAgent; fallbackColor: string }) {
  return (
    <div className="mui-ah-agent">
      <span
        className="mui-ah-avatar"
        style={{ background: agent.color ?? fallbackColor }}
        aria-hidden="true"
      >
        {agent.name.trim().charAt(0).toUpperCase() || "?"}
      </span>
      <span className="mui-ah-agent-text">
        <span className="mui-ah-agent-name">{agent.name}</span>
        {agent.role && <span className="mui-ah-agent-role">{agent.role}</span>}
      </span>
    </div>
  );
}

export function AgentHandoff({
  from = DEFAULT_FROM,
  to = DEFAULT_TO,
  goal = DEFAULT_GOAL,
  contextItems = DEFAULT_CONTEXT,
  files = DEFAULT_FILES,
  missing = DEFAULT_MISSING,
  status: statusProp,
  onAccept,
  labels,
}: AgentHandoffProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<HandoffStatus>(statusProp ?? "pending");
  const statusRef = useRef<HandoffStatus>(status);
  statusRef.current = status;
  const acceptedTextRef = useRef<HTMLSpanElement>(null);
  const focusRafRef = useRef<number | null>(null);
  const pendingFocusRef = useRef(false);

  useEffect(() => {
    return () => {
      if (focusRafRef.current != null) cancelAnimationFrame(focusRafRef.current);
    };
  }, []);

  // 父级改 status 时同步；内部推进不被静态 prop 覆盖
  useEffect(() => {
    if (statusProp !== undefined) {
      statusRef.current = statusProp;
      setStatus(statusProp);
    }
  }, [statusProp]);

  // 等待 AnimatePresence mode="wait" 切换挂载 accepted 文案后恢复焦点
  useEffect(() => {
    if (status !== "accepted" || !pendingFocusRef.current) return;
    pendingFocusRef.current = false;
    if (focusRafRef.current != null) cancelAnimationFrame(focusRafRef.current);
    focusRafRef.current = requestAnimationFrame(() => {
      acceptedTextRef.current?.focus({ preventScroll: true });
    });
  }, [status]);

  const accept = () => {
    if (statusRef.current === "accepted") return;
    statusRef.current = "accepted";
    pendingFocusRef.current = true;
    setStatus("accepted");
    onAccept?.();
  };

  return (
    <motion.div
      className={`mui-anim mui-ah ${status === "accepted" ? "is-accepted" : ""}`}
      data-status={status}
      role="group"
      aria-label={L.groupAria(from.name, to.name)}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
    >
      <style>{muiTokens + css}</style>

      <div className="mui-ah-flow">
        <AgentSide agent={from} fallbackColor="var(--mui-purple)" />
        <span
          className={`mui-ah-arrow ${status === "accepted" ? "done" : ""}`}
          role="img"
          aria-label={status === "accepted" ? L.arrowAcceptedAria : L.arrowPendingAria}
        >
          <span className="mui-ah-arrow-track" aria-hidden="true">
            <span className="mui-ah-arrow-line" />
            <motion.span
              className="mui-ah-arrow-fill"
              initial={false}
              animate={{ scaleX: status === "accepted" ? 1 : 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT }}
            />
          </span>
          <span className="mui-ah-arrow-head" aria-hidden="true" />
        </span>
        <AgentSide agent={to} fallbackColor="var(--mui-blue)" />
      </div>

      {goal?.trim() && (
        <div className="mui-ah-section">
          <div className="mui-ah-section-title">{L.goalHeading}</div>
          <p className="mui-ah-goal">{goal}</p>
        </div>
      )}

      {contextItems.length > 0 && (
        <div className="mui-ah-section">
          <div className="mui-ah-section-title">
            <span>{L.contextHeading}</span>
            <span className="mui-ah-section-count">{contextItems.length}</span>
          </div>
          <ul className="mui-ah-context">
            {contextItems.map((item, i) => (
              <motion.li
                key={`${item}-${i}`}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.2, delay: Math.min(i, 6) * 0.035, ease: EASE_OUT }}
              >
                <span className="mui-ah-check" aria-hidden="true"><IconCheck size={11} /></span>
                <span>{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {files.length > 0 && (
        <div className="mui-ah-section">
          <div className="mui-ah-section-title">
            <span>{L.filesHeading}</span>
            <span className="mui-ah-section-count">{files.length}</span>
          </div>
          <div className="mui-ah-files">
            {files.map((f, i) => (
              <span key={`${f}-${i}`} className="mui-ah-file">
                <IconFile size={13} />
                <span>{f}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div className="mui-ah-missing" role="note">
          <IconAlert size={15} />
          <div>
            <div className="mui-ah-missing-title">{L.missingHeading}</div>
            <ul>
              {missing.map((m, i) => (
                <li key={`${m}-${i}`}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mui-ah-footer">
        <div className="mui-ah-status-wrap" role="status" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {status === "pending" ? (
              <motion.span
                key="pending"
                className="mui-ah-status-inner"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.18, ease: EASE_OUT }}
              >
                <IconArcSpinner size={16} className="mui-ah-spinner" />
                <span className="mui-ah-status-text">{L.waitingStatus}</span>
              </motion.span>
            ) : (
              <motion.span
                key="accepted"
                className="mui-ah-status-inner"
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.18, ease: EASE_OUT }}
              >
                <motion.span
                  className="mui-ah-accepted-check"
                  aria-hidden="true"
                  initial={reduceMotion ? false : { scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={reduceMotion ? { duration: 0 } : muiMotion.spring.snappy}
                >
                  <IconCheck size={12} />
                </motion.span>
                <span
                  ref={(el) => {
                    acceptedTextRef.current = el;
                    if (el && pendingFocusRef.current) {
                      pendingFocusRef.current = false;
                      if (focusRafRef.current != null) cancelAnimationFrame(focusRafRef.current);
                      focusRafRef.current = requestAnimationFrame(() => el.focus({ preventScroll: true }));
                    }
                  }}
                  tabIndex={-1}
                  className="mui-ah-status-text accepted"
                >
                  {L.acceptedStatus}
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {status === "pending" && (
            <motion.button
              key="accept-btn"
              type="button"
              className="mui-ah-accept"
              onClick={accept}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.16, ease: EASE_OUT }}
            >
              {L.simulateAccept}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

const css = `
.mui-ah,.mui-ah *{box-sizing:border-box}
.mui-ah{
  --mui-ah-amber-text:#b45309;
  --mui-ah-amber-border:color-mix(in srgb,var(--mui-amber) 32%,transparent);
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
}
[data-theme="dark"] .mui-ah{
  --mui-ah-amber-text:var(--mui-amber);
  --mui-ah-amber-border:color-mix(in srgb,var(--mui-amber) 38%,transparent);
}
.mui-ah-flow{display:flex;align-items:center;gap:12px}
.mui-ah-agent{display:flex;align-items:center;gap:10px;flex:0 1 auto;min-width:0}
.mui-ah-avatar{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:38px;
  height:38px;
  border-radius:11px;
  color:#fff;
  font-size:15px;
  font-weight:700;
  flex:none;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);
}
.mui-ah-agent-text{display:flex;flex-direction:column;min-width:0}
.mui-ah-agent-name{font-size:13.5px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-agent-role{font-size:12px;color:var(--mui-muted);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-arrow{position:relative;flex:1;min-width:36px;height:14px;display:flex;align-items:center}
.mui-ah-arrow-track{position:relative;flex:1;height:2px;margin-right:2px;border-radius:2px;overflow:hidden}
.mui-ah-arrow-line{
  position:absolute;
  inset:0;
  border-radius:2px;
  background:repeating-linear-gradient(90deg,var(--mui-blue) 0 6px,transparent 6px 12px);
  background-size:12px 2px;
  animation:mui-ah-flow .85s linear infinite;
}
.mui-ah-arrow-fill{
  position:absolute;
  inset:0;
  border-radius:2px;
  background:var(--mui-green);
  transform-origin:left center;
}
@keyframes mui-ah-flow{to{background-position-x:12px}}
.mui-ah-arrow-head{
  position:absolute;
  right:0;
  top:50%;
  width:8px;
  height:8px;
  margin-top:-4px;
  border-top:2px solid var(--mui-blue);
  border-right:2px solid var(--mui-blue);
  transform:rotate(45deg);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
  animation:mui-ah-slide 1.5s var(--mui-ease-out) infinite;
}
@keyframes mui-ah-slide{
  0%,100%{transform:rotate(45deg) translate(0,0)}
  50%{transform:rotate(45deg) translate(1.5px,-1.5px)}
}
.mui-ah-arrow.done .mui-ah-arrow-line{animation:none;opacity:0}
.mui-ah-arrow.done .mui-ah-arrow-head{animation:none;border-color:var(--mui-green)}
.mui-ah-section{margin-top:14px}
.mui-ah-section-title{
  display:flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:600;
  color:var(--mui-muted);
  margin-bottom:6px;
}
.mui-ah-section-count{
  font-family:var(--mui-mono);
  font-size:11px;
  font-weight:600;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
}
.mui-ah-goal{margin:0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}
.mui-ah-context{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.mui-ah-context li{display:flex;align-items:flex-start;gap:8px;font-size:13px;line-height:1.5}
.mui-ah-context li span:last-child{min-width:0;overflow-wrap:anywhere}
.mui-ah-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:17px;
  height:17px;
  margin-top:1px;
  border-radius:50%;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  flex:none;
}
.mui-ah-files{display:flex;flex-wrap:wrap;gap:6px}
.mui-ah-file{
  display:inline-flex;
  align-items:center;
  gap:6px;
  max-width:100%;
  padding:5px 9px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-surface);
  font-family:var(--mui-mono);
  font-size:12px;
  line-height:1.35;
  overflow-wrap:anywhere;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ah-file:hover{border-color:var(--mui-border-strong);background:var(--mui-surface-2)}
.mui-ah-file svg{color:var(--mui-icon);flex:none}
.mui-ah-missing{
  display:flex;
  gap:9px;
  margin-top:14px;
  padding:10px 12px;
  border:1px solid var(--mui-ah-amber-border);
  border-radius:10px;
  background:var(--mui-amber-soft);
  font-size:13px;
}
.mui-ah-missing > div{min-width:0;overflow-wrap:anywhere}
.mui-ah-missing svg{flex:none;margin-top:1px}
.mui-ah-missing-title{font-weight:600;color:var(--mui-ah-amber-text)}
.mui-ah-missing ul{margin:3px 0 0;padding-left:16px;color:var(--mui-muted);line-height:1.55}
.mui-ah-footer{
  display:flex;
  align-items:center;
  gap:10px;
  min-height:46px;
  margin-top:16px;
  padding-top:13px;
  border-top:1px solid var(--mui-border);
}
.mui-ah-status-wrap{flex:1;min-width:0;min-height:22px;display:flex;align-items:center}
.mui-ah-status-inner{display:inline-flex;align-items:center;gap:9px;min-width:0}
.mui-ah-spinner{animation:mui-ah-spin .85s linear infinite;flex:none}
@keyframes mui-ah-spin{to{transform:rotate(360deg)}}
.mui-ah-status-text{min-width:0;font-size:13px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ah-status-text.accepted{color:var(--mui-green-text);font-weight:600;border-radius:4px}
.mui-ah-status-text.accepted:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ah-accept{
  flex:none;
  white-space:nowrap;
  min-height:30px;
  padding:0 14px;
  border:1px solid var(--mui-primary);
  border-radius:8px;
  background:var(--mui-primary);
  color:var(--mui-primary-text);
  cursor:pointer;
  font:inherit;
  font-size:12.5px;
  font-weight:500;
  transition:opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ah-accept:hover{opacity:.88}
.mui-ah-accept:active{transform:scale(.97)}
.mui-ah-accept:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ah-accepted-check{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  border-radius:50%;
  background:var(--mui-green);
  color:var(--mui-primary-text);
  flex:none;
}
@media (prefers-reduced-motion: reduce){
  .mui-ah-arrow-line,.mui-ah-arrow-head,.mui-ah-spinner{animation:none!important}
  .mui-ah-accept,.mui-ah-file{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ah-accept:active{transform:none}
}
`;
