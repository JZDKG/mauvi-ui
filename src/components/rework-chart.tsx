import { useId, useRef, useState, useLayoutEffect, useMemo, type CSSProperties } from "react";

export interface ReworkLine {
  kind: "add" | "del" | "ctx";
  text: string;
}
export interface ReworkEdit {
  at: number;
  file: string;
  added: number;
  removed: number;
  diff?: readonly ReworkLine[];
}
export interface ReworkActivity {
  agent: { id?: string; name: string };
  context?: string;
  /** Times in seconds. Include future edits to keep both axes stable during playback. */
  edits: readonly ReworkEdit[];
  elapsed?: number;
  live?: boolean;
  duration?: number;
  maxRows?: number;
}

const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
const flag = (on: boolean) => (on ? "" : undefined);
const binary = (e: ReworkEdit) => !e.added && !e.removed;
const series = ["net", "del", "add"] as const;
const ticks = [0, 1, 2, 3, 4];
const short = (n: number) => (n < 1000 ? n : String(+(n / 1000).toFixed(1)) + "k");

function group(edits: readonly ReworkEdit[]) {
  const map = new Map<string, { file: string; add: number; del: number; parts: ReworkEdit[] }>();
  for (const edit of edits) {
    let row = map.get(edit.file);
    if (!row) {
      row = { file: edit.file, add: 0, del: 0, parts: [] };
      map.set(edit.file, row);
    }
    row.add += edit.added;
    row.del += edit.removed;
    row.parts.push(edit);
  }
  return Array.from(map.values());
}
function total(edits: readonly ReworkEdit[], time = Infinity, ramp = 1) {
  let add = 0,
    del = 0;
  for (const e of edits) {
    if (e.at > time) break;
    const t = Math.min(1, (time - e.at) / ramp);
    const fraction = t * t * (3 - 2 * t);
    add += e.added * fraction;
    del += e.removed * fraction;
  }
  return { add, del, net: add - del };
}
function geometry(activity: ReworkActivity, width: number) {
  const edits = activity.edits.filter((e) => Number.isFinite(e.at) && e.at >= 0).sort((a, b) => a.at - b.at);
  const last = edits.at(-1)?.at ?? 0;
  const duration = Math.max(
    1,
    last,
    Number.isFinite(activity.duration) ? activity.duration! : Math.ceil(last / 60) * 60 || 60,
  );
  const elapsed = Math.min(duration, Math.max(0, Number.isFinite(activity.elapsed) ? activity.elapsed! : last));
  const visible = edits.filter((e) => e.at <= elapsed);
  const all = total(edits);
  const unit = Math.max(all.add, all.del, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(unit));
  const step = ([1, 2, 2.5, 5, 10].find((v) => v * power >= unit) ?? 10) * power;
  const y = (n: number) => 156 - (Math.max(0, n) / (step * 4)) * 156;
  const x = (s: number) => (s / duration) * width;
  const ramp = duration * 0.03;
  const end = x(elapsed);
  const paths = { add: "", del: "", net: "" };
  // The final point follows the clock even between two samples.
  for (let px = 0; ; px = Math.min(end, px + 2)) {
    const values =
      px === end && activity.elapsed === undefined ? all : total(visible, (px / (width || 1)) * duration, ramp);
    for (const key of series) paths[key] += (px ? "L" : "M") + px.toFixed(1) + " " + y(values[key]).toFixed(1);
    if (px === end) break;
  }
  return {
    step,
    x,
    y,
    ramp,
    paths,
    end,
    elapsed,
    duration,
    visible,
    rows: group(visible),
    peak: Math.max(1, ...group(edits).map((r) => r.add + r.del)),
    sums: total(visible),
  };
}
function FileName({ file }: { file: string }) {
  const at = file.lastIndexOf("/") + 1;
  return (
    <>
      <span className="mrw-dir">{file.slice(0, at)}</span>
      <span className="mrw-file">{file.slice(at)}</span>
    </>
  );
}
function Glyph({ file }: { file: string }) {
  const type = /\.(png|jpe?g|gif|svg|webp|avif|ico)$/i.test(file)
    ? "image"
    : /\.(csv|xlsx?)$/i.test(file)
      ? "sheet"
      : "code";
  return (
    <svg
      className="mrw-glyph"
      data-type={type}
      width="14"
      height="14"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.3 1h3.9L10 3.8v6.4c0 .72-.58 1.3-1.3 1.3H3.3c-.72 0-1.3-.58-1.3-1.3V2.3C2 1.58 2.58 1 3.3 1Z"
        fill="currentColor"
        opacity="0.45"
      />
      <path d="M7.2 1v1.8c0 .55.45 1 1 1H10Z" fill="currentColor" />
      <path d="M4 6.6h4M4 8.6h2.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}
export function Lines({
  lines,
  zh,
  scroll = false,
}: {
  lines: readonly ReworkLine[];
  zh: boolean;
  scroll?: boolean;
}) {
  return (
    <pre className="mrw-diff" tabIndex={scroll ? 0 : undefined} aria-label={zh ? "变更行" : "Changed lines"}>
      {lines.map(({ kind, text }, i) => (
        <code key={i} data-kind={kind}>
          <span aria-hidden="true">{kind === "ctx" ? " " : kind === "add" ? "+" : "−"}</span>
          {text}
        </code>
      ))}
    </pre>
  );
}

export function ReworkChart({ activity, zh }: { activity: ReworkActivity; zh: boolean }) {
  const uid = useId();
  const main = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = main.current!;
    const resize = () => setWidth(node.clientWidth);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const [index, select] = useState(-1);
  const keyboard = useRef(false);
  const [hover, mark] = useState("");
  const { step, x, y, ramp, paths, end, elapsed, duration, visible, rows, peak, sums } = useMemo(
    () => geometry(activity, width),
    [activity, width],
  );
  const { live = false, agent, context } = activity;
  const edit = visible[index];
  const picked = hover || edit?.file;
  const current = live ? visible.at(-1)?.file : undefined;
  const count = Math.max(1, Math.min(Math.max(rows.length, 100), Math.floor(activity.maxRows || 7)));
  const point = edit ? x(Math.min(edit.at + ramp, elapsed)) : end;
  const totals = edit ? total(visible.slice(0, index + 1)) : sums;
  const dots = !edit && activity.elapsed !== undefined ? total(visible, elapsed, ramp) : totals;
  const tipWidth = Math.min(236, width + 40);
  const tipLeft =
    point > width / 2 ? Math.max(-36, point - tipWidth - 14) : Math.min(width - tipWidth, point + 14);
  const added = zh ? "新增" : "Added",
    removed = zh ? "删除" : "Removed";
  const prefix = context ? " · " + context : "";
  const mask =
    agent.id && agent.id !== "frontend"
      ? Array.from(agent.id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) & 511, 0) | 16
      : 341;
  function scrub(clientX: number) {
    keyboard.current = false;
    const time = ((clientX - main.current!.getBoundingClientRect().left) / width) * duration;
    let nearest = -1;
    visible.forEach((v, i) => {
      if (nearest === -1 || Math.abs(v.at - time) < Math.abs(visible[nearest].at - time)) nearest = i;
    });
    select(nearest);
  }
  const pins =
    hover &&
    visible
      .filter((e) => e.file === hover)
      .map((e, i) => (
        <span
          key={i}
          className="mrw-pin"
          data-kind={binary(e) ? "bin" : e.added >= e.removed ? "add" : "del"}
          aria-hidden="true"
          style={{ left: x(e.at) }}
        />
      ));
  const digits = Math.max(7, ...rows.map((r) => String(r.add).length + String(r.del).length + 3));
  return (
    <>
      <header className="mrw-head">
        <span className="mrw-tile">
          <span className="mrw-mark" aria-hidden="true" data-busy={flag(live)}>
            {Array.from({ length: 9 }, (_, i) => (
              <i
                key={i}
                data-on={flag(!!(mask & (1 << i)))}
                style={{ animationDelay: (Math.floor(i / 3) + (i % 3)) * 120 + "ms" }}
              />
            ))}
          </span>
        </span>
        <div className="mrw-heading">
          <h3 className="mrw-title" title={agent.name + prefix}>
            <span className="mrw-name">{agent.name}</span>
            {context && <span className="mrw-context"> · {context}</span>}
          </h3>
          <p className="mrw-status" aria-live="polite">
            {live ? (
              <>
                <span className="mrw-editing">{zh ? "编辑中" : "Editing"}</span>
                {current && <FileName file={current} />}
              </>
            ) : zh ? (
              "完成 · " + visible.length + " 次编辑，用时 " + clock(elapsed)
            ) : (
              "Done · " + visible.length + (visible.length === 1 ? " edit" : " edits") + " in " + clock(elapsed)
            )}
          </p>
        </div>
        <p className="mrw-totals">
          <span className="mrw-add">{"+" + sums.add}</span>
          <span className="mrw-del">{"−" + sums.del}</span>
          <span className="mrw-across">
            {zh ? (
              rows.length + " 个文件"
            ) : (
              <>
                across {rows.length} {rows.length === 1 ? "file" : "files"}
              </>
            )}
          </span>
        </p>
      </header>
      <div className="mrw-body">
        <div className="mrw-scale" aria-hidden="true">
          {ticks.map((i) => (
            <span key={i} style={{ top: i * 25 + "%" }}>
              {short((4 - i) * step)}
            </span>
          ))}
        </div>
        <div
          ref={main}
          className="mrw-main"
          tabIndex={0}
          role="group"
          aria-label={
            agent.name +
            (zh
              ? " · 用方向键逐次查看编辑"
              : " – lines added and removed over time; use the arrow keys to step through the edits")
          }
          aria-describedby={uid + "-tip"}
          data-hover={flag(!!edit)}
          onPointerMove={(e) => scrub(e.clientX)}
          onPointerDown={(e) => {
            if (e.pointerType === "touch") {
              e.currentTarget.focus({ preventScroll: true });
              scrub(e.clientX);
            }
          }}
          onPointerCancel={() => select(-1)}
          onPointerLeave={(e) => {
            if (!keyboard.current && e.pointerType !== "touch") select(-1);
          }}
          onBlur={() => select(-1)}
          onKeyDown={(e) => {
            const last = visible.length - 1;
            switch (e.key) {
              case "Escape":
                select(-1);
                break;
              case "Home":
                select(0);
                break;
              case "End":
                select(last);
                break;
              case "ArrowRight":
                select(index < 0 ? last : Math.min(index + 1, last));
                break;
              case "ArrowLeft":
                select(index < 0 ? last : Math.max(index - 1, 0));
                break;
              default:
                return;
            }
            keyboard.current = e.key !== "Escape";
            e.preventDefault();
          }}
        >
          <div className="mrw-chart">
            <svg className="mrw-svg" width={width} height="156" aria-hidden="true">
              <defs>
                {["add", "del"].map((k) => (
                  <linearGradient key={k} id={uid + "-" + k} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" className={"mrw-stop-" + k} />
                    <stop offset="1" className={"mrw-stop-" + k} stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>
              {[0.5, 39.5, 78.5, 117.5, 155.5].map((pos) => (
                <line
                  key={pos}
                  className={pos === 155.5 ? "mrw-base" : "mrw-grid"}
                  x1="0"
                  x2={width}
                  y1={pos}
                  y2={pos}
                />
              ))}
              {(["add", "del"] as const).map((k) => (
                <path
                  key={k}
                  d={paths[k] + "L" + end.toFixed(1) + " 156L0 156Z"}
                  fill={"url(#" + uid + "-" + k + ")"}
                />
              ))}
              {series.map((k) => (
                <path key={k} className="mrw-line" data-kind={k} d={paths[k]} />
              ))}
              {live && <line className="mrw-now" x1={end} x2={end} y1="0" y2="156" />}
            </svg>
            {edit && pins}
            {series.map((k) =>
              edit && k === "net" ? null : (
                <span
                  key={k}
                  className="mrw-dot"
                  data-kind={k}
                  data-glow={flag(live && !edit && k !== "net")}
                  aria-hidden="true"
                  style={{ left: point, top: y(dots[k]) }}
                />
              ),
            )}
            {!edit && pins}
          </div>
          <div className="mrw-axis" aria-hidden="true">
            {ticks.map((i) => (
              <span
                key={i}
                data-edge={i === 0 ? "start" : i === 4 ? "end" : undefined}
                style={{ left: i * 25 + "%" }}
              >
                {clock((duration * i) / 4)}
              </span>
            ))}
          </div>
          {edit && <span className="mrw-guide" aria-hidden="true" style={{ left: point }} />}
          <div
            id={uid + "-tip"}
            className="mrw-tip"
            role="status"
            aria-live="polite"
            style={{ left: edit ? tipLeft : 0 }}
            data-open={flag(!!edit)}
          >
            {edit && (
              <>
                <p className="mrw-tip-head">
                  <span className="mrw-tip-path">
                    <FileName file={edit.file} />
                  </span>
                  <span className="mrw-tip-time">{clock(edit.at)}</span>
                </p>
                <dl className="mrw-tip-rows">
                  <div data-kind="add">
                    <dt>{added}</dt>
                    <dd>
                      <b>{totals.add}</b>
                      <span>{"+" + edit.added}</span>
                    </dd>
                  </div>
                  <div data-kind="del">
                    <dt>{removed}</dt>
                    <dd>
                      <b>{totals.del}</b>
                      <span>{"−" + edit.removed}</span>
                    </dd>
                  </div>
                </dl>
                {edit.diff?.length ? (
                  <Lines lines={edit.diff} zh={zh} />
                ) : (
                  binary(edit) && (
                    <p className="mrw-tip-note">{zh ? "二进制文件已更改" : "Binary file changed"}</p>
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <div
        className="mrw-files"
        style={{ "--rw-rows": count, "--rw-count": digits + "ch" } as CSSProperties}
        data-hover={flag(!!picked)}
      >
        <div className="mrw-scroll" data-more={flag(rows.length > count)}>
          {current && (
            <span
              className="mrw-current"
              aria-hidden="true"
              style={{ transform: "translateY(" + rows.findIndex((r) => r.file === current) * 100 + "%)" }}
            />
          )}
          <ul aria-label={zh ? "文件" : "Files"}>
            {rows.map(({ file, add, del, parts }) => (
              <li
                key={file}
                className="mrw-row"
                data-in=""
                data-now={flag(file === current)}
                data-on={flag(hover === file || edit?.file === file)}
                onPointerEnter={() => mark(file)}
                onPointerLeave={() => mark("")}
              >
                <Glyph file={file} />
                <span className="mrw-path" title={file}>
                  <FileName file={file} />
                </span>
                <span className="mrw-track" aria-hidden="true">
                  <span className="mrw-bar" style={{ width: (Math.max(1, add + del) / peak) * 100 + "%" }}>
                    {parts.map((part, i) =>
                      binary(part) ? (
                        <i
                          key={i}
                          className="mrw-piece"
                          data-kind="bin"
                          data-on={flag(part === edit)}
                          style={{ flexGrow: 0 }}
                        />
                      ) : (
                        <span
                          key={i}
                          className="mrw-edit"
                          style={{ flexGrow: part.added + part.removed }}
                          data-on={flag(part === edit)}
                        >
                          {!!part.added && (
                            <i className="mrw-piece" data-kind="add" style={{ flexGrow: part.added }} />
                          )}
                          {!!part.removed && (
                            <i className="mrw-piece" data-kind="del" style={{ flexGrow: part.removed }} />
                          )}
                        </span>
                      ),
                    )}
                  </span>
                </span>
                <span className="mrw-count">
                  {!add && !del ? (
                    <span className="mrw-bin">{zh ? "二进制" : "binary"}</span>
                  ) : (
                    [add, del].map((n, i) => (
                      <span key={i} data-kind={i ? "del" : "add"} data-zero={flag(!n)}>
                        <span className="mrw-full">{(i ? "−" : "+") + n}</span>
                        <span className="mrw-brief">{(i ? "−" : "+") + short(n)}</span>
                      </span>
                    ))
                  )}
                </span>
              </li>
            ))}
            {Array.from({ length: count - rows.length }, (_, i) => (
              <li key={i} className="mrw-row" aria-hidden="true" />
            ))}
          </ul>
        </div>
      </div>
      <footer className="mrw-foot">
        <span className="mrw-key" data-kind="add">
          {added}
        </span>
        <span className="mrw-key" data-kind="del">
          {removed}
        </span>
        <span className="mrw-key" data-kind="net">
          {zh ? "净增 " : "Net "}
          <b>{(sums.net < 0 ? "−" : "+") + Math.abs(sums.net)}</b>
        </span>
      </footer>
    </>
  );
}
