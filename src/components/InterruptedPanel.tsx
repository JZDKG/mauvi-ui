import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ComponentStyles, usePendingAction } from "./shared";

export type RunStatus = "idle" | "running" | "stopped" | "error" | "done";
export type RunMode = "chat" | "act";
export type RunPermission = "ask" | "edits" | "full";
export interface RunControlsProps {
  runId?: string;
  agent?: { id: string; name: string };
  prompt?: string;
  answer?: string;
  status?: RunStatus;
  steers?: readonly { at: number; text: string }[];
  queue?: readonly { id: string; text: string }[];
  mode?: RunMode;
  defaultMode?: RunMode;
  onModeChange?: (mode: RunMode) => void;
  permission?: RunPermission;
  defaultPermission?: RunPermission;
  onPermissionChange?: (permission: RunPermission) => void;
  context?: number;
  took?: number;
  onSend?: (text: string) => unknown;
  onSteer?: (text: string) => unknown;
  onQueue?: (text: string) => unknown;
  onUnqueue?: (id: string) => unknown;
  onStop?: () => unknown;
  onResume?: () => unknown;
  onRetry?: () => unknown;
  onDismiss?: () => unknown;
  placeholder?: string;
  locale?: "zh" | "en";
  className?: string;
}
function Mark({ id, busy }: { id: string; busy?: boolean }) {
  const seed = Array.from(id).reduce((hash, c) => (hash * 31 + c.charCodeAt(0)) >>> 0, 0);
  const mask = id === "travel" ? 488 : seed | 16;
  return (
    <span className="mir-mark" data-busy={busy ? "" : undefined} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i
          key={i}
          data-on={mask & (1 << i) ? "" : undefined}
          style={{ animationDelay: 120 * (Math.floor(i / 3) + (i % 3)) + "ms" }}
        />
      ))}
    </span>
  );
}

function wordCount(text: string) {
  if (typeof Intl.Segmenter !== "function") return text.match(/\S+/gu)?.length ?? 0;
  return Array.from(new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)).filter(
    (s) => s.isWordLike,
  ).length;
}
function formatTime(s: number) {
  const seconds = Math.max(0, Math.round(s));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
export function RunControls(props: RunControlsProps) {
  return <Turn key={props.runId} {...props} />;
}

function Turn(props: RunControlsProps) {
  const {
    agent = { id: "agent", name: "Agent" },
    prompt,
    answer = "",
    status = "idle",
    steers = [],
    queue = [],
    took,
    context,
    locale,
  } = props;
  const zh = locale === "zh";
  const id = useId();
  const log = useRef<HTMLDivElement>(null),
    field = useRef<HTMLTextAreaElement>(null),
    menu = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [draft, type] = useState("");
  const [open, show] = useState(false);
  const [modeValue, setMode] = useState(props.defaultMode ?? "act");
  const [permissionValue, setPermission] = useState(props.defaultPermission ?? "ask");
  const mode = props.mode ?? modeValue,
    permission = props.permission ?? permissionValue;
  const { busy, failed, run } = usePendingAction();
  const running = status === "running",
    paused = status === "stopped" || status === "error",
    error = status === "error";
  const text = draft.trim();
  const state = running
    ? answer
      ? (zh ? "正在撰写" : "Writing") + (steers.length ? (zh ? " · 已调整" : " · steered") : "")
      : zh
        ? "正在思考"
        : "Thinking"
    : error
      ? zh
        ? "连接中断"
        : "Connection lost"
      : status === "stopped"
        ? zh
          ? "已停止"
          : "Stopped"
        : status === "done"
          ? zh
            ? "已完成"
            : "Done"
          : "";
  const ratio = Math.min(1, Math.max(0, context ?? 0)),
    pct = Math.round(ratio * 100) + "%",
    arc = 12 * Math.PI;
  const permissions: RunPermission[] = ["ask", "edits", "full"];
  const names = {
    ask: zh ? "先询问" : "Ask first",
    edits: zh ? "自动编辑" : "Auto-edit",
    full: zh ? "完全访问" : "Full access",
  };
  const hints = {
    ask: zh ? "每次更改前询问" : "Asks before every change",
    edits: zh ? "自动编辑文件，其他操作需询问" : "Edits files, asks for the rest",
    full: zh ? "无需询问即可执行命令" : "Runs commands without asking",
  };
  const icons = { ask: <AskIcon />, edits: <EditIcon />, full: <FullIcon /> };
  const words = paused ? wordCount(answer) : 0;
  const note = paused
    ? words
      ? state + (zh ? " · " + words + " 个词" : " at " + words + (words === 1 ? " word" : " words"))
      : error
        ? state
        : zh
          ? "回答前已停止"
          : "Stopped before it answered"
    : status === "done" && took != null
      ? (zh ? "用时 " : "Done in ") + formatTime(took)
      : state;
  const entries = [...steers]
    .sort((a, b) => a.at - b.at)
    .map((s) => ({ ...s, at: Math.max(0, Math.min(answer.length, s.at)) }));
  // Scroll offset of the bottom when the log position was last checked or set.
  const end = useRef(0);
  useLayoutEffect(() => {
    const el = log.current!;
    const bottom = el.scrollHeight - el.clientHeight;
    // Scroll events arrive a frame late, so read the position itself to tell whether the user
    // left the end. A shorter log clamps it to the new bottom, which still counts as the end.
    if (Math.min(end.current, bottom) - el.scrollTop < 20) el.scrollTop = el.scrollHeight;
    end.current = bottom;
  }, [prompt, answer, status, steers.length]);
  useLayoutEffect(() => {
    if (!open) return;
    if (mode === "chat") {
      show(false);
      return;
    }
    menu.current?.querySelector<HTMLButtonElement>("[aria-checked=true]")?.focus({ preventScroll: true });
    function outside(e: Event) {
      if (
        e.target instanceof Node &&
        !menu.current?.contains(e.target) &&
        !trigger.current?.contains(e.target)
      )
        show(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, mode]);
  function close() {
    show(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function command(action?: () => unknown) {
    if (!busy && action) void run(action);
  }
  function submit(later = false) {
    const fn = running ? (later ? props.onQueue : props.onSteer) : props.onSend;
    if (!text || !fn || busy) return;
    void run(
      () => fn(text),
      () => {
        type((current) => (current.trim() === text ? "" : current));
        field.current?.focus();
      },
    );
  }
  function keys(e: KeyboardEvent<HTMLElement>) {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape" && (open || running)) {
      e.preventDefault();
      e.stopPropagation();
      if (open) close();
      else if (!e.repeat) command(props.onStop);
    } else if (e.key === "Enter" && e.target === field.current && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) submit(e.altKey);
    } else if (open && ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      const items = Array.from(menu.current?.querySelectorAll("button") ?? []);
      const i = items.indexOf(document.activeElement as HTMLButtonElement);
      items[
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? items.length - 1
            : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
      ]?.focus();
    }
  }
  function changeMode(m: RunMode) {
    if (mode !== m) {
      setMode(m);
      props.onModeChange?.(m);
    }
  }
  return (
    <section
      className={"mir mui-anim " + (props.className ?? "")}
      data-status={status}
      aria-label={agent.name + (zh ? " 运行" : " run")}
      onKeyDown={keys}
    >
      <ComponentStyles name="InterruptedPanel" css={css} />
      <div
        className="mir-log"
        ref={log}
        tabIndex={0}
        role="region"
        aria-label={zh ? "对话" : "Conversation"}
        onScroll={(e) => {
          const el = e.currentTarget;
          end.current = el.scrollHeight - el.clientHeight;
        }}
      >
        {prompt ? (
          <div className="mir-turn" key={prompt}>
            <p className="mir-you">{prompt}</p>
            <div className="mir-agent">
              <Mark id={agent.id} busy={running} />
              <span className="mir-name" title={agent.name}>
                {agent.name}
              </span>
              <span className="mir-state" data-tone={error ? "alert" : undefined}>
                {state}
              </span>
            </div>
            <div className="mir-answer" data-empty={!answer ? "" : undefined}>
              {answer ? (
                <>
                  {entries.map((s, i) => (
                    <Fragment key={i}>
                      <span>{answer.slice(entries[i - 1]?.at ?? 0, s.at)}</span>
                      <span className="mir-steer" title={(zh ? "已调整指令：" : "You steered: ") + s.text}>
                        <SteerIcon />
                        <span>{s.text}</span>
                      </span>
                    </Fragment>
                  ))}
                  <span>{answer.slice(entries.at(-1)?.at ?? 0)}</span>
                  {running ? (
                    <span className="mir-caret" aria-hidden="true" />
                  ) : paused ? (
                    <span className="mir-cut" data-tone={error ? "alert" : undefined} aria-hidden="true" />
                  ) : null}
                </>
              ) : running ? (
                <span className="mir-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : null}
            </div>
            <div className="mir-after">
              <span className="mir-note" data-keys={running ? "" : undefined}>
                {running ? (
                  <>
                    <kbd>Esc</kbd>
                    {zh ? " 停止" : " to stop"}
                  </>
                ) : (
                  note
                )}
              </span>
              {(paused || status === "done") && (
                <span className="mir-acts">
                  {paused && (
                    <button
                      type="button"
                      className="mir-act"
                      data-main=""
                      disabled={busy || !props.onResume}
                      onClick={() => command(props.onResume)}
                    >
                      <ResumeIcon />
                      {zh ? "继续" : "Resume"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="mir-act"
                    disabled={busy || !props.onRetry}
                    onClick={() => command(props.onRetry)}
                  >
                    <RetryIcon />
                    {zh ? "重试" : "Retry"}
                  </button>
                  {paused && (
                    <button
                      type="button"
                      className="mir-act"
                      disabled={busy || !props.onDismiss}
                      onClick={() => command(props.onDismiss)}
                    >
                      <CloseIcon />
                      {zh ? "关闭" : "Dismiss"}
                    </button>
                  )}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="mir-empty">
            <Mark id={agent.id} />
            <p>
              {zh ? (
                "向 " + agent.name + " 提问，随时调整指令或停止。"
              ) : (
                <>Ask {agent.name} anything – steer it or stop it while it works.</>
              )}
            </p>
          </div>
        )}
      </div>
      <div className="mir-composer">
        {!!queue.length && (
          <ul className="mir-queue" aria-label={zh ? "排队消息" : "Queued messages"}>
            {queue.map((item, i) => (
              <li className="mir-queued" key={item.id}>
                <QueueIcon />
                <span className="mir-queued-text" title={item.text}>
                  {item.text}
                </span>
                <span className="mir-queued-n">{i ? "#" + (i + 1) : zh ? "下一条" : "Next"}</span>
                <button
                  className="mir-icon"
                  type="button"
                  disabled={busy || !props.onUnqueue}
                  aria-label={zh ? "移除“" + item.text + "”" : "Remove “" + item.text + "” from the queue"}
                  onClick={() => command(() => props.onUnqueue?.(item.id))}
                >
                  <CloseIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div
          className="mir-write"
          onClick={(e) => {
            if (e.target === e.currentTarget) field.current?.focus();
          }}
        >
          <textarea
            ref={field}
            className="mir-field"
            rows={2}
            value={draft}
            onChange={(e) => type(e.target.value)}
            aria-describedby={id + "-keys"}
            aria-label={
              running ? (zh ? "调整指令或排队" : "Steer or queue a message") : zh ? "消息" : "Message"
            }
            placeholder={
              props.placeholder ??
              (running
                ? zh
                  ? "调整指令，或将下一条消息排队…"
                  : "Steer the agent, or queue what's next…"
                : zh
                  ? "向智能体提问…"
                  : "Ask the agent…")
            }
          />
          <span className="mir-sr" id={id + "-keys"}>
            {running
              ? zh
                ? "回车调整指令，Alt 回车排队，Esc 停止"
                : "Enter steers the agent now, Option Enter queues the message, Escape stops the run"
              : zh
                ? "回车发送，Shift 回车换行"
                : "Enter sends, Shift Enter adds a line"}
          </span>
          <div className="mir-tools">
            <div className="mir-left">
              <div
                role="radiogroup"
                aria-label={zh ? "模式" : "Mode"}
                className="mir-mode"
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    const m = mode === "act" ? "chat" : "act";
                    changeMode(m);
                    e.currentTarget.querySelector<HTMLButtonElement>("[data-mode=" + m + "]")?.focus();
                  }
                }}
              >
                {(["chat", "act"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    data-mode={m}
                    role="radio"
                    aria-checked={mode === m}
                    tabIndex={mode === m ? 0 : -1}
                    onClick={() => changeMode(m)}
                  >
                    {m === "chat" ? (zh ? "聊天" : "Chat") : zh ? "执行" : "Act"}
                  </button>
                ))}
              </div>
              <div className="mir-perm-wrap">
                <button
                  type="button"
                  ref={trigger}
                  className="mir-perm"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-controls={id + "-menu"}
                  aria-label={(zh ? "权限：" : "Permissions: ") + names[permission]}
                  data-tone={permission === "full" ? "alert" : undefined}
                  title={
                    mode === "chat"
                      ? zh
                        ? "聊天模式不会执行操作"
                        : "Chat only answers – it never changes anything"
                      : hints[permission]
                  }
                  disabled={mode === "chat"}
                  onClick={() => show(!open)}
                >
                  {icons[permission]}
                  <span className="mir-perm-label">{names[permission]}</span>
                  <ArrowIcon />
                </button>
                {open && (
                  <div
                    className="mir-menu"
                    id={id + "-menu"}
                    ref={menu}
                    role="menu"
                    aria-label={zh ? "智能体权限" : "What the agent may do"}
                  >
                    {permissions.map((p) => (
                      <button
                        key={p}
                        type="button"
                        role="menuitemradio"
                        tabIndex={-1}
                        className="mir-item"
                        aria-checked={p === permission}
                        data-tone={p === "full" ? "alert" : undefined}
                        onClick={() => {
                          setPermission(p);
                          props.onPermissionChange?.(p);
                          close();
                        }}
                      >
                        <span className="mir-item-icon">{icons[p]}</span>
                        <span className="mir-item-text">
                          <span>{names[p]}</span>
                          <span>{hints[p]}</span>
                        </span>
                        <span className="mir-item-check">{permission === p && <CheckIcon />}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mir-right">
              {context != null && (
                <span
                  className="mir-ctx"
                  data-high={ratio >= 0.8 ? "" : undefined}
                  title={pct + (zh ? " 的上下文已用" : " of the context window in use")}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <circle className="mir-ctx-track" cx="8" cy="8" r="6" />
                    <circle
                      className="mir-ctx-fill"
                      cx="8"
                      cy="8"
                      r="6"
                      strokeDasharray={ratio * arc + " " + arc}
                      transform="rotate(-90 8 8)"
                    />
                  </svg>
                  <span>{pct}</span>
                  <span className="mir-sr">{zh ? " 已使用上下文" : " of the context in use"}</span>
                </span>
              )}
              {running && text ? (
                <>
                  <button
                    className="mir-btn"
                    type="button"
                    title={zh ? "排队 (Alt Enter)" : "Queue for when the run is done (⌥ Enter)"}
                    disabled={busy || !props.onQueue}
                    onClick={() => submit(true)}
                  >
                    <QueueIcon />
                    {zh ? "排队" : "Queue"}
                  </button>
                  <button
                    className="mir-btn"
                    type="button"
                    data-solid=""
                    title={zh ? "调整指令 (Enter)" : "Steer the agent now (Enter)"}
                    disabled={busy || !props.onSteer}
                    onClick={() => submit()}
                  >
                    <SteerIcon />
                    {zh ? "调整" : "Steer"}
                  </button>
                </>
              ) : (
                <button
                  className="mir-round"
                  type="button"
                  data-stop={running ? "" : undefined}
                  title={running ? (zh ? "停止 (Esc)" : "Stop (Esc)") : zh ? "发送 (Enter)" : "Send (Enter)"}
                  aria-label={
                    running
                      ? zh
                        ? "停止运行 (Esc)"
                        : "Stop the run (Esc)"
                      : zh
                        ? "发送 (Enter)"
                        : "Send (Enter)"
                  }
                  disabled={busy || (running ? !props.onStop : !text || !props.onSend)}
                  onClick={() => (running ? command(props.onStop) : submit())}
                >
                  {running ? <StopIcon /> : <SendIcon />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="mir-sr" role="status" aria-live="polite">
        {(state ? agent.name + (zh ? "：" : ": ") + state : "") +
          (queue.length ? (zh ? "，" + queue.length + " 条排队" : ", " + queue.length + " queued") : "")}
      </p>
      {failed && (
        <p role="alert" className="mir-error">
          {zh ? "操作失败，请重试。" : "Action failed. Please try again."}
        </p>
      )}
    </section>
  );
}

export type ResolveOutcome = "occurred" | "not-run";
export interface TaskCheckpointInfo {
  phase: string;
  callId?: string;
  tool?: string;
  argsSummary?: string;
  reason?: string;
}
export interface InterruptedPanelProps {
  taskId: string;
  checkpoint?: TaskCheckpointInfo;
  /** For a safe checkpoint only. The host requeues the task. */
  onContinue?: (taskId: string) => unknown;
  /** The host records the result or routes it back to approval. Never replay the call here. */
  onResolve?: (taskId: string, callId: string, outcome: ResolveOutcome) => unknown;
  onChanged?: () => void;
  locale?: "zh" | "en";
  className?: string;
}

export function InterruptedPanel(props: InterruptedPanelProps) {
  const { taskId, checkpoint } = props;
  // Changing the call invalidates both a prior selection and any in-flight response.
  return <Recovery key={JSON.stringify([taskId, checkpoint?.phase, checkpoint?.callId])} {...props} />;
}

function Recovery({
  taskId,
  checkpoint,
  onContinue,
  onResolve,
  onChanged,
  locale,
  className,
}: InterruptedPanelProps) {
  const zh = locale === "zh";
  const id = useId();
  const executing = checkpoint?.phase === "executing";
  const callId = checkpoint?.callId;
  const [choice, choose] = useState<ResolveOutcome>();
  const [expanded, expand] = useState(false);
  const [done, finish] = useState(false);
  const [attempt, setAttempt] = useState<ResolveOutcome>();
  const { busy, failed, run } = usePendingAction();
  const submit = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const group = useRef<HTMLFieldSetElement>(null);
  const success = useRef<HTMLParagraphElement>(null);
  const missing = !taskId.trim() || (executing && !callId?.trim());
  const available = executing ? !!onResolve : !!onContinue;
  const error = failed && choice === attempt;
  const details = [
    [zh ? "工具" : "Tool", checkpoint?.tool || (zh ? "未知工具" : "Unknown tool")],
    [zh ? "调用 ID" : "Call ID", callId?.trim() ? callId : zh ? "接口未返回" : "Unavailable"],
    [zh ? "参数摘要" : "Arguments", checkpoint?.argsSummary || "—"],
    [zh ? "中断原因" : "Reason", checkpoint?.reason || "—"],
  ];
  const options = [
    [
      "occurred",
      zh ? "已执行" : "Already ran",
      zh ? "记录执行结果，不再重复调用。" : "Record the result without repeating the call.",
    ],
    [
      "not-run",
      zh ? "未执行" : "Did not run",
      zh ? "重新进入审批，不会自动执行。" : "Request approval again before execution.",
    ],
  ] as const;
  const title = executing
    ? zh
      ? "核对工具执行"
      : "Verify tool execution"
    : zh
      ? "任务已中断"
      : "Task interrupted";
  const action = !executing
    ? zh
      ? "继续任务"
      : "Resume task"
    : !expanded
      ? zh
        ? "核对结果"
        : "Review outcome"
      : choice === "occurred"
        ? zh
          ? "记录并继续"
          : "Record and resume"
        : choice === "not-run"
          ? zh
            ? "重新请求审批"
            : "Request approval"
          : zh
            ? "提交核对结果"
            : "Submit outcome";
  const message =
    choice === "not-run"
      ? zh
        ? "已提交核对，任务将重新进入审批。"
        : "Outcome recorded. The task will return to approval."
      : zh
        ? "任务已重新排队，请确认终端执行器正在运行。"
        : "Task requeued. Check that the terminal runner is online.";
  useLayoutEffect(() => {
    if (done) success.current?.focus({ preventScroll: true });
    else if (expanded) group.current?.querySelector("input")?.focus({ preventScroll: true });
    else if (restoreFocus.current) {
      submit.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [expanded, done]);
  function cancel() {
    if (busy) return;
    choose(undefined);
    restoreFocus.current = true;
    expand(false);
  }
  function act() {
    if (busy || done || missing || !available) return;
    if (executing && !expanded) {
      expand(true);
      return;
    }
    if (executing && (!choice || !callId)) return;
    setAttempt(choice);
    void run(
      async () => {
        const result = executing ? await onResolve!(taskId, callId!, choice!) : await onContinue!(taskId);
        if (result && typeof result === "object" && "ok" in result && result.ok === false) return false;
        return result;
      },
      () => {
        finish(true);
        onChanged?.();
      },
    );
  }
  // Render a command for inspection only. Never interpolate untrusted shell syntax.
  const safeId = (s: string) => /^[a-zA-Z0-9_][a-zA-Z0-9_.:-]*$/.test(s);
  const cli = !safeId(taskId)
    ? null
    : !executing
      ? "mauvi task continue " + taskId
      : callId && safeId(callId) && choice
        ? "mauvi task continue " + taskId + " --resolve-effect " + callId + " " + choice
        : null;
  return (
    <section
      className={"mir mir-recovery mui-anim " + (className ?? "")}
      aria-labelledby={id + "-title"}
      data-status={done ? "done" : "stopped"}
      onKeyDown={(e) => {
        if (expanded && !done && !busy && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      }}
    >
      <ComponentStyles name="InterruptedPanel" css={css} />
      <div className="mir-review">
        <div className="mir-agent">
          <Mark id={taskId} />
          <h3
            className="mir-name"
            tabIndex={-1}
            id={id + "-title"}
            data-assignment-id={taskId}
            data-call-id={callId}
          >
            {title}
          </h3>
          <span className="mir-state">
            {done ? (zh ? "已提交" : "Submitted") : zh ? "已停止" : "Stopped"}
          </span>
        </div>
        {done ? (
          <p className="mir-success" role="status" ref={success} tabIndex={-1}>
            <CheckIcon />
            {message}
          </p>
        ) : (
          <>
            <p className="mir-explain">
              {executing
                ? zh
                  ? "任务在工具执行期间中断。请先检查实际结果，避免重复执行或遗漏操作。"
                  : "The task stopped during a tool call. Check the result before proceeding to avoid repeating or skipping the action."
                : zh
                  ? "任务在工具执行前中断，可从上次安全状态重新排队。"
                  : "The task stopped before the tool ran. Resume from the last safe checkpoint."}
            </p>
            {executing ? (
              <dl className="mir-details">
                {details.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd dir="auto">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              checkpoint?.reason && <p className="mir-reason">{checkpoint.reason}</p>
            )}
            {expanded && (
              <fieldset className="mir-outcomes" ref={group} disabled={busy}>
                <legend>{zh ? "这次工具调用是否已经执行？" : "Did this tool call run?"}</legend>
                {options.map(([value, label, description]) => (
                  <label key={value} className="mir-item" data-selected={choice === value || undefined}>
                    <input
                      type="radio"
                      name={id}
                      value={value}
                      checked={choice === value}
                      onChange={() => choose(value)}
                    />
                    <span className="mir-item-text">
                      <span>{label}</span>
                      <span>{description}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
            {missing ? (
              <p role="alert" className="mir-error">
                {!taskId.trim()
                  ? zh
                    ? "缺少任务 ID，无法提交。"
                    : "A task ID is required."
                  : zh
                    ? "缺少调用 ID，无法提交核对结果。"
                    : "A call ID is required to submit the outcome."}
              </p>
            ) : !available ? (
              <p className="mir-error">{zh ? "当前仅可查看。" : "Read only"}</p>
            ) : error ? (
              <p role="alert" className="mir-error">
                {zh ? "提交失败，请重试。" : "Submission failed. Try again."}
              </p>
            ) : null}
          </>
        )}
      </div>
      {!done && (
        <div className="mir-composer">
          <div className="mir-after">
            {cli && (
              <details>
                <summary>{zh ? "等价 CLI" : "CLI command"}</summary>
                <code dir="ltr">{cli}</code>
              </details>
            )}
            <span className="mir-acts">
              {expanded && (
                <button type="button" className="mir-act" disabled={busy} onClick={cancel}>
                  {zh ? "取消" : "Cancel"}
                </button>
              )}
              <button
                type="button"
                className="mir-act"
                data-main=""
                ref={submit}
                disabled={missing || !available || (expanded && !choice)}
                aria-disabled={busy || undefined}
                aria-busy={busy || undefined}
                onClick={act}
              >
                {executing ? <CheckIcon /> : <ResumeIcon />}
                {busy ? (zh ? "提交中…" : "Submitting…") : action}
              </button>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

// Outline icons: Hugeicons Free (MIT, © Hugeicons, hugeicons.com).
function QueueIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 18H6C5.05719 18 4.58579 18 4.29289 17.7071C4 17.4142 4 16.9428 4 16C4 15.0572 4 14.5858 4.29289 14.2929C4.58579 14 5.05719 14 6 14H18C18.9428 14 19.4142 14 19.7071 14.2929C20 14.5858 20 15.0572 20 16C20 16.9428 20 17.4142 19.7071 17.7071C19.4142 18 18.9428 18 18 18Z"></path>
      <path d="M4 10H20"></path>
      <path d="M4 6H20"></path>
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6L6.00081 17.9992M17.9992 18L6 6.00085"></path>
    </svg>
  );
}
function AskIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.7088 3.49534C16.8165 2.55382 14.5009 2 12 2C9.4991 2 7.1835 2.55382 5.29116 3.49534C4.36318 3.95706 3.89919 4.18792 3.4496 4.91378C3 5.63965 3 6.34248 3 7.74814V11.2371C3 16.9205 7.54236 20.0804 10.173 21.4338C10.9067 21.8113 11.2735 22 12 22C12.7265 22 13.0933 21.8113 13.8269 21.4338C16.4576 20.0804 21 16.9205 21 11.2371L21 7.74814C21 6.34249 21 5.63966 20.5504 4.91378C20.1008 4.18791 19.6368 3.95706 18.7088 3.49534Z"></path>
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9"></path>
    </svg>
  );
}
function StopIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor"></rect>
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 14L8.5 17.5L19 6.5"></path>
    </svg>
  );
}
function EditIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.4249 4.60509L17.4149 3.6151C18.2351 2.79497 19.5648 2.79497 20.3849 3.6151C21.205 4.43524 21.205 5.76493 20.3849 6.58507L19.3949 7.57506M16.4249 4.60509L9.76558 11.2644C9.25807 11.772 8.89804 12.4078 8.72397 13.1041L8 16L10.8959 15.276C11.5922 15.102 12.228 14.7419 12.7356 14.2344L19.3949 7.57506M16.4249 4.60509L19.3949 7.57506"></path>
      <path d="M18.9999 13.5C18.9999 16.7875 18.9999 18.4312 18.092 19.5376C17.9258 19.7401 17.7401 19.9258 17.5375 20.092C16.4312 21 14.7874 21 11.4999 21H11C7.22876 21 5.34316 21 4.17159 19.8284C3.00003 18.6569 3 16.7712 3 13V12.5C3 9.21252 3 7.56879 3.90794 6.46244C4.07417 6.2599 4.2599 6.07417 4.46244 5.90794C5.56879 5 7.21252 5 10.5 5"></path>
    </svg>
  );
}
function FullIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.22576 11.3294L12.224 2.34651C12.7713 1.64397 13.7972 2.08124 13.7972 3.01707V9.96994C13.7972 10.5305 14.1995 10.985 14.6958 10.985H18.0996C18.8729 10.985 19.2851 12.0149 18.7742 12.6706L11.776 21.6535C11.2287 22.356 10.2028 21.9188 10.2028 20.9829V14.0301C10.2028 13.4695 9.80048 13.015 9.3042 13.015H5.90035C5.12711 13.015 4.71494 11.9851 5.22576 11.3294Z"></path>
    </svg>
  );
}
function SteerIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 3V5.07692C4 7.07786 4 8.07833 4.14533 8.91545C4.94529 13.5235 8.90656 17.1376 13.9574 17.8674C14.8749 18 16.8068 18 19 18"></path>
      <path d="M17 21C17.6068 20.4102 20 18.8403 20 18C20 17.1597 17.6068 15.5898 17 15"></path>
    </svg>
  );
}
function ResumeIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"></path>
    </svg>
  );
}
function RetryIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.0092 2V5.13219C20.0092 5.42605 19.6418 5.55908 19.4537 5.33333C17.6226 3.2875 14.9617 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12"></path>
    </svg>
  );
}
function SendIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5.5V19"></path>
      <path d="M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11"></path>
    </svg>
  );
}
const css = `
.mir { --mir-card: #ffffff;
 --mir-pop: #ffffff;
 --mir-ink: rgba(0, 0, 0, 0.88);
 --mir-muted: rgba(0, 0, 0, 0.45);
 --mir-faint: rgba(0, 0, 0, 0.3);
 --mir-line: rgba(0, 0, 0, 0.08);
 --mir-hair: rgba(0, 0, 0, 0.13);
 --mir-subtle: rgba(0, 0, 0, 0.03);
 --mir-solid: rgba(0, 0, 0, 0.88);
 --mir-on-solid: #ffffff;
 --mir-blue: #0190fe;
 --mir-info: #0070d6;
 --mir-warn: #f28a2e;
 --mir-alert: #c4320a;
 --mir-alert-soft: rgba(240, 68, 56, 0.1);
 --mir-mark: rgba(0, 96, 226, 0.78);
 --mir-focus: rgba(0, 96, 226, 0.7);
 --mir-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --mir-shadow-pop: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 8px 24px -6px rgba(0, 0, 0, 0.14), 0 2px 6px -2px rgba(0, 0, 0, 0.06);
 --mir-ease: cubic-bezier(0.22, 1, 0.36, 1);
 --mir-wash: color-mix(in srgb, var(--mir-ink) 5%, transparent);
 --mir-steer-bg: color-mix(in srgb, var(--mir-blue) 10%, transparent);
 --mir-tray: color-mix(in srgb, var(--mir-ink) 4%, var(--mir-card)); box-sizing: border-box; display: flex; flex-direction: column; width: 100%; min-width: 0; border-radius: 10px; background: var(--mir-card); box-shadow: var(--mir-shadow); container: mir / inline-size; font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 20px; color: var(--mir-ink); -webkit-font-smoothing: antialiased; }
:where(.dark, [data-theme="dark"]) .mir { --mir-card: #1c1c1e;
 --mir-pop: #1f1f22;
 --mir-ink: rgba(255, 255, 255, 0.9);
 --mir-muted: rgba(255, 255, 255, 0.46);
 --mir-faint: rgba(255, 255, 255, 0.3);
 --mir-line: rgba(255, 255, 255, 0.14);
 --mir-hair: rgba(255, 255, 255, 0.2);
 --mir-subtle: rgba(255, 255, 255, 0.04);
 --mir-solid: rgba(255, 255, 255, 0.9);
 --mir-on-solid: #161618;
 --mir-blue: #4fb0fe;
 --mir-info: #4fb0fe;
 --mir-warn: #f2a15c;
 --mir-alert: #ff8a7a;
 --mir-alert-soft: rgba(255, 107, 95, 0.14);
 --mir-mark: rgba(77, 141, 255, 0.85);
 --mir-focus: rgba(77, 141, 255, 0.8);
 --mir-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
 --mir-shadow-pop: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 32px -8px rgba(0, 0, 0, 0.6);
 --mir-steer-bg: color-mix(in srgb, var(--mir-blue) 16%, transparent);
 --mir-tray: color-mix(in srgb, var(--mir-ink) 5%, var(--mir-card)); }
.mir *, .mir ::before, .mir ::after { box-sizing: border-box; }
:where(.mir) :where(p, ul) { margin: 0; padding: 0; list-style: none; }
:where(.mir) button { margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; }
.mir svg { display: block; flex: 0 0 auto; }
.mir button:focus-visible { outline: 2px solid var(--mir-focus); outline-offset: 2px; }
.mir-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mir-log { position: relative; height: 252px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 16px 16px 8px; border-radius: 10px 10px 0 0; outline: none; mask: linear-gradient(transparent, rgb(0, 0, 0) 20px); }
.mir-log::-webkit-scrollbar { display: none; }
.mir-log:focus-visible { outline: 2px solid var(--mir-focus); outline-offset: -2px; }
.mir-turn { display: flex; flex-direction: column; min-height: 100%; animation: mir-rise 420ms var(--mir-ease) both; }
.mir-you { align-self: flex-end; max-width: 82%; padding: 7px 12px; border-radius: 14px; border-end-end-radius: 4px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-line); overflow-wrap: anywhere; white-space: pre-wrap; }
.mir-agent { display: flex; align-items: center; gap: 8px; height: 20px; margin-top: 14px; font-size: 12px; line-height: 16px; }
.mir-name { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500; color: var(--mir-ink); }
.mir-state { flex: 0 0 auto; color: var(--mir-muted); }
.mir-state[data-tone="alert"] { color: var(--mir-alert); }
.mir-answer { flex: 1 1 0%; margin-top: 6px; padding-inline-start: 24px; overflow-wrap: anywhere; white-space: pre-wrap; color: var(--mir-ink); }
.mir-steer { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; margin: 0 4px; padding: 0 7px 0 5px; border-radius: 999px; background: var(--mir-steer-bg); font-size: 12px; line-height: 20px; color: var(--mir-info); vertical-align: 1px; white-space: nowrap; animation: mir-drop 560ms var(--mir-ease) both; }
.mir-steer > span { overflow: hidden; text-overflow: ellipsis; }
.mir-caret { display: inline-block; width: 7px; height: 14px; margin-left: 2px; border-radius: 2px; background: var(--mir-ink); vertical-align: -2px; animation: 1s ease-in-out 0s infinite normal none running mir-caret; }
.mir-cut { display: inline-block; width: 2px; height: 14px; margin-left: 3px; border-radius: 1px; background: var(--mir-faint); vertical-align: -2px; }
.mir-cut[data-tone="alert"] { background: var(--mir-alert); }
.mir-dots { display: inline-flex; gap: 4px; padding-top: 6px; }
.mir-dots > i { width: 5px; height: 5px; border-radius: 50%; background: var(--mir-faint); animation: 1.2s ease-in-out 0s infinite normal none running mir-dot; }
.mir-dots > i:nth-child(2) { animation-delay: 0.15s; }
.mir-dots > i:nth-child(3) { animation-delay: 0.3s; }
.mir-after { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; margin-top: 10px; padding-inline-start: 24px; }
.mir-note { min-width: 0; overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mir-muted); white-space: nowrap; text-overflow: ellipsis; animation: 240ms ease 0s 1 normal both running mir-fade; }
.mir-note kbd { display: inline-block; min-width: 20px; margin-inline-end: 2px; padding: 0 4px; border-radius: 4px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-hair); font-style: inherit; font-variant: inherit; font-weight: inherit; font-stretch: inherit; line-height: inherit; font-family: inherit; font-optical-sizing: inherit; font-size-adjust: inherit; font-kerning: inherit; font-feature-settings: inherit; font-variation-settings: inherit; font-language-override: inherit; font-size: 11px; text-align: center; }
.mir-acts { display: flex; flex: 0 0 auto; gap: 2px; animation: 240ms ease 0s 1 normal both running mir-fade; }
.mir-act { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 9px 0 7px; border-radius: 7px; font-size: 12.5px; font-weight: 500; color: var(--mir-muted); transition: background-color 160ms, color 160ms; }
.mir-act:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-act[data-main] { background: var(--mir-solid); color: var(--mir-on-solid); }
.mir-act[data-main]:hover { opacity: 0.88; }
.mir-empty { display: grid; place-items: center; align-content: center; gap: 10px; height: 100%; padding: 0 24px; text-align: center; color: var(--mir-muted); }
.mir-composer { padding: 4px; border-radius: 10px; background: var(--mir-tray); }
.mir-queue { display: grid; grid-template-columns: minmax(0, 1fr); max-height: 128px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; padding: 2px 4px 4px; }
.mir-queue::-webkit-scrollbar { display: none; }
.mir-queue[data-more] { mask: linear-gradient(rgb(0, 0, 0) calc(100% - 16px), transparent); }
.mir .mir-queue .mir-icon:focus-visible { outline-offset: -2px; }
.mir-queued { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 2px 0 8px; font-size: 12.5px; color: var(--mir-muted); animation: mir-rise 360ms var(--mir-ease) both; }
.mir-queued-text { flex: 1 1 0%; min-width: 0; overflow: hidden; color: var(--mir-ink); white-space: nowrap; text-overflow: ellipsis; }
.mir-queued-n { flex: 0 0 auto; font-size: 11.5px; color: var(--mir-faint); font-variant-numeric: tabular-nums; }
.mir-icon { display: grid; flex: 0 0 auto; place-items: center; width: 24px; height: 24px; border-radius: 6px; color: var(--mir-muted); transition: background-color 160ms, color 160ms; }
.mir-icon:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-write { padding: 10px 8px 8px; border-radius: calc(10px - 2px); background: var(--mir-card); box-shadow: 0 0 0 0.5px var(--mir-line), 0 1px 2px rgba(0, 0, 0, 0.04); cursor: text; transition: box-shadow 160ms; }
.mir-write:focus-within { box-shadow: 0 0 0 1px var(--mir-hair), 0 1px 2px rgba(0, 0, 0, 0.04); }
.mir-field { display: block; width: 100%; height: 40px; margin: 0; padding: 0 4px; border: 0; outline: 0; background: transparent; font: inherit; color: var(--mir-ink); resize: none; scrollbar-width: none; caret-color: var(--mir-blue); }
.mir-field::placeholder { color: var(--mir-faint); opacity: 1; }
.mir-tools { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; }
.mir-left, .mir-right { display: flex; align-items: center; gap: 6px; min-width: 0; }
.mir-right { flex: 0 0 auto; }
.mir-mode { display: flex; flex: 0 0 auto; padding: 2px; border-radius: 7px; background: var(--mir-subtle); box-shadow: inset 0 0 0 0.5px var(--mir-line); }
.mir-mode > button { height: 24px; padding: 0 10px; border-radius: calc(7px - 2px); font-size: 12.5px; font-weight: 500; color: var(--mir-muted); transition: background-color 180ms, color 180ms, box-shadow 180ms; }
.mir-mode > button[aria-checked="true"] { background: var(--mir-card); color: var(--mir-ink); box-shadow: var(--mir-shadow); }
.mir-mode > button:focus-visible { outline-offset: -2px; }
.mir-perm-wrap { position: relative; min-width: 0; }
.mir-perm { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 28px; padding: 0 8px; border-radius: 7px; font-size: 12.5px; color: var(--mir-muted); white-space: nowrap; transition: background-color 160ms, color 160ms, opacity 160ms; }
.mir-perm-label { overflow: hidden; text-overflow: ellipsis; }
.mir-perm:hover:not(:disabled), .mir-perm[aria-expanded="true"] { background: var(--mir-wash); color: var(--mir-ink); }
.mir-perm[data-tone="alert"] { color: var(--mir-alert); }
.mir-perm[data-tone="alert"]:hover:not(:disabled) { background: var(--mir-alert-soft); }
.mir-perm:disabled { opacity: 0.45; cursor: default; }
.mir-menu { position: absolute; bottom: calc(100% + 6px); inset-inline-start: 0; z-index: 5; display: grid; width: 272px; padding: 4px; border-radius: 10px; background: var(--mir-pop); box-shadow: var(--mir-shadow-pop); transform-origin: left bottom; animation: mir-menu 180ms var(--mir-ease) both; }
.mir-item { display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 6px; text-align: start; transition: background-color 120ms; }
.mir-item:hover, .mir-item:focus-visible { background: var(--mir-wash); }
.mir .mir-item:focus-visible { outline-offset: -2px; }
.mir-item-icon { display: grid; place-items: center; width: 16px; color: var(--mir-muted); }
.mir-item[data-tone="alert"] .mir-item-icon { color: var(--mir-alert); }
.mir-item-text { display: grid; flex: 1 1 0%; min-width: 0; }
.mir-item-text > span:first-child { font-size: 13px; color: var(--mir-ink); }
.mir-item-text > span:last-child { font-size: 12px; line-height: 16px; color: var(--mir-muted); }
.mir-item-check { display: grid; place-items: center; width: 16px; color: var(--mir-ink); }
.mir-ctx { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 6px; font-size: 12px; color: var(--mir-muted); font-variant-numeric: tabular-nums; }
.mir-ctx-track { fill: none; stroke: var(--mir-line); stroke-width: 2; }
.mir-ctx-fill { fill: none; stroke: var(--mir-muted); stroke-width: 2; stroke-linecap: round; transition: stroke-dasharray 400ms var(--mir-ease), stroke 200ms ease; }
.mir-ctx[data-high] { color: var(--mir-warn); }
.mir-ctx[data-high] .mir-ctx-fill { stroke: var(--mir-warn); }
.mir-round { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--mir-solid); color: var(--mir-on-solid); transition: background-color 160ms ease, opacity 160ms ease, transform 160ms var(--mir-ease); animation: mir-pop 260ms var(--mir-ease) both; }
.mir-round:active:not(:disabled) { transform: scale(0.92); }
.mir-round:disabled { background: var(--mir-wash); color: var(--mir-faint); cursor: default; }
.mir-btn { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 5px; height: 28px; padding: 0 10px 0 8px; border-radius: 7px; font-size: 12.5px; font-weight: 500; color: var(--mir-muted); transition: background-color 160ms, color 160ms, opacity 160ms; animation: mir-pop 260ms var(--mir-ease) both; }
.mir-btn:hover { background: var(--mir-wash); color: var(--mir-ink); }
.mir-btn[data-solid] { background: var(--mir-solid); color: var(--mir-on-solid); }
.mir-btn[data-solid]:hover { opacity: 0.88; }
.mir-mark { display: grid; flex: 0 0 auto; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
.mir-mark > i { border-radius: 0.75px; background: var(--mir-mark); opacity: 0; transition: opacity 240ms; }
.mir-mark > i[data-on] { opacity: 1; }
.mir-mark[data-busy] > i { animation: 1.2s ease-in-out 0s infinite normal both running mir-pixel; }
.mir-mark[data-busy] > i:not([data-on]) { opacity: 0.16; }
@keyframes mir-pixel {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.2; }
}
@keyframes mir-caret {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}
@keyframes mir-dot {
  0%, 100% { opacity: 0.3; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}
@keyframes mir-drop {
  0% { opacity: 0; transform: translateY(-10px) scale(0.92); filter: blur(3px); }
}
@keyframes mir-rise {
  0% { opacity: 0; transform: translateY(6px); filter: blur(2px); }
}
@keyframes mir-fade {
  0% { opacity: 0; }
}
@keyframes mir-pop {
  0% { opacity: 0; transform: scale(0.9); }
}
@keyframes mir-menu {
  0% { opacity: 0; transform: translateY(4px) scale(0.97); }
}
@container mir (max-width: 420px) {
  .mir-perm-label, .mir-ctx > span:not(.mir-sr) { display: none; }
  .mir-log { height: 280px; padding: 14px 12px 8px; }
  .mir-answer, .mir-after { padding-inline-start: 0; }
  .mir-after { flex-wrap: wrap; }
  .mir-tools { position: relative; }
  .mir-perm-wrap { position: static; }
  .mir-menu { width: min(272px, 100cqw - 24px); }
}
@media (hover: none) and (pointer: coarse) {
  .mir-note[data-keys] { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .mir *, .mir ::before, .mir ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
.mir:not([data-agent-tones=reference] *),.mir-recovery{
 --mir-muted:var(--mui-muted);--mir-faint:var(--mui-muted);--mir-line:var(--mui-border);
 --mir-alert:var(--mui-red)
}
.mir-recovery {max-width:520px}
.mir-review {padding:16px;animation:mir-rise 420ms var(--mir-ease) both}
.mir-review .mir-agent {margin:0;height:auto}
.mir-review h3 {font:500 13px/20px var(--mui-font);margin:0}
.mir-review .mir-state {margin-inline-start:auto}
.mir p.mir-explain,.mir p.mir-success,.mir p.mir-reason {margin:10px 0 0;padding-inline-start:24px;overflow-wrap:anywhere}
.mir p.mir-success {display:flex;gap:6px;align-items:center;color:var(--mui-green-text);animation:mir-drop 560ms var(--mir-ease) both}
.mir-success svg {flex-shrink:0}
.mir p.mir-error,.mir p.mir-reason {font-size:12px;color:var(--mir-muted)}
.mir p.mir-error {margin:10px 12px;color:var(--mui-red)}
.mir-details {margin:14px 0 0;padding:10px 12px;display:grid;gap:6px;background:var(--mir-subtle);border-radius:8px;font-size:12px;line-height:18px}
.mir-details div {display:grid;grid-template-columns: minmax(76px,22%) minmax(0,1fr);gap:8px}
.mir-details dt,.mir-recovery summary {color:var(--mir-muted)}
.mir-details dd {margin:0;overflow-wrap:anywhere;white-space:pre-wrap}
.mir-details div:nth-child(-n+2) dd,.mir-recovery code{font:12px/18px var(--mui-mono)}
.mir-outcomes {min-width:0;border:0;margin:14px 0 0;padding:0;animation:mir-menu 180ms var(--mir-ease) both}
.mir-outcomes legend {margin:0 0 6px;padding:0;font-weight:500}
.mir-outcomes .mir-item {display:flex;cursor:pointer;width:100%;align-items:center}
.mir-outcomes input {margin:0;accent-color:var(--mir-info)}
.mir-outcomes .mir-item[data-selected] {background:var(--mir-wash)}
.mir-outcomes .mir-item-text span {white-space:normal;overflow-wrap:anywhere}
.mir-recovery .mir-after {margin:0;padding:4px 6px;flex-wrap:wrap}
.mir-recovery details {flex:1 0 auto;min-width:0}
.mir-recovery details[open] {flex-basis:100%}
.mir-recovery summary {width:fit-content;cursor:pointer;font-size:12px;padding:4px}
.mir-recovery code {display:block;overflow-wrap:anywhere;padding:6px 8px;color:var(--mir-ink)}
.mir-recovery .mir-acts {margin-inline-start:auto}
.mir-recovery .mir-act:disabled,.mir-recovery .mir-act[aria-busy=true] {opacity:.55;cursor:default}
.mir-recovery .mir-act[aria-busy=true] {cursor:wait}
@container mir (max-width:420px) {
 .mir p.mir-explain,.mir p.mir-reason {padding-inline-start:0}
 .mir-review {padding:14px 12px}
}
`;
