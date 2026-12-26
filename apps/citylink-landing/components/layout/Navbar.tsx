"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { SOLUTION_SLUGS, COMPANY_LINK_KEYS } from "@/lib/data/navigation";
import Button from "@/components/ui/Button";
import LocaleSwitcher, { LOCALE_LABELS } from "@/components/layout/LocaleSwitcher";
import ThemeToggle from "@/components/layout/ThemeToggle";
import BrandLogo from "@/components/brand/BrandLogo";
import BrandName from "@/components/brand/BrandName";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "platform", href: "/platform" },
  { key: "solutions", href: "/solutions", mega: "solutions" as const },
  { key: "technology", href: "/technology" },
  { key: "interactiveCity", href: "/interactive-city" },
  { key: "industries", href: "/industries" },
  { key: "research", href: "/research" },
  { key: "company", href: "/about", mega: "company" as const },
] as const;

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const t = useTranslations("nav");
  const ts = useTranslations("pages.solutions.items");
  const tc = useTranslations("pages.companyLinks");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const megaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMega(null);
    setMobileSection(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const openMega = (key: string) => {
    if (megaTimeout.current) clearTimeout(megaTimeout.current);
    setActiveMega(key);
  };

  const closeMega = () => {
    megaTimeout.current = setTimeout(() => setActiveMega(null), 120);
  };

  const navLinkClass = (href: string) =>
    cn(
      "inline-flex h-8 items-center whitespace-nowrap rounded-full px-2.5 text-[13px] font-medium leading-none transition-colors 2xl:px-3",
      isActivePath(pathname, href)
        ? "bg-accent/15 text-accent"
        : "text-muted hover:bg-white/5 hover:text-foreground"
    );

  const mobileMenu =
    mounted &&
    createPortal(
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[60] flex flex-col bg-background xl:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t("openMenu")}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4 sm:px-6">
              <Link
                href="/"
                className="flex items-center gap-2.5"
                onClick={() => setMobileOpen(false)}
              >
                <BrandLogo size={40} priority />
                <div>
                  <BrandName className="text-lg" />
                  <span className="block text-[11px] font-medium leading-tight text-muted">
                    {t("brandTagline")}
                  </span>
                </div>
              </Link>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface"
                onClick={() => setMobileOpen(false)}
                aria-label={t("closeMenu")}
              >
                <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-2 sm:px-6">
              {NAV_ITEMS.map((item) =>
                "mega" in item ? (
                  <div key={item.key} className="border-b border-border">
                    <button
                      type="button"
                      className="flex min-h-[52px] w-full items-center justify-between py-3 text-start text-base font-medium text-foreground"
                      onClick={() =>
                        setMobileSection((s) => (s === item.mega ? null : item.mega))
                      }
                      aria-expanded={mobileSection === item.mega}
                    >
                      {t(item.key)}
                      <span className="text-muted">{mobileSection === item.mega ? "−" : "+"}</span>
                    </button>
                    {mobileSection === item.mega && (
                      <div className="space-y-1 pb-3 ps-2">
                        <Link
                          href={item.href}
                          className="block rounded-lg px-3 py-2.5 text-sm text-accent"
                          onClick={() => setMobileOpen(false)}
                        >
                          {t(item.key)}
                        </Link>
                        {item.mega === "solutions" &&
                          SOLUTION_SLUGS.map((slug) => (
                            <Link
                              key={slug}
                              href={`/solutions/${slug}`}
                              className="block rounded-lg px-3 py-2.5 text-sm text-muted"
                              onClick={() => setMobileOpen(false)}
                            >
                              {ts(`${slug}.title`)}
                            </Link>
                          ))}
                        {item.mega === "company" &&
                          COMPANY_LINK_KEYS.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="block rounded-lg px-3 py-2.5 text-sm text-muted"
                              onClick={() => setMobileOpen(false)}
                            >
                              {tc(link.key)}
                            </Link>
                          ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.key}
                    href={item.href}
                    className="flex min-h-[52px] items-center border-b border-border py-3 text-base font-medium text-foreground"
                    onClick={() => setMobileOpen(false)}
                  >
                    {t(item.key)}
                  </Link>
                )
              )}

              <div className="mt-6 border-t border-border pt-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t("language")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {locales.map((item) => (
                    <Link
                      key={item}
                      href={pathname}
                      locale={item}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center justify-center rounded-full px-3 py-2 text-sm",
                        item === locale
                          ? "bg-accent/10 font-semibold text-accent"
                          : "bg-surface text-muted"
                      )}
                    >
                      {LOCALE_LABELS[item]}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Button
                  variant="ghost"
                  size="lg"
                  href="/municipality-admin/login"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  {t("myCityLink")}
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  href="/contact"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  {t("bookDemo")}
                </Button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>,
      document.body
    );

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 p-3 sm:p-4">
        <nav
          className={cn(
            "pointer-events-auto mx-auto flex max-w-7xl items-center gap-3 rounded-2xl border px-3 py-2 transition-all duration-300 sm:gap-4 sm:px-4",
            scrolled || mobileOpen
              ? "border-border/80 bg-background/80 shadow-lg shadow-black/10 backdrop-blur-xl dark:shadow-black/40"
              : "border-white/10 bg-background/40 shadow-none backdrop-blur-md"
          )}
        >
          {/* Brand */}
          <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5 pe-1">
            <BrandLogo size={40} priority className="ring-1 ring-white/10" />
            <div className="min-w-0">
              <BrandName className="block text-base leading-none sm:text-lg" />
              <span className="mt-1 block text-[11px] font-medium leading-snug tracking-wide text-muted">
                {t("brandTagline")}
              </span>
            </div>
          </Link>

          {/* Center links — floating pill */}
          <div className="hidden min-w-0 flex-1 justify-center xl:flex">
            <div className="flex items-center gap-0.5 rounded-full border border-border/50 bg-surface/40 p-1 backdrop-blur-sm">
              {NAV_ITEMS.map((item) =>
                "mega" in item ? (
                  <div
                    key={item.key}
                    className="relative shrink-0"
                    onMouseEnter={() => openMega(item.mega)}
                    onMouseLeave={closeMega}
                  >
                    <Link href={item.href} className={navLinkClass(item.href)}>
                      {t(item.key)}
                    </Link>
                    <AnimatePresence>
                      {activeMega === item.mega && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.15 }}
                          className="absolute start-1/2 top-full z-50 mt-3 w-72 -translate-x-1/2 rounded-2xl border border-border bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
                          onMouseEnter={() => openMega(item.mega)}
                          onMouseLeave={closeMega}
                        >
                          {item.mega === "solutions" &&
                            SOLUTION_SLUGS.map((slug) => (
                              <Link
                                key={slug}
                                href={`/solutions/${slug}`}
                                className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-accent/5"
                              >
                                <span className="text-sm font-medium text-foreground">{ts(`${slug}.title`)}</span>
                                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{ts(`${slug}.description`)}</p>
                              </Link>
                            ))}
                          {item.mega === "company" &&
                            COMPANY_LINK_KEYS.map((link) => (
                              <Link
                                key={link.href}
                                href={link.href}
                                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent/5"
                              >
                                {tc(link.key)}
                              </Link>
                            ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link key={item.key} href={item.href} className={navLinkClass(item.href)}>
                    {t(item.key)}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="ms-auto hidden shrink-0 items-center gap-2 xl:flex">
            <ThemeToggle />
            <LocaleSwitcher />
            <Button
              variant="ghost"
              size="sm"
              href="/municipality-admin/login"
              className="h-9 min-h-0 shrink-0 whitespace-nowrap rounded-full px-3 text-[13px] leading-none"
            >
              {t("myCityLink")}
            </Button>
            <Button
              variant="primary"
              size="sm"
              href="/contact"
              className="h-9 min-h-0 shrink-0 whitespace-nowrap rounded-full px-4 text-[13px] leading-none shadow-md shadow-brand-600/20"
            >
              {t("bookDemo")}
            </Button>
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-2 xl:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="relative z-[70] flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            >
              <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>
      </header>
      {mobileMenu}
    </>
  );
}
