import { useState, useId, useLayoutEffect, useRef, useEffect, type KeyboardEvent } from "react";
import { ComponentStyles } from "./shared";
import type { CommandItem, CommandMenuProps } from "./CommandMenu.js";

function highlight(text: string, q: string) {
  if (!q) return text;
  const start = text.toLowerCase().indexOf(q.toLowerCase());
  if (start === -1) return text;
  const end = start + q.length;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function CommandPanel({
  commands = samples,
  onRun,
  open = true,
  onOpenChange,
  labels,
  autoFocus,
  onClose,
}: CommandMenuProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null),
    pill = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(""),
    [index, select] = useState(0),
    [lit, light] = useState(true);
  const [ran, setRan] = useState(""),
    [done, setDone] = useState("");
  const timers = useRef<number[]>([]);
  const [mod, setMod] = useState("Ctrl");
  const q = value.trim();
  const groups = new Map<string, { item: CommandItem; key: string; icon: number }[]>();
  const sections = [...new Set(commands.map((x) => x.group))];
  const ask: CommandItem = {
    id: "ask",
    group: "Assistant",
    label: "Ask assistant about “" + q + "”",
    logo: true,
  };
  if (q) groups.set("", [{ item: ask, key: "ask", icon: 3 }]);
  const counts = new Map<string, number>();
  commands.forEach((item, i) => {
    const { group } = item,
      n = counts.get(group) ?? 0;
    counts.set(group, n + 1);
    if (
      q &&
      ![item.label, item.hint, ...(item.keywords ?? [])].some((t) =>
        t?.toLowerCase().includes(q.toLowerCase()),
      )
    )
      return;
    if (!groups.has(group)) groups.set(group, []);
    groups
      .get(group)!
      .push({ item, key: sections.indexOf(group) + "-" + n, icon: commands === samples ? i + 2 : 9 });
  });
  const rows = Array.from(groups.values()).flat();
  const current = rows[index] ?? rows[0];
  const key = current?.key;
  const suggestions = groups.get("Suggestions") ?? [];
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setMod("⌘");
    return () => timers.current.forEach((t) => clearTimeout(t));
  }, []);
  useEffect(() => {
    function focus(e: globalThis.KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !e.defaultPrevented && !e.isComposing) {
        e.preventDefault();
        if (!open) onOpenChange?.(true);
        else input.current?.focus();
      }
    }
    document.addEventListener("keydown", focus);
    return () => document.removeEventListener("keydown", focus);
  }, [open, onOpenChange]);
  useLayoutEffect(() => {
    const box = list.current,
      bar = pill.current;
    if (!box || !bar) return;
    const inner = box.lastElementChild as HTMLElement;
    function measure() {
      const height = Math.min(360, inner.offsetHeight + 4);
      box!.style.height = height + "px";
      const node = box!.querySelector<HTMLElement>("[aria-selected=true]");
      if (!node) return;
      const top = node.offsetTop,
        h = node.offsetHeight;
      bar!.style.transform = "translateY(" + top + "px)";
      bar!.style.height = h + "px";
      if (top < box!.scrollTop) box!.scrollTop = top - 8;
      else if (top + h > box!.scrollTop + height) box!.scrollTop = top + h - height + 8;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [key, open, q, commands]);
  function run(row: typeof current) {
    if (!row || row.item.disabled) return;
    select(rows.indexOf(row));
    light(true);
    timers.current.forEach((t) => clearTimeout(t));
    setRan(row.key);
    setDone(row.key === "ask" ? "Asked the assistant about “" + q + "”" : row.item.label);
    timers.current = [
      window.setTimeout(() => {
        setRan("");
        setDone("");
      }, 1800),
    ];
    onRun?.(row.item.id, row.key === "ask" ? q : undefined);
  }
  function search(v: string) {
    setValue(v);
    select(0);
    if (list.current) list.current.scrollTop = 0;
  }
  function handle(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    const step = e.key === "ArrowUp" || e.shiftKey ? -1 : 1;
    if (e.key === "Escape") {
      if (value) search("");
      else {
        onClose?.();
        onOpenChange?.(false);
      }
    } else if (e.key === "Enter") run(current);
    else if ((e.ctrlKey || e.metaKey) && /^[1-5]$/.test(e.key)) run(suggestions[Number(e.key) - 1]);
    else if (e.key === "Tab" && groups.size > 1) {
      const first = Array.from(groups.values(), (group) => group[0]);
      const pos = first.findIndex((x) => x.item.group === current.item.group);
      select(rows.indexOf(first[(pos + step + first.length) % first.length]));
      light(true);
    } else if (["ArrowUp", "ArrowDown"].includes(e.key) && rows.length) {
      let i = index;
      for (let n = 0; n < rows.length; n++) {
        i = (i + step + rows.length) % rows.length;
        if (!rows[i].item.disabled) break;
      }
      select(i);
      light(true);
    } else return;
    e.preventDefault();
  }
  if (!open) return null;
  return (
    <>
      <ComponentStyles name="CommandPanel" css={css} />
      <div className="mcmd">
        <div className="mcmd__card">
          <label className="mcmd__search">
            <Glyph index={0} />
            <input
              ref={input}
              autoFocus={autoFocus}
              aria-expanded="true"
              aria-label={labels?.searchAria ?? "Command"}
              dir="auto"
              placeholder={labels?.inputPlaceholder ?? "Type a command or search…"}
              role="combobox"
              aria-controls={id}
              aria-activedescendant={key ? id + key : undefined}
              value={value}
              onChange={(e) => search(e.target.value)}
              onKeyDown={handle}
            />
            <kbd aria-hidden className="mcmd__enter">
              <Glyph index={1} />
            </kbd>
          </label>
          <div
            ref={list}
            id={id}
            aria-label={labels?.listAria ?? "Commands"}
            role="listbox"
            className="mcmd__list"
            onPointerLeave={() => light(false)}
          >
            <span ref={pill} className="mcmd__pill" aria-hidden data-lit={(lit && !!key) || undefined} />
            <div className="mcmd__inner">
              {Array.from(groups, ([name, group]) => (
                <div key={name} aria-label={name || "Assistant"} role="group" className="mcmd__group">
                  {name && (
                    <span className="mcmd__label" dir="auto">
                      {name}
                    </span>
                  )}
                  {group.map((row, i) => {
                    const { item, key: k, icon } = row;
                    const keys =
                      group === suggestions && i < 5 ? [mod, String(i + 1)] : item.shortcut?.split(" ");
                    return (
                      <button
                        key={k}
                        type="button"
                        data-key={k}
                        data-ran={ran === k || undefined}
                        id={id + k}
                        tabIndex={-1}
                        className="mcmd__item"
                        role="option"
                        aria-selected={k === key}
                        disabled={item.disabled}
                        onPointerMove={() => {
                          select(rows.indexOf(row));
                          light(true);
                        }}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => run(row)}
                      >
                        <span className={item.logo ? "mcmd__logo" : "mcmd__icon"} data-letter={item.label[0]}>
                          {item.icon ?? <Glyph index={icon} />}
                        </span>
                        <span className="mcmd__text">
                          <span className="mcmd__name" dir="auto" title={item.label}>
                            {highlight(item.label, q)}
                          </span>
                          {item.hint && (
                            <span className="mcmd__hint" dir="auto" title={item.hint}>
                              {highlight(item.hint, q)}
                            </span>
                          )}
                        </span>
                        {keys && (
                          <span className="mcmd__keys" aria-hidden>
                            {keys.map((k, j) => (
                              <kbd key={j}>{k}</kbd>
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <footer aria-live="polite" className="mcmd__foot">
            {done ? (
              <span className="mcmd__done" key={done}>
                <Glyph index={18} />
                <span className="mcmd__done-text">{done}</span>
              </span>
            ) : (
              <span className="mcmd__tip">
                <kbd>Tab</kbd> to jump between sections
              </span>
            )}
            <span className="mcmd__foot-right">
              <span className="mcmd__keys">
                <kbd>{mod}</kbd>
                <kbd>K</kbd>
              </span>
              to open
            </span>
          </footer>
        </div>
      </div>
    </>
  );
}

export interface ComposerSkill {
  name: string;
  description: string;
  disabled?: boolean;
}
export interface ComposerFile {
  path: string;
  kind?: "dir" | "file";
}
export interface ComposerCommandsProps {
  value: string;
  onChange: (text: string) => void;
  onPlan?: (draft: string) => void;
  canCompact?: boolean;
  disabled?: boolean;
  locale?: "en" | "zh";
  skills?: readonly ComposerSkill[];
  loadSkills?: (signal: AbortSignal) => Promise<readonly ComposerSkill[]>;
  searchFiles?: (query: string, signal: AbortSignal) => Promise<readonly ComposerFile[]>;
  placeholder?: string;
}
function triggerAt(value: string, cursor: number) {
  const before = value.slice(0, cursor);
  const file = /(?:^|\s)@([^\s@]*)$/.exec(before);
  const match = file ?? /(?:^|\s)\/([^\s/]*)$/.exec(before);
  if (!match) return;
  return { file: !!file, query: match[1], start: cursor - match[1].length - 1 };
}
type Entry = { title: string; description: string; insert: string; icon: number; disabled?: boolean };
/** Controlled draft with local slash commands and cancellable workspace suggestions. */
export function ComposerCommands({
  value,
  onChange,
  onPlan,
  canCompact = true,
  disabled,
  locale,
  skills = [],
  loadSkills,
  searchFiles,
  placeholder,
}: ComposerCommandsProps) {
  const id = useId(),
    field = useRef<HTMLTextAreaElement>(null);
  const zh = locale === "zh";
  const [cursor, move] = useState(-1),
    [index, select] = useState(0),
    [ime, composing] = useState(false);
  const [version, reload] = useState(0);
  const [remote, update] = useState<{ key: string; entries: Entry[]; error?: boolean }>();
  const trigger = cursor < 0 || disabled || ime ? undefined : triggerAt(value, cursor);
  const key = trigger?.file ? "@" + trigger.query : trigger ? "/" : "";
  const query = trigger?.query.toLowerCase() ?? "";
  const skillEntry = (s: ComposerSkill): Entry => ({
    title: "/" + s.name,
    description: s.description,
    disabled: s.disabled,
    insert: "/" + s.name,
    icon: 3,
  });
  const lookup = key === "/" ? !!loadSkills : key.startsWith("@") && !!searchFiles;
  useEffect(() => {
    if (!lookup) return;
    const c = new AbortController();
    const { signal } = c;
    update(undefined);
    const timer = window.setTimeout(
      async () => {
        try {
          const entries =
            key === "/"
              ? (await loadSkills!(signal)).map(skillEntry)
              : (await searchFiles!(key.slice(1), signal)).slice(0, 20).map((f) => ({
                  title: f.path,
                  description: f.kind === "dir" ? (zh ? "目录" : "Directory") : zh ? "文件" : "File",
                  insert: "@" + f.path,
                  icon: f.kind === "dir" ? 14 : 9,
                }));
          if (!signal.aborted) update({ key, entries });
        } catch {
          if (!signal.aborted) update({ key, entries: [], error: true });
        }
      },
      key === "/" ? 0 : 120,
    );
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [key, lookup, loadSkills, searchFiles, version, zh]);
  const result = lookup && key === remote?.key ? remote : undefined;
  const entries: Entry[] = trigger?.file
    ? (result?.entries ?? [])
    : [
        ...(onPlan
          ? [
              {
                title: "/plan",
                description: zh ? "切换任务拆解" : "Switch to planning",
                icon: 13,
                insert: "",
              },
            ]
          : []),
        ...(canCompact
          ? [
              {
                title: "/compact",
                description: zh ? "压缩会话上下文" : "Compact conversation",
                icon: 12,
                insert: "/compact",
              },
            ]
          : []),
        ...skills.map(skillEntry),
        ...(result?.entries ?? []),
      ].filter((x) => [x.title, x.description].some((t) => t.toLowerCase().includes(query)));
  const active = entries[index] && !entries[index].disabled ? index : entries.findIndex((x) => !x.disabled);
  const open = !!trigger;
  useLayoutEffect(() => {
    if (open && active >= 0) {
      const row = document.getElementById(id + "-" + active);
      if (row && row.parentElement) {
        const box = row.parentElement;
        if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
        else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
          box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
      }
    }
  }, [active, open, entries.length, id]);
  // Caret position where Escape closed the list, until the user types or moves away from it.
  const dismissed = useRef<number | undefined>(undefined);
  const restore = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (restore.current !== undefined) {
      field.current?.focus();
      field.current?.setSelectionRange(restore.current, restore.current);
      restore.current = undefined;
    }
  });
  function pick(entry: Entry) {
    if (!trigger || entry.disabled || disabled) return;
    const insert = entry.insert ? entry.insert + " " : "";
    const text = value.slice(0, trigger.start) + insert + value.slice(cursor);
    restore.current = trigger.start + insert.length;
    move(-1);
    select(0);
    onChange(text);
    if (!insert) onPlan?.(text);
  }
  function keydown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (!open || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape") {
      dismissed.current = caret(e.currentTarget);
      move(-1);
    } else if ((e.key === "Tab" || e.key === "Enter") && active >= 0 && !e.shiftKey) pick(entries[active]);
    else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && active >= 0) {
      const step = e.key === "ArrowUp" ? -1 : 1;
      let next = active;
      do {
        next = (next + step + entries.length) % entries.length;
      } while (entries[next].disabled);
      select(next);
    } else return;
    e.stopPropagation();
    e.preventDefault();
  }
  function caret(el: HTMLTextAreaElement) {
    return el.selectionStart === el.selectionEnd ? el.selectionStart : -1;
  }
  function sync(el: HTMLTextAreaElement) {
    if (document.activeElement !== el) return;
    const pos = caret(el);
    // Browsers deliver select late, so one from before Escape can arrive after it.
    if (pos === dismissed.current) return;
    dismissed.current = undefined;
    if (pos !== cursor) {
      move(pos);
      select(0);
    }
  }
  // React's synthetic onSelect can miss programmatic setSelectionRange calls.
  useLayoutEffect(() => {
    const el = field.current!;
    const changed = () => sync(el);
    el.addEventListener("select", changed);
    return () => el.removeEventListener("select", changed);
  });
  return (
    <>
      <ComponentStyles name="CommandPanel" css={css} />
      <div
        className="mcmd mcmd-draft"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) move(-1);
        }}
      >
        <div className="mcmd__card">
          <textarea
            ref={field}
            rows={3}
            aria-label={zh ? "消息草稿" : "Draft message"}
            aria-autocomplete="list"
            aria-controls={open ? id : undefined}
            aria-activedescendant={open && active >= 0 ? id + "-" + active : undefined}
            placeholder={
              placeholder ?? (zh ? "输入 / 选择命令，@ 引用文件" : "Type / for commands or @ for files")
            }
            value={value}
            disabled={disabled}
            onCompositionStart={() => composing(true)}
            onCompositionEnd={(e) => {
              composing(false);
              sync(e.currentTarget);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              dismissed.current = undefined;
              sync(e.currentTarget);
              select(0);
            }}
            onSelect={(e) => sync(e.currentTarget)}
            onClick={(e) => sync(e.currentTarget)}
            onFocus={(e) => sync(e.currentTarget)}
            onKeyDown={keydown}
          />
          {open && (
            <>
              <div
                className="mcmd__list"
                role="listbox"
                id={id}
                aria-label={trigger.file ? (zh ? "工作区" : "Workspace") : zh ? "命令" : "Commands"}
              >
                {entries.map((item, i) => (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="mcmd__item"
                    id={id + "-" + i}
                    key={item.title + i}
                    role="option"
                    aria-selected={i === active}
                    disabled={item.disabled}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(item)}
                    onPointerMove={() => {
                      if (!item.disabled) select(i);
                    }}
                  >
                    <span className={item.icon === 3 ? "mcmd__logo" : "mcmd__icon"}>
                      <Glyph index={item.icon} />
                    </span>
                    <span className="mcmd__text">
                      <span className="mcmd__name" title={item.title}>
                        {highlight(item.title, query)}
                      </span>
                      <span className="mcmd__hint">{item.description}</span>
                    </span>
                  </button>
                ))}
              </div>
              {(result?.error || !entries.length || (lookup && !result)) && (
                <footer className="mcmd__foot" role="status">
                  {result?.error ? (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        field.current?.focus();
                        reload((v) => v + 1);
                      }}
                    >
                      {zh ? "加载失败，重试" : "Failed to load. Retry"}
                    </button>
                  ) : lookup && !result ? (
                    zh ? (
                      "加载中…"
                    ) : (
                      "Loading…"
                    )
                  ) : zh ? (
                    "没有匹配项"
                  ) : (
                    "No matches"
                  )}
                </footer>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
const samples: CommandItem[] = [
  { id: "write-an-email", label: "Write an email", group: "Suggestions", hint: "Gmail", logo: true },
  {
    id: "ask-assistant",
    label: "Ask assistant",
    group: "Suggestions",
    hint: "Summaries, drafts, answers",
    logo: true,
  },
  { id: "create-a-task", label: "Create a task", group: "Suggestions", hint: "ClickUp", logo: true },
  {
    id: "add-contact-to-crm",
    label: "Add contact to CRM",
    group: "Suggestions",
    hint: "HubSpot",
    logo: true,
  },
  {
    id: "schedule-a-meeting",
    label: "Schedule a meeting",
    group: "Suggestions",
    hint: "Google Calendar",
    logo: true,
  },
  {
    id: "post-an-update",
    label: "Post an update",
    group: "Share",
    hint: "#team-updates",
    logo: true,
    keywords: ["slack", "message"],
  },
  { id: "save-as-page", label: "Save as page", group: "Share", hint: "Notion · Meeting notes", logo: true },
  { id: "new-document", label: "New document", group: "General", shortcut: "N" },
  { id: "invite-teammates", label: "Invite teammates", group: "General", shortcut: "I" },
  { id: "upload-files", label: "Upload files", group: "General", shortcut: "U" },
  {
    id: "switch-to-dark-mode",
    label: "Switch to dark mode",
    group: "General",
    shortcut: "⇧ D",
    keywords: ["light", "theme", "toggle"],
  },
  { id: "home", label: "Home", group: "Go to", shortcut: "G H" },
  { id: "inbox", label: "Inbox", group: "Go to", shortcut: "G I" },
  { id: "reports", label: "Reports", group: "Go to", shortcut: "G R" },
  { id: "settings", label: "Settings", group: "Go to", shortcut: "G S" },
  { id: "help-feedback", label: "Help & feedback", group: "Go to", shortcut: "?" },
];
function Glyph({ index }: { index: number }) {
  const uid = useId();
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7.25" cy="7.25" r="4.75"></circle>
          <path d="m13.5 13.5-2.9-2.9"></path>
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 16 16">
          <path d="M12.5 4v3a2 2 0 0 1-2 2h-7M6 6.5 3.5 9 6 11.5"></path>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 56.4108 44.8722" fill="none" aria-hidden="true">
          <path
            d="M44.2255 5.76727H56.4051V41.0239C56.4051 43.148 54.683 44.8701 52.5589 44.8701H46.1486C45.8961 44.8701 45.646 44.8204 45.4127 44.7237C45.1794 44.6271 44.9674 44.4854 44.7888 44.3069C44.6102 44.1283 44.4686 43.9163 44.3719 43.683C44.2753 43.4497 44.2255 43.1996 44.2255 42.947V5.76727Z"
            fill={`url(#${uid}-0)`}
          ></path>
          <path
            d="M12.1796 5.76727H0V41.0239C0 43.148 1.72213 44.8701 3.84618 44.8701H10.2565C10.509 44.8701 10.7591 44.8204 10.9924 44.7237C11.2257 44.6271 11.4377 44.4854 11.6163 44.3069C11.7949 44.1283 11.9365 43.9163 12.0332 43.683C12.1298 43.4497 12.1796 43.1996 12.1796 42.947V5.76727Z"
            fill="#FC413D"
          ></path>
          <path
            d="M10.0085 1.42778C7.43377 -0.736342 3.5924 -0.403647 1.42828 2.17105C-0.735843 4.74543 -0.403148 8.58681 2.17155 10.7512L26.5557 31.2479C27.0178 31.6362 27.602 31.8492 28.2056 31.8492C28.8091 31.8492 29.3934 31.6362 29.8554 31.2479L54.2396 10.7509C56.814 8.58681 57.1467 4.74543 54.9825 2.17073C52.8184 -0.403648 48.977 -0.736342 46.4027 1.42778L28.2054 16.724L10.0085 1.42778Z"
            fill={`url(#${uid}-1)`}
          ></path>
          <defs>
            <linearGradient
              id={`${uid}-0`}
              x1="50.3153"
              y1="5.76727"
              x2="50.3153"
              y2="44.8701"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#60D673"></stop>
              <stop offset="0.17" stopColor="#42C868"></stop>
              <stop offset="0.39" stopColor="#0EBC5F"></stop>
              <stop offset="0.62" stopColor="#00A9BB"></stop>
              <stop offset="0.86" stopColor="#3C90FF"></stop>
              <stop offset="1" stopColor="#3186FF"></stop>
            </linearGradient>
            <linearGradient
              id={`${uid}-1`}
              x1="6.04194e-05"
              y1="6.45153"
              x2="56.4107"
              y2="6.45153"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0.08" stopColor="#FF63A0"></stop>
              <stop offset="0.3" stopColor="#FC413D"></stop>
              <stop offset="0.5" stopColor="#FC413D"></stop>
              <stop offset="0.65" stopColor="#FC413D"></stop>
              <stop offset="0.72" stopColor="#FC5C30"></stop>
              <stop offset="0.86" stopColor="#FEB10C"></stop>
              <stop offset="0.91" stopColor="#FEC700"></stop>
              <stop offset="0.96" stopColor="#FFDB0F"></stop>
            </linearGradient>
          </defs>
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-0`} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#7C5CFF"></stop>
              <stop offset="1" stopColor="#2F9BFF"></stop>
            </linearGradient>
          </defs>
          <path
            fill={`url(#${uid}-0)`}
            d="M12 2.5c.6 3.9 2.1 6.4 4.4 7.6 1.1.6 2.4.9 4.1 1.1v1.6c-4.6.6-7.3 3-8.5 8.7h-1.6c-.6-3.9-2.1-6.4-4.4-7.6-1.1-.6-2.4-.9-4.1-1.1v-1.6c4.6-.6 7.3-3 8.5-8.7z"
          ></path>
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 49.7096 59.6884" fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0 45.9002L9.1618 38.8247C14.0602 45.1745 19.2307 48.1679 24.9455 48.1679C30.6603 48.1679 35.7401 45.2652 40.3663 38.9154L49.7096 45.8094C42.997 54.8805 34.6516 59.6882 24.9455 59.6882C15.3301 59.6882 6.89403 54.8805 0 45.9002Z"
            fill={`url(#${uid}-0)`}
          ></path>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M24.9535 15.3301L8.62558 29.3903L1.09657 20.5914L25.0442 0L48.8105 20.5914L41.1908 29.2996L24.9535 15.3301Z"
            fill={`url(#${uid}-1)`}
          ></path>
          <defs>
            <linearGradient
              id={`${uid}-0`}
              x1="0"
              y1="49.2666"
              x2="49.75"
              y2="49.2666"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#8930FD"></stop>
              <stop offset="1" stopColor="#49CCF9"></stop>
            </linearGradient>
            <linearGradient
              id={`${uid}-1`}
              x1="1.09231"
              y1="14.6901"
              x2="48.7603"
              y2="14.6901"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FF02F0"></stop>
              <stop offset="1" stopColor="#FFC800"></stop>
            </linearGradient>
          </defs>
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 24 24" fill="#FF7A59" aria-hidden="true">
          <path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"></path>
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 24 24" fill="#4285F4" aria-hidden="true">
          <path d="M18.316 5.684H24v12.632h-5.684V5.684zM5.684 24h12.632v-5.684H5.684V24zM18.316 5.684V0H1.895A1.894 1.894 0 0 0 0 1.895v16.421h5.684V5.684h12.632zm-7.207 6.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05 2.05 0 0 0-.832-.714 2.703 2.703 0 0 0-1.197-.257c-.6 0-1.094.156-1.481.467-.386.311-.65.671-.793 1.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33 0 .602.088.816.264a.86.86 0 0 1 .322.703c0 .33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407 0 .748.109 1.02.327.272.218.407.499.407.843 0 .336-.129.614-.387.832s-.565.327-.924.327c-.351 0-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505 1.082.977 1.401.472.319.984.478 1.538.477a2.84 2.84 0 0 0 1.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149 0-.429-.115-.797-.344-1.105a2.067 2.067 0 0 0-.881-.689zm2.093-1.931l.602.913L15 10.045v5.744h1.187V8.446h-.827l-2.158 1.557zM22.105 0h-3.289v5.184H24V1.895A1.894 1.894 0 0 0 22.105 0zm-3.289 23.5l4.684-4.684h-4.684V23.5zM0 22.105C0 23.152.848 24 1.895 24h3.289v-5.184H0v3.289z"></path>
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 49.883 49.877" fill="none" aria-hidden="true">
          <g transform="translate(0 0)">
            <path
              d="M18.3549 10.4784C15.4713 10.4784 13.1157 8.12279 13.1157 5.2392C13.1157 2.35561 15.4713 0 18.3549 0C21.2385 0 23.5941 2.35561 23.5941 5.2392V10.4784H18.3549Z"
              fill="#36C5F0"
            ></path>
            <path
              d="M18.3575 13.12C21.2411 13.12 23.5967 15.4756 23.5967 18.3592C23.5967 21.2428 21.2411 23.5984 18.3575 23.5984H5.2392C2.35561 23.5984 0 21.2428 0 18.3592C0 15.4756 2.35561 13.12 5.2392 13.12H18.3575Z"
              fill="#36C5F0"
            ></path>
          </g>
          <g transform="translate(26.28 0)">
            <path
              d="M13.1244 18.3592C13.1244 15.4756 15.48 13.12 18.3636 13.12C21.2472 13.12 23.6028 15.4756 23.6028 18.3592C23.6028 21.2428 21.2472 23.5984 18.3636 23.5984H13.1244V18.3592Z"
              fill="#2EB67D"
            ></path>
            <path
              d="M10.4785 18.3575C10.4785 21.2411 8.12286 23.5967 5.23927 23.5967C2.35568 23.5967 7.4362e-05 21.2411 7.4362e-05 18.3575V5.2392C7.4362e-05 2.35561 2.35568 0 5.23927 0C8.12286 0 10.4785 2.35561 10.4785 5.2392V18.3575Z"
              fill="#2EB67D"
            ></path>
          </g>
          <g transform="translate(0 26.28)">
            <path
              d="M10.4784 5.2392C10.4784 8.12279 8.12279 10.4784 5.2392 10.4784C2.35561 10.4784 0 8.12279 0 5.2392C0 2.35561 2.35561 0 5.2392 0H10.4784V5.2392Z"
              fill="#E01E5A"
            ></path>
            <path
              d="M13.1157 5.2392C13.1157 2.35561 15.4713 0 18.3549 0C21.2385 0 23.5941 2.35561 23.5941 5.2392V18.3575C23.5941 21.2411 21.2385 23.5967 18.3549 23.5967C15.4713 23.5967 13.1157 21.2411 13.1157 18.3575V5.2392Z"
              fill="#E01E5A"
            ></path>
          </g>
          <g transform="translate(26.28 26.28)">
            <path
              d="M5.23927 13.1157C8.12286 13.1157 10.4785 15.4713 10.4785 18.3549C10.4785 21.2385 8.12286 23.5941 5.23927 23.5941C2.35568 23.5941 7.4362e-05 21.2385 7.4362e-05 18.3549V13.1157H5.23927Z"
              fill="#ECB22E"
            ></path>
            <path
              d="M5.23927 10.4784C2.35568 10.4784 7.4362e-05 8.12279 7.4362e-05 5.2392C7.4362e-05 2.35561 2.35568 0 5.23927 0H18.3576C21.2412 0 23.5968 2.35561 23.5968 5.2392C23.5968 8.12279 21.2412 10.4784 18.3576 10.4784H5.23927Z"
              fill="#ECB22E"
            ></path>
          </g>
        </svg>
      );
    case 8:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z"></path>
        </svg>
      );
    case 9:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4"></path>
        </svg>
      );
    case 10:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0M19 8v4M17 10h4"></path>
        </svg>
      );
    case 11:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5M5 20h14"></path>
        </svg>
      );
    case 12:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"></path>
        </svg>
      );
    case 13:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"></path>
        </svg>
      );
    case 14:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M4 13l2.5-8h11L20 13v6H4zM4 13h4.5a3.5 3.5 0 0 0 7 0H20"></path>
        </svg>
      );
    case 15:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M5 20V10M12 20V4M19 20v-7"></path>
        </svg>
      );
    case 16:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-1.7 1L15 20.5h-4l-.4-2.1a7 7 0 0 1-1.7-1l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-3l-1.6-1.2 2-3.4 1.9.7a7 7 0 0 1 1.7-1L11 3.5h4l.4 2.1a7 7 0 0 1 1.7 1l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 3z"></path>
        </svg>
      );
    case 17:
      return (
        <svg viewBox="0 0 24 24" className="mcmd__glyph" aria-hidden="true">
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"></path>
        </svg>
      );
    case 18:
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3.5 8.5 3 3 6-7"></path>
        </svg>
      );
    default:
      return null;
  }
}
const css = `.mcmd { --mcmd-card: var(--aui-overlay, #ffffff); --mcmd-ink: var(--aui-ink, rgba(0, 0, 0, 0.88)); --mcmd-strong: #000000; --mcmd-text: var(--aui-muted, rgba(0, 0, 0, 0.61)); --mcmd-muted: var(--aui-muted, rgba(0, 0, 0, 0.45)); --mcmd-faint: var(--aui-placeholder, rgba(0, 0, 0, 0.27)); --mcmd-icon: var(--aui-muted, rgba(0, 0, 0, 0.447)); --mcmd-line: var(--aui-border, rgba(0, 0, 0, 0.06)); --mcmd-line-strong: var(--aui-border-strong, rgba(0, 0, 0, 0.1)); --mcmd-active: var(--aui-subtle, rgba(0, 0, 0, 0.06)); --mcmd-tile: #ffffff; --mcmd-tile-ring: rgba(0, 0, 0, 0.1); --mcmd-mark: rgba(0, 96, 226, 0.12); --mcmd-accent: rgba(0, 96, 226, 0.765); --mcmd-ok: var(--aui-success, #1e8a4f); --mcmd-shadow: var(--aui-shadow-popover, 0 0 0 0.5px var(--aui-border, rgba(0, 0, 0, 0.08)), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05)); --mcmd-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1)); box-sizing: border-box; container-type: inline-size; display: grid; grid-template-columns: minmax(0px, 1fr); width: 100%; max-width: 600px; font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); font-size: 13px; line-height: 20px; font-weight: 400; color: var(--mcmd-ink); -webkit-font-smoothing: antialiased; }
.mcmd *, .mcmd ::before, .mcmd ::after { box-sizing: border-box; }
:where(.mcmd) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.mcmd) svg { display: block; flex: 0 0 auto; }
.mcmd__card { overflow: hidden; border-radius: calc(var(--aui-radius-lg, 10px) + 2px); background: var(--mcmd-card); box-shadow: var(--mcmd-shadow); }
.mcmd__search { display: flex; align-items: center; gap: 12px; height: 48px; padding: 0px 12px 0px 14px; border-bottom: 0.5px solid var(--mcmd-line); cursor: text; }
.mcmd__search > svg { width: 16px; height: 16px; fill: none; stroke: var(--mcmd-icon); stroke-width: 1.1; stroke-linecap: round; }
.mcmd__search input { flex: 1 1 0%; min-width: 0px; height: 20px; padding: 0px; border: 0px; background: transparent; font-style: inherit; font-variant: inherit; font-weight: inherit; font-stretch: inherit; font-family: inherit; font-optical-sizing: inherit; font-size-adjust: inherit; font-kerning: inherit; font-feature-settings: inherit; font-variation-settings: inherit; font-language-override: inherit; font-size: 13px; line-height: 20px; color: var(--mcmd-ink); caret-color: var(--mcmd-accent); outline: none; }
.mcmd__search input::placeholder { color: var(--mcmd-faint); }
.mcmd__search input:focus-visible { outline: none; }
.mcmd__enter svg { width: 12px; height: 12px; fill: none; stroke: currentcolor; stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
.mcmd__list { position: relative; max-height: 360px; padding: 0px 4px 4px; overflow: hidden auto; scrollbar-width: thin; transition: height 320ms var(--mcmd-ease); }
.mcmd__group { display: flex; flex-direction: column; }
.mcmd__label { padding: 10px 8px 4px; overflow-wrap: anywhere; font-size: 10px; font-weight: 500; line-height: 16px; letter-spacing: 0.5px; text-transform: uppercase; color: var(--mcmd-muted); }
.mcmd__group:first-child:not(:has(.mcmd__label)) { padding-top: 4px; }
.mcmd__pill { position: absolute; top: 0px; left: 4px; right: 4px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); background: var(--mcmd-active); opacity: 0; transition: transform 90ms ease-out, height 90ms ease-out, opacity 140ms; }
.mcmd__pill[data-lit] { opacity: 1; }
.mcmd__item { position: relative; display: flex; align-items: center; gap: 10px; height: 36px; padding: 0px 8px; border-radius: calc(var(--aui-radius-sm, 5px) + 1px); text-align: start; }
.mcmd__logo { display: grid; place-items: center; flex: 0 0 auto; width: 20px; height: 20px; border-radius: 5px; background: var(--mcmd-tile); box-shadow: 0 0 0 0.5px var(--mcmd-tile-ring), 0 1px 1px -1px rgba(0, 0, 0, 0.1); color: var(--mcmd-strong); }
.mcmd__logo svg { width: 12px; height: 12px; }
.mcmd__logo, .mcmd__icon { overflow: hidden; }
.mcmd__logo img { width: 12px; height: 12px; object-fit: contain; }
.mcmd__icon img { width: 16px; height: 16px; object-fit: contain; }
.mcmd__logo[data-broken] > *, .mcmd__icon[data-broken] > * { display: none; }
.mcmd__logo[data-broken]::after, .mcmd__icon[data-broken]::after { content: attr(data-letter); font-size: 10px; font-weight: 600; line-height: 1; color: var(--mcmd-text); }
.mcmd__icon { display: grid; place-items: center; flex: 0 0 auto; width: 20px; height: 20px; color: var(--mcmd-icon); transition: color 140ms; }
.mcmd__glyph { width: 16px; height: 16px; fill: none; stroke: currentcolor; stroke-width: 1.1; stroke-linecap: round; stroke-linejoin: round; }
.mcmd__glyph path { vector-effect: non-scaling-stroke; }
.mcmd__item[aria-selected="true"] .mcmd__icon { color: var(--mcmd-ink); }
.mcmd__text { display: flex; flex: 1 1 0%; align-items: baseline; gap: 8px; min-width: 0px; }
.mcmd__name { overflow: hidden; color: var(--mcmd-ink); white-space: nowrap; text-overflow: ellipsis; }
.mcmd__hint { overflow: hidden; color: var(--mcmd-muted); white-space: nowrap; text-overflow: ellipsis; }
.mcmd mark { border-radius: 3px; background: var(--mcmd-mark); color: inherit; }
.mcmd__keys { display: inline-flex; flex: 0 0 auto; gap: 2px; }
.mcmd kbd { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0px 5px; border-radius: var(--aui-radius-sm, 5px); box-shadow: inset 0 0 0 0.5px var(--mcmd-line-strong); font-family: inherit; font-size: 11px; font-weight: 500; line-height: 16px; color: var(--mcmd-muted); transition: color 140ms; }
.mcmd__item[aria-selected="true"] kbd { color: var(--mcmd-text); }
.mcmd__enter { padding: 0px 4px; color: var(--mcmd-icon); }
.mcmd__item[data-ran] { animation: mcmd-ran 600ms var(--mcmd-ease); }
@keyframes mcmd-ran {
  30% { transform: scale(0.985); }
}
.mcmd__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 40px; padding: 0px 12px; border-top: 0.5px solid var(--mcmd-line); font-size: 12px; line-height: 16px; color: var(--mcmd-muted); }
.mcmd__foot > span { display: inline-flex; align-items: center; gap: 6px; min-width: 0px; white-space: nowrap; }
.mcmd__done { color: var(--mcmd-ink); animation: mcmd-in 260ms var(--mcmd-ease); }
.mcmd__done-text { overflow: hidden; text-overflow: ellipsis; }
.mcmd__done svg { width: 16px; height: 16px; fill: none; stroke: var(--mcmd-ok); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
.mcmd__foot-right { flex: 0 0 auto; }
@keyframes mcmd-in {
  0% { opacity: 0; transform: translateY(3px); }
  100% { opacity: 1; transform: none; }
}
@container (max-width: 480px) {
  .mcmd__item .mcmd__keys, .mcmd__foot > .mcmd__foot-right, .mcmd__foot > .mcmd__tip, .mcmd__enter, .mcmd__hint { display: none; }
  .mcmd__item { height: 40px; }
  .mcmd__list { max-height: 360px; }
  .mcmd__foot:not(:has(.mcmd__done)) { display: none; }
}
@media (hover: none) and (pointer: coarse) {
  .mcmd__item { height: 44px; }
  .mcmd__search { height: 52px; }
}
@media (prefers-reduced-motion: reduce) {
  .mcmd *, .mcmd ::before, .mcmd ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mcmd { --mcmd-card: var(--aui-overlay, #1c1c1e); --mcmd-ink: var(--aui-ink, rgba(255, 255, 255, 0.9)); --mcmd-strong: #ffffff; --mcmd-text: var(--aui-muted, rgba(255, 255, 255, 0.62)); --mcmd-muted: var(--aui-muted, rgba(255, 255, 255, 0.46)); --mcmd-faint: var(--aui-placeholder, rgba(255, 255, 255, 0.3)); --mcmd-icon: var(--aui-muted, rgba(255, 255, 255, 0.5)); --mcmd-line: var(--aui-border, rgba(255, 255, 255, 0.08)); --mcmd-line-strong: var(--aui-border-strong, rgba(255, 255, 255, 0.12)); --mcmd-active: var(--aui-subtle, rgba(255, 255, 255, 0.08)); --mcmd-tile: #2a2a2d; --mcmd-tile-ring: rgba(255, 255, 255, 0.12); --mcmd-mark: rgba(77, 141, 255, 0.24); --mcmd-accent: var(--aui-blue, #4fb0fe); --mcmd-ok: var(--aui-green, #5fc88a); --mcmd-shadow: var(--aui-shadow-popover, 0 0 0 0.5px var(--aui-border, rgba(255, 255, 255, 0.1)), 0 1px 2px 0 rgba(0, 0, 0, 0.4)); }
.mcmd button:disabled {opacity:.45;cursor:default}
.mcmd-draft textarea {display:block;font:inherit;background:transparent;color:inherit;border:0;outline:none;resize:vertical;width:100%;padding:14px;box-sizing:border-box}
.mcmd-draft .mcmd__card:focus-within {outline:2px solid var(--mcmd-faint);outline-offset:2px}
.mcmd-draft .mcmd__list {max-height:212px;padding-top:4px;border-top:1px solid var(--mcmd-line)}
.mcmd-draft .mcmd__item {width:100%}
.mcmd-draft .mcmd__item[aria-selected=true] {background:var(--mcmd-active)}
.mcmd-draft .mcmd__foot[role=status] {display:flex}
`;
