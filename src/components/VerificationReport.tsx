// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, usePendingAction, muiMotion, ActionNote, actionLabels, held, type ActionLabels } from "./shared.js";
import { IconCheck, IconChevronDown, IconRefresh, IconX } from "./icons";

export type VerificationStatus = "passed" | "failed" | "unverified" | "running";

export interface VerificationCheck {
  id: string;
  name: string;
  status: VerificationStatus;
  /** Evidence or failure output shown when the row is expanded */
  detail?: string;
  /** Failure category chip, e.g. "assertion" or "timeout" */
  category?: string;
  /** Screenshot evidence URL */
  screenshotUrl?: string;
}

export interface VerificationReportLabels extends ActionLabels {
  title?: string;
  passed?: string;
  failed?: string;
  unverified?: string;
  running?: string;
  summaryAria?: (passed: number, failed: number, unverified: number, total: number) => string;
  ringCaption?: string;
  rerun?: string;
  rerunning?: string;
  archive?: string;
  archived?: string;
  expandAria?: (name: string) => string;
  detailHeading?: string;
  evidenceHeading?: string;
  screenshotAlt?: (name: string) => string;
  openScreenshot?: string;
  noDetail?: string;
  empty?: string;
  announceDone?: (passed: number, failed: number, unverified: number) => string;
  announceArchived?: string;
}

export interface VerificationReportProps {
  checks: VerificationCheck[];
  /** Called when Re-run is pressed. If it returns a promise the button stays busy until it settles. */
  onRerun?: () => void | Promise<unknown>;
  onArchiveEvidence?: () => unknown;
  labels?: VerificationReportLabels;
}

const DEFAULT_LABELS: Required<VerificationReportLabels> = {
  ...actionLabels,
  actionFailed: "Could not complete the request. Please try again.",
  title: "Acceptance verification",
  passed: "Passed",
  failed: "Failed",
  unverified: "Unverified",
  running: "Running",
  summaryAria: (p, f, u, t) => `${p} of ${t} checks passed, ${f} failed, ${u} unverified`,
  ringCaption: "passed",
  rerun: "Re-run checks",
  rerunning: "Running…",
  archive: "Archive evidence",
  archived: "Archived",
  expandAria: (name) => `Toggle details for ${name}`,
  detailHeading: "Detail",
  evidenceHeading: "Evidence",
  screenshotAlt: (name) => `Screenshot evidence for ${name}`,
  openScreenshot: "Open full size",
  noDetail: "No further detail recorded.",
  empty: "No acceptance checks yet.",
  announceDone: (p, f, u) => `Verification updated: ${p} passed, ${f} failed, ${u} unverified`,
  announceArchived: "Evidence archived",
};

const EASE_OUT = muiMotion.ease.out;
const RING_R = 15.9155; // circumference ≈ 100 so dash lengths map to percentages

function statusText(L: Required<VerificationReportLabels>, s: VerificationStatus): string {
  return s === "passed" ? L.passed : s === "failed" ? L.failed : s === "running" ? L.running : L.unverified;
}

function StatusGlyph({ status }: { status: VerificationStatus }) {
  if (status === "passed") return <IconCheck size={12} />;
  if (status === "failed") return <IconX size={12} />;
  if (status === "running") return <span className="mui-vr-spin" aria-hidden="true" />;
  return <span className="mui-vr-dash" aria-hidden="true" />;
}

export function VerificationReport({ checks, onRerun, onArchiveEvidence, labels }: VerificationReportProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const rerun = usePendingAction();
  const [archivedEvidence, setArchivedEvidence] = useState<string>();
  const evidence = JSON.stringify(checks);
  const archive = usePendingAction({ until: evidence, of: evidence });
  const archived = archivedEvidence === evidence;
  const [announce, setAnnounce] = useState("");

  const counts = useMemo(() => {
    let passed = 0;
    let failed = 0;
    let unverified = 0;
    let running = 0;
    for (const c of checks) {
      if (c.status === "passed") passed += 1;
      else if (c.status === "failed") failed += 1;
      else if (c.status === "running") running += 1;
      else unverified += 1;
    }
    return { passed, failed, unverified, running };
  }, [checks]);

  const total = checks.length;
  const pending = counts.unverified + counts.running;
  const isBusy = rerun.busy || counts.running > 0;

  // Announce once a run settles (running → none) so assistive tech hears the outcome.
  const prevRunning = useRef(counts.running);
  useEffect(() => {
    if (prevRunning.current > 0 && counts.running === 0) {
      setAnnounce(L.announceDone(counts.passed, counts.failed, pending));
    }
    prevRunning.current = counts.running;
  }, [counts, pending, L]);

  useEffect(() => {
    setArchivedEvidence(undefined);
  }, [evidence]);

  const passPct = total === 0 ? 0 : (counts.passed / total) * 100;
  const failPct = total === 0 ? 0 : (counts.failed / total) * 100;
  const segments = [
    { key: "passed", len: passPct, start: 0 },
    { key: "failed", len: failPct, start: passPct },
  ];

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleRerun = () => {
    if (onRerun && !archive.busy && !isBusy) {
      void rerun.run(onRerun, () => setArchivedEvidence(undefined));
    }
  };

  const handleArchive = () => {
    if (!onArchiveEvidence || archived || isBusy) return;
    void archive.run(onArchiveEvidence, () => setArchivedEvidence(evidence));
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        className="mui-anim mui-vr"
        aria-label={L.title}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      >
        <ComponentStyles name="VerificationReport" css={css} />
        <span className="mui-vr-sr" role="status" aria-live="polite">
          {archived ? L.announceArchived : announce}
        </span>

        <div className="mui-vr-head">
          <div
            className="mui-vr-ring"
            role="img"
            aria-label={L.summaryAria(counts.passed, counts.failed, pending, total)}
          >
            <svg viewBox="0 0 36 36" width="64" height="64" aria-hidden="true">
              <circle cx="18" cy="18" r={RING_R} className="mui-vr-ring-bg" />
              <g transform="rotate(-90 18 18)">
                {segments.map((s) => (
                  <motion.circle
                    key={s.key}
                    cx="18"
                    cy="18"
                    r={RING_R}
                    className={`mui-vr-ring-seg ${s.key}`}
                    strokeDashoffset={-s.start}
                    initial={reduceMotion ? false : { strokeDasharray: "0 100" }}
                    animate={{ strokeDasharray: `${Math.max(0, s.len - (s.len > 0 && s.len < 100 ? 0.6 : 0))} 100` }}
                    transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE_OUT, delay: reduceMotion ? 0 : 0.1 }}
                  />
                ))}
              </g>
            </svg>
            <div className="mui-vr-ring-center">
              <strong title={L.ringCaption}>{total === 0 ? "–" : `${Math.round(passPct)}%`}</strong>
            </div>
          </div>

          <div className="mui-vr-sum">
            <h3 className="mui-vr-title">{L.title}</h3>
            <div className="mui-vr-counts">
              <span className="mui-vr-count passed">
                <b>{counts.passed}</b> {L.passed}
              </span>
              <span className="mui-vr-count failed">
                <b>{counts.failed}</b> {L.failed}
              </span>
              <span className="mui-vr-count unverified">
                <b>{pending}</b> {L.unverified}
              </span>
            </div>
          </div>

          <div className="mui-vr-actions">
            {onArchiveEvidence && (
              <button type="button" className="mui-vr-btn" onClick={handleArchive} disabled={total === 0 || archived || archive.busy || isBusy}>
                {archived ? <IconCheck size={12} /> : null}
                <span>{archived ? L.archived : L.archive}</span>
              </button>
            )}
            {onRerun && (
              <button
                type="button"
                className="mui-vr-btn primary"
                onClick={handleRerun}
                disabled={isBusy || archive.busy}
                aria-busy={isBusy}
              >
                <IconRefresh size={12} className={isBusy ? "spin" : undefined} />
                <span>{isBusy ? L.rerunning : L.rerun}</span>
              </button>
            )}
          </div>
        </div>

        <ActionNote state={archive.state ?? rerun.state} labels={L} />
        {total === 0 ? (
          <p className="mui-vr-empty">{L.empty}</p>
        ) : (
          <motion.ul
            className="mui-vr-list"
            initial={reduceMotion ? false : "hidden"}
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
          >
            {checks.map((c) => {
              const hasMore = Boolean(c.detail || c.screenshotUrl);
              const isOpen = hasMore && open.has(c.id);
              const panelId = `${uid}-${encodeURIComponent(c.id)}`;
              const head = (
                <>
                  <span className={`mui-vr-icon ${c.status}`}>
                    <StatusGlyph status={c.status} />
                  </span>
                  <span className="mui-vr-name">{c.name}</span>
                  {c.category && <span className={`mui-vr-chip ${c.status === "failed" ? "failed" : ""}`}>{c.category}</span>}
                  {c.screenshotUrl && (
                    <img className="mui-vr-thumb" src={c.screenshotUrl} alt={L.screenshotAlt(c.name)} loading="lazy" width={36} height={24} />
                  )}
                  <span className={`mui-vr-pill ${c.status}`}>{statusText(L, c.status)}</span>
                  {hasMore && (
                    <span className={`mui-vr-chev ${isOpen ? "open" : ""}`}>
                      <IconChevronDown size={14} />
                    </span>
                  )}
                </>
              );
              return (
                <motion.li
                  key={c.id}
                  className={`mui-vr-row ${c.status}`}
                  variants={{
                    hidden: { opacity: 0, y: 8 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE_OUT } },
                  }}
                >
                  {hasMore ? (
                    <button
                      type="button"
                      className="mui-vr-rowbtn"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? panelId : undefined}
                      title={L.expandAria(c.name)}
                      onClick={() => toggle(c.id)}
                    >
                      {head}
                    </button>
                  ) : (
                    <div className="mui-vr-rowbtn static">{head}</div>
                  )}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="panel"
                        id={panelId}
                        className="mui-vr-panel-wrap"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
                      >
                        <div className="mui-vr-panel">
                          <div>
                            <div className="mui-vr-micro">{L.detailHeading}</div>
                            <pre className="mui-vr-detail">{c.detail ?? L.noDetail}</pre>
                          </div>
                          {c.screenshotUrl && (
                            <div>
                              <div className="mui-vr-micro">{L.evidenceHeading}</div>
                              <a className="mui-vr-shot" href={c.screenshotUrl} target="_blank" rel="noopener noreferrer">
                                <img src={c.screenshotUrl} alt={L.screenshotAlt(c.name)} loading="lazy" />
                                <span>{L.openScreenshot}</span>
                              </a>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </motion.section>
    </MotionConfig>
  );
}

const css = `
.mui-vr{
  container:mui-vr / inline-size;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-vr-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-vr-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid var(--mui-border)}
.mui-vr-ring{position:relative;width:64px;height:64px;flex:none}
.mui-vr-ring svg{display:block}
.mui-vr-ring-bg{fill:none;stroke:var(--mui-surface-2);stroke-width:3.6}
.mui-vr-ring-seg{fill:none;stroke-width:3.6;stroke-linecap:butt}
.mui-vr-ring-seg.passed{stroke:var(--mui-green)}
.mui-vr-ring-seg.failed{stroke:var(--mui-red)}
.mui-vr-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
.mui-vr-ring-center strong{font:var(--mui-weight-strong) 14px/1.1 var(--mui-font);font-variant-numeric:tabular-nums}
.mui-vr-sum{flex:1 1 160px;min-width:0}
.mui-vr-title{margin:0 0 4px;font:var(--mui-weight-strong) 14px/1.3 var(--mui-font)}
.mui-vr-counts{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--mui-muted)}
.mui-vr-count b{font-variant-numeric:tabular-nums;font-weight:var(--mui-weight-strong)}
.mui-vr-count.passed b{color:var(--mui-green-text)}
.mui-vr-count.failed b{color:var(--mui-red)}
.mui-vr-count.unverified b{color:var(--mui-text)}
.mui-vr-actions{display:inline-flex;gap:6px;margin-left:auto}
.mui-vr-btn{
  display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:0 11px;
  border:1px solid var(--mui-border);border-radius:8px;background:var(--mui-bg);color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vr-btn:hover:not(:disabled){background:var(--mui-surface-2);border-color:var(--mui-border-strong)}
.mui-vr-btn:active:not(:disabled){transform:scale(.97)}
.mui-vr-btn:disabled{opacity:.55;cursor:not-allowed}
.mui-vr-btn.primary{background:var(--mui-primary);border-color:var(--mui-primary);color:var(--mui-primary-text)}
.mui-vr-btn.primary:hover:not(:disabled){background:var(--mui-primary);opacity:.88}
.mui-vr-btn .spin{animation:mui-vr-spin .9s linear infinite}
.mui-vr-btn:focus-visible,.mui-vr-rowbtn:focus-visible,.mui-vr-shot:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
@keyframes mui-vr-spin{to{transform:rotate(360deg)}}

.mui-vr-empty{margin:0;padding:28px 16px;text-align:center;color:var(--mui-muted)}
.mui-vr-list{list-style:none;margin:0;padding:6px}
.mui-vr-row{border-radius:10px}
.mui-vr-row + .mui-vr-row{margin-top:2px}
.mui-vr-rowbtn{
  display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:6px 10px;
  border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-vr-rowbtn.static{cursor:default}
button.mui-vr-rowbtn:hover{background:var(--mui-surface)}
.mui-vr-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:50%}
.mui-vr-icon.passed{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vr-icon.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-icon.unverified{background:var(--mui-surface-2);color:var(--mui-faint)}
.mui-vr-icon.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vr-dash{width:8px;height:2px;border-radius:1px;background:currentColor}
.mui-vr-spin{width:11px;height:11px;border-radius:50%;border:2px solid color-mix(in srgb,var(--mui-blue) 28%,transparent);border-top-color:var(--mui-blue);animation:mui-vr-spin .8s linear infinite}
.mui-vr-name{flex:1;min-width:0;font-weight:var(--mui-weight-medium);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mui-vr-chip{flex:none;padding:1px 8px;border-radius:999px;background:var(--mui-surface-2);color:var(--mui-muted);font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-vr-chip.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-thumb{flex:none;width:36px;height:24px;object-fit:cover;border-radius:4px;border:1px solid var(--mui-border);background:var(--mui-surface-2)}
.mui-vr-pill{flex:none;padding:1px 9px;border-radius:999px;font:var(--mui-weight-medium) 11px/18px var(--mui-font)}
.mui-vr-pill.passed{background:var(--mui-green-soft);color:var(--mui-green-text)}
.mui-vr-pill.failed{background:var(--mui-red-soft);color:var(--mui-red)}
.mui-vr-pill.unverified{background:var(--mui-surface-2);color:var(--mui-muted)}
.mui-vr-pill.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-vr-chev{display:inline-flex;flex:none;color:var(--mui-faint);transition:transform var(--mui-dur-base) var(--mui-ease-out)}
.mui-vr-chev.open{transform:rotate(180deg)}
.mui-vr-panel-wrap{overflow:hidden}
.mui-vr-panel{display:grid;gap:10px;margin:2px 10px 8px 39px;padding:10px 12px;border:1px solid var(--mui-border);border-radius:10px;background:var(--mui-surface)}
.mui-vr-micro{margin-bottom:4px;font:var(--mui-weight-medium) 12px/1.2 var(--mui-font);letter-spacing:.05em;text-transform:uppercase;color:var(--mui-faint)}
.mui-vr-detail{margin:0;font:12px/1.55 var(--mui-mono);white-space:pre-wrap;word-break:break-word;color:var(--mui-text)}
.mui-vr-row.failed .mui-vr-detail{color:var(--mui-red)}
.mui-vr-shot{display:inline-flex;flex-direction:column;gap:4px;max-width:260px;color:var(--mui-muted);font-size:11.5px;text-decoration:none}
.mui-vr-shot img{display:block;width:100%;max-height:150px;object-fit:cover;border-radius:8px;border:1px solid var(--mui-border)}
.mui-vr-shot:hover span{color:var(--mui-text);text-decoration:underline}
.mui-vr-rowbtn.static::after{content:"";flex:none;width:14px}
.mui-vr-pill{min-width:76px;text-align:center}
@container mui-vr (max-width:520px){
  .mui-vr-actions{margin-left:0;width:100%;flex-wrap:wrap}
  .mui-vr-btn{flex:1 1 auto;justify-content:center;min-height:32px;padding:5px 8px;line-height:1.35}
  .mui-vr-rowbtn{gap:6px;padding:7px 6px}
  .mui-vr-name{white-space:normal;overflow-wrap:anywhere}
  .mui-vr-pill{min-width:0;padding-inline:6px}
  .mui-vr-sum{flex-basis:140px}
  .mui-vr-chip,.mui-vr-thumb{display:none}
  .mui-vr-panel{margin-left:10px}
}
@media (prefers-reduced-motion: reduce){
  .mui-vr-spin,.mui-vr-btn .spin{animation:none}
}
`;
