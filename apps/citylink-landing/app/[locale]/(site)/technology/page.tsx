import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, SectionHeading, ArchitectureDiagram, CTASection } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.technology" });
  return { title: t("metaTitle") };
}

export default async function TechnologyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.technology");

  const diagramKeys = ["0", "1", "2", "3"] as const;
  const featureKeys = ["0", "1", "2"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <SectionHeading title={t("diagramsTitle")} subtitle={t("diagramsSubtitle")} align="center" />
        <div className="grid gap-12 lg:grid-cols-2">
          {diagramKeys.map((key) => {
            const layers = (t.raw(`diagrams.${key}.layers`) as string[]).map((label, i) =>
              i === 0 && t.has(`diagrams.${key}.items`)
                ? { label, items: t.raw(`diagrams.${key}.items`) as string[] }
                : { label }
            );
            return (
              <div key={key}>
                <h3 className="mb-4 font-semibold">{t(`diagrams.${key}.title`)}</h3>
                <ArchitectureDiagram layers={layers} />
              </div>
            );
          })}
        </div>
      </Section>
      <Section alt>
        <div className="grid gap-6 md:grid-cols-3">
          {featureKeys.map((key) => (
            <div key={key} className="card-surface p-6">
              <h3 className="font-semibold text-foreground">{t(`features.${key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`features.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Section>
      <CTASection
        title={t("ctaTitle")}
        primaryLabel={t("ctaPrimary")}
        primaryHref="/research"
        secondaryLabel={t("ctaSecondary")}
        secondaryHref="/platform"
      />
    </>
  );
}
