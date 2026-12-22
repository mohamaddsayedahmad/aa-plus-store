import { NextResponse } from "next/server";
import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null);
  return NextResponse.json({
    storeWhatsAppNumber: settings?.storeWhatsAppNumber ?? "",
    exchangeRate: settings?.exchangeRate ?? 89500,
  });
}
