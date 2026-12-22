import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { presentationTool, defineLocations } from "sanity/presentation";
import { schemaTypes } from "./sanity/schemas";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  title: "AA+ Studio",

  schema: {
    types: schemaTypes,
  },

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("AA+ Content")
          .items([
            S.listItem()
              .title("Site Settings")
              .id("siteSettings")
              .child(
                S.document()
                  .schemaType("siteSettings")
                  .documentId("siteSettings")
              ),
            S.divider(),
            S.listItem()
              .title("Brands")
              .schemaType("brand")
              .child(S.documentTypeList("brand").title("Brands")),
            S.listItem()
              .title("Products")
              .schemaType("product")
              .child(S.documentTypeList("product").title("Products")),
            S.listItem()
              .title("Delivery Zones")
              .schemaType("deliveryZone")
              .child(S.documentTypeList("deliveryZone").title("Delivery Zones")),
          ]),
    }),

    presentationTool({
      previewUrl: {
        // The Presentation tool calls this endpoint (with a signed Sanity secret)
        // to enable Next.js draft mode before loading the storefront in the iframe.
        previewMode: {
          enable: "/api/draft-mode/enable",
          disable: "/api/draft-mode/disable",
        },
      },

      // Document location resolvers — tell the Presentation tool which storefront
      // URL corresponds to a given document so the iframe navigates there
      // automatically and the click-to-edit overlays align to the right page.
      resolve: {
        locations: {
          product: defineLocations({
            select: {
              title: "name",
              slug: "slug.current",
            },
            resolve: (doc) => ({
              locations: [
                {
                  title: doc?.title ?? "Product",
                  href: `/product/${doc?.slug}`,
                },
                { title: "Shop", href: "/shop" },
              ],
            }),
          }),

          brand: defineLocations({
            select: {
              title: "name",
              slug: "slug.current",
            },
            resolve: (doc) => ({
              locations: [
                { title: "Brands", href: "/brands" },
                {
                  title: doc?.title ? `${doc.title} in Shop` : "Shop",
                  href: doc?.slug ? `/shop?brand=${doc.slug}` : "/shop",
                },
              ],
            }),
          }),

          siteSettings: defineLocations({
            select: { title: "title" },
            resolve: () => ({
              locations: [
                { title: "Home", href: "/" },
                { title: "Shop", href: "/shop" },
                { title: "About", href: "/about" },
                { title: "Contact", href: "/contact" },
              ],
            }),
          }),
        },
      },
    }),

    visionTool(),
  ],
});
