"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";

const INPUTS = ["citySystems", "sensors", "gis", "operationalData"] as const;

export default function Introduction() {
  const t = useTranslations("introduction");

  return (
    <Section id="introduction">
      <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} align="center" />
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {INPUTS.map((key, i) => (
            <motion.span
              key={key}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-sm font-medium"
            >
              {t(`inputs.${key}`)}
            </motion.span>
          ))}
        </div>
        <div className="my-6 flex justify-center">
          <svg width="24" height="32" viewBox="0 0 24 32" className="text-accent" aria-hidden>
            <path d="M12 0v24M6 18l6 6 6-6" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-accent/30 bg-accent/5 p-6 text-center"
        >
          <p className="text-xl font-bold text-accent">citylinks</p>
          <p className="mt-1 text-sm text-muted">{t("platformLabel")}</p>
        </motion.div>
        <div className="my-6 flex justify-center">
          <svg width="24" height="32" viewBox="0 0 24 32" className="text-accent" aria-hidden>
            <path d="M12 0v24M6 18l6 6 6-6" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </div>
        <p className="text-center text-lg font-semibold">{t("output")}</p>
      </div>
    </Section>
  );
}
