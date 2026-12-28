import { useEffect, useId, useMemo, useRef, useState } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconChevronDown, IconCopy, IconFile } from "./icons";

export interface DiffLine {
  type: "add" | "del" | "ctx";
  oldNo?: number;
  newNo?: number;
  text: string;
}

export interface DiffFile {
  path: string;
  additions: number;
  deletions: number;
  lines: DiffLine[];
}

export interface DiffViewProps {
  files?: DiffFile[];
  /** 点击复制某文件 diff 后回调（无论剪贴板是否成功） */
  onCopy?: (path: string, diff: string) => void;
}

const DEFAULT_FILES: DiffFile[] = [
  {
    path: "src/agent/scheduler.ts",
    additions: 6,
    deletions: 2,
    lines: [
      { type: "ctx", oldNo: 12, newNo: 12, text: "export class Scheduler {" },
      { type: "ctx", oldNo: 13, newNo: 13, text: "  private queue: Task[] = [];" },
      { type: "ctx", oldNo: 14, newNo: 14, text: "  private running = 0;" },
      { type: "ctx", oldNo: 15, newNo: 15, text: "" },
      { type: "ctx", oldNo: 16, newNo: 16, text: "  constructor(private limit: number) {}" },
      { type: "ctx", oldNo: 17, newNo: 17, text: "" },
      { type: "del", oldNo: 18, text: "  submit(task: Task) {" },
      { type: "del", oldNo: 19, text: "    this.queue.push(task);" },
      { type: "add", newNo: 18, text: "  submit(task: Task, priority = 0) {" },
      { type: "add", newNo: 19, text: "    task.priority = priority;" },
      { type: "add", newNo: 20, text: "    this.queue.push(task);" },
      { type: "add", newNo: 21, text: "    this.queue.sort((a, b) => b.priority - a.priority);" },
      { type: "ctx", oldNo: 20, newNo: 22, text: "    this.pump();" },
      { type: "ctx", oldNo: 21, newNo: 23, text: "  }" },
      { type: "ctx", oldNo: 22, newNo: 24, text: "" },
      { type: "ctx", oldNo: 23, newNo: 25, text: "  private pump() {" },
      { type: "ctx", oldNo: 24, newNo: 26, text: "    while (this.running < this.limit) {" },
      { type: "ctx", oldNo: 25, newNo: 27, text: "      const next = this.queue.shift();" },
      { type: "ctx", oldNo: 26, newNo: 28, text: "      if (!next) return;" },
      { type: "add", newNo: 29, text: "      this.emit('task:start', next.id);" },
      { type: "ctx", oldNo: 27, newNo: 30, text: "      this.running++;" },
      { type: "add", newNo: 31, text: "      next.run().finally(() => this.running--);" },
      { type: "ctx", oldNo: 28, newNo: 32, text: "    }" },
      { type: "ctx", oldNo: 29, newNo: 33, text: "  }" },
      { type: "ctx", oldNo: 30, newNo: 34, text: "}" },
    ],
  },
  {
    path: "src/components/TaskCard.tsx",
    additions: 3,
    deletions: 1,
    lines: [
      { type: "ctx", oldNo: 4, newNo: 4, text: "export function TaskCard({ task }: Props) {" },
      { type: "del", oldNo: 5, text: "  return <div className=\"card\">{task.title}</div>;" },
      { type: "add", newNo: 5, text: "  return (" },
      { type: "add", newNo: 6, text: "    <div className=\"card\">" },
      { type: "add", newNo: 7, text: "      <span>{task.title}</span>" },
      { type: "ctx", oldNo: 6, newNo: 8, text: "    </div>" },
      { type: "ctx", oldNo: 7, newNo: 9, text: "  );" },
      { type: "ctx", oldNo: 8, newNo: 10, text: "}" },
    ],
  },
];

function toDiffText(file: DiffFile): string {
  const sign = (l: DiffLine) => (l.type === "add" ? "+" : l.type === "del" ? "-" : " ");
  return [
    `--- a/${file.path}`,
    `+++ b/${file.path}`,
    ...file.lines.map((l) => sign(l) + l.text),
  ].join("\n");
}

type Segment =
  | { kind: "lines"; lines: DiffLine[]; key: string }
  | { kind: "fold"; hidden: DiffLine[]; key: string };

/** 连续 ctx 超过 3 行时，保留首尾各 1 行，中间折叠 */
function segmentLines(lines: DiffLine[]): Segment[] {
  const segs: Segment[] = [];
  let i = 0;
  while (i < lines.length) {
    if (lines[i].type === "ctx") {
      let j = i;
      while (j < lines.length && lines[j].type === "ctx") j++;
      const run = lines.slice(i, j);
      if (run.length > 3) {
        segs.push({ kind: "lines", lines: [run[0]], key: `l${i}` });
        segs.push({ kind: "fold", hidden: run.slice(1, -1), key: `f${i}` });
        segs.push({ kind: "lines", lines: [run[run.length - 1]], key: `r${i}` });
      } else {
        segs.push({ kind: "lines", lines: run, key: `l${i}` });
      }
      i = j;
    } else {
      let j = i;
      while (j < lines.length && lines[j].type !== "ctx") j++;
      segs.push({ kind: "lines", lines: lines.slice(i, j), key: `c${i}` });
      i = j;
    }
  }
  return segs;
}

let lastDiffCopyMsg = "";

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

function DiffRow({ line, animate }: { line: DiffLine; animate?: boolean }) {
  const sign = line.type === "add" ? "+" : line.type === "del" ? "−" : " ";
  return (
    <div className={`mui-dv-row ${line.type} ${animate ? "reveal" : ""}`}>
      <span className="mui-dv-no" aria-hidden>{line.oldNo ?? ""}</span>
      <span className="mui-dv-no" aria-hidden>{line.newNo ?? ""}</span>
      <span className="mui-dv-sign">{sign}</span>
      <code className="mui-dv-code">{line.text || " "}</code>
    </div>
  );
}

export function DiffView({ files = DEFAULT_FILES, onCopy }: DiffViewProps) {
  const uid = useId();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [copyState, setCopyState] = useState<{ key: string; ok: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const prepared = useMemo(() => {
    const seen = new Set<string>();
    return files.map((file, fi) => {
      const key = seen.has(file.path) ? `${file.path}#${fi}` : file.path;
      seen.add(key);
      return { file, key, segments: segmentLines(file.lines) };
    });
  }, [files]);

  const copy = async (file: DiffFile, key: string) => {
    const diff = toDiffText(file);
    let ok = false;
    try {
      await navigator.clipboard.writeText(diff);
      ok = true;
    } catch {
      ok = legacyCopy(diff);
    }
    onCopy?.(file.path, diff);
    if (!mountedRef.current) return;
    setCopyState({ key, ok });
    let msg = ok ? `已复制 ${file.path} 的 diff` : "复制失败";
    if (msg === lastDiffCopyMsg) msg += "\u00A0";
    lastDiffCopyMsg = msg;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    setStatusMsg("");
    rafRef.current = requestAnimationFrame(() => setStatusMsg(msg));
    timerRef.current = setTimeout(() => {
      setCopyState(null);
      setStatusMsg("");
    }, 1600);
  };

  if (prepared.length === 0) {
    return (
      <div className="mui-anim mui-dv">
        <style>{muiTokens + css}</style>
        <div className="mui-dv-empty">暂无代码变更</div>
      </div>
    );
  }

  return (
    <div className="mui-anim mui-dv">
      <style>{muiTokens + css}</style>
      <span className="mui-dv-sr" role="status">{statusMsg}</span>
      {prepared.map(({ file, key, segments }, fi) => {
        const isCollapsed = !!collapsed[key];
        const bodyId = `${uid}-body-${fi}`;
        const isCopied = copyState?.key === key && copyState.ok;
        const isFailed = copyState?.key === key && !copyState.ok;
        return (
          <section key={key} className={`mui-dv-file ${isCollapsed ? "collapsed" : ""}`}>
            <header className="mui-dv-head">
              <button
                type="button"
                className="mui-dv-toggle"
                aria-expanded={!isCollapsed}
                aria-controls={isCollapsed ? undefined : bodyId}
                onClick={() => setCollapsed((s) => ({ ...s, [key]: !s[key] }))}
              >
                <IconChevronDown size={14} className={`mui-dv-chevron ${isCollapsed ? "closed" : ""}`} />
                <IconFile size={14} className="mui-dv-file-icon" />
                <span className="mui-dv-path">{file.path}</span>
              </button>
              <span className="mui-dv-counts" aria-label={`新增 ${file.additions} 行，删除 ${file.deletions} 行`}>
                <span className="mui-dv-add-count">+{file.additions}</span>
                <span className="mui-dv-del-count">−{file.deletions}</span>
              </span>
              <button
                type="button"
                className={`mui-dv-copy ${isCopied ? "done" : isFailed ? "fail" : ""}`}
                aria-label={
                  isCopied
                    ? `已复制 ${file.path} 的 diff`
                    : isFailed
                      ? `复制 ${file.path} 的 diff 失败`
                      : `复制 ${file.path} 的 diff`
                }
                title={isFailed ? "复制失败" : isCopied ? "已复制" : "复制 diff"}
                onClick={() => void copy(file, key)}
              >
                {isCopied ? <IconCheck size={14} /> : <IconCopy size={14} />}
              </button>
            </header>

            {!isCollapsed && (
              <div id={bodyId} className="mui-dv-body">
                {file.lines.length === 0 ? (
                  <div className="mui-dv-empty-file">无行级变更</div>
                ) : (
                  <div
                    ref={(el) => {
                      if (el) scrollRefs.current.set(key, el);
                      else scrollRefs.current.delete(key);
                    }}
                    className="mui-dv-scroll"
                    role="region"
                    aria-label={`${file.path} 差异内容`}
                    tabIndex={0}
                  >
                    <div className="mui-dv-inner">
                      {segments.map((seg) => {
                        const foldKey = `${key}:${seg.key}`;
                        if (seg.kind === "fold" && !expanded[foldKey]) {
                          return (
                            <button
                              key={seg.key}
                              type="button"
                              className="mui-dv-fold"
                              onClick={(e) => {
                                const hadFocus = document.activeElement === e.currentTarget;
                                setExpanded((s) => ({ ...s, [foldKey]: true }));
                                if (hadFocus) {
                                  requestAnimationFrame(() => {
                                    scrollRefs.current.get(key)?.focus({ preventScroll: true });
                                  });
                                }
                              }}
                            >
                              <span className="mui-dv-fold-dots" aria-hidden>···</span>
                              展开 {seg.hidden.length} 行未变更
                            </button>
                          );
                        }
                        const lines = seg.kind === "fold" ? seg.hidden : seg.lines;
                        return lines.map((line, li) => (
                          <DiffRow
                            key={`${seg.key}-${li}`}
                            line={line}
                            animate={seg.kind === "fold"}
                          />
                        ));
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

const css = `
.mui-dv{display:flex;flex-direction:column;gap:12px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-dv-in .25s ease-out both}
@keyframes mui-dv-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-dv-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-dv-empty{padding:24px 16px;text-align:center;color:var(--mui-muted);font-size:13px;border:1px dashed var(--mui-border-strong);border-radius:14px}
.mui-dv-empty-file{padding:16px;text-align:center;color:var(--mui-muted);font-size:12.5px}
.mui-dv-file{border:1px solid var(--mui-border);border-radius:14px;background:var(--mui-bg);box-shadow:var(--mui-shadow);overflow:hidden}
.mui-dv-head{display:flex;align-items:center;gap:10px;padding:9px 12px;background:var(--mui-surface);border-bottom:1px solid var(--mui-border)}
.mui-dv-file.collapsed .mui-dv-head{border-bottom:0}
.mui-dv-toggle{display:inline-flex;align-items:center;gap:7px;min-width:0;border:0;background:none;padding:2px 4px;margin:-2px -4px;border-radius:8px;color:var(--mui-text);cursor:pointer;font:inherit;transition:background .15s ease-out,transform .15s ease-out}
.mui-dv-toggle:hover{background:var(--mui-surface-2)}
.mui-dv-toggle:active{transform:scale(.97)}
.mui-dv-toggle:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-dv-chevron{color:var(--mui-muted);flex:none;transition:transform .2s ease-out}
.mui-dv-chevron.closed{transform:rotate(-90deg)}
.mui-dv-file-icon{color:var(--mui-icon);flex:none}
.mui-dv-path{font-family:var(--mui-mono);font-size:12.5px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-dv-counts{margin-left:auto;display:inline-flex;gap:8px;font-family:var(--mui-mono);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;flex:none}
.mui-dv-add-count{color:var(--mui-green-text)}
.mui-dv-del-count{color:var(--mui-red)}
.mui-dv-copy{display:inline-flex;align-items:center;justify-content:center;min-width:28px;min-height:28px;border:1px solid transparent;border-radius:8px;background:none;color:var(--mui-muted);cursor:pointer;flex:none;transition:background .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-dv-copy:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-dv-copy:active{transform:scale(.97)}
.mui-dv-copy:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-dv-copy.done{color:var(--mui-green-text);background:var(--mui-green-soft)}
.mui-dv-copy.fail{color:var(--mui-red);background:var(--mui-red-soft)}
.mui-dv-body{animation:mui-dv-body-in .22s ease-out both}
@keyframes mui-dv-body-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}
.mui-dv-scroll{overflow-x:auto;padding:6px 0}
.mui-dv-scroll:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-dv-inner{min-width:100%;width:max-content}
.mui-dv-row{display:grid;grid-template-columns:38px 38px 18px 1fr;align-items:baseline;padding-right:16px;line-height:1.65}
.mui-dv-row.add{background:var(--mui-green-soft)}
.mui-dv-row.del{background:var(--mui-red-soft)}
.mui-dv-row.reveal{animation:mui-dv-in .22s ease-out both}
.mui-dv-no{font-family:var(--mui-mono);font-size:11px;color:var(--mui-faint);text-align:right;padding-right:10px;user-select:none;font-variant-numeric:tabular-nums}
.mui-dv-sign{font-family:var(--mui-mono);font-size:12.5px;text-align:center;user-select:none;color:var(--mui-faint)}
.mui-dv-row.add .mui-dv-sign{color:var(--mui-green-text);font-weight:600}
.mui-dv-row.del .mui-dv-sign{color:var(--mui-red);font-weight:600}
.mui-dv-code{font-family:var(--mui-mono);font-size:12.5px;white-space:pre;color:var(--mui-text)}
.mui-dv-row.ctx .mui-dv-code{color:var(--mui-muted)}
.mui-dv-fold{display:flex;align-items:center;gap:8px;width:100%;padding:3px 16px 3px 94px;border:0;background:var(--mui-surface);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12px;text-align:left;transition:background .15s ease-out,color .15s ease-out}
.mui-dv-fold:hover{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-dv-fold:focus-visible{outline:2px solid var(--mui-blue);outline-offset:-2px}
.mui-dv-fold-dots{letter-spacing:2px;color:var(--mui-faint)}
`;
