import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, Section, CTASection } from "@/components/ui";
import { SOLUTION_SLUGS, type SolutionSlug } from "@/lib/data/navigation";

export async function generateStaticParams() {
  return SOLUTION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!SOLUTION_SLUGS.includes(slug as SolutionSlug)) return { title: "Solution" };
  const t = await getTranslations({ locale, namespace: `pages.solutions.items.${slug}` });
  return { title: t("title") };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (!SOLUTION_SLUGS.includes(slug as SolutionSlug)) notFound();

  const t = await getTranslations(`pages.solutions.items.${slug}`);
  const tc = await getTranslations("pages.common");
  const ts = await getTranslations("pages.solutions");
  const caps = t.raw("capabilities") as string[];

  return (
    <>
      <PageHero badge={ts("detailBadge")} title={t("title")} description={t("longDescription")} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold">{ts("capabilitiesLabel")}</h2>
            <ul className="mt-4 space-y-3">
              {caps.map((cap) => (
                <li key={cap} className="flex items-center gap-3 text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {cap}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">{ts("visualConcept")}</p>
            <p className="mt-3 text-muted">{t("visual")}</p>
            <div className="mt-6 aspect-video rounded-xl border border-border bg-surface topo-bg flex items-center justify-center">
              <span className="text-sm text-muted">{tc("demoVisualization")}</span>
            </div>
          </div>
        </div>
      </Section>
      <CTASection
        title={t("ctaTitle")}
        primaryLabel={ts("ctaPrimary")}
        primaryHref="/contact"
        secondaryLabel={ts("ctaSecondary")}
        secondaryHref="/solutions"
      />
    </>
  );
}
