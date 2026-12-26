"use client";

import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import DataFlow from "@/components/ui/DataFlow";

export default function HowItWorks() {
  const t = useTranslations("howItWorks");

  const steps = [
    { title: t("steps.connect.title"), description: t("steps.connect.description") },
    { title: t("steps.collect.title"), description: t("steps.collect.description") },
    { title: t("steps.visualize.title"), description: t("steps.visualize.description") },
    { title: t("steps.operate.title"), description: t("steps.operate.description") },
  ];

  return (
    <Section id="how-it-works">
      <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} align="center" />
      <DataFlow steps={steps} />
    </Section>
  );
}
