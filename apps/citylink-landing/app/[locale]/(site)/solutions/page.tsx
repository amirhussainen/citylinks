import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHero, Section, CTASection } from "@/components/ui";
import { SOLUTION_SLUGS, SOLUTION_COLORS } from "@/lib/data/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.solutions" });
  return { title: t("metaTitle") };
}

export default async function SolutionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.solutions");
  const tc = await getTranslations("pages.common");

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTION_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/solutions/${slug}`}
              className="group card-surface p-6 card-hover"
            >
              <div
                className="mb-4 h-1 w-12 rounded-full"
                style={{ backgroundColor: SOLUTION_COLORS[slug] }}
              />
              <h2 className="text-xl font-semibold group-hover:text-accent">{t(`items.${slug}.title`)}</h2>
              <p className="mt-2 text-sm text-muted">{t(`items.${slug}.description`)}</p>
              <span className="mt-4 inline-flex text-sm font-medium text-accent">{tc("explore")}</span>
            </Link>
          ))}
        </div>
      </Section>
      <CTASection
        title={t("ctaTitle")}
        primaryLabel={t("ctaPrimary")}
        primaryHref="/contact"
        secondaryLabel={t("ctaSecondary")}
        secondaryHref="/platform"
      />
    </>
  );
}
