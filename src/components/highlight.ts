import { createElement, type ReactNode } from "react";

export type TokenKind = "com" | "str" | "num" | "lit" | "kw" | "fn" | "key";
/** A run of text. Plain text has no kind. */
export interface CodeToken {
  kind?: TokenKind;
  text: string;
}

interface Language {
  /** Comments that run to the end of the line. */
  line?: string;
  /** Pairs that may span lines. */
  blocks?: [open: string, close: string, kind: TokenKind][];
  strings?: string;
  /** Words may contain hyphens, so `--if-present` holds no keyword. */
  hyphens?: boolean;
  regex?: boolean;
  keys?: boolean;
  words?: string;
  ignoreCase?: boolean;
}

// A URL is not a comment, and neither is the # in ${#list} or a heading anchor.
const slash = String.raw`(?<!:)\/\/.*`,
  hash = String.raw`(?<!\S)#.*`,
  dashes = "--.*";
const block: [string, string, TokenKind] = ["/*", "*/", "com"];
const script =
  "const let var function return import from export default if else for while do switch case break continue new await async class extends implements type interface enum typeof instanceof in of as throw try catch finally yield delete void static public private protected readonly boolean number string";
const compiledWords =
  script +
  " func fn struct impl trait pub mut use mod match package go defer chan range val fun override int long float double bool char byte final abstract virtual namespace using auto unsigned where guard";
const python =
  "def class return import from as if elif else for while in not and or is lambda with try except finally raise yield async await pass break continue global nonlocal assert del";

const languages: [names: string, rules: Language][] = [
  ["js jsx ts tsx mjs cjs mts cts javascript typescript vue svelte astro",
    { line: slash, blocks: [block, ["`", "`", "str"]], regex: true, words: script }],
  ["json", { keys: true }],
  ["jsonc json5", { line: slash, blocks: [block], keys: true }],
  ["py python", { line: hash, blocks: [['"""', '"""', "str"], ["'''", "'''", "str"]], words: python }],
  ["sh bash zsh shell console", {
    line: hash, strings: "\"'`", hyphens: true,
    words: "if then else elif fi for in do done while until case esac function return export local",
  }],
  ["go java kotlin kt swift c h cpp c++ cs csharp c# dart scala php", { line: slash, blocks: [block], words: compiledWords }],
  // A quote also starts a lifetime, as in &'a str.
  ["rust rs", { line: slash, blocks: [block], strings: '"', words: compiledWords }],
  ["css", { blocks: [block], hyphens: true }],
  ["scss less", { line: slash, blocks: [block], hyphens: true }],
  ["sql", {
    line: dashes, blocks: [block], ignoreCase: true,
    words: "select from where insert into update delete join left right inner outer on group by order having limit offset create alter drop table index view values set and or not in is as distinct union case when then else end primary key references default",
  }],
  ["yaml yml toml ini conf env dockerfile makefile make perl r elixir", { line: hash, hyphens: true }],
  ["rb ruby", { line: hash, words: "def end class module if elsif else unless do while return yield require begin rescue ensure in then case when self" }],
  ["lua", { line: dashes, words: "local function end if then else elseif for while do repeat until return in and or not" }],
  ["html xml svg", { blocks: [["<!--", "-->", "com"]], strings: '"' }],
  // No language given. Only comments that close or clearly start one count.
  ["", { line: slash + "|" + hash + String.raw`|\/\*.*?\*\/`, strings: "\"'`", words: script + " def None True False" }],
];

const literals = new Set("true false null undefined nil None True False".split(" "));
const builtins = new Set("console print require process Promise JSON Math Object Array String Number".split(" "));
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

function compile(rules: Language) {
  const blocks = rules.blocks ?? [];
  const pattern = [
    ...blocks.map(([open]) => escape(open)),
    ...(rules.line ? [rules.line] : []),
    ...Array.from(rules.strings ?? "\"'", (q) => `${q}(?:\\\\.|[^${q}\\\\])*${q}`),
    // A slash right after an operator or bracket starts a regular expression, not a division.
    ...(rules.regex ? [String.raw`(?<=(?:^|[=(,:[!&|?{;])\s*)\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\[])+\/[a-z]*`] : []),
    String.raw`(?<![\w$.])` + (rules.keys ? "-?" : "") + String.raw`(?:0x[\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)(?![\w$])`,
    rules.hyphens ? String.raw`[A-Za-z_$][\w$-]*` : String.raw`[A-Za-z_$][\w$]*`,
  ].join("|");
  const words = new Set(rules.words?.split(" "));
  return { ...rules, blocks, pattern: new RegExp(pattern, "g"), words };
}

const compiled = new Map<Language, ReturnType<typeof compile>>();
function rulesFor(language: string) {
  const name = language.trim().toLowerCase();
  const rules = languages.find(([names]) => names.split(" ").includes(name))?.[1];
  if (!rules) return;
  let result = compiled.get(rules);
  if (!result) compiled.set(rules, (result = compile(rules)));
  return result;
}

/** Index just past the closing delimiter, or -1. Backslash escapes count in strings only. */
function endOf(text: string, from: number, close: string, kind: TokenKind) {
  for (let i = from; i < text.length; i++) {
    if (kind === "str" && text[i] === "\\") i++;
    else if (text.startsWith(close, i)) return i + close.length;
  }
  return -1;
}

/**
 * Split code into coloured runs, one array per line. Comments and strings may span lines,
 * and may be unfinished while the code is still streaming in.
 * Leave `language` out for a guess. A name we do not know gives plain text.
 */
export function tokenize(code: string, language = ""): CodeToken[][] {
  const rules = rulesFor(language);
  let open: Language["blocks"] extends (infer B)[] | undefined ? B | undefined : never;
  return code.split("\n").map((line, row) => {
    const tokens: CodeToken[] = [];
    const push = (text: string, kind?: TokenKind) => {
      const last = tokens.at(-1);
      if (!text) return;
      if (last && last.kind === kind) last.text += text;
      else tokens.push({ kind, text });
    };
    // Very long lines are minified or data. Colour would cost more than it tells.
    if (!rules || line.length > 10_000) {
      push(line);
      return tokens;
    }
    if (!row && line.startsWith("#!")) return [{ kind: "com", text: line }];
    let at = 0;
    const closeBlock = (from: number) => {
      const [, close, kind] = open!;
      const end = endOf(line, from, close, kind);
      push(line.slice(at, end < 0 ? undefined : end), kind);
      at = end < 0 ? line.length : end;
      if (end >= 0) open = undefined;
    };
    if (open) closeBlock(0);
    while (at < line.length) {
      rules.pattern.lastIndex = at;
      const match = rules.pattern.exec(line);
      if (!match) break;
      const text = match[0],
        start = match.index,
        end = start + text.length;
      push(line.slice(at, start));
      at = start;
      open = rules.blocks.find(([delimiter]) => delimiter === text);
      if (open) {
        closeBlock(end);
        continue;
      }
      at = end;
      push(text, classify(text, line, start, end, rules));
    }
    push(line.slice(at));
    return tokens;
  });
}

function classify(text: string, line: string, start: number, end: number, rules: ReturnType<typeof compile>) {
  if (/^["'`]/.test(text)) return rules.keys && /^\s*:/.test(line.slice(end)) ? "key" : "str";
  if (/^-?\d/.test(text)) return "num";
  if (/^(?:\/[/*]|#|--)/.test(text)) return "com";
  if (text[0] === "/") return "str";
  // obj.type and obj.default are names, but ...new is not.
  const member = line[start - 1] === "." && line[start - 2] !== ".";
  if (!member && literals.has(text)) return "lit";
  if (!member && rules.words.has(rules.ignoreCase ? text.toLowerCase() : text)) return "kw";
  if (/^\s*\(/.test(line.slice(end)) || (rules.words.size && !member && builtins.has(text))) return "fn";
}

export type TokenClasses = Partial<Record<TokenKind, string>>;

/** Render tokens. Kinds without a class stay plain text. */
export function paint(tokens: readonly CodeToken[], classes: TokenClasses): ReactNode[] {
  return tokens.map(({ kind, text }, i) => {
    const className = kind && classes[kind];
    return className ? createElement("span", { key: i, className }, text) : text;
  });
}

/** Render a whole block for a `<pre>`, when the lines need no elements of their own. */
export function paintCode(code: string, language: string, classes: TokenClasses) {
  return paint(tokenize(code, language).flatMap((line, i) => (i ? [{ text: "\n" }, ...line] : line)), classes);
}
