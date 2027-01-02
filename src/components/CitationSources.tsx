// @dependency motion (motion/react)
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconArrowUpRight, IconChevronDown, IconX } from "./icons";

export interface CitationSourceItem {
  id: string;
  /** 1-based citation number (defaults to position + 1) */
  index?: number;
  title: string;
  domain: string;
  url?: string;
  /** Short supporting excerpt from the cited document */
  snippet: string;
  /** Relevance score as 0–1 ratio or 0–100 percentage */
  relevance?: number;
  /** Optional 1–2 char monogram for favicon badge */
  faviconText?: string;
}

export interface CitationSegment {
  text: string;
  /** 1-based citation numbers attached to this claim */
  citations?: number[];
}

export interface CitationSourcesLabels {
  headerTitle?: string;
  sourcesCount?: (count: number) => string;
  citationAria?: (index: number, title?: string) => string;
  relevanceBadge?: (pct: number) => string;
  openSource?: string;
  closePreviewAria?: string;
  showSources?: (count: number) => string;
  hideSources?: (count: number) => string;
  sourcesRegionAria?: string;
  missingSource?: string;
  sourceClickedAnnouncement?: (title: string) => string;
}

export interface CitationSourcesProps {
  /** Structured answer claims paired with 1-based citation numbers */
  segments?: CitationSegment[];
  /** Alternative plain text containing inline [1][2] markers */
  text?: string;
  sources?: CitationSourceItem[];
  /** Whether the bottom source list starts expanded (default true) */
  defaultExpanded?: boolean;
  onSourceClick?: (source: CitationSourceItem, index: number) => void;
  labels?: CitationSourcesLabels;
}

const DEFAULT_LABELS: Required<CitationSourcesLabels> = {
  headerTitle: "Grounded Answer",
  sourcesCount: (count) => `${count} ${count === 1 ? "source" : "sources"}`,
  citationAria: (index, title) => (title ? `Citation ${index}: ${title}` : `Citation ${index}`),
  relevanceBadge: (pct) => `${pct}% match`,
  openSource: "Open source",
  closePreviewAria: "Close source preview",
  showSources: (count) => `Show ${count} cited sources`,
  hideSources: (count) => `Hide ${count} cited sources`,
  sourcesRegionAria: "Cited sources",
  missingSource: "Referenced source unavailable",
  sourceClickedAnnouncement: (title) => `Opened source: ${title}`,
};

const NO_SOURCES: CitationSourceItem[] = [];

function sourceUrl(item: CitationSourceItem): string | undefined {
  if (!item.url) return;
  try {
    const url = new URL(item.url);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    // Malformed URLs should render as plain citations.
  }
}

const FAVICON_TONES = ["blue", "purple", "green", "amber"] as const;
const EASE_OUT = muiMotion.ease.out;

function normalizeRelevance(raw?: number): number | null {
  if (raw === undefined || !Number.isFinite(raw)) return null;
  const pct = raw <= 1 ? raw * 100 : raw;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

function parseTextToSegments(raw: string): CitationSegment[] {
  const out: CitationSegment[] = [];
  const re = /((?:\[\d+\])+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    const chunk = raw.slice(last, m.index);
    const nums = Array.from(m[1].matchAll(/\[(\d+)\]/g)).map((x) => Number(x[1]));
    out.push({ text: chunk, citations: nums });
    last = m.index + m[1].length;
  }
  if (last < raw.length) {
    out.push({ text: raw.slice(last) });
  }
  return out.length > 0 ? out : [{ text: raw }];
}

export function CitationSources({
  segments: segmentsProp,
  text,
  sources = NO_SOURCES,
  defaultExpanded = true,
  onSourceClick,
  labels,
}: CitationSourcesProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  const segments = useMemo<CitationSegment[]>(() => {
    if (segmentsProp !== undefined) return segmentsProp;
    if (text !== undefined) return parseTextToSegments(text);
    return [];
  }, [segmentsProp, text]);

  const sourceMap = useMemo(() => {
    const map = new Map<number, { item: CitationSourceItem; toneIdx: number }>();
    sources.forEach((s, i) => {
      const idx = s.index ?? i + 1;
      map.set(idx, { item: s, toneIdx: i });
    });
    return map;
  }, [sources]);

  const [expanded, setExpanded] = useState<boolean>(defaultExpanded);
  const [linkedNum, setLinkedNum] = useState<number | null>(null);
  const [openPopover, setOpenPopover] = useState<{
    key: string;
    num: number;
    pinned: boolean;
    top: number;
    left: number;
  } | null>(null);
  const [announce, setAnnounce] = useState<string>("");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const restoringFocus = useRef(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const badgeRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const hideTimerRef = useRef<number | null>(null);

  const cancelHide = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null;
      setOpenPopover((cur) => {
        if (cur && !cur.pinned) {
          setLinkedNum(null);
          return null;
        }
        return cur;
      });
    }, 130);
  }, [cancelHide]);

  useEffect(() => () => cancelHide(), [cancelHide]);

  const computePopoverPos = useCallback((btn: HTMLElement) => {
    const root = rootRef.current;
    if (!root) return { top: 36, left: 16 };
    const rRect = root.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    const popW = Math.min(308, Math.max(220, rRect.width - 24));
    const rawLeft = bRect.left - rRect.left + bRect.width / 2 - popW / 2;
    const clampedLeft = Math.min(Math.max(12, rawLeft), Math.max(12, rRect.width - popW - 12));
    const top = bRect.bottom - rRect.top + 8;
    return { top, left: Math.round(clampedLeft) };
  }, []);

  const showPreview = (badgeKey: string, num: number, btn: HTMLElement, pin: boolean) => {
    cancelHide();
    const { top, left } = computePopoverPos(btn);
    setLinkedNum(num);
    setOpenPopover({ key: badgeKey, num, pinned: pin, top, left });
  };

  // Move focus into close button only when explicitly pinned via click/Enter/Space (WCAG 3.2.1 safe)
  useEffect(() => {
    if (openPopover?.pinned) {
      const id = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [openPopover?.pinned, openPopover?.key]);

  const dismissPopover = useCallback((restoreFocus: boolean) => {
    cancelHide();
    if (openPopover && restoreFocus) {
      restoringFocus.current = true;
      badgeRefs.current.get(openPopover.key)?.focus({ preventScroll: true });
      restoringFocus.current = false;
    }
    setOpenPopover(null);
    setLinkedNum(null);
  }, [cancelHide, openPopover]);

  // Escape & outside pointer click dismissal
  useEffect(() => {
    if (!openPopover) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing) {
        e.preventDefault();
        const focusInsidePopover =
          popoverRef.current?.contains(document.activeElement) ?? false;
        dismissPopover(focusInsidePopover);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (popoverRef.current?.contains(target)) return;
      const activeTrigger = badgeRefs.current.get(openPopover.key);
      if (activeTrigger?.contains(target)) return;
      dismissPopover(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openPopover, dismissPopover]);

  const handleSourceAction = async (item: CitationSourceItem, num: number) => {
    if (!onSourceClick) return;
    setAnnounce("");
    try {
      await onSourceClick(item, num);
      setAnnounce(L.sourceClickedAnnouncement(item.title));
    } catch {
      setAnnounce(L.missingSource);
    }
  };

  const activeEntry = openPopover ? sourceMap.get(openPopover.num) : undefined;
  const activeUrl = activeEntry && !onSourceClick ? sourceUrl(activeEntry.item) : undefined;
  const activeRelevance = normalizeRelevance(activeEntry?.item.relevance);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={rootRef}
        className="mui-anim mui-cs"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="CitationSources" css={css} />
        <span className="mui-cs-sr" role="status" aria-live="polite">
          {announce}
        </span>

        {/* Top header */}
        <div className="mui-cs-head">
          <span className="mui-cs-head-dot" aria-hidden="true" />
          <span className="mui-cs-head-title">{L.headerTitle}</span>
          <span className="mui-cs-head-count">{L.sourcesCount(sources.length)}</span>
        </div>

        {/* Answer paragraph with inline citation chips & claim highlight linkage */}
        <div className="mui-cs-body">
          <p className="mui-cs-prose">
            {segments.map((seg, sIdx) => {
              const cites = seg.citations ?? [];
              const isHighlighted = linkedNum !== null && cites.includes(linkedNum);
              return (
                <span
                  key={sIdx}
                  className={`mui-cs-seg ${isHighlighted ? "is-linked" : ""}`}
                >
                  {seg.text}
                  {cites.map((num, cIdx) => {
                    const badgeKey = `${sIdx}-${cIdx}-${num}`;
                    const entry = sourceMap.get(num);
                    const isActive = linkedNum === num;
                    const isThisOpen = openPopover?.key === badgeKey;
                    return (
                      <button
                        key={badgeKey}
                        ref={(el) => {
                          if (el) badgeRefs.current.set(badgeKey, el);
                          else badgeRefs.current.delete(badgeKey);
                        }}
                        type="button"
                        className={`mui-cs-cite ${isActive ? "active" : ""}`}
                        aria-label={L.citationAria(num, entry?.item.title)}
                        aria-expanded={isThisOpen}
                        onMouseEnter={(e) => {
                          if (!openPopover?.pinned) {
                            showPreview(badgeKey, num, e.currentTarget, false);
                          }
                        }}
                        onMouseLeave={() => {
                          if (!openPopover?.pinned) scheduleHide();
                        }}
                        onFocus={(e) => {
                          if (!restoringFocus.current && !openPopover?.pinned) {
                            showPreview(badgeKey, num, e.currentTarget, false);
                          }
                        }}
                        onBlur={(e) => {
                          if (
                            !openPopover?.pinned &&
                            !(e.relatedTarget instanceof Node && popoverRef.current?.contains(e.relatedTarget))
                          ) {
                            scheduleHide();
                          }
                        }}
                        onClick={(e) => {
                          if (openPopover?.key === badgeKey && openPopover.pinned) {
                            dismissPopover(true);
                          } else {
                            showPreview(badgeKey, num, e.currentTarget, true);
                          }
                        }}
                      >
                        {num}
                      </button>
                    );
                  })}
                </span>
              );
            })}
          </p>
        </div>

        {/* Floating hover/pinned source preview card */}
        <AnimatePresence>
          {openPopover && (
            <motion.div
              key={openPopover.key}
              ref={popoverRef}
              role={openPopover.pinned ? "dialog" : "group"}
              aria-label={
                activeEntry
                  ? L.citationAria(openPopover.num, activeEntry.item.title)
                  : L.missingSource
              }
              className="mui-cs-popover"
              style={{ top: openPopover.top, left: openPopover.left }}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
              onMouseEnter={cancelHide}
              onMouseLeave={() => {
                if (!openPopover.pinned) scheduleHide();
              }}
            >
              {activeEntry ? (
                <>
                  <div className="mui-cs-pop-top">
                    <span
                      className={`mui-cs-fav tone-${
                        FAVICON_TONES[activeEntry.toneIdx % FAVICON_TONES.length]
                      }`}
                      aria-hidden="true"
                    >
                      {activeEntry.item.faviconText ??
                        activeEntry.item.domain.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="mui-cs-pop-domain">{activeEntry.item.domain}</span>
                    {activeRelevance !== null && (
                      <span className="mui-cs-rel">{L.relevanceBadge(activeRelevance)}</span>
                    )}
                    <button
                      ref={closeBtnRef}
                      type="button"
                      className="mui-cs-pop-close"
                      aria-label={L.closePreviewAria}
                      onClick={() => dismissPopover(true)}
                    >
                      <IconX size={12} />
                    </button>
                  </div>

                  <div className="mui-cs-pop-title">{activeEntry.item.title}</div>
                  <p className="mui-cs-pop-snippet">{activeEntry.item.snippet}</p>

                  <div className="mui-cs-pop-foot">
                    <span className="mui-cs-pop-idx">[{openPopover.num}]</span>
                    {onSourceClick ? (
                      <button
                        type="button"
                        className="mui-cs-open-btn"
                        onClick={() => handleSourceAction(activeEntry.item, openPopover.num)}
                      >
                        <span>{L.openSource}</span>
                        <IconArrowUpRight size={12} />
                      </button>
                    ) : activeUrl && (
                      <a className="mui-cs-open-btn" href={activeUrl} target="_blank" rel="noopener noreferrer">
                        <span>{L.openSource}</span>
                        <IconArrowUpRight size={12} />
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <div className="mui-cs-pop-missing">
                  {L.missingSource}
                  <button ref={closeBtnRef} type="button" className="mui-cs-pop-close" aria-label={L.closePreviewAria} onClick={() => dismissPopover(true)}>
                    <IconX size={12} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsible bottom cited sources list */}
        {sources.length > 0 && (
          <div className="mui-cs-drawer">
            <button
              type="button"
              className="mui-cs-toggle"
              aria-expanded={expanded}
              onClick={() => setExpanded((o) => !o)}
            >
              <IconChevronDown
                size={14}
                className={`mui-cs-chevron ${expanded ? "open" : ""}`}
              />
              <span>
                {expanded ? L.hideSources(sources.length) : L.showSources(sources.length)}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  key={`${uid}-sources`}
                  initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
                  style={{ overflow: "hidden" }}
                >
                  <div
                    className="mui-cs-list"
                    role="group"
                    aria-label={L.sourcesRegionAria}
                  >
                    {sources.map((src, i) => {
                      const num = src.index ?? i + 1;
                      const rel = normalizeRelevance(src.relevance);
                      const isLinked = linkedNum === num;
                      const href = !onSourceClick ? sourceUrl(src) : undefined;
                      const Card = onSourceClick ? "button" : href ? "a" : "div";
                      const tone = FAVICON_TONES[i % FAVICON_TONES.length];

                      return (
                        <Card
                          key={src.id}
                          {...(onSourceClick
                            ? { type: "button" as const, onClick: () => handleSourceAction(src, num) }
                            : href
                              ? { href, target: "_blank", rel: "noopener noreferrer" }
                              : { tabIndex: 0 })}
                          className={`mui-cs-card ${isLinked ? "is-linked" : ""}`}
                          onMouseEnter={() => {
                            if (!openPopover?.pinned) setLinkedNum(num);
                          }}
                          onMouseLeave={() => {
                            if (!openPopover?.pinned) setLinkedNum(null);
                          }}
                          onFocus={() => {
                            if (!openPopover?.pinned) setLinkedNum(num);
                          }}
                          onBlur={() => {
                            if (!openPopover?.pinned) setLinkedNum(null);
                          }}
                        >
                          <span className={`mui-cs-card-num ${isLinked ? "active" : ""}`}>
                            {num}
                          </span>
                          <span className={`mui-cs-fav tone-${tone}`} aria-hidden="true">
                            {src.faviconText ?? src.domain.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="mui-cs-card-main">
                            <span className="mui-cs-card-top">
                              <span className="mui-cs-card-title">{src.title}</span>
                              {rel !== null && (
                                <span className="mui-cs-rel">{L.relevanceBadge(rel)}</span>
                              )}
                            </span>
                            <span className="mui-cs-card-sub">
                              <span className="mui-cs-card-domain">{src.domain}</span>
                              <span className="mui-cs-card-sep">·</span>
                              <span className="mui-cs-card-snip">{src.snippet}</span>
                            </span>
                          </span>
                        </Card>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </MotionConfig>
  );
}

const css = `
.mui-cs,.mui-cs *{box-sizing:border-box}
.mui-cs{
  
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13.5px/1.6 var(--mui-font);
  color:var(--mui-text);
}
.mui-cs-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-cs-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:42px;
  padding:6px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-cs-head-dot{
  width:7px;
  height:7px;
  border-radius:2px;
  background:var(--mui-blue);
  flex:none;
}
.mui-cs-head-title{font-size:13px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-cs-head-count{
  margin-left:auto;
  padding:1px 8px;
  border-radius:99px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font-size:11.5px;
  font-weight:var(--mui-weight-medium);
}

.mui-cs-body{padding:14px 16px 15px}
.mui-cs-prose{margin:0;font-size:13.5px;line-height:1.72;color:var(--mui-text)}
.mui-cs-seg{
  border-radius:5px;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-seg.is-linked{
  background:var(--mui-blue-soft);
  box-decoration-break:clone;
  -webkit-box-decoration-break:clone;
  padding:1px 0;
}

.mui-cs-cite{
  display:inline-grid;
  place-items:center;
  min-width:24px;
  height:24px;
  margin:0 1.5px;
  padding:0 5px;
  border:1px solid transparent;
  border-radius:6px;
  background:var(--mui-blue-soft);
  color:var(--mui-blue);
  font:var(--mui-weight-strong) 12px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  vertical-align:middle;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-instant) var(--mui-ease-out);
}
.mui-cs-cite:hover{
  background:var(--mui-blue-soft);
  border-color:var(--mui-blue);
}
.mui-cs-cite.active{
  background:var(--mui-blue);
  border-color:var(--mui-blue);
  color:var(--mui-primary-text);
}
.mui-cs-cite:active{transform:scale(.94)}

/* Floating source preview popover */
.mui-cs-popover{
  position:absolute;
  z-index:30;
  width:min(308px,calc(100% - 24px));
  padding:11px 12px;
  border:1px solid var(--mui-border-strong);
  border-radius:12px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-pop);
}
.mui-cs-pop-top{
  display:flex;
  align-items:center;
  gap:6px;
}
.mui-cs-fav{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:20px;
  height:20px;
  border-radius:6px;
  font:var(--mui-weight-strong) 9.5px/1 var(--mui-mono);
  flex:none;
}
.mui-cs-fav.tone-blue{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-cs-fav.tone-purple{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-cs-fav.tone-green{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-cs-fav.tone-amber{background:var(--mui-amber-soft);color:var(--mui-amber)}

.mui-cs-pop-domain{
  flex:1;
  min-width:0;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-cs-rel{
  flex:none;
  padding:1px 6px;
  border-radius:99px;
  background:var(--mui-green-soft);
  color:var(--mui-green-text);
  font:var(--mui-weight-medium) 10.5px/1.4 var(--mui-mono);
}
.mui-cs-pop-close{
  flex:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:22px;
  height:22px;
  padding:0;
  border:0;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
}
.mui-cs-pop-close:hover{background:var(--mui-surface-2);color:var(--mui-text)}

.mui-cs-pop-title{
  margin-top:7px;
  font-size:13px;
  font-weight:var(--mui-weight-medium);
  line-height:1.38;
  color:var(--mui-text);
}
.mui-cs-pop-snippet{
  margin:5px 0 0;
  font-size:12px;
  line-height:1.5;
  color:var(--mui-muted);
  display:-webkit-box;
  -webkit-line-clamp:3;
  -webkit-box-orient:vertical;
  overflow:hidden;
}
.mui-cs-pop-foot{
  margin-top:9px;
  padding-top:7px;
  border-top:1px solid var(--mui-border);
  display:flex;
  align-items:center;
  justify-content:space-between;
}
.mui-cs-pop-idx{font:var(--mui-weight-medium) 11px var(--mui-mono);color:var(--mui-faint)}
a.mui-cs-open-btn,a.mui-cs-card{text-decoration:none}
div.mui-cs-card{cursor:default}
.mui-cs-open-btn{
  display:inline-flex;
  align-items:center;
  gap:4px;
  min-height:24px;
  padding:0 8px;
  border:1px solid var(--mui-border);
  border-radius:6px;
  background:var(--mui-surface);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-open-btn:hover{background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-cs-pop-missing{font-size:12.5px;color:var(--mui-muted);padding:4px 0}

/* Bottom collapsible source drawer */
.mui-cs-drawer{
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
  border-radius:0 0 15px 15px;
}
.mui-cs-toggle{
  width:100%;
  min-height:36px;
  padding:6px 14px;
  border:0;
  background:transparent;
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  display:flex;
  align-items:center;
  gap:6px;
  cursor:pointer;
  text-align:left;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-toggle:hover{color:var(--mui-text)}
.mui-cs-chevron{
  transform:rotate(-90deg);
  transition:transform var(--mui-dur-base) var(--mui-ease-out);
}
.mui-cs-chevron.open{transform:rotate(0deg)}

.mui-cs-list{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:2px 12px 12px;
}
.mui-cs-card{
  display:flex;
  align-items:flex-start;
  gap:9px;
  width:100%;
  padding:9px 10px;
  border:1px solid var(--mui-border);
  border-radius:10px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:inherit;
  text-align:left;
  cursor:pointer;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-card:hover{border-color:var(--mui-border-strong);background:var(--mui-panel)}
.mui-cs-card.is-linked{
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}
.mui-cs-card:active{transform:scale(.99)}

.mui-cs-card-num{
  flex:none;
  width:19px;
  height:19px;
  margin-top:1px;
  border-radius:5px;
  background:var(--mui-surface-2);
  color:var(--mui-muted);
  font:var(--mui-weight-strong) 11px/19px var(--mui-mono);
  text-align:center;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-cs-card-num.active{
  background:var(--mui-blue);
  color:#ffffff;
}
.mui-cs-card-main{
  flex:1;
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-cs-card-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.mui-cs-card-title{
  font-size:13px;
  font-weight:var(--mui-weight-medium);
  line-height:1.35;
  color:var(--mui-text);
  min-width:0;
  display:-webkit-box;
  -webkit-box-orient:vertical;
  -webkit-line-clamp:2;
  overflow-wrap:anywhere;
  white-space:normal;
  overflow:hidden;
}
.mui-cs-card-sub{
  display:flex;
  align-items:center;
  gap:5px;
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
}
.mui-cs-card-domain{
  flex:none;
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-cs-card-sep{flex:none;color:var(--mui-faint)}
.mui-cs-card-snip{
  flex:1;
  min-width:0;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-cs-cite:focus-visible,
.mui-cs-pop-close:focus-visible,
.mui-cs-open-btn:focus-visible,
.mui-cs-toggle:focus-visible,
.mui-cs-card:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-cs-toggle:focus-visible{outline-offset:-2px}

@media (prefers-reduced-motion: reduce){
  .mui-cs-chevron{transition:none}
  .mui-cs-cite:active,.mui-cs-card:active{transform:none}
}
`;
