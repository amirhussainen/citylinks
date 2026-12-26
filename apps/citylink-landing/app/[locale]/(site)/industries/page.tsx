import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, CTASection } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.industries" });
  return { title: t("metaTitle") };
}

export default async function IndustriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.industries");
  const itemKeys = ["0", "1", "2", "3", "4", "5"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {itemKeys.map((key) => {
            const modules = t.raw(`items.${key}.modules`) as string[];
            return (
              <div key={key} className="card-surface p-6">
                <h2 className="text-xl font-semibold">{t(`items.${key}.title`)}</h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("challenge")}</p>
                    <p className="mt-1 text-muted">{t(`items.${key}.challenge`)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("help")}</p>
                    <p className="mt-1">{t(`items.${key}.help`)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {modules.map((m) => (
                      <span key={m} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted">{m}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
      <CTASection title={t("ctaTitle")} primaryLabel={t("ctaPrimary")} primaryHref="/contact" secondaryLabel={t("ctaSecondary")} secondaryHref="/research" />
    </>
  );
}
