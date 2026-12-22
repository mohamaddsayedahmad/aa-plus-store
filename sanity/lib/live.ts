import { defineLive } from "next-sanity/live";
import { client } from "./client";

const live = defineLive({
  client,
  // Server-only read token — enables draft perspective and stega in preview mode.
  // Never exposed to the browser (no NEXT_PUBLIC_ prefix).
  serverToken: process.env.SANITY_API_READ_TOKEN,
  // browserToken false: standalone draft preview is not needed — the Presentation
  // tool in /studio handles all preview authentication.
  browserToken: false,
});

// SanityLive — server component that enables live content updates in the layout.
// Renders as a client-side listener that triggers router.refresh() on content change.
export const SanityLive = live.SanityLive;

// Internal — used only by sanity/lib/fetch.ts in draft mode.
export const _liveFetch = live.sanityFetch;
