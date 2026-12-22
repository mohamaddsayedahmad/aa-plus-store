import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import type { ProductVariant } from "@/types";

export const dynamic = "force-dynamic";

const MAX_IDS = 50;
const ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

const query = `*[_type == "product" && _id in $ids]{ _id, priceUSD, salePriceUSD, availability[]{ colorName, size, inStock } }`;

export interface CartPriceInfo {
  _id: string;
  priceUSD: number;
  salePriceUSD?: number | null;
  availability?: ProductVariant[] | null;
}

/**
 * Current price, sale price and stock for the products in a cart.
 * Reads published content straight from the Sanity API (no CDN, no Next cache)
 * so a WhatsApp order is never built from a price that has since changed.
 */
export async function POST(req: NextRequest) {
  let ids: unknown;
  try {
    ({ ids } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_IDS ||
    !ids.every((id) => typeof id === "string" && ID_PATTERN.test(id))
  ) {
    return NextResponse.json({ error: "Invalid product ids." }, { status: 400 });
  }

  try {
    const products = await client
      .withConfig({ useCdn: false, perspective: "published", timeout: 8_000 })
      .fetch<CartPriceInfo[]>(query, { ids: [...new Set(ids)] }, { stega: false, cache: "no-store" });
    return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[Cart prices] Sanity fetch failed:", err);
    return NextResponse.json({ error: "Could not load current prices." }, { status: 502 });
  }
}
