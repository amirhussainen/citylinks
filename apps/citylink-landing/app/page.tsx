import { redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/routing";

/** `/` is handled by middleware; this is a fallback redirect. */
export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
