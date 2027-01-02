/**
 * Where a key moves the active row of a menu or listbox: arrows, Home and End.
 * Disabled rows are skipped. Returns undefined for other keys, or if there is nowhere to go.
 */
export function nextRow(
  key: string,
  active: number,
  count: number,
  { loop = true, disabled }: { loop?: boolean; disabled?: (index: number) => boolean | undefined } = {},
): number | undefined {
  const step = key === "ArrowDown" || key === "Home" ? 1 : key === "ArrowUp" || key === "End" ? -1 : 0;
  if (!step) return;
  const jump = key === "Home" || key === "End";
  // With no active row, Down starts at the first and Up at the last.
  let index = step === 1 ? (jump ? 0 : active + 1) : jump || active < 0 ? count - 1 : active - 1;
  for (let tries = 0; tries < count; tries++, index += step) {
    if (loop) index = (index + count) % count;
    else if (index < 0 || index >= count) return active < 0 ? undefined : active;
    if (!disabled?.(index)) return index;
  }
}

/** Arrow keys for menus whose rows take focus themselves. Returns whether the key was used. */
export function moveFocus(
  e: { key: string; preventDefault(): void },
  list: Element | null | undefined,
  selector: string,
  options?: { loop?: boolean },
) {
  const rows = Array.from(list?.querySelectorAll<HTMLElement>(selector) ?? []);
  const next = nextRow(e.key, rows.findIndex((row) => row.contains(document.activeElement)), rows.length, {
    ...options,
    disabled: (i) => rows[i].matches(":disabled,[aria-disabled=true]"),
  });
  if (next === undefined) return false;
  e.preventDefault();
  rows[next].focus();
  return true;
}

/** Scroll a row into its list only. scrollIntoView() would also scroll the page. */
export function revealRow(list: HTMLElement | null | undefined, row: HTMLElement | null | undefined, margin = 0) {
  if (!list || !row) return;
  const box = list.getBoundingClientRect(),
    rect = row.getBoundingClientRect();
  const scale = box.height / list.offsetHeight || 1;
  const top = (rect.top - box.top) / scale - list.clientTop,
    bottom = top + rect.height / scale;
  if (top < margin) list.scrollTop += top - margin;
  else if (bottom > list.clientHeight - margin) list.scrollTop += bottom - list.clientHeight + margin;
}
