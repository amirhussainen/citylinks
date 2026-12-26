import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import NavigationProgress from "@/components/providers/NavigationProgress";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import JsonLd from "@/components/seo/JsonLd";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";
import "@/styles/globals.css";

/** System stacks — avoids build-time Google Fonts network dependency on this VPS. */
const geistSans = { variable: "__font_geist_sans" };
const geistMono = { variable: "__font_geist_mono" };
const vazirmatn = { variable: "__font_vazirmatn" };

const rtlLocales = new Set(["fa"]);

const themeScript = `(function(){try{var t=localStorage.getItem("citylink-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme:light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t||"dark")}catch(e){document.documentElement.setAttribute("data-theme","dark")}})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0e17" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const baseUrl = getSiteUrl();
  return {
    metadataBase: new URL(baseUrl),
    title: { default: t("title"), template: `%s | citylinks` },
    description: t("description"),
    alternates: {
      canonical: `${baseUrl}/${locale}`,
      languages: {
        en: `${baseUrl}/en`,
        et: `${baseUrl}/et`,
        tr: `${baseUrl}/tr`,
        fa: `${baseUrl}/fa`,
        "x-default": `${baseUrl}/en`,
      },
    },
    openGraph: {
      type: "website",
      url: `${baseUrl}/${locale}`,
      siteName: "citylinks",
      title: t("title"),
      description: t("description"),
      locale,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();
  const isRTL = rtlLocales.has(locale);

  return (
    <html
      lang={locale}
      dir={isRTL ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable} ${vazirmatn.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {isRTL ? (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link
              rel="stylesheet"
              href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap"
            />
          </>
        ) : null}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className="min-h-full bg-background text-foreground"
        suppressHydrationWarning
      >
        {/* Theme must sit outside locale remounts so light/dark survives language changes. */}
        <ThemeProvider>
          <NextIntlClientProvider key={locale} locale={locale} messages={messages}>
            <Suspense fallback={null}>
              <NavigationProgress />
            </Suspense>
            <JsonLd />
            <SmoothScrollProvider>{children}</SmoothScrollProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
