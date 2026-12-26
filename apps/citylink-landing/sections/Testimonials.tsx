"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ui/SectionHeading";

const ITEM_KEYS = ["0", "1", "2"] as const;

export default function Testimonials() {
  const t = useTranslations("testimonials");

  return (
    <section className="bg-slate-50/80 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} />

        <div className="grid gap-8 md:grid-cols-3">
          {ITEM_KEYS.map((key, i) => (
            <motion.blockquote
              key={key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="card-hover rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
            >
              <svg className="h-8 w-8 text-brand-200" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                &ldquo;{t(`items.${key}.quote`)}&rdquo;
              </p>
              <footer className="mt-6 border-t border-slate-100 pt-6">
                <p className="font-semibold text-slate-900">{t(`items.${key}.author`)}</p>
                <p className="text-xs text-slate-500">
                  {t(`items.${key}.role`)}, {t(`items.${key}.org`)}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
