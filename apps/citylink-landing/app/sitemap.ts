import type { MetadataRoute } from "next";
import { SOLUTION_SLUGS } from "@/lib/data/navigation";
import { getSiteUrl } from "@/lib/site";

const locales = ["en", "et", "tr", "fa"];

const staticRoutes = [
  "",
  "/platform",
  "/solutions",
  "/technology",
  "/interactive-city",
  "/industries",
  "/roadmap",
  "/case-studies",
  "/research",
  "/about",
  "/contact",
  "/faq",
  "/login",
  "/dashboard-demo",
  "/privacy",
  "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const solutionRoutes = SOLUTION_SLUGS.map((slug) => `/solutions/${slug}`);

  return locales.flatMap((locale) =>
    [...staticRoutes, ...solutionRoutes].map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}${route}`])),
      },
    }))
  );
}
