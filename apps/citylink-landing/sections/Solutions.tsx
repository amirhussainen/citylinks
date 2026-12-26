"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";

const SOLUTION_KEYS = ["municipalities", "investors", "partners"] as const;

export default function Solutions() {
  const t = useTranslations("solutions");

  return (
    <section id="solutions" className="relative bg-gradient-to-b from-white to-brand-50/40 py-24 lg:py-32">
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} />

        <div className="grid gap-8 lg:grid-cols-3">
          {SOLUTION_KEYS.map((key, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="card-hover flex flex-col rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                {t(`${key}.audience`)}
              </span>
              <h3 className="mt-3 text-xl font-bold text-slate-900">
                {t(`${key}.title`)}
              </h3>
              <ul className="mt-6 flex-1 space-y-3">
                {[0, 1, 2, 3].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-sm text-slate-600">
                    <svg
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {t(`${key}.points.${p}`)}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button variant="secondary" size="md" href="#contact">
                  {t(`${key}.cta`)}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
