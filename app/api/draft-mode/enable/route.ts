import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";

// Called by the Sanity Presentation tool when opening the storefront preview.
// validatePreviewUrl (inside defineEnableDraftMode) checks the Sanity-signed secret
// so only authenticated Studio users can enable draft mode — never public visitors.
export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token: process.env.SANITY_API_READ_TOKEN }),
});
