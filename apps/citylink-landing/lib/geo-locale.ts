import type { Locale } from "@/i18n/routing";

/** ISO country code → site locale. Everything else falls back to English. */
const COUNTRY_LOCALE: Record<string, Locale> = {
  IR: "fa",
  TR: "tr",
  EE: "et",
};

export function localeFromCountry(countryCode: string | null | undefined): Locale {
  if (!countryCode) return "en";
  const code = countryCode.trim().toUpperCase();
  return COUNTRY_LOCALE[code] ?? "en";
}

export function isPrivateIp(ip: string): boolean {
  return (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || null;
}

/** Prefer CDN / proxy country headers when available. */
export function countryFromHeaders(headers: Headers): string | null {
  const candidates = [
    headers.get("cf-ipcountry"),
    headers.get("x-vercel-ip-country"),
    headers.get("x-country-code"),
    headers.get("cloudfront-viewer-country"),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    const code = raw.trim().toUpperCase();
    if (code && code !== "XX" && code !== "T1") return code;
  }
  return null;
}

async function lookupCountryByIp(ip: string): Promise<string | null> {
  if (isPrivateIp(ip)) return null;

  const withTimeout = (ms: number) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  };

  try {
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/country_code/`, {
      signal: withTimeout(2000),
      headers: { Accept: "text/plain" },
    });
    if (res.ok) {
      const text = (await res.text()).trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(text)) return text;
    }
  } catch {
    /* try next provider */
  }

  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: withTimeout(2000),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = (await res.json()) as { success?: boolean; country_code?: string };
      if (data.success !== false && data.country_code) {
        return data.country_code.toUpperCase();
      }
    }
  } catch {
    /* give up */
  }

  return null;
}

export async function resolveCountryCode(headers: Headers): Promise<string | null> {
  const fromHeader = countryFromHeaders(headers);
  if (fromHeader) return fromHeader;

  const ip = getClientIp(headers);
  if (!ip) return null;
  return lookupCountryByIp(ip);
}

export async function resolveLocaleFromRequest(headers: Headers): Promise<Locale> {
  const country = await resolveCountryCode(headers);
  return localeFromCountry(country);
}
