// @dependency motion (motion/react)
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { muiTokens, resolveLabels, muiMotion } from "./shared";
import { IconCheck } from "./icons";

export type MetroStationStatus =
  | "done"
  | "active"
  | "waiting"
  | "queued"
  | "approval"
  | "failed";

export interface MetroStation {
  id: string;
  label: string;
  status: MetroStationStatus;
  detail?: string;
  /** Shared / handoff interchange station rendered with a double-ring marker */
  shared?: boolean;
}

export interface MetroLine {
  id: string;
  name: string;
  color?: string;
  stations: MetroStation[];
}

export interface AgentMetroMapLabels {
  title?: string;
  mapAria?: string;
  linesSummary?: (lineCount: number, activeCount: number) => string;
  statusDone?: string;
  statusActive?: string;
  statusWaiting?: string;
  statusQueued?: string;
  statusApproval?: string;
  statusFailed?: string;
  sharedTag?: string;
  approve?: string;
  approveAria?: (lineName: string, stationLabel: string) => string;
  lineFocusAria?: (lineName: string, doneCount: number, totalCount: number) => string;
  stationAria?: (
    lineName: string,
    stationLabel: string,
    statusLabel: string,
    shared: boolean,
    detail?: string,
  ) => string;
  legendDone?: string;
  legendActive?: string;
  legendApproval?: string;
  legendQueued?: string;
  legendShared?: string;
  empty?: string;
  approvedAnnouncement?: (lineName: string, stationLabel: string) => string;
}

export interface AgentMetroMapProps {
  lines?: MetroLine[];
  onApprove?: (lineId: string, stationId: string) => void;
  labels?: AgentMetroMapLabels;
}

const DEFAULT_LABELS: Required<AgentMetroMapLabels> = {
  title: "Agent Metro",
  mapAria: "Multi-agent workflow metro map",
  linesSummary: (lineCount, activeCount) =>
    activeCount > 0
      ? `${lineCount} ${lineCount === 1 ? "line" : "lines"} · ${activeCount} active`
      : `${lineCount} ${lineCount === 1 ? "line" : "lines"}`,
  statusDone: "Done",
  statusActive: "Active",
  statusWaiting: "Waiting",
  statusQueued: "Queued",
  statusApproval: "Needs approval",
  statusFailed: "Failed",
  sharedTag: "Handoff",
  approve: "Approve",
  approveAria: (lineName, stationLabel) => `Approve ${stationLabel} on ${lineName}`,
  lineFocusAria: (lineName, doneCount, totalCount) =>
    `${lineName} line, ${doneCount} of ${totalCount} stations done`,
  stationAria: (lineName, stationLabel, statusLabel, shared, detail) =>
    `${lineName} — ${stationLabel}: ${statusLabel}${shared ? ", shared handoff station" : ""}${detail ? ` (${detail})` : ""}`,
  legendDone: "Done",
  legendActive: "Active",
  legendApproval: "Approval",
  legendQueued: "Queued",
  legendShared: "Handoff",
  empty: "No agent lines scheduled",
  approvedAnnouncement: (lineName, stationLabel) =>
    `Approved ${stationLabel} on ${lineName}`,
};

const DEFAULT_LINE_COLORS = [
  "var(--mui-mm-line-0)",
  "var(--mui-mm-line-1)",
  "var(--mui-mm-line-2)",
  "var(--mui-mm-line-3)",
];

const DEFAULT_LINES: MetroLine[] = [
  {
    id: "research",
    name: "Research",
    stations: [
      { id: "scan", label: "Scan repo", status: "done", detail: "14 files" },
      { id: "trace", label: "Trace APIs", status: "done", detail: "3 routes" },
      { id: "handoff-spec", label: "Spec handoff", status: "done", shared: true, detail: "→ Code" },
      { id: "cite", label: "Cite docs", status: "done", detail: "4 refs" },
    ],
  },
  {
    id: "code",
    name: "Code",
    stations: [
      { id: "handoff-spec", label: "Spec handoff", status: "done", shared: true, detail: "From Research" },
      { id: "patch", label: "Edit limiter", status: "done", detail: "+84 −12" },
      { id: "test", label: "Run tests", status: "active", detail: "285 / 285" },
      { id: "handoff-pr", label: "PR handoff", status: "queued", shared: true, detail: "→ Review" },
    ],
  },
  {
    id: "review",
    name: "Review",
    stations: [
      { id: "diff", label: "Diff audit", status: "done", detail: "0 issues" },
      { id: "sandbox", label: "Egress check", status: "done", detail: "Sandbox OK" },
      { id: "gate", label: "Release gate", status: "approval", detail: "Tag v0.5.0" },
      { id: "publish", label: "Publish", status: "queued", detail: "npm & tag" },
    ],
  },
];

// Integer-pixel track geometry to avoid half-pixel seams across DPRs
const LEAD_W = 24;
const COL_W = 124;
const TRACK_H = 44;
const TRACK_Y = 22;
const TURN_R = 8;
const EASE_OUT = muiMotion.ease.out;

const stationCenterX = (index: number) => LEAD_W + index * COL_W + COL_W / 2;
const makeStationKey = (lineId: string, stationId: string) => `${lineId}\0${stationId}`;

function isReached(status: MetroStationStatus): boolean {
  return status === "done" || status === "active" || status === "approval" || status === "failed";
}

function HumanGateIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="7.5" r="3.5" />
      <path d="M5.5 19.5c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8" />
    </svg>
  );
}

export function AgentMetroMap({
  lines = DEFAULT_LINES,
  onApprove,
  labels,
}: AgentMetroMapProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const routeBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [hoveredLineId, setHoveredLineId] = useState<string | null>(null);
  const [focusedLineId, setFocusedLineId] = useState<string | null>(null);
  const [pinnedLineId, setPinnedLineId] = useState<string | null>(null);
  const [optimisticDone, setOptimisticDone] = useState<Record<string, boolean>>({});
  const [announce, setAnnounce] = useState("");
  const prevStatusRef = useRef<Record<string, MetroStationStatus>>({});

  // Sync optimistic state with props: props remain authoritative whenever status changes
  useEffect(() => {
    const nextMap: Record<string, MetroStationStatus> = {};
    for (const line of lines) {
      for (const st of line.stations) {
        nextMap[makeStationKey(line.id, st.id)] = st.status;
      }
    }
    setOptimisticDone((prev) => {
      let changed = false;
      const cleaned: Record<string, boolean> = {};
      for (const key of Object.keys(prev)) {
        const curStatus = nextMap[key];
        const prevStatus = prevStatusRef.current[key];
        const resetToApproval = prevStatus !== undefined && prevStatus !== "approval" && curStatus === "approval";
        if (curStatus === "approval" && !resetToApproval) {
          cleaned[key] = true;
        } else {
          changed = true;
        }
      }
      return changed ? cleaned : prev;
    });
    prevStatusRef.current = nextMap;
  }, [lines]);

  useEffect(() => {
    if (pinnedLineId && !lines.some((l) => l.id === pinnedLineId)) {
      setPinnedLineId(null);
    }
  }, [lines, pinnedLineId]);

  const statusText = useMemo<Record<MetroStationStatus, string>>(
    () => ({
      done: L.statusDone,
      active: L.statusActive,
      waiting: L.statusWaiting,
      queued: L.statusQueued,
      approval: L.statusApproval,
      failed: L.statusFailed,
    }),
    [L],
  );

  const resolvedLines = useMemo(
    () =>
      lines.map((line, idx) => ({
        ...line,
        resolvedColor: line.color || DEFAULT_LINE_COLORS[idx % DEFAULT_LINE_COLORS.length],
        stations: line.stations.map((st) => {
          const key = makeStationKey(line.id, st.id);
          const effectiveStatus: MetroStationStatus =
            st.status === "approval" && optimisticDone[key] ? "done" : st.status;
          return { ...st, effectiveStatus };
        }),
      })),
    [lines, optimisticDone],
  );

  const sharedLineIndices = useMemo(() => {
    const indices: number[] = [];
    resolvedLines.forEach((line, idx) => {
      if (line.stations.some((s) => s.shared)) indices.push(idx);
    });
    return indices;
  }, [resolvedLines]);

  const activeStationCount = useMemo(
    () =>
      resolvedLines.reduce(
        (acc, line) =>
          acc + line.stations.filter((s) => s.effectiveStatus === "active" || s.effectiveStatus === "approval").length,
        0,
      ),
    [resolvedLines],
  );

  const maxStationCols = useMemo(
    () => resolvedLines.reduce((max, line) => Math.max(max, line.stations.length), 0),
    [resolvedLines],
  );

  const spotlightLineId = hoveredLineId ?? focusedLineId ?? pinnedLineId;

  const handleApprove = (line: MetroLine, station: MetroStation) => {
    if (!onApprove) return;
    const key = makeStationKey(line.id, station.id);
    const hadFocusInside = Boolean(rootRef.current?.contains(document.activeElement));
    setOptimisticDone((prev) => ({ ...prev, [key]: true }));
    setAnnounce(L.approvedAnnouncement(line.name, station.label));
    onApprove(line.id, station.id);
    if (hadFocusInside) {
      window.requestAnimationFrame(() => {
        routeBtnRefs.current.get(line.id)?.focus({ preventScroll: true });
      });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="mui-anim mui-mm"
        role="group"
        aria-label={L.mapAria}
      >
        <style>{muiTokens + css}</style>
        <span className="mui-mm-sr" role="status" aria-live="polite">
          {announce}
        </span>

        <div className="mui-mm-head">
          <span className="mui-mm-title">{L.title}</span>
          <span className="mui-mm-meta">
            {activeStationCount > 0 && <i className="mui-mm-live-dot" aria-hidden="true" />}
            <span>{L.linesSummary(resolvedLines.length, activeStationCount)}</span>
          </span>
        </div>

        {resolvedLines.length === 0 ? (
          <div className="mui-mm-empty">{L.empty}</div>
        ) : (
          <div className="mui-mm-scroll">
            <div
              className="mui-mm-rows"
              style={{ minWidth: 136 + LEAD_W + Math.max(maxStationCols, 1) * COL_W + 20 }}
            >
              {resolvedLines.map((line, lineIdx) => {
                const isDimmed = spotlightLineId !== null && spotlightLineId !== line.id;
                const isHighlighted = spotlightLineId === line.id;
                const doneCount = line.stations.filter((s) => s.effectiveStatus === "done").length;
                const stCount = line.stations.length;
                const svgW = LEAD_W + Math.max(stCount, 1) * COL_W + 16;
                const firstCx = stCount > 0 ? stationCenterX(0) : LEAD_W + 32;
                const firstActive = stCount > 0 && isReached(line.stations[0].effectiveStatus);
                const hasSharedAbove = sharedLineIndices.some((i) => i < lineIdx);
                const hasSharedBelow = sharedLineIndices.some((i) => i > lineIdx);

                return (
                  <motion.div
                    key={line.id}
                    className={`mui-mm-row${isDimmed ? " is-dim" : ""}${isHighlighted ? " is-focus" : ""}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: isDimmed ? 0.36 : 1, y: 0 }}
                    transition={{
                      opacity: { duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT },
                      y: { duration: reduceMotion ? 0 : 0.24, delay: reduceMotion ? 0 : lineIdx * 0.05, ease: EASE_OUT },
                    }}
                    onMouseEnter={() => setHoveredLineId(line.id)}
                    onMouseLeave={() => setHoveredLineId((cur) => (cur === line.id ? null : cur))}
                    onFocusCapture={() => setFocusedLineId(line.id)}
                    onBlurCapture={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setFocusedLineId((cur) => (cur === line.id ? null : cur));
                      }
                    }}
                  >
                    <div className="mui-mm-line-col">
                      <button
                        ref={(el) => {
                          if (el) routeBtnRefs.current.set(line.id, el);
                          else routeBtnRefs.current.delete(line.id);
                        }}
                        type="button"
                        className={`mui-mm-route${pinnedLineId === line.id ? " is-pinned" : ""}`}
                        aria-pressed={pinnedLineId === line.id}
                        aria-label={L.lineFocusAria(line.name, doneCount, stCount)}
                        onClick={() => setPinnedLineId((cur) => (cur === line.id ? null : line.id))}
                      >
                        <span
                          className="mui-mm-route-bar"
                          style={{ background: line.resolvedColor }}
                          aria-hidden="true"
                        />
                        <span className="mui-mm-route-text">
                          <span className="mui-mm-route-name">{line.name}</span>
                          <span className="mui-mm-route-count">
                            {doneCount}/{stCount}
                          </span>
                        </span>
                      </button>
                    </div>

                    <div className="mui-mm-track-col" style={{ width: svgW }}>
                      <div className="mui-mm-rail-strip" style={{ width: svgW, height: TRACK_H }}>
                        <svg
                          className="mui-mm-svg"
                          width={svgW}
                          height={TRACK_H}
                          viewBox={`0 0 ${svgW} ${TRACK_H}`}
                          aria-hidden="true"
                        >
                          {/* Origin terminal cap & integer-pixel rounded turn into main trunk */}
                          <circle
                            cx={8}
                            cy={8}
                            r={2.5}
                            fill={firstActive ? line.resolvedColor : "var(--mui-border-strong)"}
                          />
                          <path
                            d={`M 8 8 V ${TRACK_Y - TURN_R} A ${TURN_R} ${TURN_R} 0 0 0 ${8 + TURN_R} ${TRACK_Y} H ${firstCx}`}
                            fill="none"
                            stroke={firstActive ? line.resolvedColor : "var(--mui-border-strong)"}
                            strokeWidth={firstActive ? 4 : 2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeDasharray={firstActive ? undefined : "4 4"}
                          />

                          {/* Station-to-station segments & rounded interchange transfer spurs */}
                          {line.stations.map((st, sIdx) => {
                            const cx = stationCenterX(sIdx);
                            const next = line.stations[sIdx + 1];
                            const nextCx = next ? stationCenterX(sIdx + 1) : null;
                            const segSolid =
                              next !== undefined &&
                              st.effectiveStatus === "done" &&
                              isReached(next.effectiveStatus);

                            return (
                              <g key={st.id}>
                                {st.shared && hasSharedAbove && (
                                  <path
                                    d={`M ${cx - 16} 0 V ${TRACK_Y - TURN_R} A ${TURN_R} ${TURN_R} 0 0 0 ${cx - 16 + TURN_R} ${TRACK_Y} H ${cx}`}
                                    fill="none"
                                    stroke="var(--mui-border-strong)"
                                    strokeWidth={2}
                                    strokeDasharray="3 3"
                                  />
                                )}
                                {st.shared && (hasSharedBelow || resolvedLines.length === 1) && (
                                  <path
                                    d={`M ${cx} ${TRACK_Y} H ${cx + 16 - TURN_R} A ${TURN_R} ${TURN_R} 0 0 1 ${cx + 16} ${TRACK_Y + TURN_R} V ${resolvedLines.length === 1 ? 38 : TRACK_H}`}
                                    fill="none"
                                    stroke="var(--mui-border-strong)"
                                    strokeWidth={2}
                                    strokeDasharray="3 3"
                                  />
                                )}
                                {nextCx !== null && (
                                  <line
                                    x1={cx}
                                    y1={TRACK_Y}
                                    x2={nextCx}
                                    y2={TRACK_Y}
                                    stroke={segSolid ? line.resolvedColor : "var(--mui-border-strong)"}
                                    strokeWidth={segSolid ? 4 : 2}
                                    strokeLinecap="round"
                                    strokeDasharray={segSolid ? undefined : "4 4"}
                                  />
                                )}
                              </g>
                            );
                          })}
                        </svg>

                        {/* Train micro-motion capsule gliding along the track into active stations */}
                        {line.stations.map((st, sIdx) => {
                          if (st.effectiveStatus !== "active") return null;
                          const cx = stationCenterX(sIdx);
                          const startX = sIdx > 0 ? stationCenterX(sIdx - 1) + 16 : 18;
                          const endX = cx - 15;
                          const travelStart = Math.max(startX, endX - 38);
                          return (
                            <motion.span
                              key={`train-${st.id}`}
                              className="mui-mm-train"
                              style={{
                                top: TRACK_Y - 3,
                                left: 0,
                                background: line.resolvedColor,
                                boxShadow: "0 0 0 2px var(--mui-panel)",
                              }}
                              aria-hidden="true"
                              initial={{ x: reduceMotion ? endX - 5 : travelStart, opacity: reduceMotion ? 1 : 0.35 }}
                              animate={
                                reduceMotion
                                  ? { x: endX - 5, opacity: 1 }
                                  : {
                                      x: [travelStart, endX - 4, travelStart],
                                      opacity: [0.45, 1, 0.45],
                                    }
                              }
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
                              }
                            />
                          );
                        })}

                        {/* Station markers anchored to exact integer centers */}
                        {line.stations.map((st, sIdx) => {
                          const cx = stationCenterX(sIdx);
                          const stStatus = st.effectiveStatus;
                          const aria = L.stationAria(
                            line.name,
                            st.label,
                            statusText[stStatus],
                            Boolean(st.shared),
                            st.detail,
                          );

                          return (
                            <div
                              key={st.id}
                              className={`mui-mm-node-wrap status-${stStatus}${st.shared ? " is-shared" : ""}`}
                              style={{
                                left: cx,
                                top: TRACK_Y,
                                ["--mui-mm-color" as string]: line.resolvedColor,
                              }}
                              role="img"
                              aria-label={aria}
                            >
                              {stStatus === "active" && !reduceMotion && (
                                <motion.span
                                  className="mui-mm-pulse"
                                  aria-hidden="true"
                                  animate={{ scale: [1, 1.85, 1], opacity: [0.5, 0, 0.5] }}
                                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                                />
                              )}

                              {st.shared && <span className="mui-mm-shared-ring" aria-hidden="true" />}

                              <motion.span
                                layout={false}
                                key={`${st.id}-${stStatus}`}
                                className={`mui-mm-dot status-${stStatus}`}
                                initial={reduceMotion ? false : { scale: 0.8 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
                              >
                                {stStatus === "approval" && <HumanGateIcon size={12} />}
                                {stStatus === "failed" && (
                                  <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true">
                                    <path
                                      d="M2.2 2.2 7.8 7.8M7.8 2.2 2.2 7.8"
                                      stroke="#fff"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                )}
                              </motion.span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Station captions & inline human approval gate buttons */}
                      <div className="mui-mm-stations" style={{ paddingLeft: LEAD_W }}>
                        {line.stations.map((st) => {
                          const stStatus = st.effectiveStatus;
                          return (
                            <div
                              key={st.id}
                              className={`mui-mm-station-cell status-${stStatus}`}
                              style={{ width: COL_W }}
                            >
                              <span className="mui-mm-st-label">{st.label}</span>
                              {st.shared && !/handoff|交接/i.test(st.label) && (
                                <span className="mui-mm-st-shared">{L.sharedTag}</span>
                              )}
                              {st.detail && <span className="mui-mm-st-detail">{st.detail}</span>}
                              <AnimatePresence initial={false}>
                                {stStatus === "approval" && (
                                  <motion.div
                                    key="approve-wrap"
                                    className="mui-mm-approve-wrap"
                                    initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -2 }}
                                    transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE_OUT }}
                                  >
                                    <button
                                      type="button"
                                      className="mui-mm-approve-btn"
                                      disabled={!onApprove}
                                      aria-label={L.approveAria(line.name, st.label)}
                                      onClick={() => handleApprove(line, st)}
                                    >
                                      <IconCheck size={11} />
                                      <span>{L.approve}</span>
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mui-mm-legend" aria-hidden="true">
          <span className="mui-mm-leg-item">
            <i className="mui-mm-leg-dot done" />
            <span>{L.legendDone}</span>
          </span>
          <span className="mui-mm-leg-item">
            <i className="mui-mm-leg-dot active" />
            <span>{L.legendActive}</span>
          </span>
          <span className="mui-mm-leg-item">
            <i className="mui-mm-leg-dot approval">
              <HumanGateIcon size={10} />
            </i>
            <span>{L.legendApproval}</span>
          </span>
          <span className="mui-mm-leg-item">
            <i className="mui-mm-leg-dot queued" />
            <span>{L.legendQueued}</span>
          </span>
          <span className="mui-mm-leg-item shared">
            <i className="mui-mm-leg-dot shared-ring" />
            <span>{L.legendShared}</span>
          </span>
        </div>
      </div>
    </MotionConfig>
  );
}

const css = `
.mui-mm,.mui-mm *{box-sizing:border-box}
.mui-mm{
  --mui-mm-line-0:#2563eb;
  --mui-mm-line-1:#334155;
  --mui-mm-line-2:#0f766e;
  --mui-mm-line-3:#b45309;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13px/1.45 var(--mui-font);
  color:var(--mui-text);
  overflow:hidden;
}
[data-theme="dark"] .mui-mm{
  --mui-mm-line-0:#60a5fa;
  --mui-mm-line-1:#94a3b8;
  --mui-mm-line-2:#2dd4bf;
  --mui-mm-line-3:#f59e0b;
}
.mui-mm-sr{
  position:absolute;width:1px;height:1px;margin:-1px;padding:0;
  overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;
}

.mui-mm-head{
  display:flex;align-items:center;gap:8px;padding:11px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mm-title{font-size:13px;font-weight:600}
.mui-mm-meta{
  margin-left:auto;display:inline-flex;align-items:center;gap:6px;
  font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;
}
.mui-mm-live-dot{
  width:6px;height:6px;border-radius:50%;background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-live-dot{animation:mui-mm-blink 1.5s ease-in-out infinite}
}
@keyframes mui-mm-blink{0%,100%{opacity:1}50%{opacity:.35}}

.mui-mm-empty{padding:24px 16px;text-align:center;color:var(--mui-faint);font-size:12.5px}

.mui-mm-scroll{
  overflow-x:auto;
  overscroll-behavior-x:contain;
  -webkit-overflow-scrolling:touch;
  scrollbar-width:thin;
}
.mui-mm-rows{display:flex;flex-direction:column}

.mui-mm-row{
  display:flex;align-items:flex-start;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-panel);
  transition:filter var(--mui-dur-base) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mm-row:last-child{border-bottom:0}
.mui-mm-row.is-dim{filter:grayscale(.82)}
.mui-mm-row.is-focus{background:var(--mui-surface)}

.mui-mm-line-col{
  position:sticky;left:0;z-index:3;
  flex:none;width:136px;padding:11px 10px 11px 14px;
  background:inherit;
}
.mui-mm-route{
  display:flex;align-items:center;gap:8px;width:100%;min-height:32px;
  padding:5px 8px;border:1px solid transparent;border-radius:9px;
  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast);
}
.mui-mm-route:hover{background:var(--mui-surface-2)}
.mui-mm-route.is-pinned{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mm-route:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:-2px;
}
.mui-mm-route-bar{
  flex:none;width:4px;height:18px;border-radius:99px;
}
.mui-mm-route-text{
  min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;
}
.mui-mm-route-name{
  font-size:12.5px;font-weight:600;line-height:1.2;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-route-count{
  font:500 11px/1.2 var(--mui-mono);color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

.mui-mm-track-col{flex:none;padding:4px 16px 12px 0}
.mui-mm-rail-strip{position:relative}
.mui-mm-svg{position:absolute;left:0;top:0;display:block;pointer-events:none}

.mui-mm-train{
  position:absolute;z-index:1;width:10px;height:6px;border-radius:99px;
  pointer-events:none;
}

.mui-mm-node-wrap{
  position:absolute;z-index:2;width:0;height:0;
  display:flex;align-items:center;justify-content:center;
}
.mui-mm-pulse{
  position:absolute;width:16px;height:16px;border-radius:50%;
  background:var(--mui-mm-color);pointer-events:none;
}
.mui-mm-shared-ring{
  position:absolute;width:22px;height:22px;border-radius:50%;
  background:var(--mui-panel);
  border:2px solid var(--mui-text);
  box-shadow:0 0 0 2px var(--mui-panel);
  pointer-events:none;
}
.mui-mm-node-wrap.status-queued .mui-mm-shared-ring,
.mui-mm-node-wrap.status-waiting .mui-mm-shared-ring{
  border-color:var(--mui-border-strong);
}
.mui-mm-node-wrap.status-approval.is-shared .mui-mm-shared-ring{
  width:28px;height:28px;border-color:var(--mui-amber);
}

.mui-mm-dot{
  position:relative;display:inline-flex;align-items:center;justify-content:center;
  width:12px;height:12px;border-radius:50%;
  background:var(--mui-panel);
  box-shadow:0 0 0 2px var(--mui-panel);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot{
  width:10px;height:10px;box-shadow:none;
}
.mui-mm-dot.status-done{
  background:var(--mui-mm-color);
}
.mui-mm-dot.status-active{
  width:14px;height:14px;
  background:var(--mui-mm-color);
  border:2.5px solid var(--mui-panel);
  box-shadow:0 0 0 2px var(--mui-mm-color);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot.status-active{
  width:10px;height:10px;border:0;box-shadow:none;
}
.mui-mm-dot.status-waiting{
  border:2px dashed var(--mui-amber);
  background:var(--mui-amber-soft);
}
.mui-mm-dot.status-queued{
  border:2px solid var(--mui-border-strong);
  background:var(--mui-panel);
}
.mui-mm-dot.status-approval{
  width:22px;height:22px;
  border:1.5px solid var(--mui-amber);
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
}
.mui-mm-node-wrap.is-shared .mui-mm-dot.status-approval{
  width:20px;height:20px;
}
.mui-mm-dot.status-failed{
  width:15px;height:15px;
  background:var(--mui-red);
  color:#fff;
}

.mui-mm-stations{display:flex;align-items:flex-start}
.mui-mm-station-cell{
  flex:none;padding:0 8px;display:flex;flex-direction:column;
  align-items:center;text-align:center;gap:2px;
}
.mui-mm-st-label{
  max-width:100%;font-size:12px;font-weight:550;line-height:1.3;
  color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-station-cell.status-queued .mui-mm-st-label,
.mui-mm-station-cell.status-waiting .mui-mm-st-label{
  color:var(--mui-muted);font-weight:500;
}
.mui-mm-station-cell.status-approval .mui-mm-st-label{
  color:var(--mui-text);font-weight:600;
}
.mui-mm-station-cell.status-failed .mui-mm-st-label{
  color:var(--mui-red);font-weight:600;
}
.mui-mm-st-shared{
  display:inline-flex;align-items:center;height:16px;padding:0 6px;
  border-radius:99px;background:var(--mui-surface-2);
  border:1px solid var(--mui-border);
  font-size:10px;font-weight:600;color:var(--mui-muted);line-height:1;
}
.mui-mm-st-detail{
  max-width:100%;font-size:11px;line-height:1.3;color:var(--mui-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}

.mui-mm-approve-wrap{margin-top:4px}
.mui-mm-approve-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  min-height:24px;padding:0 9px;border-radius:7px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 48%,var(--mui-border));
  background:var(--mui-amber-soft);color:var(--mui-text);
  font:600 11.5px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-mm-approve-btn svg{color:var(--mui-amber);flex:none}
.mui-mm-approve-btn:hover:not(:disabled){
  background:color-mix(in srgb,var(--mui-amber) 22%,var(--mui-amber-soft));
  border-color:var(--mui-amber);
}
.mui-mm-approve-btn:active:not(:disabled){transform:scale(.97)}
.mui-mm-approve-btn:disabled{opacity:.55;cursor:default}
.mui-mm-approve-btn:focus-visible{
  outline:2px solid var(--mui-blue);outline-offset:2px;
}

.mui-mm-legend{
  display:flex;align-items:center;gap:14px;flex-wrap:wrap;
  padding:9px 16px;border-top:1px solid var(--mui-border);
  background:var(--mui-surface);font-size:11.5px;color:var(--mui-muted);
}
.mui-mm-leg-item{display:inline-flex;align-items:center;gap:6px}
.mui-mm-leg-item.shared{margin-left:auto}
.mui-mm-leg-dot{
  display:inline-flex;align-items:center;justify-content:center;
  width:9px;height:9px;border-radius:50%;flex:none;
}
.mui-mm-leg-dot.done{background:var(--mui-blue)}
.mui-mm-leg-dot.active{
  background:var(--mui-blue);
  box-shadow:0 0 0 2.5px var(--mui-blue-soft);
}
.mui-mm-leg-dot.approval{
  width:15px;height:15px;border:1.5px solid var(--mui-amber);
  background:var(--mui-amber-soft);color:var(--mui-amber);
}
.mui-mm-leg-dot.queued{
  border:1.8px solid var(--mui-border-strong);background:var(--mui-panel);
}
.mui-mm-leg-dot.shared-ring{
  width:13px;height:13px;border:1.6px solid var(--mui-text);
  background:var(--mui-panel);position:relative;
}
.mui-mm-leg-dot.shared-ring::after{
  content:"";width:5px;height:5px;border-radius:50%;background:var(--mui-text);
}

@media (prefers-reduced-motion: reduce){
  .mui-mm-approve-btn:active:not(:disabled){transform:none}
}
`;
