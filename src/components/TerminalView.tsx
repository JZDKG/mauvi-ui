// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconChevronDown, IconCopy, IconRefresh, IconX } from "./icons";
import { BeforeUpdate } from "./before-update.js";

export type TerminalLineType = "command" | "output";

export interface TerminalLine {
  type: TerminalLineType;
  /** 支持 ANSI 转义（如 \x1b[32m…\x1b[0m）或简写标记（如 [32m…[0m） */
  text: string;
}

export interface TerminalViewLabels {
  stop?: string;
  run?: string;
  replay?: string;
  expand?: string;
  collapse?: string;
  expandAria?: string;
  collapseAria?: string;
  copy?: string;
  copied?: string;
  copyFailedShort?: string;
  copyAll?: string;
  copiedAll?: string;
  copyFailed?: string;
  outputRegionAria?: (title: string) => string;
  idleHint?: string;
  jumpToBottom?: string;
  interruptedLine?: string;
  readyAnnouncement?: string;
  startedAnnouncement?: string;
  completedAnnouncement?: string;
  interruptedAnnouncement?: string;
}

export interface TerminalViewProps {
  title?: string;
  /** 追加同一脚本时续播，替换时按 autoPlay 重新开始；复制仅包含当前已显示的输出。 */
  lines?: TerminalLine[];
  /** lines 的别名，二选一 */
  script?: TerminalLine[];
  autoPlay?: boolean;
  onStop?: () => void;
  labels?: TerminalViewLabels;
}

const DEFAULT_LABELS: Required<TerminalViewLabels> = {
  stop: "Stop",
  run: "Run",
  replay: "Replay",
  expand: "Expand",
  collapse: "Collapse",
  expandAria: "Expand terminal height",
  collapseAria: "Collapse terminal height",
  copy: "Copy",
  copied: "Copied",
  copyFailedShort: "Failed",
  copyAll: "Copy all output",
  copiedAll: "Copied all output",
  copyFailed: "Copy failed",
  outputRegionAria: (title) => `${title} terminal output`,
  idleHint: 'Click "Run" to start',
  jumpToBottom: "Jump to bottom",
  interruptedLine: "^C Interrupted",
  readyAnnouncement: "Terminal output ready",
  startedAnnouncement: "Terminal execution started",
  completedAnnouncement: "Terminal execution completed",
  interruptedAnnouncement: "Execution interrupted",
};

const ESC = "\x1b";
const DEFAULT_LINES: TerminalLine[] = [
  { type: "command", text: "cd ~/workspace/mauvi-ui && npx tsc --noEmit" },
  { type: "output", text: `${ESC}[32m✓${ESC}[0m Typecheck passed with 0 errors` },
  { type: "command", text: "pnpm build" },
  { type: "output", text: `${ESC}[36mvite v6.0.7${ESC}[0m building for production…` },
  { type: "output", text: `${ESC}[33m⚠${ESC}[0m Some chunks are larger than 500 kB after minification` },
  { type: "output", text: "dist/assets/index.js  412.38 kB │ gzip: 128.04 kB" },
  { type: "output", text: `${ESC}[32m✓ built in 2.41s${ESC}[0m` },
  { type: "command", text: "git push origin main" },
  { type: "output", text: `${ESC}[34m→${ESC}[0m Pushed to JZDKG/mauvi-ui (main)` },
  { type: "output", text: `${ESC}[31m✗${ESC}[0m Waiting for gh-pages deployment webhook…` },
];

const ANSI_COLORS: Record<number, string> = {
  30: "#525252", 31: "#f87171", 32: "#4ade80", 33: "#fbbf24",
  34: "#60a5fa", 35: "#c084fc", 36: "#22d3ee", 37: "#e5e5e5",
  90: "#737373", 91: "#fca5a5", 92: "#86efac", 93: "#fcd34d",
  94: "#93c5fd", 95: "#d8b4fe", 96: "#67e8f9", 97: "#ffffff",
};

const SGR_RE = /(?:\x1b\[([0-9;]*)m|\[([0-9;]+)m)/g;
const NON_SGR_RE = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-9;?]*[ -/]*[@-ln-~]/g;
const EASE_OUT = muiMotion.ease.out;

let lastTermCopyMsg = "";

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

/** 把含 ANSI 转义的文本解析成带颜色的 span 序列，同时剔除非 SGR 控制码 */
function renderAnsi(raw: string): ReactNode {
  const text = raw.replace(NON_SGR_RE, "");
  const parts: ReactNode[] = [];
  let color: string | undefined;
  let bold = false;
  let dim = false;
  let italic = false;
  let underline = false;
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(SGR_RE)) {
    const start = m.index ?? 0;
    if (start > last) {
      parts.push(
        <span
          key={key++}
          style={{
            color,
            fontWeight: bold ? 700 : undefined,
            opacity: dim ? 0.65 : undefined,
            fontStyle: italic ? "italic" : undefined,
            textDecoration: underline ? "underline" : undefined,
          }}
        >
          {text.slice(last, start)}
        </span>,
      );
    }
    const params = m[1] ?? m[2] ?? "0";
    for (const codeStr of (params || "0").split(";")) {
      const code = Number(codeStr);
      if (code === 0) {
        color = undefined;
        bold = false;
        dim = false;
        italic = false;
        underline = false;
      } else if (code === 1) bold = true;
      else if (code === 2) dim = true;
      else if (code === 3) italic = true;
      else if (code === 4) underline = true;
      else if (code === 22) { bold = false; dim = false; }
      else if (code === 23) italic = false;
      else if (code === 24) underline = false;
      else if (code === 39) color = undefined;
      else if (ANSI_COLORS[code]) color = ANSI_COLORS[code];
    }
    last = start + m[0].length;
  }
  if (last < text.length) {
    parts.push(
      <span
        key={key++}
        style={{
          color,
          fontWeight: bold ? 700 : undefined,
          opacity: dim ? 0.65 : undefined,
          fontStyle: italic ? "italic" : undefined,
          textDecoration: underline ? "underline" : undefined,
        }}
      >
        {text.slice(last)}
      </span>,
    );
  }
  return parts;
}

const stripAnsi = (text: string) => text.replace(NON_SGR_RE, "").replace(SGR_RE, "");

type Phase = "idle" | "running" | "done" | "stopped";

export function TerminalView({
  title = "mauvi-ui — zsh",
  lines,
  script,
  autoPlay = true,
  onStop,
  labels,
}: TerminalViewProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const labelsRef = useRef(L);
  labelsRef.current = L;
  const reduceMotion = useHydratedReducedMotion();
  const source = lines ?? script ?? DEFAULT_LINES;
  const playback = useRef<{
    source: TerminalLine[];
    runId: number;
    autoPlay: boolean;
    reduceMotion: boolean | null;
  } | null>(null);
  const bodyId = useId();

  const [shown, setShown] = useState<TerminalLine[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [phaseMsg, setPhaseMsg] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [nearBottom, setNearBottom] = useState(true);
  const [runId, setRunId] = useState(0);

  const mountedRef = useRef(true);
  const tokenRef = useRef(0);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  // 上次检查或设置位置时的底部；设为 0 表示下次更新时重新跟随。
  const endRef = useRef(0);

  const clearPlayTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current.clear();
  };

  const announcePhase = (msg: string) => {
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    setPhaseMsg("");
    phaseTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setPhaseMsg(msg);
    }, 30);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      playback.current = null;
      tokenRef.current++;
      clearPlayTimers();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // 播放：命令逐字打字，输出逐行出现；reduced-motion 时直接呈现完整结果
  useEffect(() => {
    const prev = playback.current;
    const manual = runId !== (prev?.runId ?? 0);
    const continuing = prev && !manual && autoPlay === prev.autoPlay && reduceMotion === prev.reduceMotion
      && (prev.source === source || (prev.source.length <= source.length && prev.source.every((line, i) =>
        line.type === source[i].type && line.text === source[i].text,
      )));
    playback.current = { source, runId, autoPlay, reduceMotion };
    // 运行中的循环读取最新脚本；内容相同的内联数组或末尾追加不应重启计时。
    if (continuing && (prev.source.length === source.length || phase !== "done")) return;
    const start = continuing ? prev.source.length : 0;
    const token = ++tokenRef.current;
    clearPlayTimers();
    if (!manual && !autoPlay && !continuing) {
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      setPhaseMsg("");
      setShown([]);
      setPhase("idle");
      return;
    }
    const alive = () => tokenRef.current === token;
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = setTimeout(() => {
          timersRef.current.delete(id);
          resolve();
        }, ms);
        timersRef.current.add(id);
      });

    if (!start) {
      endRef.current = 0;
      setNearBottom(true);
    }

    if (source.length === 0) {
      setShown([]);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      setPhaseMsg("");
      setPhase("done");
      return;
    }

    if (reduceMotion) {
      setShown(source.map((l) => (l.type === "command" ? { type: "command", text: stripAnsi(l.text) } : l)));
      setPhase("done");
      announcePhase(labelsRef.current.readyAnnouncement);
      return;
    }

    if (!start) setShown([]);
    setPhase("running");
    announcePhase(labelsRef.current.startedAnnouncement);
    void (async () => {
      if (!start) await sleep(220);
      for (let index = start; alive(); index++) {
        const line = playback.current?.source[index];
        if (!line) break;
        if (line.type === "command") {
          const chars = Array.from(stripAnsi(line.text));
          if (chars.length === 0) {
            setShown((prev) => [...prev, { type: "command", text: "" }]);
          } else {
            for (let i = 1; i <= chars.length; i++) {
              if (!alive()) return;
              const partial = chars.slice(0, i).join("");
              setShown((prev) => {
                const next = [...prev];
                if (next.length && next[next.length - 1].type === "command" && i > 1) {
                  next[next.length - 1] = { type: "command", text: partial };
                } else if (i === 1) {
                  next.push({ type: "command", text: partial });
                }
                return next;
              });
              await sleep(24);
            }
          }
          await sleep(280);
        } else {
          if (!alive()) return;
          setShown((prev) => [...prev, line]);
          await sleep(170);
        }
      }
      if (alive()) {
        setPhase("done");
        announcePhase(labelsRef.current.completedAnnouncement);
      }
    })();

    // 清理由新一轮播放、停止或卸载执行，追加行不终止当前循环。
  }, [source, phase, runId, autoPlay, reduceMotion]);

  // 滚动事件晚一帧才到，所以直接比较实际位置来判断用户是否离开底部。
  // 展开动画会把位置钳制到新的底部，这仍然算在底部。
  const track = () => {
    const el = bodyRef.current;
    if (!el) return;
    const bottom = el.scrollHeight - el.clientHeight;
    nearBottomRef.current = Math.min(endRef.current, bottom) - el.scrollTop < 28;
    if (!nearBottomRef.current) endRef.current = bottom;
  };

  // 仅当用户未向上滚动时自动滚到底；须在下一个滚动事件之前完成，否则新输出会被当成离开底部
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el || !nearBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
    endRef.current = el.scrollHeight - el.clientHeight;
  }, [shown, phase]);

  const handleScroll = () => {
    const el = bodyRef.current;
    if (!el) return;
    endRef.current = el.scrollHeight - el.clientHeight;
    track();
    setNearBottom(nearBottomRef.current);
  };

  const scrollToBottom = () => {
    const el = bodyRef.current;
    if (!el) return;
    // 平滑滚动的目标是点击时的底部，输出过程中会落后，所以直接跳过去。
    const smooth = !reduceMotion && phase !== "running";
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    endRef.current = 0;
    setNearBottom(true);
  };

  const stop = () => {
    if (phase !== "running") return;
    tokenRef.current++;
    clearPlayTimers();
    setPhase("stopped");
    setShown((prev) => [
      ...prev,
      { type: "output", text: `${ESC}[31m${L.interruptedLine}${ESC}[0m` },
    ]);
    announcePhase(L.interruptedAnnouncement);
    onStop?.();
  };

  const replay = () => setRunId((id) => id + 1);

  const copyAll = async () => {
    const text = shown
      .map((l) => (l.type === "command" ? `$ ${stripAnsi(l.text)}` : stripAnsi(l.text)))
      .join("\n");
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    if (!mountedRef.current) return;
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    setCopyState(ok ? "ok" : "fail");
    let msg = ok ? L.copiedAll : L.copyFailed;
    if (msg === lastTermCopyMsg) msg += "\u00A0";
    lastTermCopyMsg = msg;
    setStatusMsg("");
    rafRef.current = requestAnimationFrame(() => setStatusMsg(msg));
    copyTimerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMsg("");
    }, 1600);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="mui-anim mui-tv"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="TerminalView" css={css} />
        <BeforeUpdate run={track} />
        <div className="mui-tv-head">
          <span className="mui-tv-dots" aria-hidden="true">
            <i className="r" />
            <i className="y" />
            <i className="g" />
          </span>
          <span className="mui-tv-title" title={title}>{title}</span>
          <span className="mui-tv-actions">
            <AnimatePresence initial={false}>
              {phase === "running" && (
                <motion.button
                  key="stop"
                  type="button"
                  className="mui-tv-btn mui-tv-btn-stop"
                  onClick={stop}
                  title={L.stop}
                  aria-label={L.stop}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                >
                  <IconX size={13} />
                  <span className="mui-tv-btn-label">{L.stop}</span>
                </motion.button>
              )}
            </AnimatePresence>
            <button
              type="button"
              className="mui-tv-btn"
              onClick={replay}
              title={phase === "idle" ? L.run : L.replay}
              aria-label={phase === "idle" ? L.run : L.replay}
            >
              <IconRefresh size={13} />
              <span className="mui-tv-btn-label">{phase === "idle" ? L.run : L.replay}</span>
            </button>
            <button
              type="button"
              className="mui-tv-btn"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-controls={bodyId}
              title={expanded ? L.collapse : L.expand}
              aria-label={expanded ? L.collapseAria : L.expandAria}
            >
              <motion.span
                className="mui-tv-icon-wrap"
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
                aria-hidden="true"
              >
                <IconChevronDown size={13} />
              </motion.span>
              <span className="mui-tv-btn-label">{expanded ? L.collapse : L.expand}</span>
            </button>
            <button
              type="button"
              className={`mui-tv-btn${copyState === "ok" ? " is-copied" : copyState === "fail" ? " is-failed" : ""}`}
              disabled={shown.length === 0}
              onClick={() => void copyAll()}
              title={copyState === "fail" ? L.copyFailed : copyState === "ok" ? L.copied : L.copyAll}
              aria-label={copyState === "ok" ? L.copiedAll : copyState === "fail" ? L.copyFailed : L.copyAll}
            >
              <AnimatePresence mode="wait" initial={false}>
                {copyState === "ok" ? (
                  <motion.span
                    key="ok"
                    className="mui-tv-icon-wrap"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.12 }}
                    aria-hidden="true"
                  >
                    <IconCheck size={13} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    className="mui-tv-icon-wrap"
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.12 }}
                    aria-hidden="true"
                  >
                    <IconCopy size={13} />
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="mui-tv-btn-label">
                {copyState === "ok" ? L.copied : copyState === "fail" ? L.copyFailedShort : L.copy}
              </span>
            </button>
            <span className="mui-tv-sr" role="status">{statusMsg}</span>
            <span className="mui-tv-sr" role="status">{phaseMsg}</span>
          </span>
        </div>

        <div className="mui-tv-stage">
          <motion.div
            id={bodyId}
            className="mui-tv-body"
            ref={bodyRef}
            role="region"
            aria-label={L.outputRegionAria(title)}
            tabIndex={0}
            onScroll={handleScroll}
            animate={{ height: expanded ? 400 : 248 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
          >
            {phase === "idle" && shown.length === 0 && (
              <div className="mui-tv-line mui-tv-idle">
                <span className="mui-tv-prompt">$</span>
                <span className="mui-tv-cursor" aria-hidden="true" />
                <span className="mui-tv-idle-hint">{L.idleHint}</span>
              </div>
            )}
            {shown.map((line, i) => (
              <motion.div
                key={i}
                className={`mui-tv-line ${line.type}`}
                initial={reduceMotion ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
              >
                {line.type === "command" ? (
                  <>
                    <span className="mui-tv-prompt">$</span>
                    <span className="mui-tv-cmd">{renderAnsi(line.text)}</span>
                    {phase === "running" && i === shown.length - 1 && (
                      <span className="mui-tv-cursor" aria-hidden="true" />
                    )}
                  </>
                ) : (
                  renderAnsi(line.text)
                )}
              </motion.div>
            ))}
            {phase === "done" && (
              <div className="mui-tv-line">
                <span className="mui-tv-prompt">$</span>
                <span className="mui-tv-cursor" aria-hidden="true" />
              </div>
            )}
          </motion.div>

          <AnimatePresence>
            {!nearBottom && shown.length > 0 && (
              <motion.button
                key="jump"
                type="button"
                className="mui-tv-jump"
                onClick={scrollToBottom}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
              >
                {L.jumpToBottom}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-tv{border:1px solid #262626;border-radius:16px;background:#111111;box-shadow:var(--mui-shadow);overflow:hidden;font:13.5px/1.5 var(--mui-font);color:#e5e5e5}
.mui-tv-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-tv-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;height:40px;padding:0 12px;background:#1a1a1a;border-bottom:1px solid #262626}
.mui-tv-dots{display:inline-flex;gap:7px;flex:none}
.mui-tv-dots i{width:11px;height:11px;border-radius:50%}
.mui-tv-dots i.r{background:#ff5f57}
.mui-tv-dots i.y{background:#febc2e}
.mui-tv-dots i.g{background:#28c840}
.mui-tv-title{min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:center;font-size:12.5px;font-weight:500;color:#a3a3a3;white-space:nowrap}
.mui-tv-actions{display:inline-flex;align-items:center;gap:2px;flex:none}
.mui-tv-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:24px;min-height:24px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:#a3a3a3;cursor:pointer;font:inherit;font-size:12px;font-weight:500;white-space:nowrap;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-tv-btn:hover{background:#262626;color:#f5f5f5}
.mui-tv-btn:active{transform:scale(.97)}
.mui-tv-btn:focus-visible{outline:2px solid #5b9bff;outline-offset:1px}
.mui-tv-btn-stop{transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)}
.mui-tv-btn-stop:hover{color:#fca5a5}
.mui-tv-btn-stop:active{transform:none}
.mui-tv-btn.is-copied{color:#4ade80}
.mui-tv-btn.is-failed{color:#f87171}
.mui-tv-icon-wrap{display:inline-flex;align-items:center;justify-content:center}
@media (max-width:460px){
  .mui-tv-btn-label{display:none}
  .mui-tv-btn{padding:0 5px}
}
.mui-tv-stage{position:relative}
.mui-tv-body{height:248px;overflow-y:auto;padding:12px 14px;font:12.5px/1.62 var(--mui-mono);scrollbar-width:thin;scrollbar-color:#333 transparent}
.mui-tv-body:focus-visible{outline:2px solid #5b9bff;outline-offset:-2px}
.mui-tv-line{min-height:1.62em;white-space:pre-wrap;word-break:break-word;color:#a3a3a3}
.mui-tv-line.command{color:#f5f5f5;margin-top:6px}
.mui-tv-line.command:first-child{margin-top:0}
.mui-tv-prompt{color:#4ade80;font-weight:700;margin-right:8px;user-select:none}
.mui-tv-cmd{color:#f5f5f5}
.mui-tv-cursor{display:inline-block;width:7px;height:14px;margin-left:3px;vertical-align:-2px;border-radius:1px;background:#e5e5e5}
@media (prefers-reduced-motion: no-preference){
  .mui-tv-cursor{animation:mui-tv-blink 1.05s steps(1) infinite}
}
@keyframes mui-tv-blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.mui-tv-idle-hint{margin-left:10px;color:#8a8a8a}
.mui-tv-jump{position:absolute;right:14px;bottom:12px;min-height:26px;padding:0 11px;border:1px solid #333;border-radius:99px;background:rgba(26,26,26,.92);color:#e5e5e5;font:11.5px var(--mui-font);font-weight:500;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.35);transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out)}
.mui-tv-jump:hover{background:#2a2a2a;color:#ffffff;border-color:#525252}
.mui-tv-jump:active{transform:scale(.97)}
.mui-tv-jump:focus-visible{outline:2px solid #5b9bff;outline-offset:2px}
`;
