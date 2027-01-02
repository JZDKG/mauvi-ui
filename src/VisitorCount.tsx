import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue } from "motion/react";
import { muiMotion, useHydratedReducedMotion } from "./components/shared";
import type { Locale } from "./i18n";

export interface VisitorCountLabels {
  visitors: string;
  privacy: string;
}

export interface VisitorCountProps {
  lang: Locale;
  labels: VisitorCountLabels;
}

const VISITED_STORAGE_KEY = "mauvi-visited";
const ABACUS_HIT_URL = "https://abacus.jasoncameron.dev/hit/mauvi-ui/visits";
const ABACUS_GET_URL = "https://abacus.jasoncameron.dev/get/mauvi-ui/visits";
const FETCH_TIMEOUT_MS = 3000;

function isLocalhost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".localhost")
  );
}

let inFlightCountPromise: Promise<number | null> | null = null;

function loadVisitorCount(): Promise<number | null> {
  if (typeof window === "undefined" || isLocalhost(window.location.hostname)) {
    return Promise.resolve(null);
  }
  if (inFlightCountPromise) {
    return inFlightCountPromise;
  }

  inFlightCountPromise = (async () => {
    let alreadyVisited = false;
    let canPersist = true;
    try {
      alreadyVisited = window.sessionStorage.getItem(VISITED_STORAGE_KEY) === "1";
    } catch {
      canPersist = false;
    }

    const shouldHit = !alreadyVisited && canPersist;
    const url = shouldHit ? ABACUS_HIT_URL : ABACUS_GET_URL;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        priority: "low",
      });
      if (!response.ok) return null;

      const payload: unknown = await response.json();
      const rawValue =
        typeof payload === "object" && payload !== null && "value" in payload
          ? (payload as { value: unknown }).value
          : undefined;
      if (typeof rawValue !== "number" || !Number.isFinite(rawValue) || rawValue < 0) {
        return null;
      }

      if (shouldHit) {
        try {
          window.sessionStorage.setItem(VISITED_STORAGE_KEY, "1");
        } catch {
          // Ignore storage write errors in restricted browsing modes
        }
      }

      return Math.trunc(rawValue);
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  })();

  return inFlightCountPromise;
}

function VisitorCountBadge({
  count,
  lang,
  labels,
}: {
  count: number;
  lang: Locale;
  labels: VisitorCountLabels;
}) {
  const reduceMotion = useHydratedReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const observedInView = useInView(rootRef, { once: true });
  const inView = typeof IntersectionObserver === "undefined" || observedInView;

  const formatter = useMemo(
    () => new Intl.NumberFormat(lang === "zh" ? "zh-CN" : "en-US"),
    [lang],
  );
  const finalFormatted = useMemo(() => formatter.format(count), [formatter, count]);

  const countMv = useMotionValue(reduceMotion ? count : 0);
  const hasAnimatedRef = useRef(reduceMotion);

  useEffect(() => {
    const sync = (value: number) => {
      if (numRef.current) {
        numRef.current.textContent = formatter.format(Math.round(value));
      }
    };
    sync(reduceMotion || hasAnimatedRef.current ? count : countMv.get());
    if (reduceMotion) return;
    return countMv.on("change", sync);
  }, [count, countMv, formatter, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) {
      hasAnimatedRef.current = true;
      countMv.jump(count);
      return;
    }
    if (!inView) return;
    if (hasAnimatedRef.current && countMv.get() === count) return;

    const controls = animate(countMv, count, {
      duration: muiMotion.duration.slower,
      ease: muiMotion.ease.out,
      onComplete: () => {
        hasAnimatedRef.current = true;
      },
    });
    return () => controls.stop();
  }, [count, inView, reduceMotion, countMv]);

  return (
    <motion.div
      ref={rootRef}
      className="visitor-count"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: muiMotion.duration.base, ease: muiMotion.ease.out }
      }
    >
      <div className="visitor-pill">
        <span className="visitor-dot" aria-hidden="true" />
        <span className="visitor-sr">{`${finalFormatted} ${labels.visitors}`}</span>
        <span className="visitor-num" aria-hidden="true">
          <span className="visitor-num-sizer">{finalFormatted}</span>
          <span ref={numRef} className="visitor-num-live">
            {reduceMotion ? finalFormatted : formatter.format(0)}
          </span>
        </span>
        <span className="visitor-unit" aria-hidden="true">
          {labels.visitors}
        </span>
      </div>
      <p className="visitor-privacy">{labels.privacy}</p>
    </motion.div>
  );
}

export function VisitorCount({ lang, labels }: VisitorCountProps) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadVisitorCount().then((value) => {
      if (!cancelled && value !== null) {
        setCount(value);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return <VisitorCountBadge count={count} lang={lang} labels={labels} />;
}
