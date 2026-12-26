import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section } from "@/components/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.privacy" });
  return { title: t("metaTitle") };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.privacy");
  const keys = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-8">
          {keys.map((key) => (
            <div key={key}>
              <h2 className="text-lg font-semibold">{t(`sections.${key}.title`)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(`sections.${key}.content`)}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
