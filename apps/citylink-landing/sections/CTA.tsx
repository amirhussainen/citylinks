"use client";

import { useTranslations } from "next-intl";
import CTASection from "@/components/ui/CTASection";

export default function CTA() {
  const t = useTranslations("cta");

  return (
    <CTASection
      title={t("title")}
      description={t("description")}
      primaryLabel={t("primaryCta")}
      primaryHref="/contact"
      secondaryLabel={t("secondaryCta")}
      secondaryHref="/platform"
    />
  );
}
