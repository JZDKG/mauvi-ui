import { useState, useLayoutEffect, useRef, useId, type ReactNode, type KeyboardEvent } from "react";
import { ComponentStyles } from "./shared";
import { CopyAction, type CopyHandler } from "./message-copy.js";
export interface MarkdownTable {
  header: string[];
  rows: string[][];
  align?: ("left" | "right" | "center" | null)[];
}
export type ColumnType = "title" | "tag" | "link" | "text" | "number";
type Tone = "violet" | "pink" | "green" | "blue" | "amber" | "gray";
export interface TableColumn {
  type?: ColumnType;
  width?: string | number;
  icon?: ReactNode;
  options?: readonly string[];
  tones?: Record<string, Tone>;
  editable?: boolean;
  format?: (n: number) => string;
}
export interface TableBlockProps {
  table: MarkdownTable;
  title?: string;
  icon?: ReactNode;
  columns?: TableColumn[];
  logos?: ReactNode[];
  /** A rendered header followed by body cells, for formatted read-only Markdown. */
  cells?: ReactNode[][];
  editable?: boolean;
  showExport?: boolean;
  locale?: "en" | "zh";
  onCopy?: CopyHandler;
  onRowsChange?: (rows: string[][]) => void;
  /** Row IDs start at zero, remain stable through sort/delete and reset on replacement. */
  onSelectionChange?: (ids: number[]) => void;
  className?: string;
}
export function tableToMarkdown({ header, rows, align }: MarkdownTable) {
  const line = (row: string[]) =>
    "| " +
    header
      .map((_, i) =>
        (row[i] ?? "")
          .replace(/\\/g, "\\\\")
          .replace(/\|/g, "\\|")
          .replace(/\r\n?|\n/g, "<br>"),
      )
      .join(" | ") +
    " |";
  return [
    line(header),
    line(
      header.map((_, i) =>
        align?.[i] === "right"
          ? "---:"
          : align?.[i] === "center"
            ? ":---:"
            : align?.[i] === "left"
              ? ":---"
              : "---",
      ),
    ),
    ...rows.map(line),
  ].join("\n");
}
export function tableToCsv({ header, rows }: MarkdownTable) {
  return [header, ...rows]
    .map((row) =>
      header
        .map((_, i) => {
          const value = row[i] ?? "";
          return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
        })
        .join(","),
    )
    .join("\n");
}

type Point = [number, number];
type Row = { id: number; data: string[] };
const keyOf = ([r, c]: Point) => r + "-" + c;
function bounds(from: Point, to: Point) {
  return [
    Math.min(from[0], to[0]),
    Math.min(from[1], to[1]),
    Math.max(from[0], to[0]),
    Math.max(from[1], to[1]),
  ];
}
function columnName(i: number): string {
  return (i >= 26 ? columnName(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));
}
function urlFor(text: string) {
  if (!text) return;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : "https://" + text);
    if (/^https?:$/.test(url.protocol)) return url.href;
  } catch {
    return;
  }
}

function Picker({
  label,
  options,
  tones,
  value,
  commit,
  cancel,
}: {
  label: string;
  options: readonly string[];
  tones?: TableColumn["tones"];
  value: string;
  commit: (value: string) => void;
  cancel: () => void;
}) {
  const origin = useRef<HTMLSpanElement>(null),
    panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = panel.current!,
      cell = box.closest("td")!;
    function move() {
      const b = cell.getBoundingClientRect(),
        zero = origin.current!.getBoundingClientRect();
      const card = cell.closest("section")!;
      const scale = card.getBoundingClientRect().width / card.offsetWidth || 1;
      const top =
        b.top + 4 + box.offsetHeight * scale > innerHeight - 6
          ? b.top - 4 - box.offsetHeight * scale
          : b.top + 4;
      box.style.minWidth = Math.max(160, b.width / scale - 12) + "px";
      box.style.left =
        (Math.max(6, Math.min(b.left + 6, innerWidth - box.offsetWidth * scale - 6)) - zero.x) / scale + "px";
      box.style.top = (Math.max(6, top) - zero.y) / scale + "px";
    }
    move();
    const outside = (e: PointerEvent) => {
      if (!cell.contains(e.target as Node)) cancel();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", move);
    window.addEventListener("scroll", move, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", move);
      window.removeEventListener("scroll", move, true);
    };
  }, [cancel]);
  return (
    <span className="mtb-picker-anchor">
      <span ref={origin} aria-hidden className="mtb-picker-origin" />
      <div className="mtb-picker" role="listbox" aria-label={label} ref={panel}>
        {options.map((x) => (
          <button
            key={x}
            type="button"
            role="option"
            aria-selected={value === x}
            className="mtb-option"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => commit(x)}
          >
            <span className="mtb-tag" data-tone={tones?.[x] ?? "gray"}>
              {x}
            </span>
            {glyph.chosen}
          </button>
        ))}
      </div>
    </span>
  );
}

function Check({ checked, label, click }: { checked: boolean | "mixed"; label: string; click: () => void }) {
  return (
    <button
      className="mtb-check"
      type="button"
      role="checkbox"
      aria-label={label}
      aria-checked={checked}
      onClick={click}
    >
      {checked === "mixed" ? glyph.mixed : glyph.check}
    </button>
  );
}
function makeRows(rows: string[][]): Row[] {
  return rows.map((data, id) => ({ data, id }));
}
export function TableBlock({
  table,
  title,
  locale,
  columns = [],
  icon,
  logos,
  cells,
  editable = false,
  showExport = !editable,
  onCopy,
  onRowsChange,
  onSelectionChange,
  className,
}: TableBlockProps) {
  const zh = locale === "zh",
    name = title ?? (zh ? "表格" : "Table");
  const t = (en: string, cn: string) => (zh ? cn : en);
  const grid = useRef<HTMLDivElement>(null),
    uid = useId(),
    input = useRef<HTMLInputElement>(null);
  const [height, size] = useState<number>();
  const [data, setData] = useState(() => makeRows(table.rows));
  const [sort, order] = useState<{ col: number; dir: "asc" | "desc" }>();
  const [selected, mark] = useState<number[]>([]);
  const [active, focus] = useState<Point>(),
    [anchor, start] = useState<Point>(),
    [editing, edit] = useState<Point>();
  const [keyboard, setKeyboard] = useState(false);
  const [dragging, drag] = useState(false);
  const history = useRef<{ past: Row[][]; future: Row[][] }>({ past: [], future: [] });
  const nextId = useRef(table.rows.length);
  const source = useRef(table.rows);
  const changed = useRef<string[][] | undefined>(undefined);
  const width = table.header.length;
  const rows = sort
    ? [...data].sort(
        (a, b) =>
          (a.data[sort.col] ?? "").localeCompare(b.data[sort.col] ?? "", undefined, { numeric: true }) *
          (sort.dir === "asc" ? 1 : -1),
      )
    : data;
  const [top, left, bottom, right] = bounds(anchor ?? active ?? [-1, -1], active ?? [-1, -1]);
  const editingTag = editing && columns[editing[1]]?.options?.length;
  useLayoutEffect(() => {
    if (source.current === table.rows) return;
    const previous = source.current;
    source.current = table.rows;
    // A streaming reply may reparse an unchanged table on every token.
    if (
      changed.current === table.rows ||
      (previous.length === table.rows.length &&
        previous.every(
          (row, i) => row.length === table.rows[i].length && row.every((v, j) => v === table.rows[i][j]),
        ))
    )
      return;
    setData(makeRows(table.rows));
    nextId.current = table.rows.length;
    history.current = { past: [], future: [] };
    mark([]);
    focus(undefined);
    start(undefined);
    edit(undefined);
    order(undefined);
  }, [table.rows]);
  useLayoutEffect(() => {
    const box = grid.current!;
    const measure = () => size(box.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    const end = () => drag(false);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      observer.disconnect();
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, []);
  useLayoutEffect(() => {
    if (editing && input.current) {
      input.current.focus({ preventScroll: true });
      input.current.setSelectionRange(input.current.value.length, input.current.value.length);
      const box = grid.current!.parentElement!;
      if (editing[0] === rows.length - 1) box.scrollTop = box.scrollHeight;
    }
  }, [editing]);
  function select(ids: number[]) {
    mark(ids);
    onSelectionChange?.(ids);
  }
  function change(next: Row[], remember = true) {
    if (!editable) return;
    if (remember) {
      history.current.past.push(data);
      if (history.current.past.length > 100) history.current.past.shift();
      history.current.future = [];
    }
    setData(next);
    changed.current = next.map((r) => r.data);
    onRowsChange?.(changed.current);
    if (selected.some((id) => !next.some((r) => r.id === id)))
      select(selected.filter((id) => next.some((r) => r.id === id)));
    if (active && active[0] >= next.length) {
      focus(undefined);
      start(undefined);
    }
  }
  function restore(redo: boolean) {
    const { past, future } = history.current;
    const previous = (redo ? future : past).pop();
    if (!previous) return;
    (redo ? past : future).push(data);
    change(previous, false);
  }
  function move([r, c]: Point, grow = false) {
    if (!rows.length || !width) return;
    const point: Point = [Math.max(0, Math.min(r, rows.length - 1)), Math.max(0, Math.min(c, width - 1))];
    focus(point);
    if (!grow) start(point);
    const box = grid.current!;
    box.focus({ preventScroll: true });
    const cell = box.querySelector<HTMLElement>('[data-cell="' + keyOf(point) + '"]');
    if (cell) {
      const a = cell.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) cell.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }
  function patch(from: Point, values: string[][]) {
    const [r, c] = from;
    const updates = new Map<number, string[]>();
    values.forEach((line, i) => {
      const row = rows[r + i];
      if (!row) return;
      const copy = [...row.data];
      line.forEach((v, j) => {
        if (c + j < width && columns[c + j]?.editable !== false) copy[c + j] = v;
      });
      updates.set(row.id, copy);
    });
    change(data.map((row) => (updates.has(row.id) ? { ...row, data: updates.get(row.id)! } : row)));
  }
  function clear() {
    if (active && editable)
      patch(
        [top, left],
        Array.from({ length: bottom - top + 1 }, () => Array(right - left + 1).fill("")),
      );
  }
  const seed = useRef<string | undefined>(undefined);
  function begin(point: Point, first?: string) {
    if (!editable || columns[point[1]]?.editable === false) return;
    seed.current = first;
    edit(point);
  }
  const closing = useRef(false);
  function finish(value?: string, step = 0, blur = false) {
    if (closing.current) return;
    closing.current = true;
    if (!editing) {
      closing.current = false;
      return;
    }
    if (value !== undefined && value !== rows[editing[0]]?.data[editing[1]]) patch(editing, [[value]]);
    edit(undefined);
    if (step) move([editing[0] + step, editing[1]]);
    else if (!blur) grid.current?.focus({ preventScroll: true });
    closing.current = false;
  }
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    setKeyboard(true);
    if (e.nativeEvent.isComposing || !width) return;
    const [r, c] = active ?? [0, 0],
      mod = e.ctrlKey || e.metaKey,
      k = e.key;
    if (editing) {
      if (k === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        finish();
      } else if (editingTag && k === "Tab") {
        finish();
      } else if (editingTag && ["ArrowUp", "ArrowDown"].includes(k)) {
        e.preventDefault();
        const buttons = Array.from(grid.current!.querySelectorAll<HTMLButtonElement>('[role="option"]'));
        const index = buttons.findIndex(
          (b) =>
            b === document.activeElement ||
            (document.activeElement === grid.current && b.ariaSelected === "true"),
        );
        buttons[(index + (k === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
      } else if (!editingTag && (k === "Enter" || k === "Tab")) {
        e.preventDefault();
        const value = input.current?.value;
        finish(value, k === "Enter" ? 1 : 0);
        if (k === "Tab") move([r, c + (e.shiftKey ? -1 : 1)]);
      }
      return;
    }
    if (e.target !== e.currentTarget) return;
    if (mod && editable && k.toLowerCase() === "z") {
      restore(e.shiftKey);
    } else if (mod && k.toLowerCase() === "a") {
      if (rows.length) {
        start([0, 0]);
        focus([rows.length - 1, width - 1]);
      }
    } else if (k.startsWith("Arrow")) {
      const n = mod ? Math.max(rows.length, width) : 1;
      move(
        [
          r + (k === "ArrowUp" ? -n : k === "ArrowDown" ? n : 0),
          c + (k === "ArrowLeft" ? -n : k === "ArrowRight" ? n : 0),
        ],
        e.shiftKey,
      );
    } else if (k === "Escape") {
      start(active);
    } else if (k === "Tab" && active) {
      const index = r * width + c + (e.shiftKey ? -1 : 1);
      if (index < 0 || index >= rows.length * width) return;
      move([Math.floor(index / width), index % width]);
    } else if (k === "Delete" || k === "Backspace") {
      clear();
    } else if (active && editable && (k === "F2" || k === "Enter" || (!mod && !e.altKey && k.length === 1)))
      begin(active, k.length === 1 ? k : undefined);
    else return;
    e.preventDefault();
  }
  function clipboard(e: React.ClipboardEvent<HTMLDivElement>) {
    if (!active || editing || e.target !== e.currentTarget || window.getSelection()?.toString()) return;
    if (e.type === "paste") {
      if (!editable) return;
      const value = e.clipboardData.getData("text/plain");
      if (!value) return;
      patch(
        [top, left],
        value
          .replace(/\r\n?/g, "\n")
          .replace(/\n$/, "")
          .split("\n")
          .map((x) => x.split("\t")),
      );
    } else {
      const value = rows
        .slice(top, bottom + 1)
        .map((r) => r.data.slice(left, right + 1).join("\t"))
        .join("\n");
      e.clipboardData.setData("text/plain", value);
      if (e.type === "cut" && editable) clear();
    }
    e.preventDefault();
  }
  const count = (right - left + 1) * (bottom - top + 1);
  const summary = active
    ? count > 1
      ? count + t(" values", " 个值")
      : columnName(active[1]) + (active[0] + 1)
    : editable
      ? t("Double-click a cell to edit", "双击单元格编辑")
      : rows.length + t(" rows", " 行");
  const output = {
    ...table,
    rows: rows.filter((x) => !selected.length || selected.includes(x.id)).map((r) => r.data),
  };
  function add() {
    if (!width) return;
    const point: Point = [
      data.length,
      Math.max(
        0,
        table.header.findIndex((_, i) => columns[i]?.editable !== false),
      ),
    ];
    order(undefined);
    change([...data, { id: nextId.current++, data: Array(width).fill("") }]);
    focus(point);
    start(point);
    begin(point);
  }
  function content(row: Row, c: number) {
    const col = columns[c],
      val = row.data[c] ?? "";
    if (!editable && cells) return cells[row.id + 1]?.[c];
    if (col?.type === "title") {
      const logo = logos?.[row.id];
      return (
        <span className="mtb-name">
          <span className={"mtb-logo" + (logo ? "" : " mtb-logo--empty")}>{logo}</span>
          <span className="mtb-name-text" data-empty={!val || undefined} dir="auto" title={val}>
            {val || t("Untitled", "未命名")}
          </span>
        </span>
      );
    }
    if (!val) return null;
    if (col?.type === "number" && Number.isFinite(Number(val))) {
      const formatted = col.format?.(Number(val)) ?? Number(val).toLocaleString(zh ? "zh-CN" : "en-US");
      return (
        <span className="mtb-text" title={formatted}>
          {formatted}
        </span>
      );
    }
    if (col?.type === "tag")
      return (
        <span className="mtb-tag" data-tone={col.tones?.[val] ?? "gray"} dir="auto" title={val}>
          {val}
        </span>
      );
    if (col?.type === "link" && urlFor(val))
      return (
        <a
          className="mtb-link"
          href={urlFor(val)}
          target="_blank"
          rel="noreferrer"
          tabIndex={editable ? -1 : 0}
          title={urlFor(val)}
        >
          {val}
        </a>
      );
    return (
      <span className="mtb-text" dir="auto" title={val}>
        {val}
      </span>
    );
  }
  function editor(row: Row, c: number) {
    const col = columns[c],
      label = table.header[c];
    return col?.options?.length ? (
      <Picker
        label={label}
        options={col.options}
        tones={col.tones}
        value={row.data[c]}
        cancel={() => finish()}
        commit={(v) => finish(v)}
      />
    ) : (
      <input
        className="mtb-input"
        ref={input}
        aria-label={label}
        defaultValue={seed.current ?? row.data[c] ?? ""}
        onBlur={(e) => finish(e.target.value, 0, true)}
      />
    );
  }
  return (
    <section
      onPointerDownCapture={() => setKeyboard(false)}
      className={["mtb", className].filter(Boolean).join(" ")}
      aria-label={name}
      data-readable={!editable || undefined}
    >
      <ComponentStyles name="TableBlock" css={css} />
      <header className="mtb-head">
        <span className="mtb-title-icon">{icon ?? glyph.title}</span>
        <h3 className="mtb-title" title={name}>
          {name}
        </h3>
        <div className="mtb-tools">
          {editable && (
            <>
              <button
                type="button"
                className="mtb-tool"
                disabled={!history.current.past.length}
                onClick={() => restore(false)}
                aria-label={t("Undo (Ctrl Z)", "撤销 (Ctrl Z)")}
                title={t("Undo · Ctrl Z", "撤销 · Ctrl Z")}
              >
                {glyph.undo}
              </button>
              <button
                type="button"
                className="mtb-tool"
                disabled={!history.current.future.length}
                onClick={() => restore(true)}
                aria-label={t("Redo (Ctrl Shift Z)", "重做 (Ctrl Shift Z)")}
                title={t("Redo · Ctrl ⇧ Z", "重做 · Ctrl ⇧ Z")}
              >
                {glyph.redo}
              </button>
            </>
          )}
          {showExport && (
            <>
              <CopyAction format="markdown" value={tableToMarkdown(output)} zh={zh} onCopy={onCopy} />
              <CopyAction format="csv" value={tableToCsv(output)} zh={zh} onCopy={onCopy} />
            </>
          )}
        </div>
      </header>
      <div className="mtb-body">
        <div className="mtb-morph" data-smooth="" style={{ height }}>
          <div
            ref={grid}
            className="mtb-scroll"
            data-keyboard={keyboard || undefined}
            role="grid"
            aria-label={name}
            aria-rowcount={rows.length + 1}
            aria-multiselectable="true"
            aria-readonly={!editable}
            tabIndex={0}
            aria-activedescendant={active ? uid + keyOf(active) : undefined}
            data-dragging={dragging || undefined}
            onKeyDown={navigate}
            onCopy={clipboard}
            onCut={clipboard}
            onPaste={clipboard}
          >
            <table
              role="presentation"
              className="mtb-table"
              style={!editable ? { minWidth: Math.max(320, width * 138 + 40) } : undefined}
            >
              <colgroup>
                <col style={{ width: 40 }} />
                {table.header.map((_, i) => (
                  <col key={i} style={{ width: columns[i]?.width }} />
                ))}
              </colgroup>
              <thead>
                <tr role="row">
                  <th className="mtb-select" role="columnheader">
                    <Check
                      label={t("Select all rows", "全选")}
                      checked={
                        selected.length === 0 ? false : selected.length === rows.length ? true : "mixed"
                      }
                      click={() => select(selected.length === rows.length ? [] : rows.map((r) => r.id))}
                    />
                  </th>
                  {table.header.map((label, i) => {
                    const type = columns[i]?.type ?? "text",
                      dir = sort?.col === i ? sort.dir : undefined;
                    return (
                      <th
                        key={i}
                        role="columnheader"
                        data-type={type}
                        aria-sort={dir === "asc" ? "ascending" : dir ? "descending" : "none"}
                        data-col-active={(i >= left && i <= right) || undefined}
                      >
                        <button
                          type="button"
                          className="mtb-th"
                          onClick={() =>
                            order(dir === "desc" ? undefined : { col: i, dir: dir ? "desc" : "asc" })
                          }
                        >
                          <span className="mtb-col-icon">
                            {columns[i]?.icon ?? glyph[type === "link" || type === "tag" ? type : "text"]}
                          </span>
                          <span className="mtb-th-label" title={label}>
                            {(!editable && cells?.[0]?.[i]) || label}
                          </span>
                          <span aria-hidden className="mtb-sort" data-dir={dir}>
                            {glyph.sort}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={row.id} role="row" data-selected={selected.includes(row.id) || undefined}>
                    <td className="mtb-select" role="gridcell">
                      <Check
                        label={t("Select ", "选择 ") + (row.data[0] || r + 1)}
                        checked={selected.includes(row.id)}
                        click={() =>
                          select(
                            selected.includes(row.id)
                              ? selected.filter((id) => id !== row.id)
                              : [...selected, row.id],
                          )
                        }
                      />
                    </td>
                    {table.header.map((_, c) => {
                      const point: Point = [r, c],
                        inRange = r >= top && r <= bottom && c >= left && c <= right;
                      const current = active?.[0] === r && active[1] === c,
                        open = editing?.[0] === r && editing[1] === c;
                      return (
                        <td
                          key={c}
                          id={uid + keyOf(point)}
                          role="gridcell"
                          data-cell={keyOf(point)}
                          data-type={columns[c]?.type ?? "text"}
                          aria-selected={inRange}
                          data-active={current || undefined}
                          data-in-range={(inRange && !current) || undefined}
                          data-editing={open || undefined}
                          style={{
                            textAlign:
                              table.align?.[c] ?? (columns[c]?.type === "number" ? "right" : undefined),
                          }}
                          onPointerDown={(e) => {
                            if (open || e.button !== 0 || (e.target as Element).closest("a,button")) return;
                            if (editable) e.preventDefault();
                            move(point, e.shiftKey);
                            drag(editable && e.pointerType === "mouse");
                          }}
                          onPointerEnter={() => {
                            if (dragging) move(point, true);
                          }}
                          onDoubleClick={() => {
                            if (!open) {
                              move(point);
                              begin(point);
                            }
                          }}
                        >
                          {open ? editor(row, c) : content(row, c)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="mtb-empty">{t("No rows", "暂无数据")}</p>}
          </div>
        </div>
      </div>
      <footer className="mtb-foot">
        {selected.length ? (
          <div className="mtb-bulk" role="status">
            <span>
              {selected.length}
              {t(" selected", " 行已选")}
            </span>
            {editable && (
              <button
                type="button"
                className="mtb-add mtb-add--danger"
                onClick={() => change(data.filter((x) => !selected.includes(x.id)))}
              >
                {glyph.remove}
                {t("Delete", "删除")}
              </button>
            )}
            <button type="button" className="mtb-add" onClick={() => select([])}>
              {t("Clear", "清除")}
            </button>
          </div>
        ) : editable ? (
          <button type="button" className="mtb-add" onClick={add}>
            {glyph.add}
            {t("Add row", "添加行")}
          </button>
        ) : null}
        <span className="mtb-summary" aria-live="polite">
          {summary}
        </span>
      </footer>
    </section>
  );
}
const glyph = {
  title: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="2" width="16" height="16" rx="4.5" fill="#0060e2"></rect>
      <path d="M6 7.5h8M6 10h8M6 12.5h5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round"></path>
    </svg>
  ),
  undo: (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.5 3.5 2.5 6.5l3 3M2.5 6.5h7a3.5 3.5 0 0 1 0 7H7"></path>
    </svg>
  ),
  redo: (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m10.5 3.5 3 3-3 3M13.5 6.5h-7a3.5 3.5 0 0 0 0 7H9"></path>
    </svg>
  ),
  check: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="m4.5 8.25 2.25 2.25L11.5 5.75"></path>
    </svg>
  ),
  text: (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4h10M3 7h10M3 10h10M3 13h6"></path>
    </svg>
  ),
  sort: (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 3.5v9M5 9.5l3 3 3-3"></path>
    </svg>
  ),
  tag: (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z"></path>
    </svg>
  ),
  link: (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.5 9.5l3-3M7.25 4.75l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M8.75 11.25l-1 1a2.5 2.5 0 0 1-3.5-3.5l1-1"></path>
    </svg>
  ),
  date: (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4.5h10v9H3zM3 7.5h10M6 2.5v3M10 2.5v3"></path>
    </svg>
  ),
  add: (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 3.5v9M3.5 8h9"></path>
    </svg>
  ),
  mixed: (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 8h6"></path>
    </svg>
  ),
  remove: (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"></path>
    </svg>
  ),
  chosen: (
    <svg viewBox="0 0 16 16" className="mtb-option-check" aria-hidden="true">
      <path d="m4 8.25 2.6 2.6L12 5.25"></path>
    </svg>
  ),
};

const css = `.mtb { --mtb-card: #ffffff;
 --mtb-ink: rgba(0, 0, 0, 0.88);
 --mtb-strong: #000000;
 --mtb-text: rgba(0, 0, 0, 0.61);
 --mtb-muted: rgba(0, 0, 0, 0.45);
 --mtb-faint: rgba(0, 0, 0, 0.27);
 --mtb-icon: rgba(0, 0, 0, 0.447);
 --mtb-line: rgba(0, 0, 0, 0.06);
 --mtb-fill: rgba(0, 0, 0, 0.06);
 --mtb-wash: rgba(0, 0, 0, 0.03);
 --mtb-row-hover: rgba(0, 0, 0, 0.015);
 --mtb-accent: rgba(0, 96, 226, 0.765);
 --mtb-selected: rgba(0, 96, 226, 0.05);
 --mtb-active-blur: rgba(0, 96, 226, 0.35);
 --mtb-check-ring: rgba(0, 0, 0, 0.22);
 --mtb-check-ring-hover: rgba(0, 0, 0, 0.4);
 --mtb-check-on: rgba(0, 0, 0, 0.88);
 --mtb-check-mark: #fcfcfc;
 --mtb-underline: rgba(0, 0, 0, 0.16);
 --mtb-danger: #f04438;
 --mtb-danger-wash: color-mix(in srgb, #f04438 8%, transparent);
 --mtb-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --mtb-shadow-pop: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --mtb-focus: rgba(0, 96, 226, 0.7);
 --mtb-ease: cubic-bezier(0.22, 1, 0.36, 1); box-sizing: border-box; width: 100%; min-width: 0px; overflow: hidden; border-radius: 10px; background: var(--mtb-card); box-shadow: var(--mtb-shadow); font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mtb-ink); -webkit-font-smoothing: antialiased; }
.mtb *, .mtb ::before, .mtb ::after { box-sizing: border-box; }
:where(.mtb) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mtb) svg { display: block; flex: 0 0 auto; }
.mtb button:focus-visible, .mtb a:focus-visible { outline: 2px solid var(--mtb-focus); outline-offset: 2px; }
.mtb-head { display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 12px 12px 12px 16px; }
.mtb-title { margin: 0px; overflow: hidden; font-size: 15px; font-weight: 500; line-height: 24px; white-space: nowrap; text-overflow: ellipsis; color: var(--mtb-strong); }
.mtb-title-icon { display: grid; flex: 0 0 auto; }
.mtb-title-icon svg { width: 18px; height: 18px; }
.mtb-tools { display: flex; gap: 2px; margin-left: auto; }
.mtb-tool { display: grid; place-items: center; width: 28px; height: 28px; border-radius: calc(5px + 1px); color: var(--mtb-icon); transition: background-color 140ms, color 140ms, opacity 140ms; }
.mtb-tool:hover:not(:disabled) { background: var(--mtb-wash); color: var(--mtb-ink); }
.mtb-tool:disabled { opacity: 0.4; cursor: default; }
.mtb-scroll { overflow-x: auto; scrollbar-width: thin; outline: none; }
.mtb-scroll[data-dragging] { cursor: cell; user-select: none; }
.mtb-table { width: 100%; min-width: 600px; border-collapse: collapse; table-layout: fixed; font-size: 13px; line-height: 20px; }
.mtb-table th, .mtb-table td { position: relative; height: 40px; padding: 0px 12px; border-top: 0.5px solid var(--mtb-line); text-align: left; vertical-align: middle; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mtb-table th { height: 36px; padding: 0px 6px; font-size: 12px; font-weight: 500; line-height: 16px; color: var(--mtb-text); transition: color 140ms; }
.mtb-table th[data-col-active] { color: var(--mtb-ink); }
.mtb-th { display: flex; align-items: center; gap: 6px; width: 100%; height: 28px; padding: 0px 6px; border-radius: calc(5px + 1px); text-align: left; transition: background-color 140ms, color 140ms; }
.mtb-th:hover { background: var(--mtb-wash); color: var(--mtb-ink); }
.mtb-th:focus-visible { outline-offset: -2px; }
.mtb-th-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mtb-col-icon { display: grid; color: var(--mtb-icon); }
.mtb-sort { display: grid; margin-left: auto; color: var(--mtb-icon); opacity: 0; transition: opacity 140ms ease, transform 220ms var(--mtb-ease); }
.mtb-th:hover .mtb-sort { opacity: 1; }
.mtb-sort[data-dir] { opacity: 1; color: var(--mtb-accent); }
.mtb-sort[data-dir="asc"] { transform: rotate(180deg); }
.mtb-table .mtb-select { padding: 0px; text-align: center; }
.mtb-select .mtb-check { margin: 0px auto; }
.mtb-table tbody tr { transition: background-color 120ms; }
.mtb-table tbody tr:hover { background: var(--mtb-row-hover); }
.mtb-table tbody tr[data-selected] { background: var(--mtb-selected); }
.mtb-table td[data-cell] { cursor: cell; }
.mtb-table td[data-in-range] { background: var(--mtb-selected); }
.mtb-table td[data-active]::after { content: ""; position: absolute; inset: 1px; border-radius: 4px; box-shadow: inset 0 0 0 1.5px var(--mtb-accent); pointer-events: none; }
.mtb-scroll:not(:focus-within) td[data-active]::after { box-shadow: inset 0 0 0 1px var(--mtb-active-blur); }
.mtb-table td[data-editing] { padding: 0px; overflow: visible; background: var(--mtb-card); }
.mtb-input { width: 100%; height: 100%; padding: 0px 12px; border: 0px; outline: none; background: transparent; font: inherit; color: var(--mtb-ink); caret-color: var(--mtb-accent); }
.mtb-table td[data-type="number"] .mtb-input { font-variant-numeric: tabular-nums; }
.mtb-picker-anchor { display: block; }
.mtb-picker-origin { position: fixed; left: 0px; top: 0px; width: 0px; height: 0px; pointer-events: none; }
.mtb-picker { position: fixed; z-index: 50; display: grid; gap: 2px; padding: 4px; border-radius: 10px; background: var(--mtb-card); box-shadow: var(--mtb-shadow-pop); animation: mtb-drop 180ms var(--mtb-ease); }
.mtb-option { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 32px; padding: 0px 6px; border-radius: calc(5px + 1px); text-align: left; }
.mtb-option:hover, .mtb-option:focus-visible { background: var(--mtb-fill); outline: none; }
.mtb-option-check { width: 16px; height: 16px; fill: none; stroke: var(--mtb-accent); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; opacity: 0; }
.mtb-option[aria-selected="true"] .mtb-option-check { opacity: 1; }
.mtb-name { display: flex; align-items: center; gap: 8px; min-width: 0px; }
.mtb-name-text { overflow: hidden; text-overflow: ellipsis; font-weight: 500; color: var(--mtb-ink); }
.mtb-name-text[data-empty] { font-weight: 400; color: var(--mtb-faint); }
.mtb-logo { display: grid; place-items: center; flex: 0 0 auto; width: 16px; height: 16px; }
.mtb-logo svg { width: 100%; height: 100%; }
.mtb-logo--empty { border-radius: 4px; background: var(--mtb-fill); }
.mtb-check { display: grid; place-items: center; flex: 0 0 auto; width: 14px; height: 14px; border-radius: 4px; background: var(--mtb-card); box-shadow: inset 0 0 0 0.5px var(--mtb-check-ring), 0 1px 1px 0 rgba(0, 0, 0, 0.04); transition: background-color 140ms, box-shadow 140ms; }
.mtb-check:hover { box-shadow: inset 0 0 0 0.5px var(--mtb-check-ring-hover), 0 1px 1px 0 rgba(0, 0, 0, 0.04); }
.mtb-check:focus-visible { outline-offset: 2px; }
.mtb-check svg { width: 12px; height: 12px; fill: none; stroke: var(--mtb-check-mark); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; opacity: 0; transform: scale(0.6); transition: opacity 140ms, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1); }
.mtb-check[aria-checked="true"], .mtb-check[aria-checked="mixed"] { background: var(--mtb-check-on); box-shadow: none; }
.mtb-check[aria-checked="true"] svg, .mtb-check[aria-checked="mixed"] svg { opacity: 1; transform: none; }
@media (pointer: coarse) {
  .mtb-check { position: relative; width: 18px; height: 18px; border-radius: 5px; }
  .mtb-check svg { width: 14px; height: 14px; }
  .mtb-check::before { content: ""; position: absolute; inset: -9px; }
}
.mtb-tag { display: inline-block; max-width: 100%; height: 20px; padding: 0px 6px; border-radius: 5px; overflow: hidden; font-size: 12px; font-weight: 500; line-height: 20px; white-space: nowrap; text-overflow: ellipsis; vertical-align: middle; }
.mtb-tag[data-tone="blue"] { background: rgba(0, 96, 226, 0.08); color: #0190fe; }
.mtb-tag[data-tone="violet"] { background: color-mix(in srgb, #a651f0 9%, transparent); color: rgb(138, 53, 214); }
.mtb-tag[data-tone="pink"] { background: color-mix(in srgb, #ee3e9e 8%, transparent); color: rgb(194, 31, 120); }
.mtb-tag[data-tone="green"] { background: color-mix(in srgb, #5fc88a 9%, transparent); color: #1e8a4f; }
.mtb-tag[data-tone="amber"] { background: color-mix(in srgb, #e8b000 12%, transparent); color: rgb(143, 108, 0); }
.mtb-tag[data-tone="gray"] { background: rgba(0, 0, 0, 0.05); color: var(--mtb-text); }
.mtb-link { color: var(--mtb-text); text-decoration-line: underline; text-decoration-style: initial; text-decoration-color: var(--mtb-underline); text-decoration-thickness: 1px; text-underline-offset: 3px; transition: text-decoration-color 140ms, color 140ms; }
.mtb-link:hover { color: var(--mtb-ink); text-decoration-color: currentcolor; }
.mtb-text { color: var(--mtb-text); font-variant-numeric: tabular-nums; }
.mtb-empty { margin: 0px; padding: 24px; border-top: 0.5px solid var(--mtb-line); text-align: center; color: var(--mtb-muted); }
.mtb-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; padding: 8px 16px 8px 8px; border-top: 0.5px solid var(--mtb-line); }
.mtb-bulk { display: flex; align-items: center; gap: 2px; min-width: 0px; padding-left: 8px; }
.mtb-bulk > span { margin-right: 8px; font-weight: 500; white-space: nowrap; color: var(--mtb-ink); }
.mtb-add { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0px 10px 0px 8px; border-radius: calc(5px + 1px); font-weight: 500; white-space: nowrap; color: var(--mtb-text); transition: background-color 140ms, color 140ms; }
.mtb-add svg { color: var(--mtb-icon); transition: color 140ms; }
.mtb-add:not(:has(svg)) { padding: 0px 10px; }
.mtb-add:hover { background: var(--mtb-wash); color: var(--mtb-ink); }
.mtb-add:hover svg { color: var(--mtb-ink); }
.mtb-add--danger, .mtb-add--danger svg, .mtb-add--danger:hover svg { color: var(--mtb-danger); }
.mtb-add--danger:hover { background: var(--mtb-danger-wash); color: var(--mtb-danger); }
.mtb-summary { min-width: 0px; overflow: hidden; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; white-space: nowrap; text-overflow: ellipsis; color: var(--mtb-muted); }
@keyframes mtb-drop {
  0% { opacity: 0; transform: translateY(-4px) scale(0.98); }
}
.mtb-morph { overflow: hidden; }
.mtb-morph[data-smooth] { transition: height 380ms var(--mtb-ease); }
@media (max-width: 480px) {
  .mtb-head { padding-left: 14px; }
  .mtb-foot { padding-right: 14px; }
}
@media (hover: none) and (pointer: coarse) {
  .mtb-tool { width: 36px; height: 36px; }
  .mtb-add { height: 36px; }
  .mtb-table td { height: 44px; }
  .mtb-option { height: 40px; }
  .mtb-check { position: relative; }
  .mtb-check::after { content: ""; position: absolute; inset: -12px; }
}
@media (prefers-reduced-motion: reduce) {
  .mtb *, .mtb ::before, .mtb ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
.mtb input:not([type="checkbox"]):not([type="radio"]):focus-visible, .mtb textarea:focus-visible, .mtb [contenteditable]:focus-visible { outline: none; }
:where(.dark, [data-theme="dark"]) .mtb { --mtb-card: #1c1c1e;
 --mtb-ink: rgba(255, 255, 255, 0.9);
 --mtb-strong: #ffffff;
 --mtb-text: rgba(255, 255, 255, 0.62);
 --mtb-muted: rgba(255, 255, 255, 0.46);
 --mtb-faint: rgba(255, 255, 255, 0.3);
 --mtb-icon: rgba(255, 255, 255, 0.5);
 --mtb-line: rgba(255, 255, 255, 0.08);
 --mtb-fill: rgba(255, 255, 255, 0.08);
 --mtb-wash: rgba(255, 255, 255, 0.05);
 --mtb-row-hover: rgba(255, 255, 255, 0.025);
 --mtb-accent: #4fb0fe;
 --mtb-selected: rgba(77, 141, 255, 0.14);
 --mtb-active-blur: rgba(77, 141, 255, 0.5);
 --mtb-check-ring: rgba(255, 255, 255, 0.28);
 --mtb-check-ring-hover: rgba(255, 255, 255, 0.45);
 --mtb-check-on: rgba(255, 255, 255, 0.9);
 --mtb-check-mark: #1c1c1e;
 --mtb-underline: rgba(255, 255, 255, 0.22);
 --mtb-danger: #ff6b5f;
 --mtb-danger-wash: color-mix(in srgb, #ff6b5f 14%, transparent);
 --mtb-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
 --mtb-shadow-pop: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 28px -10px rgba(0, 0, 0, 0.6);
 --mtb-focus: rgba(77, 141, 255, 0.8); }
:where(.dark, [data-theme="dark"]) .mtb-check { box-shadow: inset 0 0 0 0.5px var(--mtb-check-ring); }
:where(.dark, [data-theme="dark"]) .mtb-check[aria-checked="true"], :where(.dark, [data-theme="dark"]) .mtb-check[aria-checked="mixed"] { box-shadow: none; }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="blue"] { background: rgba(77, 141, 255, 0.16); color: rgb(139, 203, 254); }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="violet"] { background: color-mix(in srgb, #b98af0 18%, transparent); color: #b98af0; }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="pink"] { background: color-mix(in srgb, #f06db5 16%, transparent); color: #f06db5; }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="green"] { background: color-mix(in srgb, #7dcf9f 15%, transparent); color: #7dcf9f; }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="amber"] { background: color-mix(in srgb, #e6c24d 15%, transparent); color: #e6c24d; }
:where(.dark, [data-theme="dark"]) .mtb-tag[data-tone="gray"] { background: rgba(255, 255, 255, 0.08); color: var(--mtb-text); }:where(.dark,[data-theme=dark]) .mtb-mono{fill:rgb(237,237,237)}
.mtb-tools {--mmc-ink:var(--mtb-ink);--mmc-icon:var(--mtb-text);--mmc-wash:var(--mtb-wash);--mmc-focus:var(--mtb-focus);--mmc-ease:var(--mtb-ease)}
.mtb .mmc-copy{width:auto;padding:2px 7px 2px 26px;font-size:12px}
.mtb .mmc-copy svg{left:6px}
.mtb[data-readable] td{white-space:normal;overflow-wrap:anywhere;padding-block:9px}
.mtb[data-readable] .mtb-head{flex-wrap:wrap}
.mtb:not([data-agent-tones=reference] *){--mtb-muted:var(--mtb-text)}
.mtb-scroll[data-keyboard]:focus{border-radius:6px}
`;
