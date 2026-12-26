/** Canonical production origin (no trailing slash, no www). HTTP until TLS is live. */
export const DEFAULT_SITE_URL = "http://citylinks.ir";

/** Canonical host without scheme. */
export const CANONICAL_HOST = "citylinks.ir";

/**
 * Public site origin. Prefer NEXT_PUBLIC_SITE_URL in production.
 * Falls back to the canonical Iranian domain.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}
