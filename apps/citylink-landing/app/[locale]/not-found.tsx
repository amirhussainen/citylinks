"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";

const CityScene = dynamic(() => import("@/components/3d/CityScene"), { ssr: false });

export default function NotFoundPage() {
  const t = useTranslations("notFound");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden hero-gradient px-6">
      <div className="absolute inset-0">
        <CityScene variant="404" />
      </div>
      <div className="absolute inset-0 bg-background/70" />
      <div className="relative max-w-lg text-center">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-accent">{t("code")}</p>
        <h1 className="mt-4 text-display font-bold">{t("title")}</h1>
        <p className="mt-4 text-lg text-muted">{t("description")}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button variant="primary" size="lg" href="/">
            {t("home")}
          </Button>
          <Button variant="secondary" size="lg" href="/interactive-city">
            Explore the City
          </Button>
        </div>
      </div>
    </main>
  );
}
