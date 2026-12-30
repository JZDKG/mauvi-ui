// @dependency motion (motion/react)
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconChevronDown } from "./icons";

export interface ComposerModel { id: string; name: string; tag?: string }

export type McpServerStatus = "connected" | "connecting" | "error" | "disconnected";

export interface ComposerMcpServer {
  id: string;
  name: string;
  /** 连接状态；缺省时随启用状态显示已连接/已关闭 */
  status?: McpServerStatus;
  /** 该服务暴露的工具名列表 */
  tools?: string[];
  /** 是否启用，默认 true */
  enabled?: boolean;
}

export interface ChatComposerLabels {
  placeholder?: string;
  inputAria?: string;
  attachAria?: string;
  modelFallback?: string;
  selectModelAria?: string;
  mcpButtonAria?: (enabledCount: number) => string;
  mcpTitle?: string;
  mcpMeta?: (enabledCount: number, totalCount: number, toolCount: number) => string;
  mcpEmpty?: string;
  mcpStatusOff?: string;
  mcpStatusConnected?: string;
  mcpStatusConnecting?: string;
  mcpStatusError?: string;
  mcpStatusDisconnected?: string;
  mcpSwitchAria?: (name: string, statusLabel: string) => string;
  ringCritical?: string;
  ringWarning?: string;
  ringNormal?: string;
  contextUsedAria?: (pct: number, hint: string) => string;
  contextUsedTooltip?: (pct: number) => string;
  voiceStartAria?: string;
  voiceStopAria?: string;
  voiceStartTitle?: string;
  voiceStopTitle?: string;
  stopGenerating?: string;
  send?: string;
  sendTitle?: string;
}

export interface ChatComposerProps {
  models?: ComposerModel[];
  /** 初始输入内容（内部 state 管理，发送后清空；外部动态变更时同步） */
  value?: string;
  onSend?: (text: string, modelId: string) => void;
  generating?: boolean;
  onStop?: () => void;
  onAttach?: () => void;
  /** 上下文用量 0–1 */
  contextUsed?: number;
  placeholder?: string;
  /** 语音输入回调；传入后显示麦克风按钮，开始录音传 true，再次点击停止传 false */
  onVoiceInput?: (recording: boolean) => void;
  /** 受控录音状态（可选，不传则由组件内部管理） */
  voiceRecording?: boolean;
  /** MCP 服务列表；传入后工具栏显示 MCP 入口与服务开关面板 */
  mcpServers?: ComposerMcpServer[];
  /** MCP 服务开关切换回调 */
  onMcpToggle?: (serverId: string, enabled: boolean) => void;
  labels?: ChatComposerLabels;
}

const DEFAULT_LABELS: Required<ChatComposerLabels> = {
  placeholder: "Message Mauvi… (Enter to send, Shift+Enter for newline)",
  inputAria: "Message input",
  attachAria: "Add attachment",
  modelFallback: "Model",
  selectModelAria: "Select model",
  mcpButtonAria: (enabledCount) => `MCP servers (${enabledCount} enabled)`,
  mcpTitle: "MCP Servers",
  mcpMeta: (enabledCount, totalCount, toolCount) =>
    `${enabledCount}/${totalCount} enabled${toolCount > 0 ? ` · ${toolCount} ${toolCount === 1 ? "tool" : "tools"}` : ""}`,
  mcpEmpty: "No MCP servers configured",
  mcpStatusOff: "Off",
  mcpStatusConnected: "Connected",
  mcpStatusConnecting: "Connecting",
  mcpStatusError: "Error",
  mcpStatusDisconnected: "Disconnected",
  mcpSwitchAria: (name, statusLabel) => `${name} (${statusLabel})`,
  ringCritical: "Nearly full",
  ringWarning: "Approaching limit",
  ringNormal: "Plenty left",
  contextUsedAria: (pct, hint) => `Context ${pct}% used (${hint})`,
  contextUsedTooltip: (pct) => `Context ${pct}% used`,
  voiceStartAria: "Start voice input",
  voiceStopAria: "Stop voice input",
  voiceStartTitle: "Voice input",
  voiceStopTitle: "Click again to stop recording",
  stopGenerating: "Stop generating",
  send: "Send",
  sendTitle: "Send (Enter)",
};

const DEFAULT_MODELS: ComposerModel[] = [
  { id: "mauvi-pro", name: "Mauvi Pro", tag: "Fast" },
  { id: "mauvi-max", name: "Mauvi Max", tag: "Deep" },
  { id: "mauvi-lite", name: "Mauvi Lite", tag: "Light" },
];

const EASE_OUT = muiMotion.ease.out;
const SWITCH_SPRING = muiMotion.spring.snappy;

const Paperclip = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);
const ArrowUp = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);
const MicIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
  </svg>
);
const McpIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8Z" />
  </svg>
);

function flattenMcpEnabled(list?: ComposerMcpServer[]): Record<string, boolean> {
  return Object.fromEntries((list ?? []).map((s) => [s.id, s.enabled ?? true]));
}

function fmtRecDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function ChatComposer({
  models = DEFAULT_MODELS,
  value,
  onSend,
  generating,
  onStop,
  onAttach,
  contextUsed = 0,
  placeholder: placeholderProp,
  onVoiceInput,
  voiceRecording,
  mcpServers,
  onMcpToggle,
  labels,
}: ChatComposerProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const placeholder = placeholderProp ?? L.placeholder;
  const reduceMotion = useHydratedReducedMotion();
  const [text, setText] = useState(value ?? "");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [ringTipOpen, setRingTipOpen] = useState(false);
  const [innerRecording, setInnerRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [mcpEnabled, setMcpEnabled] = useState<Record<string, boolean>>(
    () => flattenMcpEnabled(mcpServers),
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const mcpWrapRef = useRef<HTMLDivElement>(null);
  const mcpTriggerRef = useRef<HTMLButtonElement>(null);
  const mcpPanelRef = useRef<HTMLDivElement>(null);
  const mcpSwitchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevValueRef = useRef(value);
  const prevMcpPropRef = useRef<Record<string, boolean>>(mcpEnabled);

  const listboxId = useId();
  const mcpPanelId = useId();
  const ringTipId = useId();

  const showVoice = Boolean(onVoiceInput) || voiceRecording !== undefined;
  const recording = voiceRecording ?? innerRecording;
  const showMcp = mcpServers !== undefined;

  const model = models.find((m) => m.id === modelId) ?? models[0];
  const safeContextUsed = Number.isFinite(contextUsed) ? contextUsed : 0;
  const used = Math.min(1, Math.max(0, safeContextUsed));
  const pct = Math.round(used * 100);
  const ringState = used >= 0.95 ? "critical" : used >= 0.8 ? "warning" : "normal";
  const ringColor = ringState === "critical" ? "var(--mui-red)" : ringState === "warning" ? "var(--mui-amber)" : "var(--mui-blue)";
  const ringHint = ringState === "critical" ? L.ringCritical : ringState === "warning" ? L.ringWarning : L.ringNormal;
  const circ = 2 * Math.PI * 8;

  // 外部动态更新 value 时同步到输入框（不影响内部输入与发送清空）
  useEffect(() => {
    if (value !== prevValueRef.current) {
      prevValueRef.current = value;
      if (value !== undefined) setText(value);
    }
  }, [value]);

  // 同步外部 mcpServers.enabled 的变更，同时兼容非受控使用
  useEffect(() => {
    if (!mcpServers) return;
    const nextMap = flattenMcpEnabled(mcpServers);
    const prevMap = prevMcpPropRef.current;
    const patch: Record<string, boolean> = {};
    let changed = false;
    for (const [id, val] of Object.entries(nextMap)) {
      if (!(id in prevMap) || prevMap[id] !== val) {
        patch[id] = val;
        changed = true;
      }
    }
    prevMcpPropRef.current = nextMap;
    if (changed) {
      setMcpEnabled((cur) => ({ ...cur, ...patch }));
    }
  }, [mcpServers]);

  // 录音计时
  useEffect(() => {
    if (!recording) {
      setRecSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setRecSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  // textarea 自适应高度（1–6 行，超出后内部滚动）
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  const activeIdxRef = useRef(0);
  activeIdxRef.current = Math.max(0, models.findIndex((m) => m.id === model?.id));

  // 点击外部 / Esc 关闭模型菜单，并在打开时聚焦当前选项
  useEffect(() => {
    if (!menuOpen) return;
    const raf = requestAnimationFrame(() => {
      optionRefs.current[activeIdxRef.current]?.focus();
    });
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !menuRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // 点击外部 / Esc 关闭 MCP 弹出面板，打开时聚焦首个开关
  useEffect(() => {
    if (!mcpOpen) return;
    const raf = requestAnimationFrame(() => {
      mcpSwitchRefs.current[0]?.focus({ preventScroll: true });
    });
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !mcpWrapRef.current?.contains(e.target)) {
        setMcpOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMcpOpen(false);
        mcpTriggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [mcpOpen]);

  // 钳制 MCP 面板水平边界，防止窄屏溢出输入框右侧
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = mcpPanelRef.current;
    if (!mcpOpen || !root || !panel) return;
    const clamp = () => {
      panel.style.marginLeft = "0px";
      const rootRect = root.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      let delta = 0;
      if (panelRect.right > rootRect.right - 4) {
        delta = rootRect.right - 4 - panelRect.right;
      }
      if (panelRect.left + delta < rootRect.left + 4) {
        delta = rootRect.left + 4 - panelRect.left;
      }
      if (delta !== 0) panel.style.marginLeft = `${Math.round(delta)}px`;
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, [mcpOpen]);

  // WCAG 1.4.13：允许按 Esc 关闭上下文用量 tooltip
  useEffect(() => {
    if (!ringTipOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setRingTipOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [ringTipOpen]);

  const send = () => {
    const t = text.trim();
    if (!t || generating) return;
    onSend?.(t, model?.id ?? "");
    setText("");
  };

  const toggleVoice = () => {
    const next = !recording;
    if (voiceRecording === undefined) setInnerRecording(next);
    onVoiceInput?.(next);
  };

  const isServerEnabled = (s: ComposerMcpServer): boolean =>
    mcpEnabled[s.id] ?? s.enabled ?? true;

  const resolveServerStatus = (s: ComposerMcpServer, on: boolean): McpServerStatus => {
    if (!on) return "disconnected";
    if (s.status && !(s.status === "disconnected" && s.enabled === false)) {
      return s.status;
    }
    return "connected";
  };

  const toggleMcpServer = (serverId: string, nextOn: boolean) => {
    setMcpEnabled((prev) => ({ ...prev, [serverId]: nextOn }));
    onMcpToggle?.(serverId, nextOn);
  };

  const enabledMcpCount = showMcp
    ? mcpServers.filter((s) => isServerEnabled(s)).length
    : 0;
  const activeToolCount = showMcp
    ? mcpServers.reduce(
        (sum, s) => sum + (isServerEnabled(s) ? (s.tools?.length ?? 0) : 0),
        0,
      )
    : 0;
  const hasMcpError = showMcp
    && mcpServers.some((s) => {
      const on = isServerEnabled(s);
      return on && resolveServerStatus(s, on) === "error";
    });

  // Enter 发送（含 IME isComposing 与 Safari keyCode 229 防护），Shift+Enter 换行，⌘/Ctrl+Enter 亦可发送
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.metaKey || e.ctrlKey || !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (models.length === 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setMcpOpen(false);
      setMenuOpen(true);
    }
  };

  const onMcpTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setMenuOpen(false);
      setMcpOpen(true);
    }
  };

  const onOptionKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (models.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      optionRefs.current[(idx + 1) % models.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      optionRefs.current[(idx - 1 + models.length) % models.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      optionRefs.current[models.length - 1]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const picked = models[idx];
      if (picked) {
        setModelId(picked.id);
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
  };

  const enterTransition = reduceMotion
    ? { duration: 0 }
    : { duration: muiMotion.duration.base, ease: EASE_OUT };

  const canSend = text.trim().length > 0;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={rootRef}
        className={`mui-anim mui-cc ${focused ? "focused" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={enterTransition}
      >
        <ComponentStyles name="ChatComposer" css={css} />
        <textarea
          ref={areaRef}
          className="mui-cc-area"
          value={text}
          rows={1}
          placeholder={placeholder}
          aria-label={L.inputAria}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <div className="mui-cc-row">
          <button
            type="button"
            className="mui-cc-icon"
            aria-label={L.attachAria}
            title={L.attachAria}
            onClick={onAttach}
          >
            <Paperclip />
          </button>

          <div
            className="mui-cc-model-wrap"
            ref={menuRef}
            onBlur={(e) => {
              if (menuOpen && e.relatedTarget instanceof Node && !menuRef.current?.contains(e.relatedTarget)) {
                setMenuOpen(false);
              }
            }}
          >
            <button
              ref={triggerRef}
              type="button"
              className="mui-cc-model"
              disabled={models.length === 0}
              aria-haspopup="listbox"
              aria-expanded={menuOpen && models.length > 0}
              aria-controls={menuOpen && models.length > 0 ? listboxId : undefined}
              onClick={() => {
                if (models.length > 0) {
                  setMcpOpen(false);
                  setMenuOpen((o) => !o);
                }
              }}
              onKeyDown={onTriggerKeyDown}
            >
              <span className="mui-cc-model-name">{model?.name ?? L.modelFallback}</span>
              {model?.tag && <span className="mui-cc-tag">{model.tag}</span>}
              <IconChevronDown size={13} className={`mui-cc-chev ${menuOpen && models.length > 0 ? "open" : ""}`} />
            </button>

            <AnimatePresence>
              {menuOpen && models.length > 0 && (
                <motion.div
                  key="model-menu"
                  id={listboxId}
                  className="mui-cc-menu"
                  role="listbox"
                  aria-label={L.selectModelAria}
                  initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                  style={{ transformOrigin: "bottom left" }}
                >
                  {models.map((m, idx) => (
                    <button
                      key={m.id}
                      ref={(el) => { optionRefs.current[idx] = el; }}
                      type="button"
                      role="option"
                      aria-selected={m.id === model?.id}
                      className={`mui-cc-opt ${m.id === model?.id ? "on" : ""}`}
                      onKeyDown={(e) => onOptionKeyDown(e, idx)}
                      onClick={() => {
                        setModelId(m.id);
                        setMenuOpen(false);
                        triggerRef.current?.focus();
                      }}
                    >
                      <span className="mui-cc-opt-name">{m.name}</span>
                      {m.tag && <span className="mui-cc-tag">{m.tag}</span>}
                      <span className="mui-cc-opt-check">{m.id === model?.id && <IconCheck size={14} />}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {showMcp && (
            <div
              className="mui-cc-mcp-wrap"
              ref={mcpWrapRef}
              onBlur={(e) => {
                if (mcpOpen && e.relatedTarget instanceof Node && !mcpWrapRef.current?.contains(e.relatedTarget)) {
                  setMcpOpen(false);
                }
              }}
            >
              <button
                ref={mcpTriggerRef}
                type="button"
                className={`mui-cc-mcp-btn ${mcpOpen ? "open" : ""}`}
                aria-haspopup="dialog"
                aria-expanded={mcpOpen}
                aria-controls={mcpOpen ? mcpPanelId : undefined}
                aria-describedby={`${mcpPanelId}-summary`}
                onClick={() => {
                  setMenuOpen(false);
                  setMcpOpen((o) => !o);
                }}
                onKeyDown={onMcpTriggerKeyDown}
              >
                <McpIcon />
                <span>MCP</span>{" "}
                <span
                  className={`mui-cc-mcp-badge ${
                    hasMcpError ? "is-error" : enabledMcpCount > 0 ? "is-on" : ""
                  }`}
                >
                  {enabledMcpCount}
                </span>
              </button>

              <span hidden id={`${mcpPanelId}-summary`}>{L.mcpButtonAria(enabledMcpCount)}</span>
              <AnimatePresence>
                {mcpOpen && (
                  <motion.div
                    key="mcp-panel"
                    ref={mcpPanelRef}
                    id={mcpPanelId}
                    role="dialog"
                    aria-label={L.mcpTitle}
                    className="mui-cc-mcp-panel"
                    initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                    style={{ transformOrigin: "bottom left" }}
                  >
                    <div className="mui-cc-mcp-head">
                      <span className="mui-cc-mcp-title">{L.mcpTitle}</span>
                      <span className="mui-cc-mcp-meta">
                        {L.mcpMeta(enabledMcpCount, mcpServers.length, activeToolCount)}
                      </span>
                    </div>

                    {mcpServers.length === 0 ? (
                      <div className="mui-cc-mcp-empty">{L.mcpEmpty}</div>
                    ) : (
                      <div className="mui-cc-mcp-list">
                        {mcpServers.map((server, idx) => {
                          const on = isServerEnabled(server);
                          const status = resolveServerStatus(server, on);
                          const statusLabel = !on
                            ? L.mcpStatusOff
                            : status === "connected"
                              ? L.mcpStatusConnected
                              : status === "connecting"
                                ? L.mcpStatusConnecting
                                : status === "error"
                                  ? L.mcpStatusError
                                  : L.mcpStatusDisconnected;
                          return (
                            <div
                              key={server.id}
                              className={`mui-cc-mcp-item ${on ? "is-on" : "is-off"}`}
                            >
                              <div className="mui-cc-mcp-top">
                                <i
                                  className={`mui-cc-mcp-dot is-${status}`}
                                  title={statusLabel}
                                  aria-hidden="true"
                                />
                                <span className="mui-cc-mcp-name">{server.name}</span>
                                <span className={`mui-cc-mcp-state is-${status}`}>
                                  {statusLabel}
                                </span>
                                <button
                                  ref={(el) => { mcpSwitchRefs.current[idx] = el; }}
                                  type="button"
                                  role="switch"
                                  aria-checked={on}
                                  aria-label={L.mcpSwitchAria(server.name, statusLabel)}
                                  className={`mui-cc-switch ${on ? "on" : ""}`}
                                  onClick={() => toggleMcpServer(server.id, !on)}
                                >
                                  <motion.span
                                    className="mui-cc-knob"
                                    animate={{ x: on ? 14 : 0 }}
                                    transition={reduceMotion ? { duration: 0 } : SWITCH_SPRING}
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                              {server.tools && server.tools.length > 0 && (
                                <div className="mui-cc-mcp-tools">
                                  {server.tools.map((tool) => (
                                    <span key={tool} className="mui-cc-mcp-tool">
                                      {tool}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <span className="mui-cc-spacer" />

          {text.length > 0 && <span className="mui-cc-count">{text.length}</span>}

          <span
            className={`mui-cc-ring is-${ringState}`}
            tabIndex={0}
            role="img"
            aria-label={L.contextUsedAria(pct, ringHint)}
            aria-describedby={ringTipOpen ? ringTipId : undefined}
            onMouseEnter={() => setRingTipOpen(true)}
            onMouseLeave={() => setRingTipOpen(false)}
            onFocus={() => setRingTipOpen(true)}
            onBlur={() => setRingTipOpen(false)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="8" fill="none" stroke="var(--mui-border)" strokeWidth="2.4" />
              <motion.circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke={ringColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={false}
                animate={{ strokeDashoffset: circ * (1 - used) }}
                transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.slower, ease: EASE_OUT }}
                transform="rotate(-90 10 10)"
                className="mui-cc-ring-arc"
              />
            </svg>
            <span className="mui-cc-pct">{pct}%</span>

            <AnimatePresence>
              {ringTipOpen && (
                <motion.span
                  key="ring-tip"
                  id={ringTipId}
                  role="tooltip"
                  className="mui-cc-ring-tip"
                  initial={reduceMotion ? false : { opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                >
                  {L.contextUsedTooltip(pct)}
                  <span className={`mui-cc-ring-tip-state is-${ringState}`}>{ringHint}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {showVoice && (
            <button
              type="button"
              className={`mui-cc-mic ${recording ? "is-recording" : ""}`}
              aria-pressed={recording}
              aria-label={recording ? L.voiceStopAria : L.voiceStartAria}
              title={recording ? L.voiceStopTitle : L.voiceStartTitle}
              onClick={toggleVoice}
            >
              {recording ? (
                <>
                  <span className="mui-cc-wave" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="mui-cc-rec-time">{fmtRecDuration(recSeconds)}</span>
                </>
              ) : (
                <MicIcon />
              )}
            </button>
          )}

          <button
            type="button"
            className={`mui-cc-send ${generating ? "stop" : ""}`}
            aria-label={generating ? L.stopGenerating : L.send}
            title={generating ? L.stopGenerating : L.sendTitle}
            disabled={!generating && !canSend}
            onClick={generating ? onStop : send}
          >
            <AnimatePresence mode="wait" initial={false}>
              {generating ? (
                <motion.span
                  key="stop"
                  className="mui-cc-send-icon"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.65 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                >
                  <span className="mui-cc-square" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  className="mui-cc-send-icon"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.65, y: 2 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.65, y: -2 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }}
                >
                  <ArrowUp />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-cc,.mui-cc *{box-sizing:border-box}
.mui-cc{--mui-cc-amber-text:#b45309;border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-panel);box-shadow:var(--mui-shadow);padding:12px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);transition:border-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out)}
[data-theme="dark"] .mui-cc{--mui-cc-amber-text:var(--mui-amber)}
.mui-cc.focused{border-color:var(--mui-blue);box-shadow:0 0 0 3px var(--mui-blue-soft),0 2px 6px rgba(0,0,0,.05)}
@media (forced-colors: active){.mui-cc.focused{outline:2px solid Highlight;outline-offset:2px}}
.mui-cc-area{display:block;width:100%;max-height:140px;padding:2px 4px;border:0;outline:none;resize:none;background:none;color:var(--mui-text);font:inherit;line-height:1.55;overflow-y:auto}
.mui-cc-area::placeholder{color:var(--mui-faint)}
.mui-cc-row{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}
.mui-cc-spacer{flex:1;min-width:4px}
.mui-cc-icon{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:none;color:var(--mui-icon);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-icon:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cc-icon:active{transform:scale(.97)}
.mui-cc-icon:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-model-wrap,.mui-cc-mcp-wrap{position:relative;min-width:0}
.mui-cc-model{display:inline-flex;align-items:center;gap:6px;max-width:100%;height:30px;padding:0 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-model-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-cc-model:hover:not(:disabled){background:var(--mui-surface-2)}
.mui-cc-model:active:not(:disabled){transform:scale(.97)}
.mui-cc-model:disabled{opacity:.5;cursor:default}
.mui-cc-model:focus-visible,.mui-cc-mcp-btn:focus-visible,.mui-cc-mic:focus-visible,.mui-cc-switch:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-tag{flex:none;padding:1px 6px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:11px;font-weight:600;line-height:1.5;white-space:nowrap}
.mui-cc-chev{flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-cc-chev.open{transform:rotate(180deg)}
.mui-cc-menu{position:absolute;bottom:calc(100% + 8px);left:0;z-index:20;min-width:200px;padding:5px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-panel);box-shadow:var(--mui-shadow)}
.mui-cc-opt{display:flex;align-items:center;gap:7px;width:100%;padding:7px 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;text-align:left;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-opt:hover{background:var(--mui-surface-2)}
.mui-cc-opt.on{background:var(--mui-surface)}
.mui-cc-opt:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px;background:var(--mui-surface-2)}
.mui-cc-opt-name{flex:1;font-weight:500}
.mui-cc-opt-check{display:grid;place-items:center;width:16px;color:var(--mui-blue)}
.mui-cc-mcp-btn{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 8px;border:0;border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;font-weight:500;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-mcp-btn:hover,.mui-cc-mcp-btn.open{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cc-mcp-btn:active{transform:scale(.97)}
.mui-cc-mcp-badge{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 5px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-family:var(--mui-mono);font-size:11px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.mui-cc-mcp-badge.is-on{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cc-mcp-badge.is-error{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-cc-mcp-panel{position:absolute;bottom:calc(100% + 8px);left:0;z-index:25;width:min(288px,calc(100vw - 36px));padding:10px;border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-panel);box-shadow:var(--mui-shadow)}
.mui-cc-mcp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px 8px;border-bottom:1px solid var(--mui-border)}
.mui-cc-mcp-title{font-size:12.5px;font-weight:600;color:var(--mui-text)}
.mui-cc-mcp-meta{font-family:var(--mui-mono);font-size:11px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-mcp-empty{padding:14px 4px 6px;font-size:12.5px;color:var(--mui-muted);text-align:center}
.mui-cc-mcp-list{display:flex;flex-direction:column;gap:4px;margin-top:6px;max-height:248px;overflow-y:auto}
.mui-cc-mcp-item{padding:8px;border-radius:10px;background:var(--mui-surface);transition:background var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-mcp-item.is-off{opacity:.72}
.mui-cc-mcp-top{display:flex;align-items:center;gap:7px;min-width:0}
.mui-cc-mcp-dot{flex:none;width:7px;height:7px;border-radius:50%;background:var(--mui-faint)}
.mui-cc-mcp-dot.is-connected{background:var(--mui-green)}
.mui-cc-mcp-dot.is-connecting{background:var(--mui-amber)}
.mui-cc-mcp-dot.is-error{background:var(--mui-red)}
@media (prefers-reduced-motion: no-preference){
  .mui-cc-mcp-dot.is-connecting{animation:mui-cc-pulse 1.4s ease-in-out infinite}
}
@keyframes mui-cc-pulse{0%,100%{opacity:1}50%{opacity:.4}}
.mui-cc-mcp-name{flex:1;min-width:0;font-size:13px;font-weight:600;color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-cc-mcp-state{flex:none;font-size:11px;color:var(--mui-muted)}
.mui-cc-mcp-state.is-connected{color:var(--mui-green-text)}
.mui-cc-mcp-state.is-connecting{color:var(--mui-cc-amber-text)}
.mui-cc-mcp-state.is-error{color:var(--mui-red)}
.mui-cc-switch{position:relative;flex:none;width:34px;height:20px;padding:0;border:0;border-radius:99px;background:var(--mui-surface-2);box-shadow:inset 0 0 0 1px var(--mui-border-strong);cursor:pointer;transition:background-color var(--mui-dur-base) var(--mui-ease-out),box-shadow var(--mui-dur-base) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-switch:active{transform:scale(.96)}
.mui-cc-switch.on{background:var(--mui-primary);box-shadow:inset 0 0 0 1px var(--mui-primary)}
.mui-cc-knob{position:absolute;top:2.5px;left:2.5px;width:15px;height:15px;border-radius:50%;background:var(--mui-bg);box-shadow:var(--mui-shadow-sm);display:block;transition:background-color var(--mui-dur-base) var(--mui-ease-out)}
.mui-cc-switch.on .mui-cc-knob{background:var(--mui-primary-text)}
.mui-cc-mcp-tools{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;padding-left:14px}
.mui-cc-mcp-tool{padding:1px 6px;border-radius:5px;border:1px solid var(--mui-border);background:var(--mui-panel);color:var(--mui-muted);font-family:var(--mui-mono);font-size:11px;line-height:1.45}
.mui-cc-count{flex:none;font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-cc-ring{position:relative;flex:none;display:inline-flex;align-items:center;gap:5px;padding:3px 6px;margin:0 1px;border-radius:8px;cursor:default;transition:background var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-ring:hover{background:var(--mui-surface)}
.mui-cc-ring:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-cc-ring-arc{transition:stroke var(--mui-dur-base) var(--mui-ease-out)}
.mui-cc-pct{font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-ring.is-warning .mui-cc-pct{color:var(--mui-cc-amber-text);font-weight:600}
.mui-cc-ring.is-critical .mui-cc-pct{color:var(--mui-red);font-weight:600}
.mui-cc-ring-tip{position:absolute;bottom:calc(100% + 7px);right:0;z-index:20;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:8px;border:1px solid var(--mui-border);background:var(--mui-primary);color:var(--mui-primary-text);box-shadow:var(--mui-shadow);font-size:11.5px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none}
[data-theme="dark"] .mui-cc-ring-tip{background:#262626;color:#f5f5f5;border-color:#404040}
.mui-cc-ring-tip-state{padding:0 5px;border-radius:4px;font-size:10.5px;font-weight:600;line-height:16px}
.mui-cc-ring-tip-state.is-normal{background:rgba(47,124,246,.22);color:#93c5fd}
.mui-cc-ring-tip-state.is-warning{background:rgba(245,158,11,.22);color:#fcd34d}
.mui-cc-ring-tip-state.is-critical{background:rgba(220,38,38,.25);color:#fca5a5}
.mui-cc-mic{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:30px;height:30px;padding:0 7px;border:0;border-radius:8px;background:none;color:var(--mui-icon);cursor:pointer;font:inherit;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),border-radius var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-mic:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cc-mic:active{transform:scale(.97)}
.mui-cc-mic.is-recording{padding:0 10px;border-radius:99px;background:var(--mui-red-soft);color:var(--mui-red);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mui-red) 28%,transparent)}
.mui-cc-mic.is-recording:hover{background:color-mix(in srgb,var(--mui-red) 16%,var(--mui-panel));color:var(--mui-red)}
.mui-cc-wave{display:inline-flex;align-items:center;gap:2px;height:12px}
.mui-cc-wave i{display:block;width:2px;height:10px;border-radius:99px;background:currentColor;transform-origin:center}
.mui-cc-wave i:nth-child(1){transform:scaleY(.55)}
.mui-cc-wave i:nth-child(3){transform:scaleY(.7)}
@media (prefers-reduced-motion: no-preference){
  .mui-cc-wave i{animation:mui-cc-wave .85s ease-in-out infinite}
  .mui-cc-wave i:nth-child(2){animation-delay:var(--mui-dur-fast)}
  .mui-cc-wave i:nth-child(3){animation-delay:.32s}
}
@keyframes mui-cc-wave{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
.mui-cc-rec-time{font-family:var(--mui-mono);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1}
.mui-cc-send{flex:none;display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;transition:background var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out)}
.mui-cc-send:hover:not(:disabled){opacity:.88}
.mui-cc-send:active:not(:disabled){transform:scale(.97)}
.mui-cc-send:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-cc-send:disabled{background:var(--mui-surface-2);color:var(--mui-faint);cursor:default}
.mui-cc-send.stop{background:var(--mui-primary)}
.mui-cc-send.stop:hover{background:var(--mui-red);color:#fff;opacity:1}
[data-theme="dark"] .mui-cc-send.stop:hover{background:#dc2626;color:#fff}
.mui-cc-send-icon{display:grid;place-items:center;width:16px;height:16px}
.mui-cc-square{width:10px;height:10px;border-radius:2.5px;background:currentColor}
@media (prefers-reduced-motion: reduce){
  .mui-cc,.mui-cc-icon,.mui-cc-model,.mui-cc-chev,.mui-cc-opt,.mui-cc-mcp-btn,.mui-cc-mcp-item,.mui-cc-switch,.mui-cc-knob,.mui-cc-ring,.mui-cc-ring-arc,.mui-cc-mic,.mui-cc-send{transition:none}
  .mui-cc-icon:active,.mui-cc-model:active:not(:disabled),.mui-cc-mcp-btn:active,.mui-cc-switch:active,.mui-cc-mic:active,.mui-cc-send:active:not(:disabled){transform:none}
}
`;
