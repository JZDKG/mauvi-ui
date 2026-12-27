import { useEffect, useState } from "react";
import { muiTokens } from "./shared";

export interface ThinkingLoaderProps {
  /** 阶段文案，轮换展示 */
  phases?: string[];
  /** 完成态：变对勾并停留 */
  done?: boolean;
  doneText?: string;
  /** 每阶段停留毫秒 */
  intervalMs?: number;
}

export function ThinkingLoader({
  phases = ["正在思考", "读取上下文", "规划下一步", "调用工具"],
  done = false,
  doneText = "完成",
  intervalMs = 1600,
}: ThinkingLoaderProps) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % phases.length), intervalMs);
    return () => clearInterval(t);
  }, [done, phases.length, intervalMs]);

  return (
    <span className={`mui-anim mui-think ${done ? "done" : ""}`} role="status" aria-live="polite">
      <style>{muiTokens + css}</style>
      <span className="mui-think-icon" aria-hidden>
        {done ? (
          <svg viewBox="0 0 16 16" width="15" height="15"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mui-think-tick" /></svg>
        ) : (
          <svg viewBox="0 0 16 16" width="15" height="15" className="mui-think-spin">
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={i} x1="8" y1="1.5" x2="8" y2="4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${i * 45} 8 8)`} opacity={0.25 + (i / 8) * 0.75} />
            ))}
          </svg>
        )}
      </span>
      <span className="mui-think-text" key={done ? "done" : idx}>{done ? doneText : phases[idx]}</span>
      {!done && <span className="mui-think-dots" aria-hidden><i /><i /><i /></span>}
    </span>
  );
}

const css = `
.mui-think{display:inline-flex;align-items:center;gap:8px;padding:7px 14px 7px 11px;border:1px solid var(--mui-border);border-radius:99px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13.5px/1.4 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--mui-muted);transition:color .3s,border-color .3s}
.mui-think.done{color:var(--mui-green);border-color:var(--mui-green-soft)}
.mui-think-icon{display:grid;place-items:center;color:var(--mui-accent)}
.mui-think.done .mui-think-icon{color:var(--mui-green)}
.mui-think-spin{animation:mui-rot 1s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-think-tick{stroke-dasharray:16;stroke-dashoffset:16;animation:mui-tick .45s ease forwards}
@keyframes mui-tick{to{stroke-dashoffset:0}}
.mui-think-text{background:linear-gradient(90deg,var(--mui-muted) 30%,var(--mui-text) 50%,var(--mui-muted) 70%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mui-think-in .4s ease both,mui-think-shine 2.2s linear infinite}
.mui-think.done .mui-think-text{background:none;color:var(--mui-green);-webkit-background-clip:initial}
@keyframes mui-think-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes mui-think-shine{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-think-dots{display:inline-flex;gap:3px}
.mui-think-dots i{width:4px;height:4px;border-radius:50%;background:var(--mui-faint);animation:mui-dot 1.2s ease-in-out infinite}
.mui-think-dots i:nth-child(2){animation-delay:.15s}.mui-think-dots i:nth-child(3){animation-delay:.3s}
@keyframes mui-dot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-2.5px)}}
`;
