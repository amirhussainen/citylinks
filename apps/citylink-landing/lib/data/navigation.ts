export const SOLUTION_SLUGS = [
  "waste-management",
  "fleet-management",
  "traffic-monitoring",
  "environmental-monitoring",
  "public-safety",
  "citizen-services",
] as const;

export type SolutionSlug = (typeof SOLUTION_SLUGS)[number];

export const COMPANY_LINK_KEYS = [
  { href: "/about", key: "about" },
  { href: "/roadmap", key: "roadmap" },
  { href: "/research", key: "research" },
  { href: "/case-studies", key: "caseStudies" },
  { href: "/contact", key: "contact" },
] as const;

export const SOLUTION_COLORS: Record<SolutionSlug, string> = {
  "waste-management": "#34d399",
  "fleet-management": "#a78bfa",
  "traffic-monitoring": "#fb923c",
  "environmental-monitoring": "#22d3ee",
  "public-safety": "#f87171",
  "citizen-services": "#60a5fa",
};

export const DASHBOARD_SECTION_IDS = [
  "overview",
  "city-map",
  "waste",
  "fleet",
  "traffic",
  "environment",
  "public-safety",
  "citizen-services",
  "devices",
  "analytics",
] as const;

export type DashboardSection = (typeof DASHBOARD_SECTION_IDS)[number];
