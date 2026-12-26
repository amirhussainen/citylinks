import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SOLUTION_SLUGS, COMPANY_LINK_KEYS } from "@/lib/data/navigation";
import BrandLogo from "@/components/brand/BrandLogo";
import BrandName from "@/components/brand/BrandName";

export default async function Footer() {
  const t = await getTranslations("footer");
  const ts = await getTranslations("pages.solutions.items");
  const tc = await getTranslations("pages.companyLinks");

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo size={40} />
              <BrandName className="text-xl" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{t("tagline")}</p>
            <a
              href="mailto:info@citylinks.ir"
              className="mt-4 inline-flex text-sm font-medium text-accent hover:underline"
            >
              info@citylinks.ir
            </a>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("platform")}</h3>
            <ul className="mt-4 space-y-3">
              <li><Link href="/platform" className="text-sm text-muted hover:text-accent">{t("platformOverview")}</Link></li>
              <li><Link href="/technology" className="text-sm text-muted hover:text-accent">{t("technology")}</Link></li>
              <li><Link href="/interactive-city" className="text-sm text-muted hover:text-accent">{t("interactiveCity")}</Link></li>
              <li><Link href="/dashboard-demo" className="text-sm text-muted hover:text-accent">{t("dashboardDemo")}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("solutions")}</h3>
            <ul className="mt-4 space-y-3">
              {SOLUTION_SLUGS.slice(0, 4).map((slug) => (
                <li key={slug}>
                  <Link href={`/solutions/${slug}`} className="text-sm text-muted hover:text-accent">
                    {ts(`${slug}.title`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("company")}</h3>
            <ul className="mt-4 space-y-3">
              {COMPANY_LINK_KEYS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted hover:text-accent">{tc(link.key)}</Link>
                </li>
              ))}
              <li><Link href="/faq" className="text-sm text-muted hover:text-accent">{t("faq")}</Link></li>
              <li><Link href="/privacy" className="text-sm text-muted hover:text-accent">{t("privacy")}</Link></li>
              <li><Link href="/terms" className="text-sm text-muted hover:text-accent">{t("terms")}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted">{t("copy", { year: new Date().getFullYear() })}</p>
          <p className="text-xs text-muted/70">{t("prototypeNote")}</p>
        </div>
      </div>
    </footer>
  );
}
