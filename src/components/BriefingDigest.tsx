// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, resolveLabels, useHydratedReducedMotion, muiMotion, ActionNote, actionLabels, held, usePendingRows, type ActionLabels } from "./shared.js";
import { IconArrowUpRight, IconCheck, IconX } from "./icons";

export type BriefingItemKind = "decision" | "approval" | "info";
export type BriefingPriority = "p1" | "normal";

export interface BriefingItem {
  id: string;
  title: string;
  kind: BriefingItemKind;
  priority: BriefingPriority;
  age?: string;
  reversible?: boolean;
}

export interface BriefingQuota {
  used: number;
  limit: number;
}

export interface BriefingProposal {
  id: string;
  text: string;
}

export interface BriefingDigestLabels extends ActionLabels {
  title?: string;
  decisionsCount?: (count: number) => string;
  approvalsCount?: (count: number) => string;
  quietHoursChip?: (hours: string) => string;
  quietHoursAria?: (hours: string) => string;
  quotaLabel?: string;
  quotaValue?: (used: number, limit: number) => string;
  quotaAria?: (used: number, limit: number) => string;
  kindDecision?: string;
  kindApproval?: string;
  kindInfo?: string;
  priorityP1?: string;
  reversible?: string;
  irreversible?: string;
  openItemAria?: (title: string) => string;
  itemsListAria?: string;
  proposalsHeading?: (count: number) => string;
  confirmProposal?: string;
  dismissProposal?: string;
  confirmProposalAria?: (text: string) => string;
  dismissProposalAria?: (text: string) => string;
  emptyItems?: string;
  announceItemOpened?: (title: string) => string;
  announceProposalConfirmed?: (text: string) => string;
  announceProposalDismissed?: (text: string) => string;
}

export interface BriefingDigestProps {
  items: BriefingItem[];
  quota?: BriefingQuota;
  quietHours?: string;
  proposals?: BriefingProposal[];
  onConfirmProposal?: (id: string) => unknown;
  onDismissProposal?: (id: string) => unknown;
  onOpenItem?: (id: string) => void;
  labels?: BriefingDigestLabels;
}

const DEFAULT_LABELS: Required<BriefingDigestLabels> = {
  ...actionLabels,
  actionFailed: "Could not complete the request. Please try again.",
  title: "Briefing digest",
  decisionsCount: (c) => `${c} ${c === 1 ? "decision" : "decisions"}`,
  approvalsCount: (c) => `${c} ${c === 1 ? "approval" : "approvals"}`,
  quietHoursChip: (h) => `Quiet ${h}`,
  quietHoursAria: (h) => `Quiet hours ${h}`,
  quotaLabel: "Interrupt quota",
  quotaValue: (u, l) => `${u} / ${l} used`,
  quotaAria: (u, l) => `Interrupt quota: ${u} of ${l} used`,
  kindDecision: "Decision",
  kindApproval: "Approval",
  kindInfo: "Info",
  priorityP1: "P1",
  reversible: "Reversible",
  irreversible: "One-way",
  openItemAria: (t) => `Open ${t}`,
  itemsListAria: "Briefing items",
  proposalsHeading: (c) => `Tuning proposals (${c})`,
  confirmProposal: "Confirm",
  dismissProposal: "Dismiss",
  confirmProposalAria: (t) => `Confirm proposal: ${t}`,
  dismissProposalAria: (t) => `Dismiss proposal: ${t}`,
  emptyItems: "Nothing blocked on you — agents are running within policy.",
  announceItemOpened: (t) => `Opened "${t}"`,
  announceProposalConfirmed: (t) => `Confirmed proposal: ${t}`,
  announceProposalDismissed: (t) => `Dismissed proposal: ${t}`,
};

const EASE_OUT = muiMotion.ease.out;
const ROW_SPRING = muiMotion.spring.snappy;

function MoonIcon() {
  return (
    <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

function TuningIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M14 5v4M4 17h4M12 17h8M8 15v4" />
    </svg>
  );
}

function KindIcon({ kind }: { kind: BriefingItemKind }) {
  if (kind === "decision") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="7" r="2.5" />
        <circle cx="18" cy="17" r="2.5" />
        <path d="M8.5 6H12a3 3 0 0 1 3 3v5a3 3 0 0 0 3 3M12 7h3.5" />
      </svg>
    );
  }
  if (kind === "approval") {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 5 6v5.5c0 4.5 3 8.5 7 9.5 4-1 7-5 7-9.5V6l-7-3Z" />
        <path d="m9 12 2.1 2.1L15.2 10" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}

export function BriefingDigest({
  items,
  quota,
  quietHours,
  proposals = [],
  onConfirmProposal,
  onDismissProposal,
  onOpenItem,
  labels,
}: BriefingDigestProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  const [handledProposals, setHandledProposals] = useState(() => new Map<string, string>());
  const decisions = usePendingRows(proposals, (p) => p.text);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const itemBtnRefs = useRef(new Map<string, HTMLButtonElement>());
  const confirmBtnRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingProposalFocusRef = useRef<string | null>(null);
  const pendingFallbackFocusRef = useRef(false);

  useEffect(() => {
    const current = new Map(proposals.map((p) => [p.id, p.text]));
    setHandledProposals((prev) => {
      const next = new Map([...prev].filter(([id, text]) => current.get(id) === text));
      return next.size === prev.size ? prev : next;
    });
  }, [proposals]);

  useEffect(() => {
    if (openedId && !items.some((it) => it.id === openedId)) {
      setOpenedId(null);
    }
  }, [items, openedId]);

  const counts = useMemo(() => {
    let decisions = 0;
    let approvals = 0;
    let info = 0;
    for (const it of items) {
      if (it.kind === "decision") decisions += 1;
      else if (it.kind === "approval") approvals += 1;
      else info += 1;
    }
    return { decisions, approvals, info };
  }, [items]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.priority === b.priority) return 0;
      return a.priority === "p1" ? -1 : 1;
    });
  }, [items]);

  const visibleProposals = useMemo(
    () => proposals.filter((p) => handledProposals.get(p.id) !== p.text),
    [proposals, handledProposals],
  );

  useEffect(() => {
    if (pendingProposalFocusRef.current) {
      const nextId = pendingProposalFocusRef.current;
      pendingProposalFocusRef.current = null;
      confirmBtnRefs.current.get(nextId)?.focus({ preventScroll: true });
    } else if (pendingFallbackFocusRef.current) {
      pendingFallbackFocusRef.current = false;
      const firstItem = sortedItems[0];
      if (firstItem) {
        itemBtnRefs.current.get(firstItem.id)?.focus({ preventScroll: true });
      }
    }
  }, [visibleProposals, sortedItems]);

  const kindText = (k: BriefingItemKind) =>
    k === "decision" ? L.kindDecision : k === "approval" ? L.kindApproval : L.kindInfo;

  const handleOpenItem = (item: BriefingItem) => {
    setOpenedId(item.id);
    setAnnounce(L.announceItemOpened(item.title));
    onOpenItem?.(item.id);
  };

  const resolveProposal = (proposal: BriefingProposal, action: "confirm" | "dismiss") => {
    const handler = action === "confirm" ? onConfirmProposal : onDismissProposal;
    if (!handler || handledProposals.get(proposal.id) === proposal.text) return;
    decisions.run(proposal, () => handler(proposal.id), (here) => {
      if (!here) return;
      const idx = visibleProposals.findIndex((p) => p.id === proposal.id);
      const card = confirmBtnRefs.current.get(proposal.id)?.closest(".mui-bd-prop");
      if (card?.contains(document.activeElement)) {
        const remaining = visibleProposals.filter((p) => p.id !== proposal.id);
        if (remaining.length) pendingProposalFocusRef.current = remaining[Math.min(idx, remaining.length - 1)].id;
        else pendingFallbackFocusRef.current = true;
      }
      setHandledProposals((prev) => new Map(prev).set(proposal.id, proposal.text));
      setAnnounce(action === "confirm"
        ? L.announceProposalConfirmed(proposal.text)
        : L.announceProposalDismissed(proposal.text));
    });
  };

  const quotaMetrics = useMemo(() => {
    if (!quota) return null;
    const safeUsed = Number.isFinite(quota.used) && quota.used > 0 ? quota.used : 0;
    const safeLimit = Number.isFinite(quota.limit) && quota.limit > 0 ? quota.limit : 1;
    const clamped = Math.min(safeLimit, safeUsed);
    const ratio = quota.limit > 0 ? safeUsed / safeLimit : 0;
    const tier: "ok" | "warn" | "high" = ratio >= 0.95 ? "high" : ratio >= 0.75 ? "warn" : "ok";
    return {
      used: Math.round(safeUsed),
      limit: Math.max(0, Math.round(Number.isFinite(quota.limit) ? quota.limit : 0)),
      progressVal: clamped,
      progressMax: safeLimit,
      tier,
    };
  }, [quota]);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.section
          className="mui-anim mui-bd"
          aria-labelledby={`${uid}-title`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="BriefingDigest" css={css} />
          <span className="mui-bd-sr" role="status" aria-live="polite" aria-atomic="true">
            {announce}
          </span>

          {/* Header: title, decision/approval counts, quiet-hours chip */}
          <div className="mui-bd-head">
            <div className="mui-bd-head-main">
              <h3 id={`${uid}-title`} className="mui-bd-title">
                {L.title}
              </h3>
              <div className="mui-bd-counts">
                <span className="mui-bd-count decision">
                  <i className="mui-bd-dot" aria-hidden="true" />
                  <span>{L.decisionsCount(counts.decisions)}</span>
                </span>
                <span className="mui-bd-count approval">
                  <i className="mui-bd-dot" aria-hidden="true" />
                  <span>{L.approvalsCount(counts.approvals)}</span>
                </span>
              </div>
            </div>

            {quietHours && (
              <span className="mui-bd-quiet" aria-label={L.quietHoursAria(quietHours)}>
                <MoonIcon />
                <span>{L.quietHoursChip(quietHours)}</span>
              </span>
            )}
          </div>

          {/* Quota meter */}
          {quotaMetrics && (
            <div className="mui-bd-quota">
              <div className="mui-bd-quota-top">
                <span id={`${uid}-quota-lbl`} className="mui-bd-quota-label">
                  {L.quotaLabel}
                </span>
                <span className={`mui-bd-quota-val ${quotaMetrics.tier}`}>
                  {L.quotaValue(quotaMetrics.used, quotaMetrics.limit)}
                </span>
              </div>
              <progress
                className={`mui-bd-meter ${quotaMetrics.tier}`}
                value={quotaMetrics.progressVal}
                max={quotaMetrics.progressMax}
                aria-label={L.quotaAria(quotaMetrics.used, quotaMetrics.limit)}
              />
            </div>
          )}

          {/* Priority-sorted briefing items */}
          {sortedItems.length === 0 ? (
            <div className="mui-bd-empty">{L.emptyItems}</div>
          ) : (
            <ul className="mui-bd-list" role="list" aria-label={L.itemsListAria}>
              <AnimatePresence mode="popLayout" initial={false}>
                {sortedItems.map((item) => {
                  const isOpened = openedId === item.id;
                  const interactive = Boolean(onOpenItem);
                  const hasTail = Boolean(item.age || interactive);
                  const rowInner = (
                    <>
                      <span className={`mui-bd-kind-icon ${item.kind}`}>
                        <KindIcon kind={item.kind} />
                      </span>

                      {item.priority === "p1" && (
                        <span className="mui-bd-p1">{L.priorityP1}</span>
                      )}
                      <span className="mui-bd-item-title">{item.title}</span>

                      <span className="mui-bd-item-sub">
                        <span className={`mui-bd-kind-text ${item.kind}`}>
                          {kindText(item.kind)}
                        </span>
                        {typeof item.reversible === "boolean" && (
                          <>
                            <span className="mui-bd-sep" aria-hidden="true">·</span>
                            <span className={`mui-bd-rev ${item.reversible ? "rev" : "irrev"}`}>
                              {item.reversible ? L.reversible : L.irreversible}
                            </span>
                          </>
                        )}
                      </span>

                      {hasTail && (
                        <span className="mui-bd-item-tail">
                          {item.age && <span className="mui-bd-age">{item.age}</span>}
                          {interactive && (
                            <IconArrowUpRight size={13} className="mui-bd-open-icon" />
                          )}
                        </span>
                      )}
                    </>
                  );

                  return (
                    <motion.li
                      key={item.id}
                      layout={reduceMotion ? false : "position"}
                      className="mui-bd-li"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -16, scale: 0.98 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              layout: ROW_SPRING,
                              opacity: { duration: 0.18, ease: EASE_OUT },
                              y: { duration: 0.18, ease: EASE_OUT },
                              x: { duration: 0.18, ease: EASE_OUT },
                            }
                      }
                    >
                      {interactive ? (
                        <button
                          ref={(el) => {
                            if (el) itemBtnRefs.current.set(item.id, el);
                            else itemBtnRefs.current.delete(item.id);
                          }}
                          type="button"
                          className={`mui-bd-row interactive ${isOpened ? "is-selected" : ""}`}
                          title={L.openItemAria(item.title)}
                          onClick={() => handleOpenItem(item)}
                        >
                          {rowInner}
                        </button>
                      ) : (
                        <div className="mui-bd-row">{rowInner}</div>
                      )}
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}

          {/* Tuning proposals with Motion exit */}
          <AnimatePresence initial={false}>
            {visibleProposals.length > 0 && (
              <motion.div
                key="proposals-section"
                className="mui-bd-proposals-wrap"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
              >
                <div className="mui-bd-proposals">
                  <div className="mui-bd-prop-head">
                    <TuningIcon />
                    <span>{L.proposalsHeading(visibleProposals.length)}</span>
                  </div>
                  <div className="mui-bd-prop-list">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {visibleProposals.map((proposal) => (
                        <motion.div
                          key={proposal.id}
                          layout={reduceMotion ? false : "position"}
                          className="mui-bd-prop"
                          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={
                            reduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.96, x: -18 }
                          }
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : {
                                  layout: ROW_SPRING,
                                  opacity: { duration: 0.18, ease: EASE_OUT },
                                  scale: { duration: 0.18, ease: EASE_OUT },
                                  x: { duration: 0.2, ease: EASE_OUT },
                                }
                          }
                        >
                          <p className="mui-bd-prop-text">{proposal.text}</p>
                          <div className="mui-bd-prop-actions">
                            <button
                              ref={(el) => {
                                if (el) confirmBtnRefs.current.set(proposal.id, el);
                                else confirmBtnRefs.current.delete(proposal.id);
                              }}
                              type="button"
                              className="mui-bd-btn primary"
                              disabled={!onConfirmProposal}
                              {...held(decisions.of(proposal))}
                              aria-label={L.confirmProposalAria(proposal.text)}
                              onClick={() => resolveProposal(proposal, "confirm")}
                            >
                              <IconCheck size={12} />
                              <span>{L.confirmProposal}</span>
                            </button>
                            <button
                              type="button"
                              className="mui-bd-btn"
                              disabled={!onDismissProposal}
                              {...held(decisions.of(proposal))}
                              aria-label={L.dismissProposalAria(proposal.text)}
                              onClick={() => resolveProposal(proposal, "dismiss")}
                            >
                              <IconX size={12} />
                              <span>{L.dismissProposal}</span>
                            </button>
                          </div>
                          <ActionNote flush state={decisions.of(proposal)} labels={L} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-bd,.mui-bd *{box-sizing:border-box}
.mui-bd{
  
  position:relative;
  width:100%;
  container:mui-bd / inline-size;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
}
.mui-bd-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-bd-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:wrap;
  padding:12px 16px;
  border-bottom:1px solid var(--mui-border);
}
.mui-bd-head-main{
  display:flex;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
  min-width:0;
}
.mui-bd-title{
  margin:0;
  font:var(--mui-weight-strong) 14px/1.3 var(--mui-font);
  color:var(--mui-text);
  white-space:nowrap;
}
.mui-bd-counts{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex-wrap:wrap;
}
.mui-bd-count{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:22px;
  padding:0 8.5px;
  border-radius:999px;
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-count.decision{
  background:var(--mui-purple-soft);
  color:var(--mui-purple);
}
.mui-bd-count.approval{
  background:var(--mui-amber-soft);
  color:var(--mui-amber);
}
.mui-bd-dot{
  width:5.5px;
  height:5.5px;
  border-radius:50%;
  background:currentColor;
  flex:none;
}
.mui-bd-quiet{
  display:inline-flex;
  align-items:center;
  gap:5px;
  height:24px;
  padding:0 9.5px;
  border:1px solid var(--mui-border);
  border-radius:999px;
  background:var(--mui-surface);
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-font);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}

.mui-bd-quota{
  display:grid;
  gap:6px;
  padding:10px 16px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bd-quota-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  font-size:12px;
}
.mui-bd-quota-label{
  color:var(--mui-muted);
  font-weight:var(--mui-weight-medium);
}
.mui-bd-quota-val{
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-muted);
}
.mui-bd-quota-val.warn{color:var(--mui-amber)}
.mui-bd-quota-val.high{color:var(--mui-red)}

.mui-bd-meter{
  --mui-bd-fill:var(--mui-blue);
  --mui-bd-radius:999px;
  display:block;
  width:100%;
  height:6px;
  appearance:none;
  border:0 solid;
  border-radius:var(--mui-bd-radius);
  background:var(--mui-surface-2);
  overflow:clip;
}
.mui-bd-meter.warn{--mui-bd-fill:var(--mui-amber)}
.mui-bd-meter.high{--mui-bd-fill:var(--mui-red)}
.mui-bd-meter::-webkit-progress-bar{background:transparent}
.mui-bd-meter::-webkit-progress-value{
  background:var(--mui-bd-fill);
  border-radius:var(--mui-bd-radius);
  transition:inline-size var(--mui-dur-slow) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}
.mui-bd-meter::-moz-progress-bar{
  background:var(--mui-bd-fill);
  border-radius:var(--mui-bd-radius);
  transition:inline-size var(--mui-dur-slow) var(--mui-ease-out),background-color var(--mui-dur-base) var(--mui-ease-out);
}

.mui-bd-empty{
  padding:26px 16px;
  text-align:center;
  color:var(--mui-muted);
  font-size:13px;
}
.mui-bd-list{
  position:relative;
  list-style:none;
  margin:0;
  padding:6px;
  display:flex;
  flex-direction:column;
  gap:2px;
}
.mui-bd-li{min-width:0}
.mui-bd-row{
  display:grid;
  grid-template-columns:38px max-content minmax(0,1fr) max-content;
  column-gap:0;
  row-gap:2px;
  align-items:center;
  width:100%;
  margin:0;
  padding:9px;
  border:1px solid transparent;
  border-radius:10px;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
  appearance:none;
}
.mui-bd-row.interactive{
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bd-row.interactive:hover{
  background:var(--mui-surface);
}
.mui-bd-row.interactive:active{
  transform:scale(.992);
}
.mui-bd-row.interactive.is-selected{
  background:var(--mui-surface);
  border-color:var(--mui-border);
}
.mui-bd-row.interactive:focus-visible,
.mui-bd-btn:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-bd-row.interactive:focus-visible{outline-offset:-2px}

.mui-bd-kind-icon{
  grid-column:1;
  grid-row:1 / span 2;
  align-self:start;
  justify-self:start;
  margin-top:4px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  border-radius:8px;
  flex:none;
}
.mui-bd-kind-icon.decision{background:var(--mui-purple-soft);color:var(--mui-purple)}
.mui-bd-kind-icon.approval{background:var(--mui-amber-soft);color:var(--mui-amber)}
.mui-bd-kind-icon.info{background:var(--mui-blue-soft);color:var(--mui-blue)}

.mui-bd-p1{
  grid-column:2;
  grid-row:1;
  align-self:start;
  margin:1px 6px 0 0;
  display:inline-flex;
  align-items:center;
  height:18px;
  padding:0 6px;
  border-radius:5px;
  background:var(--mui-red-soft);
  color:var(--mui-red);
  font:var(--mui-weight-strong) 12px/1 var(--mui-mono);
  letter-spacing:.02em;
  white-space:nowrap;
}
.mui-bd-item-title{
  grid-column:3;
  grid-row:1;
  min-width:0;
  font-weight:var(--mui-weight-medium);
  font-size:13.5px;
  line-height:1.4;
  color:var(--mui-text);
  white-space:normal;
  overflow-wrap:break-word;
}
.mui-bd-item-sub{
  grid-column:2 / 4;
  grid-row:2;
  min-width:0;
  display:inline-flex;
  align-items:center;
  flex-wrap:wrap;
  gap:2px 5px;
  font-size:11.5px;
  line-height:1.35;
  color:var(--mui-muted);
}
.mui-bd-kind-text{font-weight:var(--mui-weight-medium)}
.mui-bd-sep{color:var(--mui-faint)}
.mui-bd-rev.rev{color:var(--mui-green-text)}
.mui-bd-rev.irrev{color:var(--mui-amber)}

.mui-bd-item-tail{
  grid-column:4;
  grid-row:1 / span 2;
  align-self:center;
  justify-self:end;
  margin-left:10px;
  display:inline-flex;
  align-items:center;
  gap:6px;
  white-space:nowrap;
}
.mui-bd-age{
  font-size:11.5px;
  color:var(--mui-faint);
  font-variant-numeric:tabular-nums;
  white-space:nowrap;
}
.mui-bd-open-icon{
  flex:none;
  color:var(--mui-faint);
  transition:transform var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bd-row.interactive:hover .mui-bd-open-icon{
  color:var(--mui-text);
  transform:translate(1px,-1px);
}

.mui-bd-proposals-wrap{overflow:hidden}
.mui-bd-proposals{
  padding:10px 16px 14px;
  border-top:1px solid var(--mui-border);
  background:var(--mui-surface);
}
.mui-bd-prop-head{
  display:flex;
  align-items:center;
  gap:6px;
  padding:0 0 8px;
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 11.5px/1.2 var(--mui-font);
}
.mui-bd-prop-list{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:6px;
}
.mui-bd-prop{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  flex-wrap:wrap;
  padding:9px 11px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-panel);
}
.mui-bd-prop-text{
  margin:0;
  flex:1 1 200px;
  min-width:0;
  font-size:12.5px;
  line-height:1.45;
  color:var(--mui-text);
  overflow-wrap:break-word;
}
.mui-bd-prop-actions{
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
}
.mui-bd-btn{
  display:inline-flex;
  align-items:center;
  gap:4.5px;
  min-height:26px;
  padding:0 10px;
  border:1px solid var(--mui-border);
  border-radius:7px;
  background:var(--mui-bg);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 12px/1 var(--mui-font);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-bd-btn:hover{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}
.mui-bd-btn:active{transform:scale(.97)}
.mui-bd-btn.primary{
  background:var(--mui-primary);
  border-color:var(--mui-primary);
  color:var(--mui-primary-text);
}
.mui-bd-btn.primary:hover{
  background:var(--mui-primary);
  opacity:.88;
}

@container mui-bd (max-width: 479.98px){
  .mui-bd-row{
    row-gap:4px;
    padding:10px 9px;
  }
  .mui-bd-kind-icon{
    margin-top:1px;
  }
  .mui-bd-item-title{
    grid-column:2 / 5;
    grid-row:1;
  }
  .mui-bd-p1{
    grid-column:2;
    grid-row:2;
    align-self:center;
    margin:0 6px 0 0;
  }
  .mui-bd-item-sub{
    grid-column:3;
    grid-row:2;
  }
  .mui-bd-item-tail{
    grid-column:4;
    grid-row:2;
    margin-left:8px;
  }
}

@media (prefers-reduced-motion: reduce){
  .mui-bd-meter::-webkit-progress-value,
  .mui-bd-meter::-moz-progress-bar,
  .mui-bd-row.interactive,
  .mui-bd-open-icon,
  .mui-bd-btn{transition:none}
}
`;
