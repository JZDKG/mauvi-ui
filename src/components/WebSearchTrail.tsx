// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconArcSpinner, IconChevronDown, IconSearch } from "./icons";

export type SearchQueryStatus = "searching" | "done";

export interface SearchTrailSource {
  id: string;
  title: string;
  domain: string;
  faviconColor?: string;
}

export interface SearchTrailQuery {
  id: string;
  query: string;
  status: SearchQueryStatus;
  sources: SearchTrailSource[];
}

export interface WebSearchTrailLabels {
  title?: string;
  trailAria?: string;
  searchingBadge?: string;
  summary?: (searchCount: number, sourceCount: number) => string;
  expandAria?: (summaryText: string) => string;
  collapse?: string;
  collapseAria?: string;
  querySearchingAria?: (query: string) => string;
  queryDoneAria?: (query: string, sourceCount: number) => string;
  empty?: string;
  collapsedAnnouncement?: (summaryText: string) => string;
  expandedAnnouncement?: string;
}

export interface WebSearchTrailProps {
  queries?: SearchTrailQuery[];
  collapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  labels?: WebSearchTrailLabels;
}

const DEFAULT_LABELS: Required<WebSearchTrailLabels> = {
  title: "Web search",
  trailAria: "Web search trail",
  searchingBadge: "Searching…",
  summary: (n, m) =>
    `${n} ${n === 1 ? "search" : "searches"} · ${m} ${m === 1 ? "source" : "sources"}`,
  expandAria: (summaryText) => `Expand web search trail (${summaryText})`,
  collapse: "Collapse",
  collapseAria: "Collapse web search trail",
  querySearchingAria: (query) => `Searching: ${query}`,
  queryDoneAria: (query, count) =>
    `Searched: ${query} (${count} ${count === 1 ? "source" : "sources"})`,
  empty: "No searches recorded yet",
  collapsedAnnouncement: (summaryText) => `Collapsed search trail: ${summaryText}`,
  expandedAnnouncement: "Expanded search trail",
};

const FAVICON_PALETTE = [
  "#2f7cf6",
  "#8b5cf6",
  "#0891b2",
  "#16a34a",
  "#f59e0b",
  "#db2777",
];

const DEFAULT_QUERIES: SearchTrailQuery[] = [];

// Integer-pixel left rail geometry matching AgentActivityLog (#83c7fe --mui-rail)
const RAIL_CENTER_X = 5;
const NODE_CENTER_Y = 14;
const EASE_OUT = muiMotion.ease.out;

function colorForSource(source: SearchTrailSource): string {
  if (source.faviconColor) return source.faviconColor;
  let hash = 0;
  for (let i = 0; i < source.domain.length; i++) {
    hash = (hash * 31 + source.domain.charCodeAt(i)) | 0;
  }
  return FAVICON_PALETTE[Math.abs(hash) % FAVICON_PALETTE.length];
}

function monogramForDomain(domain: string): string {
  const cleaned = domain.replace(/^www\./i, "").trim();
  return (cleaned.charAt(0) || "•").toUpperCase();
}

export function WebSearchTrail({
  queries = DEFAULT_QUERIES,
  collapsed: collapsedProp,
  onToggle,
  labels,
}: WebSearchTrailProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();
  const panelId = `${uid}-panel`;

  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(collapsedProp ?? false);
  const [hoveredQueryId, setHoveredQueryId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const hasEnteredRef = useRef(false);
  const pendingFocusRef = useRef<"summary" | "collapse" | null>(null);

  useEffect(() => {
    hasEnteredRef.current = true;
  }, []);

  const isControlled = collapsedProp !== undefined;
  const allDone = queries.length > 0 && queries.every((q) => q.status === "done");
  const isCollapsed = allDone && (isControlled ? Boolean(collapsedProp) : internalCollapsed);

  const totalSources = useMemo(
    () => queries.reduce((sum, q) => sum + q.sources.length, 0),
    [queries],
  );

  const previewColors = useMemo(() => {
    const out: string[] = [];
    for (const q of queries) {
      for (const s of q.sources) {
        out.push(colorForSource(s));
        if (out.length >= 4) return out;
      }
    }
    return out;
  }, [queries]);

  const summaryText = L.summary(queries.length, totalSources);

  // AnimatePresence mounts the next control only after the previous one exits.
  function restoreFocus(node: HTMLButtonElement | null, target: "summary" | "collapse") {
    if (!node || pendingFocusRef.current !== target) return;
    pendingFocusRef.current = null;
    setAnnounce(target === "summary" ? L.collapsedAnnouncement(summaryText) : L.expandedAnnouncement);
    if (document.activeElement === document.body) node.focus({ preventScroll: true });
  }

  const handleToggle = (nextCollapsed: boolean) => {
    if (!allDone) return;
    pendingFocusRef.current = nextCollapsed ? "summary" : "collapse";
    if (!isControlled) {
      setInternalCollapsed(nextCollapsed);
    }
    onToggle?.(nextCollapsed);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mui-anim mui-wst" role="group" aria-label={L.trailAria}>
        <ComponentStyles name="WebSearchTrail" css={css} />
        <span className="mui-wst-sr" role="status" aria-live="polite">
          {announce}
        </span>

        <AnimatePresence mode="wait" initial={false}>
          {isCollapsed ? (
            <motion.button
              key="summary"
              ref={(node) => restoreFocus(node, "summary")}
              type="button"
              className="mui-wst-summary-bar"
              aria-expanded={false}
              aria-label={L.expandAria(summaryText)}
              onClick={() => handleToggle(false)}
              initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : muiMotion.duration.base, ease: EASE_OUT }}
            >
              <span className="mui-wst-sum-icon" aria-hidden="true">
                <IconSearch size={14} />
              </span>
              <span className="mui-wst-sum-text">{summaryText}</span>
              {previewColors.length > 0 && (
                <span className="mui-wst-sum-dots" aria-hidden="true">
                  {previewColors.map((col, idx) => (
                    <i
                      key={idx}
                      className="mui-wst-sum-dot"
                      style={{ background: col, zIndex: previewColors.length - idx }}
                    />
                  ))}
                </span>
              )}
              <IconChevronDown size={14} className="mui-wst-sum-chev" />
            </motion.button>
          ) : (
            <motion.div
              key="card"
              id={panelId}
              className="mui-wst-card"
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0 : muiMotion.duration.base, ease: EASE_OUT }}
            >
              <div className="mui-wst-head">
                <span className="mui-wst-head-icon" aria-hidden="true">
                  <IconSearch size={14} />
                </span>
                <span className="mui-wst-title">
                  {allDone ? summaryText : L.title}
                </span>

                {!allDone && queries.length > 0 && (
                  <span className="mui-wst-live-pill">
                    <IconArcSpinner size={13} className="mui-wst-spinner" />
                    <span>{L.searchingBadge}</span>
                  </span>
                )}

                {allDone && (
                  <button
                    ref={(node) => restoreFocus(node, "collapse")}
                    type="button"
                    className="mui-wst-fold-btn"
                    aria-expanded={true}
                    aria-controls={panelId}
                    aria-label={L.collapseAria}
                    onClick={() => handleToggle(true)}
                  >
                    <span>{L.collapse}</span>
                    <IconChevronDown size={14} className="mui-wst-fold-chev" />
                  </button>
                )}
              </div>

              {queries.length === 0 ? (
                <div className="mui-wst-empty">{L.empty}</div>
              ) : (
                <ol className="mui-wst-list" role="list">
                  {queries.map((q, qIdx) => {
                    const isFirst = qIdx === 0;
                    const isLast = qIdx === queries.length - 1;
                    const isSearching = q.status === "searching";
                    const isSpread = hoveredQueryId === q.id;
                    const chipCount = q.sources.length;
                    const mid = (chipCount - 1) / 2;
                    const rowStaggerDelay =
                      reduceMotion || hasEnteredRef.current ? 0 : Math.min(10, qIdx * 2) * muiMotion.stagger;

                    return (
                      <li
                        key={q.id}
                        className={`mui-wst-item${isSearching ? " is-searching" : ""}`}
                        onMouseEnter={() => setHoveredQueryId(q.id)}
                        onMouseLeave={() =>
                          setHoveredQueryId((cur) => (cur === q.id ? null : cur))
                        }
                      >
                        {/* Seamless hairline rail segments anchored outside y-animated body */}
                        <span className="mui-wst-gutter" aria-hidden="true">
                          {!isFirst && (
                            <span
                              className="mui-wst-rail-seg"
                              style={{ left: RAIL_CENTER_X - 1, top: 0, height: NODE_CENTER_Y }}
                            />
                          )}
                          {!isLast && (
                            <span
                              className="mui-wst-rail-seg"
                              style={{ left: RAIL_CENTER_X - 1, top: NODE_CENTER_Y, bottom: 0 }}
                            />
                          )}
                          {isSearching ? (
                            <span
                              className="mui-wst-node-spin"
                              style={{ left: RAIL_CENTER_X - 6, top: NODE_CENTER_Y - 6 }}
                            >
                              <IconArcSpinner size={12} className="mui-wst-spinner" />
                            </span>
                          ) : (
                            <motion.span
                              className="mui-wst-node"
                              style={{ left: RAIL_CENTER_X - 4, top: NODE_CENTER_Y - 4 }}
                              initial={reduceMotion ? false : { scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                duration: reduceMotion ? 0 : muiMotion.duration.base,
                                delay: rowStaggerDelay,
                                ease: EASE_OUT,
                              }}
                            />
                          )}
                        </span>

                        <motion.div
                          className="mui-wst-body"
                          initial={reduceMotion ? false : { opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: reduceMotion ? 0 : muiMotion.duration.slow,
                            delay: rowStaggerDelay,
                            ease: EASE_OUT,
                          }}
                        >
                          <div
                            className="mui-wst-query-line"
                            role="group"
                            aria-label={
                              isSearching
                                ? L.querySearchingAria(q.query)
                                : L.queryDoneAria(q.query, chipCount)
                            }
                          >
                            <span
                              className={`mui-wst-query${isSearching ? " is-shimmer" : ""}`}
                            >
                              {q.query}
                            </span>
                            {isSearching && (
                              <span className="mui-wst-searching-tag">
                                <IconArcSpinner size={12} className="mui-wst-spinner" />
                                <span>{L.searchingBadge}</span>
                              </span>
                            )}
                          </div>

                          {chipCount > 0 && (
                            <div className={`mui-wst-sources${isSpread ? " is-spread" : ""}`}>
                              {q.sources.map((src, sIdx) => {
                                const rel = Math.max(-2, Math.min(2, sIdx - mid));
                                const tuckStep = chipCount > 3 ? 8 : 6;
                                const fanX = reduceMotion ? 0 : -Math.min(sIdx * tuckStep, 12);
                                const fanY = reduceMotion
                                  ? 0
                                  : Math.abs(rel) * 1.4 + (sIdx % 2 === 1 ? 1.2 : 0);
                                const fanRotate =
                                  reduceMotion || chipCount <= 1 ? 0 : rel * 1.65;
                                const chipEnterDelay =
                                  reduceMotion || hasEnteredRef.current
                                    ? 0
                                    : Math.min(10, qIdx * 2 + 2 + sIdx) * muiMotion.stagger;
                                const badgeColor = colorForSource(src);

                                return (
                                  <motion.span
                                    key={src.id}
                                    className="mui-wst-chip"
                                    style={{ zIndex: sIdx + 1 }}
                                    initial={
                                      reduceMotion
                                        ? false
                                        : { opacity: 0, x: -10, y: 6, scale: 0.94, rotate: 0 }
                                    }
                                    animate={{
                                      opacity: 1,
                                      x: isSpread ? 0 : fanX,
                                      y: isSpread && !reduceMotion ? -3 : fanY,
                                      rotate: isSpread ? 0 : fanRotate,
                                      scale: 1,
                                    }}
                                    whileHover={
                                      reduceMotion
                                        ? undefined
                                        : { y: -6, scale: 1.025, zIndex: 20 }
                                    }
                                    transition={reduceMotion
                                      ? { duration: 0 }
                                      : { ...muiMotion.spring.gentle, delay: chipEnterDelay }}
                                  >
                                    <span
                                      className="mui-wst-fav"
                                      style={{ background: badgeColor }}
                                      aria-hidden="true"
                                    >
                                      {monogramForDomain(src.domain)}
                                    </span>
                                    <span className="mui-wst-chip-title">{src.title}</span>
                                    <span className="mui-wst-chip-domain">{src.domain}</span>
                                  </motion.span>
                                );
                              })}
                            </div>
                          )}
                        </motion.div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

const css = `
.mui-wst,.mui-wst *{box-sizing:border-box}
.mui-wst{
  container:mui-wst / inline-size;
  font:13px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-wst-sr{
  position:absolute;width:1px;height:1px;margin:-1px;padding:0;
  overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;
}

.mui-wst-card{
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
}

.mui-wst-head{
  display:flex;align-items:center;gap:8px;padding:11px 15px;
  border-bottom:1px solid var(--mui-border);
}
.mui-wst-head-icon{
  display:inline-flex;align-items:center;justify-content:center;
  color:var(--mui-icon);flex:none;
}
.mui-wst-title{
  font-size:13px;font-weight:600;min-width:0;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}
.mui-wst-live-pill{
  margin-left:auto;display:inline-flex;align-items:center;gap:5px;
  height:22px;padding:0 8px;border-radius:99px;
  background:var(--mui-blue-soft);color:var(--mui-blue);
  font-size:11.5px;font-weight:600;flex:none;
}

.mui-wst-fold-btn{
  margin-left:auto;display:inline-flex;align-items:center;gap:4px;
  min-height:26px;padding:0 9px;border-radius:8px;
  border:1px solid transparent;background:transparent;
  color:var(--mui-muted);font:550 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),color var(--mui-dur-fast),border-color var(--mui-dur-fast);
}
.mui-wst-fold-btn:hover{
  background:var(--mui-surface-2);color:var(--mui-text);
}
.mui-wst-fold-btn:focus-visible,.mui-wst-summary-bar:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
}
.mui-wst-fold-chev{transform:rotate(180deg)}

.mui-wst-summary-bar{
  display:flex;align-items:center;gap:9px;width:100%;min-height:42px;
  padding:9px 15px;border:1px solid var(--mui-border);border-radius:14px;
  background:var(--mui-panel);box-shadow:var(--mui-shadow);
  color:var(--mui-text);font:inherit;text-align:left;cursor:pointer;
  transition:border-color var(--mui-dur-fast),background-color var(--mui-dur-fast);
}
.mui-wst-summary-bar:hover{
  border-color:var(--mui-border-strong);background:var(--mui-surface);
}
.mui-wst-sum-icon{
  display:inline-flex;align-items:center;justify-content:center;
  width:22px;height:22px;border-radius:7px;
  background:var(--mui-blue-soft);color:var(--mui-blue);flex:none;
}
.mui-wst-sum-text{
  font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;
  min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
}
.mui-wst-sum-dots{
  display:inline-flex;align-items:center;margin-left:2px;flex:none;
}
.mui-wst-sum-dot{
  width:11px;height:11px;border-radius:50%;
  border:1.5px solid var(--mui-panel);
  margin-left:-3px;
}
.mui-wst-sum-dot:first-child{margin-left:0}
.mui-wst-sum-chev{margin-left:auto;color:var(--mui-muted);flex:none}

.mui-wst-empty{padding:20px 16px;color:var(--mui-faint);font-size:12.5px}

.mui-wst-list{
  list-style:none;margin:0;padding:12px 15px 14px;
  display:flex;flex-direction:column;
}
.mui-wst-item{
  position:relative;padding:4px 0 12px 22px;
}
.mui-wst-item:last-child{padding-bottom:2px}

.mui-wst-gutter{
  position:absolute;left:0;top:0;bottom:0;width:14px;pointer-events:none;
}
.mui-wst-rail-seg{
  position:absolute;width:2px;background:var(--mui-rail, #83c7fe);
}
.mui-wst-node{
  position:absolute;z-index:2;width:8px;height:8px;border-radius:50%;
  background:var(--mui-blue);
  box-shadow:0 0 0 2.5px var(--mui-panel);
}
.mui-wst-node-spin{
  position:absolute;z-index:2;width:12px;height:12px;border-radius:50%;
  background:var(--mui-panel);
  display:inline-flex;align-items:center;justify-content:center;
}

.mui-wst-spinner{
  display:block;flex:none;
  animation:mui-wst-spin .95s linear infinite;
}
@keyframes mui-wst-spin{to{transform:rotate(1turn)}}

.mui-wst-body{min-width:0}
.mui-wst-query-line{
  display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:20px;
}
.mui-wst-query{
  font-family:var(--mui-mono);font-size:12.5px;font-weight:550;
  color:var(--mui-text);line-height:1.45;overflow-wrap:anywhere;
}
@media (prefers-reduced-motion: no-preference){
  .mui-wst-query.is-shimmer{
    background:linear-gradient(
      90deg,
      var(--mui-text) 0%,
      var(--mui-text) 34%,
      var(--mui-blue) 50%,
      var(--mui-text) 66%,
      var(--mui-text) 100%
    );
    background-size:220% 100%;
    -webkit-background-clip:text;
    background-clip:text;
    color:transparent;
    animation:mui-wst-shimmer 1.8s linear infinite;
  }
}
@media (forced-colors: active){
  .mui-wst-query.is-shimmer{background:none;color:CanvasText}
}
@keyframes mui-wst-shimmer{
  0%{background-position:120% 50%}
  100%{background-position:-100% 50%}
}

.mui-wst-searching-tag{
  display:inline-flex;align-items:center;gap:4px;
  font-size:11.5px;color:var(--mui-muted);font-weight:500;
}

.mui-wst-sources{
  display:flex;align-items:center;flex-wrap:wrap;gap:6px;
  margin-top:8px;padding:4px 0 2px;
}
.mui-wst-chip{
  position:relative;
  display:inline-flex;align-items:center;gap:6px;
  max-width:min(240px,100%);height:26px;padding:0 9px 0 6px;
  border-radius:8px;border:1px solid var(--mui-border);
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow-sm);
  transform-origin:left bottom;
  cursor:default;
  transition:border-color var(--mui-dur-fast),box-shadow var(--mui-dur-fast);
}
.mui-wst-sources.is-spread .mui-wst-chip{
  border-color:var(--mui-border-strong);
  box-shadow:0 3px 10px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
}
[data-theme="dark"] .mui-wst-sources.is-spread .mui-wst-chip{
  box-shadow:0 4px 12px rgba(0,0,0,.38);
}
.mui-wst-fav{
  flex:none;width:15px;height:15px;border-radius:4px;
  display:inline-flex;align-items:center;justify-content:center;
  color:#fff;font:700 9.5px/1 var(--mui-font);
}
.mui-wst-chip-title{
  min-width:0;flex:1;font-size:12px;font-weight:500;color:var(--mui-text);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-wst-chip-domain{
  flex:none;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 11px/1 var(--mui-mono);color:var(--mui-muted);
}

@container mui-wst (max-width: 320px){
  .mui-wst-fold-btn span,.mui-wst-sum-dots{display:none}
  .mui-wst-fold-btn{padding:0 6px}
}
@media (prefers-reduced-motion: reduce){
  .mui-wst-spinner{animation:none!important}
}
`;
