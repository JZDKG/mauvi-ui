// @dependency motion (motion/react)
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
} from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, usePendingAction, muiMotion, ActionNote, held, actionLabels, type ActionLabels } from "./shared.js";
import {
  IconArcSpinner,
  IconCheck,
  IconChevronDown,
  IconRefresh,
  IconWrench,
  IconX,
} from "./icons";

export type McpTransport = "stdio" | "http" | "sse";
export type McpTrustLevel = "read-only" | "confirm" | "write";
export type McpConnectionStatus = "connected" | "disconnected" | "error";

export interface McpServerInfo {
  id: string;
  name: string;
  transport: McpTransport;
  trust: McpTrustLevel;
  status: McpConnectionStatus;
  tools?: string[];
  secrets?: string[];
}

export interface McpConnectionTestResult {
  ok: boolean;
  detail: string;
}

export interface McpServerCardLabels extends ActionLabels {
  statusConnected?: string;
  statusDisconnected?: string;
  statusError?: string;
  transportLabel?: string;
  transportGroupAria?: (name: string) => string;
  transportStdio?: string;
  transportHttp?: string;
  transportSse?: string;
  trustLabel?: string;
  trustGroupAria?: (name: string) => string;
  trustReadOnly?: string;
  trustConfirm?: string;
  trustWrite?: string;
  toolsHeading?: (count: number) => string;
  toolsEmpty?: string;
  secretsHeading?: (count: number) => string;
  secretWriteOnlyTag?: string;
  secretSavedTag?: string;
  secretPlaceholder?: string;
  secretInputAria?: (secretName: string) => string;
  secretSave?: string;
  secretSaving?: string;
  secretSaveAria?: (secretName: string) => string;
  testConnection?: string;
  testingConnection?: string;
  testPassed?: string;
  testFailed?: string;
  defaultTestPassDetail?: (
    name: string,
    transport: McpTransport,
    toolCount: number,
  ) => string;
  defaultTestFailDetail?: (name: string) => string;
  announceTransportChanged?: (name: string, transportLabel: string) => string;
  announceTrustChanged?: (name: string, trustLabel: string) => string;
  announceSecretSaved?: (secretName: string) => string;
  announceTestResult?: (name: string, ok: boolean, detail: string) => string;
}

export interface McpServerCardProps {
  server: McpServerInfo;
  onTest?: (id: string) => McpConnectionTestResult | boolean | void | Promise<McpConnectionTestResult | boolean | void>;
  onToggleTrust?: (id: string, trust: McpTrustLevel) => unknown;
  onTransportChange?: (id: string, transport: McpTransport) => unknown;
  onSaveSecret?: (id: string, secretName: string, value: string) => boolean | void | Promise<unknown>;
  testResult?: McpConnectionTestResult;
  defaultToolsExpanded?: boolean;
  testing?: boolean;
  labels?: McpServerCardLabels;
}

const DEFAULT_LABELS: Required<McpServerCardLabels> = {
  ...actionLabels,
  actionFailed: "Could not complete the request. Please try again.",
  statusConnected: "Connected",
  statusDisconnected: "Disconnected",
  statusError: "Error",
  transportLabel: "Transport",
  transportGroupAria: (name) => `${name} transport protocol`,
  transportStdio: "stdio",
  transportHttp: "http",
  transportSse: "sse",
  trustLabel: "Trust tier",
  trustGroupAria: (name) => `${name} trust tier`,
  trustReadOnly: "Read-only",
  trustConfirm: "Confirm",
  trustWrite: "Write",
  toolsHeading: (count) => `Exposed tools (${count})`,
  toolsEmpty: "No tools advertised by this server.",
  secretsHeading: (count) => `Secrets (${count})`,
  secretWriteOnlyTag: "Write-only",
  secretSavedTag: "Saved",
  secretPlaceholder: "Enter new secret value…",
  secretInputAria: (secretName) => `New write-only value for ${secretName}`,
  secretSave: "Save",
  secretSaving: "Saving…",
  secretSaveAria: (secretName) => `Save secret ${secretName}`,
  testConnection: "Test connection",
  testingConnection: "Testing…",
  testPassed: "Handshake OK",
  testFailed: "Connection failed",
  defaultTestPassDetail: (name, transport) => `${name} responded over ${transport.toUpperCase()}`,
  defaultTestFailDetail: (name) =>
    `${name} endpoint unreachable — check transport settings or credentials`,
  announceTransportChanged: (name, transportLabel) =>
    `${name} transport set to ${transportLabel}`,
  announceTrustChanged: (name, trustLabel) =>
    `${name} trust tier set to ${trustLabel}`,
  announceSecretSaved: (secretName) => `Saved write-only secret ${secretName}`,
  announceTestResult: (name, ok, detail) =>
    `${name} connection test ${ok ? "passed" : "failed"}: ${detail}`,
};

const TRANSPORTS: McpTransport[] = ["stdio", "http", "sse"];
const TRUST_LEVELS: McpTrustLevel[] = ["read-only", "confirm", "write"];

const EASE_OUT = muiMotion.ease.out;
const CHIP_SPRING = muiMotion.spring.snappy;

function PlugIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22v-5M9 8V3M15 8V3M6 8h12v4a6 6 0 0 1-12 0V8Z" />
    </svg>
  );
}

function KeyLockIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function McpServerCard(props: McpServerCardProps) {
  return <ServerPanel key={props.server.id} {...props} />;
}

function ServerPanel({
  server,
  onTest,
  onToggleTrust,
  onTransportChange,
  onSaveSecret,
  testResult,
  defaultToolsExpanded = false,
  testing = false,
  labels,
}: McpServerCardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  const activeTransport = server.transport;
  const activeTrust = server.trust;
  const [toolsOpen, setToolsOpen] = useState(defaultToolsExpanded);
  const [testingLocal, setTestingLocal] = useState(false);
  const generation = useRef(0);
  const [innerTestResult, setInnerTestResult] = useState<McpConnectionTestResult>();
  const [announce, setAnnounce] = useState<string>("");

  // What to read out once the host confirms the change, by receipt or through `server`.
  const requested = useRef("");
  const announceChange = () => {
    if (requested.current) setAnnounce(requested.current);
    requested.current = "";
  };

  // Configuration changes invalidate pending diagnostics, but keep focus and secret drafts.
  useEffect(() => {
    generation.current++;
    setTestingLocal(false);
    setInnerTestResult(undefined);
    announceChange();
  }, [activeTransport, activeTrust]);

  const config = usePendingAction({ until: activeTransport + " " + activeTrust });
  const configHeld = !!held(config.state);
  const transportRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trustRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tools = server.tools ?? [];
  const secrets = server.secrets ?? [];
  const isTesting = testing || testingLocal;
  const displayedResult = isTesting ? undefined : innerTestResult ?? testResult;

  const statusLabels: Record<McpConnectionStatus, string> = {
    connected: L.statusConnected,
    disconnected: L.statusDisconnected,
    error: L.statusError,
  };

  const transportLabels: Record<McpTransport, string> = {
    stdio: L.transportStdio,
    http: L.transportHttp,
    sse: L.transportSse,
  };

  const trustLabels: Record<McpTrustLevel, string> = {
    "read-only": L.trustReadOnly,
    confirm: L.trustConfirm,
    write: L.trustWrite,
  };

  const selectTransport = (next: McpTransport, focusIdx?: number) => {
    if (!onTransportChange || isTesting) return;
    if (next !== activeTransport) {
      if (configHeld) return;
      setInnerTestResult(undefined);
      requested.current = L.announceTransportChanged(server.name, transportLabels[next]);
      config.run(() => onTransportChange(server.id, next), announceChange, () => { requested.current = ""; });
    }
    if (focusIdx !== undefined) {
      transportRefs.current[focusIdx]?.focus();
    }
  };

  const selectTrust = (next: McpTrustLevel, focusIdx?: number) => {
    if (!onToggleTrust || isTesting) return;
    if (next !== activeTrust) {
      if (configHeld) return;
      setInnerTestResult(undefined);
      requested.current = L.announceTrustChanged(server.name, trustLabels[next]);
      config.run(() => onToggleTrust(server.id, next), announceChange, () => { requested.current = ""; });
    }
    if (focusIdx !== undefined) {
      trustRefs.current[focusIdx]?.focus();
    }
  };

  const handleRadioKey = <T extends string>(
    e: KeyboardEvent<HTMLDivElement>,
    items: T[],
    current: T,
    onPick: (val: T, idx: number) => void,
  ) => {
    const idx = Math.max(0, items.indexOf(current));
    let nextIdx = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % items.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx >= 0) {
      e.preventDefault();
      onPick(items[nextIdx], nextIdx);
    }
  };

  const handleTest = async () => {
    if (!onTest || isTesting) return;
    const request = ++generation.current;
    setTestingLocal(true);
    setInnerTestResult(undefined);
    try {
      const result = await onTest(server.id);
      if (request !== generation.current || result === undefined) return; // A controlled host supplies testResult.
      const next = typeof result === "boolean"
        ? { ok: result, detail: result
          ? L.defaultTestPassDetail(server.name, activeTransport, tools.length)
          : L.defaultTestFailDetail(server.name) }
        : result;
      setInnerTestResult(next);
      setAnnounce(L.announceTestResult(server.name, next.ok, next.detail));
    } catch {
      if (request !== generation.current) return;
      setInnerTestResult({ ok: false, detail: L.actionFailed });
      setAnnounce(L.actionFailed);
    } finally {
      if (request === generation.current) setTestingLocal(false);
    }
  };

  const toolsPanelId = `${uid}-tools-panel`;
  const collapsedPreview = tools.slice(0, 2).join(", ");

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.div
          className={`mui-anim mui-mcp is-${server.status}`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="McpServerCard" css={css} />
          <span className="mui-mcp-sr" role="status" aria-live="polite">
            {announce}
          </span>

          {/* Header: server icon, name + slug, status dot pill */}
          <div className="mui-mcp-head">
            <div className="mui-mcp-id">
              <span className={`mui-mcp-icon s-${server.status}`}>
                <PlugIcon />
              </span>
              <span className="mui-mcp-name">{server.name}</span>
              <span className="mui-mcp-slug">{server.id}</span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={server.status}
                className={`mui-mcp-status s-${server.status}`}
                initial={reduceMotion ? false : { opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                transition={{ duration: reduceMotion ? 0 : 0.15, ease: EASE_OUT }}
              >
                <i className="mui-mcp-dot" aria-hidden="true" />
                <span>{statusLabels[server.status]}</span>
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Transport & Trust segmented chip controls */}
          <div className="mui-mcp-controls">
            <div className="mui-mcp-ctrl-group">
              <span className="mui-mcp-micro">{L.transportLabel}</span>
              <div
                className="mui-mcp-seg"
                role="radiogroup"
                aria-label={L.transportGroupAria(server.name)}
                onKeyDown={(e) =>
                  handleRadioKey(e, TRANSPORTS, activeTransport, selectTransport)
                }
              >
                {TRANSPORTS.map((t, i) => {
                  const active = activeTransport === t;
                  return (
                    <button
                      key={t}
                      ref={(el) => {
                        transportRefs.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      className={`mui-mcp-seg-btn mono ${active ? "active" : ""}`}
                      disabled={!onTransportChange || isTesting}
                      {...held(config.state)}
                      onClick={() => selectTransport(t)}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-transport-pill`}
                          className="mui-mcp-seg-pill"
                          transition={reduceMotion ? { duration: 0 } : CHIP_SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span className="mui-mcp-seg-label">{transportLabels[t]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mui-mcp-ctrl-group">
              <span className="mui-mcp-micro">{L.trustLabel}</span>
              <div
                className="mui-mcp-seg"
                role="radiogroup"
                aria-label={L.trustGroupAria(server.name)}
                onKeyDown={(e) =>
                  handleRadioKey(e, TRUST_LEVELS, activeTrust, selectTrust)
                }
              >
                {TRUST_LEVELS.map((tr, i) => {
                  const active = activeTrust === tr;
                  return (
                    <button
                      key={tr}
                      ref={(el) => {
                        trustRefs.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      className={`mui-mcp-seg-btn t-${tr} ${active ? "active" : ""}`}
                      disabled={!onToggleTrust || isTesting}
                      {...held(config.state)}
                      onClick={() => selectTrust(tr)}
                    >
                      {active && (
                        <motion.span
                          layoutId={`${uid}-trust-pill`}
                          className={`mui-mcp-seg-pill t-${tr}`}
                          transition={reduceMotion ? { duration: 0 } : CHIP_SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span className="mui-mcp-seg-label">{trustLabels[tr]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Expandable tools list with Motion expand */}
          <div className="mui-mcp-tools-sec">
            <button
              type="button"
              className="mui-mcp-disc"
              aria-expanded={toolsOpen}
              aria-controls={toolsOpen ? toolsPanelId : undefined}
              onClick={() => setToolsOpen((o) => !o)}
            >
              <IconChevronDown
                size={14}
                className={`mui-mcp-chev ${toolsOpen ? "open" : ""}`}
              />
              <IconWrench size={12.5} className="mui-mcp-tool-ico" />
              <span className="mui-mcp-disc-title">{L.toolsHeading(tools.length)}</span>
              {!toolsOpen && tools.length > 0 && (
                <span className="mui-mcp-disc-preview">
                  {collapsedPreview}
                  {tools.length > 2 ? ` +${tools.length - 2}` : ""}
                </span>
              )}
            </button>

            <AnimatePresence initial={false}>
              {toolsOpen && (
                <motion.div
                  key="tools-drawer"
                  id={toolsPanelId}
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
                  style={{ overflow: "hidden" }}
                >
                  <div className="mui-mcp-tools-body">
                    {tools.length > 0 ? (
                      <ul className="mui-mcp-tool-list" role="list">
                        {tools.map((tool) => (
                          <li key={tool} className="mui-mcp-tool-chip">
                            <code>{tool}</code>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mui-mcp-tools-empty">{L.toolsEmpty}</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Secrets rows: name only + write-only input */}
          {secrets.length > 0 && (
            <div className="mui-mcp-secrets">
              <div className="mui-mcp-secrets-head">
                <KeyLockIcon />
                <span className="mui-mcp-micro">{L.secretsHeading(secrets.length)}</span>
              </div>

              <div className="mui-mcp-secret-list">
                {secrets.map((name) => (
                  <SecretRow
                    key={name}
                    name={name}
                    serverId={server.id}
                    serverState={JSON.stringify([server.status, secrets])}
                    labels={L}
                    onSave={isTesting ? undefined : onSaveSecret}
                    onSaved={() => {
                      generation.current++;
                      setTestingLocal(false);
                      setInnerTestResult(undefined);
                      setAnnounce(L.announceSecretSaved(name));
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Animated connection test result banner */}
          <AnimatePresence initial={false}>
            {displayedResult && (
              <motion.div
                key="test-result"
                className={`mui-mcp-result ${displayedResult.ok ? "ok" : "fail"}`}
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                style={{ overflow: "hidden" }}
              >
                <div className="mui-mcp-result-inner">
                  <span className="mui-mcp-result-badge">
                    {displayedResult.ok ? <IconCheck size={12} /> : <IconX size={12} />}
                    <span>{displayedResult.ok ? L.testPassed : L.testFailed}</span>
                  </span>
                  <span className="mui-mcp-result-detail">{displayedResult.detail}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <ActionNote state={config.state} labels={L} />
          {/* Footer: Test connection button */}
          <div className="mui-mcp-foot">
            <button
              type="button"
              className="mui-mcp-test-btn"
              disabled={isTesting || !onTest}
              aria-busy={isTesting || undefined}
              onClick={handleTest}
            >
              {isTesting ? (
                <IconArcSpinner size={13} className="spin" />
              ) : (
                <IconRefresh size={12.5} />
              )}
              <span>{isTesting ? L.testingConnection : L.testConnection}</span>
            </button>
          </div>
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

function SecretRow({ name, serverId, serverState, labels: L, onSave, onSaved }: {
  name: string;
  serverId: string;
  serverState: string;
  labels: Required<McpServerCardLabels>;
  onSave: McpServerCardProps["onSaveSecret"];
  onSaved: () => void;
}) {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(false);
  // Editing the draft, or a new server state, ends the wait for a host that sends no receipt.
  const save = usePendingAction({ until: JSON.stringify([draft, serverState]) });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!onSave || !draft.trim()) return;
    void save.run(() => onSave(serverId, name, draft), () => {
      setDraft("");
      setSaved(true);
      onSaved();
    });
  };

  return (
    <form className="mui-mcp-secret-row" onSubmit={submit}>
      <div className="mui-mcp-secret-meta">
        <label htmlFor={inputId} className="mui-mcp-secret-name">{name}</label>
        <span className={`mui-mcp-secret-tag ${saved ? "saved" : ""}`}>
          {saved && <IconCheck size={10.5} />}
          <span>{saved ? L.secretSavedTag : L.secretWriteOnlyTag}</span>
        </span>
      </div>
      <div className="mui-mcp-secret-write">
        <input
          id={inputId}
          type="password"
          className="mui-mcp-secret-input"
          value={draft}
          placeholder={L.secretPlaceholder}
          aria-label={L.secretInputAria(name)}
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          disabled={save.busy || !onSave}
          onChange={(e) => { setDraft(e.target.value); setSaved(false); }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault();
          }}
        />
        <button type="submit" className="mui-mcp-secret-btn"
          disabled={!onSave || !draft.trim() || save.busy} {...held(save.state)} aria-label={L.secretSaveAria(name)}>
          {save.busy ? L.secretSaving : L.secretSave}
        </button>
      </div>
      <ActionNote flush state={save.state} labels={L} />
    </form>
  );
}

const css = `
.mui-mcp,.mui-mcp *{box-sizing:border-box}
.mui-mcp{
  container:mui-mcp / inline-size;
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  transition:border-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mcp.is-error{border-color:color-mix(in srgb,var(--mui-red) 34%,var(--mui-border))}
.mui-mcp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-mcp-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding:13px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-id{
  display:flex;
  align-items:center;
  gap:8px;
  min-width:0;
  flex-wrap:wrap;
}
.mui-mcp-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  flex:none;
  transition:background-color var(--mui-dur-base) var(--mui-ease-out),color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mcp-icon.s-connected{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-mcp-icon.s-error{background:var(--mui-red-soft);color:var(--mui-red)}

.mui-mcp-name{
  font-size:14px;
  font-weight:var(--mui-weight-strong);
  color:var(--mui-text);
}
.mui-mcp-slug{
  padding:1px 6px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11px/1.4 var(--mui-mono);
}

.mui-mcp-status{
  display:inline-flex;
  align-items:center;
  gap:5.5px;
  height:22px;
  padding:0 9px;
  border-radius:99px;
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  flex:none;
}
.mui-mcp-dot{
  width:6.5px;
  height:6.5px;
  border-radius:50%;
  display:inline-block;
}
.mui-mcp-status.s-connected{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-mcp-status.s-connected .mui-mcp-dot{background:var(--mui-green)}
.mui-mcp-status.s-disconnected{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-mcp-status.s-disconnected .mui-mcp-dot{background:var(--mui-faint)}
.mui-mcp-status.s-error{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-mcp-status.s-error .mui-mcp-dot{background:var(--mui-red)}

@media (prefers-reduced-motion: no-preference){
  .mui-mcp-status.s-connected .mui-mcp-dot{animation:mui-mcp-pulse 1.6s ease-in-out infinite}
  .mui-mcp-test-btn .spin{animation:mui-mcp-spin .85s linear infinite}
}
@keyframes mui-mcp-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.42;transform:scale(.82)}}
@keyframes mui-mcp-spin{to{transform:rotate(360deg)}}

.mui-mcp-micro{
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
}

.mui-mcp-controls{
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);
  gap:12px;
  padding:11px 15px 12px;
  background:var(--mui-surface);
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-ctrl-group{
  display:flex;
  flex-direction:column;
  gap:6px;
  min-width:0;
}
.mui-mcp-seg{
  display:inline-flex;
  align-items:center;
  padding:2.5px;
  border:1px solid var(--mui-border);
  border-radius:9px;
  background:var(--mui-surface-2);
  width:100%;
}
.mui-mcp-seg-btn{
  position:relative;
  flex:1;
  min-width:0;
  min-height:25px;
  padding:0 8px;
  border:0;
  border-radius:6.5px;
  background:transparent;
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-seg-btn.mono{
  font-family:var(--mui-mono);
  font-size:11.5px;
}
.mui-mcp-seg-btn:hover{color:var(--mui-text)}
.mui-mcp-seg-btn.active{
  color:var(--mui-text);
  font-weight:var(--mui-weight-strong);
}
.mui-mcp-seg-btn.t-confirm.active{color:var(--mui-blue)}
.mui-mcp-seg-btn.t-write.active{color:var(--mui-amber)}

.mui-mcp-seg-pill{
  position:absolute;
  inset:0;
  border-radius:6.5px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm),0 0 0 1px var(--mui-border);
  z-index:0;
}
.mui-mcp-seg-pill.t-write{
  box-shadow:var(--mui-shadow-sm),0 0 0 1px color-mix(in srgb,var(--mui-amber) 45%,var(--mui-border));
}
.mui-mcp-seg-label{
  position:relative;
  z-index:1;
  white-space:nowrap;
}

.mui-mcp-tools-sec{
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-disc{
  display:flex;
  align-items:center;
  gap:6px;
  width:100%;
  min-height:38px;
  padding:8px 15px;
  border:0;
  background:transparent;
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-disc:hover{background:var(--mui-surface)}
.mui-mcp-chev{
  flex:none;
  color:var(--mui-muted);
  transform:rotate(-90deg);
  transition:transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mcp-chev.open{transform:rotate(0deg)}
.mui-mcp-tool-ico{flex:none;color:var(--mui-muted)}
.mui-mcp-disc-title{
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  flex:none;
}
.mui-mcp-disc-preview{
  margin-left:auto;
  min-width:0;
  font:11.5px/1.3 var(--mui-mono);
  color:var(--mui-faint);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-mcp-tools-body{
  padding:2px 15px 12px;
}
.mui-mcp-tool-list{
  margin:0;
  padding:0;
  list-style:none;
  display:flex;
  flex-wrap:wrap;
  gap:6px;
}
.mui-mcp-tool-chip{
  display:inline-flex;
  align-items:center;
  height:24px;
  padding:0 8.5px;
  border:1px solid var(--mui-border);
  border-radius:6.5px;
  background:var(--mui-surface);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
  color:var(--mui-text);
}
.mui-mcp-tool-chip code{font:inherit}
.mui-mcp-tools-empty{
  margin:0;
  font-size:12.5px;
  color:var(--mui-muted);
}

.mui-mcp-secrets{
  padding:11px 15px 12px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-secrets-head{
  display:flex;
  align-items:center;
  gap:6px;
  color:var(--mui-muted);
  margin-bottom:8px;
}
.mui-mcp-secret-list{
  display:flex;
  flex-direction:column;
  gap:8px;
}
.mui-mcp-secret-row{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:8px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-surface);
}
.mui-mcp-secret-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.mui-mcp-secret-name{
  font:var(--mui-weight-medium) 11.5px/1.35 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
  cursor:pointer;
}
.mui-mcp-secret-tag{
  display:inline-flex;
  align-items:center;
  gap:3.5px;
  height:19px;
  padding:0 6.5px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:12px;
  font-weight:var(--mui-weight-medium);
  flex:none;
}
.mui-mcp-secret-tag.saved{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-mcp-secret-write{
  display:flex;
  align-items:center;
  gap:6px;
}
.mui-mcp-secret-input{
  flex:1;
  min-width:0;
  height:29px;
  padding:0 9px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:12.5px/1 var(--mui-font);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-secret-input::placeholder{color:var(--mui-faint)}
.mui-mcp-secret-input:focus{
  outline:none;
  border-color:var(--mui-blue);
}
.mui-mcp-secret-btn{
  flex:none;
  min-height:29px;
  padding:0 11px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-panel);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-secret-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mcp-secret-btn:active:not(:disabled){transform:scale(.97)}
.mui-mcp-secret-btn:disabled{opacity:.45;cursor:not-allowed}

.mui-mcp-result{
  border-bottom:1px solid var(--mui-border);
}
.mui-mcp-result.ok{
  background:color-mix(in srgb,var(--mui-green-soft) 55%,var(--mui-panel));
}
.mui-mcp-result.fail{
  background:color-mix(in srgb,var(--mui-red-soft) 55%,var(--mui-panel));
}
.mui-mcp-result-inner{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  padding:9px 15px;
}
.mui-mcp-result-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:21px;
  padding:0 7.5px;
  border-radius:6px;
  font-size:11px;
  font-weight:var(--mui-weight-strong);
  flex:none;
}
.mui-mcp-result.ok .mui-mcp-result-badge{
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
}
.mui-mcp-result.fail .mui-mcp-result-badge{
  background:var(--mui-red-soft);
  color:var(--mui-red);
}
.mui-mcp-result-detail{
  flex:1;
  min-width:180px;
  font:12px/1.45 var(--mui-mono);
  color:var(--mui-text);
  overflow-wrap:anywhere;
}

.mui-mcp-foot{
  display:flex;
  align-items:center;
  justify-content:flex-end;
  padding:11px 15px;
}
.mui-mcp-test-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:30px;
  padding:0 13px;
  border:1px solid var(--mui-border);
  border-radius:8.5px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mcp-test-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mcp-test-btn:active:not(:disabled){transform:scale(.97)}
.mui-mcp-test-btn:disabled{opacity:.5;cursor:not-allowed}

.mui-mcp-seg-btn:focus-visible,
.mui-mcp-disc:focus-visible,
.mui-mcp-secret-input:focus-visible,
.mui-mcp-secret-btn:focus-visible,
.mui-mcp-test-btn:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-mcp-disc:focus-visible{outline-offset:-2px}

@container mui-mcp (max-width:360px){
  .mui-mcp-secret-meta,.mui-mcp-head{flex-wrap:wrap}
  .mui-mcp-secret-meta{gap:4px}
  .mui-mcp-secret-name{flex-basis:100%}
}
@container mui-mcp (max-width:520px){
  .mui-mcp-controls{grid-template-columns:1fr}
}
@media (prefers-reduced-motion: reduce){
  .mui-mcp-secret-btn:active:not(:disabled),
  .mui-mcp-test-btn:active:not(:disabled){transform:none}
}
`;
