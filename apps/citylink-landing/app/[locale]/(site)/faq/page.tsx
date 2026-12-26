import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section } from "@/components/ui";
import FAQItem from "@/components/ui/FAQItem";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.faq" });
  return { title: t("metaTitle") };
}

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.faq");
  const keys = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="mx-auto max-w-3xl">
          {keys.map((key) => (
            <FAQItem key={key} question={t(`items.${key}.q`)} answer={t(`items.${key}.a`)} />
          ))}
        </div>
      </Section>
    </>
  );
}
