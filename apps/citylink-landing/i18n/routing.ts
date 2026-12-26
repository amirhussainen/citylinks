import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "et", "tr", "fa"],
  defaultLocale: "en",
  localePrefix: "always",
  // Country-based detection is handled in middleware (IR/TR/EE → fa/tr/et, else en).
  localeDetection: false,
  localeCookie: {
    name: "citylink-locale",
    maxAge: 60 * 60 * 24 * 365,
  },
});

export type Locale = (typeof routing.locales)[number];
export const locales = routing.locales;
export const defaultLocale = routing.defaultLocale;
