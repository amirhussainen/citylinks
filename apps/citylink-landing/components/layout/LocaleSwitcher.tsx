"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  fa: "فارسی",
  tr: "Türkçe",
  et: "Eesti",
};

/** Stable short codes for the header trigger (same width across languages). */
const LOCALE_CODES: Record<Locale, string> = {
  en: "EN",
  fa: "FA",
  tr: "TR",
  et: "ET",
};

type LocaleSwitcherProps = {
  className?: string;
  onSelect?: () => void;
};

export default function LocaleSwitcher({ className, onSelect }: LocaleSwitcherProps) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = () => {
    setOpen(false);
    onSelect?.();
  };

  return (
    <div className={cn("relative shrink-0", className)} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-10 w-[4.5rem] shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-surface text-sm font-semibold tabular-nums tracking-wide text-muted hover:border-accent/30"
        aria-label={t("language")}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <svg className="h-3.5 w-3.5 shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.5 0 4.5-4 4.5-9S14.5 3 12 3m0 18c-2.5 0-4.5-4-4.5-9S9.5 3 12 3m-7.5 9h15" />
        </svg>
        <span>{LOCALE_CODES[locale]}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            role="listbox"
            aria-label={t("language")}
            className="absolute end-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-xl"
          >
            {locales.map((item) => (
              <li key={item} role="option" aria-selected={item === locale}>
                <Link
                  href={pathname}
                  locale={item}
                  onClick={handleSelect}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-accent/5",
                    item === locale ? "font-semibold text-accent" : "text-muted"
                  )}
                >
                  <span>{LOCALE_LABELS[item]}</span>
                  <span className="text-xs tabular-nums text-muted/70">{LOCALE_CODES[item]}</span>
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { LOCALE_LABELS, LOCALE_CODES };
