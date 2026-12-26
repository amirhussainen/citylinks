"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { DASHBOARD_SECTION_IDS, type DashboardSection } from "@/lib/data/navigation";
import StatusBadge from "@/components/ui/StatusBadge";
import BrandLogo from "@/components/brand/BrandLogo";
import BrandName from "@/components/brand/BrandName";
import DashboardContent from "@/components/dashboard/DashboardContent";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

const SECTION_LABEL_KEY: Record<DashboardSection, string> = {
  overview: "overview",
  "city-map": "cityMap",
  waste: "waste",
  fleet: "fleet",
  traffic: "traffic",
  environment: "environment",
  "public-safety": "publicSafety",
  "citizen-services": "citizenServices",
  devices: "devices",
  analytics: "analytics",
};

export default function DashboardDemoPage() {
  const t = useTranslations("pages.dashboard");
  const tc = useTranslations("pages.common");
  const [section, setSection] = useState<DashboardSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <aside className={cn("fixed inset-y-0 start-0 z-40 w-64 border-e border-border bg-surface transition-transform lg:static lg:translate-x-0", sidebarOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-full flex-col p-4">
          <Link href="/" className="mb-6 flex items-center gap-2">
            <BrandLogo size={32} />
            <BrandName className="text-lg" />
          </Link>
          <StatusBadge status={tc("demoEnvironment")} variant="demo" className="mb-4 w-fit" />
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {DASHBOARD_SECTION_IDS.map((id) => (
              <button key={id} type="button" onClick={() => { setSection(id); setSidebarOpen(false); }} className={cn("flex w-full min-h-[44px] items-center rounded-lg px-3 py-2 text-start text-sm transition-colors", section === id ? "bg-accent/10 font-medium text-accent" : "text-muted hover:bg-surface-elevated hover:text-foreground")}>
                {t(SECTION_LABEL_KEY[id])}
              </button>
            ))}
          </nav>
          <Link href="/" className="mt-4 text-sm text-muted hover:text-accent">{tc("exitDemo")}</Link>
        </div>
      </aside>

      {sidebarOpen && <button type="button" className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:px-6">
          <button type="button" onClick={() => setSidebarOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-border lg:hidden" aria-label="Open menu">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <p className="text-sm text-muted"><span className="font-medium text-foreground">{t("demoCity")}</span> — {tc("allDataDemo")}</p>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden text-xs text-muted sm:block">{new Date().toLocaleDateString()}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <DashboardContent section={section} />
        </main>
      </div>
    </div>
  );
}
