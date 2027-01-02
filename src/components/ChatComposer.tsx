// @dependency motion (motion/react)
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck, IconChevronDown } from "./icons";
import { AgentStyles, placePanel } from "./agent-ui";
import {
  permissionModes,
  usePermissionHost,
  type PermissionHost,
  type PermissionSnapshot,
} from "./permission-host.js";
import { ComposerIcon } from "./composer-icons";

export interface ComposerModel {
  id: string;
  name: string;
  tag?: string;
  description?: string;
  logo?: ReactNode;
}
export interface ComposerApp {
  id: string;
  name: string;
  logo?: ReactNode;
}
export type ApprovalMode = "ask" | "auto" | "full";
export type ComposerAction =
  "files" | "claude" | "folder" | "goal" | "plan" | "skill" | "draw" | "documents" | "pdf";
export interface ComposerContext {
  approval: ApprovalMode;
  folder: string | null;
  connectedApps: string[];
  plan: boolean;
}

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
  onAttach?: (action: ComposerAction) => void;
  variant?: "agent" | "classic";
  locale?: "zh" | "en";
  /** Controlled display value. With no host the picker is a local preference only. */
  approval?: ApprovalMode;
  permissionHost?: PermissionHost;
  /** Before a thread exists, full access is only a preference. Create the thread, confirm natively
   * and return its readback before submission. Omit confirmFullAccess in a browser. */
  newThread?: {
    draftId: string;
    confirmFullAccess?: (signal: AbortSignal) => Promise<PermissionSnapshot | false>;
  };
  onApprovalChange?: (next: ApprovalMode) => void;
  onLearnMore?: () => void;
  folders?: string[];
  folder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  apps?: ComposerApp[];
  connectedApps?: string[];
  onAppsChange?: (apps: string[]) => void;
  dictation?: string;
  onPlanChange?: (active: boolean) => void;
  onSubmitPrompt?: (text: string, model: ComposerModel, context: ComposerContext) => void;
  onModelChange?: (id: string) => void;
  tray?: ReactNode;
  foot?: ReactNode;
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
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);
const ArrowUp = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);
const MicIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" />
  </svg>
);
const McpIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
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

export function ChatComposer(props: ChatComposerProps) {
  const classic = props.variant
    ? props.variant === "classic"
    : !!(props.mcpServers || props.contextUsed !== undefined);
  return classic ? <ClassicComposer {...props} /> : <AgentComposer {...props} />;
}

function ClassicComposer({
  models = DEFAULT_MODELS,
  value,
  onSend,
  generating,
  onStop,
  onAttach,
  onModelChange,
  tray,
  foot,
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
  const [mcpEnabled, setMcpEnabled] = useState<Record<string, boolean>>(() => flattenMcpEnabled(mcpServers));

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
  const ringColor =
    ringState === "critical"
      ? "var(--mui-red)"
      : ringState === "warning"
        ? "var(--mui-amber)"
        : "var(--mui-blue)";
  const ringHint =
    ringState === "critical" ? L.ringCritical : ringState === "warning" ? L.ringWarning : L.ringNormal;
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
  activeIdxRef.current = Math.max(
    0,
    models.findIndex((m) => m.id === model?.id),
  );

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

  const isServerEnabled = (s: ComposerMcpServer): boolean => mcpEnabled[s.id] ?? s.enabled ?? true;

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

  const enabledMcpCount = showMcp ? mcpServers.filter((s) => isServerEnabled(s)).length : 0;
  const activeToolCount = showMcp
    ? mcpServers.reduce((sum, s) => sum + (isServerEnabled(s) ? (s.tools?.length ?? 0) : 0), 0)
    : 0;
  const hasMcpError =
    showMcp &&
    mcpServers.some((s) => {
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
        onModelChange?.(picked.id);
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
        {tray && <div className="mui-cc-tray">{tray}</div>}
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
          {onAttach && (
            <button
              type="button"
              className="mui-cc-icon"
              aria-label={L.attachAria}
              title={L.attachAria}
              onClick={() => onAttach("files")}
            >
              <Paperclip />
            </button>
          )}

          <div
            className="mui-cc-model-wrap"
            ref={menuRef}
            onBlur={(e) => {
              if (
                menuOpen &&
                e.relatedTarget instanceof Node &&
                !menuRef.current?.contains(e.relatedTarget)
              ) {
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
              <IconChevronDown
                size={13}
                className={`mui-cc-chev ${menuOpen && models.length > 0 ? "open" : ""}`}
              />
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
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                  }
                  style={{ transformOrigin: "bottom left" }}
                >
                  {models.map((m, idx) => (
                    <button
                      key={m.id}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={m.id === model?.id}
                      className={`mui-cc-opt ${m.id === model?.id ? "on" : ""}`}
                      onKeyDown={(e) => onOptionKeyDown(e, idx)}
                      onClick={() => {
                        setModelId(m.id);
                        onModelChange?.(m.id);
                        setMenuOpen(false);
                        triggerRef.current?.focus();
                      }}
                    >
                      <span className="mui-cc-opt-name">{m.name}</span>
                      {m.tag && <span className="mui-cc-tag">{m.tag}</span>}
                      <span className="mui-cc-opt-check">
                        {m.id === model?.id && <IconCheck size={14} />}
                      </span>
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
                if (
                  mcpOpen &&
                  e.relatedTarget instanceof Node &&
                  !mcpWrapRef.current?.contains(e.relatedTarget)
                ) {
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

              <span hidden id={`${mcpPanelId}-summary`}>
                {L.mcpButtonAria(enabledMcpCount)}
              </span>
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
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                    }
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
                            <div key={server.id} className={`mui-cc-mcp-item ${on ? "is-on" : "is-off"}`}>
                              <div className="mui-cc-mcp-top">
                                <i
                                  className={`mui-cc-mcp-dot is-${status}`}
                                  title={statusLabel}
                                  aria-hidden="true"
                                />
                                <span className="mui-cc-mcp-name">{server.name}</span>
                                <span className={`mui-cc-mcp-state is-${status}`}>{statusLabel}</span>
                                <button
                                  ref={(el) => {
                                    mcpSwitchRefs.current[idx] = el;
                                  }}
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
                transition={
                  reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.slower, ease: EASE_OUT }
                }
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
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                  }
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
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                  }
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
                  transition={
                    reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.fast, ease: EASE_OUT }
                  }
                >
                  <ArrowUp />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        {foot && <div className="mui-cc-foot">{foot}</div>}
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
.mui-cc-tray{margin-bottom:12px}
.mui-cc-foot{margin-top:10px;border-top:1px solid var(--mui-border);padding-top:10px;color:var(--mui-muted);font-size:12px}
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

type MenuName = "add" | "approval" | "model" | "folder" | "apps";
type Choice = {
  id: string;
  name: string;
  icon?: ReactNode;
  detail?: string;
  checked?: boolean;
  heading?: string;
};
const agentModels: ComposerModel[] = [
  "Auto",
  "Claude Fable 5.1",
  "Claude Opus 5.5",
  "Claude Sonnet 5.5",
  "Claude Haiku 5.5",
  "GPT-5",
  "GPT-5 mini",
].map((name) => ({ id: name.toLowerCase().replaceAll(" ", "-"), name }));
const appList = [
  { id: "gmail", name: "Gmail" },
  { id: "slack", name: "Slack" },
  { id: "clickup", name: "ClickUp" },
];

// Keep each popup in place for its exit, even if a different trigger opens.
// Keep the approval menu inside the visible frame, including a CSS-zoomed preview.
function placeApproval(box: HTMLElement, anchor: HTMLElement) {
  const shell = box.parentElement!;
  const root = shell.offsetParent as HTMLElement | null;
  if (!root) return;
  const r = root.getBoundingClientRect(),
    a = anchor.getBoundingClientRect();
  const scale = r.width / root.offsetWidth || 1;
  const frame = box.closest("[data-composer-frame]")?.getBoundingClientRect();
  const left = Math.max(0, frame?.left ?? 0) + 8 * scale,
    right = Math.min(innerWidth, frame?.right ?? innerWidth) - 8 * scale;
  const width = Math.min(468, Math.max(1, (right - left) / scale));
  const x = Math.max(left, Math.min(a.left, right - width * scale));
  shell.style.width = width + "px";
  box.style.width = width + "px";
  shell.style.left = (x - r.left) / scale + "px";
  const above = (a.top - Math.max(0, frame?.top ?? 0)) / scale - 8;
  const below = (Math.min(innerHeight, frame?.bottom ?? innerHeight) - a.bottom) / scale - 8;
  const up = above >= Math.min(box.scrollHeight, below) - 1;
  const height = Math.min(box.scrollHeight, Math.max(60, up ? above : below));
  box.style.maxHeight = height + "px";
  shell.style.top = ((up ? a.top : a.bottom) - r.top) / scale - (up ? height : 0) + "px";
  box.dataset.above = String(up);
  const crop = Math.max(0, height - Math.min(anchor.offsetHeight, a.height / scale));
  const offset = Math.max(0, (a.left - x) / scale);
  box.style.setProperty(
    "--mc-closed",
    `inset(${up ? crop : 0}px 0px ${up ? 0 : crop}px ${offset}px round 6px)`,
  );
}

function ComposerPopup({
  name,
  open,
  reduced,
  triggers,
  onDismiss,
  children,
  active,
  highlight,
  keyboard,
  count,
  listProps,
}: {
  listProps: React.HTMLAttributes<HTMLDivElement>;
  name: MenuName;
  open: boolean;
  reduced: boolean;
  triggers: React.RefObject<Partial<Record<MenuName, HTMLButtonElement>>>;
  onDismiss: () => void;
  children: (listProps: React.HTMLAttributes<HTMLDivElement>) => ReactNode;
  active: number;
  highlight: boolean;
  keyboard: boolean;
  count: number;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const slide = useRef<HTMLSpanElement>(null);
  const previousHighlight = useRef(false);
  const dismiss = useRef(onDismiss);
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => {
    dismiss.current = onDismiss;
  });
  useLayoutEffect(() => {
    const box = panel.current;
    if (!box) return;
    if (!open) {
      delete box.dataset.open;
      previousHighlight.current = !!slide.current?.dataset.visible;
      if (reduced) {
        setMounted(false);
        return;
      }
      const timer = window.setTimeout(() => setMounted(false), 300);
      return () => window.clearTimeout(timer);
    }
    const anchor = triggers.current[name] ?? triggers.current.add;
    if (!anchor || !count) {
      dismiss.current();
      return;
    }
    setMounted(true);
    const updateFade = () => {
      if (name === "add")
        box.toggleAttribute("data-more", box.scrollHeight - box.scrollTop > box.clientHeight + 1);
    };
    const place = () => {
      const align = name === "add" ? "span" : name === "model" || name === "apps" ? "right" : "left";
      if (name === "approval") {
        placeApproval(box, anchor);
        return;
      }
      placePanel(box, anchor, align, true);
      updateFade();
      const rect = box.getBoundingClientRect();
      const zoom = rect.width / box.offsetWidth || 1;
      const left = Math.max(0, (anchor.getBoundingClientRect().left - rect.left) / zoom);
      const height = box.scrollHeight > box.clientHeight ? rect.height / zoom : box.offsetHeight;
      const crop = Math.max(0, height - anchor.offsetHeight);
      const above = box.dataset.above === "true";
      box.style.setProperty(
        "--mc-closed",
        `inset(${above ? crop : 0}px 0px ${above ? 0 : crop}px ${left}px round 6px)`,
      );
    };
    const scroll = (e: Event) => {
      if (e.target === box) updateFade();
      else place();
    };
    const outside = (e: PointerEvent) => {
      if (!box.contains(e.target as Node) && !anchor.contains(e.target as Node)) dismiss.current();
    };
    place();
    // A keyboard selection can reopen on its previous row. Restore the fill
    // without gliding from the first row of the newly mounted list.
    const bar = slide.current;
    if (name === "approval" && highlight && previousHighlight.current && bar) {
      const selected = box.querySelector<HTMLElement>("[data-active=true]");
      if (selected) {
        bar.style.transition = "none";
        bar.dataset.visible = "true";
        bar.style.transform = "translateY(" + selected.offsetTop + "px)";
        bar.style.height = selected.offsetHeight + "px";
        bar.getBoundingClientRect();
        bar.style.removeProperty("transition");
      }
    }
    // Resolve the measured crop before the opening CSS transition starts.
    box.getBoundingClientRect();
    box.dataset.open = "true";
    box.querySelector<HTMLElement>(".mc-choices")?.focus({
      preventScroll: true,
    });
    const selected = box.querySelector<HTMLElement>('[aria-selected="true"]');
    box.scrollTop = selected
      ? Math.max(
          0,
          selected.offsetTop + selected.offsetHeight - box.clientHeight + (name === "approval" ? 4 : 0),
        )
      : 0;
    const observer = new ResizeObserver(place);
    observer.observe(box);
    observer.observe(box.parentElement!.parentElement!);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", scroll, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [open, name, count, triggers, reduced]);
  useLayoutEffect(() => {
    const box = panel.current,
      bar = slide.current;
    const option = box?.querySelector<HTMLElement>("[data-active=true]");
    if (!open || !box || !option || !bar) return;
    const top = option.offsetTop,
      height = option.offsetHeight;
    if (keyboard || (name === "approval" && highlight)) {
      if (top < box.scrollTop) box.scrollTop = top;
      else if (top + height > box.scrollTop + box.clientHeight)
        box.scrollTop = top + height - box.clientHeight + (name === "approval" ? 4 : 0);
    }
    if (!highlight) {
      delete bar.dataset.visible;
      return;
    }
    bar.style.transform = `translateY(${top}px)`;
    bar.style.height = height + "px";
    if (!bar.dataset.visible) {
      bar.getBoundingClientRect();
      bar.dataset.visible = "true";
    }
  }, [active, open, highlight, keyboard, count]);
  if (!open && !mounted) return null;
  return (
    <div className="mc-menu-shell" data-approval={name === "approval" || undefined} data-visible={open}>
      <div ref={panel} className={"mc-popup mc-popup-" + name} inert={!open} aria-hidden={!open}>
        <span ref={slide} className="mc-hover" aria-hidden />
        {children(listProps)}
      </div>
    </div>
  );
}

const voiceBars = 16;
const sampleInterval = 120;
const quietLevel = 2;
const silentTrace = () => Array<number>(voiceBars).fill(quietLevel);

function VoiceTrace({ recording, duration }: { recording: boolean; duration: number }) {
  const [levels, setLevels] = useState(silentTrace);
  useLayoutEffect(() => {
    if (!recording) return;
    setLevels(silentTrace());
    let elapsed = 0;
    let quietSamples = 0;
    const timer = window.setInterval(() => {
      elapsed += sampleInterval;
      const speaking = elapsed < duration;
      const level = speaking && Math.random() > 0.3 ? 4.8 + Math.random() * 11.2 : quietLevel;
      setLevels((previous) => [...previous.slice(1), level]);
      // Continue advancing until the last spoken sample has left the trace.
      if (!speaking && ++quietSamples === voiceBars) window.clearInterval(timer);
    }, sampleInterval);
    return () => window.clearInterval(timer);
  }, [recording, duration]);
  return (
    <div aria-hidden className="mc-wave">
      {levels.map((height, i) => (
        <i key={i} style={{ height }} />
      ))}
    </div>
  );
}

// Animate the natural button width without fixing the width across locales or resizes.
function ComposerFace({
  choice,
  icon,
  label,
  model,
  reduced,
}: {
  choice: string;
  icon?: ReactNode;
  label: string;
  model?: boolean;
  reduced: boolean;
}) {
  const face = useRef<HTMLSpanElement>(null);
  const last = useRef({ choice, width: 0 });
  useLayoutEffect(() => {
    const el = face.current!,
      button = el.parentElement!;
    const width = button.offsetWidth;
    if (!model && last.current.choice !== choice && !reduced) el.dataset.morph = "";
    if (model && last.current.choice !== choice && !reduced) {
      if (model && last.current.width !== width) {
        button.animate([{ width: last.current.width + "px" }, { width: width + "px" }], {
          duration: 460,
          easing: "cubic-bezier(.25,1,.5,1)",
        });
      }
      el.querySelector(".mc-name")?.animate(
        [
          { opacity: 0, transform: "translateY(30%)", filter: "blur(3px)" },
          { opacity: 1, transform: "none", filter: "none" },
        ],
        { duration: 460, easing: "cubic-bezier(.25,1,.5,1)" },
      );
      el.querySelector(".mc-symbol")?.animate(
        [
          { opacity: 0, transform: "scale(.6) rotate(-12deg)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520, easing: "cubic-bezier(.25,1,.5,1)" },
      );
    }
    last.current = { choice, width };
  }, [choice, model, reduced]);
  return (
    <span key={choice} ref={face} className={model ? "mc-model-face" : "mc-mode " + choice}>
      {icon && <span className="mc-symbol">{icon}</span>}
      <span className={model ? "mu-elide mc-name" : "mc-name"}>{label}</span>
    </span>
  );
}

function AgentComposer(p: ChatComposerProps) {
  const zh = p.locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const labels = resolveLabels(DEFAULT_LABELS, p.labels);
  const models = p.models?.length ? p.models : agentModels;
  const folders =
    p.folders ??
    (zh
      ? ["第三季度活动", "品牌素材", "招聘", "调研"]
      : ["Q3 Campaign", "Brand assets", "Hiring", "Research"]);
  const apps: ComposerApp[] = p.apps ?? appList;
  const [text, setText] = useState(p.value ?? "");
  const [modelId, setModel] = useState(models[0].id);
  const model = models.find((m) => m.id === modelId) ?? models[0];
  const [preference, setApproval] = useState<ApprovalMode>(p.newThread ? "auto" : "ask");
  const host = usePermissionHost(p.permissionHost, zh);
  const home = p.permissionHost ? undefined : p.newThread;
  const fullBlock =
    home && !home.confirmFullAccess ? t("Confirm in the desktop app", "需要在桌面应用中确认") : host.block;
  const pendingSend = useRef<AbortController | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sendError, setSendError] = useState(false);
  const approval = p.permissionHost
    ? (["ask", "auto", "full"] as const)[host.effective ?? 0]
    : (p.approval ?? preference);
  const [folder, setFolder] = useState(p.folder ?? null);
  const [connected, setApps] = useState(p.connectedApps ?? (p.apps ? [] : ["gmail"]));
  const [plan, setPlan] = useState(false);
  const [note, announce] = useState("");
  const [learning, setLearning] = useState(false);
  const [menu, open] = useState<MenuName | null>(null);
  const [active, highlight] = useState(0);
  const [highlightSource, setHighlight] = useState<"pointer" | "key" | null>(null);
  const [record, setRecord] = useState(false);
  const recording = p.voiceRecording ?? record;
  const [heard, setHeard] = useState(0);
  const reduced = useHydratedReducedMotion();
  const area = useRef<HTMLTextAreaElement>(null),
    dictationView = useRef<HTMLDivElement>(null),
    measure = useRef<HTMLTextAreaElement>(null);
  const triggers = useRef<Partial<Record<MenuName, HTMLButtonElement>>>({});
  const id = useId();
  const tray = p.tray !== false;
  const sample =
    p.dictation ??
    t("Draft a short update for the team about this week's progress", "给团队起草一份本周工作进展简报。");
  const tokens = useMemo(() => sample.match(/\S+\s*|\s+/gu) ?? [], [sample]);
  const transcript = zh ? Array.from(sample) : tokens;
  const wordInterval = zh ? 136 : 320;
  const heardText = transcript.slice(0, heard).join("").trimEnd();
  const joiner = text && !/\s$/.test(text) && !zh ? " " : "";
  useLayoutEffect(() => {
    const el = dictationView.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [heardText, recording]);
  const modes: Choice[] = [
    {
      id: "ask",
      name: t("Request approval", "请求审批"),
      icon: <ComposerIcon name="hand" />,
      detail: t(
        "Always ask before editing outside files or using the internet",
        "修改外部文件或使用网络前先询问",
      ),
    },
    {
      id: "auto",
      name: t("Approve for me", "自动审批"),
      icon: <ComposerIcon name="circle-check" />,
      detail: t("Only ask for potentially unsafe actions", "仅在操作可能有风险时询问"),
    },
    {
      id: "full",
      name: t("Full access", "完全访问"),
      icon: <ComposerIcon name="shield-alert" />,
      detail: t(
        "Unrestricted access to the internet and all files on your computer",
        "允许访问网络及电脑上的全部文件",
      ),
    },
  ];
  const mode = modes.find((m) => m.id === approval) ?? modes[0];
  const headings = {
    add: t("Add", "添加"),
    approval: t("How should actions be approved?", "如何审批操作？"),
    model: t("Select a model", "选择模型"),
    folder: t("Work in a folder", "在文件夹中工作"),
    apps: t("Apps", "应用"),
  };
  const actions: Choice[] = [
    { id: "files", name: t("Files and folders", "文件和文件夹"), icon: <ComposerIcon name="paperclip" /> },
    { id: "claude", name: t("Attach Claude", "附加 Claude"), icon: <ComposerIcon name="claude" /> },
    ...(tray && folders.length
      ? [
          {
            id: "folder",
            name: headings.folder,
            icon: <ComposerIcon name="folder" />,
            detail: t("Choose a folder for this chat", "为本次会话选择文件夹"),
          },
        ]
      : []),
    {
      id: "goal",
      name: t("Goal", "目标"),
      icon: <ComposerIcon name="target" />,
      detail: t("Set a goal to keep working toward", "设置持续执行的目标"),
    },
    {
      id: "plan",
      name: t("Plan mode", "计划模式"),
      icon: <ComposerIcon name="lightbulb" />,
      checked: plan,
      detail: plan ? t("Turn off plan mode", "关闭计划模式") : t("Turn on plan mode", "打开计划模式"),
    },
    { id: "skill", name: t("Record a skill", "录制技能"), icon: <ComposerIcon name="circle-dot" /> },
    {
      id: "draw",
      name: t("Draw", "绘图"),
      icon: <ComposerIcon name="draw" />,
      detail: t("Sketch a drawing", "绘制草图"),
    },
    {
      id: "documents",
      name: t("Documents", "文档"),
      icon: <ComposerIcon name="documents" />,
      heading: t("Plugins", "插件"),
      detail: t("Create and edit documents", "创建和编辑文档"),
    },
    {
      id: "pdf",
      name: "PDF",
      icon: <ComposerIcon name="pdf" />,
      detail: t("Read, create and verify PDFs", "读取、创建与验证 PDF"),
    },
    ...(!tray && apps.length
      ? [{ id: "apps", name: t("Connect apps", "连接应用"), icon: <ComposerIcon name="link-2" /> }]
      : []),
  ];
  const menus: Record<MenuName, Choice[]> = {
    add: actions,
    approval: modes.map((m, i) => ({
      ...m,
      checked: !host.loading && m.id === approval && !(home && m.id === "full"),
      detail: host.pending === permissionModes[i] ? host.status : (m.id === "full" && fullBlock) || m.detail,
    })),
    model: models.map((m) => ({
      ...m,
      icon: m.logo ?? <ComposerIcon name={m.name} />,
      checked: m.id === model.id,
      detail: m.description ?? m.tag,
    })),
    folder: folders.map((name) => ({
      id: name,
      name,
      icon: <ComposerIcon name="folder" />,
      checked: name === folder,
    })),
    apps: apps.map((a) => ({
      ...a,
      icon: a.logo ?? <ComposerIcon name={a.id} />,
      checked: connected.includes(a.id),
    })),
  };
  const rows = menu ? menus[menu] : [];
  const hovered = Math.min(active, rows.length - 1);

  useEffect(() => {
    setText(p.value ?? "");
  }, [p.value]);
  const effective = useRef(approval);
  useLayoutEffect(() => {
    if (effective.current === approval) return;
    effective.current = approval;
    announce(zh ? "已选择" + mode.name : mode.name + " selected.");
    if (p.permissionHost && menu === "approval") close();
  }, [approval]);
  useEffect(() => {
    setFolder(p.folder ?? null);
  }, [p.folder]);
  useEffect(() => {
    if (p.connectedApps) setApps(p.connectedApps);
  }, [p.connectedApps]);
  useLayoutEffect(() => {
    const input = area.current!,
      mirror = measure.current!;
    const size = () => {
      input.style.height = Math.min(80, Math.max(40, mirror.scrollHeight)) + "px";
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(mirror);
    return () => observer.disconnect();
  }, [text, recording, heardText]);
  useEffect(() => {
    if (!recording) {
      setHeard(0);
      return;
    }
    if (!transcript.length) return;
    let count = 0;
    const timer = window.setInterval(() => {
      setHeard(++count);
      if (count >= transcript.length) window.clearInterval(timer);
    }, wordInterval);
    return () => window.clearInterval(timer);
  }, [recording, transcript.length, wordInterval]);
  function close(focus = true) {
    if (menu === "approval") host.cancel();
    if (focus && menu) (triggers.current[menu] ?? triggers.current.add)?.focus({ preventScroll: true });
    open(null);
    setLearning(false);
  }
  function show(next: MenuName) {
    if (menu === next) {
      close();
      return;
    }
    setLearning(false);
    if (menu === "approval") host.cancel();
    setHighlight(next === "approval" && triggers.current.approval?.matches(":focus-visible") ? "key" : null);
    highlight(
      Math.max(
        0,
        menus[next].findIndex((o) => o.checked),
      ),
    );
    open(next);
  }
  function voice(use: boolean) {
    if (use && heardText) setText(text + joiner + heardText);
    setRecord(false);
    p.onVoiceInput?.(false);
    area.current?.focus();
  }
  function choose(item: Choice) {
    const key = item.id;
    if (menu !== "approval") announce(item.name);
    if (menu === "add") {
      if (key === "apps") {
        show("apps");
        return;
      }
      p.onAttach?.(key as ComposerAction);
      if (key === "folder") {
        show("folder");
        return;
      }
      if (key === "plan") {
        setPlan(!plan);
        p.onPlanChange?.(!plan);
      }
    } else if (menu === "apps") {
      const next = connected.includes(key) ? connected.filter((a) => a !== key) : [...connected, key];
      setApps(next);
      p.onAppsChange?.(next);
      announce(item.name + (next.includes(key) ? t(" connected", " 已连接") : t(" disconnected", " 已断开")));
    } else if (menu === "model") {
      setModel(key);
      p.onModelChange?.(key);
    } else if (menu === "approval") {
      if (p.permissionHost) {
        if (!host.loading && !host.pending && key === approval) close();
        else void host.select(permissionModes[modes.findIndex((m) => m.id === key)]);
        return;
      }
      if (key === "full" && fullBlock) return;
      if (p.approval === undefined) setApproval(key as ApprovalMode);
      p.onApprovalChange?.(key as ApprovalMode);
    } else if (menu === "folder") {
      const next = key === folder ? null : key;
      setFolder(next);
      p.onFolderChange?.(next);
      if (!next) announce(headings.folder);
    }
    close();
  }
  function pointAt(index: number) {
    highlight(index);
    setHighlight("pointer");
  }
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Tab") {
      close();
      return;
    }
    if (!rows.length || e.target !== e.currentTarget) return;
    if (e.key === "Home") highlight(0);
    else if (e.key === "End") highlight(rows.length - 1);
    else if (["ArrowUp", "ArrowDown"].includes(e.key))
      highlight((hovered + (e.key === "ArrowUp" ? -1 : 1) + rows.length) % rows.length);
    else if (e.key === "Enter" || e.key === " ") choose(rows[hovered]);
    else return;
    setHighlight("key");
    e.preventDefault();
  }
  function trigger(key: MenuName, label: string, children: ReactNode) {
    return (
      <button
        type="button"
        className={"mc-" + key}
        data-alert={(key === "approval" && approval === "full") || undefined}
        aria-label={label}
        ref={(el) => {
          triggers.current[key] = el ?? undefined;
        }}
        aria-haspopup={key === "add" || key === "apps" ? "menu" : "listbox"}
        aria-expanded={menu === key}
        aria-controls={menu === key ? id + "-" + key : undefined}
        onClick={() => show(key)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show(key);
          }
        }}
      >
        {children}
      </button>
    );
  }
  function cancelSend() {
    pendingSend.current?.abort();
    pendingSend.current = null;
    setConfirming(false);
  }
  useLayoutEffect(() => {
    setSendError(false);
    setConfirming(false);
    return () => {
      pendingSend.current?.abort();
      pendingSend.current = null;
    };
  }, [home?.draftId, !!home?.confirmFullAccess, approval, text, model.id, p.generating]);

  async function send() {
    // Enter in the focused field submits only the draft. Dictation stays
    // separate until the user explicitly accepts it.
    if (!text.trim() || p.generating || host.pending || host.loading || pendingSend.current) return;
    if (home && approval === "full") {
      if (!home.confirmFullAccess) {
        setSendError(true);
        return;
      }
      const controller = new AbortController();
      pendingSend.current = controller;
      setConfirming(true);
      setSendError(false);
      area.current?.focus();
      try {
        const result = await home.confirmFullAccess(controller.signal);
        if (controller.signal.aborted || !result) return;
        if (
          !result.fullAccessActive ||
          result.revocation?.status === "pending" ||
          result.revocation?.status === "cleanup_failed"
        ) {
          setSendError(true);
          return;
        }
      } catch {
        if (!controller.signal.aborted) setSendError(true);
        return;
      } finally {
        if (pendingSend.current === controller) {
          pendingSend.current = null;
          setConfirming(false);
        }
      }
    }
    p.onSend?.(text.trim(), model.id);
    p.onSubmitPrompt?.(text.trim(), model, {
      approval,
      folder: tray ? folder : null,
      connectedApps: connected,
      plan,
    });
    setText("");
    area.current?.focus();
  }
  const appLabel = t("Connect apps", "连接应用");
  return (
    <section
      className="mui-anim mu-live mc-agent"
      aria-label={t("Message composer", "消息输入框")}
      onKeyDown={(e) => {
        // Escape belongs to the focused control. An open menu gets the first Escape.
        if (e.key !== "Escape" || e.defaultPrevented || e.nativeEvent.isComposing) return;
        if (confirming) cancelSend();
        else if (menu) close();
        else if (recording) voice(false);
        else return;
        e.preventDefault();
      }}
    >
      <AgentStyles />
      <ComponentStyles name="AgentComposer" css={agentComposerCss} />
      <div
        className="mc-write"
        onClick={(e) => {
          if (!(e.target as Element).closest("button,input,textarea,a")) area.current?.focus();
        }}
      >
        {typeof p.tray !== "boolean" && p.tray}
        <div className="mc-editor">
          <textarea
            className="mc-measure"
            ref={measure}
            rows={1}
            tabIndex={-1}
            readOnly
            inert
            aria-hidden
            value={recording && heardText ? text + joiner + heardText : text}
          />
          <textarea
            ref={area}
            className="mui-cc-area"
            aria-label={p.labels?.inputAria ?? t("Message", "消息")}
            rows={2}
            readOnly={recording || confirming}
            value={text}
            placeholder={
              recording
                ? ""
                : (p.placeholder ?? p.labels?.placeholder ?? t("Start by typing...", "开始输入…"))
            }
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                send();
              }
            }}
          />
          {recording && (
            <div className="mc-heard" ref={dictationView} aria-hidden>
              {text}
              {heardText && joiner}
              <span>{heardText}</span>
            </div>
          )}
        </div>
        {(confirming || sendError) && (
          <div className="mc-preflight" role="status">
            {confirming
              ? t("Waiting for desktop confirmation…", "等待桌面应用确认…")
              : fullBlock || t("Full access not confirmed. Try again.", "完全访问尚未确认，请重试")}
            {confirming && (
              <button type="button" onClick={cancelSend}>
                {t("Cancel", "取消")}
              </button>
            )}
          </div>
        )}
        <div className="mc-bar" inert={confirming}>
          {trigger("add", headings.add, <ComposerIcon name="plus" />)}
          {trigger(
            "approval",
            host.loading ? host.block : mode.name,
            <ComposerFace
              choice={approval}
              icon={mode.icon}
              label={host.loading ? host.block : mode.name}
              reduced={reduced}
            />,
          )}
          <div className="mc-swap">
            <div className="mc-normal" inert={recording} aria-hidden={recording}>
              {trigger(
                "model",
                model.name,
                <>
                  <ComposerFace
                    model
                    choice={model.id}
                    icon={
                      model.logo ?? (model.name !== "Auto" && <ComposerIcon name={model.name} size={14} />)
                    }
                    label={model.name}
                    reduced={reduced}
                  />
                  <span className="mc-chevron">
                    <ComposerIcon name="chevron-down" size={14} />
                  </span>
                </>,
              )}
              <button
                className="mc-mic"
                type="button"
                aria-label={p.labels?.voiceStartAria ?? t("Voice input", "语音输入")}
                disabled={p.generating}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setRecord(true);
                  p.onVoiceInput?.(true);
                }}
              >
                <ComposerIcon name="mic" />
              </button>
              <button
                type="button"
                className="mc-send"
                aria-label={
                  p.generating
                    ? (p.labels?.stopGenerating ?? t(labels.stopGenerating, "停止生成"))
                    : (p.labels?.send ?? t("Send message", "发送消息"))
                }
                disabled={p.generating ? !p.onStop : !text.trim() || !!host.pending || host.loading}
                onClick={p.generating ? () => p.onStop?.() : send}
              >
                {p.generating ? <span /> : <ComposerIcon name="arrow-up" />}
              </button>
            </div>
            <div className="mc-voice" inert={!recording} aria-hidden={!recording}>
              <VoiceTrace recording={recording} duration={transcript.length * wordInterval} />
              <button
                className="mc-discard"
                type="button"
                aria-label={t("Discard recording", "放弃录音")}
                onClick={() => voice(false)}
              >
                <ComposerIcon name="x" />
              </button>
              <button
                className="mc-confirm"
                type="button"
                aria-label={t("Use recording", "使用录音")}
                onClick={() => voice(true)}
              >
                <ComposerIcon name="check" />
              </button>
            </div>
          </div>
        </div>
      </div>
      {tray && (
        <div className="mc-foot" inert={confirming}>
          {p.foot ?? (
            <>
              {folders.length > 0 &&
                trigger(
                  "folder",
                  folder || headings.folder,
                  <>
                    <ComposerIcon name="folder-blue" />
                    <span className="mu-elide">{folder || headings.folder}</span>
                  </>,
                )}
              {apps.length > 0 &&
                trigger(
                  "apps",
                  appLabel,
                  <>
                    <span>{appLabel}</span>
                    <span className="mc-logos">
                      {apps.slice(0, 3).map((app) => (
                        <span key={app.id}>{app.logo ?? <ComposerIcon name={app.id} size={13} />}</span>
                      ))}
                    </span>
                  </>,
                )}
            </>
          )}
        </div>
      )}

      {(Object.keys(menus) as MenuName[]).map((name) => {
        const menuId = id + "-" + name;
        const selectable = name !== "apps" && name !== "add";
        return (
          <ComposerPopup
            key={name}
            name={name}
            open={menu === name}
            reduced={reduced}
            triggers={triggers}
            onDismiss={() => close(false)}
            active={hovered}
            highlight={!!highlightSource}
            keyboard={highlightSource === "key"}
            count={menus[name].length}
            listProps={{
              tabIndex: -1,
              id: menuId,
              role: selectable ? "listbox" : "menu",
              "aria-label": name === "add" ? t("Add to the chat", "添加到对话") : headings[name],
              "aria-activedescendant": hovered >= 0 ? menuId + "-" + hovered : undefined,
              onKeyDown: navigate,
            }}
          >
            {(listProps) => (
              <>
                {name !== "model" && (
                  <div className="mc-caption">
                    <span>{headings[name]}</span>
                    {name === "approval" && (
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          if (host.pending) {
                            host.cancel();
                            return;
                          }
                          if (p.onLearnMore) {
                            p.onLearnMore();
                            close();
                          } else setLearning(!learning);
                        }}
                      >
                        {host.pending ? t("Cancel", "取消") : t("Learn more", "了解更多")}
                      </button>
                    )}
                  </div>
                )}
                {name === "approval" && host.error && <p role="alert">{host.status}</p>}
                {learning && menu === name && (
                  <p>
                    {t(
                      "Choose what the agent may do without asking. Your host enforces the selected permissions.",
                      "选择哪些操作可免审批执行。实际权限由宿主系统控制。",
                    )}
                  </p>
                )}
                <div className="mc-choices" {...listProps}>
                  {menus[name].map((item, i) => (
                    <Fragment key={item.id}>
                      {item.heading && <div className="mc-caption">{item.heading}</div>}
                      <div
                        className="mc-option"
                        data-active={i === hovered}
                        id={menuId + "-" + i}
                        aria-disabled={
                          (name === "approval" &&
                            (host.loading || !!host.pending || (item.id === "full" && !!fullBlock))) ||
                          undefined
                        }
                        aria-busy={(name === "approval" && host.pending === permissionModes[i]) || undefined}
                        data-mode={name === "approval" ? item.id : undefined}
                        role={
                          selectable ? "option" : item.checked === undefined ? "menuitem" : "menuitemcheckbox"
                        }
                        aria-checked={selectable ? undefined : item.checked}
                        aria-selected={selectable ? item.checked : undefined}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== "touch" && highlightSource !== "key") pointAt(i);
                        }}
                        onPointerMove={(e) => {
                          if (e.pointerType !== "touch" && highlightSource !== "pointer") pointAt(i);
                        }}
                        onPointerLeave={() => {
                          if (highlightSource === "pointer") setHighlight(null);
                        }}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(item)}
                      >
                        <span className="mc-option-logo">{item.icon}</span>
                        <span className="mc-option-label">
                          {name === "approval" ? (
                            <span className="mc-option-name" dir="auto" title={item.name}>
                              {item.name}
                            </span>
                          ) : (
                            item.name
                          )}
                          {item.detail &&
                            (name === "approval" ? (
                              <span className="mc-description" dir="auto">
                                {item.detail}
                              </span>
                            ) : (
                              <small>{item.detail}</small>
                            ))}
                        </span>
                        <span className="mc-check" data-checked={!!item.checked} aria-hidden>
                          <ComposerIcon name="check" />
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>
            )}
          </ComposerPopup>
        );
      })}
      <p role="status" className="mu-sr" style={{ margin: 0 }}>
        {host.status || note}
      </p>
    </section>
  );
}

const agentComposerCss = `
.mc-agent.mu-live{font-family:Inter,InterVariable,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-variant-numeric:normal;letter-spacing:normal;font-feature-settings:normal;font-variation-settings:normal;max-width:560px;background:var(--mui-surface-2);border-radius:16px;box-shadow:var(--elev);--sub:color-mix(in srgb,var(--mui-text) 64%,var(--mui-panel));--mc-light:var(--sub);--mc-icon:color-mix(in srgb,var(--mui-text) 49%,var(--mui-panel));--mc-ease:cubic-bezier(.22,1,.36,1);--mc-tint:color-mix(in srgb,var(--mui-text) 3%,transparent)}
.mc-preflight{display:flex;align-items:center;gap:8px;font-size:12px;padding-inline:4px}
.mc-agent .mc-preflight button{color:var(--mui-blue)}
.mc-agent .mc-write{z-index:2;border-radius:16px;cursor:text;padding:14px 10px 10px;background:var(--mui-panel);box-shadow:var(--elev);position:relative}
.mc-editor{padding:0 4px;position:relative}
.mc-agent .mc-editor textarea{display:block;background:none;border:0;outline:none;resize:none;line-height:20px;padding:0;width:100%;color:var(--mui-text)}
.mc-agent textarea.mui-cc-area{min-height:40px;max-height:80px;transition:height .26s var(--mc-ease)}
.mc-agent textarea.mc-measure{position:absolute;visibility:hidden;pointer-events:none;height:0;overflow:hidden;width:calc(100% - 8px)}
.mc-agent textarea::placeholder{color:var(--sub);opacity:1}
.mc-agent .mc-choices:focus,.mc-agent .mc-popup-approval:focus-visible{outline:none}
.mc-agent .mc-mic,.mc-agent .mc-add,.mc-mode.ask svg,.mc-mode.auto svg{color:var(--mc-icon)}
.mc-bar,.mc-foot,.mc-mode,.mc-caption,.mc-normal,.mc-voice,.mc-model-face,.mc-symbol,.mc-chevron{display:flex;align-items:center}
.mc-bar{margin-top:14px;gap:4px;color:var(--sub)}
.mc-agent button{transition:background-color .16s,color .16s,transform .16s var(--mc-ease)}
.mc-agent .mc-bar button{height:28px;min-width:28px;border-radius:8px}
.mc-agent :is(.mc-foot,.mc-bar) button:is(:hover,[aria-expanded=true]):enabled{background:var(--mc-tint);color:var(--mui-text)}
.mc-agent .mc-approval{overflow:clip;white-space:nowrap;padding:0 10px 0 8px;transition-duration:.2s,.16s,.16s;flex:none}
.mc-mode,.mc-model-face{gap:6px;min-width:0}
.mc-symbol{flex:none}
.mc-option[data-mode=full] .mc-option-logo{color:var(--mui-red)}
.mc-bar .mc-model{color:var(--mui-text);padding:0 6px 0 8px;gap:4px;min-width:0;overflow:hidden}
.mc-chevron{color:var(--mc-icon);justify-content:center;flex:none;width:16px;height:16px}
.mc-chevron svg{transition:transform .22s var(--mc-ease)}
.mc-model[aria-expanded=true] .mc-chevron svg{transform:rotate(180deg)}
.mc-swap{display:grid;grid-template-columns:minmax(0,1fr);margin-left:auto;min-width:0}
.mc-normal,.mc-voice{grid-area:1 / 1;justify-content:flex-end;min-width:0;gap:4px;transition:opacity .22s ease-out,transform .32s var(--mc-ease)}
.mc-voice{gap:6px}
.mc-swap [inert]{pointer-events:none;opacity:0}
.mc-normal[inert]{transform:translateY(-6px)}
.mc-voice[inert]{transform:translateY(6px)}
.mc-agent :is(.mc-send,.mc-confirm){margin-left:2px}
.mc-agent .mc-bar button:is(.mc-send,.mc-confirm):enabled{background:var(--mui-primary);color:var(--mui-primary-text)}
.mc-agent .mc-bar button:is(.mc-send,.mc-confirm){transition-duration:.2s,.2s,.16s}
.mc-agent .mc-send:disabled{background:var(--soft);color:var(--mc-icon);opacity:.8}
.mc-send span{background:currentColor;width:10px;height:10px;border-radius:2px}
.mc-agent button:active:not(:disabled){transform:scale(.97)}
.mc-foot{min-height:36px;padding:0 6px;gap:8px;line-height:16px;justify-content:space-between;color:var(--sub);font-size:12px;--mc-tint:color-mix(in srgb,var(--mui-text) 4%,transparent)}
.mc-foot button{height:26px;padding:0 8px 0 7px}
.mc-foot .mc-folder{min-width:0;justify-content:flex-start;gap:7px}
.mc-agent svg{display:block;flex-shrink:0}
.mc-foot .mc-apps{flex:none;margin-left:auto;gap:10px;white-space:nowrap}
.mc-logos{display:flex;align-items:center;gap:6px}
.mc-logos>span{display:grid;place-items:center}
.mc-foot .mc-folder>svg,.mc-logos{translate:0 -.25px}
.mc-foot img,.mc-popup img{display:block}
.mc-agent .mc-editor textarea[readonly]{color:transparent;caret-color:transparent}
.mc-agent .mc-heard{position:absolute;inset:0 4px;white-space:pre-wrap;color:var(--mui-text);overflow:hidden;pointer-events:none;overflow-wrap:anywhere}
.mc-heard span{color:var(--sub)}
.mc-wave{height:20px;display:flex;gap:3px;align-items:center;margin-right:6px;overflow:hidden}
.mc-wave i{width:2px;flex:none;background:rgb(0 96 226 / .765);border-radius:1px;transition:height .11s ease-out}
.mc-agent .mc-bar button.mc-discard:enabled{transition:background-color .16s,transform .16s var(--mc-ease);box-shadow:var(--elev);color:var(--mui-text);background:var(--mui-panel)}
.mc-agent .mc-bar button.mc-discard:enabled:hover{background:color-mix(in srgb,var(--mui-text) 2%, var(--mui-panel))}
.mc-agent .mc-popup{position:absolute;z-index:30;outline:none;width:min(260px,100%);max-height:300px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;background:var(--mui-panel);box-shadow:var(--pop);border-radius:10px;padding:4px;clip-path:var(--mc-closed);transition:clip-path .26s cubic-bezier(.4,0,.2,1)}
.mc-agent .mc-popup[inert]{pointer-events:none;z-index:29}
.mc-agent .mc-popup[data-open]{clip-path:inset(-40px round 10px);transition:clip-path .38s cubic-bezier(.32,.72,0,1)}
.mc-agent .mc-popup.mc-popup-approval{width:min(468px,100%)}
.mc-agent .mc-popup-add{width:100%;border-radius:16px;box-shadow:var(--elev)}
.mc-popup-add[data-more]::after{display:block;content:"";pointer-events:none;position:sticky;bottom:-4px;margin:-28px -4px -4px;height:28px;background:linear-gradient(transparent,var(--mui-panel) 90%)}
.mc-choices .mc-caption{margin-top:4px}
.mc-agent .mc-popup-add[data-open]{clip-path:inset(-2px round 16px)}
.mc-popup>:is(.mc-caption,.mc-choices,p){opacity:0;transition:opacity .12s ease-in}
.mc-popup[data-open]>:is(.mc-caption,.mc-choices,p){opacity:1;transition:opacity .22s ease-out .1s}
.mc-caption{justify-content:space-between;color:var(--sub);font-size:12px;padding:6px 8px 2px;line-height:16px}
.mc-popup-approval .mc-caption{padding-bottom:4px;color:var(--mc-light)}
.mc-caption button{color:var(--sub);white-space:nowrap}
.mc-caption button:hover{text-decoration:underline}
.mc-option{position:relative;display:flex;align-items:center;gap:10px;min-height:32px;padding:6px 8px;cursor:pointer}
.mc-hover{position:absolute;top:0;left:4px;right:4px;background:var(--soft);border-radius:6px;pointer-events:none;opacity:0;transition:opacity .16s ease-out}
.mc-hover[data-visible]{opacity:1;transition:opacity .16s ease-out,transform .19s cubic-bezier(.25,1,.3,1),height .19s cubic-bezier(.25,1,.3,1)}
.mc-option>span{display:flex;align-items:center;min-width:0}
.mc-option>.mc-option-label{flex:1;display:block;overflow-wrap:anywhere}
.mc-option small,.mc-description{display:block;font-size:12px;line-height:16px;font-weight:400;color:var(--mc-light)}
.mc-option>.mc-check{color:var(--mui-text);transition:opacity .16s ease-out,transform .26s cubic-bezier(.34,1.5,.64,1)}
.mc-check[data-checked=false]{opacity:0;transform:scale(.6)}
.mc-popup-add small{display:inline;margin-left:8px;font-size:13px}
.mc-popup-approval .mc-option{align-items:flex-start}
.mc-popup-approval .mc-option>span:not(.mc-option-label){margin-top:2px}
.mc-popup-approval p{padding:0 8px}
.mc-popup .mc-option:not([data-mode=full])>span:first-child{color:var(--mc-icon)}
@container(max-width:399px){.mc-mode .mc-name{display:none}.mc-agent .mc-approval{overflow:clip;white-space:nowrap;padding:0}.mc-popup-add small{display:block;margin:0}}
@container(max-width:249px){.mc-wave{gap:2px}.mc-foot{gap:4px}.mc-foot .mc-folder{gap:2px}}
@container(max-width:224px){.mc-foot .mc-folder .mu-elide{display:none}.mc-bar .mc-model{padding-inline:5px 4px;gap:3px}}
@container(max-width:207px){.mc-apps>span:first-child{display:none}.mc-foot{padding-inline:2px}}
[data-composer-tones=reference] .mc-agent.mu-live{
 --mui-panel:#ffffff;
 --mc-strong:#000000;
 --mui-text:rgba(0, 0, 0, 0.88);
 --mc-text:rgba(0, 0, 0, 0.61);
 --sub:rgba(0, 0, 0, 0.45);
 --mc-faint:rgba(0, 0, 0, 0.27);
 --mc-light:rgba(0, 0, 0, 0.36);
 --mc-icon:rgba(0, 0, 0, 0.447);
 --soft:rgba(0, 0, 0, 0.06);
 --mc-tint:rgba(0, 0, 0, 0.03);
 --mui-surface-2:#f5f5f5;
 --mui-primary:rgba(0, 0, 0, 0.88);
 --mui-primary-text:#fcfcfc;
 --mui-red:#c4320a;
 --mc-alert-wash:color-mix(in srgb, #f04438 8%, transparent);
 --elev:0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --pop:0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --mc-focus:rgba(0, 96, 226, 0.7);
 color:var(--mc-text);
}
:where(.dark,[data-theme=dark]) [data-composer-tones=reference] .mc-agent.mu-live{
 --mui-panel:#1c1c1e;
 --mc-strong:#ffffff;
 --mui-text:rgba(255, 255, 255, 0.9);
 --mc-text:rgba(255, 255, 255, 0.62);
 --sub:rgba(255, 255, 255, 0.46);
 --mc-faint:rgba(255, 255, 255, 0.3);
 --mc-light:rgba(255, 255, 255, 0.36);
 --mc-icon:rgba(255, 255, 255, 0.5);
 --soft:rgba(255, 255, 255, 0.08);
 --mc-tint:rgba(255, 255, 255, 0.04);
 --mui-surface-2:#161618;
 --mui-primary:rgba(255, 255, 255, 0.92);
 --mui-primary-text:#161618;
 --mui-red:#ff8a7a;
 --mc-alert-wash:color-mix(in srgb, #ff6b5f 14%, transparent);
 --elev:0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
 --pop:0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 28px -10px rgba(0, 0, 0, 0.6);
 --mc-focus:rgba(77, 141, 255, 0.8);
 color:var(--mc-text);
}
.mc-menu-shell{display:contents;transition:visibility 0s linear}
.mc-menu-shell[data-visible=false]{visibility:hidden;pointer-events:none;transition-delay:.3s}
.mc-mode[data-morph]{animation:mc-model-in .46s cubic-bezier(.25,1,.5,1) both}
.mc-mode[data-morph] .mc-symbol{animation:mc-logo-in .52s cubic-bezier(.25,1,.5,1) both}
@keyframes mc-model-in{from{opacity:0;filter:blur(3px);transform:translateY(30%)}}
@keyframes mc-logo-in{from{opacity:0;transform:scale(.6) rotate(-12deg)}}
.mc-agent .mc-approval{position:relative;display:inline-flex;font-weight:400}
.mc-agent .mc-mode{display:inline-flex}
.mc-mode .mc-symbol,.mc-popup-approval .mc-option-logo{display:grid;place-items:center;width:16px;height:16px;flex:none}
.mc-agent .mc-mode .mc-symbol{color:var(--mc-icon)}
.mc-agent .mc-mode.full .mc-symbol,.mc-agent .mc-approval[data-alert]{color:var(--mui-red)}
.mc-agent .mc-bar .mc-approval[data-alert]:is(:hover,[aria-expanded=true]):enabled{background:var(--mc-alert-wash,color-mix(in srgb,var(--mui-red) 8%,transparent));color:var(--mui-red)}
.mc-agent .mc-popup-approval .mc-caption{align-items:baseline;gap:12px}
.mc-agent .mc-caption button{color:var(--sub);transition:color .14s}
.mc-agent .mc-caption button:hover{color:var(--mui-text);text-underline-offset:3px}
.mc-popup-approval .mc-option{border-radius:6px}
.mc-popup-approval .mc-option>.mc-option-label{display:flex;flex-direction:column;align-items:stretch}
.mc-option-name{color:var(--mui-text);white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.mc-option[aria-selected=true] .mc-option-name{color:var(--mc-strong,var(--mui-text))}
.mc-option[data-mode=full] .mc-option-name{color:var(--mui-red)}
.mc-popup-approval .mc-option[aria-disabled=true]{cursor:not-allowed}
.mc-popup-approval .mc-option[aria-disabled=true]:not([aria-busy]) .mc-option-name{color:var(--sub)}
.mc-popup-approval[inert] .mc-option{transform:translateY(4px)}
.mc-popup-approval[inert][data-above=false] .mc-option{transform:translateY(-4px)}
[data-composer-tones=reference] .mc-agent textarea::placeholder{color:var(--mc-light)}
[data-composer-tones=reference] .mc-agent .mc-send:disabled{opacity:1;color:var(--mc-faint)}
[data-composer-tones=reference] .mc-agent button:focus-visible{outline:2px solid var(--mc-focus);outline-offset:2px}
@container(max-width:400px){
 .mc-agent .mc-approval{width:28px;padding:0;justify-content:center}
 .mc-mode .mc-name{display:block;position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
}
@media(prefers-reduced-motion:reduce){.mc-agent *{transition:none!important;animation:none!important}}
[data-composer-tones=reference] .mc-write{box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04)}
:where(.dark,[data-theme=dark]) [data-composer-tones=reference] .mc-write{box-shadow:0 0 0 .5px rgba(255,255,255,.08),0 1px 2px rgba(0,0,0,.04)}
.mc-menu-shell[data-approval]{display:block;position:absolute;z-index:5}
.mc-agent .mc-menu-shell .mc-popup-approval{position:relative;display:flex;flex-direction:column;z-index:auto}
.mc-popup-approval .mc-choices{display:flex;flex-direction:column}
.mc-agent .mc-logos>span{width:13px;height:13px}
.mc-agent .mc-logos svg{width:13px;height:13px}
.mc-agent .mc-approval,.mc-agent .mc-caption button{gap:normal;appearance:none;text-align:left}
.mc-agent .mc-caption button{border-radius:0}
.mc-popup-approval .mc-hover{transform:translateY(0)}
.mc-popup-approval .mc-option[aria-busy] .mc-description{color:var(--mui-text)}


`;
