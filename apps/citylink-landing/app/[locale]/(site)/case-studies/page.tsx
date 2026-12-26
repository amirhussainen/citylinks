import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, CTASection } from "@/components/ui";
import StatusBadge from "@/components/ui/StatusBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.caseStudies" });
  return { title: t("metaTitle") };
}

export default async function CaseStudiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.caseStudies");
  const tc = await getTranslations("pages.common");
  const categories = t.raw("categories") as string[];

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="mx-auto max-w-lg text-center">
          <StatusBadge status={tc("comingSoon")} variant="idle" className="text-base px-4 py-1" />
          <p className="mt-6 text-muted">{t("disclaimer")}</p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat} className="card-surface-dashed p-8 text-center">
              <p className="text-sm font-medium text-muted">{cat}</p>
              <p className="mt-2 text-xs text-muted/70">{tc("placeholder")}</p>
            </div>
          ))}
        </div>
      </Section>
      <CTASection title={t("ctaTitle")} primaryLabel={t("ctaPrimary")} primaryHref="/contact" />
    </>
  );
}
