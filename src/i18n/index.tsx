import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { messages, type Locale, type ShowcaseMessages } from "./messages";

export type { Locale, ShowcaseMessages } from "./messages";

export const LANG_STORAGE_KEY = "mauvi-ui-lang";

function normalizeLocale(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === "en" || lower.startsWith("en-")) return "en";
  if (lower === "zh" || lower.startsWith("zh-")) return "zh";
  return null;
}

/**
 * Resolve initial locale with strict priority:
 * 1. URL query param (?lang=en | ?lang=zh)
 * 2. Saved preference in localStorage
 * 3. Browser language on first visit (navigator.language starting with "zh" -> "zh")
 * 4. Default fallback -> "en"
 */
export function resolveInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";

  const urlLang = normalizeLocale(new URLSearchParams(window.location.search).get("lang"));
  if (urlLang) return urlLang;

  try {
    const saved = normalizeLocale(window.localStorage.getItem(LANG_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Ignore storage errors in private browsing or restricted contexts
  }

  const browserLang =
    typeof navigator !== "undefined"
      ? navigator.language || navigator.languages?.[0]
      : undefined;
  if (browserLang && browserLang.toLowerCase().startsWith("zh")) {
    return "zh";
  }

  return "en";
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: ShowcaseMessages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(resolveInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", next);
        window.history.replaceState(window.history.state, "", url.toString());
      }
    } catch {
      // Ignore URL errors
    }
  }, []);

  const t = messages[locale];

  useEffect(() => {
    document.documentElement.lang = t.meta.htmlLang;
    document.title = t.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", t.meta.description);
    }
  }, [t]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
