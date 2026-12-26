"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "./Button";
import { cn } from "@/lib/utils";

type ContactFormProps = {
  showDemoFields?: boolean;
  className?: string;
};

export default function ContactForm({ showDemoFields, className }: ContactFormProps) {
  const t = useTranslations("pages.contact.form");
  const tc = useTranslations("pages.common");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    const form = e.currentTarget;
    const data = new FormData(form);
    const body = Object.fromEntries(data.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("request_failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className={cn("rounded-2xl border border-mint/30 bg-mint/10 p-8 text-center", className)}>
        <p className="text-lg font-medium text-mint">{tc("requestReceived")}</p>
        <p className="mt-2 text-sm text-muted">{tc("requestReceivedDesc")}</p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/30 min-h-[44px]";

  const inquiryTypes = t.raw("types") as string[];

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-5", className)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">{t("name")}</label>
          <input id="name" name="name" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="organization" className="mb-1.5 block text-sm font-medium text-foreground">{t("organization")}</label>
          <input id="organization" name="organization" required className={inputClass} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="role" className="mb-1.5 block text-sm font-medium text-foreground">{t("role")}</label>
          <input id="role" name="role" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">{t("email")}</label>
          <input id="email" name="email" type="email" required className={inputClass} />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="country" className="mb-1.5 block text-sm font-medium text-foreground">{t("country")}</label>
          <input id="country" name="country" className={inputClass} />
        </div>
        <div>
          <label htmlFor="inquiryType" className="mb-1.5 block text-sm font-medium text-foreground">{t("inquiryType")}</label>
          <select id="inquiryType" name="inquiryType" required className={inputClass}>
            {inquiryTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>
      {showDemoFields && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="orgType" className="mb-1.5 block text-sm font-medium text-foreground">{t("orgType")}</label>
            <input id="orgType" name="orgType" className={inputClass} />
          </div>
          <div>
            <label htmlFor="cityRegion" className="mb-1.5 block text-sm font-medium text-foreground">{t("cityRegion")}</label>
            <input id="cityRegion" name="cityRegion" className={inputClass} />
          </div>
        </div>
      )}
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-foreground">{t("message")}</label>
        <textarea id="message" name="message" rows={4} required className={inputClass} />
      </div>
      {status === "error" ? (
        <p className="text-sm text-system-critical">{tc("sendFailed")}</p>
      ) : null}
      <Button type="submit" variant="primary" size="lg" disabled={status === "loading"} className="w-full sm:w-auto">
        {status === "loading" ? tc("sending") : tc("sendRequest")}
      </Button>
    </form>
  );
}
