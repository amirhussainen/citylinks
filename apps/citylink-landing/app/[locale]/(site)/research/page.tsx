import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, CTASection } from "@/components/ui";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.research" });
  return { title: t("metaTitle") };
}

export default async function ResearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.research");
  const tc = await getTranslations("pages.common");

  const challenges = t.raw("challenges") as string[];
  const datasetFilters = t.raw("datasetFilters") as string[];
  const standards = t.raw("standards") as string[];
  const futureTopics = t.raw("futureTopics") as string[];

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <SectionHeading title={t("challengesTitle")} subtitle={t("challengesSubtitle")} />
        <div className="flex flex-wrap gap-2">
          {challenges.map((c) => (
            <span key={c} className="rounded-full border border-border px-3 py-1.5 text-sm text-muted">{c}</span>
          ))}
        </div>
      </Section>
      <Section alt>
        <SectionHeading title={t("datasetsTitle")} subtitle={t("datasetsSubtitle")} />
        <div className="mb-6 flex flex-wrap gap-2">
          {datasetFilters.map((f) => (
            <span key={f} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">{f}</span>
          ))}
        </div>
        <div className="card-surface-dashed p-8 text-center text-sm text-muted">{t("datasetsPlaceholder")}</div>
      </Section>
      <Section>
        <SectionHeading title={t("whitepapersTitle")} subtitle={t("whitepapersSubtitle")} />
        <div className="card-surface p-8 text-center">
          <StatusBadge status={tc("comingSoon")} variant="idle" />
          <p className="mt-4 text-sm text-muted">{t("whitepapersPlaceholder")}</p>
        </div>
      </Section>
      <Section alt>
        <SectionHeading title={t("standardsTitle")} subtitle={t("standardsSubtitle")} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {standards.map((s) => (
            <div key={s} className="card-surface p-5">
              <h3 className="font-semibold text-foreground">{s}</h3>
              <p className="mt-2 text-sm text-muted">{t("standardsDesc")}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading title={t("futureTitle")} subtitle={t("futureSubtitle")} />
        <div className="flex flex-wrap gap-2">
          {futureTopics.map((r) => (
            <span key={r} className="rounded-full border border-system-fleet/30 bg-system-fleet/10 px-3 py-1.5 text-sm text-system-fleet">{r}</span>
          ))}
        </div>
      </Section>
      <Section className="pb-8">
        <div className="flex flex-wrap gap-4">
          <Button variant="outline" href="/technology">{t("linkTech")}</Button>
          <Button variant="ghost" href="/technology">{t("linkStandards")}</Button>
        </div>
      </Section>
      <CTASection title={t("ctaTitle")} primaryLabel={t("ctaPrimary")} primaryHref="/contact" />
    </>
  );
}
