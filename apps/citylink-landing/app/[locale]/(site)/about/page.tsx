import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, CTASection } from "@/components/ui";
import StatusBadge from "@/components/ui/StatusBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.about" });
  return { title: t("metaTitle") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.about");
  const tc = await getTranslations("pages.common");

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title={t("missionTitle")} />
            <p className="text-muted leading-relaxed">{t("mission")}</p>
          </div>
          <div>
            <SectionHeading title={t("visionTitle")} />
            <p className="text-muted leading-relaxed">{t("vision")}</p>
          </div>
        </div>
      </Section>
      <Section alt>
        <SectionHeading title={t("whyTitle")} subtitle={t("whySubtitle")} />
        <p className="max-w-3xl leading-relaxed text-muted">{t("whyText")}</p>
      </Section>
      <Section>
        <SectionHeading title={t("teamTitle")} subtitle={t("teamSubtitle")} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface-dashed p-6 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-surface-elevated" />
              <p className="mt-4 font-medium">{tc("teamMember")}</p>
              <p className="text-sm text-muted">{tc("placeholder")}</p>
              <StatusBadge status={tc("comingSoon")} variant="idle" className="mt-3" />
            </div>
          ))}
        </div>
      </Section>
      <Section alt>
        <SectionHeading title={t("partnersTitle")} subtitle={t("partnersSubtitle")} />
        <div className="card-surface-dashed p-12 text-center">
          <p className="text-sm text-muted">{t("partnersPlaceholder")}</p>
        </div>
      </Section>
      <CTASection title={t("ctaTitle")} primaryLabel={t("ctaPrimary")} primaryHref="/contact" secondaryLabel={t("ctaSecondary")} secondaryHref="/research" />
    </>
  );
}
