import { draftMode } from "next/headers";
import { client } from "./client";
import { _liveFetch } from "./live";
import type { QueryParams } from "next-sanity";

// Perspective-aware fetch helper.
//
// Public site (draft mode OFF):
//   - Fetches published content with stega DISABLED.
//   - Uses Next.js ISR (revalidate interval) so the public site is never stale.
//
// Preview (draft mode ON):
//   - Delegates to defineLive's sanityFetch which automatically switches to
//     "previewDrafts" perspective and enables stega encoding so <VisualEditing />
//     overlays know which Studio field each string came from.
//   - stega only applies to string fields — numbers (priceUSD, exchangeRate) are
//     unaffected, so formatPrice / LBP formatting cannot be contaminated.
export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = 60,
  tags,
}: {
  query: string;
  params?: QueryParams;
  revalidate?: number | false;
  tags?: string[];
}): Promise<T> {
  if ((await draftMode()).isEnabled) {
    // _liveFetch is typed with <const Q extends string> (query inference), not a
    // generic result T — cast the return to extract the data field as T.
    const { data } = (await (_liveFetch as (opts: {
      query: string;
      params?: Record<string, unknown>;
      tags?: string[];
    }) => Promise<{ data: T; sourceMap: unknown; tags: string[] }>)({
      query,
      params: params as Record<string, unknown>,
      ...(tags ? { tags } : {}),
    }));
    return data;
  }

  // Public mode: explicit revalidate, stega explicitly OFF.
  // client.fetch returns ClientReturn<T,unknown> — the conditional resolves to T
  // at runtime but TypeScript can't prove it statically, so we cast.
  return client.fetch(query, params, {
    stega: false,
    next: {
      revalidate,
      ...(tags ? { tags } : {}),
    },
  }) as unknown as T;
}
