import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section } from "@/components/ui";
import ContactForm from "@/components/ui/ContactForm";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site-contact";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  return { title: t("metaTitle") };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.contact");
  const inquiries = t.raw("inquiries") as string[];

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("description")} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold">{t("inquiryTitle")}</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              {inquiries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">{t("emailLabel")}</p>
              <p className="mt-2 text-sm text-muted">{t("emailNote")}</p>
              <a
                href={CONTACT_MAILTO}
                className="mt-3 inline-flex text-base font-semibold text-accent hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <div className="lg:col-span-3">
            <ContactForm showDemoFields />
          </div>
        </div>
      </Section>
    </>
  );
}
