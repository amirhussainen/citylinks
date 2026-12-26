import { NextResponse } from "next/server";
import { resolveCountryCode, localeFromCountry } from "@/lib/geo-locale";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const country = await resolveCountryCode(request.headers);
  const locale = localeFromCountry(country);
  return NextResponse.json(
    { locale, country: country ?? null },
    {
      headers: {
        "Cache-Control": "private, max-age=300",
      },
    }
  );
}
