// @dependency motion (motion/react)
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion, ActionNote, actionLabels, held, usePendingAction, type ActionLabels } from "./shared.js";
import { useCopy } from "./copy.js";
import { useDismiss } from "./popover.js";
import { IconCheck, IconChevronRight, IconCopy, IconRefresh, IconThumbDown, IconThumbUp, IconX } from "./icons";

export interface AnswerSource { title: string; domain: string; snippet?: string }

export interface AIAnswerLabels extends ActionLabels {
  missingSource?: string;
  missingCitationAria?: (index: number) => string;
  citationAria?: (index: number, title: string, domain: string) => string;
  streaming?: string;
  sourcesAria?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  regenerate?: string;
  helpful?: string;
  notHelpful?: string;
  related?: string;
  stop?: string;
  stopped?: string;
  thanks?: string;
  reasons?: string[];
}

export interface AIAnswerProps {
  /** 正文，[1][2] 会渲染为引用角标（对应 sources 下标+1） */
  text: string;
  sources?: AnswerSource[];
  /** 逐词显示，追加文本时继续播放，替换正文时重新开始 */
  streaming?: boolean;
  question?: string;
  followUps?: string[];
  onFollowUp?: (question: string) => void;
  /** The answer stops growing at once. Return false or reject to let it continue. */
  onStop?: () => unknown;
  /** The vote shows at once. Return false or reject to take it back. */
  onFeedback?: (value: "up" | "down", reason?: string) => unknown;
  /** A promise keeps the button busy. Return false or reject to report a failure. */
  onRegenerate?: () => unknown;
  modelLabel?: string;
  labels?: AIAnswerLabels;
}

const DEFAULT_LABELS: Required<AIAnswerLabels> = {
  ...actionLabels,
  missingSource: "Source unavailable",
  missingCitationAria: (n) => `Citation ${n} (source unavailable)`,
  citationAria: (n, title, domain) => `Citation ${n}: ${title} (${domain})`,
  streaming: "Generating",
  sourcesAria: "Sources",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  regenerate: "Regenerate",
  helpful: "Helpful",
  notHelpful: "Not helpful",
  related: "Related questions",
  stop: "Stop generating",
  stopped: "Stopped",
  thanks: "Thanks for the feedback",
  reasons: ["Inaccurate", "Wrong source", "Too long"],
};

const EASE_OUT = muiMotion.ease.out;

export function AIAnswer({
  text, sources = [], streaming, onRegenerate, modelLabel = "Mauvi", labels,
  question, followUps, onFollowUp, onStop, onFeedback,
}: AIAnswerProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  // 分词：引用角标 / 英文词 / 空白 / 单个汉字或标点（u 标志保护代理对 / emoji）
  const tokens = useMemo(
    () => text.match(/\[[0-9]+\]|[A-Za-z]+(?:'[A-Za-z]+)?|\s+|./gsu) ?? [],
    [text],
  );
  const [count, setCount] = useState(streaming && !reduceMotion ? 0 : tokens.length);
  const [prevCount, setPrevCount] = useState(streaming && !reduceMotion ? 0 : tokens.length);
  const { state: copyState, copy, message: copyMessage } = useCopy();
  const [replay, setReplay] = useState(0);
  const [stoppedText, setStoppedText] = useState<string | null>(null);
  const stopped = stoppedText !== null;
  const [reason, setReason] = useState("");
  const lastText = useRef("");
  const [spinning, setSpinning] = useState(false);
  const regeneration = usePendingAction();
  const rating = usePendingAction();
  const stopping = usePendingAction();
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [activeCite, setActiveCite] = useState<number | null>(null);
  const [citeShiftX, setCiteShiftX] = useState(0);
  const [selectedSource, setSelectedSource] = useState<number | null>(null);

  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);
  const regenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeCiteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countRef = useRef(count);
  const totalRef = useRef(tokens.length);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
      if (closeCiteTimerRef.current) clearTimeout(closeCiteTimerRef.current);
    };
  }, []);

  useEffect(() => {
    totalRef.current = tokens.length;
    const append = lastText.current !== "" && text.startsWith(lastText.current);
    lastText.current = text;
    if (!append) {
      setActiveCite(null);
      setSelectedSource(null);
      setStoppedText(null);
      setVote(null);
      setReason("");
    }
    if (append && stopped) return;
    if (!streaming || reduceMotion || tokens.length === 0) {
      countRef.current = tokens.length;
      setPrevCount(tokens.length);
      setCount(tokens.length);
      return;
    }
    if (!append) {
      countRef.current = 0;
      setPrevCount(0);
      setCount(0);
    }
  }, [tokens, text, streaming, reduceMotion, replay, stopped]);

  const done = stopped || count >= tokens.length;
  const isStreamingActive = Boolean(streaming && !done && !reduceMotion);

  // Keep one clock running when the host appends chunks faster than a reveal step.
  useEffect(() => {
    if (!isStreamingActive) return;
    const iv = setInterval(() => {
      const total = totalRef.current;
      const c = countRef.current;
      if (c >= total) return;
      const next = Math.min(total, c + Math.ceil(total / 140));
      countRef.current = next;
      setPrevCount(c);
      setCount(next);
    }, 26);
    return () => clearInterval(iv);
  }, [isStreamingActive]);

  const cancelCloseCite = useCallback(() => {
    if (closeCiteTimerRef.current) {
      clearTimeout(closeCiteTimerRef.current);
      closeCiteTimerRef.current = null;
    }
  }, []);

  const scheduleCloseCite = useCallback(() => {
    cancelCloseCite();
    closeCiteTimerRef.current = setTimeout(() => {
      closeCiteTimerRef.current = null;
      if (mountedRef.current) setActiveCite(null);
    }, 120);
  }, [cancelCloseCite]);

  useDismiss(activeCite !== null, () => {
    cancelCloseCite();
    setActiveCite(null);
  });

  const openCite = useCallback(
    (key: number, el: HTMLElement | null) => {
      cancelCloseCite();
      if (el && rootRef.current) {
        const cardRect = rootRef.current.getBoundingClientRect();
        const chipRect = el.getBoundingClientRect();
        const tipHalf = Math.min(250, Math.max(160, cardRect.width - 24)) / 2;
        const centerX = chipRect.left + chipRect.width / 2;
        const minCenter = cardRect.left + 12 + tipHalf;
        const maxCenter = cardRect.right - 12 - tipHalf;
        if (minCenter <= maxCenter) {
          if (centerX < minCenter) setCiteShiftX(Math.round(minCenter - centerX));
          else if (centerX > maxCenter) setCiteShiftX(Math.round(maxCenter - centerX));
          else setCiteShiftX(0);
        } else {
          setCiteShiftX(0);
        }
      } else {
        setCiteShiftX(0);
      }
      setActiveCite(key);
    },
    [cancelCloseCite],
  );

  const highlightSource = useCallback((idx: number) => {
    setSelectedSource((cur) => (cur === idx ? null : idx));
  }, []);

  const rate = (next: "up" | "down" | null, why = "") => {
    if (rating.busy) return;
    setVote(next);
    setReason(why);
    // A bad rating is sent with its reason, unless there are no reasons to pick from.
    if (next === "up" || (next && (why || !L.reasons.length)))
      rating.run(() => why ? onFeedback?.(next, why) : onFeedback?.(next), undefined, () => {
        setVote(vote);
        setReason(reason);
      });
  };

  const regen = () => {
    if (spinning || regeneration.busy) return;
    setSpinning(true);
    lastText.current = "";
    setStoppedText(null);
    setReplay(n => n + 1);
    regeneration.run(() => onRegenerate?.());
    if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
    regenTimerRef.current = setTimeout(() => {
      regenTimerRef.current = null;
      if (mountedRef.current) setSpinning(false);
    }, 760);
  };

  // 将文本拆分为普通片段和 [n] 引用角标，并保持引用键跨流式更新稳定
  let citeSeq = 0;
  const renderSegmentText = (segment: string, offsetKey: string, isFresh: boolean): ReactNode[] =>
    segment.split(/(\[[0-9]+\])/g).map((part, i) => {
      if (!part) return null;
      const m = /^\[([0-9]+)\]$/.exec(part);
      if (!m) {
        if (!isFresh) return <span key={`${offsetKey}-${i}`}>{part}</span>;
        return (
          <motion.span
            key={`${offsetKey}-${i}-${count}`}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
          >
            {part}
          </motion.span>
        );
      }
      const n = Number(m[1]);
      const srcIdx = n - 1;
      const src = n >= 1 ? sources[srcIdx] : undefined;
      const order = citeSeq++;
      if (!src) {
        return (
          <sup
            key={`cite-missing-${order}`}
            className="mui-aa-cite missing"
            title={L.missingSource}
            aria-label={L.missingCitationAria(n)}
          >
            {n}
          </sup>
        );
      }
      const citeKey = order;
      const tipId = `${baseId}-cite-${order}`;
      const isOpen = activeCite === citeKey;
      const isLinked = selectedSource === srcIdx;
      return (
        <span
          key={`cite-${order}`}
          className="mui-aa-cite-wrap"
          onMouseEnter={(e) => openCite(citeKey, e.currentTarget)}
          onMouseLeave={scheduleCloseCite}
        >
          <button
            type="button"
            className={`mui-aa-cite${isOpen ? " open" : ""}${isLinked ? " linked" : ""}`}
            aria-label={L.citationAria(n, src.title, src.domain)}
            aria-describedby={isOpen ? tipId : undefined}
            aria-pressed={done ? isLinked : undefined}
            onFocus={(e) => openCite(citeKey, e.currentTarget)}
            onBlur={scheduleCloseCite}
            onClick={() => {
              if (done) highlightSource(srcIdx);
            }}
          >
            {n}
          </button>
          <AnimatePresence>
            {isOpen && (
              <motion.span
                id={tipId}
                role="tooltip"
                className="mui-aa-cite-tip"
                style={{ left: `calc(50% + ${citeShiftX}px)` }}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.97 }}
                transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.16, ease: EASE_OUT }}
                onMouseEnter={cancelCloseCite}
                onMouseLeave={scheduleCloseCite}
              >
                <span className="mui-aa-tip-head">
                  <span className="mui-aa-tip-idx">{n}</span>
                  <span className="mui-aa-tip-domain">{src.domain}</span>
                </span>
                <span className="mui-aa-tip-title">{src.title}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      );
    });

  const settledText = stoppedText ?? tokens.slice(0, isStreamingActive ? prevCount : count).join("");
  const freshText = isStreamingActive ? tokens.slice(prevCount, count).join("") : "";

  const sourceCards = (
      <AnimatePresence initial={false}>
        {(question || done) && sources.length > 0 && (
          <motion.div
            key="sources"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.24, ease: EASE_OUT }}
            style={{ overflow: "hidden" }}
          >
            <div className="mui-aa-sources" role="list" aria-label={L.sourcesAria}>
              {sources.map((s, i) => {
                const isSelected = selectedSource === i;
                return (
                  <div key={`${s.domain}-${i}`} role="listitem" className="mui-aa-source-item">
                    <button
                      type="button"
                      className={`mui-aa-source${isSelected ? " selected" : ""}`}
                      aria-pressed={isSelected}
                      title={`${s.title} · ${s.domain}`}
                      onClick={() => highlightSource(i)}
                    >
                      <span className="mui-aa-source-title">
                        <span className="mui-aa-source-idx">{i + 1}</span>
                        <span className="mui-aa-source-text">{s.title}</span>
                      </span>
                      <span className="mui-aa-domain">{s.domain}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

  );

  return (
    <motion.div
      ref={rootRef}
      className="mui-anim mui-aa"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT }}
    >
      <ComponentStyles name="AIAnswer" css={css} />
      {question && <><div className="mui-aa-question">{question}</div>{sourceCards}</>}
      <div className="mui-aa-model">
        <span className={`mui-aa-dot${isStreamingActive ? " live" : ""}`} aria-hidden="true" />
        <span className="mui-aa-model-name">{modelLabel}</span>
        {stopped && <span role="status">{L.stopped}</span>}
        {isStreamingActive && <span className="mui-aa-status-dot">{L.streaming}</span>}
      </div>

      <div className="mui-aa-body">
        {renderSegmentText(settledText, "base", false)}
        {freshText && renderSegmentText(freshText, "fresh", true)}
        {isStreamingActive && (
          <motion.span
            className="mui-aa-cursor"
            aria-hidden="true"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 0.95, repeat: Infinity, times: [0, 0.5, 0.55, 1] }}
          />
        )}
      </div>

      {!question && sourceCards}
      {isStreamingActive && (
        <button type="button" className="mui-aa-stop" onClick={() => {
          setStoppedText(settledText + freshText);
          stopping.run(() => onStop?.(), undefined, () => setStoppedText(null));
        }}>{L.stop}</button>
      )}
      {done && !stopped && onFollowUp && !!followUps?.length && (
        <div className="mui-aa-related">
          <span>{L.related}</span>
          {followUps.map((q, i) => <button key={i} type="button" onClick={() => onFollowUp(q)}>
            {q}<IconChevronRight size={14} />
          </button>)}
        </div>
      )}
      <motion.div
        className="mui-aa-actions"
        hidden={!done}
        inert={!done}
        initial={false}
        animate={done ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
        transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: 0.22, ease: EASE_OUT }}
      >
        <button
          type="button"
          className={`mui-aa-btn${copyState === "copied" ? " ok" : ""}${copyState === "failed" ? " fail" : ""}`}
          aria-label={copyState === "copied" ? L.copied : copyState === "failed" ? L.copyFailed : L.copy}
          title={copyState === "copied" ? L.copied : copyState === "failed" ? L.copyFailed : L.copy}
          onClick={() => void copy(stoppedText ?? text)}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copyState === "copied" ? (
              <motion.span
                key="ok"
                className="mui-aa-icon-slot"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.15, ease: EASE_OUT }}
              >
                <IconCheck size={14} />
              </motion.span>
            ) : copyState === "failed" ? (
              <motion.span
                key="fail"
                className="mui-aa-icon-slot"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.15, ease: EASE_OUT }}
              >
                <IconX size={14} />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                className="mui-aa-icon-slot"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.12, ease: EASE_OUT }}
              >
                <IconCopy size={14} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <span className="mui-aa-sr" role="status" aria-live="polite">
          {copyMessage(L.copied, L.copyFailed)}
        </span>

        <button
          type="button"
          className="mui-aa-btn"
          aria-label={L.regenerate}
          disabled={!onRegenerate}
          aria-busy={spinning || regeneration.busy || undefined}
          aria-disabled={spinning || regeneration.busy || undefined}
          title={L.regenerate}
          onClick={regen}
        >
          <motion.span
            className="mui-aa-icon-slot"
            animate={spinning && !reduceMotion ? { rotate: 360 } : { rotate: 0 }}
            transition={
              spinning && !reduceMotion
                ? { duration: 0.72, ease: EASE_OUT }
                : { duration: 0 }
            }
          >
            <IconRefresh size={14} />
          </motion.span>
        </button>

        <button
          type="button"
          className={`mui-aa-btn${vote === "up" ? " active" : ""}`}
          aria-label={L.helpful}
          aria-pressed={vote === "up"}
          {...held(rating.state)}
          title={L.helpful}
          onClick={() => rate(vote === "up" ? null : "up")}
        >
          <IconThumbUp size={14} />
        </button>
        <button
          type="button"
          className={`mui-aa-btn${vote === "down" ? " active" : ""}`}
          aria-label={L.notHelpful}
          aria-pressed={vote === "down"}
          {...held(rating.state)}
          title={L.notHelpful}
          onClick={() => rate(vote === "down" ? null : "down")}
        >
          <IconThumbDown size={14} />
        </button>
      </motion.div>
      {done && vote === "down" && onFeedback && (
        <div className="mui-aa-reasons">
          {reason || !L.reasons.length ? !rating.busy && <span role="status">{L.thanks}</span> : L.reasons.map((option, i) => (
            <button type="button" key={i} onClick={() => rate("down", option)}>{option}</button>
          ))}
        </div>
      )}
      <ActionNote flush state={regeneration.state ?? rating.state ?? stopping.state} labels={L} />
    </motion.div>
  );
}

const css = `
.mui-aa{
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  padding:16px 18px 12px;
  font:13.5px/1.68 var(--mui-font);
  color:var(--mui-text);
}
.mui-aa-actions[hidden]{display:none}
.mui-aa-question{font-size:15px;font-weight:var(--mui-weight-medium);overflow-wrap:anywhere;margin-bottom:10px}
.mui-aa-question+div .mui-aa-sources{padding:0 0 14px}
.mui-aa-snippet{display:block;margin-top:4px;color:var(--mui-muted);font-size:12px;overflow-wrap:anywhere}
.mui-aa-related,.mui-aa-reasons{margin-top:14px;font-size:12px;color:var(--mui-muted)}
.mui-aa-reasons{display:flex;gap:6px;flex-wrap:wrap}
.mui-aa-related button,.mui-aa-reasons button,.mui-aa-stop{font:var(--mui-weight-medium) 13px/1.5 var(--mui-font);color:var(--mui-text);text-align:left;cursor:pointer;background:transparent;overflow-wrap:anywhere}
.mui-aa-related button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 0;border:none;border-top:1px solid var(--mui-border)}
.mui-aa-related button:first-of-type{margin-top:5px}
.mui-aa-stop,.mui-aa-reasons button{border:1px solid var(--mui-border);border-radius:8px;padding:5px 10px}
.mui-aa-stop{margin-top:10px}
.mui-aa-related button:hover,.mui-aa-reasons button:hover,.mui-aa-stop:hover{color:var(--mui-blue);background:var(--mui-surface)}
.mui-aa-model{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.015em;
  color:var(--mui-muted);
  margin-bottom:9px;
}
.mui-aa-model-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-aa-dot{width:6px;height:6px;border-radius:2px;background:#f97316;flex:none;transition:opacity var(--mui-dur-base) var(--mui-ease-out)}
.mui-aa-dot.live{animation:mui-aa-pulse 1.6s ease-in-out infinite}
@keyframes mui-aa-pulse{0%,100%{opacity:1}50%{opacity:.4}}
.mui-aa-status-dot{
  margin-left:auto;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-blue);
  letter-spacing:.01em;
}
.mui-aa-body{white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-aa-cursor{
  display:inline-block;
  width:6px;
  height:14px;
  margin-left:2px;
  border-radius:1.5px;
  background:var(--mui-primary);
  vertical-align:-2px;
}
.mui-aa-cite-wrap{
  position:relative;
  display:inline-flex;
  vertical-align:middle;
  margin:0 1.5px;
}
.mui-aa-cite{
  display:inline-grid;
  place-items:center;
  min-width:24px;
  height:24px;
  padding:0 5px;
  border:0;
  border-radius:6px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-aa-cite:hover,
.mui-aa-cite.open,
.mui-aa-cite.linked,
.mui-aa-cite:focus-visible{
  background:var(--mui-blue);
  color:#fff;
}
.mui-aa-cite:active{transform:scale(.95)}
.mui-aa-cite:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
:is(.dark,[data-theme="dark"]) .mui-aa-cite:hover,
:is(.dark,[data-theme="dark"]) .mui-aa-cite.open,
:is(.dark,[data-theme="dark"]) .mui-aa-cite.linked,
:is(.dark,[data-theme="dark"]) .mui-aa-cite:focus-visible{
  color:#111111;
}
.mui-aa-cite.missing{
  margin:0 1.5px;
  vertical-align:middle;
  background:var(--mui-surface-2);
  color:var(--mui-faint);
  cursor:default;
}
.mui-aa-cite.missing:hover{background:var(--mui-surface-2);color:var(--mui-muted)}
:is(.dark,[data-theme="dark"]) .mui-aa-cite.missing:hover{color:var(--mui-muted)}
.mui-aa-cite-tip{
  position:absolute;
  bottom:calc(100% + 7px);
  translate:-50% 0;
  transform-origin:bottom center;
  width:max-content;
  min-width:156px;
  max-width:250px;
  padding:8px 10px;
  border-radius:10px;
  border:1px solid var(--mui-border);
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  color:var(--mui-text);
  text-align:left;
  white-space:normal;
  z-index:20;
  pointer-events:auto;
}
.mui-aa-cite-tip::after{
  content:"";
  position:absolute;
  left:0;
  right:0;
  top:100%;
  height:9px;
}
.mui-aa-tip-head{
  display:flex;
  align-items:center;
  gap:6px;
  margin-bottom:4px;
}
.mui-aa-tip-idx{
  display:inline-grid;
  place-items:center;
  min-width:15px;
  height:15px;
  padding:0 3px;
  border-radius:4px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
}
.mui-aa-tip-domain{
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.mui-aa-tip-title{
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  overflow:hidden;
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  line-height:1.45;
  color:var(--mui-text);
}
.mui-aa-sources{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  padding-top:14px;
}
.mui-aa-source-item{
  flex:1 1 150px;
  min-width:0;
  max-width:240px;
}
.mui-aa-source{
  display:block;
  width:100%;
  height:100%;
  padding:9px 11px;
  border:1px solid var(--mui-border);
  border-radius:12px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-aa-source:hover{border-color:var(--mui-border-strong);background:var(--mui-bg)}
.mui-aa-source:active{transform:scale(.97)}
.mui-aa-source:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-aa-source.selected{border-color:var(--mui-blue);background:var(--mui-blue-soft)}
.mui-aa-source-title{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  line-height:1.4;
}
.mui-aa-source-idx{
  display:inline-grid;
  place-items:center;
  flex:none;
  min-width:15px;
  height:15px;
  padding:0 3px;
  border-radius:4px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font-size:10px;
  font-weight:var(--mui-weight-strong);
  font-variant-numeric:tabular-nums;
}
.mui-aa-source.selected .mui-aa-source-idx{
  background:var(--mui-blue);
  color:#fff;
}
:is(.dark,[data-theme="dark"]) .mui-aa-source.selected .mui-aa-source-idx{
  color:#111111;
}
.mui-aa-source-text{
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-aa-domain{
  display:inline-block;
  margin-top:6px;
  padding:1px 7px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11px;
  line-height:1.6;
}
.mui-aa-source.selected .mui-aa-domain{
  background:var(--mui-panel);
  color:var(--mui-text);
}
.mui-aa-actions{
  display:flex;
  align-items:center;
  gap:4px;
  height:32px;
  margin-top:10px;
  padding-top:4px;
}
.mui-aa-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-aa-btn{
  display:grid;
  place-items:center;
  width:28px;
  height:28px;
  padding:0;
  border:0;
  border-radius:8px;
  background:transparent;
  color:var(--mui-icon);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-aa-btn:disabled{opacity:.5;cursor:default}
.mui-aa-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-aa-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px}
.mui-aa-btn:active{transform:scale(.97)}
.mui-aa-btn[aria-disabled="true"]{cursor:wait;opacity:.75}
.mui-aa-btn.active{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-aa-btn.active svg{fill:currentColor}
.mui-aa-btn.ok{color:var(--mui-green)}
.mui-aa-btn.fail{color:var(--mui-red)}
.mui-aa-icon-slot{display:grid;place-items:center;width:14px;height:14px}
@media (prefers-reduced-motion: reduce){
  .mui-aa-dot.live{animation:none}
  .mui-aa-cite,.mui-aa-source,.mui-aa-btn{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-aa-cite:active,.mui-aa-source:active,.mui-aa-btn:active{transform:none}
}
`;
