// @dependency motion (motion/react)
import { useId, useEffect, useMemo, useRef, useState, useLayoutEffect, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useIsPresent } from "motion/react";
import { ComponentStyles, cssEase, usePendingAction, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import { IconCheck } from "./icons";
import { AgentStyles, Inspector, AgentMark as Mark } from "./agent-ui";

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
  /** Shared / handoff interchange station marked with a double ring. Use the same id on adjacent lines to connect them. */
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
  approvalsSummary?: (count: number) => string;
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
  approvalWaiting?: string;
  approvalFailed?: string;
  approvedAnnouncement?: (lineName: string, stationLabel: string) => string;
}

export interface LinearMetroProps {
  lines?: MetroLine[];
  /**
   * Return true, "accepted" or a promise that resolves to confirm. Return false or reject to allow
   * a retry. A synchronous callback that returns nothing waits for a new station status.
   */
  onApprove?: (lineId: string, stationId: string) => unknown;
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
  approvalsSummary: (count) => `${count} pending approval`,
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
  approvalWaiting: "Awaiting confirmation…",
  approvalFailed: "Approval failed. Try again.",
  approvedAnnouncement: (lineName, stationLabel) =>
    `Approved ${stationLabel} on ${lineName}`,
};

const DEFAULT_LINE_COLORS = [
  "var(--mui-mm-line-0)",
  "var(--mui-mm-line-1)",
  "var(--mui-mm-line-2)",
  "var(--mui-mm-line-3)",
];

const DEFAULT_LINES: MetroLine[] = [];

// Integer-pixel track geometry to avoid half-pixel seams across DPRs
const LEAD_W = 24;
const COL_W = 124;
const TRACK_TOP = 4;
const TRACK_H = 44;
const TRACK_Y = 22;
const TURN_R = 8;
const EASE_OUT = muiMotion.ease.out;

const stationCenterX = (index: number) => LEAD_W + index * COL_W + COL_W / 2;
const makeStationKey = (lineId: string, stationId: string) => JSON.stringify([lineId, stationId]);

// One continuous stroke per handoff keeps the dash spacing through every bend.
// Only the straight run in the caption gutter grows when a row gets taller.
function handoffPath(from: number, to: number, height: number) {
  const gutter = from + (to < from ? -1 : 1) * COL_W / 2;
  const top = 18;
  const bottom = height - TRACK_TOP - TRACK_Y - 10;
  const r = 6;
  const dx = Math.sign(gutter - from) * r;
  const endDx = Math.sign(to - gutter) * r;
  return [
    `M ${from} 0 V ${top - r} Q ${from} ${top} ${from + dx} ${top}`,
    `H ${gutter - dx} Q ${gutter} ${top} ${gutter} ${top + r}`,
    `V ${bottom - r} Q ${gutter} ${bottom} ${gutter + endDx} ${bottom}`,
    `H ${to - endDx} Q ${to} ${bottom} ${to} ${bottom + r} V ${height}`,
  ].join(" ");
}

function Handoffs({ links }: { links: { id: string; from: number; to: number }[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const svg = ref.current!;
    if (typeof ResizeObserver === "undefined") {
      setHeight(svg.clientHeight);
      return;
    }
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={ref} className="mui-mm-handoffs" style={{ top: TRACK_TOP + TRACK_Y }}
      width="100%" height="100%" aria-hidden="true" fill="none" stroke="var(--mui-faint)"
      strokeWidth={1.5} strokeDasharray="3 4" strokeLinecap="round">
      {height > 0 && links.map(({ id, from, to }) => (
        <path key={id} className="mui-mm-transfer" d={handoffPath(from, to, height)} />
      ))}
    </svg>
  );
}

function ApprovalGate({ line, station, labels, onApprove, onAccepted }: {
  line: MetroLine;
  station: MetroStation;
  labels: Required<AgentMetroMapLabels>;
  onApprove: LinearMetroProps["onApprove"];
  onAccepted: (button: HTMLButtonElement) => void;
}) {
  const { busy, failed, waiting, run } = usePendingAction({ until: station.status });
  const held = busy || waiting;
  const present = useIsPresent();
  const live = useRef(present);
  useEffect(() => { live.current = present; }, [present]);
  return (
    <>
      <button
        type="button"
        className="mui-mm-approve-btn"
        disabled={!onApprove || !present}
        aria-busy={busy}
        aria-disabled={held || !onApprove || !present}
        aria-label={labels.approveAria(line.name, station.label)}
        onClick={(event) => {
          if (!onApprove || held) return;
          const button = event.currentTarget;
          void run(() => onApprove(line.id, station.id), () => {
            if (live.current) onAccepted(button);
          });
        }}
      >
        <IconCheck size={11} />
        <span>{labels.approve}</span>
      </button>
      {waiting && <span role="status" className="mui-mm-approve-note">{labels.approvalWaiting}</span>}
      {failed && <span role="alert" className="mui-action-error">{labels.approvalFailed}</span>}
    </>
  );
}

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

function LinearMetro({
  lines = DEFAULT_LINES,
  onApprove,
  labels,
}: LinearMetroProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const routeBtnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [hoveredLineId, setHoveredLineId] = useState<string | null>(null);
  const [focusedLineId, setFocusedLineId] = useState<string | null>(null);
  const [pinnedLineId, setPinnedLineId] = useState<string | null>(null);
  const [approved, setApproved] = useState(() => new Set<string>());
  const [announce, setAnnounce] = useState("");

  // A status change or removal resets the local receipt for a future gate.
  useEffect(() => {
    setApproved((prev) => {
      if (!prev.size) return prev;
      const next = new Set<string>();
      for (const line of lines) {
        for (const station of line.stations) {
          const key = makeStationKey(line.id, station.id);
          if (station.status === "approval" && prev.has(key)) next.add(key);
        }
      }
      return next.size === prev.size ? prev : next;
    });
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
            st.status === "approval" && approved.has(key) ? "done" : st.status;
          return { ...st, effectiveStatus };
        }),
      })),
    [lines, approved],
  );

  const countStations = (status: MetroStation["status"]) => resolvedLines.reduce(
    (total, line) => total + line.stations.filter(st => st.effectiveStatus === status).length, 0,
  );
  const activeStationCount = countStations("active");
  const approvalCount = countStations("approval");

  const maxStationCols = useMemo(
    () => resolvedLines.reduce((max, line) => Math.max(max, line.stations.length), 0),
    [resolvedLines],
  );

  const spotlightLineId = hoveredLineId ?? focusedLineId ?? pinnedLineId;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="mui-anim mui-mm"
        role="group"
        aria-label={L.mapAria}
      >
        <ComponentStyles name="AgentMetroMap" css={css} />
        <span className="mui-mm-sr" role="status" aria-live="polite">
          {announce}
        </span>

        <div className="mui-mm-head">
          <span className="mui-mm-title">{L.title}</span>
          <span className="mui-mm-meta">
            {activeStationCount > 0 && <i className="mui-mm-live-dot" aria-hidden="true" />}
            <span>{L.linesSummary(resolvedLines.length, activeStationCount)}</span>
            {approvalCount > 0 && <span>· {L.approvalsSummary(approvalCount)}</span>}
          </span>
        </div>

        {resolvedLines.length === 0 ? (
          <div className="mui-mm-empty">{L.empty}</div>
        ) : (
          <div className="mui-mm-scroll">
            <motion.div
              className="mui-mm-rows"
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : muiMotion.duration.slow, ease: EASE_OUT }}
              style={{ minWidth: `calc(var(--mui-mm-route-width) + ${LEAD_W + Math.max(maxStationCols, 1) * COL_W + 16}px)` }}
            >
              {resolvedLines.map((line, lineIdx) => {
                const isDimmed = spotlightLineId !== null && spotlightLineId !== line.id;
                const isHighlighted = spotlightLineId === line.id;
                const doneCount = line.stations.filter((s) => s.effectiveStatus === "done").length;
                const stCount = line.stations.length;
                const svgW = LEAD_W + Math.max(stCount, 1) * COL_W + 16;
                const firstCx = stCount > 0 ? stationCenterX(0) : LEAD_W + 32;
                const firstActive = stCount > 0 && isReached(line.stations[0].effectiveStatus);
                const following = resolvedLines[lineIdx + 1];
                const links = line.stations.flatMap((st, i) => {
                  if (!st.shared || !following) return [];
                  const target = following.stations.findIndex(peer => peer.shared && peer.id === st.id);
                  return target < 0 ? [] : [{ id: st.id, from: stationCenterX(i), to: stationCenterX(target) }];
                });

                return (
                  <div
                    key={line.id}
                    className={`mui-mm-row${isDimmed ? " is-dim" : ""}${isHighlighted ? " is-focus" : ""}`}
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
                        aria-description={L.lineFocusAria(line.name, doneCount, stCount)}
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

                    <div className="mui-mm-track-col" style={{ width: svgW, paddingTop: TRACK_TOP }}>
                      {links.length > 0 && <Handoffs links={links} />}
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

                          {line.stations.map((st, sIdx) => {
                            const next = line.stations[sIdx + 1];
                            if (!next) return null;
                            const solid = st.effectiveStatus === "done" && isReached(next.effectiveStatus);
                            return (
                              <line
                                key={st.id}
                                x1={stationCenterX(sIdx)}
                                y1={TRACK_Y}
                                x2={stationCenterX(sIdx + 1)}
                                y2={TRACK_Y}
                                stroke={solid ? line.resolvedColor : "var(--mui-border-strong)"}
                                strokeWidth={solid ? 4 : 2}
                                strokeLinecap="round"
                                strokeDasharray={solid ? undefined : "4 4"}
                              />
                            );
                          })}
                        </svg>

                        {/* Travel only on the solid approach, resetting while invisible. */}
                        {line.stations.map((st, sIdx) => {
                          if (reduceMotion || st.effectiveStatus !== "active") return null;
                          if (sIdx > 0 && line.stations[sIdx - 1].effectiveStatus !== "done") return null;
                          const from = sIdx > 0 ? stationCenterX(sIdx - 1) + 16 : LEAD_W;
                          const to = stationCenterX(sIdx) - 16;
                          return (
                            <span
                              key={`train-${st.id}`}
                              className="mui-mm-train"
                              style={{
                                top: TRACK_Y,
                                left: from,
                                color: line.resolvedColor,
                                ["--mui-mm-travel" as string]: `${to - from}px`,
                              }}
                              aria-hidden="true"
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
                                transition={{ duration: reduceMotion ? 0 : muiMotion.duration.base, ease: EASE_OUT }}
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
                              {st.shared && <span className="mui-mm-st-shared">{L.sharedTag}</span>}
                              {st.detail && <span className="mui-mm-st-detail">{st.detail}</span>}
                              <AnimatePresence initial={false}>
                                {stStatus === "approval" && (
                                  <motion.div
                                    key="approve-wrap"
                                    className="mui-mm-approve-wrap"
                                    initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -2 }}
                                    transition={{ duration: reduceMotion ? 0 : muiMotion.duration.fast, ease: EASE_OUT }}
                                  >
                                    <ApprovalGate
                                      line={line}
                                      station={st}
                                      labels={L}
                                      onApprove={onApprove}
                                      onAccepted={(button) => {
                                        const key = makeStationKey(line.id, st.id);
                                        setApproved((prev) => new Set(prev).add(key));
                                        setAnnounce(L.approvedAnnouncement(line.name, st.label));
                                        if (document.activeElement === button) {
                                          routeBtnRefs.current.get(line.id)?.focus({ preventScroll: true });
                                        }
                                      }}
                                    />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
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
  container-type:inline-size;
  --mui-mm-line-0:#2f7cf6;
  --mui-mm-line-1:#8b5cf6;
  --mui-mm-line-2:#0891b2;
  --mui-mm-line-3:#db2777;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  font:13px/1.45 var(--mui-font);
  color:var(--mui-text);
  overflow:hidden;
}
:is(.dark,[data-theme="dark"]) .mui-mm{
  --mui-mm-line-0:#5b9bff;
  --mui-mm-line-1:#a78bfa;
  --mui-mm-line-2:#22d3ee;
  --mui-mm-line-3:#f472b6;
}
.mui-mm-sr{
  position:absolute;width:1px;height:1px;margin:-1px;padding:0;
  overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;
}

.mui-mm-head{
  display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:11px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-mm-title{font-size:13px;font-weight:var(--mui-weight-medium)}
.mui-mm-meta{
  margin-left:auto;display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px 6px;
  font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums;
}
.mui-mm-live-dot{
  width:6px;height:6px;border-radius:50%;background:var(--mui-blue);
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-live-dot{animation:mui-mm-blink 1.6s ease-in-out infinite}
}
@keyframes mui-mm-blink{0%,100%{opacity:1}50%{opacity:.35}}

.mui-mm-empty{padding:24px 16px;text-align:center;color:var(--mui-faint);font-size:12.5px}

.mui-mm-scroll{
  --mui-mm-route-width:136px;
  scroll-padding-inline-start:var(--mui-mm-route-width);
  overflow-x:auto;
  overscroll-behavior-x:contain;
  -webkit-overflow-scrolling:touch;
  scrollbar-width:thin;
}
.mui-mm-rows{display:flex;flex-direction:column;isolation:isolate}

.mui-mm-row{
  display:flex;align-items:flex-start;
  background:var(--mui-panel);
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-mm-row:not(:last-child),.mui-mm-row:not(:last-child) .mui-mm-line-col{
  box-shadow:inset 0 -1px var(--mui-border);
}
.mui-mm-row.is-dim .mui-mm-rail-strip,.mui-mm-row.is-dim .mui-mm-route{filter:grayscale(.82)}
.mui-mm-row.is-focus{background:var(--mui-surface)}

.mui-mm-line-col{
  position:sticky;left:0;z-index:3;
  align-self:stretch;flex:none;width:var(--mui-mm-route-width);padding:5px 10px 5px 14px;
  background:inherit;
}
.mui-mm-route{
  display:flex;align-items:center;gap:8px;width:100%;min-height:32px;
  padding:5px 8px;border:1px solid transparent;border-radius:9px;
  background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),filter var(--mui-dur-base) var(--mui-ease-out);
}
.mui-mm-route:hover{background:var(--mui-surface-2)}
.mui-mm-route.is-pinned{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-mm-route:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:-2px;
}
.mui-mm-route-bar{
  flex:none;width:4px;height:18px;border-radius:99px;
}
.mui-mm-route-text{
  min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;
}
.mui-mm-route-name{
  font-size:12.5px;font-weight:var(--mui-weight-medium);line-height:1.2;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-route-count{
  font:var(--mui-weight-medium) 11px/1.2 var(--mui-mono);color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}

@container (max-width:480px){
  .mui-mm-scroll{--mui-mm-route-width:90px}
  .mui-mm-line-col{padding-inline:4px}
  .mui-mm-route{gap:5px;padding-inline:4px}
  .mui-mm-route-name{white-space:normal;overflow-wrap:anywhere}
  .mui-mm-meta{margin-left:0}
}
.mui-mm-track-col{position:relative;align-self:stretch;flex:none;padding:0 16px 12px 0}
.mui-mm-track-col:has(.mui-mm-handoffs){padding-bottom:20px}
.mui-mm-handoffs{position:absolute;left:0;overflow:visible;pointer-events:none;z-index:1}
.mui-mm-rail-strip{position:relative;z-index:2;transition:filter var(--mui-dur-base) var(--mui-ease-out)}
.mui-mm-svg{overflow:visible;position:absolute;left:0;top:0;display:block;pointer-events:none}

.mui-mm-train{
  position:absolute;z-index:1;width:8px;height:8px;margin:-4px 0 0 -4px;
  border-radius:50%;border:2px solid currentColor;background:#fff;
  box-shadow:0 0 0 1px var(--mui-panel),0 0 8px currentColor;
  pointer-events:none;opacity:0;
}
@media (prefers-reduced-motion: no-preference){
  .mui-mm-train{animation:mui-mm-travel 1.8s linear infinite}
}
@keyframes mui-mm-travel{
  0%{transform:translateX(0);opacity:0}
  12%,82%{opacity:1}
  95%,100%{opacity:0}
  100%{transform:translateX(var(--mui-mm-travel))}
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
  flex:none;position:relative;display:inline-flex;align-items:center;justify-content:center;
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
}
.mui-mm-dot.status-queued{
  border:2px solid var(--mui-faint);
  background:var(--mui-panel);
}
.mui-mm-dot.status-waiting,.mui-mm-dot.status-approval{
  background:linear-gradient(var(--mui-amber-soft),var(--mui-amber-soft)),var(--mui-panel);
}
.mui-mm-dot.status-approval{
  width:22px;height:22px;
  border:1.5px solid var(--mui-amber);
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
  max-width:100%;font-size:12px;font-weight:var(--mui-weight-medium);line-height:1.3;
  color:var(--mui-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.mui-mm-station-cell.status-queued .mui-mm-st-label,
.mui-mm-station-cell.status-waiting .mui-mm-st-label{
  color:var(--mui-muted);font-weight:var(--mui-weight-medium);
}
.mui-mm-station-cell.status-approval .mui-mm-st-label{
  color:var(--mui-text);font-weight:var(--mui-weight-medium);
}
.mui-mm-station-cell.status-failed .mui-mm-st-label{
  color:var(--mui-red);font-weight:var(--mui-weight-medium);
}
.mui-mm-st-shared{
  display:inline-flex;align-items:center;height:16px;padding:0 6px;
  border-radius:99px;background:var(--mui-surface-2);
  border:1px solid var(--mui-border);
  font-size:11.5px;font-weight:var(--mui-weight-medium);color:var(--mui-muted);line-height:1;
}
.mui-mm-st-detail{
  max-width:100%;font-size:12px;line-height:1.3;color:var(--mui-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;
}

.mui-mm-approve-wrap{margin-top:4px}
.mui-mm-approve-wrap .mui-action-error,.mui-mm-approve-note{display:block;margin:4px 0;font-size:12px}
.mui-mm-approve-note{color:var(--mui-muted)}
.mui-mm-approve-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  min-height:30px;padding:0 9px;border-radius:7px;
  border:1px solid color-mix(in srgb,var(--mui-amber) 48%,var(--mui-border));
  background:var(--mui-amber-soft);color:var(--mui-text);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast),border-color var(--mui-dur-fast),transform var(--mui-dur-instant);
}
.mui-mm-approve-btn svg{color:var(--mui-amber);flex:none}
.mui-mm-approve-btn:hover:not(:disabled){
  background:color-mix(in srgb,var(--mui-amber) 22%,var(--mui-amber-soft));
  border-color:var(--mui-amber);
}
.mui-mm-approve-btn:active:not(:disabled){transform:scale(var(--mui-press))}
.mui-mm-approve-btn[aria-busy="true"]{opacity:.7;cursor:progress}
.mui-mm-approve-btn[aria-disabled="true"]:not(:disabled,[aria-busy="true"]){opacity:.55;cursor:default}
.mui-mm-approve-btn:disabled{opacity:.55;cursor:default}
.mui-mm-approve-btn:focus-visible{
  outline:2px solid var(--mui-focus);outline-offset:2px;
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
  border:1.8px solid var(--mui-faint);background:var(--mui-panel);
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

export interface GridStation {
  id: string;
  label: string;
  col: number;
  row: number;
  detail?: string;
  tools?: ReactNode[];
  duration?: string | number;
  labelSide?: "above" | "below" | "left" | "right";
  status?: "waiting" | "failed";
}
export interface GridLine {
  id: string;
  name: string;
  stations: string[];
  model?: string;
  logo?: ReactNode;
  at?: string;
  status?: "idle" | "running" | "done";
  color?: string;
}
export interface NetworkProps {
  stations: GridStation[];
  lines: GridLine[];
  title?: string;
  className?: string;
  locale?: "zh" | "en";
  onApprove?: (station: GridStation) => unknown;
  onReject?: (station: GridStation) => unknown;
  onSelect?: (item: { station: GridStation } | { line: GridLine } | null) => void;
}
export type AgentMetroMapProps = NetworkProps | LinearMetroProps;
export function AgentMetroMap(p: AgentMetroMapProps) {
  return "stations" in p ? <Network {...p} /> : <LinearMetro {...p} />;
}

type Stop = GridStation & { x: number; y: number };
type Route = { line: GridLine; stops: Stop[]; index: number; color: string; d: string; distances: number[] };
const palette = ["rgb(0 96 226 / 85%)", "#a651f0", "#14b3a0", "#f28a2e", "#ee3e9e", "#5e6ad2"];
function planMap(stations: GridStation[], lines: GridLine[]) {
  const lookup = new Map<string, Stop>();
  for (const s of stations)
    if (Number.isFinite(s.col) && Number.isFinite(s.row) && !lookup.has(s.id))
      lookup.set(s.id, { ...s, x: 0, y: 0 });
  const stops = Array.from(lookup.values());
  const minX = Math.min(...stops.map((s) => s.col)),
    minY = Math.min(...stops.map((s) => s.row));
  for (const s of stops) {
    s.x = 34 + Math.round((s.col - minX) * (692 / 9));
    s.y = 52 + (s.row - minY) * 88;
  }
  const width = Math.max(140, ...stops.map((s) => s.x + 34)),
    height = Math.max(110, ...stops.map((s) => s.y + 52));
  const seen = new Set<string>();
  const routes: Route[] = [];
  for (const line of lines) {
    if (seen.has(line.id)) continue;
    seen.add(line.id);
    const points = [...new Set(line.stations)].map((id) => lookup.get(id)).filter((s): s is Stop => !!s);
    if (!points.length) continue;
    routes.push({
      line,
      stops: points,
      index:
        line.status === "done"
          ? points.length - 1
          : Math.max(
              0,
              points.findIndex((s) => s.id === line.at),
            ),
      color: line.color ?? palette[routes.length % palette.length],
      distances: [0],
      d: "",
    });
  }
  const pairs = new Map<string, Route[]>();
  const edge = (a: Stop, b: Stop) => JSON.stringify([a.id, b.id].sort());
  for (const r of routes)
    r.stops.slice(1).forEach((b, i) => {
      const key = edge(r.stops[i], b);
      pairs.set(key, [...(pairs.get(key) ?? []), r]);
    });
  const blocked = new Map<Stop, Set<number>>(stops.map((s) => [s, new Set()]));
  for (const r of routes) {
    let prev = r.stops[0],
      length = 0;
    r.d = "M " + prev.x + " " + prev.y + " l0 0";
    function to(x: number, y: number) {
      length += Math.hypot(prev.x - x, prev.y - y);
      r.d += " L " + x + " " + y;
      prev = { ...prev, x, y };
    }
    for (let i = 1; i < r.stops.length; i++) {
      const a = r.stops[i - 1],
        b = r.stops[i],
        dx = b.x - a.x,
        dy = b.y - a.y;
      const group = pairs.get(edge(a, b))!;
      const offset = (group.indexOf(r) - (group.length - 1) / 2) * 4 * (a.id > b.id ? -1 : 1);
      const angle = Math.round((Math.atan2(dy, dx) * 4) / Math.PI);
      blocked.get(a)!.add((angle + 8) % 8);
      blocked.get(b)!.add((angle + 4) % 8);
      if (offset) {
        const n = Math.hypot(dx, dy) || 1;
        to(a.x + dx * 0.12 - (offset * dy) / n, a.y + dy * 0.12 + (offset * dx) / n);
        to(b.x - dx * 0.12 - (offset * dy) / n, b.y - dy * 0.12 + (offset * dx) / n);
      } else if (dx && dy && Math.abs(Math.abs(dx) - Math.abs(dy)) > 14) {
        const n = Math.min(Math.abs(dx), Math.abs(dy));
        const corner = { x: a.x + Math.sign(dx) * n, y: a.y + Math.sign(dy) * n };
        const round = Math.min(10, n / 2, Math.hypot(b.x - corner.x, b.y - corner.y) / 2);
        if (round) {
          to(corner.x - (Math.sign(dx) * round) / Math.SQRT2, corner.y - (Math.sign(dy) * round) / Math.SQRT2);
          const x = corner.x + Math.sign(b.x - corner.x) * round,
            y = corner.y + Math.sign(b.y - corner.y) * round;
          // Integrate the short rounded turn so each train stops on its station.
          const start = prev,
            beforeTurn = r.d;
          for (let j = 1; j <= 8; j++) {
            const t = j / 8,
              u = 1 - t;
            to(
              start.x * u * u + 2 * corner.x * t * u + x * t * t,
              start.y * u * u + 2 * corner.y * t * u + y * t * t,
            );
          }
          r.d = beforeTurn + " Q " + corner.x + " " + corner.y + " " + x + " " + y;
        }
      }
      to(b.x, b.y);
      r.distances.push(length);
    }
  }
  const taken = stops.map((s) => ({ x: s.x - 9, y: s.y - 9, w: 18, h: 18 }));
  const labels = stops.map((s) => {
    const w = Math.min(
      92,
      Array.from(s.label).reduce((sum, c) => sum + (/[^\x00-\xff]/.test(c) ? 12 : 6.4), 6),
    );
    const first = { above: 6, below: 2, right: 0, left: 4 }[s.labelSide ?? "below"];
    if (s.labelSide === "left" && blocked.get(s)!.has(4)) return { x: s.x - w / 2 - 6, y: s.y - 16 };
    if (s.labelSide === "right")
      return { x: s.x + w / 2 + (blocked.get(s)!.has(0) ? 6 : 14), y: s.y - (blocked.get(s)!.has(0) ? 16 : 0) };
    for (const dir of [first, 2, 6, 0, 4, 1, 7, 3, 5, -1]) {
      const horizontal = dir === 4 ? -1 : [0, 1, 7].includes(dir) ? 1 : [3, 5].includes(dir) ? -1 : 0;
      const vertical = [5, 6, 7].includes(dir) ? -1 : [1, 2, 3, -1].includes(dir) ? 1 : 0;
      const x = Math.max(0, Math.min(width - w + 1, s.x + (w / 2 + 16) * horizontal - w / 2)),
        y = s.y + 20 * vertical - 8;
      if (
        dir !== -1 &&
        (blocked.get(s)!.has(dir) ||
          taken.some((b) => x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + 16 > b.y))
      )
        continue;
      taken.push({ x, y, w, h: 16 });
      return { x: x + w / 2, y: y + 8 };
    }
    return { x: s.x, y: s.y + 20 };
  });
  return { stops, routes, labels, width, height };
}

function Rail({ route, fade, i, trainId }: { route: Route; fade: boolean; i: number; trainId: string }) {
  const { line, color, d, index, distances } = route;
  const train = useRef<SVGGElement>(null),
    track = useRef<SVGPathElement>(null),
    light = useRef<SVGGElement>(null);
  const target = line.status === "idle" ? 0 : distances[index],
    distance = useRef(target),
    reduced = useHydratedReducedMotion();
  useLayoutEffect(() => {
    const el = track.current!;
    const total = el.getTotalLength();
    const move = (n: number) => {
      distance.current = n;
      const point = el.getPointAtLength(Math.min(total, n));
      train.current?.setAttribute("transform", "translate(" + point.x + "," + point.y + ")");
      el.setAttribute("stroke-dasharray", n + " " + (total + 1));
    };
    if (reduced || distance.current === target) {
      move(target);
      return;
    }
    const start = distance.current;
    move(start);
    // The train and painted rail follow the same cubic progress.
    // The white trailing highlight has its own longer easing curve.
    const startTime = performance.now();
    let frame: number;
    function draw(now: number) {
      const t = Math.max(0, Math.min(1, (now - startTime) / 1100));
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
      move(start + (target - start) * eased);
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    const trail = Array.from(light.current?.querySelectorAll("path") ?? []).map((path, j) => {
      const len = 8 * (j + 1);
      path.setAttribute("stroke-dasharray", len + " " + (total + 128));
      return path.animate([{ strokeDashoffset: String(len - start) }, { strokeDashoffset: String(-target) }], {
        duration: 1300,
        easing: cssEase("inOut"),
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      trail.forEach((effect) => effect.cancel());
    };
  }, [target, d, reduced]);
  const active = line.status !== "idle" && line.status !== "done";
  return (
    <g className="nm-rail" opacity={fade ? 0.22 : 1} aria-hidden="true" color={color}>
      <g
        className="nm-fade"
        style={{ animationDelay: 80 + i * 90 + "ms" }}
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinejoin="round"
        fill="none"
      >
        <path d={d} stroke="color-mix(in srgb,currentColor 24%,var(--mui-panel))" />
        <path ref={track} d={d} opacity={line.status === "idle" ? 0 : 1} />
        {!reduced && (
          <g ref={light} stroke="white" opacity=".7">
            {Array.from({ length: 8 }, (_, j) => (
              <path key={j} d={d} strokeDasharray="0 99999" opacity={0.18 - j * 0.02} />
            ))}
          </g>
        )}
      </g>
      <defs>
        <g
          ref={train}
          id={trainId}
          color={color}
          opacity={active ? 1 : 0}
          style={{ transitionDelay: line.status === "done" && !reduced ? "1.1s" : "0s" }}
        >
          <rect width={20} height={20} x={-10} y={-10} rx={6} fill="var(--mui-panel)" />
          <rect
            width={20}
            height={20}
            x={-10}
            y={-10}
            rx={6}
            fill="currentColor"
            fillOpacity=".085"
            stroke="currentColor"
            strokeOpacity=".38"
          />
          {Array.from({ length: 9 }, (_, n) => (
            <rect
              key={n}
              x={-5.5 + (n % 3) * 4}
              y={-5.5 + Math.floor(n / 3) * 4}
              width={2.5}
              height={2.5}
              rx=".75"
              fill="currentColor"
              style={{
                animation: "nmPixel 1.2s ease-in-out infinite both",
                animationDelay: ((n % 3) + Math.floor(n / 3)) * 120 + "ms",
              }}
            />
          ))}
        </g>
      </defs>
    </g>
  );
}

function Network(p: NetworkProps) {
  const trainId = useId() + "-train-";
  const zh = p.locale === "zh",
    t = (en: string, cn: string) => (zh ? cn : en);
  const { routes, stops, labels, width, height } = useMemo(
    () => planMap(p.stations, p.lines),
    [p.stations, p.lines],
  );
  type Pick = { type: "station" | "line"; id: string };
  const [selected, set] = useState<Pick | null>(null),
    [hover, light] = useState<Pick | null>(null);
  const anchors = useRef(new Map<string, HTMLButtonElement>());
  const chosen = selected?.type === "station" ? stops.find((s) => s.id === selected.id) : undefined;
  const route = selected?.type === "line" ? routes.find((r) => r.line.id === selected.id) : undefined;
  const lit = selected ?? hover;
  const serving = routes.filter((r) => chosen && r.stops.includes(chosen));
  const passed = serving.some((r) => r.line.status !== "idle" && r.stops.indexOf(chosen!) <= r.index);
  const here = serving.some((r) => r.line.status === "running" && r.stops[r.index] === chosen);
  function related(r: Route) {
    return !lit || (lit.type === "line" ? lit.id === r.line.id : r.stops.some((s) => s.id === lit.id));
  }
  function close(restore = false) {
    if (restore && selected) anchors.current.get(selected.type + selected.id)?.focus({ preventScroll: true });
    set(null);
    p.onSelect?.(null);
  }
  function button(type: Pick["type"], id: string) {
    const active = selected?.type === type && selected.id === id;
    return {
      type: "button" as const,
      "aria-expanded": active,
      ref: (node: HTMLButtonElement | null) => {
        if (node) anchors.current.set(type + id, node);
        else anchors.current.delete(type + id);
      },
      onMouseEnter: () => light({ type, id }),
      onMouseLeave: () => light(null),
      onClick: () => {
        if (active) {
          close();
          return;
        }
        set({ type, id });
        p.onSelect?.(
          type === "station"
            ? { station: p.stations.find((s) => s.id === id)! }
            : { line: routes.find((r) => r.line.id === id)!.line },
        );
      },
    };
  }
  const title = p.title ?? t("Agent map", "智能体线路");
  return (
    <section className={"mui-anim mu-live mu-paper nm-map " + (p.className ?? "")} aria-label={title}>
      <AgentStyles />
      <ComponentStyles name="GridMetro" css={networkCss} />
      <strong>{title}</strong>
      <div className="nm-legend">
        {routes.map((r) => (
          <button
            {...button("line", r.line.id)}
            key={r.line.id}
            style={{ opacity: related(r) ? 1 : "var(--legend-dim,.72)" }}
            aria-label={[
              r.line.name + t(" line", " 线路"),
              r.line.model,
              r.line.status === "idle" ? t("Idle", "未出发") : r.stops[r.index].label,
              (r.line.status === "done" ? r.stops.length : r.index) + "/" + r.stops.length,
            ].join(", ")}
          >
            <i style={{ background: r.color }} />
            <span>{r.line.name}</span>
            {(r.line.model || r.line.logo) && (
              <span className="mu-icon">{r.line.logo ?? <Mark name={r.line.model ?? "star"} size={11} />}</span>
            )}
          </button>
        ))}
      </div>
      <div className="nm-canvas" style={{ maxWidth: width, aspectRatio: width + "/" + height }}>
        <svg viewBox={"0 0 " + width + " " + height} aria-hidden="true">
          {routes.map((r, i) => (
            <Rail key={r.line.id} trainId={trainId + i} route={r} fade={!related(r)} i={i} />
          ))}
          {stops.map((s, i) => {
            const lines = routes.filter((r) => r.stops.includes(s));
            const reached = lines.some((r) => r.line.status !== "idle" && r.stops.indexOf(s) <= r.index);
            const here = lines.some(
              (r) => r.line.status !== "idle" && r.line.status !== "done" && r.stops[r.index] === s,
            );
            const color =
              s.status === "waiting"
                ? "#e7a127"
                : s.status === "failed"
                  ? "#ef4444"
                  : lines.length > 1
                    ? "var(--nm-hub,#bbb)"
                    : (lines[0]?.color ?? "#aaa");

            return (
              <g
                key={s.id}
                opacity={!lit || (lit.type === "station" ? lit.id === s.id : lines.some(related)) ? 1 : 0.35}
              >
                <g className="nm-fade" style={{ animationDuration: ".4s", animationDelay: ".3s" }}>
                  {!here && s.status === "waiting" && (
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r="14"
                      fill="#fbb71e"
                      style={{ animation: "muPulse 1.6s ease infinite" }}
                      fillOpacity=".24"
                    />
                  )}
                  {(!here || s.status === "failed") && (
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r={s.status ? 6 : 5}
                      className="nm-ring"
                      data-open={lit?.type === "station" && lit.id === s.id}
                      strokeWidth="2"
                      fill="var(--mui-panel)"
                      stroke={
                        reached || s.status ? color : `color-mix(in srgb, ${color} 30%, var(--mui-panel))`
                      }
                    />
                  )}
                </g>
              </g>
            );
          })}
          {/* Paint trains above all routes and interchange markers. */}
          {routes.map((r, i) => (
            <use key={r.line.id} href={"#" + trainId + i} opacity={related(r) ? 1 : 0.35} />
          ))}
        </svg>
        {stops.map((s, i) => {
          const lines = routes.filter((r) => r.stops.includes(s));
          const at = lines.filter((r) => r.line.status !== "idle" && r.stops[r.index] === s);
          const here = at.some((r) => r.line.status === "running");
          const passed = lines.some((r) => r.line.status !== "idle" && r.stops.indexOf(s) <= r.index);
          const shift = s.labelSide === "right" ? "0" : s.labelSide === "left" ? "-100%" : "-50%";
          const offset = s.labelSide === "right" ? (labels[i].y === s.y ? 14 : 6) : s.labelSide === "left" ? -6 : labels[i].x - s.x;
          const description = [
            s.label,
            lines.length > 1 ? t("interchange", "换乘站") : "",
            lines.map((r) => r.line.name).join(", "),
            s.status === "waiting"
              ? t("Needs approval", "待审批")
              : s.status === "failed"
                ? t("Failed", "失败")
                : at.length
                  ? t("Train here", "列车到站")
                  : "",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <button
              key={s.id}
              {...button("station", s.id)}
              className="nm-stop"
              data-here={here}
              data-hub={lines.length > 1}
              aria-label={description}

              style={{ left: (s.x / width) * 100 + "%", top: (s.y / height) * 100 + "%" }}
            >
              <span
                aria-hidden
                style={{
                  left: "calc(50% + " + (offset / width) * 100 + "cqw)",
                  top: "calc(50% + " + ((labels[i].y - s.y) / width) * 100 + "cqw)",
                  transform: "translate(" + shift + ", -50%)",
                  color: s.status === "waiting" ? "var(--mui-amber)" : here ? "var(--mu-black)" : passed ? "var(--mui-text)" : "var(--sub)",
                  opacity: !lit || (lit.type === "station" ? lit.id === s.id : lines.some(related)) ? 1 : 0.35,
                }}
              >{s.label}</span>
            </button>
          );
        })}
      </div>
      {selected && (chosen || route) && (
        <Inspector
          key={selected.type + selected.id}
          anchor={anchors.current.get(selected.type + selected.id) ?? null}
          label={chosen?.label ?? route!.line.name}
          close={() => close()}
          closeLabel={t("Close", "关闭")}
        >
          {route && (
            <>
              <div className="mu-head">
                <span className="nm-pixels" style={{ color: route.color }} />
                <strong>{route.line.name}</strong>
              </div>
              {route.line.model && (
                <div className="nm-model">
                  <span className="mu-icon">{route.line.logo ?? <Mark name={route.line.model} size={12} />}</span>
                  {route.line.model}
                </div>
              )}
              <div className="nm-section">
                {route.stops.map((s, i) => (
                  <div
                    key={s.id}
                    className="nm-list"
                    data-passed={route.line.status !== "idle" && i <= route.index}
                    style={{ "--rail": route.color } as React.CSSProperties}
                  >
                    <i />
                    {s.label}
                    {i === route.index && route.line.status === "running" && (
                      <span className="mu-pill">{t("Now", "当前")}</span>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
          {chosen && (
            <>
              <div className="nm-tags">
                <span>{serving.length > 1 ? t("Interchange", "换乘站") : t("Station", "站点")}</span>
                <span data-state={chosen.status ?? (here ? "running" : passed ? "done" : "idle")}>
                  {chosen.status === "waiting"
                    ? t("Waiting for you", "待审批")
                    : chosen.status === "failed"
                      ? t("Failed", "失败")
                      : here
                        ? t("Train here", "列车到站")
                        : passed
                          ? t("Passed", "已通过")
                          : t("Not reached", "未到达")}
                </span>
                {chosen.duration != null && (
                  <small>{typeof chosen.duration === "number" ? chosen.duration + "ms" : chosen.duration}</small>
                )}
              </div>
              <div className="mu-head">
                <strong>{chosen.label}</strong>
              </div>
              {chosen.detail && <div>{chosen.detail}</div>}
              <div className="nm-section">
                {serving.map((r) => (
                  <div key={r.line.id} className="nm-detail">
                    <i style={{ background: r.color }} />
                    {r.line.name}
                    <span className="mu-small mu-space">
                      {zh
                        ? "第 " + (r.stops.indexOf(chosen) + 1) + " / " + r.stops.length + " 站"
                        : "stop " + (r.stops.indexOf(chosen) + 1) + " of " + r.stops.length}
                    </span>
                  </div>
                ))}
              </div>
              {!!chosen.tools?.length && (
                <div className="nm-section">
                  {chosen.tools.map((tool, i) => (
                    <div key={i} className="nm-tool">
                      {typeof tool === "string" && (
                        <span className="mu-icon">
                          <Mark name={tool.split(" ")[0]} size={11} />
                        </span>
                      )}
                      {tool}
                    </div>
                  ))}
                </div>
              )}
              {chosen.status === "waiting" && (
                <StationActions
                  p={p}
                  station={p.stations.find((s) => s.id === chosen.id)!}
                  close={() => close(true)}
                />
              )}
              {chosen.status === "failed" && <span className="mu-danger">{t("Failed", "失败")}</span>}
            </>
          )}
        </Inspector>
      )}
    </section>
  );
}
function StationActions({ p, station, close }: { p: NetworkProps; station: GridStation; close: () => void }) {
  const state = usePendingAction(),
    zh = p.locale === "zh";
  return (
    <>
      {state.failed && <div role="alert">{zh ? "操作失败，请重试" : "Action failed. Try again."}</div>}
      <div className="mu-actions">
        {p.onReject && (
          <button type="button" disabled={state.busy} onClick={() => state.run(() => p.onReject!(station), close)}>
            {zh ? "拒绝" : "Reject"}
          </button>
        )}
        {p.onApprove && (
          <button
            data-primary
            type="button"
            disabled={state.busy}
            onClick={() => state.run(() => p.onApprove!(station), close)}
          >
            {zh ? "批准" : "Approve"}
          </button>
        )}
      </div>
    </>
  );
}
const networkCss = `
.nm-map.mu-live{letter-spacing:-.15px;padding:20px 22px 18px;border-radius:14px}
.nm-legend{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0 16px}
.nm-map .nm-legend button{box-shadow:var(--elev);height:28px;padding:0 8px 0 9px;gap:7px;letter-spacing:inherit;font-size:12px;font-weight:var(--mui-weight-medium);transition:box-shadow .2s,opacity .26s}
.nm-legend button[aria-expanded=true]{background:var(--soft)}
.nm-legend .mu-icon{box-shadow:var(--mu-tile,var(--elev));border-radius:5px;width:18px;height:18px}
.nm-legend i,.nm-detail i{height:3px;width:12px;border-radius:2px}
.nm-canvas{margin:auto;position:relative;width:100%;container-type:inline-size}
.nm-canvas>svg{width:100%;height:100%;overflow:visible}
.nm-canvas g,.nm-canvas use{transition:opacity .26s}
.nm-map .nm-stop{animation:nmIn .4s ease .3s backwards;position:absolute;transform:translate(-50%,-50%);width:clamp(20px,5cqw,30px);height:clamp(20px,5cqw,30px);border-radius:50%;background:none}
.nm-map .nm-stop:is(:hover,[aria-expanded=true]){background:#3088ff14}
.nm-stop span{position:absolute;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;max-width:12.5cqw;letter-spacing:-.15px;border-radius:4px;padding:0 3px;background:var(--mui-panel);font-weight:var(--mui-weight-medium);font-size:1.579cqw;line-height:2.1053cqw;transition:color .26s,opacity .26s}
.nm-fade{animation:nmIn .5s ease both}
.nm-map .mu-inspector{width:min(256px,100%);padding:11px 10px;animation:nmPop .18s var(--mu-ease) both;border-radius:8px}
.nm-map .mu-head{line-height:18px;gap:6px;margin:0 0 8px}
.nm-map .mu-inspector .mu-icon{width:18px;height:18px;border-radius:5px}
.nm-map .mu-inspector .mu-dismiss{top:9px;right:6px;width:22px;height:22px;border-radius:5px}
.nm-map .mu-inspector .mu-dismiss:focus{outline:2px solid var(--mu-focus,var(--mui-blue));outline-offset:2px}
.nm-ring{transform-box:fill-box;transform-origin:center;transition:transform .2s var(--mu-ease),stroke .2s,opacity .26s}
.nm-ring[data-open=true]{transform:scale(1.15)}
.nm-section{margin-top:8px;border-top:1px solid var(--line);padding-top:7px}
.nm-model,.nm-tool,.nm-list{display:flex;align-items:center;gap:6px;line-height:18px}
.nm-model{color:var(--sub)}
.nm-tool{color:var(--mui-text);margin-top:4px}
.nm-list{height:22px;position:relative;color:var(--sub);gap:9px;padding-left:2px}
.nm-list[data-passed=true]{color:var(--mui-text)}
.nm-list i{height:11px;width:11px;border-radius:50%;border:2.5px solid var(--rail);position:relative}
.nm-list:not(:last-child) i:after{content:"";position:absolute;width:2.5px;top:8.5px;height:11px;background:var(--rail);left:50%;transform:translateX(-50%)}
.nm-list[data-passed=false] i{opacity:.32}
.nm-tags{display:flex;gap:4px;margin-bottom:9px}
.nm-tags~.nm-section{padding-top:8px}
.nm-tags~.nm-section:has(.nm-tool){padding-top:4px}
.nm-tags span[data-state=done]{background:var(--mui-green-soft);color:var(--mui-green-text)}
.nm-tags span[data-state=running]{background:var(--mui-blue-soft);color:var(--mui-blue)}
.nm-detail .mu-small,.nm-tags small{font-variant-numeric:tabular-nums}
.nm-tags~.nm-section:has(.nm-tool){padding-bottom:0}
.nm-tags~.nm-section .mu-small{font-weight:var(--mui-weight-regular)}
.nm-map .nm-tags~.mu-actions{padding-top:8px;margin-top:8px}
.nm-map .mu-actions button[data-primary]{box-shadow:none;background:var(--mu-black);color:var(--mui-panel)}
.nm-tags span{border-radius:5px;line-height:16px;background:var(--nm-tag,var(--soft));font-size:11px;padding:1px 6px;overflow:hidden}
.nm-tags span[data-state=waiting]{background:var(--mui-amber-soft);color:var(--mui-amber)}
.nm-tags small{color:var(--sub);font-size:12px;line-height:16px;align-self:center}
.nm-map .mu-actions{gap:6px;margin-top:7px;padding-top:7px;border-top:1px solid var(--line)}
.nm-map .mu-actions button{font-size:13px;line-height:16px;color:var(--mu-black)}
.nm-pixels{width:12px;height:12px;background:radial-gradient(currentColor 1.4px,transparent 1.6px) 0 0/4px 4px}
.nm-map .nm-stop[data-here=true]:is(:hover,[aria-expanded=true]){background:none;box-shadow:none}
.nm-map .nm-stop:not([data-here=true]):is(:hover,[aria-expanded=true]){background:none}
@keyframes nmPop{from{opacity:0;transform:translateY(-3px) scale(.98)}}
@keyframes nmPixel{50%{opacity:.2}}
.nm-detail+.nm-detail{margin-top:4px}.nm-detail{display:flex;gap:6px;align-items:center;flex-wrap:wrap;line-height:16px;color:var(--mui-text);font-weight:var(--mui-weight-medium)}
@keyframes nmIn{from{opacity:0}}
`;
