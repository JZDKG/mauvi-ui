// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion, ActionNote, actionLabels, held, usePendingRows, type ActionLabels } from "./shared.js";
import { IconChevronLeft, IconChevronRight } from "./icons";

export interface AgentBoardColumn {
  id: string;
  label: string;
}

export type AgentBoardPriority = "high" | "normal" | "low";

export interface AgentBoardCard {
  id: string;
  title: string;
  agent: string;
  columnId: string;
  elapsedLabel?: string;
  /** 数字按美元格式化，字符串原样显示 */
  cost?: string | number;
  priority?: AgentBoardPriority;
}

export interface AgentBoardLabels extends ActionLabels {
  columnCountAria?: (count: number) => string;
  highPriority?: string;
  cardAria?: (info: {
    title: string;
    agent: string;
    highPriority: boolean;
    column: string;
    movable: boolean;
  }) => string;
  moveToTitle?: (column: string) => string;
  moveToAria?: (cardTitle: string, column: string) => string;
  atFirstColumnAria?: (column: string) => string;
  atLastColumnAria?: (column: string) => string;
  dropHereActive?: string;
  dropHereIdle?: string;
  movedAnnouncement?: (cardTitle: string, column: string) => string;
}

export interface AgentBoardProps {
  columns?: AgentBoardColumn[];
  cards?: AgentBoardCard[];
  /** The card moves at once. Return false or reject to put it back. */
  onMove?: (cardId: string, fromColumnId: string, toColumnId: string) => unknown;
  labels?: AgentBoardLabels;
}

const DEFAULT_LABELS: Required<AgentBoardLabels> = {
  ...actionLabels,
  columnCountAria: (count) => `${count} ${count === 1 ? "task" : "tasks"}`,
  highPriority: "High priority",
  cardAria: ({ title, agent, highPriority, column, movable }) =>
    `${title}, ${agent}${highPriority ? ", high priority" : ""}, column: ${column}${movable ? ", use Left and Right arrow keys to move across columns" : ""}`,
  moveToTitle: (column) => `Move to "${column}"`,
  moveToAria: (cardTitle, column) => `Move "${cardTitle}" to "${column}"`,
  atFirstColumnAria: (column) => `Already in first column "${column}"`,
  atLastColumnAria: (column) => `Already in last column "${column}"`,
  dropHereActive: "Release to drop here",
  dropHereIdle: "Drop here",
  movedAnnouncement: (cardTitle, column) => `Moved "${cardTitle}" to "${column}"`,
};

const DEFAULT_COLUMNS: AgentBoardColumn[] = [
  { id: "queued", label: "Queued" },
  { id: "running", label: "Running" },
  { id: "approval", label: "Needs approval" },
  { id: "done", label: "Done" },
];

const EMPTY_CARDS: AgentBoardCard[] = [];

const COLUMN_DOT: Record<string, string> = {
  queued: "var(--mui-faint)",
  running: "var(--mui-blue)",
  approval: "var(--mui-amber)",
  done: "var(--mui-green)",
};

const EASE_OUT = muiMotion.ease.out;
const CARD_SPRING = muiMotion.spring.snappy;

const formatCost = (cost: string | number) => {
  if (typeof cost === "number") return Number.isFinite(cost) ? `$${cost.toFixed(2)}` : "—";
  return cost;
};

const isApprovalColumn = (col: AgentBoardColumn) =>
  col.id === "approval" || /approval/i.test(col.label) || col.label.includes("待审批");

const cardsSignature = (list: AgentBoardCard[]) =>
  JSON.stringify(list.map((c) => [c.id, c.title, c.agent, c.columnId, c.elapsedLabel, c.cost, c.priority]));

type PendingFocus = {
  cardId: string;
  target: "card" | "prev" | "next";
};

export function AgentBoard({
  columns = DEFAULT_COLUMNS,
  cards: cardsProp = EMPTY_CARDS,
  onMove,
  labels,
}: AgentBoardProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const uid = useId();
  const reduceMotion = useHydratedReducedMotion();
  const [cards, setCards] = useState<AgentBoardCard[]>(cardsProp);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const prevPropSigRef = useRef<string>(cardsSignature(cardsProp));
  const cardRefs = useRef(new Map<string, HTMLElement | null>());
  const prevBtnRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const nextBtnRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const pendingFocusRef = useRef<PendingFocus | null>(null);
  const lastAnnounceRef = useRef("");
  const announceRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (announceRafRef.current != null) cancelAnimationFrame(announceRafRef.current);
    };
  }, []);

  useEffect(() => {
    const nextSig = cardsSignature(cardsProp);
    if (nextSig !== prevPropSigRef.current) {
      prevPropSigRef.current = nextSig;
      setCards(cardsProp);
    }
  }, [cardsProp]);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;
    if (pending.target === "card") {
      cardRefs.current.get(pending.cardId)?.focus({ preventScroll: true });
      return;
    }
    const primary = pending.target === "prev"
      ? prevBtnRefs.current.get(pending.cardId)
      : nextBtnRefs.current.get(pending.cardId);
    const fallback = pending.target === "prev"
      ? nextBtnRefs.current.get(pending.cardId)
      : prevBtnRefs.current.get(pending.cardId);
    if (primary && !primary.disabled) {
      primary.focus({ preventScroll: true });
    } else if (fallback && !fallback.disabled) {
      fallback.focus({ preventScroll: true });
    } else {
      cardRefs.current.get(pending.cardId)?.focus({ preventScroll: true });
    }
  }, [cards]);

  const cardsByCol = useMemo(() => {
    const map = new Map<string, AgentBoardCard[]>();
    for (const col of columns) map.set(col.id, []);
    for (const card of cards) {
      map.get(card.columnId)?.push(card);
    }
    return map;
  }, [cards, columns]);

  // The host answers by changing the card's column in `cards`.
  const hostColumns = new Map(cardsProp.map((c) => [c.id, c.columnId]));
  const moves = usePendingRows(cardsProp, (c) => hostColumns.get(c.id));

  const pushAnnouncement = (message: string) => {
    let msg = message;
    if (msg === lastAnnounceRef.current) msg += "\u00A0";
    lastAnnounceRef.current = msg;
    if (announceRafRef.current != null) cancelAnimationFrame(announceRafRef.current);
    setAnnounce("");
    announceRafRef.current = requestAnimationFrame(() => setAnnounce(msg));
  };

  const moveCard = (
    cardId: string,
    toColumnId: string,
    focusTarget?: PendingFocus["target"],
  ) => {
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.columnId === toColumnId) return;
    if (held(moves.of(card))) return;
    const fromColumnId = card.columnId;
    const follower = cards[cards.indexOf(card) + 1]?.id;
    if (focusTarget) {
      pendingFocusRef.current = { cardId, target: focusTarget };
    }
    const targetCol = columns.find((c) => c.id === toColumnId);
    // 移到数组末尾，使其落在目标列底部
    setCards((prev) => [...prev.filter((c) => c.id !== cardId), { ...card, columnId: toColumnId }]);
    // Moving is easy to undo, so the card moves at once and goes back if the host refuses.
    moves.run(
      card,
      () => onMove?.(cardId, fromColumnId, toColumnId) ?? true,
      () => pushAnnouncement(L.movedAnnouncement(card.title, targetCol?.label ?? toColumnId)),
      (here) => {
        if (!here) return;
        if (cardRefs.current.get(cardId)?.contains(document.activeElement))
          pendingFocusRef.current = { cardId, target: focusTarget ?? "card" };
        setCards((prev) => {
          const rest = prev.filter((c) => c.id !== cardId);
          const at = rest.findIndex((c) => c.id === follower);
          return at < 0 ? [...rest, card] : [...rest.slice(0, at), card, ...rest.slice(at)];
        });
      },
    );
  };

  const onDragStart = (e: DragEvent<HTMLElement>, cardId: string) => {
    setDragId(cardId);
    e.dataTransfer.setData("text/plain", cardId);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>, toColumnId: string) => {
    e.preventDefault();
    const cardId = dragId || e.dataTransfer.getData("text/plain");
    setOverColumnId(null);
    setDragId(null);
    if (!cardId) return;
    moveCard(cardId, toColumnId);
  };

  const onCardKeyDown = (e: KeyboardEvent<HTMLElement>, card: AgentBoardCard) => {
    if (e.target !== e.currentTarget) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const colIdx = columns.findIndex((c) => c.id === card.columnId);
    if (colIdx < 0) return;
    const targetIdx = e.key === "ArrowLeft" ? colIdx - 1 : colIdx + 1;
    if (targetIdx < 0 || targetIdx >= columns.length) return;
    e.preventDefault();
    moveCard(card.id, columns[targetIdx].id, "card");
  };

  return (
    <LayoutGroup id={uid}>
      <motion.div
        className="mui-anim mui-ab"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.base, ease: EASE_OUT }}
      >
        <ComponentStyles name="AgentBoard" css={css} />
        {columns.map((col, colIdx) => {
          const colCards = cardsByCol.get(col.id) ?? [];
          const approval = isApprovalColumn(col);
          const headingId = `${uid}-col-${colIdx}`;
          const prevCol = colIdx > 0 ? columns[colIdx - 1] : null;
          const nextCol = colIdx < columns.length - 1 ? columns[colIdx + 1] : null;
          return (
            <div
              key={col.id}
              role="group"
              className={`mui-ab-col ${overColumnId === col.id ? "over" : ""}`}
              aria-labelledby={headingId}
              data-column={col.id}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                const dragged = cards.find((c) => c.id === dragId);
                if (dragged && dragged.columnId !== col.id) setOverColumnId(col.id);
              }}
              onDragLeave={(e) => {
                const rel = e.relatedTarget;
                if (!(rel instanceof Node) || !e.currentTarget.contains(rel)) setOverColumnId(null);
              }}
              onDrop={(e) => onDrop(e, col.id)}
            >
              <header className="mui-ab-col-head">
                <span
                  className={`mui-ab-col-dot ${col.id === "running" ? "pulse" : ""}`}
                  style={{ background: COLUMN_DOT[col.id] ?? "var(--mui-faint)" }}
                  aria-hidden="true"
                />
                <span id={headingId} className="mui-ab-col-label">{col.label}</span>
                <motion.span
                  key={colCards.length}
                  className="mui-ab-count"
                  aria-label={L.columnCountAria(colCards.length)}
                  initial={reduceMotion ? false : { opacity: 0.6, scale: 0.86 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: muiMotion.duration.base, ease: EASE_OUT }}
                >
                  {colCards.length}
                </motion.span>
              </header>

              <div className="mui-ab-cards">
                {colCards.map((card) => (
                  <motion.div
                    key={card.id}
                    className="mui-ab-card-slot"
                    layoutId={`${uid}-card-${card.id}`}
                    layout={!reduceMotion ? "position" : false}
                    transition={reduceMotion ? { duration: 0 } : CARD_SPRING}
                  >
                    <article
                      ref={(el) => {
                        if (el) cardRefs.current.set(card.id, el);
                        else cardRefs.current.delete(card.id);
                      }}
                      className={`mui-ab-card ${approval ? "approval" : ""} ${dragId === card.id ? "dragging" : ""}`}
                      tabIndex={0}
                      draggable
                      aria-label={L.cardAria({
                        title: card.title,
                        agent: card.agent,
                        highPriority: card.priority === "high",
                        column: col.label,
                        movable: columns.length > 1,
                      })}
                      onKeyDown={(e) => onCardKeyDown(e, card)}
                      onDragStart={(e) => onDragStart(e, card.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverColumnId(null);
                      }}
                    >
                      <div className="mui-ab-card-title">
                        {card.priority === "high" && (
                          <span className="mui-ab-priority" role="img" title={L.highPriority} aria-label={L.highPriority} />
                        )}
                        <span className="mui-ab-card-title-text">{card.title}</span>
                      </div>
                      <div className="mui-ab-agent-row">
                        <span className="mui-ab-agent">{card.agent}</span>
                        {columns.length > 1 && (
                          <div className="mui-ab-move-btns">
                            <button
                              ref={(el) => {
                                if (el) prevBtnRefs.current.set(card.id, el);
                                else prevBtnRefs.current.delete(card.id);
                              }}
                              type="button"
                              className="mui-ab-move-btn"
                              disabled={!prevCol}
                              {...held(moves.of(card))}
                              draggable={false}
                              aria-label={prevCol ? L.moveToAria(card.title, prevCol.label) : L.atFirstColumnAria(col.label)}
                              title={prevCol ? L.moveToTitle(prevCol.label) : undefined}
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (prevCol) moveCard(card.id, prevCol.id, "prev");
                              }}
                            >
                              <IconChevronLeft size={13} />
                            </button>
                            <button
                              ref={(el) => {
                                if (el) nextBtnRefs.current.set(card.id, el);
                                else nextBtnRefs.current.delete(card.id);
                              }}
                              type="button"
                              className="mui-ab-move-btn"
                              disabled={!nextCol}
                              {...held(moves.of(card))}
                              draggable={false}
                              aria-label={nextCol ? L.moveToAria(card.title, nextCol.label) : L.atLastColumnAria(col.label)}
                              title={nextCol ? L.moveToTitle(nextCol.label) : undefined}
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (nextCol) moveCard(card.id, nextCol.id, "next");
                              }}
                            >
                              <IconChevronRight size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                      {(card.elapsedLabel !== undefined || card.cost !== undefined) && (
                        <div className="mui-ab-meta">
                          <span>{card.elapsedLabel ?? ""}</span>
                          {card.cost !== undefined && <span className="mui-ab-cost">{formatCost(card.cost)}</span>}
                        </div>
                      )}
                      <ActionNote flush state={moves.of(card)} labels={L} />
                    </article>
                  </motion.div>
                ))}
                <AnimatePresence initial={false}>
                  {colCards.length === 0 && (
                    <motion.div
                      key="empty"
                      className={`mui-ab-empty ${overColumnId === col.id ? "over" : ""}`}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                      transition={reduceMotion ? { duration: muiMotion.duration.instant } : { duration: muiMotion.duration.base, ease: EASE_OUT }}
                    >
                      {overColumnId === col.id ? L.dropHereActive : L.dropHereIdle}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
        <div className="mui-ab-sr" role="status" aria-live="polite" aria-atomic="true">{announce}</div>
      </motion.div>
    </LayoutGroup>
  );
}

const css = `
.mui-ab,.mui-ab *{box-sizing:border-box}
.mui-ab{
  --mui-ab-col-bg:var(--mui-surface);
  --mui-ab-card-bg:var(--mui-panel);
  --mui-ab-amber-border:color-mix(in srgb,var(--mui-amber) 36%,transparent);
  display:flex;
  gap:10px;
  overflow-x:auto;
  padding:4px 4px 6px;
  font:13.5px/1.5 var(--mui-font);
  color:var(--mui-text);
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
:is(.dark,[data-theme="dark"]) .mui-ab{
  --mui-ab-col-bg:var(--mui-surface);
  --mui-ab-card-bg:var(--mui-surface-2);
  --mui-ab-amber-border:color-mix(in srgb,var(--mui-amber) 42%,transparent);
}
.mui-ab::-webkit-scrollbar{height:6px}
.mui-ab::-webkit-scrollbar-thumb{background:var(--mui-border-strong);border-radius:99px}
.mui-ab-col{
  flex:1 0 176px;
  min-width:176px;
  padding:9px;
  border:1px solid var(--mui-border);
  border-radius:14px;
  background:var(--mui-ab-col-bg);
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-col.over{
  border-style:dashed;
  border-color:var(--mui-blue);
  background:var(--mui-blue-soft);
}
.mui-ab-col-head{display:flex;align-items:center;gap:6px;padding:1px 3px 9px}
.mui-ab-col-dot{width:7px;height:7px;border-radius:50%;flex:none}
.mui-ab-col-dot.pulse{animation:mui-ab-pulse 1.8s var(--mui-ease-out) infinite}
@keyframes mui-ab-pulse{
  0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--mui-blue) 45%,transparent)}
  70%{box-shadow:0 0 0 6px transparent}
  100%{box-shadow:0 0 0 0 transparent}
}
.mui-ab-col-label{
  min-width:0;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-size:12.5px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
}
.mui-ab-count{
  flex:none;
  margin-left:auto;
  min-width:20px;
  height:19px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:0 6px;
  border-radius:99px;
  background:var(--mui-panel);
  border:1px solid var(--mui-border);
  font-family:var(--mui-mono);
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-ab-cards{display:flex;flex-direction:column;gap:8px;min-height:54px}
.mui-ab-card-slot{min-width:0}
.mui-ab-card{
  padding:10px 10px 9px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-ab-card-bg);
  box-shadow:var(--mui-shadow-sm);
  cursor:grab;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-card:hover{border-color:var(--mui-border-strong)}
.mui-ab-card:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-ab-card:active:not(.dragging){cursor:grabbing;transform:scale(.97)}
.mui-ab-card.dragging{opacity:.42;cursor:grabbing}
.mui-ab-card.approval{
  border-color:var(--mui-ab-amber-border);
  border-left:3px solid var(--mui-amber);
  background:var(--mui-amber-soft);
}
.mui-ab-card.approval:hover{
  border-color:var(--mui-amber);
  border-left-color:var(--mui-amber);
}
.mui-ab-card-title{display:flex;align-items:flex-start;gap:6px;font-size:13px;font-weight:var(--mui-weight-medium);line-height:1.4}
.mui-ab-card-title-text{min-width:0;overflow-wrap:anywhere}
.mui-ab-priority{width:7px;height:7px;margin-top:5px;border-radius:50%;background:var(--mui-red);flex:none}
.mui-ab-agent-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
  margin-top:5px;
}
.mui-ab-agent{
  min-width:0;
  font-size:12px;
  color:var(--mui-muted);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.mui-ab-move-btns{display:inline-flex;align-items:center;gap:2px;flex:none}
.mui-ab-move-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-width:24px;
  min-height:24px;
  padding:0;
  border:1px solid transparent;
  border-radius:6px;
  background:transparent;
  color:var(--mui-muted);
  cursor:pointer;
  opacity:.6;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-card:hover .mui-ab-move-btn:not(:disabled),
.mui-ab-card:focus-within .mui-ab-move-btn:not(:disabled){opacity:1}
.mui-ab-move-btn:hover:not(:disabled){
  background:var(--mui-surface-2);
  border-color:var(--mui-border);
  color:var(--mui-text);
  opacity:1;
}
.mui-ab-move-btn:active:not(:disabled){transform:scale(.97)}
.mui-ab-move-btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:1px;opacity:1}
.mui-ab-move-btn:disabled{opacity:.24;cursor:not-allowed}
.mui-ab-meta{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-top:7px;
  padding-top:6px;
  border-top:1px solid color-mix(in srgb,var(--mui-border) 72%,transparent);
  font-family:var(--mui-mono);
  font-size:11.5px;
  color:var(--mui-muted);
  font-variant-numeric:tabular-nums;
}
.mui-ab-cost{margin-left:auto}
.mui-ab-empty{
  padding:14px 8px;
  border:1px dashed var(--mui-border-strong);
  border-radius:10px;
  color:var(--mui-muted);
  font-size:12px;
  text-align:center;
  transition:border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-ab-empty.over{
  border-color:var(--mui-blue);
  color:var(--mui-blue);
  background:color-mix(in srgb,var(--mui-panel) 60%,transparent);
}
.mui-ab-sr{position:absolute;clip-path:inset(50%);overflow:hidden;width:1px;height:1px;margin:-1px;padding:0;border:0;white-space:nowrap}
@media (prefers-reduced-motion: reduce){
  .mui-ab-col-dot.pulse{animation:none!important}
  .mui-ab-card,.mui-ab-move-btn{transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),opacity var(--mui-dur-fast) var(--mui-ease-out)!important}
  .mui-ab-card:active:not(.dragging),.mui-ab-move-btn:active:not(:disabled){transform:none}
}
`;
