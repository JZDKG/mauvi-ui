import { Component, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles, usePendingAction } from "./shared";
import { ApprovalCard, type ApprovalCardProps } from "./ApprovalCard.js";
import { ContextCompaction, type CompactionEvent } from "./ContextCompaction.js";
import { MarkdownMessage, type MarkdownMessageProps } from "./MarkdownMessage.js";
import { ReasoningSummary, type ReasoningSummaryProps } from "./ReasoningSummary.js";

type Locale = "zh" | "en";
type RecordKey = { id: string; seq: number; revision?: number };
export interface TranscriptTool {
  id: string;
  label: string;
  icon?: "file" | "list" | "chat" | "terminal" | "search";
  status: "running" | "done" | "failed" | "stopped";
  ms: number;
  error?: string;
}
export type TranscriptPart = RecordKey &
  (
    | { kind: "text"; text: string; format?: "plain" | "markdown" }
    | { kind: "tools"; tools: readonly TranscriptTool[]; title?: string }
    | {
        kind: "task";
        title: string;
        status: string;
        done: number;
        total: number;
        color?: "orange" | "amber";
        onOpen?: () => void;
      }
    | { kind: "reasoning"; summary: ReasoningSummaryProps }
    | {
        kind: "approval";
        request: Omit<
          ApprovalCardProps,
          "requestId" | "shortcuts" | "onDecide" | "defaultStatus" | "timeoutSec"
        >;
      }
    | { kind: "compaction"; event: Omit<CompactionEvent, "id"> }
    | {
        kind: "receipt";
        text: string;
        status: "accepted" | "picked-up" | "unknown" | "rejected";
        onRecover?: () => unknown;
      }
    | { kind: "error"; text: string; onRetry?: () => unknown }
    | { kind: "custom"; content: ReactNode }
  );
export interface TranscriptTurn extends RecordKey {
  prompt?: string;
  agent?: string;
  /** A formatted display time. Supply dateTime for a machine-readable timestamp. */
  at?: string;
  dateTime?: string;
  streaming?: boolean;
  parts: readonly TranscriptPart[];
}
export interface ThreadTranscriptProps {
  turns: readonly TranscriptTurn[];
  locale?: Locale;
  label?: string;
  /** Remount the log when switching between conversations with overlapping IDs. */
  threadId?: string;
  maxHeight?: number | string;
  markdown?: Omit<MarkdownMessageProps, "text" | "locale" | "streaming">;
}

// A replay can contain several snapshots. Resolve before sorting to keep a
// late, stale snapshot from replacing a completed event. Equal revisions use
// the last snapshot in the batch. Never mutate the host's arrays.
function ordered<T extends RecordKey>(items: readonly T[]) {
  const byId = new Map<string, T>();
  for (const item of items) {
    const prior = byId.get(item.id);
    if (!prior || (item.revision ?? 0) >= (prior.revision ?? 0)) byId.set(item.id, item);
  }
  return [...byId.values()].sort((a, b) => a.seq - b.seq || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

// Hugeicons Free (MIT). Paths shared by the head and the tool rows.
const shapes = {
  check: [{ d: "M5 14L8.5 17.5L19 6.5", cap: true, join: true }],
  right: [{ d: "M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18", cap: true, join: true }],
  file: [
    { d: "M8 17H16", cap: true, join: true },
    { d: "M8 13H12", cap: true, join: true },
    {
      d: "M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",
      cap: true,
      join: true,
    },
  ],
  list: [
    { d: "M11 6L21 6", cap: true, join: false },
    { d: "M11 12L21 12", cap: true, join: false },
    { d: "M11 18L21 18", cap: true, join: false },
    { d: "M3 7.39286C3 7.39286 4 8.04466 4.5 9C4.5 9 6 5.25 8 4", cap: true, join: true },
    { d: "M3 18.3929C3 18.3929 4 19.0447 4.5 20C4.5 20 6 16.25 8 15", cap: true, join: true },
  ],
  chat: [
    { d: "M8.5 14.5H15.5M8.5 9.5H12", cap: true, join: true },
    {
      d: "M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.82343 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z",
      cap: false,
      join: true,
    },
  ],
  terminal: [
    {
      d: "M19 4H5C4.06812 4 3.60218 4 3.23463 4.15224C2.74458 4.35523 2.35523 4.74458 2.15224 5.23463C2 5.60218 2 6.06812 2 7C2 7.93188 2 8.39782 2.15224 8.76537C2.35523 9.25542 2.74458 9.64477 3.23463 9.84776C3.60218 10 4.06812 10 5 10H19C19.9319 10 20.3978 10 20.7654 9.84776C21.2554 9.64477 21.6448 9.25542 21.8478 8.76537C22 8.39782 22 7.93188 22 7C22 6.06812 22 5.60218 21.8478 5.23463C21.6448 4.74458 21.2554 4.35523 20.7654 4.15224C20.3978 4 19.9319 4 19 4Z",
      cap: true,
      join: true,
    },
    {
      d: "M19 14H5C4.06812 14 3.60218 14 3.23463 14.1522C2.74458 14.3552 2.35523 14.7446 2.15224 15.2346C2 15.6022 2 16.0681 2 17C2 17.9319 2 18.3978 2.15224 18.7654C2.35523 19.2554 2.74458 19.6448 3.23463 19.8478C3.60218 20 4.06812 20 5 20H19C19.9319 20 20.3978 20 20.7654 19.8478C21.2554 19.6448 21.6448 19.2554 21.8478 18.7654C22 18.3978 22 17.9319 22 17C22 16.0681 22 15.6022 21.8478 15.2346C21.6448 14.7446 21.2554 14.3552 20.7654 14.1522C20.3978 14 19.9319 14 19 14Z",
      cap: true,
      join: true,
    },
    {
      d: "M6.125 7H6M6.25 7C6.25 7.13807 6.13807 7.25 6 7.25C5.86193 7.25 5.75 7.13807 5.75 7C5.75 6.86193 5.86193 6.75 6 6.75C6.13807 6.75 6.25 6.86193 6.25 7Z",
      cap: true,
      join: true,
    },
    {
      d: "M10.125 7H10M10.25 7C10.25 7.13807 10.1381 7.25 10 7.25C9.86193 7.25 9.75 7.13807 9.75 7C9.75 6.86193 9.86193 6.75 10 6.75C10.1381 6.75 10.25 6.86193 10.25 7Z",
      cap: true,
      join: true,
    },
    {
      d: "M6.125 17H6M6.25 17C6.25 17.1381 6.13807 17.25 6 17.25C5.86193 17.25 5.75 17.1381 5.75 17C5.75 16.8619 5.86193 16.75 6 16.75C6.13807 16.75 6.25 16.8619 6.25 17Z",
      cap: true,
      join: true,
    },
    {
      d: "M10.125 17H10M10.25 17C10.25 17.1381 10.1381 17.25 10 17.25C9.86193 17.25 9.75 17.1381 9.75 17C9.75 16.8619 9.86193 16.75 10 16.75C10.1381 16.75 10.25 16.8619 10.25 17Z",
      cap: true,
      join: true,
    },
  ],
  search: [
    { d: "M17 17L21 21", cap: true, join: true },
    {
      d: "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z",
      cap: true,
      join: true,
    },
  ],
  cross: [{ d: "M6 6L18 18M18 6L6 18", cap: true, join: true }],
};
function Icon({
  name,
  size = 13,
  weight = 1.9,
}: {
  name: keyof typeof shapes;
  size?: number;
  weight?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      color="currentColor"
      stroke="currentColor"
      strokeWidth={weight}
      aria-hidden="true"
    >
      {shapes[name].map(({ d, cap, join }, i) => (
        <path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={weight}
          strokeLinecap={cap ? "round" : undefined}
          strokeLinejoin={join ? "round" : undefined}
        />
      ))}
    </svg>
  );
}
function Mark({ status, size }: { status: TranscriptTool["status"]; size: number }) {
  if (status === "running")
    return (
      <svg className="mtt-spin" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.8"
        />
        <path
          d="M8 2a6 6 0 0 1 6 6"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    );
  if (status === "stopped") return <i className="mtt-stop" />;
  return <Icon name={status === "failed" ? "cross" : "check"} size={size} weight={size === 14 ? 2.2 : 2.4} />;
}
const seconds = (ms: number) => (Math.max(0, ms) / 1000).toFixed(1) + "s";
function ProcessDisclosure({ part, zh }: { part: Extract<TranscriptPart, { kind: "tools" }>; zh: boolean }) {
  const id = useId();
  const tools = [...new Map(part.tools.map((t) => [t.id, t])).values()];
  const count = tools.length;
  const failed = tools.filter((t) => t.status === "failed").length;
  const running = tools.some((t) => t.status === "running");
  const status = running
    ? "running"
    : failed
      ? "failed"
      : tools.some((t) => t.status === "stopped")
        ? "stopped"
        : "done";
  const [manual, setManual] = useState<boolean>();
  const [auto, setAuto] = useState(running || !!failed);
  useEffect(() => {
    if (running || failed) {
      setAuto(true);
      return;
    }
    const timer = setTimeout(() => setAuto(false), 650);
    return () => clearTimeout(timer);
  }, [running, failed]);
  if (!count) return null;
  const open = manual ?? auto;
  const time = seconds(Math.max(...tools.map((t) => t.ms)));
  const words = zh
    ? { running: "运行中", done: "完成", failed: "失败", stopped: "已停止" }
    : { running: "running", done: "done", failed: "failed", stopped: "stopped" };
  const title =
    part.title ??
    (running
      ? zh
        ? `正在运行 ${count} 个工具`
        : count === 1
          ? "Running 1 tool"
          : `Running ${count} tools in parallel`
      : zh
        ? `已运行 ${count} 个工具 · ${time}`
        : `Ran ${count} tool${count === 1 ? "" : "s"} · ${time}`) +
      (failed
        ? zh
          ? ` · ${failed} 项失败`
          : ` · ${failed} failed`
        : status === "stopped"
          ? " · " + words.stopped
          : "");
  return (
    <div className="mtt-tools" data-open={open} data-state={status}>
      <button
        type="button"
        className="mtt-head"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setManual(!open)}
      >
        <span className="mtt-glyph" aria-hidden="true">
          <Mark status={status} size={14} />
        </span>
        <span key={title} className="mtt-title" data-text={title} data-shimmer={running || undefined}>
          {title}
        </span>
        <span className="mtt-chevron" aria-hidden="true">
          <Icon name="right" size={12} />
        </span>
      </button>
      <div className="mtt-wrap" id={id} inert={!open}>
        <ul className="mtt-list">
          {tools.map((tool) => (
            <li key={tool.id} className="mtt-tool" data-status={tool.status}>
              <span className="mtt-mark" aria-hidden="true">
                <Mark status={tool.status} size={12} />
              </span>
              <span className="mtt-icon" aria-hidden="true">
                <Icon name={tool.icon ?? "file"} />
              </span>
              <span
                className="mtt-label"
                dir="auto"
                title={tool.error ? tool.label + " · " + tool.error : tool.label}
              >
                {tool.label}
                {tool.error && <span className="mtt-error"> · {tool.error}</span>}
              </span>
              <span className="mtt-time">{seconds(tool.ms)}</span>
              <span className="mtt-sr">{", " + words[tool.status]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
function Task({ part, zh }: { part: Extract<TranscriptPart, { kind: "task" }>; zh: boolean }) {
  const { title, status, total, done, onOpen } = part;
  const label = zh ? `共 ${total} 步，完成 ${done} 步` : `${done} of ${total} steps`;
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  return (
    <div className="mtt-card" onClick={onOpen} data-action={!!onOpen}>
      <svg
        className="mtt-ring"
        viewBox="0 0 14 14"
        width="14"
        height="14"
        aria-hidden="true"
        style={{ color: part.color === "orange" ? "var(--tt-orange)" : "var(--tt-amber)" }}
      >
        <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle
          cx="7"
          cy="7"
          r="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray={`${ratio * 4 * Math.PI} ${4 * Math.PI}`}
          transform="rotate(-90 7 7)"
        />
      </svg>
      <span className="mtt-main">
        <span className="mtt-name" dir="auto" title={title}>
          {title}
        </span>
        <span className="mtt-status" dir="auto">
          {status}
        </span>
      </span>
      {total > 0 && (
        <span className="mtt-count" aria-label={label}>
          {done}/{total}
        </span>
      )}
      {onOpen && (
        <button
          type="button"
          className="mtt-button"
          aria-label={
            (zh ? "打开 " + title + "，" : `Open ${title} in Tasks – `) +
            status +
            (total > 0 ? ", " + label : "")
          }
        >
          {zh ? "打开" : "Open"}
        </button>
      )}
    </div>
  );
}
function Notice({ part, zh }: { part: Extract<TranscriptPart, { kind: "receipt" | "error" }>; zh: boolean }) {
  const { run, busy, failed } = usePendingAction();
  const receipt = part.kind === "receipt";
  const action = receipt ? (part.status === "unknown" ? part.onRecover : undefined) : part.onRetry;
  const labels = zh
    ? { accepted: "已接收，等待读取", "picked-up": "已读取", unknown: "回执待确认", rejected: "未接收" }
    : {
        accepted: "Accepted, awaiting pickup",
        "picked-up": "Picked up",
        unknown: "Receipt unknown",
        rejected: "Rejected",
      };
  return (
    <div className="mtt-note" data-error={!receipt || part.status === "rejected"}>
      <span>
        {receipt && labels[part.status] + " · "}
        {part.text}
      </span>
      {action && (
        <button className="mtt-button" type="button" disabled={busy} onClick={() => void run(action)}>
          {busy ? "…" : receipt ? (zh ? "核对回执" : "Check receipt") : zh ? "重试" : "Retry"}
        </button>
      )}
      {failed && action && <span role="alert">{zh ? "未成功，请重试" : "Failed. Try again."}</span>}
    </div>
  );
}
function Part({
  part,
  zh,
  streaming,
  markdown,
}: {
  part: TranscriptPart;
  zh: boolean;
  streaming: boolean;
  markdown: ThreadTranscriptProps["markdown"];
}) {
  const locale = zh ? "zh" : "en";
  switch (part.kind) {
    case "text": {
      if (part.format === "markdown")
        return <MarkdownMessage {...markdown} text={part.text} streaming={streaming} locale={locale} />;
      const paragraphs = part.text.split(/\n\n+/);
      return (
        <div className="mtt-text" dir="auto">
          {paragraphs.map((p, i) => (
            <p key={i}>
              {p}
              {streaming && i === paragraphs.length - 1 && <span className="mtt-caret" aria-hidden="true" />}
            </p>
          ))}
        </div>
      );
    }
    case "tools":
      return <ProcessDisclosure part={part} zh={zh} />;
    case "task":
      return <Task part={part} zh={zh} />;
    case "reasoning":
      return <ReasoningSummary {...part.summary} locale={locale} />;
    case "compaction":
      return <ContextCompaction event={{ ...part.event, id: part.id }} locale={locale} />;
    case "approval": {
      const request = part.request;
      if (!request.onDecision && (!request.status || request.status === "pending"))
        return (
          <div className="mtt-note">
            {zh ? "等待审批" : "Approval pending"} · {request.title}
          </div>
        );
      return (
        <ApprovalCard {...request} requestId={part.id} locale={locale} timeoutSec={0} shortcuts={false} />
      );
    }
    case "receipt":
    case "error":
      return <Notice part={part} zh={zh} />;
    case "custom":
      return <>{part.content}</>;
  }
}
function Turn({
  turn,
  zh,
  markdown,
}: {
  turn: TranscriptTurn;
  zh: boolean;
  markdown: ThreadTranscriptProps["markdown"];
}) {
  const parts = ordered(turn.parts);
  return (
    <>
      {turn.prompt != null && (
        <div className="mtt-user" data-status="sent">
          <span className="mtt-sr">{zh ? "你说：" : "You said:"}</span>
          <p dir="auto" className="mtt-bubble">
            {turn.prompt}
          </p>
        </div>
      )}
      {(parts.length > 0 || turn.streaming) && (
        <div className="mtt-agent" data-streaming={turn.streaming || undefined}>
          <span className="mtt-who">
            <span className="mtt-avatar" aria-hidden="true" data-busy={turn.streaming || undefined}>
              {Array.from({ length: 9 }, (_, i) => (
                <i
                  key={i}
                  data-on={i % 2 === 0 || undefined}
                  style={{ animationDelay: (Math.floor(i / 3) + (i % 3)) * 90 + "ms" }}
                />
              ))}
            </span>
            {turn.agent ?? (zh ? "协调助手" : "Orchestrator")}
            {turn.at && (
              <time className="mtt-at" dateTime={turn.dateTime}>
                {turn.at}
              </time>
            )}
          </span>
          {parts.map((part, i) => (
            <Part
              key={part.id}
              part={part}
              zh={zh}
              streaming={!!turn.streaming && i === parts.length - 1}
              markdown={markdown}
            />
          ))}
        </div>
      )}
    </>
  );
}
export function ThreadTranscript(props: ThreadTranscriptProps) {
  return <TranscriptLog key={props.threadId} {...props} />;
}
/** Calls back before React changes the DOM. Children can move the scroll position in their layout effects. */
class BeforeUpdate extends Component<{ run: () => void }> {
  getSnapshotBeforeUpdate() {
    this.props.run();
    return null;
  }
  // React warns when this is missing next to getSnapshotBeforeUpdate.
  componentDidUpdate() {}
  render() {
    return null;
  }
}
function TranscriptLog({ turns, locale, label, maxHeight, markdown }: ThreadTranscriptProps) {
  const zh = locale === "zh";
  const list = ordered(turns);
  const viewport = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  // Scroll offset of the bottom when the position was last checked or set.
  const end = useRef(0);
  const [away, setAway] = useState(false);
  // Scroll events arrive a frame late, so read the position itself to tell whether the user left
  // the end. Shorter content clamps it to the new bottom, which still counts as the end.
  function track() {
    const node = viewport.current!;
    const bottom = node.scrollHeight - node.clientHeight;
    following.current = Math.min(end.current, bottom) - node.scrollTop < 24;
    if (!following.current) end.current = bottom;
  }
  function jump() {
    const node = viewport.current!;
    following.current = true;
    node.scrollTop = node.scrollHeight;
    end.current = node.scrollHeight - node.clientHeight;
    setAway(false);
  }
  useLayoutEffect(() => {
    // Shrinking an approval can clamp scrollTop before its replacement reply
    // is measured. Pin the new snapshot before that scroll event is dispatched.
    if (maxHeight != null && following.current) jump();
  }, [turns, maxHeight]);
  useLayoutEffect(() => {
    if (maxHeight == null) return;
    const observer = new ResizeObserver(() => {
      track();
      if (following.current) jump();
    });
    observer.observe(log.current!);
    observer.observe(viewport.current!);
    jump();
    return () => observer.disconnect();
  }, [maxHeight]);
  return (
    <div className="mtt mui-anim">
      <ComponentStyles name="thread-transcript" css={css} />
      <BeforeUpdate run={track} />
      <div
        ref={viewport}
        style={{ maxHeight }}
        className="mtt-scroll"
        tabIndex={maxHeight != null ? 0 : undefined}
        onKeyDown={(e) => {
          if (e.key === "End" && e.target === e.currentTarget) {
            e.preventDefault();
            jump();
          }
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          end.current = el.scrollHeight - el.clientHeight;
          track();
          setAway(!following.current);
        }}
      >
        <div
          className="mtt-col"
          ref={log}
          role="log"
          aria-live="polite"
          aria-label={label ?? (zh ? "对话记录" : "Conversation")}
          aria-busy={list.some((t) => t.streaming)}
        >
          {list.map((turn) => (
            <Turn key={turn.id} turn={turn} zh={zh} markdown={markdown} />
          ))}
        </div>
      </div>
      {away && maxHeight != null && (
        <button
          type="button"
          className="mtt-jump"
          aria-keyshortcuts="End"
          onClick={() => {
            jump();
            viewport.current?.focus({ preventScroll: true });
          }}
        >
          {zh ? "回到最新消息" : "Jump to latest"} ↓
        </button>
      )}
    </div>
  );
}

const css = `
.mtt{
 --tt-ink:rgba(0,0,0,.88);--tt-text:rgba(0,0,0,.61);--tt-muted:var(--mui-muted);--tt-faint:var(--mui-faint);
 --tt-chip:rgba(0,0,0,.04);--tt-hover:rgba(0,0,0,.03);--tt-line:rgba(0,0,0,.06);--tt-card:#fff;
 --tt-purple:#a651f0;--tt-green:#5fc88a;--tt-orange:#f28a2e;--tt-amber:#e8b000;--tt-red:#f04438;--tt-focus:rgba(0,96,226,.7);
 --tt-shadow:0 0 0 .5px rgba(0,0,0,.06),0 1px 1px -1px rgba(0,0,0,.1),0 1px 2px rgba(0,0,0,.05);
 --tt-raised:0 0 0 .5px rgba(0,0,0,.1),0 2px 6px -1px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.05);
 --tt-out:cubic-bezier(.23,1,.32,1);
 container:mtt / inline-size;position:relative;min-width:0;width:100%;text-align:left;letter-spacing:normal;
 font:400 14px/1.6 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tt-ink)
}
[data-agent-tones="reference"] .mtt{background:#fff;--tt-muted:rgba(0,0,0,.45);--tt-faint:rgba(0,0,0,.27)}
[data-theme=dark] .mtt{
 --tt-ink:rgba(255,255,255,.9);--tt-text:rgba(255,255,255,.62);--tt-chip:rgba(255,255,255,.06);--tt-hover:rgba(255,255,255,.05);--tt-line:rgba(255,255,255,.08);--tt-card:#1b1b1e;
 --tt-purple:#b98af0;--tt-green:#7dcf9f;--tt-orange:#f2a15c;--tt-amber:#e6c24d;--tt-red:#ff6b5f;--tt-focus:rgba(77,141,255,.8);
 --tt-shadow:0 0 0 .5px rgba(255,255,255,.1),0 1px 2px rgba(0,0,0,.4);
 --tt-raised:0 0 0 .5px rgba(255,255,255,.16),0 2px 6px rgba(0,0,0,.4)
}
[data-theme=dark] [data-agent-tones=reference] .mtt,[data-theme=dark][data-agent-tones=reference] .mtt{background:#141416;--tt-muted:rgba(255,255,255,.45);--tt-faint:rgba(255,255,255,.28)}
.mtt :where([class^=mtt-],.mtt-tools *,.mtt-avatar i){box-sizing:border-box}
.mtt-scroll{overflow:auto;overscroll-behavior:contain;overflow-anchor:none}
.mtt-col,.mtt-user,.mtt-agent,.mtt-tools,.mtt-main{display:flex;flex-direction:column;min-width:0}
.mtt-col{max-width:728px;margin:0 auto;gap:24px;padding:24px 24px 32px}
.mtt-user,.mtt-agent{animation:mtt-in 420ms var(--tt-out) both;overflow-wrap:anywhere}
.mtt-user{align-items:flex-end;gap:6px}
.mtt-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mtt .mtt-bubble{max-width:80%;margin:0;padding:8px 14px;background:var(--tt-chip);border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;transition:opacity .2s}
.mtt-agent{gap:12px}
.mtt-who,.mtt-tool,.mtt-card,.mtt-note{display:flex;align-items:center;gap:8px}
.mtt-who{height:22px;font-size:13px;font-weight:500}
.mtt-avatar{display:grid;flex:none;place-content:center;grid-template-columns:repeat(3,3px);grid-auto-rows:3px;gap:1.5px;width:16px;height:16px}
.mtt-avatar i{background:var(--tt-purple);border-radius:.75px;opacity:0}
.mtt-avatar i[data-on]{opacity:1}
.mtt-avatar[data-busy] i{animation:mtt-pixel 1.2s ease-in-out both infinite}
.mtt-avatar[data-busy] i:not([data-on]){opacity:.16}
.mtt-at,.mtt-time,.mtt-count{color:var(--tt-faint);font-size:12px;font-weight:400;font-variant-numeric:tabular-nums;flex:none}
.mtt-text{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.mtt-text p{margin:0;white-space:pre-line}
.mtt-caret{display:inline-block;width:2px;height:1.05em;margin-left:3px;vertical-align:-.16em;border-radius:1px;background:var(--tt-ink);animation:mtt-caret 1.1s ease-in-out infinite}
.mtt-tools{align-items:flex-start}
.mtt :is(.mtt-head,.mtt-button,.mtt-jump){
 cursor:pointer;display:inline-flex;align-items:center;font:inherit;font-size:13px;
 border:none;background:none;box-shadow:none;border-radius:6px;height:28px;max-width:100%;margin:0
}
.mtt :is(.mtt-head,.mtt-button,.mtt-jump,.mtt-scroll):focus-visible{outline:2px solid var(--tt-focus);outline-offset:2px}
.mtt .mtt-scroll:focus-visible{outline-offset:-2px}
.mtt .mtt-head{margin-left:-8px;padding:0 8px;gap:8px;color:var(--tt-muted);transition:color 140ms,background-color 140ms}
.mtt .mtt-head:hover{color:var(--tt-text);background:var(--tt-hover)}
.mtt-glyph,.mtt-chevron,.mtt-mark,.mtt-icon{display:grid;flex:none;place-items:center;color:var(--tt-faint)}
.mtt-glyph,.mtt-mark{width:14px;height:14px;color:var(--tt-muted)}
.mtt-mark{width:12px;height:12px}
.mtt-tools[data-state=done] .mtt-glyph,.mtt-tool[data-status=done] .mtt-mark{color:var(--tt-green)}
.mtt-tools[data-state=failed] .mtt-glyph,.mtt-tool[data-status=failed] .mtt-mark{color:var(--tt-red)}
.mtt-title,.mtt-label,.mtt-name{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
.mtt-title{position:relative;animation:mtt-fade 320ms ease both}
.mtt-title[data-shimmer]::after{content:attr(data-text) / "";position:absolute;inset:0;color:transparent;background:linear-gradient(90deg,transparent 38%,var(--tt-card) 50%,transparent 62%) no-repeat 0 0/300% 100%;background-clip:text;pointer-events:none;animation:mtt-sweep 1.8s linear infinite}
.mtt-chevron{opacity:0;transition:opacity 140ms,transform 240ms var(--tt-out)}
.mtt-head:is(:hover,:focus-visible) .mtt-chevron{opacity:1}
.mtt-tools[data-open=true] .mtt-chevron{transform:rotate(90deg)}
.mtt-wrap{display:grid;grid-template-rows:1fr;width:100%;transition:grid-template-rows 460ms var(--tt-out),opacity 300ms}
.mtt-tools[data-open=false] .mtt-wrap{grid-template-rows:0fr;opacity:0}
.mtt .mtt-list{min-height:0;list-style:none;margin:0 0 0 7px;padding:0 0 0 12px;overflow:hidden;box-shadow:inset 1px 0 0 var(--tt-line)}
.mtt-tool{height:28px;font-size:13px;color:var(--tt-text);transition:transform 460ms var(--tt-out)}
.mtt-tools[data-open=false] .mtt-tool{transform:translateY(-4px)}
.mtt-tool[data-status=done] .mtt-mark{animation:mtt-pop 320ms var(--tt-out) both}
.mtt-tool[data-status=running] .mtt-label{color:var(--tt-ink)}
.mtt-label,.mtt-main{flex:1}
.mtt-error{color:var(--tt-muted)}
.mtt-spin{animation:mtt-spin .8s linear infinite}
.mtt-stop{width:7px;height:7px;border-radius:1.5px;background:var(--tt-faint)}
.mtt-card{min-height:52px;gap:12px;padding:8px 8px 8px 12px;border-radius:10px;background:var(--tt-card);box-shadow:var(--tt-shadow);transition:box-shadow 140ms;animation:mtt-in 380ms var(--tt-out) both}
.mtt-card[data-action=true]{cursor:pointer}
.mtt-card[data-action=true]:hover{box-shadow:var(--tt-raised)}
.mtt-card+.mtt-card{margin-top:-4px}
.mtt-ring{flex:none}
.mtt-name{font-size:13px;font-weight:500;line-height:20px}
.mtt-status{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;line-height:16px;color:var(--tt-muted)}
.mtt .mtt-button,.mtt .mtt-jump{justify-content:center;flex:none;gap:6px;padding:0 10px;font-weight:500;color:var(--tt-text);white-space:nowrap;transition:box-shadow 140ms,background-color 140ms,filter 140ms}
.mtt .mtt-button:hover{color:var(--tt-ink);background:var(--tt-chip)}
.mtt .mtt-button:active{transform:scale(.97)}
.mtt .mtt-jump{background:var(--tt-card);box-shadow:var(--tt-raised);border-radius:18px;position:absolute;bottom:12px;left:50%;translate:-50% 0;animation:mtt-in 240ms var(--tt-out) both}
.mtt-note{flex-wrap:wrap;font-size:13px;color:var(--mui-muted)}
.mtt-note::before{content:"";width:6px;height:6px;background:var(--tt-purple);border-radius:50%}
.mtt-note[data-error=true]::before{background:var(--tt-red)}
.mtt-note span{min-width:0;flex:1 1 140px}
.mtt-note [role=alert]{color:var(--mui-red)}
.mtt-agent> :is(.mrs,.mui-ac,.mcx){margin-inline:0}
@keyframes mtt-spin{to{rotate:360deg}}
@keyframes mtt-in{from{opacity:0;transform:translateY(8px)}}
@keyframes mtt-pixel{50%{opacity:.35}}
@keyframes mtt-caret{0%,100%{opacity:.6}50%{opacity:.12}}
@keyframes mtt-pop{from{opacity:0;transform:scale(.4)}}
@keyframes mtt-fade{from{opacity:0}}
@keyframes mtt-sweep{0%{background-position:100% 0}100%{background-position:0 0}}
@container mtt (max-width:560px){.mtt-col{padding:16px 12px 24px;gap:20px}.mtt .mtt-bubble{max-width:88%}}
@container mtt (max-width:400px){.mtt-count{display:none}}
@media(pointer:coarse){.mtt .mtt-button{min-height:36px}}
@media(prefers-reduced-motion:reduce){
 .mtt :is(.mtt-agent,.mtt-user,.mtt-card,.mtt-avatar i,.mtt-title,.mtt-tool .mtt-mark,.mtt-caret,.mtt-jump){animation:none}
 .mtt-tools[data-open=false] .mtt-tool{transform:none}
 .mtt :is(.mtt-wrap,.mtt-tool,.mtt-chevron){transition:none}
 .mtt-title[data-shimmer]::after{display:none}.mtt-caret{opacity:.45}.mtt-spin{animation-duration:2s}
}
`;
