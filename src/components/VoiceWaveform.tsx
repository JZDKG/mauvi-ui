// @dependency motion (motion/react)
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconRefresh, IconX } from "./icons";

export interface VoiceWaveformLabels {
  statusRecording?: string;
  statusPaused?: string;
  statusReady?: string;
  statusReplaying?: string;
  startAria?: string;
  stopAria?: string;
  pause?: string;
  resume?: string;
  stop?: string;
  replay?: string;
  clear?: string;
  waveformAria?: string;
  transcriptHeading?: string;
  interimBadge?: string;
  emptyHint?: string;
  listeningHint?: string;
  startedAnnouncement?: string;
  pausedAnnouncement?: string;
  stoppedAnnouncement?: string;
  replayingAnnouncement?: string;
  clearedAnnouncement?: string;
}

export interface VoiceWaveformProps {
  /** Controlled recording state; omit to use internal interactive state */
  recording?: boolean;
  /** Initial recording state when uncontrolled (default false) */
  defaultRecording?: boolean;
  /** Transcript text (streamed word-by-word during simulated recording/replay, or rendered directly) */
  transcript?: string;
  /** Optional explicit interim hypothesis text rendered in muted gray */
  interimTranscript?: string;
  /** Number of vertical waveform bars (default 42) */
  barCount?: number;
  /** Controlled elapsed seconds. Omit to use the built-in clock. */
  durationSec?: number;
  onToggle?: (recording: boolean) => void;
  onClear?: () => void;
  onReplay?: () => void;
  onTranscriptChange?: (finalText: string, interimText: string) => void;
  labels?: VoiceWaveformLabels;
}

const DEFAULT_LABELS: Required<VoiceWaveformLabels> = {
  statusRecording: "Recording",
  statusPaused: "Paused",
  statusReady: "Transcribed",
  statusReplaying: "Replaying",
  startAria: "Start voice recording",
  stopAria: "Stop voice recording",
  pause: "Pause",
  resume: "Resume",
  stop: "Stop",
  replay: "Replay",
  clear: "Clear",
  waveformAria: "Live audio input waveform",
  transcriptHeading: "Live Transcript",
  interimBadge: "Interim",
  emptyHint: "Press the microphone button to dictate a prompt…",
  listeningHint: "Listening for speech…",
  startedAnnouncement: "Voice recording started",
  pausedAnnouncement: "Voice recording paused",
  stoppedAnnouncement: "Voice recording stopped",
  replayingAnnouncement: "Replaying voice transcript",
  clearedAnnouncement: "Cleared voice transcript",
};

const EASE_OUT = muiMotion.ease.out;

const MicIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8.5 21h7" />
  </svg>
);

const StopSquareIcon = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <rect x="2.5" y="2.5" width="11" height="11" rx="2.4" />
  </svg>
);

function tokenizeSpeech(text: string): string[] {
  return (
    text.match(
      /[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?[^\sA-Za-z0-9\u4e00-\u9fff]*|\s+|[\u4e00-\u9fff][\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f,.!?]?|./gu,
    ) ?? []
  );
}

function formatClock(sec: number): string {
  const s = Number.isFinite(sec) ? Math.max(0, Math.floor(sec)) : 0;
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function staticBarScale(i: number, total: number, active: boolean): number {
  if (!active) return 0.16;
  const norm = total > 1 ? i / (total - 1) : 0.5;
  const env = Math.sin(norm * Math.PI);
  const ripple = 0.55 + 0.45 * Math.sin(i * 1.35 + 0.8);
  return Math.min(1, Math.max(0.18, 0.2 + env * ripple * 0.72));
}

export function VoiceWaveform({
  recording: recordingProp,
  defaultRecording = false,
  transcript = "",
  interimTranscript,
  barCount = 42,
  durationSec,
  onToggle,
  onClear,
  onReplay,
  onTranscriptChange,
  labels,
}: VoiceWaveformProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const safeBars = Math.min(48, Math.max(12, Math.round(barCount)));

  const tokens = useMemo(() => tokenizeSpeech(transcript), [transcript]);
  const wordIndices = useMemo(() => {
    const out: number[] = [];
    tokens.forEach((tok, idx) => {
      if (tok.trim().length > 0) out.push(idx);
    });
    return out;
  }, [tokens]);

  const isControlled = recordingProp !== undefined;
  const [isRecording, setIsRecording] = useState<boolean>(recordingProp ?? defaultRecording);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [cleared, setCleared] = useState<boolean>(false);
  const [localElapsed, setElapsed] = useState(0);
  const elapsed = isReplaying ? localElapsed : (durationSec ?? localElapsed);
  const [wordStep, setWordStep] = useState<number>(() =>
    reduceMotion || !(recordingProp ?? defaultRecording) ? wordIndices.length : 0,
  );
  const [announce, setAnnounce] = useState<string>("");

  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const levelsRef = useRef<number[]>([]);
  const activeWaveRef = useRef<boolean>(false);
  const onTranscriptChangeRef = useRef(onTranscriptChange);
  onTranscriptChangeRef.current = onTranscriptChange;
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  // Sync controlled recording prop
  useEffect(() => {
    if (recordingProp === undefined) return;
    setIsRecording(recordingProp);
    if (recordingProp) {
      setIsPaused(false);
      setIsReplaying(false);
      setCleared(false);
    }
  }, [recordingProp]);

  // Reset streaming transcript when script changes
  const prevScriptRef = useRef(transcript);
  useEffect(() => {
    if (prevScriptRef.current !== transcript) {
      prevScriptRef.current = transcript;
      setCleared(false);
      setWordStep(reduceMotion || (!isRecording && !isReplaying) ? wordIndices.length : 0);
    }
  }, [transcript, wordIndices.length, reduceMotion, isRecording, isReplaying]);

  const waveMoving = (isRecording && !isPaused) || isReplaying;
  activeWaveRef.current = waveMoving;

  // rAF-driven waveform bars: animates compositor scaleY without React re-renders
  useEffect(() => {
    if (levelsRef.current.length !== safeBars) {
      levelsRef.current = Array.from({ length: safeBars }, (_, i) =>
        staticBarScale(i, safeBars, false),
      );
    }

    if (reduceMotion) {
      for (let i = 0; i < safeBars; i++) {
        const el = barRefs.current[i];
        if (el) {
          const s = staticBarScale(i, safeBars, waveMoving);
          el.style.transform = `scaleY(${s.toFixed(3)})`;
        }
      }
      return;
    }

    let rafId = 0;
    let startTs = performance.now();

    const tick = (now: number) => {
      const t = (now - startTs) / 1000;
      const speaking = activeWaveRef.current;
      let stillSettling = false;

      // Phrase breathing gate so speech has natural micro-pauses
      const syllableGate = 0.58 + 0.42 * Math.sin(t * 4.6) * Math.cos(t * 1.9);

      for (let i = 0; i < safeBars; i++) {
        const norm = safeBars > 1 ? i / (safeBars - 1) : 0.5;
        const centerBell = Math.sin(norm * Math.PI);
        let target = 0.14;

        if (speaking) {
          const h1 = Math.sin(t * 8.4 + i * 0.62);
          const h2 = Math.cos(t * 13.1 - i * 0.85);
          const h3 = Math.sin(t * 5.2 + i * 1.15);
          const raw = (h1 * 0.45 + h2 * 0.35 + h3 * 0.2) * 0.5 + 0.5;
          target = 0.15 + (0.14 + 0.82 * centerBell) * raw * syllableGate;
        }

        const prev = levelsRef.current[i] ?? 0.14;
        const alpha = speaking ? 0.24 : 0.14;
        const next = prev + (target - prev) * alpha;
        levelsRef.current[i] = next;

        if (!speaking && Math.abs(next - 0.14) > 0.006) {
          stillSettling = true;
        }

        const el = barRefs.current[i];
        if (el) {
          el.style.transform = `scaleY(${Math.min(1, Math.max(0.12, next)).toFixed(3)})`;
        }
      }

      if (speaking || stillSettling) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [waveMoving, reduceMotion, safeBars]);

  // 1s elapsed timer while active
  useEffect(() => {
    if (!waveMoving || (!isReplaying && durationSec !== undefined)) return;
    const id = window.setInterval(() => {
      setElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [waveMoving, isReplaying, durationSec]);

  // Typewriter word-by-word streaming dictation
  useEffect(() => {
    // An explicit interim value controls live input, never replay.
    if (!waveMoving || (!isReplaying && interimTranscript !== undefined)) return;
    if (reduceMotion && wordStep !== wordIndices.length) {
      setWordStep(wordIndices.length);
      return;
    }
    if (wordStep >= wordIndices.length) {
      // Auto-complete uncontrolled demo recording cleanly once sample phrase finishes
      const doneTimer = window.setTimeout(() => {
        if (isReplaying) {
          setIsReplaying(false);
          setAnnounce("");
        } else if (!isControlled) {
          setIsRecording(false);
          onToggleRef.current?.(false);
        }
      }, 420);
      return () => window.clearTimeout(doneTimer);
    }

    const stepMs = 155;
    const id = window.setTimeout(() => {
      setWordStep((w) => Math.min(wordIndices.length, w + 1));
    }, stepMs);
    return () => window.clearTimeout(id);
  }, [waveMoving, wordStep, wordIndices.length, reduceMotion, interimTranscript, isReplaying, isControlled, transcript]);

  // Compute finalized vs interim slices
  const { finalText, interimText } = useMemo(() => {
    if (cleared) return { finalText: "", interimText: "" };
    if (!isReplaying && interimTranscript !== undefined) {
      return { finalText: transcript, interimText: interimTranscript };
    }
    if (wordIndices.length === 0 || wordStep <= 0) {
      return { finalText: "", interimText: "" };
    }
    const showInterim = waveMoving && wordStep < wordIndices.length;
    const interimWords = showInterim ? Math.min(3, wordStep) : 0;
    const finalWordCount = wordStep - interimWords;

    const endTokenIdx = wordIndices[Math.min(wordStep, wordIndices.length) - 1];
    const splitTokenIdx =
      finalWordCount > 0 ? wordIndices[finalWordCount - 1] + 1 : 0;

    const fin = tokens.slice(0, splitTokenIdx).join("");
    const inter = tokens.slice(splitTokenIdx, endTokenIdx + 1).join("");

    return showInterim
      ? { finalText: fin, interimText: inter }
      : { finalText: fin + inter, interimText: "" };
  }, [cleared, interimTranscript, transcript, wordIndices, wordStep, waveMoving, tokens, isReplaying]);

  useEffect(() => {
    onTranscriptChangeRef.current?.(finalText, interimText);
  }, [finalText, interimText]);

  const startSession = useCallback(() => {
    setCleared(false);
    setIsReplaying(false);
    setIsPaused(false);
    setElapsed(0);
    setWordStep(reduceMotion ? wordIndices.length : 0);
    if (!isControlled) setIsRecording(true);
    setAnnounce(L.startedAnnouncement);
    onToggle?.(true);
  }, [reduceMotion, wordIndices.length, isControlled, L.startedAnnouncement, onToggle]);

  const stopSession = useCallback(() => {
    setIsReplaying(false);
    setIsPaused(false);
    if (isReplaying) {
      setAnnounce("");
      setWordStep(wordIndices.length);
      return;
    }
    if (!cleared && wordStep === 0 && !isControlled) {
      setWordStep(wordIndices.length);
    }
    if (!isControlled) setIsRecording(false);
    setAnnounce(L.stoppedAnnouncement);
    onToggle?.(false);
  }, [cleared, wordStep, isControlled, wordIndices.length, L.stoppedAnnouncement, onToggle, isReplaying]);

  const handleMicToggle = () => {
    if (isRecording || isReplaying) {
      stopSession();
    } else {
      startSession();
    }
  };

  const handlePauseResume = () => {
    setIsPaused(!isPaused);
    setAnnounce(isPaused ? L.startedAnnouncement : L.pausedAnnouncement);
  };

  const handleReplay = () => {
    setCleared(false);
    setIsPaused(false);
    if (!isControlled) setIsRecording(false);
    setElapsed(0);
    setWordStep(reduceMotion ? wordIndices.length : 0);
    setIsReplaying(!reduceMotion);
    setAnnounce(reduceMotion ? "" : L.replayingAnnouncement);
    onReplay?.();
  };

  const handleClear = () => {
    setIsReplaying(false);
    setIsPaused(false);
    if (!isControlled) setIsRecording(false);
    setCleared(true);
    setWordStep(0);
    setElapsed(0);
    setAnnounce(L.clearedAnnouncement);
    onClear?.();
  };

  const hasTranscript = finalText.length > 0 || interimText.length > 0;
  const statusKind = isReplaying
    ? "replay"
    : isRecording
      ? isPaused
        ? "paused"
        : "rec"
      : "ready";
  const statusText =
    statusKind === "rec"
      ? L.statusRecording
      : statusKind === "paused"
        ? L.statusPaused
        : statusKind === "replay"
          ? L.statusReplaying
          : L.statusReady;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={`mui-anim mui-vw state-${statusKind}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="VoiceWaveform" css={css} />
        <span className="mui-vw-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Top waveform & recording control bar */}
        <div className="mui-vw-bar">
          <button
            type="button"
            className={`mui-vw-mic ${isRecording || isReplaying ? "is-live" : ""}`}
            aria-label={isRecording || isReplaying ? L.stopAria : L.startAria}
            onClick={handleMicToggle}
          >
            {isRecording && !isPaused && <i className="mui-vw-mic-pulse" aria-hidden="true" />}
            <span className="mui-vw-mic-glyph">
              {isRecording || isReplaying ? <StopSquareIcon /> : <MicIcon />}
            </span>
          </button>

          <div className="mui-vw-wave-wrap">
            <div className="mui-vw-meta-row">
              <span className={`mui-vw-badge ${statusKind}`}>
                <i className="mui-vw-dot" aria-hidden="true" />
                {statusText}
              </span>
              <span className="mui-vw-timer">{formatClock(elapsed)}</span>
            </div>

            <div className="mui-vw-bars" role="img" aria-label={L.waveformAria}>
              {Array.from({ length: safeBars }, (_, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  className="mui-vw-col"
                  style={{
                    transform: `scaleY(${staticBarScale(i, safeBars, waveMoving).toFixed(3)})`,
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>

          <div className="mui-vw-controls">
            {isRecording ? (
              <>
                <button type="button" className="mui-vw-btn" onClick={handlePauseResume}>
                  {isPaused ? L.resume : L.pause}
                </button>
                <button type="button" className="mui-vw-btn primary" onClick={stopSession}>
                  {L.stop}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="mui-vw-btn"
                  disabled={!transcript || isReplaying}
                  onClick={handleReplay}
                >
                  <IconRefresh size={12} />
                  <span>{L.replay}</span>
                </button>
                {hasTranscript && (
                  <button type="button" className="mui-vw-btn ghost" onClick={handleClear}>
                    <IconX size={12} />
                    <span>{L.clear}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Streaming transcript output area */}
        <div className="mui-vw-transcript">
          <div className="mui-vw-transcript-head">
            <span className="mui-vw-micro">{L.transcriptHeading}</span>
            <AnimatePresence>
              {interimText.length > 0 && (
                <motion.span
                  key="interim-pill"
                  className="mui-vw-interim-tag"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {L.interimBadge}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="mui-vw-text-box" aria-live="off">
            {hasTranscript ? (
              <p className="mui-vw-text">
                {finalText && <span className="mui-vw-final">{finalText}</span>}
                {interimText && <span className="mui-vw-interim">{interimText}</span>}
                {waveMoving && <i className="mui-vw-caret" aria-hidden="true" />}
              </p>
            ) : (
              <p className="mui-vw-placeholder">
                {waveMoving ? L.listeningHint : L.emptyHint}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-vw,.mui-vw *{box-sizing:border-box}
.mui-vw{
  container:mui-vw / inline-size;
  --mui-vw-amber-text:#b45309;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
[data-theme="dark"] .mui-vw{--mui-vw-amber-text:var(--mui-amber)}
.mui-vw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-vw-bar{
  display:flex;
  align-items:center;
  gap:12px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}

.mui-vw-mic{
  position:relative;
  flex:none;
  width:38px;
  height:38px;
  padding:0;
  border-radius:50%;
  border:1px solid var(--mui-border-strong);
  background:var(--mui-bg);
  color:var(--mui-text);
  display:inline-flex;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vw-mic:hover{background:var(--mui-surface-2)}
.mui-vw-mic:active{transform:scale(.95)}
.mui-vw-mic.is-live{
  background:var(--mui-red-soft);
  border-color:color-mix(in srgb,var(--mui-red) 42%,var(--mui-border));
  color:var(--mui-red);
}
.mui-vw-mic-glyph{position:relative;z-index:1;display:inline-flex}
.mui-vw-mic-pulse{
  position:absolute;
  inset:-4px;
  border-radius:50%;
  border:1.5px solid var(--mui-red);
  opacity:0;
  pointer-events:none;
}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-mic-pulse{animation:mui-vw-ring 1.6s var(--mui-ease-out) infinite}
}
@keyframes mui-vw-ring{
  0%{transform:scale(.88);opacity:.55}
  100%{transform:scale(1.22);opacity:0}
}

.mui-vw-wave-wrap{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-vw-meta-row{
  display:flex;
  align-items:center;
  gap:8px;
}
.mui-vw-badge{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:20px;
  padding:0 8px;
  border-radius:99px;
  font-size:11px;
  font-weight:600;
}
.mui-vw-dot{width:6px;height:6px;border-radius:50%;display:inline-block}
.mui-vw-badge.rec{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vw-badge.rec .mui-vw-dot{background:var(--mui-red)}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-badge.rec .mui-vw-dot{animation:mui-vw-blink 1.2s ease-in-out infinite}
}
@keyframes mui-vw-blink{0%,100%{opacity:1}50%{opacity:.32}}

.mui-vw-badge.paused{background:var(--mui-amber-soft);color:var(--mui-vw-amber-text)}
.mui-vw-badge.paused .mui-vw-dot{background:var(--mui-amber)}
.mui-vw-badge.replay{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vw-badge.replay .mui-vw-dot{background:var(--mui-blue)}
.mui-vw-badge.ready{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vw-badge.ready .mui-vw-dot{background:var(--mui-green)}

.mui-vw-timer{
  font:600 12px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}

.mui-vw-bars{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:min(3px,1%);
  width:100%;
  height:26px;
}
.mui-vw-col{
  flex:1;
  min-width:1px;
  max-width:5px;
  height:100%;
  border-radius:99px;
  background:var(--mui-border-strong);
  transform-origin:50% 50%;
  will-change:transform;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-vw.state-rec .mui-vw-col,
.mui-vw.state-replay .mui-vw-col{
  background:var(--mui-blue);
}
.mui-vw.state-paused .mui-vw-col{
  background:var(--mui-amber);
}

.mui-vw-controls{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-vw-btn{
  display:inline-flex;
  align-items:center;
  gap:5px;
  min-height:28px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:8px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:550 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vw-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-vw-btn:active:not(:disabled){transform:scale(.97)}
.mui-vw-btn:disabled{opacity:.4;cursor:not-allowed}
.mui-vw-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-vw-btn.primary:hover:not(:disabled){opacity:.9;background:var(--mui-primary)}
.mui-vw-btn.ghost{color:var(--mui-muted)}
.mui-vw-btn.ghost:hover:not(:disabled){color:var(--mui-text)}

.mui-vw-transcript{padding:12px 16px 15px}
.mui-vw-transcript-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  min-height:18px;
  margin-bottom:6px;
}
.mui-vw-micro{
  font-size:10.5px;
  font-weight:600;
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}
.mui-vw-interim-tag{
  font-size:10.5px;
  font-weight:600;
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
}

.mui-vw-text-box{min-height:44px}
.mui-vw-text{margin:0;font-size:13.5px;line-height:1.62;overflow-wrap:anywhere}
.mui-vw-final{color:var(--mui-text)}
.mui-vw-interim{
  color:var(--mui-muted);
  border-bottom:1px dashed var(--mui-border-strong);
}
.mui-vw-caret{
  display:inline-block;
  width:1.5px;
  height:14px;
  margin-left:3px;
  vertical-align:-2px;
  background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-vw-caret{animation:mui-vw-blink .95s steps(2,start) infinite}
}
.mui-vw-placeholder{margin:0;font-size:13px;color:var(--mui-faint)}

.mui-vw-mic:focus-visible,
.mui-vw-btn:focus-visible{
  outline:2px solid var(--mui-blue);
  outline-offset:2px;
}

@container mui-vw (max-width:480px){
  .mui-vw-bar{flex-wrap:wrap}
  .mui-vw-controls{width:100%;justify-content:flex-end}
}
@media (prefers-reduced-motion: reduce){
  .mui-vw-mic:active,.mui-vw-btn:active:not(:disabled){transform:none}
}
`;
