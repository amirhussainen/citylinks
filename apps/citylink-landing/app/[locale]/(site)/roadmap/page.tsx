import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, Timeline, CTASection } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.roadmap" });
  return { title: t("metaTitle") };
}

export default async function RoadmapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.roadmap");

  const milestones = (["0", "1", "2", "3", "4", "5"] as const).map((key) => ({
    year: t(`milestones.${key}.year`),
    title: t(`milestones.${key}.title`),
    description: t(`milestones.${key}.description`),
    status: t(`milestones.${key}.status`) as "current" | "next" | "future" | "research",
  }));

  const statusLabels = {
    current: t("statusLabels.current"),
    next: t("statusLabels.next"),
    future: t("statusLabels.future"),
    research: t("statusLabels.research"),
  };

  const phaseKeys = ["0", "1", "2"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <Timeline milestones={milestones} statusLabels={statusLabels} />
      </Section>
      <Section alt>
        <div className="grid gap-6 md:grid-cols-3">
          {phaseKeys.map((key) => (
            <div key={key} className="card-surface p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t(`phases.${key}.label`)}</p>
              <p className="mt-2 text-sm text-muted">{t(`phases.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Section>
      <CTASection title={t("ctaTitle")} primaryLabel={t("ctaPrimary")} primaryHref="/contact" secondaryLabel={t("ctaSecondary")} secondaryHref="/about" />
    </>
  );
}
