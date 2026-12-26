import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { resolveLocaleFromRequest } from "@/lib/geo-locale";
import { CANONICAL_HOST } from "@/lib/site";

const handleI18nRouting = createMiddleware(routing);

const COOKIE = routing.localeCookie?.name ?? "citylink-locale";
const COOKIE_MAX_AGE = routing.localeCookie?.maxAge ?? 60 * 60 * 24 * 365;

function isLocale(value: string | undefined): value is Locale {
  return !!value && (routing.locales as readonly string[]).includes(value);
}

function pathnameLocale(pathname: string): Locale | null {
  const segment = pathname.split("/")[1];
  return isLocale(segment) ? segment : null;
}

function isSecureRequest(request: NextRequest): boolean {
  if (request.nextUrl.protocol === "https:") return true;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return proto === "https";
}

function requestHost(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwarded || request.headers.get("host") || request.nextUrl.host)
    .split(":")[0]
    .toLowerCase();
  return host;
}

/** Build a public-facing URL so redirects never leak 127.0.0.1:3001. */
function publicUrl(request: NextRequest): URL {
  const url = request.nextUrl.clone();
  const host = requestHost(request);
  if (host) {
    url.hostname = host;
    url.port = "";
  }
  url.protocol = isSecureRequest(request) ? "https:" : "http:";
  return url;
}

/**
 * Apex host only (www → citylinks.ir). Do NOT force HTTPS here:
 * this origin currently terminates TLS only when a reverse proxy sets
 * X-Forwarded-Proto; forcing https:// on plain :80 caused a redirect loop
 * (Next → https, nginx rewrote Location back to http).
 */
function canonicalRedirect(request: NextRequest): NextResponse | null {
  const host = requestHost(request);
  if (!host || host === "localhost" || host.startsWith("127.") || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return null;
  }

  const isWww = host === `www.${CANONICAL_HOST}`;
  if (!isWww) return null;

  const url = request.nextUrl.clone();
  url.hostname = CANONICAL_HOST;
  url.port = "";
  // Keep the visitor's scheme (http or https via forwarded proto).
  url.protocol = isSecureRequest(request) ? "https:" : "http:";
  return NextResponse.redirect(url, 301);
}

function setLocaleCookie(response: NextResponse, locale: Locale, secure: boolean) {
  response.cookies.set(COOKIE, locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
    secure,
  });
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const forced = canonicalRedirect(request);
  if (forced) return forced;

  const secure = isSecureRequest(request);
  const cookieLocale = request.cookies.get(COOKIE)?.value;
  const urlLocale = pathnameLocale(pathname);

  // Explicit locale in URL wins (language switcher / shared links).
  if (urlLocale) {
    const response = handleI18nRouting(request);
    if (cookieLocale !== urlLocale) {
      setLocaleCookie(response, urlLocale, secure);
    }
    return response;
  }

  // First visit (or missing cookie): pick locale from visitor country.
  let locale: Locale = isLocale(cookieLocale) ? cookieLocale : "en";
  if (!isLocale(cookieLocale)) {
    try {
      locale = await resolveLocaleFromRequest(request.headers);
    } catch {
      locale = "en";
    }
  }

  const url = publicUrl(request);
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  const response = NextResponse.redirect(url);
  setLocaleCookie(response, locale, secure);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
