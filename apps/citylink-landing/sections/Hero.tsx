"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import BrandLogo from "@/components/brand/BrandLogo";
import { Link } from "@/i18n/navigation";

const CityScene = dynamic(() => import("@/components/3d/CityScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-surface-elevated" aria-hidden />,
});

export default function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden sm:items-center">
      {/* Full-bleed product visual */}
      <div className="absolute inset-0" aria-hidden>
        <CityScene variant="hero" />
      </div>

      {/* Readability scrim — stronger at copy zone */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/25 dark:from-background dark:via-background/80 dark:to-background/20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background/70 to-transparent sm:h-36"
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-32 sm:px-6 sm:pb-24 sm:pt-36 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-5 flex justify-center sm:mb-6"
          >
            <BrandLogo
              size={148}
              priority
              className="shadow-2xl shadow-brand-600/25 ring-1 ring-white/10 sm:shadow-brand-600/20"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.04 }}
            className="mb-3 text-[clamp(1.75rem,4.5vw,2.75rem)] font-bold leading-none tracking-tight text-foreground"
          >
            {t("brand")}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="text-[clamp(1.25rem,3vw,2rem)] font-semibold leading-snug tracking-tight text-foreground/95"
          >
            {t("title")}{" "}
            <span className="gradient-text">{t("titleHighlight")}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:mt-6 sm:text-lg"
          >
            {t("description")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4"
          >
            <Button variant="primary" size="lg" href="/platform" className="w-full !px-8 !py-4 !text-base sm:w-auto sm:!text-lg">
              {t("primaryCta")}
              <svg className="h-5 w-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Button>
            <Button variant="secondary" size="lg" href="/contact" className="w-full !px-8 !py-4 !text-base sm:w-auto sm:!text-lg">
              {t("secondaryCta")}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.28 }}
            className="mt-6"
          >
            <Link
              href="/interactive-city"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent/80"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              {t("tertiaryCta")}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
