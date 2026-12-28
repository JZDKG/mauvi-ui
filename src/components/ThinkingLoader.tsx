import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { muiTokens } from "./shared";

export interface ThinkingLoaderProps {
  phases?: string[];
  done?: boolean;
  doneText?: string;
  intervalMs?: number;
}

export function ThinkingLoader({
  phases = ["正在思考", "读取上下文", "规划下一步", "调用工具"],
  done = false,
  doneText = "完成",
  intervalMs = 1800,
}: ThinkingLoaderProps) {
  const [idx, setIdx] = useState(0);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const measureRef = useRef<HTMLSpanElement>(null);
  const safeIdx = phases.length > 0 ? idx % phases.length : 0;
  const label = done ? doneText : phases.length > 0 ? phases[safeIdx] : "";
  const trackKey = done ? "done" : `${safeIdx}-${label}`;
  const safeInterval = Number.isFinite(intervalMs) && intervalMs > 0 ? intervalMs : 1800;

  useEffect(() => {
    if (done || phases.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % phases.length), safeInterval);
    return () => clearInterval(t);
  }, [done, phases.length, safeInterval]);

  useLayoutEffect(() => {
    if (measureRef.current) setWidth(measureRef.current.offsetWidth);
  }, [label]);

  return (
    <span className={`mui-anim mui-think ${done ? "done" : ""}`} role="status" aria-live="polite">
      <style>{muiTokens + css}</style>
      <span className="mui-think-icon" aria-hidden>
        {done ? (
          <svg viewBox="0 0 16 16" width="14" height="14">
            <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mui-think-tick" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="14" height="14" className="mui-think-spin">
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={i} x1="8" y1="1.6" x2="8" y2="4.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" transform={`rotate(${i * 45} 8 8)`} opacity={0.18 + (i / 8) * 0.82} />
            ))}
          </svg>
        )}
      </span>
      <span className="mui-think-viewport" style={{ width }}>
        <span className="mui-think-track" key={trackKey}>
          <span className="mui-think-text">{label}</span>
        </span>
      </span>
      <span ref={measureRef} className="mui-think-measure" aria-hidden>{label}</span>
    </span>
  );
}

const css = `
.mui-think{position:relative;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px 0 10px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-bg);box-shadow:var(--mui-shadow);font:13px/1.4 var(--mui-font);color:var(--mui-muted);transition:color .2s ease-out}
.mui-think.done{color:var(--mui-green-text)}
.mui-think-icon{display:grid;place-items:center;color:#8aa5c4}
[data-theme="dark"] .mui-think-icon{color:#7d94b5}
.mui-think.done .mui-think-icon{color:var(--mui-green)}
.mui-think-spin{animation:mui-rot .9s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-think-tick{stroke-dasharray:16;stroke-dashoffset:0}
@media (prefers-reduced-motion: no-preference){
  .mui-think-tick{stroke-dashoffset:16;animation:mui-tick .35s ease-out forwards}
}
@keyframes mui-tick{to{stroke-dashoffset:0}}
.mui-think-viewport{display:inline-block;height:18px;overflow:hidden;transition:width .2s ease-out}
.mui-think-track{display:block;animation:mui-think-roll .28s ease-out both}
@keyframes mui-think-roll{from{opacity:0;transform:translateY(10px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-think-text{display:block;white-space:nowrap;background:linear-gradient(90deg,var(--mui-muted) 35%,var(--mui-text) 50%,var(--mui-muted) 65%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mui-shine 1.8s linear infinite}
.mui-think.done .mui-think-text{background:none;color:var(--mui-green-text);-webkit-background-clip:initial;background-clip:initial;animation:none}
@media (prefers-reduced-motion: reduce){
  .mui-think-text{background:none;color:var(--mui-muted);-webkit-background-clip:initial;background-clip:initial;animation:none}
}
@media (forced-colors: active){
  .mui-think-text{background:none;color:CanvasText;-webkit-background-clip:initial;background-clip:initial;animation:none}
}
@keyframes mui-shine{from{background-position:200% 0}to{background-position:-200% 0}}
.mui-think-measure{position:absolute;visibility:hidden;white-space:nowrap;font:inherit;pointer-events:none}
`;
