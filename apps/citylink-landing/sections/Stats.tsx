"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";

const METRIC_KEYS = ["0", "1", "2", "3", "4"] as const;

export default function Stats() {
  const t = useTranslations("metrics");

  return (
    <Section className="border-y border-border bg-surface">
      <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} align="center" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {METRIC_KEYS.map((key, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-border bg-surface-elevated p-6 text-center"
          >
            <p className="text-2xl font-bold text-accent md:text-3xl">{t(`items.${key}.value`)}</p>
            <p className="mt-2 text-sm font-medium text-foreground">{t(`items.${key}.label`)}</p>
            <p className="mt-1 text-xs text-muted">{t(`items.${key}.description`)}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
