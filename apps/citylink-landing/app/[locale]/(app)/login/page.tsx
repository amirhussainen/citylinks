"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import Button from "@/components/ui/Button";
import BrandLogo from "@/components/brand/BrandLogo";
import BrandName from "@/components/brand/BrandName";
import StatusBadge from "@/components/ui/StatusBadge";

const CityScene = dynamic(() => import("@/components/3d/CityScene"), { ssr: false });

export default function LoginPage() {
  const t = useTranslations("pages.common");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => router.push("/dashboard-demo"), 600);
  };

  const inputClass =
    "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus:border-accent/50 focus:outline-none min-h-[44px]";

  return (
    <div className="flex min-h-screen">
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5">
            <BrandLogo size={36} />
            <BrandName className="text-xl" />
          </div>
          <StatusBadge status={t("prototypeLogin")} variant="demo" className="mb-4" />
          <h1 className="text-2xl font-bold">{t("welcomeBack")}</h1>
          <p className="mt-2 text-sm text-muted">{t("demoAuthNote")}</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">{t("email")}</label>
              <input id="email" type="email" defaultValue="demo@citylinks.ir" className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">{t("password")}</label>
              <input id="password" type="password" defaultValue="demo" className={inputClass} />
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? t("signingIn") : t("login")}
            </Button>
            <button type="button" className="w-full text-center text-sm text-muted hover:text-accent">
              {t("forgotPassword")}
            </button>
          </form>
        </div>
      </div>
      <div className="relative hidden flex-1 lg:block">
        <CityScene variant="minimal" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
      </div>
    </div>
  );
}
