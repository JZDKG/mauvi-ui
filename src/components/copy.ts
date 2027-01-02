import { useEffect, useRef, useState } from "react";

// navigator.clipboard is missing on http pages and refused in many iframes and webviews.
function legacyCopy(text: string) {
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText =
    "position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px;-webkit-user-select:text;user-select:text";
  // Stay beside the focused control: a modal dialog makes the rest of the page inert,
  // and a popover that closes when focus leaves would close here.
  const host = focused && focused !== document.body ? focused.parentElement : null;
  (host ?? document.body).append(field);
  field.focus({ preventScroll: true });
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    focused?.focus({ preventScroll: true });
  }
}

/** Write text to the clipboard. Resolves to whether it got there. */
export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Refused, so try the older command.
    }
  }
  return legacyCopy(text);
}

export type CopyState = "idle" | "copying" | "copied" | "failed";

/**
 * State for a copy button. The latest request wins, and the result clears after `duration`.
 * A new `resetKey` drops the result at once, for when the button's content changes.
 */
export function useCopy({ resetKey, duration = 1600 }: { resetKey?: unknown; duration?: number } = {}) {
  const [state, setState] = useState<CopyState>("idle");
  const [count, setCount] = useState(0);
  const request = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    setState("idle");
    return () => {
      request.current++;
      clearTimeout(timer.current);
    };
  }, [resetKey]);
  /** `write` replaces the clipboard. It fails by returning false or throwing; AbortError means cancelled. */
  async function copy(text: string, write: (text: string) => unknown = copyText): Promise<boolean> {
    const current = ++request.current;
    clearTimeout(timer.current);
    setState("copying");
    let next: CopyState;
    try {
      next = (await write(text)) === false ? "failed" : "copied";
    } catch (error) {
      next = error instanceof Error && error.name === "AbortError" ? "idle" : "failed";
    }
    if (current === request.current) {
      setState(next);
      setCount((n) => n + 1);
      if (next !== "idle") timer.current = setTimeout(() => setState("idle"), duration);
    }
    return next === "copied";
  }
  /** Text for a live region. Repeats differ by a trailing space, or they would not be read out again. */
  function message(copied: string, failed: string) {
    const text = state === "copied" ? copied : state === "failed" ? failed : "";
    return text && count % 2 ? text + "\u00A0" : text;
  }
  return { state, copy, message };
}
