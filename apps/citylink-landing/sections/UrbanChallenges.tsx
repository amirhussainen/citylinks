"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";

const CHALLENGE_KEYS = ["0", "1", "2", "3", "4", "5", "6", "7"] as const;

export default function UrbanChallenges() {
  const t = useTranslations("challenges");

  return (
    <Section alt id="challenges">
      <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} align="center" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CHALLENGE_KEYS.map((key, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="group relative overflow-hidden card-surface p-5 card-hover"
          >
            <span className="font-mono text-xs text-accent">0{Number(key) + 1}</span>
            <h3 className="mt-2 font-semibold text-foreground">{t(`items.${key}.title`)}</h3>
            <p className="mt-1 text-sm text-muted">{t(`items.${key}.description`)}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
