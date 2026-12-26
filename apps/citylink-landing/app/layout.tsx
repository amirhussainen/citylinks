import type { ReactNode } from "react";

/**
 * Root layout must exist for the App Router.
 * Locale-specific <html>/<body> live in app/[locale]/layout.tsx.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
