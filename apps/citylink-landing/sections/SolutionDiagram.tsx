"use client";

import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import ArchitectureDiagram from "@/components/ui/ArchitectureDiagram";

export default function SolutionDiagram() {
  const t = useTranslations("solution");

  const layers = [
    { label: t("layers.infrastructure") },
    { label: t("layers.dataLayer") },
    { label: t("layers.platform") },
    { label: t("layers.operations") },
  ];

  return (
    <Section id="solution">
      <SectionHeading badge={t("badge")} title={t("title")} subtitle={t("subtitle")} align="center" />
      <div className="mx-auto max-w-lg">
        <ArchitectureDiagram layers={layers} />
      </div>
    </Section>
  );
}
