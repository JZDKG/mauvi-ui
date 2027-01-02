import { useEffect, useRef } from "react";

// Open layers, innermost last. Escape closes one at a time.
const layers: object[] = [];

export interface DismissOptions {
  /** Elements that count as inside. Without it only Escape dismisses, as for a tooltip. */
  inside?: () => (Element | null | undefined)[];
  /** Counts as inside. Escape returns the focus here if the layer held it. */
  trigger?: () => HTMLElement | null | undefined;
  /** Also dismiss when focus moves outside. Use it for menus. */
  onFocusOut?: boolean;
}

/**
 * Close a menu, popover or tooltip on Escape, or when the user presses outside it.
 * Escape is left alone if an inner control already handled it or an input method is composing.
 */
export function useDismiss(
  open: boolean,
  onDismiss: (reason: "escape" | "outside") => void,
  options: DismissOptions = {},
) {
  const latest = useRef({ onDismiss, ...options });
  useEffect(() => {
    latest.current = { onDismiss, ...options };
  });
  useEffect(() => {
    if (!open) return;
    const layer = {};
    layers.push(layer);
    const outside = (e: Event) => {
      const { inside, trigger, onFocusOut, onDismiss } = latest.current;
      if (!inside || (e.type === "focusin" && !onFocusOut)) return;
      // The path still holds elements that the press itself has removed.
      const path = e.composedPath();
      if (![...inside(), trigger?.()].some((el) => el && path.includes(el))) onDismiss("outside");
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      if (layers.at(-1) !== layer) return;
      // Also keeps a host <dialog> around the popover open.
      e.preventDefault();
      const { inside, trigger, onDismiss } = latest.current;
      const focused = document.activeElement;
      const held = focused === document.body || inside?.().some((el) => el?.contains(focused));
      onDismiss("escape");
      if (held) trigger?.()?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
}

/** Run `place` now and whenever the elements, the window or any scroll container move. */
export function trackPosition(place: (e?: Event) => void, ...elements: (Element | null | undefined)[]) {
  place();
  const observer = new ResizeObserver(() => place());
  for (const el of elements) if (el) observer.observe(el);
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, true);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", place);
    window.removeEventListener("scroll", place, true);
  };
}

/** Shift an absolutely positioned panel sideways so that it stays within `bounds`. */
export function clampX(panel: HTMLElement, bounds: Element, margin: number) {
  panel.style.marginLeft = "0px";
  const box = bounds.getBoundingClientRect(),
    rect = panel.getBoundingClientRect();
  const over = Math.max(0, rect.right - (box.right - margin));
  const shift = Math.max(-over, box.left + margin - rect.left);
  if (over || shift > 0) panel.style.marginLeft = Math.round(shift) + "px";
}

const focusable =
  'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]';

/** Keep Tab inside a modal. Call it from the keydown handler. */
export function trapTab(e: { key: string; shiftKey: boolean; preventDefault(): void }, modal: HTMLElement | null) {
  if (e.key !== "Tab" || !modal) return;
  const stops = Array.from(modal.querySelectorAll<HTMLElement>(focusable)).filter(
    (el) => el.tabIndex >= 0 && el.getClientRects().length > 0,
  );
  const edge = stops.at(e.shiftKey ? 0 : -1);
  if (!edge || document.activeElement === edge || !modal.contains(document.activeElement)) {
    e.preventDefault();
    stops.at(e.shiftKey ? -1 : 0)?.focus();
  }
}

/**
 * Place a panel under or over its anchor, whichever fits, and keep it on screen.
 * Coordinates are relative to the panel's offset parent, which may be scaled.
 */
export function placePanel(
  box: HTMLElement,
  anchor: Element,
  align: "left" | "right" | "center" | "span" = "center",
  preferTop = false,
) {
  const root = box.offsetParent as HTMLElement | null;
  if (!root) return;
  const r = root.getBoundingClientRect(),
    a = anchor.getBoundingClientRect(),
    scale = r.width / root.offsetWidth || 1;
  const frame = box.closest("[data-composer-frame]")?.getBoundingClientRect();
  const ceiling = Math.max(8, (frame?.top ?? 0) + 8 * scale),
    floor = Math.min(innerHeight - 8, (frame?.bottom ?? innerHeight) - 8 * scale);
  const gap = align === "span" ? 6 * scale : 0;
  const up = (align === "span" ? r.top : a.top) - gap,
    down = (align === "span" ? r.bottom : a.bottom) + gap;
  const above = up - ceiling,
    below = floor - down;
  const top = preferTop
    ? above >= Math.min(box.scrollHeight * scale, below) - 1
    : below < Math.min(box.scrollHeight * scale, above);
  const x =
    align === "span"
      ? r.left
      : align === "left"
        ? a.left
        : align === "right"
          ? a.right - box.offsetWidth * scale
          : (a.right + a.left - box.offsetWidth * scale) / 2;
  const min = Math.max(6, r.left),
    max = Math.min(innerWidth - 6, r.right) - box.offsetWidth * scale;
  const left = Math.max(min, Math.min(x, max));
  box.style.left = (left - r.left) / scale + "px";
  const available = Math.max(60, (top ? above : below) / scale);
  box.style.maxHeight = Math.min(available, align === "span" ? 310 : 390) + "px";
  const height =
    preferTop && box.scrollHeight > box.clientHeight
      ? box.getBoundingClientRect().height
      : box.offsetHeight * scale;
  box.style.top = (top ? up - r.top - height : down - r.top) / scale + "px";
  box.style.transformOrigin = (align === "span" ? "left" : align) + " " + (top ? "bottom" : "top");
  box.dataset.above = String(top);
}
