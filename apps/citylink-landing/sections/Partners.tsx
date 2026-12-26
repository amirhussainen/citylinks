"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import SectionHeading from "@/components/ui/SectionHeading";

const PARTNERS = [
  "Microsoft Azure",
  "AWS",
  "Siemens",
  "Cisco",
  "Intel",
  "NVIDIA",
];

export default function Partners() {
  const t = useTranslations("partners");

  return (
    <section id="partners" className="border-y border-slate-200 bg-white py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} />

        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
          {PARTNERS.map((partner, i) => (
            <motion.div
              key={partner}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="text-lg font-semibold tracking-wide text-slate-300 transition-colors hover:text-slate-500"
            >
              {partner}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
