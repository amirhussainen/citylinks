import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import en, { type Messages } from "./locales/en";
import et from "./locales/et";
import tr from "./locales/tr";
import fa from "./locales/fa";

export type { Messages };

export type Locale = "en" | "et" | "tr" | "fa";

const LOCALES: Locale[] = ["en", "et", "tr", "fa"];
const messages: Record<Locale, Messages> = { en, et, tr, fa };
const STORAGE_KEY = "admin-locale";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  et: "Eesti",
  tr: "Türkçe",
  fa: "فارسی",
};

function isLocale(value: string | null | undefined): value is Locale {
  return !!value && LOCALES.includes(value as Locale);
}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function localeFromCountry(countryCode: string | null | undefined): Locale {
  if (!countryCode) return "en";
  const code = countryCode.trim().toUpperCase();
  if (code === "IR") return "fa";
  if (code === "TR") return "tr";
  if (code === "EE") return "et";
  return "en";
}

export function detectLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* ignore */
  }
  const fromCitylink = readCookie("citylink-locale");
  if (isLocale(fromCitylink)) return fromCitylink;
  return "en";
}

/** Resolve locale from visitor country when no preference is stored yet. */
export async function detectLocaleAsync(): Promise<Locale> {
  const sync = detectLocale();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* ignore */
  }
  if (isLocale(readCookie("citylink-locale"))) return sync;

  try {
    const res = await fetch("/api/geo-locale", { credentials: "same-origin" });
    if (res.ok) {
      const data = (await res.json()) as { locale?: string };
      if (isLocale(data.locale)) return data.locale;
    }
  } catch {
    /* ignore */
  }

  try {
    const res = await fetch("https://ipapi.co/country_code/", { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      return localeFromCountry((await res.text()).trim());
    }
  } catch {
    /* ignore */
  }

  return "en";
}

export function isRtl(locale: Locale): boolean {
  return locale === "fa";
}

export function dateLocale(locale: Locale): string {
  switch (locale) {
    case "fa":
      return "fa-IR";
    case "et":
      return "et-EE";
    case "tr":
      return "tr-TR";
    default:
      return "en-US";
  }
}

type Path = string;

function getByPath(obj: unknown, path: Path): string | undefined {
  const parts = path.split(".");
  let cur: any = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = cur[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

function interpolate(template: string, vars?: Record<string, string | number>) {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    vars[key] != null ? String(vars[key]) : ""
  );
}

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: Path, vars?: Record<string, string | number>) => string;
  dir: "rtl" | "ltr";
  dateLocale: string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    typeof window === "undefined" ? "en" : detectLocale()
  );

  useEffect(() => {
    let cancelled = false;
    detectLocaleAsync().then((next) => {
      if (!cancelled && next !== locale) {
        // Only auto-apply when user has no explicit stored preference
        try {
          if (!localStorage.getItem(STORAGE_KEY)) {
            setLocaleState(next);
          }
        } catch {
          setLocaleState(next);
        }
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const rtl = isRtl(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.classList.toggle("rtl", rtl);
    document.documentElement.classList.toggle("ltr", !rtl);
  }, [locale]);

  const t = useCallback(
    (key: Path, vars?: Record<string, string | number>) => {
      const value =
        getByPath(messages[locale], key) ??
        getByPath(messages.en, key) ??
        key;
      return interpolate(value, vars);
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      dir: isRtl(locale) ? ("rtl" as const) : ("ltr" as const),
      dateLocale: dateLocale(locale),
    }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const normalized = path.replace(/^\//, "");
  return `${base}${normalized}`;
}
