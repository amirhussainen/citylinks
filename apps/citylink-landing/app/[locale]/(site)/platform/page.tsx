import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, ArchitectureDiagram, CTASection } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.platform" });
  return { title: t("metaTitle") };
}

export default async function PlatformPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.platform");

  const architecture = [
    { label: t("layers.sources"), items: t.raw("sourceItems") as string[] },
    { label: t("layers.integration") },
    { label: t("layers.dataPlatform") },
    { label: t("layers.cloud") },
    { label: t("layers.visualization") },
    { label: t("layers.operations") },
  ];

  const featureKeys = ["0", "1", "2", "3", "4"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <SectionHeading title={t("architectureTitle")} subtitle={t("architectureSubtitle")} align="center" />
        <div className="mx-auto max-w-lg">
          <ArchitectureDiagram layers={architecture} />
        </div>
      </Section>
      <Section alt>
        <div className="grid gap-8 md:grid-cols-2">
          {featureKeys.map((key) => (
            <div key={key} className="card-surface p-6">
              <h3 className="text-lg font-semibold text-foreground">{t(`features.${key}.title`)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(`features.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Section>
      <CTASection
        title={t("ctaTitle")}
        description={t("ctaDescription")}
        primaryLabel={t("ctaPrimary")}
        primaryHref="/dashboard-demo"
        secondaryLabel={t("ctaSecondary")}
        secondaryHref="/contact"
      />
    </>
  );
}
