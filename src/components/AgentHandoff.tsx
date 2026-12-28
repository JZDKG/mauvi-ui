import { useEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconAlert, IconArcSpinner, IconCheck, IconFile } from "./icons";

export interface HandoffAgent {
  name: string;
  role?: string;
  /** 头像色块颜色，CSS 颜色值 */
  color?: string;
}

export type HandoffStatus = "pending" | "accepted";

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
}

const DEFAULT_FROM: HandoffAgent = { name: "研究 Agent", role: "调研与规划", color: "var(--mui-purple)" };
const DEFAULT_TO: HandoffAgent = { name: "编码 Agent", role: "实现与测试", color: "var(--mui-blue)" };
const DEFAULT_GOAL = "按调研结论实现四个新组件，并保证类型检查通过后交付展示页。";
const DEFAULT_CONTEXT = [
  "已确认组件风格：白卡发丝边、状态色走 token",
  "目标目录 src/components/，不改 App.tsx 与 index.ts",
  "文案使用中文，交互需有入场与状态动画",
];
const DEFAULT_FILES = ["ContextUsage.tsx", "AgentBoard.tsx", "AgentCheckpoints.tsx", "AgentHandoff.tsx"];
const DEFAULT_MISSING = ["调研阶段的原始对话记录", "用户对配色的口头偏好"];

function AgentSide({ agent, fallbackColor }: { agent: HandoffAgent; fallbackColor: string }) {
  return (
    <div className="mui-ah-agent">
      <span
        className="mui-ah-avatar"
        style={{ background: agent.color ?? fallbackColor }}
        aria-hidden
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
}: AgentHandoffProps) {
  const [status, setStatus] = useState<HandoffStatus>(statusProp ?? "pending");
  const statusRef = useRef<HandoffStatus>(status);
  statusRef.current = status;
  const acceptedTextRef = useRef<HTMLSpanElement>(null);
  // 父级改 status 时同步；内部推进不被静态 prop 覆盖
  useEffect(() => {
    if (statusProp !== undefined) {
      statusRef.current = statusProp;
      setStatus(statusProp);
    }
  }, [statusProp]);

  const accept = () => {
    if (statusRef.current === "accepted") return;
    statusRef.current = "accepted";
    setStatus("accepted");
    onAccept?.();
    requestAnimationFrame(() => acceptedTextRef.current?.focus());
  };

  return (
    <div className="mui-anim mui-ah">
      <style>{muiTokens + css}</style>

      <div className="mui-ah-flow">
        <AgentSide agent={from} fallbackColor="var(--mui-purple)" />
        <span className={`mui-ah-arrow ${status === "accepted" ? "done" : ""}`} role="img" aria-label="交接给">
          <span className="mui-ah-arrow-line" aria-hidden />
          <span className="mui-ah-arrow-head" aria-hidden />
        </span>
        <AgentSide agent={to} fallbackColor="var(--mui-blue)" />
      </div>

      <div className="mui-ah-section">
        <div className="mui-ah-section-title">交接目标</div>
        <p className="mui-ah-goal">{goal}</p>
      </div>

      {contextItems.length > 0 && (
        <div className="mui-ah-section">
          <div className="mui-ah-section-title">已传递上下文</div>
          <ul className="mui-ah-context">
            {contextItems.map((item, i) => (
              <li key={`${item}-${i}`} style={{ animationDelay: `${i * 40}ms` }}>
                <span className="mui-ah-check"><IconCheck size={11} /></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {files.length > 0 && (
        <div className="mui-ah-section">
          <div className="mui-ah-section-title">交接文件</div>
          <div className="mui-ah-files">
            {files.map((f, i) => (
              <span key={`${f}-${i}`} className="mui-ah-file">
                <IconFile size={13} />
                {f}
              </span>
            ))}
          </div>
        </div>
      )}

      {missing.length > 0 && (
        <div className="mui-ah-missing" role="note">
          <IconAlert size={15} />
          <div>
            <div className="mui-ah-missing-title">以下内容未能传递</div>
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
          {status === "pending" ? (
            <span className="mui-ah-status-inner" key="pending">
              <IconArcSpinner size={16} className="mui-ah-spinner" />
              <span className="mui-ah-status-text">等待接收…</span>
            </span>
          ) : (
            <span className="mui-ah-status-inner" key="accepted">
              <span className="mui-ah-accepted-check" aria-hidden><IconCheck size={13} /></span>
              <span
                ref={acceptedTextRef}
                tabIndex={-1}
                className="mui-ah-status-text accepted"
              >
                已接收，开始执行
              </span>
            </span>
          )}
        </div>
        {status === "pending" && (
          <button type="button" className="mui-ah-accept" onClick={accept}>
            模拟接收
          </button>
        )}
      </div>
    </div>
  );
}

const css = `
.mui-ah,.mui-ah *{box-sizing:border-box}
.mui-ah{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ah-in .25s ease-out both}
@keyframes mui-ah-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ah-flow{display:flex;align-items:center;gap:12px}
.mui-ah-agent{display:flex;align-items:center;gap:9px;flex:0 1 auto;min-width:0}
.mui-ah-avatar{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;color:#fff;font-size:15px;font-weight:700;flex:none}
.mui-ah-agent-text{display:flex;flex-direction:column;min-width:0}
.mui-ah-agent-name{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-agent-role{font-size:12px;color:var(--mui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-ah-arrow{position:relative;flex:1;min-width:36px;height:14px}
.mui-ah-arrow-line{position:absolute;left:0;right:7px;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:repeating-linear-gradient(90deg,var(--mui-blue) 0 6px,transparent 6px 12px);background-size:12px 2px;animation:mui-ah-flow .7s linear infinite;transition:opacity .2s ease-out}
@keyframes mui-ah-flow{to{background-position-x:12px}}
.mui-ah-arrow-head{position:absolute;right:0;top:50%;width:8px;height:8px;margin-top:-5px;border-top:2px solid var(--mui-blue);border-right:2px solid var(--mui-blue);transform:rotate(45deg);animation:mui-ah-slide 1.4s ease-out infinite}
@keyframes mui-ah-slide{0%,100%{transform:rotate(45deg) translate(0,0)}50%{transform:rotate(45deg) translate(2px,-2px)}}
.mui-ah-arrow.done .mui-ah-arrow-line{animation:none;background:var(--mui-green)}
.mui-ah-arrow.done .mui-ah-arrow-head{animation:none;border-color:var(--mui-green)}
.mui-ah-section{margin-top:14px}
.mui-ah-section-title{font-size:12px;font-weight:600;color:var(--mui-muted);margin-bottom:6px}
.mui-ah-goal{margin:0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}
.mui-ah-context{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.mui-ah-context li{display:flex;align-items:flex-start;gap:8px;font-size:13px;animation:mui-ah-in .22s ease-out both}
.mui-ah-context li span:last-child{min-width:0;overflow-wrap:anywhere}
.mui-ah-check{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;margin-top:1px;border-radius:50%;background:var(--mui-green-soft);color:var(--mui-green);flex:none}
.mui-ah-files{display:flex;flex-wrap:wrap;gap:6px}
.mui-ah-file{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 9px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface);font-family:var(--mui-mono);font-size:12px;overflow-wrap:anywhere;transition:border-color .15s ease-out}
.mui-ah-file:hover{border-color:var(--mui-border-strong)}
.mui-ah-file svg{color:var(--mui-icon);flex:none}
.mui-ah-missing{display:flex;gap:9px;margin-top:14px;padding:10px 12px;border-radius:10px;background:var(--mui-amber-soft);font-size:13px}
.mui-ah-missing > div{min-width:0;overflow-wrap:anywhere}
.mui-ah-missing svg{flex:none;margin-top:1px}
.mui-ah-missing-title{font-weight:600}
.mui-ah-missing ul{margin:2px 0 0;padding-left:16px;color:var(--mui-muted)}
.mui-ah-footer{display:flex;align-items:center;gap:9px;margin-top:16px;padding-top:13px;border-top:1px solid var(--mui-border)}
.mui-ah-status-wrap{flex:1;min-width:0}
.mui-ah-status-inner{display:flex;align-items:center;gap:9px;min-width:0;animation:mui-ah-in .22s ease-out both}
.mui-ah-spinner{animation:mui-ah-spin .8s linear infinite;flex:none}
@keyframes mui-ah-spin{to{transform:rotate(360deg)}}
.mui-ah-status-text{min-width:0;font-size:13px;color:var(--mui-muted);overflow-wrap:anywhere}
.mui-ah-status-text.accepted{color:var(--mui-green-text);font-weight:600;border-radius:4px}
.mui-ah-status-text.accepted:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ah-accept{flex:none;white-space:nowrap;height:30px;padding:0 12px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;transition:border-color .15s ease-out,transform .15s ease-out}
.mui-ah-accept:hover{border-color:var(--mui-border-strong)}
.mui-ah-accept:active{transform:scale(.97)}
.mui-ah-accept:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ah-accepted-check{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:var(--mui-green);color:var(--mui-primary-text);flex:none;animation:mui-ah-pop .3s ease-out both}
@keyframes mui-ah-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.18);opacity:1}100%{transform:scale(1)}}
`;
