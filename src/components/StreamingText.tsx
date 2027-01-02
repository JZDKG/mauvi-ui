// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconCopy, IconRefresh } from "./icons";

export interface StreamingTextLabels {
  headerLabel?: string;
  doneBadge?: string;
  idleHint?: string;
  speedGroupAria?: string;
  speedSlow?: string;
  speedNormal?: string;
  speedFast?: string;
  rateUnit?: (rate: number) => string;
  copy?: string;
  copied?: string;
  copyFailedShort?: string;
  copyAria?: string;
  copiedAnnouncement?: string;
  copyFailedAnnouncement?: string;
  doneAnnouncement?: string;
  start?: string;
  pause?: string;
  resume?: string;
  replay?: string;
}

export interface StreamingTextProps {
  /** 正文，支持简化 markdown：**粗体** 与 `内联代码` */
  text?: string;
  /** 初始速度（词/秒，中文逐字计一词）；可用下方慢/中/快切换 */
  speed?: number;
  /** 挂载后自动开始流式输出，默认 true */
  autoStart?: boolean;
  /** 全部输出完成时回调一次（重播后再次完成会再回调） */
  onDone?: () => void;
  labels?: StreamingTextLabels;
}

const DEFAULT_LABELS: Required<StreamingTextLabels> = {
  headerLabel: "Mauvi · Streaming",
  doneBadge: "Done",
  idleHint: 'Click "Start" to preview word-by-word streaming',
  speedGroupAria: "Streaming speed",
  speedSlow: "Slow",
  speedNormal: "Med",
  speedFast: "Fast",
  rateUnit: (rate) => `${rate} words/s`,
  copy: "Copy",
  copied: "Copied",
  copyFailedShort: "Failed",
  copyAria: "Copy text",
  copiedAnnouncement: "Copied text",
  copyFailedAnnouncement: "Copy failed",
  doneAnnouncement: "Streaming finished",
  start: "Start",
  pause: "Pause",
  resume: "Resume",
  replay: "Replay",
};

const DEFAULT_TEXT =
  "Mauvi finished its health check: **all 3 executors are online** with zero backlog in the dispatch queue. The earlier build failure came from a `pnpm-lock.yaml` mismatch with `package.json`—dependencies were reinstalled automatically and **no manual action is needed**.";

const EASE_OUT = muiMotion.ease.out;
const PILL_SPRING = muiMotion.spring.snappy;

interface Token { text: string; bold: boolean; code: boolean }

let lastStreamCopyMsg = "";

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function normalizeSpeed(speed: number): number {
  return Number.isFinite(speed) && speed > 0 ? Math.max(1, speed) : 20;
}

/** 切分 markdown 段，再逐词分词：中文逐字、英文逐词、标点与空白随前一词 */
function tokenize(text: string): Token[] {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  const tokens: Token[] = [];
  const push = (t: Token) => {
    if (t.text === "\n") {
      tokens.push(t);
      return;
    }
    const prev = tokens[tokens.length - 1];
    const prevIsNewline = prev?.text === "\n";
    const punct = /^[，。！？；：、,.!?;:%)）」』…—·]+$/.test(t.text);
    const space = /^[ \t]+$/.test(t.text);
    const afterOpen = prev !== undefined && !prevIsNewline && /[（「『]$/.test(prev.text);
    if (prev && !prevIsNewline && prev.bold === t.bold && prev.code === t.code && (punct || space || afterOpen)) {
      prev.text += t.text;
    } else if (!space || (prev && !prevIsNewline)) {
      tokens.push(t);
    }
  };
  for (const seg of segments) {
    if (seg.length >= 3 && seg.startsWith("`") && seg.endsWith("`")) {
      // 内联代码整体出现，避免逐字底色断裂
      tokens.push({ text: seg.slice(1, -1), bold: false, code: true });
      continue;
    }
    const bold = seg.length >= 5 && seg.startsWith("**") && seg.endsWith("**");
    const body = bold ? seg.slice(2, -2) : seg;
    for (const w of body.match(/\r?\n|[A-Za-z0-9]+(?:[-_./][A-Za-z0-9]+)*|[ \t]+|./gsu) ?? []) {
      push({ text: w === "\r\n" ? "\n" : w, bold, code: false });
    }
  }
  return tokens;
}

export function StreamingText({
  text = DEFAULT_TEXT,
  speed = 20,
  autoStart = true,
  onDone,
  labels,
}: StreamingTextProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const labelsRef = useRef(L);
  labelsRef.current = L;
  const speeds = [
    { key: "slow", label: L.speedSlow, rate: 8 },
    { key: "normal", label: L.speedNormal, rate: 20 },
    { key: "fast", label: L.speedFast, rate: 48 },
  ] as const;
  const reduceMotion = useHydratedReducedMotion();
  const groupId = useId();
  const tokens = useMemo(() => tokenize(text), [text]);
  const plainText = useMemo(() => tokens.map((t) => t.text).join(""), [tokens]);

  const [count, setCount] = useState(() => (autoStart && reduceMotion ? tokens.length : 0));
  const [started, setStarted] = useState(autoStart);
  const [playing, setPlaying] = useState(() => autoStart && !reduceMotion);
  const [rate, setRate] = useState(() => normalizeSpeed(speed));
  const [runId, setRunId] = useState(0);
  const [prevSync, setPrevSync] = useState({ text, autoStart });
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [copyMsg, setCopyMsg] = useState("");
  const [doneMsg, setDoneMsg] = useState("");

  const doneRunIdRef = useRef(-1);
  const onDoneRef = useRef(onDone);
  const mountedRef = useRef(true);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  // text / autoStart 变化时在渲染期同步重置，避免旧 count 触发提前完成
  if (prevSync.text !== text || prevSync.autoStart !== autoStart) {
    setPrevSync({ text, autoStart });
    setCount(autoStart && reduceMotion ? tokens.length : 0);
    setStarted(autoStart);
    setPlaying(autoStart && !reduceMotion);
    setRunId((r) => r + 1);
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    setRate(normalizeSpeed(speed));
  }, [speed]);

  useEffect(() => {
    if (!started || !playing || tokens.length === 0) return;
    if (reduceMotion) {
      setCount(tokens.length);
      return;
    }
    const iv = setInterval(() => {
      setCount((c) => {
        const next = Math.min(tokens.length, c + 1);
        if (next >= tokens.length) clearInterval(iv);
        return next;
      });
    }, Math.max(12, 1000 / rate));
    return () => clearInterval(iv);
  }, [started, playing, rate, tokens.length, reduceMotion]);

  const done = count >= tokens.length && (tokens.length > 0 || started);
  useEffect(() => {
    if (done && started && doneRunIdRef.current !== runId) {
      doneRunIdRef.current = runId;
      setPlaying(false);
      setDoneMsg("");
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      doneTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setDoneMsg(labelsRef.current.doneAnnouncement);
      }, 30);
      onDoneRef.current?.();
    }
  }, [done, started, runId]);

  const replay = () => {
    if (reduceMotion) {
      setCount(tokens.length);
      setStarted(true);
      setPlaying(false);
    } else {
      setCount(0);
      setStarted(true);
      setPlaying(true);
    }
    if (doneTimerRef.current) {
      clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
    setDoneMsg("");
    setRunId((r) => r + 1);
  };

  const toggle = () => {
    if (!started) {
      setStarted(true);
      if (reduceMotion) {
        setCount(tokens.length);
        setPlaying(false);
      } else {
        setPlaying(true);
      }
      return;
    }
    setPlaying((p) => !p);
  };

  const copyText = async () => {
    if (!plainText) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(plainText);
      ok = true;
    } catch {
      ok = legacyCopy(plainText);
    }
    if (!mountedRef.current) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    setCopyState(ok ? "ok" : "fail");
    let msg = ok ? L.copiedAnnouncement : L.copyFailedAnnouncement;
    if (msg === lastStreamCopyMsg) msg += "\u00A0";
    lastStreamCopyMsg = msg;
    setCopyMsg("");
    rafRef.current = requestAnimationFrame(() => setCopyMsg(msg));
    copyTimerRef.current = setTimeout(() => {
      setCopyState("idle");
      setCopyMsg("");
    }, 1600);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={groupId}>
        <motion.div
          className="mui-anim mui-st"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="StreamingText" css={css} />
          <div className="mui-st-head">
            <span className="mui-st-model">
              <span className="mui-st-dot" aria-hidden="true" />
              {L.headerLabel}
            </span>
            <span className="mui-st-progress">
              <AnimatePresence initial={false}>
                {done && (
                  <motion.span
                    key="done"
                    className="mui-st-done"
                    initial={reduceMotion ? false : { opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
                  >
                    <IconCheck size={12} />
                    {L.doneBadge}
                  </motion.span>
                )}
              </AnimatePresence>
              <span>{count} / {tokens.length}</span>
            </span>
          </div>

          <div className="mui-st-body">
            {tokens.slice(0, count).map((t, i) =>
              t.text === "\n" ? (
                <br key={i} />
              ) : t.code ? (
                <code key={i} className="mui-st-w mui-st-code">{t.text}</code>
              ) : (
                <span key={i} className={`mui-st-w${t.bold ? " mui-st-bold" : ""}`}>{t.text}</span>
              ),
            )}
            {started && (
              <span
                className={`mui-st-cursor${done ? " is-done" : ""}`}
                aria-hidden="true"
              />
            )}
            {!started && <span className="mui-st-hint">{L.idleHint}</span>}
          </div>

          <div className="mui-st-controls">
            <div className="mui-st-seg" role="group" aria-label={L.speedGroupAria}>
              {speeds.map((s) => {
                const active = rate === s.rate;
                return (
                  <button
                    key={s.key}
                    type="button"
                    className={`mui-st-seg-btn${active ? " active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setRate(s.rate)}
                  >
                    {active && (
                      <motion.span
                        className="mui-st-seg-pill"
                        layoutId="speed-pill"
                        transition={reduceMotion ? { duration: 0 } : PILL_SPRING}
                        aria-hidden="true"
                      />
                    )}
                    <span className="mui-st-seg-label">{s.label}</span>
                  </button>
                );
              })}
            </div>
            <span className="mui-st-rate">{L.rateUnit(rate)}</span>
            <span className="mui-st-spacer" />
            <div className="mui-st-actions">
              <button
                type="button"
                className={`mui-st-btn mui-st-copy-btn${copyState === "ok" ? " is-copied" : copyState === "fail" ? " is-failed" : ""}`}
                onClick={() => void copyText()}
                aria-label={copyState === "ok" ? L.copiedAnnouncement : copyState === "fail" ? L.copyFailedAnnouncement : L.copyAria}
              >
                {copyState === "ok" ? <IconCheck size={13} /> : <IconCopy size={13} />}
                <span>{copyState === "ok" ? L.copied : copyState === "fail" ? L.copyFailedShort : L.copy}</span>
              </button>
              <button type="button" className="mui-st-btn" disabled={done} onClick={toggle}>
                {!started ? L.start : playing ? L.pause : L.resume}
              </button>
              <button type="button" className="mui-st-btn mui-st-btn-primary" onClick={replay}>
                <IconRefresh size={13} />
                {L.replay}
              </button>
            </div>
            <span className="mui-st-sr" role="status">{copyMsg}</span>
            <span className="mui-st-sr" role="status">{doneMsg}</span>
          </div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-st{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:16px 18px;font:13.5px/1.7 var(--mui-font);color:var(--mui-text)}
.mui-st-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-st-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:20px;margin-bottom:10px}
.mui-st-model{display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:var(--mui-weight-strong);letter-spacing:.01em;color:var(--mui-muted)}
.mui-st-dot{width:6px;height:6px;border-radius:1.5px;background:#f97316;flex:none}
.mui-st-progress{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-st-done{display:inline-flex;align-items:center;gap:3px;color:var(--mui-green-text);font-weight:var(--mui-weight-strong)}
.mui-st-body{min-height:72px;white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-st-w{display:inline-block;max-width:100%;white-space:pre-wrap}
@media (prefers-reduced-motion: no-preference){
  .mui-st-w{animation:mui-st-word var(--mui-dur-base) var(--mui-ease-out) both}
}
@keyframes mui-st-word{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}
.mui-st-bold{font-weight:var(--mui-weight-strong)}
.mui-st-code{padding:1px 6px;margin:0 1px;border:1px solid var(--mui-border);border-radius:6px;background:var(--mui-surface-2);font:12px/1.5 var(--mui-mono);vertical-align:1px}
.mui-st-cursor{display:inline-block;width:7px;height:14px;margin-left:2px;border-radius:1.5px;background:var(--mui-text);vertical-align:-2px;opacity:1;pointer-events:none;transition:opacity var(--mui-dur-base) var(--mui-ease-out)}
@media (prefers-reduced-motion: no-preference){
  .mui-st-cursor:not(.is-done){animation:mui-st-blink 1s steps(1) infinite}
}
.mui-st-cursor.is-done{opacity:0;animation:none}
@keyframes mui-st-blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.mui-st-hint{color:var(--mui-muted)}
.mui-st-controls{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid var(--mui-border)}
.mui-st-seg{display:inline-flex;padding:2px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-surface)}
.mui-st-seg-btn{position:relative;min-height:24px;padding:2px 11px;border:0;border-radius:6px;background:transparent;font:12.5px var(--mui-font);color:var(--mui-muted);cursor:pointer;transition:color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-st-seg-btn:hover{color:var(--mui-text)}
.mui-st-seg-btn:active{transform:scale(.97)}
.mui-st-seg-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-st-seg-btn.active{color:var(--mui-text);font-weight:var(--mui-weight-strong)}
.mui-st-seg-pill{position:absolute;inset:0;border-radius:6px;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);z-index:0}
.mui-st-seg-label{position:relative;z-index:1}
.mui-st-rate{font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-st-spacer{flex:1;min-width:4px}
.mui-st-actions{display:inline-flex;align-items:center;gap:6px}
.mui-st-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:28px;padding:0 11px;border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);font:12.5px var(--mui-font);font-weight:var(--mui-weight-medium);color:var(--mui-text);white-space:nowrap;cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-st-btn:hover:not(:disabled){background:var(--mui-surface);border-color:var(--mui-border-strong)}
.mui-st-btn:active:not(:disabled){transform:scale(.97)}
.mui-st-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-st-btn:disabled{color:var(--mui-faint);cursor:default}
.mui-st-copy-btn.is-copied{color:var(--mui-green-text);border-color:var(--mui-green-soft);background:var(--mui-green-soft)}
.mui-st-copy-btn.is-failed{color:var(--mui-red);border-color:var(--mui-red-soft);background:var(--mui-red-soft)}
.mui-st-btn-primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-st-btn-primary:hover:not(:disabled){background:var(--mui-primary);border-color:var(--mui-primary);opacity:.86}
`;
